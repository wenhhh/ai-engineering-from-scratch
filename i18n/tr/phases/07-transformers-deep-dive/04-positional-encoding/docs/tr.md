# 位置编码:正弦、RoPE、ALiBi(Pozisyonel Kodlama  Sinusoidal, RoPE, ALiBi)

> dikkat çekmek için değişik olmayan bir yer vardır.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 7 · 02（自注意力），阶段 7 · 03（多头注意力）
**Time:** ~45 分钟

## 问题(Problem)

缩放点积注意力无法感知顺序──注意力矩阵 `softmax(Q K^T / √d) V`İki farklılıktan ötürü hesaplanmıştı.`X`Çıkış, çıkış ve çıkış aynı şekilde bozulur.

Bu bir eksiklik değil, fakat dil, kod, ses, video ve diğerleri için anlam taşıyan bir diziliktir.

Çözüm, bir şekilde yerleşik yerleşim biçiminde yerleşik yerleşim biçiminde bulunur.

1. **绝对正弦编码（Absolute sinusoidal）**(Vaswani,2017) 将位置的`sin/cos`Eğitim uzunluğu sonrası, sadece eğitim gerektirmez.
2. **旋转位置嵌入（Rotary Position Embeddings，RoPE）**(Su,2021) ・ Yer oranı açısından dönüştürülmüş açılara göre Q、K 向量, doğrudan
3. **线性偏置注意力（Attention with Linear Biases，ALiBi）**(Press, 2022) ◊ tamamen içine ekleme işlemini atladı, her yönde dikkat çekilen bölüm sayısına göre ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞  ∞ ∞                 

2026 yılına kadar, neredeyse tüm ön kenar açık modeller RoPE kullanıyor: Lama 2/3/4、Qwen 2/3、Mistral、Mixtral、DeepSeek-V3、Kimi。

## 概念(Konsep)

![正弦绝对位置、RoPE 旋转与 ALiBi 距离偏置对比](../assets/positional-encoding.svg)

### 绝对正弦编码(Mükemmel sinusoidal)

预计算形为 `(max_len, d_model)`Düzgün bir düzlem`PE`- ...

```math
\begin{aligned}
PE_{(pos, 2i)} &= \sin\left(pos / 10000^{2i / d_{\text{model}}}\right) \\
PE_{(pos, 2i+1)} &= \cos\left(pos / 10000^{2i / d_{\text{model}}}\right)
\end{aligned}
```

Sonra dikkatli bir şekilde hesaplayın.`X' = X + PE[:N]`◊ her boyut farklı frekanslı doğru dalgalardır, model bir aşama biçiminden öğrenmek için bir aşama biçimidir.`max_len`Bu durumda, model sadece 02047'in yerini gördü, 2048'in yerini nasıl göstereceğini söyleyen hiçbir bilgi yok.

### 旋转位置嵌入 (RoPE)

旋转 Q、K 向量,而非嵌入──对对维度 $(2i, 2i+1)$- ...

```math
\begin{bmatrix} q'_{2i} \\ q'_{2i+1} \end{bmatrix} = \begin{bmatrix} \cos(pos \cdot \theta_i) & -\sin(pos \cdot \theta_i) \\ \sin(pos \cdot \theta_i) & \cos(pos \cdot \theta_i) \end{bmatrix} \begin{bmatrix} q_{2i} \\ q_{2i+1} \end{bmatrix}
\qquad \theta_i = \text{base}^{-2i / d_{\text{head}}}, \quad \text{base} = 10000 \text{ by default}
```

Yer için`pos_k`Kilit uygulama aynı dönüm noktası.$q'_m \cdot k'_n$Sadece hakkında $(m - n)$Bu da bir değişikliğin sonucu.**注意力分数也只取决于相对距离**Bu çok garip bir şey.

扩展 RoPE: 可以缩放 `base`(NTK 感知方法、YaRN、LongRoPE), gereksiz yeniden eğitim即可外推至更长上下文──Llama 3 kullanılmış bu yöntemle 8K 扩展至 128K 上下文──

### 线性偏置注意力 (ALiBi)

跳过嵌入技巧, dikkat 分数加偏置:

```math
\text{attn\_score}[i, j] = \frac{q_i \cdot k_j}{\sqrt{d}} - m_h \cdot |i - j|
```

İçlerinden $m_h$Bu, farklı bir eğilimi örneğin.$1 / 2^{8h/H}$△近词元得到提升,远词元受到惩罚──没有训练时间成本──论文显示,其长度外推优于正弦编码,在原训练长度上与RoPE 相当──

### 2026年如何选择(2026'da ne seçmek

| 变体 | 外推 | 训练成本 | 使用模型 |
|---------|---------------|---------------|---------|
| 绝对正弦编码 | 差 | 无额外成本 | 原始 Transformer、早期 BERT |
| 可学习绝对位置 | 无 | 极小 | GPT-2, GPT-3 |
| RoPE | 配合缩放时良好 | 无额外成本 | Llama 2/3/4, Qwen 2/3, Mistral, DeepSeek-V3, Kimi |
| RoPE + YaRN | 出色 | 微调阶段 | Qwen2-1M, Llama 3.1 128K |
| ALiBi | 出色 | 无额外成本 | BLOOM, MPT, Baichuan |

RoPE 胜出, yapı değiştirilmemesi nedeniyle dikkat çekebilir, konumlara göre kodlanabilir ve `base`超参数长上下文微调, net bir düzenleme aracı sağlar.

```figure
rope-explorer
```

## 动手实现(Build It)

### 第 1 步:正弦编码(Adım 1: Sinusoidal kodlama)

参见 `code/main.py`△ Kütle 4 行計算:

```python
def sinusoidal(N, d):
    pe = [[0.0] * d for _ in range(N)]
    for pos in range(N):
        for i in range(d // 2):
            theta = pos / (10000 ** (2 * i / d))
            pe[pos][2 * i]     = math.sin(theta)
            pe[pos][2 * i + 1] = math.cos(theta)
    return pe
```

İlk dikkat katmanından önce, onu bir yerleştirme matrasına ekleyeceğiz.

### 第 2 步:将 RoPE 应用于 Q、K(Adım 2: RoPE, Q, K'ye uygulanır)

RoPE ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K ≠ K                                                                                                                                                                                                                                                                                                 

```python
def apply_rope(x, pos, base=10000):
    d = len(x)
    out = list(x)
    for i in range(d // 2):
        theta = pos / (base ** (2 * i / d))
        c, s = math.cos(theta), math.sin(theta)
        a, b = x[2 * i], x[2 * i + 1]
        out[2 * i]     = a * c - b * s
        out[2 * i + 1] = a * s + b * c
    return out
```

Kilit nokta konum.$m$Bu konumda.$n$K                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\cos((m-n) \cdot \theta_i)$Çünkü, dikkat gereksiz ek maliyetler için göreceli bir konum için öğrenmek gerekir.

### 第 3 步:ALiBi 斜率与偏置(Adım 3: ALiBi yamaçları ve tarafsızlığı)

```python
def alibi_bias(n_heads, seq_len):
    # slope_h = 2 ** (-8 * h / n_heads) for h = 1..n_heads
    slopes = [2 ** (-8 * (h + 1) / n_heads) for h in range(n_heads)]
    bias = []
    for m in slopes:
        row = [[-m * abs(i - j) for j in range(seq_len)] for i in range(seq_len)]
        bias.append(row)
    return bias  # add to attention scores before softmax
```

- Ben de .`bias[h]`Üstüne`h``(seq_len, seq_len)`Dikkatlılık oranı, tekrar uygulayıcılık yumuşaklık maks¬ı¬

### 第 4 步:验证 RoPE'nin görece uzaklık doğası(Adım 4: RoPE'nin görece uzaklık özelliğini doğrulayın)

取两个随机向量 `a, b`Öncelikle`(pos_a, pos_b)`旋转,再按 `(pos_a + k, pos_b + k)`旋转──两次点积在浮点差内必须一致──这是RoPE'nin anlamı:

## 实际应用(Use It)

PyTorch 2.5+ `torch.nn.functional`中提供 RoPE 工具──多数生产代码使用 `flash_attn`Ya da`xformers`,Rope'yi dikkat çekincide uygulayabilmek için.

```python
from transformers import AutoModel
model = AutoModel.from_pretrained("meta-llama/Llama-3.2-3B")
# model.config.rope_scaling → {"type": "yarn", "factor": 32.0, "original_max_position_embeddings": 8192}
```

**2026 年的长上下文技巧：**

- **神经正切核感知插值（NTK-aware interpolation）。**4K'ten 16K'ye kadar genişlemiş olacak.`base`重新缩放为 `base * (scale_factor)^(d/(d-2))`- Evet.
- **YaRN。**Daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha akıllı, daha iyi.
- **LongRoPE。**Microsoft, 2024 yılında, gelişmiş arama seçimi ile her boyutdaki kısaltma faktörünü önerdi.
- **位置插值与微调（Position interpolation + fine-tuning）。**按扩展因子缩小位置,再使用15B 个词元微调,效果意料地好──

## 交付成果(Gemiş Yap)

参见 `outputs/skill-positional-encoding-picker.md` Bu beceri, yeni modeller için kodlama stratejilerini seçmek için hedeflerin uzunluğuna, ihtiyaç ve eğitim bütçesine göre oluşturulur.

## 练习(Eğitimler)

1. **简单。**- Evet .`max_len=512, d=128`Aşağıya doğru çekilir.`PE`矩阵绘画为热力图──确认维度索引越大,条纹越宽的模式──
2. **中等。**实现 NTK 感知 RoPE 缩放──使用长度 256 的序列训练微型语言模型,在长度 1024 下分别启用与禁用缩放进行测试,测量困惑度──
3. **困难。**Aynı dikkat modülünde ALiBi ve RoPE'yi gerçekleştirmek için, uzunluk 512'li bir dizi ile 4 katlı Transformer'i kopyalama görevinde eğitmek için, test zaman dışı 2048'e kadar sürdürecek, daha da geri dönüş derecesine göre.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 位置编码（Positional encoding） | “告诉注意力顺序” | 添加到嵌入或注意力中、用于编码位置的任何信号。 |
| 正弦编码（Sinusoidal） | “最初的方案” | 将几何频率上的 `sin/cos` 加入嵌入；不能外推。 |
| 旋转位置嵌入（RoPE） | “旋转嵌入” | 按位置相关角度旋转 Q、K；点积编码相对距离。 |
| 线性偏置注意力（ALiBi） | “线性偏置技巧” | 向注意力分数添加 $-m \cdot \lvert i-j \rvert$；无需嵌入，外推出色。 |
| base | “RoPE 的调节参数” | RoPE 中的频率缩放量；增大它可在推理时扩展上下文。 |
| NTK 感知（NTK-aware） | “RoPE 缩放技巧” | 重缩放 `base`，避免上下文扩展时高频维度被挤压。 |
| YaRN | “更精巧的方案” | 逐维度插值与外推，保留注意力熵。 |
| 外推（Extrapolation） | “超出训练长度仍有效” | 位置方案能否在超出训练所见 `max_len` 后继续提供正确输出？ |

## 延伸阅读(Daha Fazla Okumak)

- [Vaswani 等（2017）：注意力就是你所需要的一切（Attention Is All You Need）§3.5](https://arxiv.org/abs/1706.03762)Çeviri:
- [Su 等（2021）：RoFormer：利用旋转位置嵌入增强 Transformer（RoFormer: Enhanced Transformer with Rotary Position Embedding）](https://arxiv.org/abs/2104.09864): RoPE 论文。
- [Press、Smith、Lewis（2021）：短训练、长测试：线性偏置注意力支持输入长度外推（Train Short, Test Long: Attention with Linear Biases Enables Input Length Extrapolation）](https://arxiv.org/abs/2108.12409)- Evet.
- [Peng 等（2023）：YaRN：高效扩展大语言模型上下文窗口（YaRN: Efficient Context Window Extension of Large Language Models）](https://arxiv.org/abs/2309.00071)Önceki: RoPE 缩放方法──
- [Chen 等（2023）：通过位置插值扩展大语言模型上下文窗口（Extending Context Window of Large Language Models via Positional Interpolation）](https://arxiv.org/abs/2306.15595)Meta'nın Llama 2 长上下文论文──
- [Ding 等（2024）：LongRoPE：将大语言模型上下文窗口扩展至超过 200 万词元（LongRoPE: Extending LLM Context Window Beyond 2 Million Tokens）](https://arxiv.org/abs/2402.13753):Phi-3-Long kullanımı Microsoft 方法, ayrıca pratik uygulama bölümünde alıntı.
- [HuggingFace Transformers：`modeling_rope_utils.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/modeling_rope_utils.py): Her tür RoPE 缩放方案 (ROPE) 默认、线性、动态、YaRN、LongRoPE、Llama-3) üretim aşamasının gerçekleşmesi
