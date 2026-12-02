# 训练循环与评估(Thay thuật đào tạo và đánh giá)

> Chuyển tập không đo sẽ cung cấp giả thuyết.`calc_loss_batch` phụ trợ hàm ∞ để lại trên dữ liệu `evaluate_model`评估 、 mỗi bước thực hiện một lần `generate_and_print_sample`定性探测, cũng như JSONL 损失日志 của kế tiếp vẽ.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 30 至 35 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 构建训练循环,为下一词元预测正确对齐输入和目标,计算交叉(Cross-entropy) mất mát
- 配置 AdamW, làm cho giảm trọng lượng (重衰减) ảnh hưởng đến trọng lượng, không ảnh hưởng đến LayerNorm hoặc偏置张量──
- 实现线性预热 (Linear warming) 加余弦衰减 (加余弦衰减) 代衰退 (Cosine decay) 代的学习率调度,读懂学习率随时间变化──
- 用 `evaluate_model`Trong khi đó, các hoạt động khác nhau có thể được đánh giá bằng các phương pháp khác nhau.
- Mỗi bước`generate_and_print_sample`sinh trọn hình, tranh giành hơn mất đường cong sớm phát hiện ra phát tán.
- sẽ dần dần mất tích kéo dài đến JSONL, để tái tải ̊ vẽ,并 sẽ tập nhật ký như các vật liệu giao hàng.

## 问题(Vấn đề)

Chỉ in mất mát, không làm gì khác cũng không có 3 thiếu sót. Nó không thể nói cho bạn xem mất mát có phải vì lý do chính xác hay không: mô hình có thể vượt quá tập hợp tập luyện, nhưng không thực sự học tập phổ biến. Nó không thể nói cho bạn xem liệu có bắt đầu phát tán: mất mát có thể tăng lên một bước sau khi phục hồi, cũng có thể tăng lên một bước sau khi sụp đổ. Nó cũng không thể nói cho bạn mô hình học được những gì: mất mát là quy mô, tạo mẫu nhưng đó là một câu.

Chuyển tập này được tiến hành từ ba khía cạnh: mỗi bước đo tập số lượng mất, mỗi bước đo bỏ số lượng mất, mỗi bước từ cố định提示词生成续写;; tập nhật ký rơi vào JSONL, để biến vật này thành ghi chép hành vi vòng lặp;;

## 概念(The Concept)

```mermaid
flowchart TB
  D[(词元张量<br/>训练 + 验证)] --> B[构建批次<br/>输入 + 移位一位的目标]
  B --> F[前向传播<br/>逻辑值]
  F --> L[交叉熵<br/>展平批次与时间维度]
  L --> Bw[反向传播]
  Bw --> Cg[裁剪梯度范数]
  Cg --> Step[AdamW 更新]
  Step --> Sched[余弦学习率调度]
  Sched --> JL[追加步骤记录<br/>到 losses.jsonl]
  JL --> Probe{当前是探测步骤吗？}
  Probe -- 是 --> Eval[在验证集执行 evaluate_model]
  Probe -- 是 --> Sample[generate_and_print_sample]
  Probe -- 否 --> Next[下一步]
  Eval --> Next
  Sample --> Next
```

Trong số đó, hai điểm quan trọng không dễ nhận thấy là mất mát đối với sự hòa thuận và sự suy giảm của nhóm.

### 损失对齐(Lối xếp thất bại)

模型在每个位置预测下一词元──如果输入批次的词元为 `[t0, t1, t2, t3]`, mục tiêu của các lô phải là`[t1, t2, t3, t4]`◊交叉基于展平的 `(batch * seq, vocab)`Và mục tiêu`(batch * seq,)`計算──忘移位就会训练模型预测自己,损失虽然趋向零,却学不到有用内容──

### AdamW 衰减分组(AdamW phân rã)

权重减正则化(Regularize)权重张量,但不应作用于归纳缩缩或偏置──对 LayerNorm 缩缩施加减,将其逐渐推向零,破坏归纳化──对偏置施加衰减在数学上无害,但浪费计算──标准分组是:矩阵形张量(线性权重、嵌入表) sử dụng衰减,类似缩放或平移的参数不使用──

### 预热加余弦调度(Warmup cộng với lịch trình cosine)

预热在100步内将学习率从零升到目标值,让优化器状态有时间建立――余弦衰减在余下步骤将学习率降回接近零,让最后阶段使用小步长微调权重―― đây là sự sắp xếp phổ biến nhất trong các khóa đào tạo LLM, vì nó loại bỏ phần lớn các vấn đề dễ dàng trong ban đầu 1000 bước và cuối 1000 bước――

### 留出评估(Đánh giá được thực hiện)

`evaluate_model`Trong thử nghiệm phân chia trên vận hành số lượng cố định của lô, tích lũy mất, trừ số lượng lô sau trả lại. Không tính độ, không cho phép bất cứ lúc nào mất hoạt động.

### 定性采样作为早期信号 (tạm dịch: 定性采样作为早期信号)

训练损失下降顺利,生成样本却全是相同词的模型出问题,损失曲线看起来平坦,生成样本却逐渐变为连贯词语的模型,学习,定性探测比阅读完整曲线快,能捕捉标志遗漏情况,

```figure
cap-training-loop
```

## 动手实现(Construit It)

`code/main.py`实现:

- `make_batches(token_ids, batch_size, context_length)`:将长词元张量切为输入与目标对──
- `calc_loss_batch(model, inputs, targets)`:执行前向传播、展平,并返回标量交叉──
- `evaluate_model(model, val_loader, max_batches)`Trong trường hợp không tính toán, số lượng xác nhận được xác định, trả lại tổn thất trung bình.
- `generate_and_print_sample(model, prompt, max_new_tokens)`: đối với cố định提示词运行 第35 课的生成函数并印结果──
- `build_param_groups(model, weight_decay)`:生成分成两组的 AdamW 参数列表──
- `cosine_with_warmup(step, warmup_steps, total_steps, max_lr, min_lr)`: quay lại với định hướng của tỷ lệ học.
- `train(...)`: thực hiện chu kỳ, kéo dài `outputs/losses.jsonl`,并每 `eval_every`步印评估损失和一个样本.
- 演示: tập luyện mô hình nhỏ trên dữ liệu tổng hợp ít bước, viết vào JSONL 日志, in探测点印评估损失和样本──CPU 上远不到一分即可运行完毕──

运行:

```bash
python3 code/main.py
```

输出 bao gồm các bước đánh giá mất và tạo mẫu của từng bước tìm kiếm, cũng như cuối cùng `outputs/losses.jsonl`, có thể sử dụng`json.loads`Đưa đi.

## 技术(Stack)

- `torch`提供自动微分、优化器和模块──
- `main.py`Trong bản địa tái thực hiện  35 课 `GPTModel`及其支持模块──

## 实际生产模式(Phương pháp sản xuất trong tự nhiên)

Có 3 mô hình để làm cho vòng lặp giáo dục thay đổi để có thể tập trung vào việc thực hiện một đêm.

**梯度范数裁剪不可省略（Gradient norm clipping is non negotiable）。**坏批次(异常数据、学习率突增、数值边界情况) có thể tạo ra một sự thay đổi lớn, phá hủy một vài giờ tập luyện.`backward`后,`step`前执行 `torch.nn.utils.clip_grad_norm_(params, max_norm=1.0)`, có thể để tối ưu hóa giữ trong phạm vi an toàn.

**使用可恢复的 JSONL 日志，而非 pickle 状态（Resumable JSONL logging, not pickled state）。**Sẽ dần dần mất đi`{"step": int, "train_loss": float, "lr": float}`JSONL 行保存很耐用: 崩后仍留下可读交付物,可用 grep 搜索,三十行 Python 即可绘图,还能读取最后一步恢复训练──pickle 状态绑定到生成文件时的精确模块布局,重构后很容易失效──

**从固定切片获取评估批次（Eval batches drawn from a fixed slice）。**验证词元在脚本启动时就被切分成批次,而不是临时切分;可复现性依赖于各运行的评估批次完全一致;否则两运行的评估损失比既衡模型,也同样衡量批次顺序变化.

## 实际应用( Sử dụng nó)

- Các cấu trúc xương của vòng lặp này cũng có thể được đào tạo trên dữ liệu thực 124M mô hình.`datasets`风格加载器, vòng không cần sửa đổi
- JSONL 日志 là một lần đào tạo sẽ được chuyển thành chứng minh của việc giao hàng.
- 定性样本探测是底检查,标量损失无法替代──

## 练习(Các bài tập)

1. 添加 `weight_decay_groups()` đơn vị kiểm tra, xác nhận quy mô và định vị các tham số vào nhóm không suy giảm, trọng lực tuyến tính và tích tụ trọng lực vào nhóm suy giảm.
2. Sử dụng các ký tự trong các tập tin văn bản nhỏ thay thế các ký tự trong các tập tin văn bản nhỏ, để cho phép trình bày tập luyện có thể đọc nội dung.
3. 为余弦调度添加等于 `max_lr`10% của`min_lr`Giới hạn, vẽ lại.
4. Ngoài JSONL 日志外, mỗi `eval_every`步保存检查点──添加 `resume_from`标志, tái tải mô hình và trạng thái tối ưu hóa器
5. Trong mất tích bên cạnh ghi lại từng bước吞吐量 (per second word元 number), xác nhận nó vẫn ở trong vùng ổn định.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 损失对齐（Loss alignment） | “移位一位（Shift by one）” | 输入词元在位置 0..T-1，目标在 1..T；在展平后的形状上计算交叉熵 |
| 衰减分组（Decay split） | “两组（Two groups）” | AdamW 对矩阵形状张量施加权重衰减，对缩放或偏置张量不施加衰减 |
| 预热（Warmup） | “爬升（Ramp）” | 学习率在固定步数内从零升至目标值，让优化器状态得以建立 |
| 评估批次（Eval batches） | “留出批次（Held out batches）” | 验证词元张量的固定切片，脚本启动时切分一次，每次探测使用相同批次 |
| 定性探测（Qualitative probe） | “打印样本（Sample print）” | 每 K 步打印固定提示词的短生成结果，捕捉仅靠损失无法发现的失败模式 |

## 延伸阅读(Vì tiếp tục đọc)

- 阶段 19 第 35 课: mô hình xoay quanh
- 阶段 19 第 37 课:向同一模型加载预训权重──
- 阶段 10 第 04 课(预训练微型 GPT): thực tế trên dữ liệu流程──
- 阶段 10 第 10 课 评估):交叉损失以外的更广泛评估内容──
