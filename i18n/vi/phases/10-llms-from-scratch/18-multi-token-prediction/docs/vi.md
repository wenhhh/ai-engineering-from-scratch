# 多词元预测(Multi-Token dự đoán,MTP)

> Từ GPT-2 đến Llama 3, tự hồi phục mô hình ngôn ngữ lớn (Autoregressive Large Language Model,LLM) đều ở mỗi vị trí chỉ đào tạo một lỗ hổng: dự đoán một từ sau một từ (Token) ――DeepSeek-V3 ở mỗi vị trí tăng một lỗ hổng thứ hai, dự đoán một từ sau một từ tiếp theo―― 14B tham số tăng lên trên mô hình 671B, thông qua dòng chảy bậc thang (Gradient Flow) sẽ làm suy giảm kiến thức trở lại mô hình chủ yếu; đầu đầu MTP được đào tạo tốt được sử dụng như trình tạo mã (Speculative Decoding) của trình tạo bản thảo, tỷ lệ chấp nhận vượt quá 80%, từ đó đạt được 1,8 lần tổng lượng sản xuất.

**Type:** Build
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 10 · 04（预训练迷你 GPT）、阶段 10 · 15（推测解码）
**Time:** 约 60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 陈述 MTP 训练目标,推导各预测深度的联合损失(Joint Loss)
- 解释 Gloeckle và những người khác cùng hành trình MTP 头(2024) với DeepSeek-V3 顺序 MTP 模块的区别,以及顺序设计为何保持因果链。
- 计算预训中增加MTP 模块的参数和内存开销──
- Từ零实现一个 MTP 模块:共享嵌入(Shared Embedding)、各深度的变压器块、投影(Projection)及共享输出头(Shared Output Head)

## 问题(Vấn đề)

下一词元预测(Next-Token Prediction) là mục tiêu chuẩn đào tạo của LLM. Mỗi trạng thái ẩn (Hidden State) chỉ chấp nhận một cách giám sát: dự đoán紧随其后的词元.

MTP đặt ra một vấn đề là: Nếu giám sát mỗi trạng thái ẩn đồng thời dự đoán nhiều từ trong tương lai, sẽ làm thế nào?Gloeckle 等人(Meta,2024) chứng minh làm như vậy là hiệu quả.

DeepSeek-V3 (năm 12 tháng 12 năm 2024) sẽ MTP 重新设计为顺序模块,在每个预测深度保持因果链――模型根据 `h_i^(0)`预测 `t+1`,再将 `h_i^(0)`Với`E(t+1)`嵌入结合成 trạng thái ẩn mới `h_i^(1)`Theo dự đoán của tôi.`t+2`, theo loại đề xuất này. Mỗi chiều sâu có các khối Transformer nhỏ của riêng mình. chia sẻ cài đặt và đầu ra kiểm soát các tham số được bán.

Bài học này từ zero xây dựng một MTP 模块和 D độ sâu mất.

## 概念(The Concept)

### 顺序 MTP 的构造方法(Phác thức MTP theo trình tự)

DeepSeek-V3 trên mô hình chính tăng lên `D`个 MTP 模块──主模型预测 `t_{i+1}` Mỗi mô-đun `k`(từ đó `k = 1..D`) trong một vị trí nhất định`i`                                                                                                                                                                                                                                                              `k`步,即词元 `t_{i+k+1}`

模块 `k`包含:

- 带有独立注意力 (trông tâm) 和多层感知机 (Multilayer Perceptron,MLP) của Bộ chuyển đổi 块`T_k`
- 投影矩阵(Tình ảnh Matrix)`M_k`, sẽ kết hợp với trạng thái ẩn sâu trên với sự nhúng của các từ thực sâu dưới đây.
- Tích hợp chia sẻ giống với mô hình chủ `E`
- cùng mô hình chủ sở hữu cùng chia sẻ đầu ra`Out`

 tập luyện, đối với vị trí `i`Trong các tình trạng ẩn sâu:

```math
\begin{aligned}
h_i^{(0)} &= \text{main model backbone at position } i \\
h_i^{(k)} &= T_k\Big( M_k \cdot \mathop{\mathrm{concat}}\big(\mathop{\mathrm{RMSNorm}}(h_i^{(k-1)}), \mathop{\mathrm{RMSNorm}}(E(t_{i+k}))\big) \Big) \quad \text{for } k \ge 1
\end{aligned}
```

Các độ sâu của dự đoán:

```math
\text{logits}_{i+k+1} = \mathop{\mathrm{Out}}(h_i^{(k)}) \quad \text{for } k = 1, \ldots, D
```

Sự mất mát sâu sắc là so với giá trị thực (Truth Ground)`t_{i+k+1}`Trong một câu hỏi khác, tôi đã nói với bạn rằng:

```math
L_k = \mathop{\mathrm{CE}}(\text{logits}_{i+k+1}, t_{i+k+1})
```

跨深度的联合损失为:

```math
L_{\text{MTP}} = \frac{\lambda}{D} \sum_{k=1}^{D} L_k
```

`lambda`là một hệ số trọng lượng nhỏ hơn. DeepSeek-V3 trong tập luyện trước 10% sử dụng 0.3, sau đó sử dụng 0.1... tổng tập luyện mất mát là`L_main + L_MTP`

### Tại sao sử dụng thứ tự thay vì并行 (( Tại sao theo trình tự, không song song)

Gloeckle đầu tiên của MTP có D 个输出头, mỗi đầu đều tác động trực tiếp đến `h_i^(0)`, từ cùng một xương `t_{i+k}` như vậy có thể tập luyện bình thường, nhưng dự đoán giữa không có điều kiện.`head_1`    `head_2`Vì chúng đang chạy chạy.

DeepSeek-V3   `h_i^(k-1)`和真实下一词元嵌入 `E(t_{i+k})` cấu trúc `h_i^(k)`                                                                                                                                                                                                                                                              `k`      `t_{i+k+1}`时,能看到 `t_{i+k}`Nội dung: Trong cấu trúc, nó đọc cùng với tự giải mã tự do, do đó MTP có thể trực tiếp được sử dụng như một trình tạo bản thảo của giải mã.

推理时,将 `h_i^(k-1)`和草稿词元 `t_{i+k}`输入模块 `k`, nhận được`t_{i+k+1}`Đây chính là một trong những mô hình được đào tạo tốt MTP như một mạng lưới bản thảo.

### 参数核算 (tương tự là kế toán các tham số)

对于藏维度为 `h`、词表大小为 `V`Mô hình:

- Chủ đề: hàng tỷ tham số, cộng với kích thước nhỏ`V * h`của đầu ra.
- 共享输出头:复用主模型的头,不增加参数──
- 共享嵌入:复用主模型的嵌入,不增加参数──
- Mỗi MTP 模块:
  - 投影 `M_k`- Có thể là:`(2h) * h = 2h^2`
  - Chuyển biến 块 `T_k`:注意力(多头注意力(Multi-Head Attention,MHA) 为 `4h^2`)加 MLP( tỷ lệ 8/3 của SwiGLU thường là`8h^2`), mỗi khối `12h^2`

Mỗi module phụ gia`~14h^2`❖ Đối với DeepSeek-V3 `h = 7168`,D = 1 模块的理论参数为 `~14 * 7168^2 = ~720M` DeepSeek-V3  báo cáo là 14B, sự khác biệt chủ yếu từ MTP 模块中的专家层也采用混合专家 (Phối hợp các chuyên gia, MoE) 

### 推测解码的收益(The speculative decoding payoff)

Trong thời gian đào tạo trước, MTP làm cho việc đào tạo chậm lại khoảng 10%, vì cần nhiều tính toán trước và mất mát phụ.

1. Hơn密集 đào tạo tín hiệu. Mỗi trạng thái ẩn được D+1 个监督目标.

2. 推理时免费获得推测解码草稿网络── MTP 模块 đã được đào tạo để dự đoán sau vài từ, tỷ lệ chấp nhận sau khi sửa bản thảo mạng hơn 80%──

### Với Eagle (trái quan hệ với Eagle)

EAGLE trong quá trình đào tạo trước khi kết thúc mô hình bản thảo nhỏ, MTP sẽ tích hợp bản thảo đào tạo vào quá trình đào tạo trước.

| 维度 | EAGLE-3 | MTP (DeepSeek-V3) |
|-----------|---------|------------------|
| 训练时机 | 预训练之后 | 预训练期间 |
| 是否兼容现有权重 | 是 | 否（需要重新训练） |
| 草稿参数 | 1–2 层 Transformer | 1 个 Transformer 块 + 投影 |
| 接受率 | 0.88–0.92 | 深度 1 时超过 0.80 |
| 加速之外的收益 | 仅推测解码 | 更密集的训练信号 + 加速 |

```figure
multi-token-predict
```

## 动手实现(Construit It)

`code/main.py`端到端构建单个MTP模块,包括共享嵌入,投影,Tranform块和共享输出头. Sau đó, trong chuỗi tổng hợp ngắn tính toán các độ sâu của giao thông, và in số参数 trên bộ phận. Toy Example sử dụng 32 từ từ, dễ dàng để đọc số lượng.

### 步骤 1:共享嵌入表(Step 1: bàn nhúng chung)

Mô hình chính và mỗi độ sâu của MTP 模块 đều sử dụng cùng một `vocab_size x hidden`表──不是第二副本,而是同一个张量

### 步骤 2:各深度的组合(Bước 2: sự kết hợp theo độ sâu)

```python
def combine(prev_hidden, next_token_embed, M_k):
    # concat along feature dim, then project down to hidden
    concat = rms_norm(prev_hidden) + rms_norm(next_token_embed)  # vector addition stand-in
    projected = matvec(M_k, concat)
    return projected
```

Thực sự DeepSeek-V3 sẽ được hai quá trình trung bình kết hợp`[2h]`, tái sử dụng`h x 2h`矩阵投影──为了简化仅使用标准库实现,玩具版本采用向量相加──

### 步骤 3:深度 k 的 biến thể 块(Bước 3: khối biến thể ở độ sâu k)

自注意力(Self-Attention)加 MLP。玩具版本使用单层线性注意力块和SwiGLU MLP,无需 numpy,也能看清结构。

### 步骤 4:共享输出头(Bước 4: đầu đầu ra chung)

复用主模型的输出投影,得到覆盖整个词表的未归化分数 (Logits) ⋅

### 步骤 5:各深度损失(步骤 5: mất per depth)

计算 softmax(logits) 相对偏移 `k+1`处真词元的交叉,再用 `lambda / D`缩放系数汇总各深度损失──

### 步骤 6:参数核算(Step 6: kế toán tham số)

印总参数、共享部分(嵌入、输出头) của các参数, cũng như số lượng phụ của các mô-đun.

## 使用方法( Sử dụng nó)

DeepSeek-V3 (từ tháng 12 năm 2024) và DeepSeek-R1 系列 đã được tập hợp MTP──推理方面:

- DeepSeek tự có dịch vụ可直接将 MTP 模块用作推测解码器──
- 截至 2026 年 4 月,vLLM 和 SGLang 提供 DeepSeek-V3 MTP 的集成路径──
- AMD ROCm SGLang giáo dục cho ra một MTP cụ thể 推测解码配置, trong V3 检查点(Checkpoint) trên thực测加速 1.8 倍──

Trong nhiệm vụ huấn luyện mới, sử dụng MTP:

- Bạn kiểm soát toàn bộ đào tạo trước dòng chảy nước (pipeline), mong muốn có được tín hiệu đào tạo sâu hơn.
- Bạn chắc chắn sẽ cung cấp dịch vụ mô hình lớn, mong muốn miễn phí nhận được khả năng phát triển mã.
- 藏维度至少为4096―― trên quy mô 1B, tác động tiêu cực của việc bán hàng lớn hơn lợi nhuận――

何時不使用:

- 微调 đã có预训密模型(Dense Model):MTP 模块 chưa được đào tạo。
- Ước gì có được một sự thật về cơ sở nghiên cứu: MTP sẽ thay đổi cấu trúc.

## 交付成果(Ship It)

本课产 出 `outputs/skill-mtp-planner.md` Đưa ra quy mô mô mô hình, dữ liệu, tính năng, nó sẽ quay lại MTP`lambda`调度、内存开销, cũng như cách kết nối của 推理时推测解码

## 练习(Các bài tập)

1. 运行 `code/main.py` hiển thị các mất mát độ sâu cùng với tăng cường tín hiệu tổng hợp và giảm đơn调.

2. 計算密 70B 模型(隐藏维度 8192、80 层) tăng D=1 个 MTP 模块参数开销, so với báo cáo của DeepSeek-V3  14B so sánh.

3. Trong phiên bản đồ chơi thực hiện D=2: Thêm một mô-đun MTP thứ hai, nhận $h^{(1)}$并预测 `t_{i+3}`                                                                                                                                                                                                                                                                

4. 将玩具版本改为并行 MTP(Gloeckle 式): trên trạng thái ẩn chính thêm D 个输出头, dự đoán của mỗi người khác nhau về vị trí chuyển hướng.

5. Để được đào tạo tốt MTP 模块 sử dụng như EAGLE 式草稿网络:推理时调用模块 k 提议 `t_{i+k+1}` Trong phần còn lại của chuỗi (Hold-Out Sequence), đối tượng có thể nhận được các bản thảo trên mạng MTP nếu phiên bản của đồ chơi đạt 50% hoặc hơn.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| MTP 模块（MTP Module） | “额外损失块” | 小型 Transformer 块加投影，预测主模型前方 `k` 个位置的词元 |
| 预测深度（Prediction Depth） | “哪个偏移” | 整数 `k`；模块 `k` 从截至位置 `i` 的前缀预测 `t_{i+k+1}`（主模型为深度 0，预测 `t_{i+1}`） |
| 并行 MTP（Parallel MTP） | “Gloeckle 式” | D 个独立头读取同一骨干隐藏状态，没有条件依赖链 |
| 顺序 MTP（Sequential MTP） | “DeepSeek-V3 式” | 每个模块以上一深度隐藏状态及下一词元嵌入为条件，保持因果链 |
| 共享输出头（Shared Output Head） | “复用主输出头” | MTP 模块调用主模型的语言模型（Language Model，LM）头，不另建输出投影 |
| 共享嵌入（Shared Embedding） | “复用主嵌入表” | 各处使用同一词表嵌入表，不重复参数 |
| 投影矩阵 $M_k$（Projection Matrix） | “合并隐藏状态与下一词元” | `h x 2h` 线性层，将上一隐藏状态与目标词元嵌入合并为下一深度的输入 |
| 联合损失 $L_{\text{MTP}}$（Joint Loss） | “额外损失取平均” | 各深度交叉熵损失的算术平均，再乘 `lambda` |
| 深度 1 接受率（Acceptance Rate at Depth 1） | “MTP 草稿多常正确” | D=1 模块的最高分预测与主模型最高分预测一致的比例；DeepSeek-V3 超过 80% |
| Lambda 加权（Lambda Weighting） | “额外损失的重要性” | 各深度缩放系数；DeepSeek-V3 在训练开始时为 0.3，之后为 0.1 |

## 延伸阅读(Vì tiếp tục đọc)

- [DeepSeek-AI：DeepSeek-V3 技术报告（arXiv:2412.19437）](https://arxiv.org/abs/2412.19437):完整的顺序 MTP 说明(第 2.2 节),包含联合损失公式及推理 1.8 倍加速──
- [Gloeckle 等人：通过多词元预测构建更好、更快的大语言模型（arXiv:2404.19737）](https://arxiv.org/abs/2404.19737):DepSeek 设计所改进的并行 MTP 基线。
- [Hugging Face 上的 DeepSeek-V3 模型卡（Model Card）](https://huggingface.co/deepseek-ai/DeepSeek-V3)Tổng số: 685B(671B 主模型 + 14B MTP)及部署说明。
- [Leviathan 等人：通过推测解码实现 Transformer 快速推理（arXiv:2211.17192）](https://arxiv.org/abs/2211.17192):MTP 所接入的推测解码框架──
- [Li 等人：EAGLE-3（arXiv:2503.01840）](https://arxiv.org/abs/2503.01840):Dự kiến bản thảo năm 2025 của EAGLE, với MTP đối phó với cuộc cạnh tranh.
