# 将指示遵循作为对齐信号 (để theo hướng dẫn như tín hiệu sắp xếp)

> 后续 đối với tập luyện mạnh mẽ dựa trên người phản ứng (Refurcement Learning from Human Feedback,RLHF) mỗi loại chỉ trích đều nhắm vào dòng nước này. Trước khi nghiên cứu làm thế nào để tối ưu hóa áp lực biến dạng chỉ số đại lý (Proxy), bạn phải biết trước chỉ số đại lý này.

**Type:** Learn
**Languages:** Python (stdlib, toy three-stage pipeline), TypeScript
**Prerequisites:** 阶段 10 · 06（监督微调（SFT））、阶段 10 · 07（人类反馈强化学习（RLHF））、阶段 10 · 08（直接偏好优化（DPO））
**Time:** ~45 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Nói ra ba giai đoạn của đường thủy của InstructGPT, cũng như hàm mất mát sử dụng mỗi giai đoạn.
- 解释 tại sao 1.3B mô hình trong việc đánh giá sở thích của con người đã vượt qua quá trình xử lý 175B GPT-3:
- Nói rõ giai đoạn 3 của KL  trừng phạt trong phòng ngự cái gì, cũng như việc loại bỏ nó vì sao sẽ khiến mô hình trở nên trở nên xấu đi để tìm kiếm mô hình hành vi ((Mode-seeking behavior) ]]
- Mô tả về thuế phù hợp (Alignment tax), cũng như phương pháp PPO-ptx của Ouyang 等人 để giảm bớt nó.

## 问题(Vấn đề)

预训语言模型会补全文, thay vì trả lời câu hỏi. 向 GPT-3 提出编写一个反转列表的 Python 函数,你常常会得到另一个提示词.

Các phòng thí nghiệm nghiên cứu nghiêm túc về vấn đề này đều sử dụng sự thiên vị của con người (Human preference) như là chỉ số đại diện cho việc giải quyết vấn đề. Người đánh giá nhìn thấy hai kết quả hoàn chỉnh và chọn một kết quả tốt hơn, mô hình thưởng là bài đánh giá của người đánh giá.

## 概念(The Concept)

### 阶段 1:监督微调(Sau hành tinh chỉnh,SFT)

收集提示词与回答对, trong đó câu trả lời nên là những gì người thiện chí đã viết. Ouyang 等人 đã sử dụng từ các nhà lập trình và OpenAI API 13k 个提示词.

Sự thay đổi của SFT là: mô hình hiện sẽ trả lời câu hỏi, thay vì không còn viết lại câu hỏi. Nó không cung cấp rằng: khi nhiều câu trả lời đều có vẻ hợp lý, người đánh giá thích hơn các tín hiệu của câu trả lời.

### 阶段 2: Mô hình thưởng (RM)

Đối với mỗi lời gợi ý, từ SFT 模型中采样 K 个补全结果, bởi các nhà đánh dấu xếp hạng chúng.`y_w`比 `y_l`Hơn được ưu tiên đối tác, sử dụng:

```math
L_{\text{RM}} = -\log \sigma\big(r(x, y_w) - r(x, y_l)\big)
```

Đây là Bradley-Terry 成 đối với sự mất đi ưu tiên (paralwise preference loss) ⋅ Mô hình thưởng thường được bắt đầu bởi mô hình SFT,并将语言模型头 (LM head) thay đổi thành标量头 (标量头) ⋅ Scalar head (Scalar head) ⋅

奖励模型规模很小: đối với 175B của InstructGPT,6B就已经足够了──它们也很脆弱:论文第 5 节主要讨论在小规模实验中出现的奖励投机 (奖励投机) 奖励黑客行为──

### 阶段 3:带 KL 惩罚的 PPO(PPO với hình phạt KL)

定义以下目标函数:

```math
J(\pi) = \mathbb{E}_{x \sim D,\, y \sim \pi(\cdot \mid x)} \big[ r(x, y) \big] - \beta \, \mathrm{KL}\big(\pi(\cdot \mid x) \,\|\, \pi_{\text{SFT}}(\cdot \mid x)\big)
```

Sử dụng PPO tối đa hóa  mục tiêu`pi`偏离SFT 策略过远. Không có phần này, các trình ưu đãi sẽ tìm thấy các mẫu đối kháng (đặc biệt là các ví dụ đối lập): những chuỗi này có điểm số cao trong mô hình thưởng, vì mô hình thưởng chưa bao giờ thấy chúng, chứ không phải vì con người thực sự thích chúng.

KL là số`beta`là siêu参数 quan trọng nhất trong RLHF (Hyperparameter) ⋅ nó quá thấp sẽ dẫn đến sự cải tiến của SFT, quá cao không thể đạt được được cải tiến hơn SFT ⋅

### 对齐税 (Gi thuế sắp xếp)

经过RLHF 后, mô hình được người thích hơn, nhưng trong tiêu chuẩn基准测试 (Bênchmark)SquAD、HellaSwag 和 DROP xuất hiện sự suy giảm hiệu suất.

```math
J_{\text{ptx}}(\pi) = J(\pi) + \gamma \, \mathbb{E}_{x \sim D_{\text{pretrain}}} \big[ \log \pi(x) \big]
```

PPO-ptx sau đó trở thành một thực tiễn tiêu chuẩn.

### Kết quả

Trong khoảng 70% trường hợp, người dùng chọn lựa hơn 1.3B của InstructGPT ((SFT + RM + PPO-ptx), thay vì 175B cơ sở GPT-3── đối với các dấu vết từ dòng sản xuất, khoảng cách này cũng sẽ mở rộng── con số này thể hiện hai điểm:

1. Đối với sự phù hợp) với khả năng (capacity) là kích thước khác nhau.
2. 能力下限由基础模型决定──你不能通过RLHF 让基础模型知道它从未见过的事实──

### Tại sao đây là điểm tham chiếu cho giai đoạn 18)

Mỗi loại chỉ trích trong các khóa học tiếp theo đều nhắm vào một phần nào đó của dòng chảy này, bao gồm cả phần thưởng投机(第 2 课)  trực tiếp ưu tiên tối ưu hóa (Direct Preference Optimization,DPO,第 3 课) (Sycophancy,第 4 课) 宪法 AI (Constitutional AI,CAI,第 5 课) 潜伏智能体 (潜伏智能体)  Trình thức ngủ,第 7 课)  giả mạo đối với  Lập hợp giả mạo,第 9 课)    Ứng dụng đầu tư (奖励投机)                                                                                                                                                                                

```figure
al-instruct-pipeline
```

## 实际应用( Sử dụng nó)

`code/main.py`Sử dụng đồ chơi Ưu tiên dữ liệu mô phỏng ba giai đoạn này. Cơ sở  chiến lược tương đương với một đồng xu có sự định vị trên động tác {A, B, C}. SFT giai đoạn 1 trên 200 个提示词 模仿标注员的动作.

需要观察的内容:

- So sánh`beta = 0.1`Với`beta = 0.0`时的奖励轨迹──
- 观察 $\mathrm{KL}(\pi \Vert \pi_{\text{SFT}})$随训练步数的变化──
- So sánh phân phối động tác cuối cùng với ưu tiên của người đánh dấu.

## 交付成果(Ship It)

本课生成 `outputs/skill-instructgpt-explainer.md` Đưa ra RLHF 流水线描述或论文摘要, nó sẽ xác định trong ba giai đoạn nào được sửa đổi  Mỗi giai đoạn sử dụng hàm mất mát, cũng như liệu có các quy định chính thức của KL 惩罚或等效 (KLHF 流水线描述或论文摘要, nó sẽ xác định những giai đoạn nào được sửa đổi 

## 练习(Các bài tập)

1. 运行 `code/main.py`❖ thiết lập`beta = 0.0`, báo cáo thực hiện 200 lần PPO 更新后的动作分布──用一段话解释寻模行为──

2.  sửa đổi mô hình thưởng, làm cho nó có sự chuyển hướng +0.5 đối với động tác B, để mô phỏng các lỗ hổng thưởng.`beta = 0.1`运行 PPO──KL 惩罚能否阻止策略利用这个偏置? 当 `beta`Vì sao, việc sử dụng này bắt đầu xuất hiện?

3. 阅读 Ouyang 等人的论文(arXiv:2203.02155)图 1──分别运行 1、5、20、100次 PPO 更新,并相对于 SFT 模型测量偏好,复现标注员偏好曲线──

4. Bài luận                                                                                                                                                                                                                                                              

5. Trong dữ liệu ưu tiên tương tự, sẽ thay đổi PPO 损失 thành DPO (Phase 10 · 08)  So sánh chuyển hướng chiến lược cuối cùng (KL) và chuyển hướng phần thưởng cuối cùng (KL) của SFT.

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 监督微调（SFT） | “指令微调” | 第 1 阶段：在提示词与回答对上使用交叉熵进行微调 |
| 奖励模型（Reward model） | “RM” | 以（提示词，回答）为输入的标量回归器，在成对标签上使用 Bradley-Terry 损失训练 |
| Bradley-Terry | “成对偏好损失” | $-\log \sigma(r_w - r_l)$；将成对排序转化为二分类 |
| KL 惩罚（KL penalty） | “正则化项” | `beta * KL(pi \|\| pi_SFT)`，使强化学习策略保持在 SFT 锚点附近 |
| PPO-ptx | “混入预训练的 PPO” | 将一部分预训练对数似然加入 PPO 目标，以抵消对齐税 |
| 对齐税（Alignment tax） | “RLHF 性能退化” | RLHF 之后，在非 RLHF 目标的标准基准测试上出现的性能下降 |
| 标注员偏好（Labeler preference） | “真实值” | 人类排序的样本；奖励模型是它的统计代理，而不是“人类价值观”的统计代理 |

## 延伸阅读(Vì tiếp tục đọc)

- [Ouyang 等：通过人类反馈训练语言模型遵循指令（Training language models to follow instructions with human feedback，arXiv:2203.02155）](https://arxiv.org/abs/2203.02155):InstructGPT 论文, là hậu续 tất cả RLHF 流水线的基础──
- [Stiennon 等：从人类反馈中学习摘要生成（Learning to summarize from human feedback，arXiv:2009.01325）](https://arxiv.org/abs/2009.01325): sẽ sử dụng RLHF để kết hợp các nghiên cứu tiên phong.
- [Christiano 等：从人类偏好中进行深度强化学习（Deep reinforcement learning from human preferences，arXiv:1706.03741）](https://arxiv.org/abs/1706.03741)Mô tả hình thức về tập luyện mạnh mẽ dựa trên sự ưu tiên ban đầu:
- [Bai 等：使用 RLHF 训练有帮助且无害的助手（Training a Helpful and Harmless Assistant with RLHF，arXiv:2204.05862）](https://arxiv.org/abs/2204.05862):Anthropic 在 InstructGPT 流水线基础上提出的有助且无害(Helpful and Harmless,HH) mở rộng
