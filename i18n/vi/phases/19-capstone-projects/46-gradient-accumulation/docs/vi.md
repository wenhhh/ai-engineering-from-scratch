# 梯度累积(Tăng độ tích lũy)

> 个个微批次处理, 存储无法一次容量有效批量训练――缩减损失,延迟优化器更新,让梯度积累――

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 42 至 45 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 推导有效批量 (đồng hiệu) 恒等式:`effective_batch = micro_batch * accum_steps * world_size`, trên một thiết bị sử dụng trong lớp học này`micro_batch * accum_steps`
- 实现 từng lô nhỏ (Micro-batch) mất tích giảm, làm cho tích lũy độ phù hợp với một lô hoàn chỉnh chống lại lở truyền.
- Cuối cùng một phần nhỏ sau đó nhảy qua máy biến đổi cùng bước, tức là cuối cùng cùng cùng cùng bước
- 阅读吞吐量与有效批量曲线,解释收益递减――

## 问题(Vấn đề)

Bạn mong đợi số lượng hiệu quả là 512, vì đường cong mất mát mượt mà hơn, tối ưu hóa ở quy mô này mới được cập nhật hợp lý hơn. n máy đẩy trên bàn chỉ có thể chứa 32 mẫu, không có nhiều hơn nữa trong bộ nhớ. n lượng tăng gấp đôi không thể thực hiện, mô hình giảm một nửa cũng không thể thực hiện.

风险 là mất mát không còn giống như khi giao dịch lớn hơn. Thêm trực tiếp thêm 16 lô nhỏ hơn, sẽ nhận được 16 lần mất mát của toàn bộ lô. Không giảm khi hướng thang đúng, chiều rộng sai, bước tối ưu hóa tăng lên 16 lần.

## 概念(The Concept)

```mermaid
flowchart LR
  start[开始] --> zero[清空梯度]
  zero --> mb1[微批次 1：前向 + 缩放后反向]
  mb1 --> mb2[微批次 2：前向 + 缩放后反向]
  mb2 --> dots[...]
  dots --> mbN[微批次 N：前向 + 缩放后反向 + 同步]
  mbN --> step[优化器更新]
  step --> next[下一个有效步骤]
```

契约很短:

- Mỗi lô nhỏ bị mất là`backward()``accum_steps`PyTorch 默认将梯度累加到 `param.grad`,除法将运行中的总和拉回正确尺度──
- Sau khi một loạt nhỏ cuối cùng được truyền ngược, mỗi loạt hiệu quả chỉ kích hoạt một lần cập nhật tối ưu hóa.
- 优化器状态 (动量缓冲区, Adam 矩) mỗi bước hiệu quả được tiến hành một lần, chứ không phải mỗi lô một lần, nếu không chỉ số chuyển động trung bình (Exponential moving average) sẽ nhận được tỷ lệ sai, quá nhanh đi hoàn thành调度.
- Trên một thiết bị duy nhất, đó chỉ là quản lý số lượng; trong nhiều tập hợp quy trình, mô hình tương tự sẽ không phải là thứ cuối cùng của các tập hợp nhỏ trong`no_sync`上下文, nhảy qua thang hoàn toàn归约(All-reduce) ・・・ cuối cùng các lô nhỏ lần một lần归约全部累积梯度, tránh thanh toán N 次网络成本。

### 用代码证明等价性 (Đi chứng bằng cấp trong mã)

```python
loss = criterion(model(x_full), y_full)
loss.backward()
opt.step()
```

等价于:

```python
for x, y in chunks(x_full, y_full, n):
    scaled = criterion(model(x), y) / n
    scaled.backward()
opt.step()
```

Sự khác biệt chỉ xuất phát từ các điểm tìm kiếm và thứ tự.`equivalence_check`Trung断言最大绝对差小于 1e-4, xác nhận điểm này.

### 成本在哪里(Trong đâu có chi phí đi)

Mỗi khối nhỏ cần một lần chuyển về phía trước và ngược lại để truyền đi.`outputs/accum-curve.json`Các đường cong dung lượng cho thấy các khối lượng nhỏ cố định, tăng lượng hiệu quả sẽ xảy ra:

```mermaid
flowchart TD
  micro[固定微批次] --> small[累积少：损失噪声预算低，优化器频繁更新]
  micro --> large[累积多：损失平滑，优化器少更新]
  small --> sps1[每秒样本数在硬件上限饱和]
  large --> sps2[每秒样本数仍达到硬件上限]
  sps1 --> note[每次优化器更新的总样本数随累积线性增长]
  sps2 --> note
```

Không có lợi nhuận miễn phí.`accum_steps`翻倍, mỗi lần tối ưu hóa mới thực tế mất thời gian cũng gấp đôi. Sự thay đổi là tỷ lệ ước tính khác nhau: trong cùng thời gian thực tế ngân sách, tối ưu hóa mới ít hơn, nhưng mỗi lần trung bình nhiều hơn các mẫu.

```figure
cc-grad-accumulation
```

## 动手实现(Construit It)

`code/main.py`Có thể vận chuyển giao hàng, hoàn thành ba điều.

### 第 1 步:等价性检查(Bước 1: kiểm tra tương đương)

`equivalence_check()`Sử dụng cùng một giống để xây dựng hai bản sao của cùng một mạng. Một lần trước hướng xử lý 16 tập hợp mẫu, một lần khác xử lý bốn khối dữ liệu của 4 mẫu, và sẽ mất đi chia thành bốn.`max_abs_diff < 1e-4`

### 第 2 步:末步同步模式(Bước 2: mô hình đồng bộ bước cuối cùng)

`train_one_optimizer_step`Trong từng phần, trừ cuối cùng, mọi người đều vào.`no_sync_context(model)`Trong các quá trình đơn, các quy trình phân tán đều có tính toán tương tự.`sync_counter`记录离开 no_sync 范围次数;N 个微批次, mỗi bước hiệu quả tính toán là một, chứ không phải là N。

### 第 3 步:吞吐量曲线(Bước 3: đường cong thông qua)

`sweep_effective_batches`Với số lượng các tập hợp nhỏ và một tập hợp tích lũy hoạt động trên cùng mô hình, mỗi tập hợp lập ghi lại:

- `samples_per_sec`: đã xử lý tổng số mẫu trừ thời gian thực tế
- `median_step_ms`: 50 phần trăm số lượng của mỗi bước hiệu quả mất thời gian
- `sync_calls`:执行的集合通信点
- `avg_loss`: trung bình mất mát trong mỗi bước tối ưu hóa

输出写到 `outputs/accum-curve.json`, có thể sử dụng trong sổ cái

运行:

```bash
python3 code/main.py
```

脚本 theo in giá trị khác biệt 扫描格格和 JSON 路径,退出码为零──

## 实际应用( Sử dụng nó)

Trong quá trình đào tạo sinh sản, gradience tích lũy bởi một điều chỉnh điều khiển.`accumulation_steps = effective_batch // (micro_batch * world_size)` Bảng không cho phép sử dụng khung cũng bao gồm cùng một vòng lặp, bước vẫn là: giảm lỗ, không kết thúc các lô nhảy qua cùng một bước, tích lũy, cập nhật một lần nữa.

实际使用的三种模式:

- 微批次大小按占满设备内存选择――更小浪费加速器计算周期,更大会崩――
- Có hiệu quả lượng theo tỷ lệ học tập điều chỉnh lựa chọn.
- 累积次数连接二者, cũng là không viết lại dữ liệu tải về trên có thể tự do điều chỉnh trong vận hành.

## 交付成果(Ship It)

`outputs/skill-gradient-accumulation.md`记录操作方案,便于同伴连接新仓库:损失按 `accum_steps`缩缩, không cuối cùng các lô nhảy qua trình tối ưu hóa cùng lúc, mỗi lô hiệu quả cập nhật một lần trình tối ưu hóa, ghi lại dung lượng và lô hiệu quả của JSON, để xem quyền lực

## 练习(Các bài tập)

1. 用 `--num-steps 100`Quét lại, vẽ lại số mẫu mỗi giây với quan hệ hàng loạt hiệu quả.
2. 添加错误缩放变体(不做除法), hiển thị bước thứ 1 so với giá trị khác biệt của tham số tham khảo.
3. Sử dụng AdamW thay thế SGD, xác nhận trạng thái tối ưu hóa mỗi bước hiệu quả tiến hành một lần, chứ không phải mỗi lô một lần.
4. 引入真实 `DistributedDataParallel`包装器,将 `no_sync_context`路由到其方法── xác nhận mỗi lô hiệu quả của các cuộc gọi đồng bộ  giảm N-1──
5.  sửa đổi kiểm tra giá cả, so sánh các phân chia nhỏ khác nhau  2 nhóm 8 个和 4 nhóm 4 个), giải thích cần phải mở rộng dung lượng khác nhau.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 微批次（Micro batch） | 前向传播的批次 | 单次前向传播中能放入内存的切片 |
| 累积步数（Accum steps） | 每步反向传播次数 | 一次优化器更新前累加的反向传播次数 |
| 有效批量（Effective batch） | 批量 | 微批次大小乘累积步数再乘数据并行进程总数 |
| 损失缩放（Loss scaling） | 除以 N | 每微批次做除法，使梯度总和匹配完整批次 |
| 末步同步（Sync on last） | 跳过其余 | 只在窗口最后一次反向传播执行梯度集合通信 |

## 延伸阅读(Vì tiếp tục đọc)

- PyTorch của `DistributedDataParallel.no_sync`文档:末步同步技巧的生产版本──
- Goyal 等人 2017 Big batch training线性缩放研究:关注有效批量经典理由──
- PyTorch  vấn đề theo dõi: sự tương tác giữa độ tích lũy và độ chính xác hỗn hợp chống thu nhỏ.
- 阶段 19 第 42 至 45 课: 本课假定已有的模型、数据载器、优化器及训练器基础──
- 阶段 19 第 47 课: kiểm tra điểm và phục hồi,让长时间累积训练能应对运行时间限──
