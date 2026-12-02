# 梯度裁剪与混合精度(Gradient Clip và Độ chính xác hỗn hợp)

> Các phương tiện tối ưu hóa và điều chỉnh giả định thang tự nhiên, nhưng thường không phải vậy. Một số lần xấu có thể làm cho số lượng thang tự tăng lên ba cấp số, tập luyện độ chính xác hỗn hợp lại gây ra các vấn đề FP16 溢重.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 30–37 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 计算 tất cả các tham số thang của toàn bộ L2 范数, vượt quá cấu trúc  giá trị khi cắt nguyên bản.
- Sử dụng tự độngcast 加 GradScaler  gói tập luyện bước, để FP16 hướng trước và ngược hướng truyền tải có thể đối phó với tràn.
- 检测损失或梯度中 NaN 和 Inf, nhảy qua 优化器步骤并记录──
- Mỗi bước báo GradScaler 缩小因子,让连续大量跳步立即可见.

## 问题(Vấn đề)

Hôm qua, hoạt động bình thường, ở bước 8,217  mất đường cong đột ngột thẳng lên. Lý do là một loạt các bước thang lên đến 4.200, cho đến giờ đỉnh là 20 lần. Không cắt, tối ưu hóa máy bước này sẽ loại bỏ mô hình trước đây một giờ đã học được nội dung. Nếu theo toàn bộ L2  mất đường cong 1.0  cắt, cùng một loạt chỉ đóng góp đơn vị số update, mất mát duy trì xu hướng, đào tạo có thể tiếp tục.

混合精度训练(Mixed-precision training) thông qua FP16 计算前向和大部分反向传播, sẽ tăng dung lượng 23 lần, giá trị là FP16 chỉ số phạm vi hạn ngặt. 典型梯度在 FP16 溢出得到Inf,传播到后层成为NaN,次次优化器更新将重权重设为NaN.  PyTorch GradScaler giải pháp là:反向传播前将损失乘以大缩因子,优化器更新前再将梯度除以相同因子.

构建难点是正确连接两者──反缩放前剪,值作用于已缩放梯度;反缩放后剪,则 GradScaler 操作顺序很重要──正确顺序为:`scaler.scale(loss).backward()``scaler.unscale_(optimizer)``clip_grad_norm_``scaler.step(optimizer)``scaler.update()`                                                                                                                                                                                                                                                              

## 概念(The Concept)

```mermaid
flowchart TD
  Forward[在 autocast 中前向传播] --> Loss[FP32 损失]
  Loss --> Scale[scaler.scale loss]
  Scale --> Backward[反向传播 FP16 梯度]
  Backward --> Unscale[scaler.unscale optimizer]
  Unscale --> NormCheck[计算全局 L2 范数]
  NormCheck --> Detect{NaN 或 Inf？}
  Detect -- 是 --> Skip[跳步 + 记录 + scaler.update 减半]
  Detect -- 否 --> Clip[将梯度裁剪到 max_norm]
  Clip --> StepOpt[scaler.step optimizer]
  StepOpt --> Update[scaler.update 翻倍或减半]
  Update --> NextStep[下一步]
  Skip --> NextStep
```

### 全局 L2 范数(Tình chuẩn toàn cầu L2)

L2 là một số hình ảnh của một số lượng mô hình của một mô hình, chứ không phải là một số hình ảnh của một mô hình.`torch.nn.utils.clip_grad_norm_(parameters, max_norm)`Thực hiện: Các hàm quay lại số lượng trước khi cắt, vì vậy bài học này có thể ghi lại giá trị ban đầu cùng với giá trị sau khi cắt, chẩn đoán mỗi bước trong tình huống cắt là rất cần thiết.

### Autocast và GradScaler)

`torch.amp.autocast(device_type)`là trên dưới văn bản quản lý, chọn性地以 FP16 执行符合条件的操作 (多数矩阵乘法类操作)`torch.amp.GradScaler(device_type)`Trong khi đó, các thiết bị được phát hiện là các lỗi định vị.

本课使用 CPU tự độngcast, vì CI có thể chạy;将 `device_type="cpu"`改为 `device_type="cuda"`, cùng một mô hình được chuyển đến CUDA──CPU 上 GradScaler là(Stub):CPU tự độngcast 默认已采用BF16,无需损失缩放; nhưng本课保留调用点,使连接与 GPU 循环相同──

### 检测 NaN 与 Inf(NaN và Inf phát hiện)

检测分两处──首先反向传播前用 `torch.isfinite`检查损失本身;In hoặc NaN 损失不能产生有用梯度,应跳过、不进入优化器──其次在`scaler.unscale_(optimizer)`后,用 `has_non_finite_grad(...)`扫描未缩梯度,遇到任意 Inf或 NaN 就跳步──两项检查共同覆盖前向和反向传播故障──

### 缩放因子诊断 (chẩn đoán yếu tố quy mô)

缩放因子是 GradScaler 内部状态──每步读取 `scaler.get_scale()`, với tỷ lệ học ̊ độ ̊ số ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ ̊ `2^17`Hoặc`2^18`附近和── trong các bài tập bất thường, các yếu tố cao và thấp, biểu hiện độ 时而在范围内、时而越界──不记录就看不到这个诊断信号──

```figure
grad-clip-monitor
```

## 动手实现(Construit It)

`code/main.py`实现:

- `clip_global_l2_norm`:包装 `torch.nn.utils.clip_grad_norm_`, đồng thời quay lại cắt cắt trước sau
- `has_non_finite_grad`:扫描梯度中 NaN 和 Inf của phụ trợ hàm
- `AmpTrainState`: gói mô hình`AdamW`优化器、GradScaler 和 autocast 设备, cung cấp `step(inputs, targets)`, thực hiện cắt cắt hoàn chỉnh, thu nhỏ và gặp gỡ NaN 跳步的管线――
- `StepLog`Với`SkipLog`: cấu trúc từng bước ghi lại
- 演示: train小型 `nn.Linear`模型 20 步,第5 步向梯度注入 Inf,覆盖跳步路径并印日志──

运行:

```bash
python3 code/main.py
```

脚本以零退出, từng bước日志 mỗi dòng 标志为`STEP`Hoặc`SKIP`, ít nhất có một hành vi`SKIP`

## 生产模式(Tình mẫu sản xuất)

Có 4 mô hình làm cho vòng quay trở thành giai đoạn đào tạo sản xuất:

**跳步计数用作告警，而非仅日志行（Skip counter as an alert, not a log line）。**Mỗi lần tập luyện ít nhảy bước bình thường, mỗi vòng hàng trăm lần phải báo cảnh báo: mô hình đang ở trạng thái không thể chịu đựng FP16 , vòng quay chính xác yên tĩnh thất bại.

**裁剪阈值放在配置中（Clip threshold lives in the config）。** `max_norm = 1.0`                                                                                                                                                                                                                                                              

**范数与调度记录到同一 CSV（Norm log goes to a CSV with the schedule）。**CSV 列为`step, lr, grad_l2_pre_clip, grad_l2_post_clip, loss, skipped, skip_reason, scaler_scale`❖ đánh giá mở tài liệu, một cách có thể thấy điều chỉnh, biến đổi thang độ, nhân tố và kết quả nhảy và nguyên nhân.

**即使跳步，每步也执行 `scaler.update()`（Runs every step, even on skip）。**Trong các bước thông thường, máy thu nhỏ đọc và tăng không tính toán, có thể sẽ nhân đôi các yếu tố.`update()`, là lý do tại sao các yếu tố không thay đổi.

## 实际应用( Sử dụng nó)

生产模式:

- **autocast 设备匹配优化器设备（Autocast device matches optimizer device）。**GPU 训练用 `torch.amp.autocast(device_type="cuda")`, CPU sử dụng `torch.amp.autocast(device_type="cpu")`❖ Thiết bị kết hợp sẽ tạo ra sai lầm kiểu tĩnh lặng, biểu hiện cho đường cong mất tích trông giống như bình thường, mô hình không học được nội dung ❖
- **反向传播前检查损失（Loss check before backward）。** `torch.isfinite(loss).all()`Chỉ cần một lần làm lại, chi phí có thể bỏ qua, gặp phải NN ữn mất nhưng có thể bỏ qua toàn bộ bước tập luyện.
- **在 `zero_grad` 中使用 `set_to_none=True`（Set gradients to None）。**     `None`Và không phải là 0, để các trình tối ưu hóa nhảy qua các tính toán không bị ảnh hưởng của các phân tích.

## 交付成果(Ship It)

Trong thực tế`outputs/skill-clip-amp.md`应说明 training step  giá trị cắt  sử dụng với tự độngcast  thiết bị  từng bước CSV trong phiên bản kiểm soát vị trí, cũng như sản xuất nhảy  tốc độ báo  giá trị.

## 练习(Các bài tập)

1. Để tạo ra một số lượng lớn, hãy thử nghiệm bước nhảy đường.
2. 添加 `--bf16`模式, sẽ tự độngcast từ FP16 改 thành BF16。BF16 chỉ số phạm vi rộng hơn, rất ít cần mất mát giảm;验证相同演示跳步率降至零。
3. Thêm đơn vị kiểm tra, xác nhận không xảy ra cắt, thang độ cắt cắt bao bì chính xác quay lại cắt trước sau số lượng:
4. 添加滚动窗口跳步率计算和 CLI 标志, nếu liên tục 100 bước vượt quá giá trị cấu hình, hãy để hoạt động thất bại.
5. 接入规范 CSV 写入(`step, lr, grad_l2_pre_clip, grad_l2_post_clip, loss, skipped, skip_reason, scaler_scale`), mỗi lần tẩy mới, xác nhận Ctrl-C 后文件 vẫn hoàn thiện.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 全局 L2 范数（Global L2 norm） | “裁剪目标（Clip target）” | 所有可训练参数的拼接梯度向量的欧几里得范数 |
| 自动转换（autocast） | “混合精度（Mixed precision）” | 在 `with` 块中选择性以 FP16 或 BF16 执行符合条件的操作 |
| 梯度缩放器（GradScaler） | “损失缩放器（Loss scaler）” | 反向传播前乘损失、优化器步骤前反缩放梯度的辅助组件 |
| 跳步（Skip） | “坏步骤（Bad step）” | 因梯度或损失非有限而拒绝优化器更新，缩放器将因子减半 |
| 缩放因子（Scaling factor） | “缩放器状态（Scaler state）” | GradScaler 当前乘数；连续正常后翻倍，每次跳步减半 |

## 延伸阅读(Vì tiếp tục đọc)

- [Micikevicius 等，混合精度训练（Mixed Precision Training，arXiv 1710.03740）](https://arxiv.org/abs/1710.03740): Khối thâm nhập đầu tiên
- [Pascanu、Mikolov、Bengio，论循环神经网络的训练困难（On the difficulty of training recurrent neural networks，arXiv 1211.5063）](https://arxiv.org/abs/1211.5063): 梯度裁剪 tham khảo
- [PyTorch torch.amp.GradScaler](https://docs.pytorch.org/docs/stable/amp.html): 本课包装的缩放器 API
- [PyTorch torch.nn.utils.clip_grad_norm_](https://docs.pytorch.org/docs/stable/generated/torch.nn.utils.clip_grad_norm_.html): 本课使用的剪剪基本操作
- 阶段 19 第 42 课: 为了循环供语料的下载器
- 阶段 19 第 43 课: Loại sử dụng dữ liệu
- 阶段 19 第 44 课: Kiểm tra các vòng lặp
