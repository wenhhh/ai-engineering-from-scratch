# 扩展定律(Skaling Kanunları)

> Kaplan 2020 yıl makalesi: Model越大,损失越低──Hoffmann 2022 yıl makalesi: jullie train insufficient──计算资源分为参数与词元两部分,如何分配不显──

**Type:** Learn
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 7 · 07（GPT）
**Time:** ~45 分钟

## 问题(Problem)

 C FLOPs sahibi olmak  eğitim bütçesi ve en iyi model elde etmek istediğinde, iki düzenleme parametri vardır:

1. **多少参数（N）？**Model daha büyük, kapasitesi daha yüksek.
2. **多少训练词元（D）？**Veriler daha fazla, kapasite daha fazla kullanılıyor.

FLOPs 近似按 `6 × N × D`扩展── N、降低 D,也可以提高 D、降低 N── hangi tür daha iyi?

2022 yıl öncesinde, cevap şuydu: N────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────

Hoffmann 等(2022) eğitim Chinchilla 小型模型家族当发现不同结论:最优比例更接近**每参数 20 个词元**△GPT-3'ün eğitim miktarı yaklaşık 10 倍 olmaması için △Chinchilla(70B 参数、1.4T 词元)

2026 yılında Chinchilla 定律 dünyasına ait, ancak önemli bir dönüşüm var. Llama 3 8B 15 milyar sözcüğü, her parametre 1.875 sözcüğü eğitmiştir. Chinchilla'nın en iyi oranının 94 katına ulaşmıştır. Büyük çaplı kullanım modelleri için, düşünce maliyeti eğitim maliyetinden daha önemlidir. Bu nedenle, Chinchilla'nın aşırı eğitiminden öte, daha küçük bir yerleşim için kullanımı yerine, 2026 yılının standart uygulamasıdır.

## 概念(Konsep)

![Chinchilla 曲线：不同 N/D 比例下损失与计算量的关系](../assets/scaling-laws.svg)

### Hoffmann 定律 (Hofmann yasası)

Chinchilla 论文给出的损失规律为:

```math
L(N, D) = \frac{A}{N^\alpha} + \frac{B}{D^\beta} + E
```

- $N$= 参数量(不含嵌入)
- $D$= 訓練词元数──
- $\alpha \approx 0.34$- Evet.$\beta \approx 0.28$(大致对称)
- $E \approx 1.69$, Hükümsüzlük sınırları
- $A \approx 406$- Evet.$B \approx 411$- Evet.

扩展时,两项相互权衡──固定计算量($C = 6ND$),对 $N$求导并求解──采用上述 $\alpha$ile$\beta$时, arananlar arasında bir fark var.$N$0.45'i al.$D$Bu nedenle, en iyi oranlar bütçeyi yavaş yavaş değiştirecektir.`code/main.py`通过网格搜索求解──论文中直接测量最优点位置的前两种拟合方法的两个指数都定在0.5左右,由此得到固定比例的经验法──将$D = 20N$- Evet .$C = 6ND$,经验法则写作:

```math
\begin{aligned}
N_{\text{opt}} &\approx 0.22 \times (C/6)^{0.5} \\
D_{\text{opt}} &\approx 4.5 \times (C/6)^{0.5} \\
D_{\text{opt}} / N_{\text{opt}} &\approx 20
\end{aligned}
```

計算最优: 每参数 20 个词元。

### Neden hala fazla eğitim yapıyordun?

Chinchilla, FLOP'un eğitim kaybının en düşük olduğunu gösterir. Ama eğitim maliyeti sadece bir kez ödenir.

Aylık hizmet için 1 milyar sözcüklük bir konuşma makinesi, öneriler yönlendirme toplam maliyeti.

- - İsteğe girmek için GPU'ya girerim.
- 延迟仅为Chinchilla 最优 70B 模型的一小部分──
- Çoğu göreve yeterli yaklaştı.

DeepMind 2024 yılının makalesi  aşırı eğitim yeni en iyi (Üst eğitim yeni en iyi) Bu konuda formelleştirilmiştir ︎;                                                                                                                                                                                                                                             

### 涌现与平滑性 (Gelişkinlik ve sorunsuzluk)

Bir ifade: hesaplama, çok adımlı düşünme, düşünce zincirini takip etme ve diğer yetenekler bir ölçüde birden ortaya çıkacaktır.

Schaeffer 等(2023) bu ölçüm hipotezi olduğunu düşünüyor: 涌现指标使用不连续评分,如精确匹配、达到值的准确率,掩盖了底层逻辑值的平滑改善──连续指标(交叉) 显示平滑曲线──

2026 yılındaki ortak fikir: Sürekli Kayıplar'ın Tahmini Güvenilirlik, Temel Atlamalar'ın Sınavcılık İstihbaratı ve Sınavcılık Önerisi'nde Değerlendirilmesi, Sürekli İndeksi Planlama Bütçesi'nde Değerlendirilmesi,

### 2026 yılının tüm görünümü (2026 resmini)

扩展定律 hâlâ geçerli, ancak:

| 因素 | 如何变化 |
|--------|-------------|
| 数据质量 | 筛选“好”词元（Phi 式）带来 >2× 有效计算量的曲线位移 |
| MoE | 总参数与激活 FLOPs 解耦，按激活 FLOPs 研究扩展定律 |
| 后训练 | 某些能力（指令遵循、代码）受 SFT+RLHF 影响大于预训练 |
| 多模态 | 图像与文本词元共同扩展，各模态有独立曲线 |
| 合成数据 | 模型生成训练数据，有效计算量可产生复合收益 |

Muon 优化器(Kimi Moonlight,2024) 展示2x 有效计算量收益──部分 2026年训练默认使用 Muon──它改变扩展定律的绝对常数,而不是形──

```figure
scaling-laws
```

## 动手实现(Build It)

参见 `code/main.py`❖ Çincilla  kaybı denklemini gerçekleştirdik, ve çok sayıda hesaplama bütçesi için hesaplama en iyi çözümünü buldu.$(N, D)$- Evet.

### 第 1 步: Çincilla 损失(Adım 1: Çincilla kaybı)

```python
def chinchilla_loss(N, D, A=406.4, B=410.7, alpha=0.34, beta=0.28, E=1.69):
    return A / N ** alpha + B / D ** beta + E
```

Düzgün$C = 6ND$Aşağı, çizim$L$Hakkında$(N, D)$Üst düzeylerin en düşük değerini bulmaya çalışıyorlar.

### 第 2 步:计算最优前沿 (Hatım 2: hesaplama-optimal sınır)

- Evet .`1e17`- Ne ?`1e25`FLOPs  bütçe, seek seek满足 $6ND = C$ ve en az kaybı $(N, D)$,验证比例 $D/N \approx 20$- Evet.

### 第3 步: 过度训练成本 (Üver training cost)

計算訓練小 10 倍模型時付出额外損失,即 N ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ 

### 第 4 步:与真实模型比较(Adım 4: Gerçek modellerle karşılaştır)

GPT-3 ∞ Chinchilla ∞ Llama 3 8B ∞ DeepSeek-V3 ∞ Activating Parameter) ∞`(N, D)`Önemli Kayıpları Rapor Kayıplarıyla karşılaştırın.

## 实际应用(Use It)

Kendini eğitmek için çok zor olabilirsin ama genişleme kuralları sana söyleyebilir:

1. **微调数据是否足够。**Eğer görev verileri temel model için 20 kelime değerinden düşükse, tahmin edilen kayıplar bir sınır altında olacaktır.
2. **是否选更大基础模型。**Eğer bütçe tamamı önermeye kullanılırsa, öncelik daha küçük, daha uzun bir model eğitimi vardır.
3. **收益何时递减。** Çinçilla'nın en iyi 1000'den sonra, sayısal kayıp değişimi gürültü haline gelir.

**2026 年研究方向：**

- **数据受限区间（Data-constrained regime）。**网络高质量词元有限,过后的英语约510亿――前沿预训正在接近这一上限――合成数据多语言多模态与通过RLHF 扩张的微调是下一批调调手段――
- **计算倍增技巧（Compute-multiplier tricks）。**Muon, MoE, daha iyi veriler  seçtiler  değiştirmek mutlak normal, değil 
- **强化学习扩展定律（Scaling laws for RL）。**尚未解决── erken kanıtlar güçlü kimyasal eğitim örneğini göstermektedir, ancak gösterge ve önceden eğitim çok farklıdır──

## 交付成果(Gemiş Yap)

参见 `outputs/skill-training-budget-estimator.md` Bu beceri, hesaplama bütçesine göre, yeni eğitimler için seçilir.`(N, D, hours, GPU)`- Evet.

## 练习(Eğitimler)

1. **简单。**运行  İşlem`code/main.py`,打印预算 `1e20`- Evet.`1e22`- Evet.`1e24`Aşağı Çincilla , en iyisi .$(N, D)$, gerçek modellerle karşılaştırılmak
2. **中等。**实现 Hoffmann's loss 计算量曲线──为计算最优前沿绘画损失与 `log10(C)`关系──找出何时该定律预测再降低 0.1 交叉需要 $>10^{28}$FLOPs.
3. **困难。**Aynı veri kitlesinde 5 mikro model eğitmek (100K'den 10M'ye kadar) kendi genişleme kurallarına uygun bir şekilde tahmin etmek.$\alpha$和 $E$ İndeksiniz açıklama değerine ne kadar uygundur?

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

## 延伸阅读(Daha Fazla Okumak)

- [Kaplan 等（2020）：神经语言模型扩展定律（Scaling Laws for Neural Language Models）](https://arxiv.org/abs/2001.08361)İlk bölüm:
- [Hoffmann 等（2022）：训练计算最优的大语言模型（Training Compute-Optimal Large Language Models）](https://arxiv.org/abs/2203.15556)Çinçilla.
- [Schaeffer 等（2023）：大语言模型的涌现能力是海市蜃楼吗？（Are Emergent Abilities of Large Language Models a Mirage?）](https://arxiv.org/abs/2304.15004):将涌现视为测量假象──
- [Sardana、Frankle（2024）：超越 Chinchilla 最优：在语言模型扩展定律中计入推理（Beyond Chinchilla-Optimal: Accounting for Inference in Language Model Scaling Laws）](https://arxiv.org/abs/2401.00448)Llama'nın aşırı eğitiminin yükü neye uygun?
- [Jordan 等（2024）：Muon：神经网络隐藏层优化器（Muon: An optimizer for hidden layers in neural networks）](https://kellerjordan.github.io/posts/muon/)2× 計算倍增器──
