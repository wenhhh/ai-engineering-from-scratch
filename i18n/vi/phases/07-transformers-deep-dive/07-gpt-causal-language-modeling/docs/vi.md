# GPT:因果语言建模(GPT  Nguyên nhân ngôn ngữ mô hình hóa)

> BERT 看两侧,GPT 只看过去──三角掩码是现代AI中影响最深远的一行代码──

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 02（自注意力），阶段 7 · 05（完整 Transformer），阶段 7 · 06（BERT）
**Time:** ~75 分钟

## 问题(Vấn đề)

语言模型回答一个问题:给定前 `t-1`个词元, thứ nhất`t`个词元的概率分布是什么?以这个信号,也就是下一词元预测训练模型,就能得到个词元生成任意文本的模型――

Để thực hiện các bài tập cùng nhau trên toàn bộ chuỗi, dự đoán của mỗi vị trí phải chỉ phụ thuộc vào vị trí sớm hơn. Nếu không, mô hình chỉ cần tìm kiếm câu trả lời để có thể lừa đảo.

Vì vậy, chúng ta có thể tìm thấy một phần của các yếu tố này.`-inf`Các vị trí này thay đổi thành 0. Mỗi vị trí chỉ có thể tập trung vào vị trí trước đó. Bởi vì một lần áp dụng cho toàn bộ chuỗi, một lần chuyển tiếp được truyền tải về N.

GPT-1(2018)、GPT-2(2019)、GPT-3(2020)、GPT-4(2023)、GPT-5(2025)、Claude、Llama、Qwen、Mistral、DeepSeek、Kimi, đều có cùng một vòng lặp chỉ giải mã nhân tố Transformer──区别在数据质量、规模、架构改进和后训,包括监督微调,SFT)、基于人类反的强化学习(Reinforcement Learning from Human Feedback,RLHF)、直接偏好优化(Direct Preference Optimization,DPO) và các phương pháp tiếp theo.

## 概念(The Concept)

![因果掩码形成三角注意力矩阵](../assets/causal-attention.svg)

### 掩码(Mái đeo mặt nạ)

给定长度为 $N$      $N \times N$矩阵:

```math
M_{ij} = \begin{cases} 0 & \text{if } j \le i \\ -\infty & \text{if } j > i \end{cases}
```

Trong softmax trước`M`加到原始注意力分数──由于 $\exp(-\infty) = 0$, trọng lượng của vị trí bị che phủ là 0..

实现成本: một lần `torch.tril()`调用──计算耗时:纳秒── ảnh hưởng đến toàn bộ lĩnh vực:无处不在──

### 三角形从何而来 ((Triangle đến từ đâu)

掩码 thường được nói là một bổ sung vào chú ý. 逆向推导 là không bí ẩn: chú ý là cải tiến thứ ba của trung bình trước, trong khi hình hình tam giác chỉ là viết vòng giới của trung bình thành矩阵.

**阶段 1：前缀平均。**                                                                                                                                                                                                                                                              $i$ biến thành vị trí $0 \ldots i$                                                                                                                                                                                                                                                              `out[i] = X[:i+1].mean(0)`: cùng tính toán có thể được sử dụng một lần矩乘法完成:取下三角全为1的矩阵, mỗi行除以该行计数,再相乘:

```python
import numpy as np

A = np.tril(np.ones((n, n)))
A = A / A.sum(axis=1, keepdims=True)
out = A @ X
```

$A$của thứ$i$ hành vi $[1/(i+1), \ldots, 1/(i+1), 0, \ldots, 0]$◊ đối với góc trên của零就是因果性──没有遮蔽未来,未来从未进入求和──

**阶段 2：学习权重。**均平均认为每个过去词元同样相关──用学习到的分数矩阵 `S`替换 1──此时行和不再自然为1, do đó sử dụng softmax 归结每行,而不是除以计数──Softmax 从不输出精确的零, sẽ phá hủy因果性; trừ số tương lai分数以`-inf`输入, vì `exp(-inf) = 0`- Có thể là:

```python
def softmax(x, axis):
    e = np.exp(x - np.max(x, axis=axis, keepdims=True))
    return e / e.sum(axis=axis, keepdims=True)

S = S + np.triu(np.full((n, n), -np.inf), k=1)
A = softmax(S, axis=1)
out = A @ X
```

Tương tự hình tam giác, cùng một đường với nhau, cùng một nhau.`-inf`掩码 không phải là một cơ chế mới, chỉ là sẽ chuyển đổi các yếu tố 0 của giai đoạn 1 thành softmax 输入域。

**阶段 3：内容相关权重。**阶段 2 中,`S`Trong tập luyện, số lượng phụ thuộc vào từ ngữ:`S = Q @ K.T / sqrt(d_k)`其他部分不变,掩码、softmax、矩阵乘法完全相同──

三段,一个不变量:下三角行随机矩阵乘以序列──次为均平均、学习静态权重、内容相关权重──掩码从来不是加到注意力上的,而是从平均运算中保留来的──

```figure
mask-derivation
```

### 并行训练、串行推理(tren tập song song, suy luận hàng loạt)

 tập luyện, đối với toàn bộ `(N, d_model)`序列做一次前向传播,计算 N 个交叉损失(每位置一个),求和并反向传播──沿序列并行, do đó GPT 训练能够扩展:一次 GPU 计算可处理单批 1M 个词元──

推理时逐词元生成──输入 `[t1, t2, t3]` Đưa ra `t4`, nhập nhập`[t1, t2, t3, t4]` Đưa ra `t5`, nhập nhập`[t1, t2, t3, t4, t5]` Đưa ra `t6`△键值缓存(KV Cache,第 12 课) lưu trữ `t1…tn`Nhưng việc đưa ra suy nghĩ về chiều sâu của chuỗi tương đương với chiều dài xuất, đó là chi phí tự quay lại, cũng là lý do giải mã trở thành tất cả các mô hình ngôn ngữ lớn bị trì hoãn.

### 损失:错位一个词元(Khối mất  chuyển đổi từng người)

给定词元 `[t1, t2, t3, t4]`- Có thể là:

- 输入:`[t1, t2, t3]`
- 目标:`[t2, t3, t4]`

Đối với mỗi vị trí`i`计算 `-log P(target_i | inputs[:i+1])`, tái yêu cầu và, tức là nhận được sự giao giao của toàn bộ chuỗi.

Mỗi mô hình ngôn ngữ mà bạn đã nghe đều có sự mất mát này.

### 解码策略(Các chiến lược giải mã)

Sau khi tập luyện, việc chọn lựa quan trọng hơn những gì người ta tưởng tượng.

| 方法 | 作用 | 使用时机 |
|--------|--------------|-------------|
| 贪心（Greedy） | 每步取最大值位置 | 确定性任务、代码补全 |
| 温度（Temperature） | 逻辑值除以 T 后采样 | 创作任务；T 越高，多样性越强 |
| Top-k | 仅从概率最高的 k 个词元采样 | 去掉低概率尾部 |
| Top-p（核采样，Nucleus Sampling） | 从累计概率 ≥ p 的最小集合采样 | 2020 年后的默认方案，适应分布形状 |
| Min-p | 保留满足 `p > min_p * max_p` 的词元 | 2024 年后使用；比 top-p 更擅长排除长尾 |
| 推测解码（Speculative decoding） | 草稿模型提出 N 个词元，大模型验证 | 相同质量下延迟降低 2–3 倍 |

Năm 2026, mìn-p 配合温度 0.7 là giá trị được xác định hợp lý của mô hình quyền lực mở.

### GPT 配方为何有效(Điều gì làm cho "phác thức GPT" hoạt động)

1. **仅解码器。**Không có máy lập trình, mỗi lớp một lần tập trung với FFN。
2. **扩展。**124M → 1.5B → 175B → 万亿──Chinchilla 扩展定律(第 13 课) nói cho bạn biết làm thế nào花计算预算──
3. **上下文学习（In-Context Learning）。**Trong khoảng 6B13B 时涌现, mô hình không cần phải điều chỉnh nhỏ là có thể theo dõi ít mẫu ví dụ.
4. **RLHF。**Dựa trên sự lựa chọn của con người, sẽ được chuyển thành một trợ lý trò chuyện.
5. **前置归一化、RoPE 与 SwiGLU。**让大规模训练保持稳定――

Kể từ GPT-2, cấu trúc cốt lõi không thay đổi lớn. Những tiến bộ thú vị đều xảy ra trong dữ liệu, quy mô và sau tập luyện.

```figure
causal-mask
```

## 动手实现(Construit It)

### 第 1 步:因果掩码(Bước 1: mặt nạ nguyên nhân)

参见 `code/main.py`, chỉ cần một dòng:

```python
def causal_mask(n):
    return [[0.0 if j <= i else float("-inf") for j in range(n)] for i in range(n)]
```

Trong softmax trước đưa nó lên tập trung, đó là toàn bộ cơ chế.

### 第 2 步:两层类 GPT 模型(Step 2: một mô hình GPT-ish 2 tầng)

堆叠两个解码器模块(带掩码自注意力与FFN,没有交叉注意力)。添加词元嵌入、位置编码和反嵌入(Unembedding),后者与词元嵌入矩阵共享权重, đây là kỹ thuật tiêu chuẩn từ GPT-2 đến nay。

### 第 3 步:端到端下一词元预测(Bước 3: dự đoán tín hiệu tiếp theo, kết thúc đến kết thúc)

Trong 20 từ trên bảng biểu, mỗi vị trí tạo ra giá trị logic.

### 第 4 步:采样(Bước 4: lấy mẫu)

实现贪心、温度、top-k、top-p、min-p── đối với các hàm cố định từ phân biệt vận hành并比较输出── một hàm mẫu khoảng 10 行──

## 实际应用( Sử dụng nó)

PyTorch 惯用写法 năm 2026:

```python
from transformers import AutoModelForCausalLM, AutoTokenizer
model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-3.2-3B-Instruct")
tok = AutoTokenizer.from_pretrained("meta-llama/Llama-3.2-3B-Instruct")

prompt = "Attention is all you need because"
inputs = tok(prompt, return_tensors="pt")
out = model.generate(
    **inputs,
    max_new_tokens=64,
    temperature=0.7,
    top_p=0.9,
    do_sample=True,
)
print(tok.decode(out[0]))
```

内部的 `generate()`执行前向传播,取最终位置逻辑值,采样下一词元并增加,然后重复──所有生产大语言模型推理技术(vLLM、TensorRT-LLM、llama.cpp、Ollama、MLX) đều thực hiện cùng một vòng lặp, và thực hiện rất nhiều tối ưu hóa:批量预填、连续批处理、KV 缓存分页、推测解码──

**GPT 与 BERT，各用一行解释：**GPT 预测 $P(x_t \mid x_{<t})$,BERT 预测 $P(x_{\text{masked}} \mid x_{\text{unmasked}})$                                                                                                                                                                                                                                                              

## 交付成果(Ship It)

参见 `outputs/skill-sampling-tuner.md` Kỹ năng này cho các nhiệm vụ tạo ra mới chọn tham số,并 đánh dấu khi nào phải xác định tính giải mã.

## 练习(Các bài tập)

1. **简单。**运行 `code/main.py`,验证 softmax 后因果注意力矩阵为下三角──抽查第 3 行, nó chỉ nên ở第 03 列有权重──
2. **中等。**实现宽度为 4束搜索(Beam Search) ―― 在 10 个短提示词上比较beam-4 与贪心的困惑度──束搜索总能胜出吗?
3. **困难。**实现推测解码: sử dụng mô hình hai tầng tạo bản thảo, sáu tầng mô hình xác nhận.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 因果掩码（Causal mask） | “三角形” | 向注意力分数添加上三角 `-inf` 矩阵，使位置 `i` 只看到位置 `≤ i`。 |
| 下一词元预测（Next-token prediction） | “损失” | 每个位置上，模型分布相对于真实下一词元的交叉熵。 |
| 自回归（Autoregressive） | “每次生成一个” | 将输出反馈为输入；只有训练时并行，生成时不并行。 |
| 逻辑值（Logits） | “softmax 前的分数” | 语言模型头在 softmax 前的原始输出，采样基于这些值。 |
| 温度（Temperature） | “创造力旋钮” | 逻辑值除以 $T$；$T \to 0$ 为贪心，$T \to \infty$ 为均匀分布。 |
| Top-p | “核采样” | 将分布截断为概率和 $\ge p$ 的最小集合，再从剩余部分采样。 |
| Min-p | “比 top-p 更好” | 保留满足 `p ≥ min_p × max_p` 的词元；截断阈值随分布尖锐程度适应。 |
| 推测解码（Speculative decoding） | “草稿与验证” | 低成本模型提出 N 个词元，大模型并行验证。 |
| 教师强制（Teacher forcing） | “训练技巧” | 训练时输入真实的前一词元，而非模型预测，是序列到序列语言模型的标准做法。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Radford 等（2018）：通过生成式预训练改进语言理解（Improving Language Understanding by Generative Pre-Training）](https://cdn.openai.com/research-covers/language-unsupervised/language_understanding_paper.pdf):GPT-1:
- [Radford 等（2019）：语言模型是无监督多任务学习者（Language Models are Unsupervised Multitask Learners）](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf):GPT-2:
- [Brown 等（2020）：语言模型是少样本学习者（Language Models are Few-Shot Learners）](https://arxiv.org/abs/2005.14165):GPT-3 与上下文学习──
- [Leviathan、Kalman、Matias（2023）：通过推测解码实现 Transformer 快速推理（Fast Inference from Transformers via Speculative Decoding）](https://arxiv.org/abs/2211.17192): 推测解码论文──
- [HuggingFace 的 `modeling_llama.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/models/llama/modeling_llama.py):典型因果语言模型参考代码──
