# 开放模型:架构详解(Open Models: Arsitektur Yürüyüşleri)

> 第 04  dersinde, GPT-2 Small.2026 yıl ön kenar açık modelini tamamen aynı aileye ait hale getirmiş olman için sadece beş altı özel değişiklik yapılmış: RMSNorm  LayerNorm  LayerNorm  SwiGLU  GELU  RoPE  LayerNorm  RoPE  Learning Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode Mode

**Type:** Learn
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 10，第 04、05、12 课（预训练、扩展、推理）
**Time:** ~45 分钟

## 学习目标(Eğitim hedefleri)

- Llama 3 、Mistral、Mixtral、Gemma 2 、Qwen 2.5 和 DeepSeek-V3'ün yapılandırmasını okuyun.
- GPT-2 Küçük modeller karşılaştırıldığında belirli yapı değişimlerini belirtmek, 
- Configuration Based, Calculate arbitrary open model parameters キー値缓存大小とアクティビート内存
- Geçit ̳ bellek ve kapasite sınırlarına göre, görevlendirme hedefine uygun bir açık model seçin.

## 问题(Problem)

Bölüm 4'te, 350 satır numpy ile GPT-2 biçimindeki bir model yazıyorsunuz. Llama 3 405B'de 200 sayfa teknik rapor var. İkisinin tamamen farklı olduğunu hissedersiniz. Aslında değil. Bu 200 sayfa aynı yapıyı, beş altı nedenle tam olarak değiştirilmiş olanları ve büyük miktarda genişleme gerçekleşmesi hakkında ayrıntıları anlatıyor.

Bu ders bir fark karşılaştırmasıdır. Her ana açık model ailesine göre, GPT-2'ye göre neyi değiştirdi, neden değiştirdi, fiyatı neydi, biz doğru bir liste oluşturduk.

实际收益是: Meta 发布 Llama 5 或 DeepSeek 发布 V4,你不必重新建立认知模型──查看配置,知道哪些熟悉的设计选项发生变化,就能理解下游影响──2026 yılının yapısı sınırlı araçlardan oluşur, her yeni model sadece farklı altyapılar seçer──

## 概念(Konsep)

### 不变的核心(Düşünmeyen çekirdek)

Tüm öz-özgürlük açık modelleri aşağıdaki yapılara ortak:

- 词元嵌入矩阵(Token Embedding Matrix,vocab_size x hidden_dim)
- N 个解码器块堆叠:归一化、自注意力、残差、归一化、MLP、残差。
- Son olarak, oyunun oyununun ve oyunun büyüklüğüne doğru birleştirilmesinin, genellikle yerleşim paylaşım hakkıyla birlikte yapılacağı bir çıkış başlığı vardır.
- Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çizüm: Çizüm: Çizüm: Çizüm: Çizüm: Çizüm: Çizüm: Çizüm: Çizüm: Çizüm: Çizüm: Çizüm: Çizüm: Çizüm: Çizüm: Çizüm: Çizüm: Çizüm: Çizüm: Çizüm: Çizüm: Çizüm: Çizüm: Çiz

结构就是这些,其余都是可调制设计选项──

### Gerçek değişim altı tasarım seçeneği (Gerçekte Hareket eden altı düğüm)

2024-2026 yılları için her önde açık model, tüm tekrar tekrar aynı altı tasarım seçilir:

1. **归一化（Normalization）。**LayerNorm -> RMSNorm。
2. **位置编码（Positional Encoding）。**Öğrenme biçimi:
3. **激活函数（Activation）。**GELU -> SwiGLU(or GeGLU)
4. **注意力头共享（Attention Head Sharing）。**MHA -> GQA -> MQA -> MLA。
5. **稠密与稀疏 MLP（Dense vs Sparse MLP）。**密 -> 混合专家──
6. **预归一化位置（Pre-norm Placement）。**保留预归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归

Diğer içerikler, örneğin öğrenme oranı düzenleme, veri karışımı oranı, büyüklük ve yukarıdaki yazının uzunluğu, yapı değil, eğitim konumu içindedir.

### 选项 1:均方根归归一化(Knob 1: RMSNorm)

層归归一化 (LayerNorm) 次减减平均值、除以标准差、缩放并平移──均方根归归一化 (Rot Mean Square Normalization, RMSNorm) 只保留缩放:

```math
\mathop{\mathrm{RMSNorm}}(x) = \frac{x}{\sqrt{\mathop{\mathrm{mean}}(x^2) + \epsilon}} \cdot \gamma
```

Çang 和 Sennrich, 2019 (Çang 和 Sennrich, 2019) olarak, LayerNorm ile karşılaştırıldığında %10'u kullanıyor.

代价:无──收益:少量吞吐量提升,代码更简单──

### 选项 2:旋转位置嵌入(Knob 2: RoPE)

GPT-2'nin öğrenme pozisyonu yerleşim 1024 tane boşlukta bulunur.

旋转位置嵌入(Rotary Position Embedding,RoPE,Su 等,2021) Before attention point积, will each Q 和 K 向量 according to two dimensions to rotate to inject position information。 dönüş açısı konum belirleyici işlevi, bu nedenle hiç öğrenme gerekmez, ayrıca hiçbir şefter kullanımı problemleri yok。 borçlama küçültme tekniği(NTK 感知插值、YaRN), 8k 上下文 上上上上上訓練模型,

```
q_rotated = rotate(q, angle(pos))
k_rotated = rotate(k, angle(pos))
score = q_rotated . k_rotated
```

Llama、Mistral、Qwen、DeepSeek 和 Gemma 都使用 RoPE。Gemma 2 采用混合方式:多数层使用 RoPE,其他层使用局部滑动窗口注意力。

### 选项 3:Swiss 门控线性单元(Knob 3: SwiGLU)

GPT-2' nin MLP`x -> gelu(xW1 + b1) -> (...)W2 + b2`✿Swish 门控线性单元(Swish Gated Linear Unit,SwiGLU,Shazeer,2020)

```math
\mathop{\mathrm{SwiGLU}}(x) = (xW_1) \cdot \mathop{\mathrm{sigmoid}}(xW_1) \cdot xV
```

İki paralel projeyi bir projeyi değiştirerek, Swish tarafından 激活进行门控――实测在单位参数的困惑度表现上更强――Llama 2 采用后,其他模型纷纷进步――MLP 隐藏维度通常设置为使总参数与原密 MLP 匹配: GPT-2 使用若`ff_dim = 4 * hidden`,SwiGLU 就使用 `ff_dim = (2/3) * 4 * hidden = 8/3 * hidden`- Evet.

### 选项 4:注意力头共享(Knob 4: Dikkat Baş Paylaşım)

GPT-2 使用**多头注意力（Multi-Head Attention，MHA）**Her bir başın kendi Q 、K 、V 投影ı vardır.

**多查询注意力（Multi-Query Attention，MQA，Shazeer，2019）**让所有头共享一个K 和一个V;;键值缓存缩小数_heads 倍,典型模型可缩小12至32倍;;困难基准上的准确性略有下降;;

**分组查询注意力（Grouped-Query Attention，GQA，Ainslie 等，2023）**Yapılan bir çözüm:$G$组,组内共享一个K 和一个V──Llama 3 8B 使用 32 个Q 头和 8 个KV 头($G=8$), bu nedenle key value cache depolama tam MHA'ya göre 4 倍 缩小──

**多头潜在注意力（Multi-Head Latent Attention，MLA，DeepSeek，2024）**K ve V'yi kısaltarak, ortak düşük seviyede potansiyel gösterimleri, yeniden başlıklı projeyi geri yüklemeyi sürdürerek, her türlü ifade yeteneğini korurken daha da küçük bir anahtar değer birikimi sağlar.

| 方案 | KV 头 | 键值缓存 | 准确性 |
|--------|----------|----------|----------|
| MHA | num_heads | 完整 | 最好 |
| GQA | num_groups (G < num_heads) | 缩小 num_heads / G 倍 | 接近 MHA |
| MQA | 1 | 缩小 num_heads 倍 | 略有损失 |
| MLA | 潜在表示，逐头解压 | 小于 MQA | 接近 MHA |

13B'den fazla parametre olan modeller için GQA veya MLA aslında gerekli bir seçenektir. Büyük çaplı tam MHA'nın anahtar değerli depolama felaketine yol açacak.

### 选项 5:混合专家(Knob 5: Uzmanların karışımı)

密 MLP için her kelime için tüm parametreleri aktive etmek.

```
router_logits = xW_r
indices, weights = top_k(router_logits, k=2)
output = sum_i weights[i] * expert[indices[i]](x)
```

吸引力在于: 64 farklı 7B uzmanı olabilir, toplam参数 çok büyük, ama her kelime sadece 2 çalışmaktadır, bu nedenle her kelime hesaplama miktarı ile 密 7B 模型相当。 Mixtral 8x7B 总参数 47B,每个词只激活 13B;DeepSeek-V3 总参数 671B,每个词只激活 37B。

```mermaid
graph LR
    I["词元隐藏状态（Hidden State）"] --> R["路由器（Router）\n(linear -> softmax)"]
    R --> T["Top-k 选择"]
    T --> E1["专家 1\n(MLP)"]
    T --> E2["专家 2\n(MLP)"]
    T --> EN["专家 64\n(MLP，未使用)"]
    E1 --> S["加权求和（Weighted Sum）"]
    E2 --> S
    S --> O["输出（Output）"]

    style EN fill:#eeeeee,stroke:#999,color:#999
    style E1 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style E2 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style R fill:#1a1a2e,stroke:#e94560,color:#fff
```

优点:相同计算量,更多参数,更大容量──缺点:专家权重仍需存储,所以服务所需显存高于等效密模型;路由器负载均衡困难;对齐时微调路由器本身就是一个研究领域──

### 选项 6:保留预归一化(Knob 6: Pre-norm kalır)

GPT-2'den itibaren, her açık model, alt katman* öncesine* yerleştirilir.

### 逐模型差异比较(Model-by-Model Fark)

Aşağıdaki farklılıkları özelleştirin.

| 模型 | 年份 | 总参数 | 活跃参数 | 归一化 | 激活 | 位置 | 注意力 | MoE | 上下文 |
|-------|------|-------------|---------------|------|-----------|----------|-----------|-----|---------|
| GPT-2 Small | 2019 | 124M | 124M | LayerNorm | GELU | 学习式 | MHA (12 头) | 否 | 1k |
| Llama 3 8B | 2024 | 8B | 8B | RMSNorm | SwiGLU | RoPE | GQA (32/8) | 否 | 128k |
| Llama 3 70B | 2024 | 70B | 70B | RMSNorm | SwiGLU | RoPE | GQA (64/8) | 否 | 128k |
| Llama 3 405B | 2024 | 405B | 405B | RMSNorm | SwiGLU | RoPE | GQA (128/16) | 否 | 128k |
| Mistral 7B | 2023 | 7.2B | 7.2B | RMSNorm | SwiGLU | RoPE | GQA | 否 | 32k |
| Mixtral 8x7B | 2023 | 47B | 13B | RMSNorm | SwiGLU | RoPE | GQA | 是（8 个专家，top-2） | 32k |
| Gemma 2 9B | 2024 | 9B | 9B | RMSNorm (前置+后置) | GeGLU | RoPE + 滑动窗口 | GQA | 否 | 8k |
| Qwen 2.5 72B | 2024 | 72B | 72B | RMSNorm | SwiGLU | RoPE (YaRN) | GQA (64/8) | 否 | 128k |
| DeepSeek V2 236B | 2024 | 236B | 21B | RMSNorm | SwiGLU | RoPE | MLA | 是（160 个专家，top-6） | 128k |
| DeepSeek V3 | 2024 | 671B | 37B | RMSNorm | SwiGLU | RoPE | MLA | 是（256 个专家，top-8） | 128k |
| Spark-X2.5 4B | 2026 | 4.1B | 4.1B | RMSNorm | GeGLU | RoPE + 滑动窗口（3:1） | GQA（16/4），门控输出 | 否 | 1M |

逐列查看:RMSNorm 已普遍使用;SwiGLU 或近亲GeGLU 已普遍使用;RoPE 已普遍使用;7B 以上普遍使用 GQA,除非由MLA 替代──高端模型的差异在MoE──

### 阅读 config.json(Bir config.json okuyorum)

Llama 3 8B  konfigürasyon:

```
{
  "hidden_size": 4096,
  "intermediate_size": 14336,
  "num_hidden_layers": 32,
  "num_attention_heads": 32,
  "num_key_value_heads": 8,
  "max_position_embeddings": 131072,
  "rope_theta": 500000.0,
  "rms_norm_eps": 1e-5,
  "vocab_size": 128256
}
```

Her bölümde, başardığın her şeye karşılık bir şey var.
Yeni yapılandırma, hesaplama sonuçlarının değişen birkaç bölümünü yeniledi, bu nedenle hesaplamacı bu bölümler mevcutken onları okuyacaktır:

- `head_dim`- Ne demek istiyorsun ?`hidden_size / num_attention_heads`时显式设置──Gemma 2 9B'nin gizli boyutu 3584 头数 16 `head_dim`256'ya göre, bu yüzden, Q 投影 3584 x 4096'dır, değil,
- `tie_word_embeddings`Llama 3 8B paylaşımlı değil, eğer sadece bir kere yerleştirmeyi hesaplarsak, 525M 个参数­ı kaybederiz.
- `layer_types`ile`sliding_window`Hangi seviyeler sadece son W 个词元──

- `hidden_size`: 嵌入维度──
- `intermediate_size`MLP 隐藏维度,为隐藏的3.5倍,来自SwiGLU 的计算──
- `num_hidden_layers`- Ne kadar derin.
- `num_attention_heads`- Evet.
- `num_key_value_heads`:KV 头数(GQA)。
- `max_position_embeddings`: training上下文长度──
- `rope_theta`RoPE 基频──Meta 为长上下文外推,将它从默认 10k 扩大到500k──
- `rms_norm_eps`: sayı değerı sabitlik parametri
- `vocab_size`:词元数量──

Sadece bu bölümlerle, toplam parametre sayısı, anahtar değerleri depolama ve zirve değerleri aktifleştirme kaydını hesaplayabiliriz.`code/main.py`- Evet.

### 激活内存预算(Aktifleştirme hafıza bütçesi)

参数数数数数数亿, aktiv değer yönetici eğitim内存──使用梯度检查点 (Gradient Checkpointing)

```
activation_mem ~ batch_size * seq_len * hidden_size * num_layers * bytes_per_element
```

Llama 3 8B,批大小 1,序列长度 8192,BF16,32 层,隐藏维度 4096: kontrol noktasında sadece aktif değerin yaklaşık 8 GB'yi oluşturduğu, 40 GB'da kullanılmadığı için kullanılır.

### 键值缓存预算(KV Kaynak bütçesi)

Maksimal üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst üst

```
kv_cache = 2 * num_layers * num_kv_heads * head_dim * max_seq_len * bytes_per_element
```

Llama 3 8B,128k 上下文,BF16,head_dim = gizli / num_heads = 128:
Her bir dizi için .`2 * 32 * 8 * 128 * 131072 * 2 = 17.2 GB`- Evet.

8B 权重采用BF16为16GB──单个128k 序列的键值缓存就比权重大──这种内存压力推动了GQA、MLA 和键值缓存量化研究──

Bu formül, her katmanın tüm dizini kaydetmesini öngörüyor.

```
kv_cache = 2 * num_kv_heads * head_dim * bytes_per_element
           * (full_layers * max_seq_len + sliding_layers * min(W, max_seq_len))
```

Spark-X2.5 4B Her bir dikkat katmanı üç tane kaygan pencerenin katmanı ile birlikte.$W = 512$):36 katmanında 9 ım tüm dikkat katmanı ve 27 ım patlama penceresi katmanı vardır. Onun 1M 词元上下文下, BF16'da her bir dizi yaklaşık 38.7 GB'dır.

### Her model kazanırken)

- **单张 80GB GPU，不用 MoE**Llama 3 8B、Mistral 7B、Gemma 2 9B──部署容易,工具广泛──
- **单节点（8 张 80GB），大容量**Llama 3 70B ⋅ Qwen 2.5 72B ⋅ 密开放模型中最高能力──
- **最强开放能力，接受 MoE 复杂度**:DeepSeek V3、Mixtral 8x22B。Unit aktiv浮点运算能力最佳──
- **长上下文需求**:Llama 3(RoPE 缩放后 128k) DeepSeek(MLA 优势)
- **低延迟服务**Gemma 2 9B ((滑动窗口减少长上下文计算)
- **小内存预算下的长上下文**Spark-X2.5 4B gibi), sadece dörtte bir katın tam olarak aşağıda ödemek gerekir.

```figure
rmsnorm-vs-layernorm
```

## 动手实现(Build It)

Bu ders kodu bir hesaplama makinesi. Bu konumu belirleyen her bir yapılandırma, her bir bileşen için bir miktar, en büyük önlemleri, en büyük önlemleri, en büyük önlemleri, en büyük önlemleri, en büyük önlemleri, en büyük önlemleri, en büyük önlemleri, en büyük önlemleri, en büyük önlemleri, en büyük önlemleri, en büyük önlemleri, en büyük önlemleri, en büyük önlemleri, en büyük önlemleri, en büyük önlemleri, en büyük önlemleri, en büyük önlemleri, en büyük önlemleri, en büyük önlemleri, en büyük önlemleri, en büyük önlemleri ve en büyük önlemleri, en büyük önlemleri, en büyük önlemleri, en büyük önlemleri, en büyük önemleri, en büyük önemleri ve en büyük önemleri, en büyük önemleri, en büyük ölçüde, en büyük ölçüde, en büyük ölçüde, en büyük ölçüde, en büyük ölçüde, en büyük ölçüde, en büyük ölçüde, büyük ölçüde, büyük ölçüde, büyük ölçüde, büyük ölçüde, büyük ölçüde, büyük ölçüde, büyük ölçüde, büyük ölçüde, büyük oranda, büyük oranda, büyük oranda, büyük oranda, büyük oranda, büyük oranda, büyük oranda, büyük oranda, büyük oranda, büyük oranda, büyük oranda, büyük oranda, büyük oranda, büyük oranda, büyük oranda, büyük oranda, büyük oranda, büyük oranda, büyük oranda, büyük oranda, büyük oranda, büyük oranda, büyük oranda, büyük oranda, büyük oranda, büyük oranda, büyük oranda, büyük oranda, büyük oranda, büyük oranda, büyük oranda, büyük oranda, büyük oranda, büyük bir bölge, büyük bir bölge, büyük bir bölge, büyük bir bölge, bir bölge, bir bölge, bir bölge, bir bölge, bir bölge, bir bölge, bölge, bölge, bölge, bölgegegegegegegegegegegegegegegegegegegegegegegegegegegegegegegegegegegegegegegegegegegegegegegegegegegegegegegegegege

```python
config = {
    "hidden_size": 4096, "intermediate_size": 14336,
    "num_hidden_layers": 32, "num_attention_heads": 32,
    "num_key_value_heads": 8, "vocab_size": 128256,
    "max_position_embeddings": 131072,
}
```

脚本逐字段遍历架构,计算嵌入、注意力(考虑 GQA 缩减,并配置指定时使用显式 `head_dim`)、MLP(wäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwäwä

密模型 için,总参数量与公布的参数数完全一致:Llama 3 8B = 8,030,261,248,Gemma 2 9B = 9,241,705,984,Spark-X2.5 4B = 4,112,079,360。Qwen 2.5 72B 相差 819,200,

实现见 `code/main.py`- Evet.

## 实际应用(Use It)

Kullanımlı Llama 3 8B、Mistral 7B、Mixtral 8x7B 和 DeepSeek V3 配置运行计算器,比较参数分布──注意 MoE 模型总参数量远超密模型,活跃参数却往往更小── ayrıca dikkat et,DeepSeek V3 总参数更多,键值缓存却小于 Llama 3 405B, işte MLA'nın作用──

 Gemma 2 9B ile Spark-X2.5 4B arasında karşılaştırmak.  Bu iki kişi için, yazı başlıkları gerçek gerekli anahtar değerleri kaydetir, ayrıca her katın tüm dikkat için gerekli anahtar değerleri kaydetmesi için varsayılır.  Gemma 2 8k'de aşağıdaki yazılardaki 1:1'e değişir, bu nedenle tasarruf sınırlıdır; Spark-X2.5 1M'de aşağıdaki yazılardaki 3:1'e oranla 512'de bir sözcük penceresi kullanır, bu nedenle tasarruf edilebilir 4 kat fazla内存。

Sonra herhangi bir yerel model yapılandırmasını girin, genel bilgiyi okuyun, GPU'nuzun bunu kabul edebileceklerini belirleyin.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-open-model-picker.md` Görevlerin belirlenmesi için, GPU 型、显存、上下文长度、延迟预算) ve görev görüntüleri (聊天、代码、推理过程、长上下文) için, açık bir model, 11. sınıfın ölçümsel programı, 12. sınıfın önerileri ve altı yapı seçimi temellerini açıkça belirtir.

## 练习(Eğitimler)

1. HuggingFace'den Qwen 2.5 72B'yi okuyun, 0'dan toplam değerleri hesaplayın, HF'ye karşı rapor değerlerini karşılaştırın, farklılık değerlerini bulun, örneğin, başlık ölçüsü, KV ortaklık fişleri, vb.

2. DeepSeek V3 256 uzmanı kullanıyor, top-8 路由── hesaplama aktiv uzmanı toplam uzman oranını oluşturuyor, Mixtral 8x7B'nin 8 seçimi 2 oranıyla karşılaştırıyor.

3. 計算 Llama 3 405B 在 128k 上下文下 FP8 和 BF16 键值缓存──FP8 BF16 半分の一〜单个 8 张 H100 节点(每张 80GB,共 640GB,减权重内存)

4. Gemma 2 交替使用完整注意与滑动窗口注意层──如果一半层使用4096 词元滑动窗口而非完整上下文,写出键值缓存公式──总上下文为8k时能节省多少内存?

5. Bu ders yazıldıktan sonra yayınlanan yakın dönem önde gelen açık bir model bul, altı tasarımın hangisini seçtiğini, yedinci bölümde yer alıyor muyduğunu belirle. Yeni yapı yayınlandığında, ders artık geç kalır; hedef, tanımlı modelinizi yeniden inşa etmemek amacıyla;

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 均方根归一化（RMSNorm） | “不减均值的 LayerNorm” | 仅按均方根归一化，带可学习缩放，成本更低、效果与 LayerNorm 相当 |
| 旋转位置嵌入（RoPE） | “旋转位置” | 按依赖位置的角度，成对旋转 Q 与 K 向量的二维分量；借助缩放技巧可外推到训练长度之外 |
| Swish 门控线性单元（SwiGLU） | “新的 MLP 激活” | 带 Swish 的门控线性单元：`(xW1) * sigmoid(xW1) * xV`，2024 年后开放模型的标准 |
| 分组查询注意力（GQA） | “折中注意力” | Q 头分为 G 组，每组共享一个 K 和一个 V 头；缩小键值缓存，避免 MQA 的准确性损失 |
| 多头潜在注意力（MLA） | “DeepSeek 的注意力” | 将 K/V 压缩为共享低秩潜在表示，逐头解压，为大型模型提供最小键值缓存 |
| 混合专家（MoE） | “稀疏专家” | 每块 N 个 MLP，路由器逐词元选择 top-k，总参数巨大，活跃参数少 |
| Top-k 路由（Top-k Routing） | “每词元选 k 个专家” | 路由器为每个专家评分，激活最高的 k 个；典型 k 从 2（Mixtral）到 8（DeepSeek） |
| 又一种 RoPE 扩展（Yet another RoPE extension，YaRN） | “拉伸 RoPE” | 插值旋转角，在推理时将上下文从 8k 扩展到 128k 以上 |
| 滑动窗口注意力（Sliding-window Attention） | “不关注全部内容” | 每个词元仅关注最近 $W$ 个词元，将每词元注意力成本限制为 $O(W)$，Gemma 2 与早期 Mistral 使用 |
| 活跃参数（Active Params） | “每词元运行的部分” | MoE 模型中参与每个词元前向传播的参数量，远小于总参数量，决定每词元 FLOPs |

## 延伸阅读(Daha Fazla Okumak)

- [Dubey 等，2024：《Llama 3 模型家族》](https://arxiv.org/abs/2407.21783)密 Llama 3 Aile Yapısı ve Eğitim Kaynakları
- [DeepSeek-AI，2024：《DeepSeek-V3 技术报告》](https://arxiv.org/abs/2412.19437)MLA ≠ Yük dengesi ve 671B MoE
- [Jiang 等，2024：《Mixtral 专家模型》](https://arxiv.org/abs/2401.04088)Klasik MoE 开放模型论文
- [Su 等，2021：《RoFormer：以旋转位置嵌入增强 Transformer》](https://arxiv.org/abs/2104.09864): RoPE 论文
- [Shazeer，2020：《GLU 变体改进 Transformer》](https://arxiv.org/abs/2002.05202):SwiGLU、GeGLU 等变体
- [Ainslie 等，2023：《GQA：训练广义多查询 Transformer 模型》](https://arxiv.org/abs/2305.13245):GQA 论文
- [Gemma 2 Team，2024：《Gemma 2：以实用规模改进开放语言模型》](https://arxiv.org/abs/2408.00118): tamamlılık ve kayganlık dikkat karışımı, önceden birleştirme ve sonrası birleştirme
- [Qwen Team，2024：《Qwen 2.5 技术报告》](https://arxiv.org/abs/2412.15115)YaRN 上下文扩展及长上下文 eğitim süsü
