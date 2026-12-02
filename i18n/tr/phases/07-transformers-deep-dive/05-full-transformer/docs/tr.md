# 完整 Transformer:编码器与解码器(Tüm Transformer  Encoder + Decoder)

> Dikkat, temel kısımdır. Geri kalanlar, birleşim, ağ ve geçiş dikkatinin diğer kısımları, derin bir şekilde toplanmış yapıların yapılandırılmasına olanak sağlar.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 7 · 02（自注意力），阶段 7 · 03（多头注意力），阶段 7 · 04（位置编码）
**Time:** ~75 分钟

## 问题(Problem)

Tek dikkat katmanı, model değil özellik çekicidir. Her katman bir kez bir matron çarpması, dil görevlerinin ihtiyaç duyduğu kapasiteyi sağlamak için yetersizlidir.

2017 Vaswani'nin makalesinde altı tasarım kararı birleştirildi, bir dikkat katmanı toplanabilir modüllere dönüştürecek.

Bu ders bu iki kökenli yapıtı anlatıyor. Sonraki ders ayrıntıları:

## 概念(Konsep)

![编码器与解码器模块内部及连接方式](../assets/full-transformer.svg)

### 六个组成部分 (Altı parça)

1. **嵌入与位置信号。**词元转为向量──通过 RoPE(现代) 或正弦编码(经典) 进入位置──
2. **自注意力（Self-Attention）。**Her yer diğer tüm yerleri takip ediyor.
3. **前馈网络（Feed-Forward Network，FFN）。**逐位置的两层多层感知机(Multi-Layer Perceptron,MLP):`W_2 · activation(W_1 · x)`◊默认扩展比例为4×──
4. **残差连接（Residual Connection）。** `x + sublayer(x)`Yoksa, altı kat daha fazla aşama yok olur.
5. **层归一化（Layer Normalization）。** `LayerNorm`Ya da modern.`RMSNorm`,稳定残差流──
6. **交叉注意力（Cross-Attention，仅解码器）。**Çözücüden gelen sorgu, kodlayıcıdan gelen anahtar ve değer.

观察向量流经一个模块:注意力跨位置混合信息,残差将其向前传递,FFN 执行变换,归结保持流的稳定──

```figure
transformer-block
```

### 编码器模块,供 BERT、T5 编码器使用(Enkodlayıcı blok (BERT, T5 encoder tarafından kullanılır))

```
x → LN → MHA(自注意力) → + → LN → FFN → + → 输出
                     ^              ^
                     |              |
                     └── 残差连接 ──┘
```

Kodlayıcı iki yönlü, saklanmamış, tüm yerler tüm yerleri görebiliyor.

### 解码器模块,供 GPT、T5 解码器使用(Decoder bloğu (GPT, T5 decoder tarafından kullanılır))

```
x → LN → MHA(带掩码自注意力) → + → LN → MHA(与编码器交叉注意力) → + → LN → FFN → + → 输出
```

Çözücülerin her bir modülü üç alt katman vardır. Orta çaplı geçiş dikkatleri, kodlayıcıdan çözücüye doğru akışan bilgiyi tek bir konumdadır.

### Önbül ve sonrası dönüşüm (Pre-norm vs post-norm)

Önemli olan,`x + sublayer(LN(x))`ile`LN(x + sublayer(x))`◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊  ◊ ◊    ◊ ◊     ◊                                                                                                                                                      `LN`) is 2026 Year默认方案:Llama、Qwen、GPT-3+、Mistral 都使用它──

### 2026 yılının modernleşmiş modülü (Block 2026 Modernised)

Vaswani 2017 LayerNorm ve ReLU kullanımı.Modern Teknikler'in ikisi de değişti.

| 组件 | 2017 | 2026 |
|-----------|------|------|
| 归一化 | LayerNorm | RMSNorm |
| FFN 激活 | ReLU | SwiGLU |
| FFN 扩展比例 | 4× | 2.6×（SwiGLU 使用三个矩阵，总参数量相同） |
| 位置 | 正弦绝对位置 | RoPE |
| 注意力 | 完整 MHA | GQA（或 MLA） |
| 偏置项 | 有 | 无 |

均方根归一化(Root Mean Square Normalization,RMSNorm) LayerNorm'un ortalama değer merkezileşmesini, daha az bir kez azaltmayı, tasarruf hesaplamasını, ve gerçeklemesini en az aynı şekilde sabitleştirmek için kaldırın.`Swish(W1 x) ⊙ W3 x`) RELU/GELU FFN'e göre, sıkıntılılık yaklaşık 0.5 puan iyileşmiştir.

### 参数量(Parametre sayısı)

- Evet .`d_model = d`、FFN                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `r`Bir modül:

- MHA:`4 · d²`(Q、K、V、O 投影)
- FFN(SwiGLU):`3 · d · (r · d)`- Evet .`3rd²`
- 归一化:可忽略

- Evet .`d = 4096, r = 2.6, layers = 32`(大致为 Llama 3 8B)时,总量为:`32 · (4·4096² + 3·2.6·4096²) ≈ 32 · (67M + 131M) ≈ 32 · 198M ≈ 6.3B`个模块参数,加上约1B'nin yerleşim katman ve çıkış başlıca参数(128K 词表 × 4096,非共享权重),总计接近公布的8B──真实模型使用GQA(更小的K 和 V 投影) 与更宽的FFN(`r = 3.5`), parametre dikkat çekiminden FFN'ye geçecek, ancak toplam miktar hala 8B'ye yakın olacaktır.

## 动手实现(Build It)

### 第 1 步:基础模块(Adım 1: yapı taşları)

3. sınıfın küçük biçimi`Matrix`类(为保持独立,复制到本文件):

- `layer_norm(x, eps=1e-5)`: 减平均值、除标准差──
- `rms_norm(x, eps=1e-6)`: ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ∞
- `gelu(x)`ile`silu(x) * W3 x`(Süylü)
- `ffn_swiglu(x, W1, W2, W3)`- Evet.
- `encoder_block(x, params)`ile`decoder_block(x, enc_out, params)`- Evet.

完整连接见 `code/main.py`- Evet.

### 第 2 步:连接两层编码器与两层解码器(Adım 2: 2 katlı bir kodlayıcı ve 2 katlı bir dekodör kablosu)

Modül toplamak, kodlayıcı çıkışı, kodlayıcı girişinin her bir geçiş odaklılık katmanı oluşturmak.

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

### 第 3 步:在玩具示例上执行前向传播(Adım 3: bir oyuncak örneği üzerinde ileriye doğru koşun)

输入 6 个词元的源序列与 5 个词元的目标序列──验证输出形状为 输入 输入 输出 输出 输入 输入 输入 输出 输出 输出 输出 输出 输入 输入 输入 输入 输入 输入 输入 输入 输入 输出 输出 输出 输出 输入 输入 输入 输入 输出 输出 输出 输入 输入 输入 输出 输出 输出 输出 输出 输出 输出 输出 输入 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输 输        输 输                       `(5, vocab)`❖ eğitim yapmamak, yapı üzerine odaklanmak değil, kayıp olmamak.

### 第 4 步:换入 RMSNorm 与 SwiGLU(Adım 4: RMSNorm + SwiGLU'da değişim)

LayerNorm 和 ReLU-FFN ı RMSNorm 和 SwiGLU olarak değiştirmek, şeklini doğrulamak hâlâ uyumlu olacaktır.

## 实际应用(Use It)

PyTorch/TF'nin referansı gerçekleştirilmek için`nn.TransformerEncoderLayer`- Evet.`nn.TransformerDecoderLayer`❖ Ama çoğu 2026 yıl üretim kodları kendiliğinden gerçekleştirir modül, çünkü:

- Akşam dikkat içinde dikkat düzenlemesi, değil geçmek için.`nn.MultiheadAttention`- Evet.
- 标准库参考实现没有 GQA / MLA。
- RoPE、RMSNorm、SwiGLU, PyTorch'ın öntanımlı yapılandırması değil.

Kucaklanmak Yüzü`transformers`Okuya değer bir açıklık:`modeling_llama.py`2026 yılı tipik bir kodlama makinesi modülü, yaklaşık 500 行, tam bir kez okumaya değer.

**编码器、解码器与编码器—解码器如何选择：**

| 需求 | 选择 | 示例 |
|------|------|---------|
| 分类、嵌入、文本问答 | 仅编码器 | BERT, DeBERTa, ModernBERT |
| 文本生成、聊天、代码、推理过程 | 仅解码器 | GPT, Llama, Claude, Qwen |
| 结构化输入 → 结构化输出（翻译、摘要） | 编码器—解码器 | T5, BART, Whisper |

仅解码器在语言领域胜出,因为它扩展最直接,兼顾理解与生成──当输入具有明确源序列身份时,例如翻译、语音识别、结构化任务,编码器解码器仍然最适合──

## 交付成果(Gemiş Yap)

参见 `outputs/skill-transformer-block-reviewer.md`◊ bu beceri kontrol 2026 yıl standard konumu inceleme yeni Transformer 模块实现,标出缺失部分(前置归归一化、RoPE、RMSNorm、GQA、FFN 扩展比例)

## 练习(Eğitimler)

1. **简单。**- Evet .`d_model=512, n_heads=8, ffn_expansion=4, swiglu=True`下计算 encoder_block 的参数──实现模块,并用 `sum(p.numel() for p in block.parameters())`验证。
2. **中等。**Arka birleştirme değişiminden ön birleştirme biçimine geçmek için iki yönü de başlangıç yapılır. Bu iki yönü de 12 kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat kat
3. **困难。**Oyuncak kopyalama görevinde 4 katlı kodlayıcı  çözücü  ters sırada kopyalama `x`)― 100 adımlık eğitim ve kayıp raporı­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­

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

## 延伸阅读(Daha Fazla Okumak)

- [Vaswani 等（2017）：注意力就是你所需要的一切（Attention Is All You Need）](https://arxiv.org/abs/1706.03762):原始模块规范──
- [Xiong 等（2020）：论 Transformer 架构中的层归一化（On Layer Normalization in the Transformer Architecture）](https://arxiv.org/abs/2002.04745): derin seviyedeki ağlardaki ön mevduat birleştirme neden daha üstüntür.
- [Zhang、Sennrich（2019）：均方根层归一化（Root Mean Square Layer Normalization）](https://arxiv.org/abs/1910.07467)RMSNorm:
- [Shazeer（2020）：GLU 变体改进 Transformer（GLU Variants Improve Transformer）](https://arxiv.org/abs/2002.05202)- Evet.
- [HuggingFace 的 `modeling_llama.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/models/llama/modeling_llama.py):2026 Yetişkin sadece çözücü modüler
