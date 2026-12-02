# 注意力机制:关键突破(Công Trình Chúy  Sự đột phá)

> 解码器 không còn dựa vào suy đoán tổng hợp, mà xem xét toàn bộ chuỗi nguồn.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 09（序列到序列模型，Sequence-to-Sequence Models）
**Time:** ~45 分钟

## 问题(Vấn đề)

Chương 09  Bài học kết thúc bằng một trường hợp thất bại thực nghiệm: GRU 编码器 解码器 được đào tạo trong nhiệm vụ sao chép đồ chơi, tỷ lệ chính xác từ độ dài 5 时 89%, giảm xuống độ dài 80 时 gần như có mức độ thích hợp. Lý do là cấu trúc, không phải là thiếu sót trong đào tạo: mỗi điểm thông tin được lập trình viên nhận được phải được cài đặt vào một trạng thái ẩn định, giải mã器 không nhìn vào nội dung khác.

Bahdanau、Cho 和 Bengio năm 2014 đề xuất một sửa đổi về thể hiện: không chỉ cho máy giải mã trạng thái của máy giải mã cuối cùng, mà còn giữ lại từng trạng thái của máy giải mã.`i` Tỷ lệ tăng này là trên, mỗi bước giải mã đều sẽ thay đổi.

核心思想仅此而已──Transformer 扩展它,自注意力(Sự chú ý) 应用它用于单序列,多头注意力(多头注意力)并行运行它──但2014版已经打破瓶; sau khi hiểu nó, chuyển sang Transformer chủ yếu là thay đổi kỹ thuật, chứ không phải nhảy vọt khái niệm──

## 概念(The Concept)

![Bahdanau 注意力：解码器查询全部编码器状态](../assets/attention.svg)

Trong mỗi bước giải quyết`t`- Có thể là:

1. 将前一解码器  trạng thái ẩn`s_{t-1}`用作**查询（Query）**
2. Để nó ẩn với mỗi bộ lập trình`h_1, ..., h_T`评分, mỗi vị trí của máy lập trình nhận được một tiêu chuẩn.
3. Đối với số phân số làm mềmmax, nhận được tổng cộng và trọng lượng chú ý của 1`α_{t,1}, ..., α_{t,T}`
4. 上下文向量 `c_t = Σ α_{t,i} * h_i`, tức là mức trung bình quyền tăng của trạng thái bộ lập trình.
5. 解码器接收 `c_t`和前一输出词元,生成下一个词元──

+ quyền trung bình là trọng điểm. 解码器需要将Je译为I时,将Je对应的编码器状态较高权重,其他位置较低; 不时,则给pas较高权重.

## 张量形状: mọi người sẽ bước trên crater ( hình dạng)

Hầu như mọi nỗ lực để thực hiện lần đầu tiên đều xuất hiện ở đây, hãy đọc chậm.

| 对象 | 形状 | 说明 |
|-------|-------|-------|
| 编码器隐藏状态 `H` | `(T_enc, d_h)` | 若为 BiLSTM，`d_h = 2 * d_hidden` |
| 解码器隐藏状态 `s_{t-1}` | `(d_s,)` | 一个向量 |
| 注意力分数 `e_{t,i}` | 标量 | 每个编码器位置一个 |
| 注意力权重 `α_{t,i}` | 标量 | 对全部 `i` 做 softmax 后得到 |
| 上下文向量 `c_t` | `(d_h,)` | 与编码器状态形状相同 |

**Bahdanau 加性评分（Additive score）。** `e_{t,i} = v_α^T * tanh(W_a * s_{t-1} + U_a * h_i)`

- `s_{t-1}`hình dạng là `(d_s,)`- Tôi không biết.`h_i`hình dạng là `(d_h,)`
- `W_a`hình dạng là `(d_attn, d_s)`- Tôi không biết.`U_a`hình dạng là `(d_attn, d_h)`
- hình dạng của các bên trong`(d_attn,)`
- `v_α`hình dạng là `(d_attn,)`, với `v_α`Làm trong số sau rút ngắn cho số lượng.**这就是 `v_α` 的作用。**Nó không phải là bí ẩn, chỉ là để tập trung trọng lượng chiều kích và khối lượng dự án để mô tả số lượng.

**Luong 乘性评分（Multiplicative score）。**Có 3 biến thể:

- `dot`- Có thể là:`e_{t,i} = s_t^T * h_i`, yêu cầu`d_s == d_h`, là một cái cột cứng.
- `general`- Có thể là:`e_{t,i} = s_t^T * W * h_i`, trong số đó `W`hình dạng`(d_s, d_h)`, loại bỏ các kích thước và các ràng buộc.
- `concat`Bản chất là Bahdanau 形式──前两种更便宜, vì vậy nó rất ít được sử dụng──

**一个值得说明的 Bahdanau / Luong 陷阱。**Bahdanau 使用 `s_{t-1}`,即生成当前词*之前*的解码器状态;Luong 使用 `s_t`,即*后*的状态──混用会产生难以察觉,极难调试的错误梯度──选择一篇论文,始终遵守它的约定──

```figure
attention-heatmap
```

## 动手实现(Construit It)

### 步骤 1:加性 Bahdanau 注意力(Tăng cường chú ý)

```python
import numpy as np


def additive_attention(decoder_state, encoder_states, W_a, U_a, v_a):
    projected_dec = W_a @ decoder_state
    projected_enc = encoder_states @ U_a.T
    combined = np.tanh(projected_enc + projected_dec)
    scores = combined @ v_a
    weights = softmax(scores)
    context = weights @ encoder_states
    return context, weights


def softmax(x):
    x = x - np.max(x)
    e = np.exp(x)
    return e / e.sum()
```

Đối với hình dạng kiểm tra trên bảng:`encoder_states`Vì vậy`(T_enc, d_h)`- Tôi không biết.`projected_enc`Vì vậy`(T_enc, d_attn)`- Tôi không biết.`projected_dec`Vì vậy`(d_attn,)`, tham gia广播.`combined`Vì vậy`(T_enc, d_attn)`- Tôi không biết.`scores`Vì vậy`(T_enc,)`- Tôi không biết.`weights`Vì vậy`(T_enc,)`- Tôi không biết.`context`Vì vậy`(d_h,)`❖ hạt nhân đối với hậu即可交付。

### 步骤 2: Long 点积与通用形式(Dot và chung)

```python
def dot_attention(decoder_state, encoder_states):
    scores = encoder_states @ decoder_state
    weights = softmax(scores)
    return weights @ encoder_states, weights


def general_attention(decoder_state, encoder_states, W):
    projected = W.T @ decoder_state
    scores = encoder_states @ projected
    weights = softmax(scores)
    return weights @ encoder_states, weights
```

Mỗi loại mã bộ. Đó chính là lý do tại sao các bài luận Luong được phổ biến: tỷ lệ độ chính xác trên hầu hết các nhiệm vụ là tương tự, mã số ít hơn nhiều.

### 步骤 3: số giá trị ví dụ (Một ví dụ số được làm việc)

 given three coder state, roughly to coder state, and the first state most aligned with the first state, the attention distribution will be concentrated on position 0―

```python
H = np.array([
    [1.0, 0.0, 0.2],
    [0.5, 0.5, 0.1],
    [0.1, 0.9, 0.3],
])

s_close_to_cat = np.array([0.9, 0.1, 0.2])
ctx, w = dot_attention(s_close_to_cat, H)
print("weights:", w.round(3))
```

```
weights: [0.464 0.305 0.231]
```

Đầu tiên, tập trung vào các công cụ giải mã, và sau đó tập trung vào các công cụ giải mã.

### Bước 4: Tại sao nó kết nối với Transformer (cầu đến các bộ biến đổi)

Hãy chuyển thành Q/K/V:

- **查询（Query）**= 解码器 trạng thái `s_{t-1}`
- **键（Key）**= trạng thái lập trình, tức là đối tượng đánh giá thời gian phù hợp
- **值（Value）**= trạng thái lập trình, tức là quyền yêu cầu và đối tượng

Trong tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập trung tập

Từ Bahdanau 注意力到缩放点积注意力(Scaled dot-product attention), học tập trên跨越主要在记号。

## 实际应用( Sử dụng nó)

PyTorch và TensorFlow  trực tiếp cung cấp sự chú ý.

```python
import torch
import torch.nn as nn

mha = nn.MultiheadAttention(embed_dim=128, num_heads=8, batch_first=True)
query = torch.randn(2, 5, 128)
key = torch.randn(2, 10, 128)
value = torch.randn(2, 10, 128)

output, weights = mha(query, key, value)
print(output.shape, weights.shape)
```

```
torch.Size([2, 5, 128]) torch.Size([2, 5, 10])
```

Đây là tầng chú ý của Transformer. Các khối truy vấn có 5 vị trí, các khối khóa và giá trị có 10 vị trí, mỗi 128 chiều, sử dụng 8 đầu.`output`là gia nhập vào các câu hỏi mới của văn bản,`weights`                                                                                                                                                                                                                                                              

### 传统注意力 vẫn quan trọng场景(Khi sự chú ý cổ điển vẫn quan trọng)

- Giáo dục: Một đầu, một tầng, dựa trên RNN phiên bản có thể làm cho mỗi khái niệm trực tiếp có thể nhìn thấy.
- Transformer 放不下设备端序列任务。
- 阅读 2014-2017年的论文──不知道Bahdanau 约定就会读错──
- 机器翻译(MT) của phân tích nhỏ đối với phân tích. Ngay cả trong Transformer trên, trọng lượng tập trung đầu tiên cũng là một công cụ có thể giải thích, đọc chúng cần phải hiểu ý nghĩa của nó.

### 将注意力权重当作解释的陷 (The attention-weight-as-explanation trap)

chú ý trọng lực nhìn có thể giải thích: chúng ở các vị trí khác nhau và có thể vẽ, trọng lực cao có nghĩa là nhìn thấy đây.

Nhưng sự giải thích có thể không có bề mặt mạnh như vậy. Jayne và Wallace [1] cho thấy, trong một số nhiệm vụ, có thể thay đổi phân bố tập trung, thậm chí thay đổi thành bất kỳ phân bố khác, không thay đổi mô hình dự đoán.

## 交付成果(Ship It)

保存为 `outputs/prompt-attention-shapes.md`- Có thể là:

```markdown
---
name: attention-shapes
description: 调试注意力（Attention）实现中的张量形状错误。
phase: 5
lesson: 10
---

给定有问题的注意力实现，找出形状不匹配，输出：

1. 哪个矩阵形状错误，给出张量名称。
2. 根据 (d_s, d_h, d_attn, T_enc, T_dec, batch_size) 推导它应有的形状。
3. 一行修复：转置、重塑或投影。
4. 捕捉回归的测试，通常断言 `output.shape == (batch, T_dec, d_h)`、`weights.shape == (batch, T_dec, T_enc)` 和 `weights.sum(dim=-1) close to 1`。

拒绝推荐依赖静默广播的修复。被广播掩盖的错误之后会以静默准确率下降出现，这是最糟糕的注意力缺陷。

若混淆 Bahdanau，要求解码器输入必须是 `s_{t-1}`（步骤前状态）；Luong 则是 `s_t`（步骤后状态）。点积注意力首次实现最常见的错误是查询与键维度不匹配，应指出它。
```

## 练习(Các bài tập)

1. **简单。**实现 `softmax`掩码(Masking), để làm cho bộ lập trình viên lấp đầy các từ của trọng lực tập trung vào 0, trong chuỗi thay đổi
2. **中等。**Vì Luong `general`形式加入多头注意力,将 `d_h`拆为 `n_heads`组, mỗi đầu thực hiện chú ý 后拼接.
3. **困难。**Trong bài học thứ 9, bài tập về nhiệm vụ sao chép đồ chơi tập luyện với Bahdanau chú ý GRU 编码器 giải mã, vẽ tỉ lệ chính xác theo đường cong thay đổi chiều dài của chuỗi, so sánh với không chú ý cơ sở. Bạn nên thấy khoảng cách tăng theo chiều dài, chứng minh chú ý làm giảm bớt chai──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 注意力（Attention） | 看向某处 | 值序列的加权平均，权重由查询与键的相似度计算。 |
| 查询、键、值（Query, Key, Value） | QKV | 三种投影：Q 提问，K 用于匹配，V 用于返回。 |
| 加性注意力（Additive attention） | Bahdanau | 前馈评分：`v^T tanh(W q + U k)`。 |
| 乘性注意力（Multiplicative attention） | Luong dot / general | 分数为 `q^T k` 或 `q^T W k`，更便宜，多数任务上准确率相同。 |
| 对齐矩阵（Alignment matrix） | 好看的图 | 以 `(T_dec, T_enc)` 网格表示注意力权重，可读出模型关注了哪里。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Bahdanau、Cho、Bengio（2014）：联合学习对齐与翻译的神经机器翻译（Neural Machine Translation by Jointly Learning to Align and Translate）](https://arxiv.org/abs/1409.0473):原始论文──
- [Luong、Pham、Manning（2015）：基于注意力的神经机器翻译有效方法（Effective Approaches to Attention-based Neural Machine Translation）](https://arxiv.org/abs/1508.04025):三种评分变体及其比较──
- [Jain 与 Wallace（2019）：注意力并非解释（Attention is not Explanation）](https://arxiv.org/abs/1902.10186)Về giới hạn về tình dục có thể giải thích.
- [《动手学深度学习》（Dive into Deep Learning）：Bahdanau 注意力](https://d2l.ai/chapter_attention-mechanisms-and-transformers/bahdanau-attention.html):可运行的 PyTorch 讲解。
