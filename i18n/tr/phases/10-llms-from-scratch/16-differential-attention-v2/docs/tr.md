# 差分注意力 V2(Farklı Dikkat (V2)

> Softmax dikkat çekimi, her eşleşmeyen kelime için az miktarda olasılık dağıtmak için gerçekleşir. ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒  ⇒  ⇒   ⇒       ⇒       ⇒                                                                         

**Type:** Build
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 7 第 02 课（自注意力）、阶段 7 第 15 课（注意力变体）、阶段 10 第 14 课（架构详解）
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- 准确说明 softmax 注意力 neden gürültü altında yerleşik olduğunu, ayrıca neden bu uzunluk artışını göstermektedir.
- 推导差分注意力公式,解释减法为什么能抵消共享噪音分量,同时保留信号──
- V1 ile V2 arasındaki fark: hangi daha hızlı, daha basit, daha istikrarlı ve her türlü değişim neden üretim öncesi eğitim gerektirir?
- Temiz Python kullanarak sıfırdan fark fark dikkatini gerçekleştirmek ve sinyaller ve gürültü sorguları üzerinde test gürültü boyanma niteliği oluşturmak.

## 问题(Problem)

标准 softmax dikkatli bir matematik özelliği, büyük ölçekte çalışması zorluklara dönüştürülmüştür.`q`, dikkat çekme hakkı`softmax(qK^T / sqrt(d))`❖ Softmax 永远不能产生精确零值:每个不匹配词元都会获得正概率质量──这些残余概率质量是噪音,随着下文长度增加──在128k 词元下,即使每个不匹配词元只占0.0001% 概率,127.999 相加也占约总量的13%.模型必须学会绕开随着下文增长的噪音底──

实测表现为注意力头干扰:长上下文检索增强生成(RAG) içindeki幻觉引用,100k 词元检索任务中的中间信息丢失(Lost in the Middle),以及超过32k 后大海捞针(I needle-in-haystack)基准上的微准准确性下降──差分 Transformer 论文(arXiv:2410.05258, ICLR 2025) arasındaki farkı ölçtü:

DIFF V1'in üç sorunu ön kenar öncü öncü eğitim akışına girmeyi başarısız etti: her çözüme adım iki değerli bir depo yükleme gerektirir; kendi kendini tanımlama CUDA 内核, FlashAttention 兼容性; her baş RMSNorm 使 70B üzerinde büyüklüğündeki uzun süreli eğitim dengesizleştirir.

## 概念(Konsep)

### Softmax 的噪音底 (softmax'ın gürültü zemini)

Sorgu için .`q`Önemli olan`K = [k_1, ..., k_N]`, dikkat çekme:

```math
w_i = \frac{\exp(q \cdot k_i / \sqrt{d})}{\sum_j \exp(q \cdot k_j / \sqrt{d})}
```

Hiçbir şey yok .`w_i`- Evet.`k_i`ile`q`完全无关,分数 `q . k_i`Ayrıca 0 değil, 0 yakınında ise `||q||^2 / d`❖ yumuşaklık                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `O(1/N)`△无关词元总贡献为 `O((N-1)/N) = O(1)`, değil küçük bir miktar.

模型想要类似硬顶-k 的行为:匹配词元权重高,其他位置接近零──软max 太平滑,不能直接做到──

### 差分思想 (Ölümlü fikir)

Her bir Q ve K'nin iki bölümüne ayrılır:$Q = (Q_1, Q_2)$- Evet .$K = (K_1, K_2)$△计算两个注意力图:

```math
\begin{aligned}
A_1 &= \mathop{\mathrm{softmax}}(Q_1 K_1^T / \sqrt{d}) \\
A_2 &= \mathop{\mathrm{softmax}}(Q_2 K_2^T / \sqrt{d})
\end{aligned}
```

输出:

```math
\mathop{\mathrm{DiffAttn}} = (A_1 - \lambda \cdot A_2) V
```

减法抵消两图共享的噪声分布―― eğer iki图中127,000 无关词元 üzerinde yakından eşit bir ağırlık varsa, başlangıç sırasında bu ağırlıklar抵消 olacaktır――信号, yani birkaç gerçek ilişkili kelime üzerinde en yüksek ağırlık, yalnızca iki图中幅相同时抵消 olacaktır; model eğitimi sonrası böyle olmayacaktır―

`lambda`Bu, öğrenilme biçimidir.`lambda = exp(lambda_q1 dot lambda_k1) - exp(lambda_q2 dot lambda_k2) + lambda_init`- Bu bir sorun.`lambda_init`- Bu 0.8'dir.

### Neden bu eşleşe başlı gürültü iptal)

İki gürültülü mikrofonun aynı sesle kayıt olduğunu düşünün, ikisi de konuşma seslerini arka plan gürültüsüne ilişkin bir şekilde toplar. İkisinin birbirine düşmesi, ortak gürültü ortadan kalkması, sesin korunması mümkün.`lambda`Öğrenmenin tam olarak bu tarafsızlığı vardır.

### V1 vs V2'nin farkı(V1 vs V2: fark)

V1 基线变压器 ile benzer parametreleri tutmak için, her başın iki sorgu olması için, başın boyutunu yarıya, başın ifade yeteneğini kaybedecektir, daha da ciddi olan, baş değerini de yarıya kaydetmek.

V2 sorgu başının sayısını ikiye katlayacak, KV başını değişmez, yukarıdaki projeksiyonu ödeme parametrelerinden. Başın büyüklüğü temel hattla aynı olacaktır.$O_W$投影── üç şey aynı anda oldu:

1. Kısayol hızı, kısayol hızına eşittir, kısayol değeri sadece bir kez yüklenir.
2. FlashAttention 无需修改,不用自定义内核──
3. 解码算术强度(Arithmetic Intensity) artırmak, her HBM 载入一字节,执行更多计算──

V2 ayrıca V1'yi sabitleme azaltma için kullanılan bir RMSNorm-70B sınıfı öncesi eğitim altında, bu RMSNorm kullanmak için son dönem eğitimleri sabit değildir.

### 适用时机(Ne zaman ulaşmak için)

| 工作负载 | 收益 |
|----------|---------|
| 长上下文 RAG（64k 以上） | 更干净的注意力图，更少幻觉引用 |
| 大海捞针基准 | 超过 32k 后准确性明显提升 |
| 多文档问答（Multi-document QA） | 减少跨文档干扰 |
| 8k 代码补全 | 收益很小，不值得修改架构 |
| 短对话（< 4k） | 与基线基本无法区分 |

价值随着下文长度增长──4k 词元时,噪音底足够小,标准注意力就好;128k 时,就会带来损害──

### 2026 yılının diğer tasarımlarının bir parçasıyla nasıl yığılır)

| 特性 | 是否兼容 DIFF V2？ |
|---------|------------------------|
| GQA | 是，V2 增加 Q 头而非 KV 头 |
| MLA（DeepSeek） | 原理上可以，但尚无将两者结合的公开论文 |
| MoE | 是，注意力独立于 MLP 块 |
| RoPE | 是，无变化 |
| YaRN / 长上下文缩放 | 是，正是 DIFF 最有帮助的场景 |
| FlashAttention | V2 兼容，V1 不兼容 |
| 推测解码（Speculative Decoding） | 是，注意力变化对推测解码循环不可见 |

```figure
differential-attention
```

## 动手实现(Build It)

`code/main.py`Temiz Python'la 差分注意力实现──教学查询具有已知信号加噪结构,直接测量噪音抵消比──

### 第 1 步: standart softmax dikkat

Standart Kitle Mükemmellik: List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List, List

```python
def softmax(row):
    m = max(row)
    exps = [math.exp(x - m) for x in row]
    s = sum(exps)
    return [e / s for e in exps]
```

### 第 2 步:将 Q、K 拆为两半(Adım 2: Q, K'yi iki yarıya ayır)

V1 biçimi, ölçüyü yarıya düşürmek; V2 biçimi, ölçüyü tutmak, sayılarını ikiye katlamak.

### 第 3 步: iki yumuşak maksimum 分支再相减(Adım 3: iki yumuşak maksimum dal + eksik)

```python
A1 = [softmax([dot(q1, k) / scale for k in K1]) for q1 in Q1]
A2 = [softmax([dot(q2, k) / scale for k in K2]) for q2 in Q2]
diff_weights = [[a1 - lam * a2 for a1, a2 in zip(r1, r2)] for r1, r2 in zip(A1, A2)]
out = [[sum(w * v[j] for w, v in zip(row, V)) for j in range(d_v)] for row in diff_weights]
```

Not: Output weight can be for negative. Bu hiç bir sorun değil, değer kassa hâlâ değerli bir simge ile işlenir.

### 第 4 步:测量噪声抵消(Adım 4: gürültü iptal ölçümü)

构建长度为1024 合成序列,将信号词元放在已知位置,其余填充噪音――分别计算信号位置上的标准软max 注意力权重与差分注意力权重,测量两者信噪比(Signal-to-noise Ratio,SNR) ―― 根据训练使两支产生差程度,DIFF注意力可稳定获得3-10倍信噪比――

### 第 5 步: V1 vs V2 参数核算(Adım 5: V1 vs V2 parametrelerinin muhasebe edilmesi)

给定配置 ((hidden=4096  heads=32  heads=128),打印:

- 基线 Transformer: Q、K、V                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   `hidden * hidden`,MLP 4 * gizli
- DIFF V1: Q、K                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      `hidden * hidden`- Neden?`hidden * hidden`,不变;内部头维度减半,增加逐头 `lambda`参数 $(O(\text{heads} \cdot d_{\text{head}}))$- Evet.
- DIFF V2: Q`2 * hidden * hidden`- Ne demek istiyorsun?`hidden * hidden`- Neden?`hidden * hidden`◊ 额外维度在 $O_W$Ön projection back low维, artırma aynı `lambda`参数。

Öğrenim ve ölçümlerin gerçekleştirilmesi ve V2'nin ekstra parametrelerinin maliyetinin, her dikkat bloku yaklaşık olarak artması.`hidden * hidden`- Evet.

## 实际应用(Use It)

截至2026年4月,DIFF V2  henüz tüm üretim önerme servislerinde ortaya çıkmadı, ancak vLLM ve SGLang bir araya gelmekte.

- Microsoft 内部长上下文生产模型──
- Çoklu yönlü 256k üzerinde aşağıdaki açık model eğitim çalışmaları
- Bu nedenle, DIFF dikkat ve kaygan pencerelerin dikkatinin karışık yapısı olarak kullanılır.

2026 yıl adaptasyon koşulları:

- Yeni modelden, hedef etkin olarak aşağıdaki yazılar 64k'dan fazladır.
- 微调长上下文模型,且评估失败主要来自中间信息丢失――在 Q 投影上进行低排适配 (Low-Rank Adaptation, LoRA), DIFF 结构¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

Kullanım için uygun olmayan durumlar:

- Bu nedenle, bu eğitimlerin en önemli kısmı, bu eğitimlerin en önemli kısmıdır.
- Şimdiki yazılar 16k'ten aşağıda, sesleri göz ardı ediliyor.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-diff-attention-integrator.md`❖ Görevli model yapı¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`◊ Test yapım sorgu üzerinde fark fark dikkat raporunun ses sesinin standart yumuşak maksimum dikkat ◊ değişiklik ses genişliği, göstermek standart dikkat kullanılamaz bir geçit noktası haline gelen ◊

2. 7B sınıfı model için, hesaplama tabanı DIFF V1 基线 DIFF V2 için parametre fark değerini gösterin, hangi bileşenlerin parametreleri artırdığını ve hangilarının değişmediğini gösterin.

3. DIFF V1 论文(arXiv:2410.05258) Bölüm 3 ve DIFF V2 Hugging Face 博客第 2 节──用两句解释 V1'in bir başından bir RMSNorm neden gerekli olduğu, ayrıca V2 neden onu hareket ettirebilmesine neden olmaksızın eğitim yayılmasına neden olduğu.

4. 实现消融实验(Ablation): kullan `lambda = 0`(pür First Softmax) ile`lambda = 1`(full phase reduction) hesaplama farkı dikkatı.`lambda`- Evet.

5. Öğretim uygulamasını genişletmek için GQA + DIFF V2 seçeneği 8 KV 头 ve 32 Q 头;; gösterir kilit değer缓存大小与同样 (8, 32) 配置的基线 GQA 模型一致。

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 差分注意力（Differential Attention） | “两个 softmax 相减” | 将 Q、K 各拆成两半，计算两个 softmax 图，从第一个中减去经 $\lambda$ 缩放的第二个，再乘 V |
| 噪声底（Noise Floor） | “softmax 非零尾部” | softmax 为每个无关词元分配 $O(1/N)$ 权重，在长上下文中总和为 $O(1)$ |
| lambda | “相减缩放量” | 逐头可学习标量，参数化为 `exp(lq1.lk1) - exp(lq2.lk2) + lambda_init`，可为负 |
| DIFF V1 | “ICLR 2025 版本” | 原始差分 Transformer，为保持参数量而将头维度减半，需要自定义内核，解码较慢 |
| DIFF V2 | “2026 年 1 月修正版” | Q 头翻倍、KV 头不变，解码速度与基线相当，兼容 FlashAttention |
| 逐头 RMSNorm（Per-head RMSNorm） | “V1 稳定器” | V1 在相减后应用的额外归一化，V2 为防止训练后期不稳定而移除 |
| 信噪比（Signal-to-noise Ratio） | “多少注意力被浪费” | 真实信号位置权重与无关位置平均权重之比 |
| 中间信息丢失（Lost in the Middle） | “长上下文故障模式” | 长上下文中间文档的检索准确性下降的经验现象，DIFF 可缓解 |
| 算术强度（Arithmetic Intensity） | “每载入字节的 FLOPs” | V2 通过每次 KV 载入处理双倍查询，提高解码算术强度，对内存受限解码很重要 |

## 延伸阅读(Daha Fazla Okumak)

- [Ye 等：《差分 Transformer》（arXiv:2410.05258，ICLR 2025）](https://arxiv.org/abs/2410.05258): original paper, containing noise抵消理论和长上下文消融实验
- [Microsoft unilm：《差分 Transformer V2》（Hugging Face 博客，2026 年 1 月）](https://huggingface.co/blog/microsoft/diff-attn-v2): üretim  yeniden yazma,解码与基线相当,兼容 FlashAttention
- [《理解差分 Transformer 如何释放预训练自注意力》（arXiv:2505.16333）](https://arxiv.org/abs/2505.16333): analiz düşüşü neden geri dönebilir önceden eğitim dikkat yapısı teorik çalışması
- [《共享 DIFF Transformer》（arXiv:2501.17900）](https://arxiv.org/html/2501.17900): parametre ortaklık变体
- [Vaswani 等：《注意力就是你所需要的一切》（arXiv:1706.03762）](https://arxiv.org/abs/1706.03762)Transformer 基线:DIFF'e dayalı
- [Liu 等：《迷失在中间》（arXiv:2307.03172）](https://arxiv.org/abs/2307.03172)DIFF Dikkat Göre Göre
