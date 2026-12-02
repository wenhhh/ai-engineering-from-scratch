# 扩展定律(Cơ luật quy mô)

> Kaplan 2020 年论文说:模型越大,损失越低──Hoffmann 2022 年论文说:你们训练不足──计算资源分为参数与词元两部分,如何分配不显而易见──

**Type:** Learn
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 7 · 07（GPT）
**Time:** ~45 分钟

## 问题(Vấn đề)

Khi có C FLOPs  luyện ngân sách并 muốn có mô hình tốt nhất, có hai điều chỉnh tham số:

1. **多少参数（N）？**Mô hình càng lớn, dung lượng càng cao.
2. **多少训练词元（D）？**Số liệu càng nhiều, dung lượng sử dụng càng đầy đủ.

FLOPs gần似按 `6 × N × D`扩展── có thể nâng cao N、 giảm D, cũng có thể nâng cao D、 giảm N── loại nào tốt hơn?

Trước năm 2022, câu trả lời là: N大力增加N── GPT-3(2020) có 175B 参数, trong khoảng 300B 词元上训练, mỗi参数 khoảng 1,7 词元── Kaplan 扩展定律支持这一做法──

Hoffmann 等(2022) tập Chinchilla 小型模型家族时发现不同结论:最优比例更接近**每参数 20 个词元** Số lượng đào tạo của GPT-3 thiếu khoảng 10 lần.

Năm 2026 thuộc về thế giới của Chinchilla 定律, nhưng có một bước ngoặt quan trọng. Llama 3 8B đã đào tạo 15 tỷ từ, mỗi số 1,875 từ, đạt Chinchilla tối ưu tỷ lệ 94 lần. Đối với mô hình sử dụng quy mô lớn, tính toán chi phí quan trọng hơn so với chi phí đào tạo, do đó vượt qua quá trình đào tạo của Chinchilla, để đổi lấy việc sử dụng nhỏ hơn, là thực hành tiêu chuẩn năm 2026.

## 概念(The Concept)

![Chinchilla 曲线：不同 N/D 比例下损失与计算量的关系](../assets/scaling-laws.svg)

### Hoffmann 定律 (Luật Hoffmann)

Chinchilla 论文给出的损失规律为:

```math
L(N, D) = \frac{A}{N^\alpha} + \frac{B}{D^\beta} + E
```

- $N$= 参数量(不含嵌入)
- $D$= 训练词元数──
- $\alpha \approx 0.34$$\beta \approx 0.28$(大致对称)
- $E \approx 1.69$, không thể mất giới hạn.
- $A \approx 406$$B \approx 411$

扩展时,两项相互权衡──固定计算量($C = 6ND$), đối với $N$求导并求解──采用上述 $\alpha$Với$\beta$时, chỉ số yêu cầu phân biệt khoảng$N$取 0.45$D$lấy 0.55, do đó tỷ lệ tối ưu nhất sẽ thay đổi chậm theo ngân sách;`code/main.py`通过网格搜索求解. 通过网格搜索求解. 通过网格搜索求解. 通过网格搜索求解.$D = 20N$代入 $C = 6ND$,经验法则写作:

```math
\begin{aligned}
N_{\text{opt}} &\approx 0.22 \times (C/6)^{0.5} \\
D_{\text{opt}} &\approx 4.5 \times (C/6)^{0.5} \\
D_{\text{opt}} / N_{\text{opt}} &\approx 20
\end{aligned}
```

计算最优: mỗi参数 20 个词元。

### Tại sao vẫn cần quá tập luyện (Why over-training anyway)

Chinchilla tối ưu hóa mỗi tập FLOP giảm thiểu thiệt hại tập luyện. Nhưng chi phí tập luyện chỉ trả một lần, chi phí suy đoán vẫn tiếp tục được trả.

Đối với dịch vụ hàng tháng 1 tỷ từ, các nhà nghiên cứu đã tối ưu hóa tổng chi phí.

- 能放入消费级GPU.
- 延迟 chỉ dành cho Chinchilla 最优 70B 模型的一小部分──
- 质量 đối với hầu hết các nhiệm vụ đã đủ gần.

DeepMind 2024 论文过度训练是新的最优(Over-training là tối ưu mới) đối với nó đã được hình thức hóa.

### 涌现与平滑性 (Tình hình xuất hiện và trơn tru)

Một cách nói là: toán học, nhiều bước suy luận, theo dõi các chuỗi tư tưởng và khả năng sẽ xuất hiện đột ngột ở một số quy mô.

Schaeffer 等(2023) cho rằng đây là giả thuyết đo lường: xu hướng chỉ số sử dụng không liên tục đánh giá, như xác định phù hợp, đạt được tỷ lệ xác định của giá trị, che giấu sự cải thiện bình thường của giá trị logic tầng dưới.

Sự đồng ý năm 2026 là: dựa trên dự đoán mất mát liên tục đáng tin cậy, cơ sở nhảy thường là giả thuyết của các nhà đánh giá.

### 2026 年全貌(Tình ảnh năm 2026)

扩展定律 vẫn còn hiệu lực, nhưng:

| 因素 | 如何变化 |
|--------|-------------|
| 数据质量 | 筛选“好”词元（Phi 式）带来 >2× 有效计算量的曲线位移 |
| MoE | 总参数与激活 FLOPs 解耦，按激活 FLOPs 研究扩展定律 |
| 后训练 | 某些能力（指令遵循、代码）受 SFT+RLHF 影响大于预训练 |
| 多模态 | 图像与文本词元共同扩展，各模态有独立曲线 |
| 合成数据 | 模型生成训练数据，有效计算量可产生复合收益 |

Muon 优化器(Kimi Moonlight,2024) trong cùng dữ liệu dưới相相较 AdamW 展示约2× 有效计算量收益──部分 2026年训练默认使用 Muon──它改变扩展定律的绝对常数,而不是形状──

```figure
scaling-laws
```

## 动手实现(Construit It)

参见 `code/main.py`❖ Chúng ta thực hiện Chinchilla  lỗ phương trình, và tìm kiếm giải pháp tính toán tối ưu nhất cho nhiều ngân sách tính toán$(N, D)$

### 第 1 步: Chinchilla 损失(Bước 1: mất Chinchilla)

```python
def chinchilla_loss(N, D, A=406.4, B=410.7, alpha=0.34, beta=0.28, E=1.69):
    return A / N ** alpha + B / D ** beta + E
```

Ở cố định $C = 6ND$下, vẽ vẽ$L$ Về $(N, D)$Đường cao nhất không tìm giá trị tối thiểu.

### 第 2 步:计算最优前沿 (Phase 2: biên giới tối ưu tính toán)

Đối với`1e17`Đến`1e25`FLOPs 预算, tìm kiếm thỏa mãn $6ND = C$Và làm cho tổn thất tối thiểu$(N, D)$, % chứng nhận$D/N \approx 20$

### 第 3 步: quá trình đào tạo chi phí

计算训练小 10 倍模型时付出的额外损失, tức là N 为优质值的 1/10 △ D 为优质值的 10 倍――同时 báo cáo thay đổi các lý thuyết FLOPs 节省量, nó tương đương với N 成比例――

### 第 4 步:与真实模型比较(Bước 4: so sánh với các mô hình thực)

代入 GPT-3、Chinchilla、Llama 3 8B、DeepSeek-V3(激活参数) của đã biết `(N, D)`Đối với, so sánh dự báo mất mát với báo cáo mất mát.

## 实际应用( Sử dụng nó)

Bạn không thể tự tập luyện mô hình tiền tuyến, nhưng luật mở rộng có thể nói với bạn:

1. **微调数据是否足够。**Nếu dữ liệu nhiệm vụ thấp hơn 20 từ cho mỗi tham số của mô hình cơ bản, dự đoán mất mát sẽ ở một giới hạn thấp 和──
2. **是否选更大基础模型。**Nếu ngân sách được sử dụng để tư vấn, ưu tiên mô hình nhỏ hơn, đào tạo lâu hơn.
3. **收益何时递减。**n hơn Chinchilla tối ưu nhất 1000x n, thay đổi số lượng mất sẽ trở thành tiếng ồn.

**2026 年研究方向：**

- **数据受限区间（Data-constrained regime）。**网络高质量词元有限,过后的英语约510亿.
- **计算倍增技巧（Compute-multiplier tricks）。**Muon, MoE, tốt hơn dữ liệu  chọn đều thay đổi số thường tuyệt đối, chứ không phải dần gần.
- **强化学习扩展定律（Scaling laws for RL）。** chưa được giải quyết. Bằng chứng sớm cho thấy các mẫu tập luyện hóa chất mạnh mẽ đã được thực hiện, nhưng chỉ số và đào tạo trước rất khác nhau.

## 交付成果(Ship It)

参见 `outputs/skill-training-budget-estimator.md` Kỹ năng này dựa trên ngân sách tính toán, triển khai và mất mục tiêu, để lựa chọn các bài tập mới`(N, D, hours, GPU)`

## 练习(Các bài tập)

1. **简单。**运行 `code/main.py`, 打印预算 `1e20``1e22``1e24`下 Chinchilla 最优 $(N, D)$, so sánh với mô hình thực tế
2. **中等。**实现 Hoffmann's loss 计算量曲线──为计算最优前沿绘画损失与 `log10(C)`关系──找出何时该定律预测再降低 0.1 交叉需要 $>10^{28}$FLOPs.
3. **困难。**Trong cùng một tập dữ liệu tập luyện 5 mô hình nhỏ ((100K đến 10M 参数), phù hợp với quy luật mở rộng của riêng bạn, ước tính $\alpha$和 $E$ Chỉ số của bạn phù hợp với giá trị công bố đến mức nào?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 参数（Parameters，N） | “模型大小” | 非嵌入权重数量，决定容量。 |
| 词元（Tokens，D） | “训练数据” | 见过的训练词元数量，决定参数利用程度。 |
| 计算量（Compute，C） | “花掉的 FLOPs” | 标准 Transformer 近似为 `6 × N × D`。 |
| Chinchilla 最优（Chinchilla-optimal） | “D/N ≈ 20” | 使每预训练 FLOP 损失最低的比例。 |
| 过度训练（Over-training） | “超过 Chinchilla” | 花额外训练 FLOPs 节省推理 FLOPs；D/N >> 20。 |
| 不可约损失（Irreducible loss） | “下限” | 扩展定律的 $E$ 项，即数据本身的熵。 |
| 涌现能力（Emergent capability） | “规模增大时突然跳跃” | 常是评分器假象；连续损失是平滑的。 |
| 有效计算量（Effective compute） | “训练效率倍增器” | 更好的数据、优化器或架构，使一次 FLOP 发挥更大作用。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Kaplan 等（2020）：神经语言模型扩展定律（Scaling Laws for Neural Language Models）](https://arxiv.org/abs/2001.08361):首篇扩展定律论文,模型训练不足──
- [Hoffmann 等（2022）：训练计算最优的大语言模型（Training Compute-Optimal Large Language Models）](https://arxiv.org/abs/2203.15556)Chị ấy là một con chó.
- [Schaeffer 等（2023）：大语言模型的涌现能力是海市蜃楼吗？（Are Emergent Abilities of Large Language Models a Mirage?）](https://arxiv.org/abs/2304.15004):将涌现视为测量假象──
- [Sardana、Frankle（2024）：超越 Chinchilla 最优：在语言模型扩展定律中计入推理（Beyond Chinchilla-Optimal: Accounting for Inference in Language Model Scaling Laws）](https://arxiv.org/abs/2401.00448)Llama quá tập luyện vì sao phù hợp với tải trọng của nó.
- [Jordan 等（2024）：Muon：神经网络隐藏层优化器（Muon: An optimizer for hidden layers in neural networks）](https://kellerjordan.github.io/posts/muon/)2× 计算倍增器──
