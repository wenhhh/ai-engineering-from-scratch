# dikkat mekanizması:关键突破(A dikkat mekanizması  Yürümüş)

> Çözücü artık basınçlı bir özet tahminleri üzerinde çalışmak yerine, tüm kaynak sırasına bakmak için çalışmaktadır.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 09（序列到序列模型，Sequence-to-Sequence Models）
**Time:** ~45 分钟

## 问题(Problem)

Bölüm 9  Ders bir gerçek test başarısızlık örneği ile sona erer: Oyuncak kopyalama görevinde eğitilen GRU kodlayıcı  çözücü, doğruluk oranı uzunluğu 5 时的89%, uzunluğu 80 时的接近随机水平――; neden yapısal, eğitim eksikliği değil: kodlayıcı elde ettiği her bilgi, bir sabit gizli durum içine yüklenmelidir, çözücü diğer içeriğe bakmaz.

Bahdanau、Cho 和 Bengio 2014 yılında üç adet bir düzeltme önerdi: Sadece çözücüye son kodlayıcı durumunu vermeyin, her kodlayıcı durumunu koruyun.`i`Bu artış ortalaması yukarı aşağıda, her çözüme geçecek adım değişecek.

核心思想仅此而已──Transformer 扩展它,自注意力(Self-attention) 应用它用于单序列,多头注意力(多头注意力)并行运行它──但2014年版已经打破瓶;理解后,转向Transformer 主要是工程变化,而不是概念跳──

## 概念(Konsep)

![Bahdanau 注意力：解码器查询全部编码器状态](../assets/attention.svg)

Her çözümü aşamada`t`- ...

1. 将前一解码器 Gizli durum`s_{t-1}`Kullanım**查询（Query）**- Evet.
2. Her kodlayıcıyla gizli durumunu belirle.`h_1, ..., h_T`评分, her kodlayıcı konum bir etiket elde eder.
3. Paragraflara yumuşaklık gösterin, toplamı ve 1'e dikkat çekin.`α_{t,1}, ..., α_{t,T}`- Evet.
4. Ün aşağıdaki `c_t = Σ α_{t,i} * h_i`, yani kodlayıcı durumunun artış oranı.
5. 解码器接收 `c_t`和前一输出词元,生成下一个词元──

Daha fazla güç ortalamasıdır ağırlık. Çözme cihazı ihtiyaç olacak.

## 张量形状: 人人都会踩的坑 (Herkes çukurun üzerinde basar)

İlk kez her dikkatini buraya çekmek için, lütfen yavaş okuyun.

| 对象 | 形状 | 说明 |
|-------|-------|-------|
| 编码器隐藏状态 `H` | `(T_enc, d_h)` | 若为 BiLSTM，`d_h = 2 * d_hidden` |
| 解码器隐藏状态 `s_{t-1}` | `(d_s,)` | 一个向量 |
| 注意力分数 `e_{t,i}` | 标量 | 每个编码器位置一个 |
| 注意力权重 `α_{t,i}` | 标量 | 对全部 `i` 做 softmax 后得到 |
| 上下文向量 `c_t` | `(d_h,)` | 与编码器状态形状相同 |

**Bahdanau 加性评分（Additive score）。** `e_{t,i} = v_α^T * tanh(W_a * s_{t-1} + U_a * h_i)`- Evet.

- `s_{t-1}`Şekil:`(d_s,)`- Evet .`h_i`Şekil:`(d_h,)`- Evet.
- `W_a`Şekil:`(d_attn, d_s)`- Evet .`U_a`Şekil:`(d_attn, d_h)`- Evet.
- Tanh 内两者之和的形状为 `(d_attn,)`- Evet.
- `v_α`Şekil:`(d_attn,)`,与 `v_α`İçinde bir miktar daha kısaltmak için.**这就是 `v_α` 的作用。**Gizemli değil, sadece dikkat ölçüsünü, akım ve akım projesini, bir miktar olarak göstermek.

**Luong 乘性评分（Multiplicative score）。**Üç çeşit var:

- `dot`- ...`e_{t,i} = s_t^T * h_i`,要求 `d_s == d_h`Bu bir sert bir kısım.
- `general`- ...`e_{t,i} = s_t^T * W * h_i`, içinden `W`形状为 `(d_s, d_h)`, boyut ve diğer kısıtlamaları kaldırmak
- `concat`:本质上就是Bahdanau 形式──前两种更便宜,因此很少使用──

**一个值得说明的 Bahdanau / Luong 陷阱。**Bahdanau 使用 `s_{t-1}`,即生成当前词*之前* 的解码器状态;Luong 使用 `s_t`Bu nedenle, bir makaleyi seçerek, düzenlemesini daima takip ederek, bir makaleyi seçerek, bir makaleyi seçerek, bir makaleyi seçerek, bir makaleyi seçerek, bir makaleyi seçerek, bir makaleyi seçerek, bir makaleyi seçerek, bir makaleyi seçerek, bir makaleyi seçerek, bir makaleyi seçerek, bir makaleyi seçerek, bir makaleyi seçerek, bir makaleyi seçerek, bir makaleyi seçerek, bir makaleyi seçerek, bir makaleyi seçerek, bir makaleyi oluşturarak, bir makaleyi oluşturarak, bir makaleyi oluşturarak, bir makaleyi oluşturarak, bir makaleyi oluşturarak, bir makaleyi oluşturarak, bir makaleyi oluşturarak, bir makaleyi oluşturarak, bir makaleyi oluşturarak, bir makaleyi oluşturarak, bir makaleyi oluşturarak, bir makaleyi oluşturarak, bir makaleyi oluşturarak, bir makaleyi oluşturarak, bir makaleyi oluşturarak, bir makaleyi oluşturur.

```figure
attention-heatmap
```

## 动手实现(Build It)

### 步骤 1:加性 Bahdanau dikkat力(Keyfi dikkat)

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

Kontrol şekli:`encoder_states`Çı`(T_enc, d_h)`- Evet .`projected_enc`Çı`(T_enc, d_attn)`- Evet .`projected_dec`Çı`(d_attn,)`, katılmak için yayınlanmak`combined`Çı`(T_enc, d_attn)`- Evet .`scores`Çı`(T_enc,)`- Evet .`weights`Çı`(T_enc,)`- Evet .`context`Çı`(d_h,)`❖ Nükleer karşılama ❖

### 步骤 2:Luong 点积与通用形式(Dot ve genel)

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

Bu Luong'un popüler çalışmalarının nedeni: Çoğu görevde doğrulama oranı aynı, kod çok daha azdır.

### 步骤 3:数值示例 (Bir çalışma sayısal örnek)

                                                                                                                                                                                                                                                              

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

İlk sırada başarısızlık. Bir kez daha çözücü durumunu üçüncü kodlayıcı durumuna taşıyor, kontrol etmemizin bir kez daha değişmesi.

### 4 adım: Transformer'e neden bağlanıyor?

Üstünü anlatın, Q/K/V olarak çevirin:

- **查询（Query）**= 解码器 durumu `s_{t-1}`
- **键（Key）**= 编码器 durumu, yani değerlendirme zamanında eşleşen nesne
- **值（Value）**= 编码器 durumu, 即加权求和的对象

傳統注意中,键和值相同──自注意将其分开:序列可对自己发起查询,K 和 V 使用不同的学习投影──多头注意用不同的投影并行执行──Transformer 多次堆叠整个阶段,并删除RNN──

Matematik aynı, şekil aynı. Bahdanau dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme dikkat çekme

## 实际应用(Use It)

PyTorch ve TensorFlow  doğrudan dikkat sağlıyor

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

İşte Transformer dikkat seviyesidir. Sorgu bölümü 5 pozisyon, anahtar ve değer bölümü 10 pozisyon, her 128 维, 8 baş kullanıyor.`output`Yeni sorguya katıldım.`weights`Görülebilir 5x10 ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′ ′′    ′′                                                                                                       

### 传统注意力仍然重要场景 (Klasik dikkat hâlâ önemli olduğunda)

- Öğretim: Tek başlı, tek katlı, RNN'ye dayalı bir sürüm her kavramı doğrudan görünebilir.
- Transformer 放不下设备端序列任务。
- 阅读 2014-2017 yılının makaleleri.
- 机器翻译(MT) 细粒度对齐分析──即使在变压器上,原始注意力权重也是可解释性工具,阅读它们需要理解其含义──

### 将注意力权重当作解释的陷 (A dikkat ağırlığı açıklama tuzağı)

Dikkatli boyutlar açıklanabilir: Her yerde ve birinde çizilmiştir, yüksek boyutlar burada görüldüğünü gösterir.

Ancak açıklanabilirliği yüzeyde öyle güçlü değildir. Jain ve Wallace, bazı görevlerde dikkat dağılımını, hatta herhangi bir diğer dağılımına değiştirilebileceğini, model tahminini değiştirmeden göstermiştir.

## 交付成果(Gemiş Yap)

保存为 `outputs/prompt-attention-shapes.md`- ...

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

## 练习(Eğitimler)

1. **简单。** gerçekleştirmek `softmax`掩码(Masking), kodlayıcıyı kelimelerin dikkat çekme gücünü sıfırla doldurmak için, değişik uzun dizide testleri sırasında
2. **中等。**Luong için`general`形式加入多头注意力,将 `d_h`Çıkarım`n_heads`组,每头执行注意力后拼接──验证单头情况与之前实现一致──
3. **困难。**9. ders Oyuncak kopyalama görevinde eğitim Bahdanau dikkat GRU 编码器解码器, çizim doğrulama oranı sıradaki uzunluk değişen eğri, dikkatsiz temel çizgi ile karşılaştırmak.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 注意力（Attention） | 看向某处 | 值序列的加权平均，权重由查询与键的相似度计算。 |
| 查询、键、值（Query, Key, Value） | QKV | 三种投影：Q 提问，K 用于匹配，V 用于返回。 |
| 加性注意力（Additive attention） | Bahdanau | 前馈评分：`v^T tanh(W q + U k)`。 |
| 乘性注意力（Multiplicative attention） | Luong dot / general | 分数为 `q^T k` 或 `q^T W k`，更便宜，多数任务上准确率相同。 |
| 对齐矩阵（Alignment matrix） | 好看的图 | 以 `(T_dec, T_enc)` 网格表示注意力权重，可读出模型关注了哪里。 |

## 延伸阅读(Daha Fazla Okumak)

- [Bahdanau、Cho、Bengio（2014）：联合学习对齐与翻译的神经机器翻译（Neural Machine Translation by Jointly Learning to Align and Translate）](https://arxiv.org/abs/1409.0473):原始论文。
- [Luong、Pham、Manning（2015）：基于注意力的神经机器翻译有效方法（Effective Approaches to Attention-based Neural Machine Translation）](https://arxiv.org/abs/1508.04025):三种评分变体及其比较──
- [Jain 与 Wallace（2019）：注意力并非解释（Attention is not Explanation）](https://arxiv.org/abs/1902.10186)Bu konuda açıklanabilir bir kısıtlama.
- [《动手学深度学习》（Dive into Deep Learning）：Bahdanau 注意力](https://d2l.ai/chapter_attention-mechanisms-and-transformers/bahdanau-attention.html)Çekilme:
