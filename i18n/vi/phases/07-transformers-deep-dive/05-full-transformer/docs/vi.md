# 完整 Transformer:编码器与解码器(The Full Transformer  Encoder + Decoder)

> Sự chú ý là phần chủ yếu. Sự phân biệt, sự thống nhất, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, sự kết nối, và sự kết nối.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 7 · 02（自注意力），阶段 7 · 03（多头注意力），阶段 7 · 04（位置编码）
**Time:** ~75 分钟

## 问题(Vấn đề)

Một tầng chú ý là một bộ tính năng, chứ không phải mô hình. Mỗi tầng một lần có thể không đủ để cung cấp công suất cần thiết cho nhiệm vụ ngôn ngữ. Bạn cần độ sâu, nhưng không có kết nối chính xác, độ sâu sẽ gây ra vấn đề.

Bài luận của Vaswani năm 2017 đã tích hợp sáu quyết định thiết kế, sẽ chuyển một lớp chú ý thành các mô-đun có thể lắp ráp.

Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương trình: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương: Chương:

## 概念(The Concept)

![编码器与解码器模块内部及连接方式](../assets/full-transformer.svg)

### 六个组成部分 (Những mảnh sáu)

1. **嵌入与位置信号。**词元转为向量──通过 RoPE(现代) 或正弦编码(经典) 注入位置──
2. **自注意力（Self-Attention）。**Mỗi vị trí quan sát tất cả các vị trí khác.
3. **前馈网络（Feed-Forward Network，FFN）。**逐位置的两层多层感知机(Multi-Layer Perceptron,MLP):`W_2 · activation(W_1 · x)`◊默认扩展比例 là 4×。
4. **残差连接（Residual Connection）。** `x + sublayer(x)`Không có nó, hơn 6 tầng sau sẽ biến mất.
5. **层归一化（Layer Normalization）。** `LayerNorm`Hoặc hiện đại`RMSNorm`, ổn định còn lại lưu lượng.
6. **交叉注意力（Cross-Attention，仅解码器）。**查询 từ giải mã, khóa và giá trị từ coder xuất.

观察向量流经一个模块: chú ý跨位置混合信息,残差将其向前传递,FFN 执行变换,归结保持流的稳定──

```figure
transformer-block
```

### 编码器模块,供 BERT、T5 编码器使用(Block Encoder (được sử dụng bởi BERT, T5 encoder))

```
x → LN → MHA(自注意力) → + → LN → FFN → + → 输出
                     ^              ^
                     |              |
                     └── 残差连接 ──┘
```

编码器 là hai chiều, không có che giấu, tất cả các vị trí đều có thể nhìn thấy tất cả các vị trí.

### 解码器模块,供 GPT、T5 解码器使用(Decoder block (được sử dụng bởi GPT, T5 decoder))

```
x → LN → MHA(带掩码自注意力) → + → LN → MHA(与编码器交叉注意力) → + → LN → FFN → + → 输出
```

Trong mỗi mô-đun có ba tầng. Trong trung gian, sự chú ý giao thông là vị trí duy nhất của thông tin từ bộ xử lý và chuyển sang bộ xử lý. Trong cấu trúc GPT, sự chú ý giao thông bị bỏ qua, chỉ giữ lại với sự chú ý tự ẩn với FFN.

### 前置与后置归一化(Pre-norm vs post-norm)

Bài viết ban đầu liên quan đến`x + sublayer(LN(x))`Với`LN(x + sublayer(x))`◊ hậu thuẫn kết hợp trong năm 2019 trước sau mất青, vì không có chi tiết dự phòng là khó để đào tạo sâu tầng mạng.`LN`) là 2026 năm 默认方案:Llama、Qwen、GPT-3+、Mistral 都 sử dụng nó。

### 2026 年的现代化模块 (Bộ được hiện đại hóa năm 2026)

Vaswani 2017 使用 LayerNorm và ReLU。现代技术将两者都替换──生产模块的实际配置如下:

| 组件 | 2017 | 2026 |
|-----------|------|------|
| 归一化 | LayerNorm | RMSNorm |
| FFN 激活 | ReLU | SwiGLU |
| FFN 扩展比例 | 4× | 2.6×（SwiGLU 使用三个矩阵，总参数量相同） |
| 位置 | 正弦绝对位置 | RoPE |
| 注意力 | 完整 MHA | GQA（或 MLA） |
| 偏置项 | 有 | 无 |

均方根归一化(Root Mean Square Normalization,RMSNorm) bỏ trung bình định giá của LayerNorm,少一次减法,节省计算,且实测至少同样稳定──在 Llama、PaLM 和 Qwen 论文中,SwiGLU(`Swish(W1 x) ⊙ W3 x`(với sự cải thiện của RELU/GELU FFN, sự cố ổn định cải thiện khoảng 0,5 điểm).

### 参数量(Tài số tham số)

 Đối với `d_model = d`、FFN 扩展比例为 `r`Một mô hình:

- MHA:`4 · d²`(Q、K、V、O 投影)
- FFN(SwiGLU):`3 · d · (r · d)`≈ ≈`3rd²`
- 归一化:可忽略

Trong `d = 4096, r = 2.6, layers = 32`(大致为 Llama 3 8B)时,总量为:`32 · (4·4096² + 3·2.6·4096²) ≈ 32 · (67M + 131M) ≈ 32 · 198M ≈ 6.3B`个模块参数,加上约1B的嵌层与输出头参数(128K词表 × 4096,非共享权重),总计接近公布的8B──真实模型使用GQA(更小的K 和 V 投影) 与更宽的FFN(`r = 3.5`), sẽ chuyển đổi số liệu từ tập trung vào FFN, nhưng tổng số lượng vẫn gần 8B。

## 动手实现(Construit It)

### 第 1 步:基础模块(Bước 1: các khối xây dựng)

Sử dụng thứ 03 课的微型 `Matrix`类(为保持独立,复制到本文件):

- `layer_norm(x, eps=1e-5)`: giảm giá trị trung bình, giảm tiêu chuẩn khác nhau.
- `rms_norm(x, eps=1e-6)`: trừ , không giảm 
- `gelu(x)`Với`silu(x) * W3 x`(SwiGLU) ✿
- `ffn_swiglu(x, W1, W2, W3)`
- `encoder_block(x, params)`Với`decoder_block(x, enc_out, params)`

完整连接见 `code/main.py`

### 第 2 步:连接两层编码器与两层解码器(Bước 2: dây một bộ mã hóa 2 lớp và một bộ mã hóa 2 lớp)

Để xếp các mô-đun, để coder xuất vào và phân giải các coder mỗi giao thông chú ý cấp.

```python
def encode(tokens, params):
    x = embed(tokens, params.emb) + sinusoidal(len(tokens), params.d)
    for block in params.encoder_blocks:
        x = encoder_block(x, block)
    return x

def decode(target_tokens, encoder_out, params):
    x = embed(target_tokens, params.emb) + sinusoidal(len(target_tokens), params.d)
    for block in params.decoder_blocks:
        x = decoder_block(x, encoder_out, block)
    return x
```

### 第 3 步: trên ví dụ đồ chơi thực hiện trước hướng truyền tải

输入 6 个词元的源序列与 5 个词元的目标序列──验证输出形状为 `(5, vocab)`❖ Không tập luyện, tập trung vào cấu trúc chứ không phải mất mát.

### 第 4 步:换入 RMSNorm 与 SwiGLU(Step 4: trao đổi thành RMSNorm + SwiGLU)

Để thay thế LayerNorm 和 ReLU-FFN thành RMSNorm 和 SwiGLU, xác nhận hình dạng vẫn phù hợp.

## 实际应用( Sử dụng nó)

PyTorch/TF                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `nn.TransformerEncoderLayer``nn.TransformerDecoderLayer`Nhưng hầu hết 2026 năm sản xuất mã tự thực hiện mô-đun, vì:

- Flash Attention trong tập trung tập trung, chứ không phải thông qua`nn.MultiheadAttention`
- 标准库参考实现没有 GQA / MLA。
- RoPE、RMSNorm、SwiGLU không phải là cấu hình mặc định của PyTorch。

Nhìn em `transformers`Có giá trị đọc rõ ràng tham khảo mô-đun:`modeling_llama.py`Đó là mô-đun mã hóa điển hình năm 2026 , khoảng 500 行, đáng đọc một lần đầy đủ.

**编码器、解码器与编码器—解码器如何选择：**

| 需求 | 选择 | 示例 |
|------|------|---------|
| 分类、嵌入、文本问答 | 仅编码器 | BERT, DeBERTa, ModernBERT |
| 文本生成、聊天、代码、推理过程 | 仅解码器 | GPT, Llama, Claude, Qwen |
| 结构化输入 → 结构化输出（翻译、摘要） | 编码器—解码器 | T5, BART, Whisper |

仅解码器在语言领域胜出, vì nó mở rộng trực tiếp nhất,兼顾理解与生成―― khi nhập có một danh tính rõ ràng, ví dụ như dịch;语音识别; cấu trúc nhiệm vụ,编码器 解码器 vẫn phù hợp nhất.

## 交付成果(Ship It)

参见 `outputs/skill-transformer-block-reviewer.md`◊该技能对照 2026 年默认配置审查新变压器 模块实现,标出缺失部分(前置归归一化、RoPE、RMSNorm、GQA、FFN 扩展比例)

## 练习(Các bài tập)

1. **简单。**Trong `d_model=512, n_heads=8, ffn_expansion=4, swiglu=True`下计算 encoder_block 的参数──实现模块,并用 `sum(p.numel() for p in block.parameters())`验证。
2. **中等。**Từ sau đợt tái hợp chuyển đổi đến trước đợt tái hợp.
3. **困难。**Trong nhiệm vụ sao chép đồ chơi thực hiện 4 tầng 解码器 逆序复制 `x`(■ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 模块（Block） | “一个 Transformer 层” | 归一化、注意力、归一化、FFN 的堆叠，外包残差连接。 |
| 残差（Residual） | “跳跃连接” | 输出 `x + f(x)`，使梯度能流过深层堆叠。 |
| 前置归一化（Pre-norm） | “先归一化，而非后归一化” | 现代方案 `x + sublayer(LN(x))`，无需复杂预热即可训练更深网络。 |
| 均方根归一化（RMSNorm） | “不减均值的 LayerNorm” | 除以均方根，少一次操作，实测稳定性相同。 |
| SwiGLU | “大家都换用的 FFN” | `Swish(W1 x) ⊙ W3 x → W2`，语言模型困惑度优于 ReLU/GELU。 |
| 交叉注意力（Cross-attention） | “解码器如何看到编码器” | Q 来自解码器、K/V 来自编码器输出的 MHA。 |
| FFN 扩展比例（FFN expansion） | “中间 MLP 有多宽” | 隐藏大小与 d_model 之比，通常为 4（LayerNorm）或 2.6（SwiGLU）。 |
| 无偏置（Bias-free） | “去掉 +b 项” | 现代技术栈在线性层省略偏置；困惑度略有改善，模型更小。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Vaswani 等（2017）：注意力就是你所需要的一切（Attention Is All You Need）](https://arxiv.org/abs/1706.03762):原始模块规范──
- [Xiong 等（2020）：论 Transformer 架构中的层归一化（On Layer Normalization in the Transformer Architecture）](https://arxiv.org/abs/2002.04745): Deep layer network trong đầu tiên định nghĩa
- [Zhang、Sennrich（2019）：均方根层归一化（Root Mean Square Layer Normalization）](https://arxiv.org/abs/1910.07467)RMSNorm:
- [Shazeer（2020）：GLU 变体改进 Transformer（GLU Variants Improve Transformer）](https://arxiv.org/abs/2002.05202):SwiGLU 论文。
- [HuggingFace 的 `modeling_llama.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/models/llama/modeling_llama.py):2026 典型仅解码器模块──
