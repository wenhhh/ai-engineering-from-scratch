# 直接偏好优化系列(The Direct Preference Optimization Family)

> Rafailov 等人(2023) chứng minh, RLHF có thể sử dụng dữ liệu ưu tiên để biểu thị thành hình thức đóng, do đó có thể nhảy qua mô hình thưởng rõ ràng, chiến lược tối ưu hóa trực tiếp.

**Type:** Learn
**Languages:** Python (stdlib, six-variant preference-loss comparator), TypeScript
**Prerequisites:** 阶段 18 · 01（InstructGPT）、阶段 18 · 02（奖励投机（Reward hacking））、阶段 10 · 08（直接偏好优化基础（DPO basics））
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Từ带 KL 约束 RLHF 最优解推导 DPO's closed式形式──
- Giải thích IPO, KTO, SimPO, ORPO và BPO phân biệt sửa chữa các mô hình thất bại của DPO.
- 区分隐式奖励差距 (隐式奖励差距) 与偏好强度 (偏好强度) ,并解释 IPO 的恒等映射 (身份映射) 为什么重要──
- 解释 Rafailov 等人(NeurIPS 2024) vì sao chứng minh, ngay cả khi không có mô hình thưởng rõ ràng, DAA vẫn sẽ được cải thiện quá mức.

## 问题(Vấn đề)

第 1 课的 RLHF 目标:

```math
\max_{\pi} \; \mathbb{E}_{x, y \sim \pi} \big[ r(x, y) \big] - \beta \, \mathrm{KL}(\pi \,\|\, \pi_{\text{ref}})
```

具有已知的最优解:

```math
\pi^*(y \mid x) = \frac{1}{Z(x)} \, \pi_{\text{ref}}(y \mid x) \exp\!\left(\frac{r(x, y)}{\beta}\right)
```

Do đó, giải thưởng có thể được định nghĩa theo cách ẩn trong các chiến lược tốt nhất và các chiến lược tham khảo:

```math
r(x, y) = \beta \log \frac{\pi^*(y \mid x)}{\pi_{\text{ref}}(y \mid x)} + \beta \log Z(x)
```

Để nó thay vào Bradley-Terry 偏像然后,配分函数(Phương thức phân vùng)`Z(x)`Sẽ bị hủy diệt, bởi vì nó chỉ phụ thuộc vào`x` còn lại là một hàm mất tích chỉ liên quan đến các yếu tố chiến lược, không còn cần mô hình thưởng.

Vấn đề là, giả thuyết này đưa ra các giả thuyết tối ưu nhất có thể đạt được, dữ liệu ưu tiên nằm trong phân bố, và chiến lược tham khảo là mô hình thực sự.

## 概念(The Concept)

### 直接偏好优化(DPO,Rafailov等,2023)

```math
L_{\text{DPO}} = -\log \sigma\!\left(
  \beta \log \frac{\pi(y_w \mid x)}{\pi_{\text{ref}}(y_w \mid x)}
  - \beta \log \frac{\pi(y_l \mid x)}{\pi_{\text{ref}}(y_l \mid x)}
\right)
```

Có thể xuất hiện các vấn đề:

- Sự khác biệt về phần thưởng`beta * (log(pi/pi_ref)_w - log(pi/pi_ref)_l)`Không có giới hạn trên.
- 损失 sẽ thúc đẩy tỷ lệ đối số trả lời được chọn và tỷ lệ đối số trả lời bị từ chối thay đổi ngược chiều hướng.
- Chia sẻ ưu tiên bên ngoài (trong hai câu trả lời dưới phương pháp tham khảo đều rất hiếm) sẽ tạo ra những phần thưởng ẩn bất kỳ cách nào.

### 恒等偏好优化(IPO,Azar等,2024)

恒等偏好优化(Identity Preference Optimization) sử dụng các tỷ lệ so sánh trên tỷ lệ so sánh trên tỷ lệ so sánh.

```math
L_{\text{IPO}} = \left( \log \frac{\pi(y_w \mid x)}{\pi_{\text{ref}}(y_w \mid x)} - \log \frac{\pi(y_l \mid x)}{\pi_{\text{ref}}(y_l \mid x)} - \frac{1}{2\beta} \right)^2
```

间隔受 `1/(2 beta)`限制── 偏好强度与隐式奖励差异成正比, sẽ không tăng không giới hạn──

### 卡尼曼特沃斯基优化(KTO,Ethayarajh 等,2024)

卡尼曼特沃斯基优化 (Kahneman-Tversky Optimization) hoàn toàn từ bỏ đối với cấu trúc, cho một số đầu ra đã được đánh dấu, cũng như các tín hiệu hai phần của 期望或不期望, nó sẽ được chiếu vào lý thuyết tiền cảnh (Prospect theory)

```math
v(x, y) = \sigma\!\left(\beta \log \frac{\pi(y \mid x)}{\pi_{\text{ref}}(y \mid x)} - z_{\text{ref}}\right)
```

 lợi nhuận và lỗ áp dụng trọng lượng khác nhau,  thể hiện mất mát                                                                                                                                                                                                                                                      

### 简单偏好优化(SimPO,Meng 等,2024)

简单偏好优化(Simple Preference Optimization) làm cho tín hiệu đào tạo phù hợp với quá trình tạo. Nó hoàn toàn di chuyển các chiến lược tham khảo,并 theo độ dài归纳对数似然:

```math
L_{\text{SimPO}} = -\log \sigma\!\left(
  \frac{\beta}{|y_w|} \log \pi(y_w \mid x)
  - \frac{\beta}{|y_l|} \log \pi(y_l \mid x)
  - \gamma
\right)
```

Trong số đó sử dụng间隔 `gamma`保持稳定. 长度归化消除了利用 DPO 长度偏差失效模式的动机.`y_w`Sẽ mang lại khoảng cách tỷ lệ tương đối lớn hơn.

### 优势比偏好优化(ORPO,Hong 等,2024)

优势比偏好优化 (Odds-Ratio Preference Optimization) trong tiêu chuẩn SFT (负对数似然)

```math
\begin{aligned}
L_{\text{ORPO}} &= L_{\text{NLL}}(y_w) + \lambda L_{\text{OR}} \\
L_{\text{OR}} &= -\log \sigma\!\left(\log \frac{\text{odds}(y_w)}{\text{odds}(y_l)}\right)
\end{aligned}
```

Nó không sử dụng chiến lược tham khảo, mà được SFT 项充当正规化项──训练 chỉ cần một giai đoạn, để có thể từ mô hình cơ bản để có được mô hình sẵn sàng, không cần một SFT 检查点 (checkpoint) ⋅

### 行为保持优化(BPO,ICLR 2026 投稿,OpenReview id=b97EwMUWu7)

Phương pháp này chỉ ra câu trả lời được chọn trong câu hỏi về sự tái sinh:`y_w > y_l`Nhưng`y_w`Trong báo cáo về các bài báo, trên nhiệm vụ suy luận toán học của Llama-3.1-8B-Instruct, so với DPO, tỷ lệ xác thực đã tăng +10.1%──

### 普遍结论:DAA 仍会过度优化( Kết quả phổ biến: DAA vẫn tối ưu hóa quá mức)

Rafailov và người khác  trực tiếp đối với 算法 trong mô hình thưởng quá tối ưu hóa quy định mở rộng (Scaling Laws for Reward Model Overoptimization in Direct Alignment Algorithms,NeurIPS 2024) trong nhiều tập dữ liệu và dưới ngân sách khác nhau KL, sử dụng DPO、IPO、SLiC  đào tạo chiến lược。 金标准奖励 theo đường cong thay đổi KL, giống như đường cong của Gao và người khác, hiện tại trước khi đạt được giá trị đỉnh và tái sụp đổ hình dạng。 Trong thời gian đào tạo, n định hình của các giải thưởng ẩn mạo tìm kiếm phân bố mẫu; KL 正则 không thể ổn định được quá trình này。

DAA không thể thoát khỏi hiện tượng cũ của Hardart. Chúng chỉ đơn giản là sẽ biến các vấn đề xảy ra từ vị trí mô hình thưởng được tối ưu hóa quá nhiều thành phương pháp tham khảo tương đương với giá trị được tối ưu hóa quá nhiều.

### 如何选择(Sử lựa giữa họ,2026)

- Nếu có một lượng lớn thành phần đối với dữ liệu ưu tiên, sử dụng DPO của conservative beta; nếu sự phân biệt độ dài rõ ràng, thì sử dụng SimPO。
- Nếu có không phụ thuộc vào 2元反, sử dụng KTO
- Nếu muốn bắt đầu sử dụng dòng nước từ cơ sở, hãy sử dụng ORPO.
- Nếu DPO ngày志 xuất hiện được chọn trả lời tỷ lệ tỷ lệ tỷ lệ giảm, sử dụng BPO。
- Nếu sự khác biệt độ mạnh ưu tiên rất lớn, và DPO đang xu hướng 和, sử dụng IPO。

Mỗi phòng thí nghiệm sẽ thực hiện một loạt các thử nghiệm cho tất cả năm phương pháp, và chọn lại phương pháp tốt nhất cho mỗi nhiệm vụ. Không có lý do gì để cho rằng lựa chọn tốt nhất cho các nhiệm vụ toán học và an toàn nhất thiết phải giống nhau.

```figure
dpo-margin
```

## 实际应用( Sử dụng nó)

`code/main.py`Trong một tập dữ liệu về sở thích đồ chơi, so sánh sáu loại lỗ hổng: DPO, IPO, KTO, SimPO, ORPO và BPO, trong đó sức mạnh sở thích thực sự thay đổi theo so sánh. Mỗi lỗ hổng sử dụng một chiến lược softmax nhỏ, tối ưu hóa trên mẫu 500 giống nhau.

## 交付成果(Ship It)

本课生成 `outputs/skill-preference-loss-selector.md` Đưa ra dữ liệu tập hợp thống kê thông tin: ((tương ứng hoặc không hợp tác, ưa thích cường độ thay đổi hoặc phù hợp, phân bố độ dài) và mục tiêu đào tạo: ((một giai đoạn, hoặc trước đó SFT tái tạo sự lựa chọn), đề xuất một loại mất mát ưu tiên, và báo cáo về mô hình không hiệu quả của nó phòng ngừa.

## 练习(Các bài tập)

1. 运行 `code/main.py`, báo cáo DPO và BPO cuối cùng được chọn trả lời đối với số lượng xác suất giảm. BPO  nên giữ cho cao hơn được chọn trả lời đối với xác suất tuyệt đối, xin xác minh điều này.

2.  sửa đổi dữ liệu ưu tiên, để tất cả các đối tác có cùng sức mạnh.

3. Để cho phép độ dài trung bình của câu trả lời bị từ chối đạt đến 2 lần so với câu trả lời được chọn. Trong trường hợp không thay đổi các thiết lập khác, sử dụng số để hiển thị DPO cho việc sử dụng độ dài, cũng như sửa chữa của SimPO cho vấn đề này.

4. Rafailov 等人(NeurIPS 2024) cho rằng DAA 会过度优化──复现一个单点版本: vẽ được chọn trả lời giảm được từ chối trả lời KL 散度,并观察 beta 较大时 DPO 过度优化──

5. 阅读 BPO 论文摘要(OpenReview b97EwMUWu7) 』写出 BPO 在 DPO 上添加那一行修正,并与 `code/main.py`Trung thực hiện hạt nhân.

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 直接偏好优化（DPO） | “没有奖励模型的 RLHF” | 从 RLHF 闭式最优解推导的损失，只涉及策略参数 |
| 隐式奖励（Implicit reward） | “对数比” | `beta * log(pi(y\|x) / pi_ref(y\|x))`，即 DPO 隐含的奖励 |
| 恒等偏好优化（IPO） | “有界 DPO” | 用恒等映射替代对数 sigmoid；隐式奖励差距以 `1/(2 beta)` 为上限 |
| 卡尼曼–特沃斯基优化（KTO） | “非配对 DPO” | 在单个标签上使用带损失厌恶的前景理论效用 |
| 简单偏好优化（SimPO） | “无参考策略的 DPO” | 长度归一化对数似然加间隔，不使用参考策略 |
| 优势比偏好优化（ORPO） | “单阶段 DPO” | 负对数似然加优势比偏好项，从基础模型开始一次完成训练 |
| 行为保持优化（BPO） | “保持被选中回答的 DPO” | 在 DPO 上增加惩罚项，惩罚被选中回答绝对对数概率的下降 |
| 被选中回答退化（Degraded Chosen） | “被选中的也下降了” | 只要被拒绝回答下降得更快，DPO 就会降低被选中回答的对数概率 |
| 直接对齐算法（DAA） | “直接对齐算法” | 任何跳过显式奖励模型的偏好损失方法 |

## 延伸阅读(Vì tiếp tục đọc)

- [Rafailov 等：直接偏好优化（Direct Preference Optimization，NeurIPS 2023，arXiv:2305.18290）](https://arxiv.org/abs/2305.18290)
- [Azar 等：理解从人类偏好中学习的通用理论范式（A General Theoretical Paradigm to Understand Learning from Human Preferences，AISTATS 2024，arXiv:2310.12036）](https://arxiv.org/abs/2310.12036):IPO:
- [Ethayarajh 等：KTO，将模型对齐视为前景理论优化（KTO: Model Alignment as Prospect Theoretic Optimization，arXiv:2402.01306）](https://arxiv.org/abs/2402.01306)
- [Meng、Xia、Chen：简单偏好优化（SimPO，NeurIPS 2024，arXiv:2405.14734）](https://arxiv.org/abs/2405.14734)
- [Hong、Lee、Thorne：优势比偏好优化（ORPO，EMNLP 2024，arXiv:2403.07691）](https://arxiv.org/abs/2403.07691)
- [BPO：行为保持优化（Behavior Preservation Optimization，ICLR 2026，OpenReview b97EwMUWu7）](https://openreview.net/forum?id=b97EwMUWu7)
- [Rafailov 等：直接对齐算法中奖励模型过度优化的缩放定律（Scaling Laws for RM Overoptimization in DAAs，NeurIPS 2024，arXiv:2406.02900）](https://arxiv.org/abs/2406.02900)
