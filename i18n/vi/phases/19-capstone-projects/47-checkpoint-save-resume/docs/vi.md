# 检查点保存与恢复(Chính điểm kiểm tra lưu và bắt đầu lại)

> 训练中断会终止运行,检查点让它继续;;原子地保存模型、优化器、调度器、损失历史、步数与随机生成器状态,使任意时终止后,磁盘都留有有效文件──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 42 至 45 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Để có thể tải lại trong quá trình mới.
- Trước viết lại một tập tin tạm thời, thực hiện một phần tử lưu lại, không để bị phá hủy để viết lại một phần của tập tin.
- Khôi phục Python、NumPy 和 PyTorch của máy phát sinh số tự nhiên (RNG) trạng thái, làm cho khôi phục sau mất mát phù hợp未中断基线。
- Để không thể đưa vào mô hình của một tập tin đơn cấu trúc phân đoạn kiểm tra điểm

## 问题(Vấn đề)

Bạn đặt nhiệm vụ đào tạo chạy 18 giờ, điều chỉnh sẽ phân bổ lên giới hạn một lần được đặt lên 4 giờ, do đó toàn bộ đào tạo tự nó là một chuỗi nhiệm vụ chạy tiếp tục.

Thực tế giao hàng là chứa tất cả các tài liệu đơn lẻ cần thiết để tiếp tục vận hành: mô hình tham số, trạng thái tối ưu hóa, trạng thái điều chỉnh, tình trạng vẽ mất tích lịch sử, bước hiện tại, vòng lượt, vòng trong số lượng, cũng như tất cả các RNG  trạng thái bất kỳ nguồn nào. Không có RNG  trạng thái, phục hồi sau đó là một đường cong mất mát khác: cùng một mô hình, cùng một dữ liệu, khác nhau, khác nhau, khác nhau, khác nhau, khác nhau.

Atomic salvage là một phần của hiệp ước. Nó được viết trực tiếp tên của tài liệu cuối cùng, nó được viết lại trong một phần khác.

## 概念(The Concept)

```mermaid
flowchart TD
  ckpt[检查点载荷] --> m[模型 state_dict]
  ckpt --> o[优化器 state_dict]
  ckpt --> s[调度器 state_dict]
  ckpt --> tr[训练状态：step, epoch, batch_in_epoch, losses]
  ckpt --> rng[随机状态：python, numpy, torch_cpu, torch_cuda]
  ckpt --> meta[wall_saved_at, schema]
  ckpt --> write[原子写入：临时文件再 os.replace]
```

### 五类状态 ((Lên năm cái vỏ của tiểu bang)

| 类别 | 重要原因 |
|--------|----------------|
| 模型（Model） | 权重与缓冲区，定义模型本身。 |
| 优化器（Optimizer） | 动量与自适应矩；缺失后下一步就是不同的优化问题。 |
| 调度器（Scheduler） | 学习率在曲线上的位置，余弦调度尤其依赖它。 |
| 训练计数（Train counters） | 步骤、轮次、轮内批次，以及用于看板绘图的损失历史。 |
| RNG 状态（RNG state） | 保证随机失活、数据打乱及模型内任何采样的确定性。 |

### 原子保存(Tài lưu nguyên tử)

```mermaid
flowchart LR
  payload[载荷] --> tmpf[写入 .ckpt.pt.XXXX.tmp]
  tmpf --> rename[os.replace 为 ckpt.pt]
  rename --> done[ckpt.pt 有效]
  crash1[重命名前崩溃] --> orig[ckpt.pt 不变]
  crash2[重命名后崩溃] --> done
```

两条规则──第一,文件临时必须与目标同目录,让重命名留在同一文件系统;跨设备重命名不原子──第二, mỗi lần cố gắng sử dụng tên tạm thời duy nhất, ngăn chặn hai người viết lẫn nhau.

### 分片检查点(Các điểm kiểm soát bị chia cắt)

模型变大后, đơn文件载量过大,难以快速加载和检查,网络共享中途读取异常时也很痛苦── giải pháp là phân chia các thành phần, sử dụng chỉ dẫn nhỏ kết nối──

```mermaid
flowchart LR
  state[state_dict] --> split[按键轮询拆入 N 个分片]
  split --> s0[model.shard-000.pt]
  split --> s1[model.shard-001.pt]
  split --> sN[model.shard-NNN.pt]
  s0 --> idx[index.json]
  s1 --> idx
  sN --> idx
  meta[meta.pt：optimizer + scheduler + train_state + rng] --> idx
```

索引记录分片数、各分片 sha256 和元数据文件 sha256──任意哈希不符,载器明确报错──分片可放置不同物理磁盘;元数据很小,优先读取──

### Trong vòng tiếp tục (Resume continues mid-epoch)

Tham vào vòng tiếp theo để phục hồi, sẽ lãng phí vài phút đến một ngày làm việc.`(epoch, batch_in_epoch)`加 RNG 状态. 后加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加加`batch_in_epoch`继续──本课代码精确执行,断言恢复后的损失轨迹在1e-4内匹配未中断基线──

```figure
cc-atomic-checkpoint
```

## 动手实现(Construit It)

`code/main.py`提供四个基本操作和一个演示驱动器.

### 第 1 步: bắt giữ và khôi phục RNG  trạng thái(Bước 1: bắt giữ và khôi phục trạng thái RNG)

`capture_rng_state`返回一个字典,包含 Python 的 `random.getstate`、NumPy của `np.random.get_state`, cũng như Python CPU và CUDA 随机数生成器 (RNG) 字节 trạng thái. Tất cả các phần được lưu trữ như Python số giá trị,元组 và danh sách.`tolist()`转换), do đó bước 3 của bộ tải không cần phải chống lại trình tự hóa bất kỳ đối tượng nào即可读回这些状态──`restore_rng_state`执行逆向恢复──CPU 张量是 PyTorch RNG 能够读取的 uint8 字节缓冲区──

### 第 2 步: Atom保存(Bước 2: Atomic save)

`atomic_save`Đưa tải lên mục tiêu thư mục tạm thời, sử dụng lại`os.replace`换成最终名称──`atomic_write_json`Để phân đoạn chỉ dẫn thực hiện cùng một hoạt động.

### 第 3 步:完整检查点往返(Bước 3: Đi vòng hoàn toàn đến điểm kiểm soát)

`save_checkpoint`将模型、优化器、调度器、训练状态和RNG 打包进字典──`load_checkpoint`Trở lại, quay lại`TrainState`△模式字段(Schema field) là nâng cấp 子: 以后格式变化时提升版本字符串,由加载器分派──

`load_checkpoint`调用 `torch.load(..., weights_only=True)``.pt`文件采用酸格式,以`weights_only=False`Khi các file không thể tin cậy được phản chuỗi hóa, sẽ thực hiện các mã được xác định bởi các file. Chỉ có bộ tải trọng chấp nhận lượng và dung lượng cơ bản, từ chối các đối tượng khác, do đó bước 1 sẽ lưu trữ trạng thái RNG cho danh sách thông thường.`ValueError`报错, tránh bị phụ thuộc `python -O`移除的 `assert`❖ Xin sử dụng ngọn đuốc 2.6 hoặc phiên bản mới:`weights_only=True` có được biết đến xung quanh lỗ hổng ((CVE-2025-32434),

### 第 4 步:分片变体(Bước 4: biến thể bị chia nhỏ)

`save_sharded_checkpoint`Đưa ra các vòng lặp các yếu tố vào N 个片, viết vào các phần tử của hoạt động lưu trữ nguyên tử của riêng mình, viết lại các tập tin dữ liệu bao gồm các bộ điều chỉnh, điều chỉnh và trạng thái đào tạo, cũng như lưu các phần tử sha256 của chỉ mục JSON.`load_sharded_checkpoint`Trong kết hợp trước khi kiểm tra từng phân đoạn,并 từ chối bất kỳ phân đoạn nào sau khi phân tích nằm ngoài danh sách điểm kiểm tra.

### 第 5 步:恢复演示(Step 5: tiếp tục demo)

`run_resume_demo`训练小模型 `total_steps`步, trong `interrupt_at`保存检查点后继续──第二进程恢复检查点,运行余下步骤──函数返回中断点后两条损失轨迹最大绝对差──恢复 RNG 后,差值为零或浮点噪声──

运行:

```bash
python3 code/main.py
```

单文件与分片演示都断言最大差小于 1e-4,汇总写入 `outputs/resume-demo.json`

## 实际应用( Sử dụng nó)

生产训练将检查点保存作为训练器的一部分.形式相同:模型加优化器加调度器加计器加 RNG,原子写入,按步骤命名便于找到最新文件.

必须实施四个模式:

- **使用 `weights_only=True` 加载。**Từ chia sẻ đĩa hoặc tải xuống kiểm tra điểm thuộc vào không thể tin vào. Chỉ có quyền tải trọng có thể ngăn chặn các tập tin xấu trên máy đào tạo phục hồi.
- **载荷中的模式是字符串（Schema is a string in the payload）。**迁移按它分支;没有它,形式演进就会破坏旧运行──
- **每个分片做 sha256（Sha256 every shard）。**静默截断下载 là lỗi tồi tệ nhất; tải không thất bại sớm nhất, là kéo đến sau thất bại.
- **保存频率必须可靠（Keep checkpoint cadence honest）。**Mỗi bước được lưu lại theo từng phút, để có thể giảm khoảng cách. Nếu không, các bước dài sẽ lãng phí toàn bộ công việc cửa sổ.

## 交付成果(Ship It)

`outputs/skill-checkpoint-save-resume.md`Để tạo ra một chương trình mới: tải trọng cấu trúc, viết nguyên tử, RNG, bắt giữ, phân đoạn chỉ mục, đưa kỹ năng vào kho, trong chu kỳ lưu trữ`save_checkpoint`, khởi động `load_checkpoint`,运行就能从终止中恢复.

## 练习(Các bài tập)

1. 将轮询分片改为按参数组分片`.weight`和 `.bias`结尾的层分开) ⋅ 各布局何时更合适?
2. 扩展保存循环, chỉ giữ gần đây K 个检查点并清理更旧的.
3. 添加 `--ckpt-every-seconds`标志, theo thời gian thực间触发保存, không chỉ theo bước.
4. Thêm đường thử nghiệm thời gian khởi động, tất cả các điểm kiểm tra trong sổ sách quét, báo cáo những gì đã bị hư hỏng.
5. 实现 `migrate_v1_to_v2`, 给载新增字段、提升模式字符串,让载兼容两版──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 原子保存（Atomic save） | “写完后祈祷” | 写同目录临时文件，再用 os.replace 替换目标名 |
| 状态字典（State dict） | “权重” | 以参数名为键的模型参数与缓冲区 |
| 分片检查点（Sharded checkpoint） | “大模型文件” | 每分片一个文件，加元数据文件和带 sha256 的 JSON 索引 |
| RNG 状态（RNG state） | “随机种子” | 捕获 python random、numpy、torch CPU、torch CUDA 状态，而非仅种子 |
| 轮中恢复（Mid-epoch resume） | “重启” | 快进 RNG，从同一轮的下一个批次继续 |

## 延伸阅读(Vì tiếp tục đọc)

- POSIX `rename`语义:`os.replace`Cơ sở thuộc về nguyên tử
- PyTorch của `torch.save`和 `torch.load`文档, bao gồm cả跨设备恢复使用的 `map_location`, cũng như tải các tài liệu không tin cậy sử dụng `weights_only`
- 阶段 19 第 46 课: 本课检查点载能跨越保存的梯度累积──
- 阶段 19 第 48 课: 本方案适应其状态字典格式的分布式包装器.
- Linux 内核 `fsync`文档: Atom tái命名背后的持久性保证──
