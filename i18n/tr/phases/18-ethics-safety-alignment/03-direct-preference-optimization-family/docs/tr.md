# 直接偏好优化系列 (Direct Preference Optimization Ailesi)

> Rafailov  et al.) 2023'te,RLHF'nin en iyi çözümü, tercih edilen verileri kapalı biçimlere göstermekle sonuçlanabilir, bu nedenle açık ödüllendirme modelinden, doğrudan optimize stratejisi üzerinden atlanabilir. Bu görüş IPO, KTO, SimPO, ORPO, BPO ve diğer bir dizi yöntemden kaynaklanıyor. Her türlü yöntem DPO'nun bir başarısızlık modelini düzeltmektedir.

**Type:** Learn
**Languages:** Python (stdlib, six-variant preference-loss comparator), TypeScript
**Prerequisites:** 阶段 18 · 01（InstructGPT）、阶段 18 · 02（奖励投机（Reward hacking））、阶段 10 · 08（直接偏好优化基础（DPO basics））
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- KL 约束的 RLHF 最优解推导 DPO'nun kapalı biçimi──
- Açıklama: IPO, KTO, Simpo, ORPO ve BPO, DPO'nun hangi başarısızlık modelini değiştirdi.
- 区分隐式奖励差距(Yöntemli ödül farkı) 与偏好强度偏好强度,并解释 IPO'nun恒等映射
- 解释 Rafailov 等人(NeurIPS 2024) neden kanıtlıyor ki, açık bir ödüllendirme modeli olmasa bile, DAA 仍然过度优化──

## 问题(Problem)

第 1 课的 RLHF 目标:

```math
\max_{\pi} \; \mathbb{E}_{x, y \sim \pi} \big[ r(x, y) \big] - \beta \, \mathrm{KL}(\pi \,\|\, \pi_{\text{ref}})
```

具有已知的最优解:

```math
\pi^*(y \mid x) = \frac{1}{Z(x)} \, \pi_{\text{ref}}(y \mid x) \exp\!\left(\frac{r(x, y)}{\beta}\right)
```

Bu nedenle, ödüller en iyi strateji ve referans strateji tarafından gizlice tanımlanabilir:

```math
r(x, y) = \beta \log \frac{\pi^*(y \mid x)}{\pi_{\text{ref}}(y \mid x)} + \beta \log Z(x)
```

Onu Bradley-Terry'e aktarmak 偏像然后,配分函数 (Partition işlevi)`Z(x)`Yok olacak çünkü sadece buna bağlı.`x`                                                                                                                                                                                                                                                              

Sorun şu ki, bu önerilen varsayımların en iyi çözümü, tercih edilen veriler dağılım içindedir ve referans stratejisi gerçek bir modeldir. Bu varsayımlar tamamen geçerli değildir.

## 概念(Konsep)

### 直接偏好优化(DPO,Rafailov vb,2023)

```math
L_{\text{DPO}} = -\log \sigma\!\left(
  \beta \log \frac{\pi(y_w \mid x)}{\pi_{\text{ref}}(y_w \mid x)}
  - \beta \log \frac{\pi(y_l \mid x)}{\pi_{\text{ref}}(y_l \mid x)}
\right)
```

Sorun olabilir:

- Ödül farkı`beta * (log(pi/pi_ref)_w - log(pi/pi_ref)_l)`没有上界──微小的偏好也可能产生任意大的差距──
- 損失, seçilen cevapların ve reddedilen cevapların oran oran oranlarının ters yönde değişmesine yol açar. 損失, seçilen cevapların mutlak oran oran oranlarının daha hızlı düşmesi sürecinde de baskı altına girebilir.
- Referans stratejisi altında iki cevap çok nadir bir şekilde karşılaştırılır) herhangi bir gizli ödül elde edilir.

### 恒等偏好优化(IPO,Azar等,2024)

恒等 tercih optimization (Identity Preference Optimization) 恒等映射的偏好概率的替代对数sigmoid──损失变为针对有界目标的平方误差:

```math
L_{\text{IPO}} = \left( \log \frac{\pi(y_w \mid x)}{\pi_{\text{ref}}(y_w \mid x)} - \log \frac{\pi(y_l \mid x)}{\pi_{\text{ref}}(y_l \mid x)} - \frac{1}{2\beta} \right)^2
```

间隔受 `1/(2 beta)`制限── tercih gücünün ve gizli ödül farkının oranı, sonsuz bir büyüme olmayacaktır──

### 卡尼曼特沃斯基优化(KTO,Ethayarajh 等,2024)

Kahneman-Tversky Optimization) tamamen yapılara bırakılmıştır.

```math
v(x, y) = \sigma\!\left(\beta \log \frac{\pi(y \mid x)}{\pi_{\text{ref}}(y \mid x)} - z_{\text{ref}}\right)
```

Karar ve zarar farklı ağırlıklardan, Karar ve zararlardan nefret etmektedir.

### 简单偏好优化(SimPO,Meng 等,2024)

简单偏好优化(Simple Preference Optimization) eğitim sinyalini üretim süreci ile uyumlu hale getirir.

```math
L_{\text{SimPO}} = -\log \sigma\!\left(
  \frac{\beta}{|y_w|} \log \pi(y_w \mid x)
  - \frac{\beta}{|y_l|} \log \pi(y_l \mid x)
  - \gamma
\right)
```

İçinde `gamma`保持稳定──长度归结消除了利用 DPO 长度偏差失效模式的动机; 根据构建方式,更长的 `y_w`Daha büyük bir sayı olasılığı farkı getirecektir.

### 优势比偏好优化(ORPO,Hong 等,2024)

优势比偏好优化 (Odds-Ratio Preference Optimization) ⇒ SFT 负对数似然 (Negative log-likelihood) ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒  ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒  ⇒ ⇒    ⇒ ⇒ ⇒  ⇒ ⇒     ⇒                                                                     

```math
\begin{aligned}
L_{\text{ORPO}} &= L_{\text{NLL}}(y_w) + \lambda L_{\text{OR}} \\
L_{\text{OR}} &= -\log \sigma\!\left(\log \frac{\text{odds}(y_w)}{\text{odds}(y_l)}\right)
\end{aligned}
```

SFT'lerin düzenlenmesi için bir strateji kullanılmaz.

### 行为保持优化(BPO,ICLR 2026 投稿,OpenReview id=b97EwMUWu7)

Bu yöntem, seçilmişlerin geri dönüş sorusuna yanıt verdiğini belirtir:`y_w > y_l`Ama ...`y_w`Bu nedenle, Llama-3.1-8B-Instruct'un matematik düşünce görevi üzerinde, DPO'ya göre, doğruluk oranı %10.1 oranında artmıştır.

### 普遍结论:DAA 仍会过度优化(Ünlüsal sonuç: DAA'lar hala aşırı optimize edilir)

Rafailov ve diğerlerinin  doğrudan 齐算法 içindeki ödül modeli aşırı optimize edilmiş kısaltma teorisi(Skaling Laws for Reward Model Overoptimization in Direct Alignment Algorithms,NeurIPS 2024) çok sayıda veri kümesi ve farklı KL  bütçesi altında, DPO、IPO、SLiC  eğitim stratejisi kullanılarak  金標準 ödüller KL  değişen eğilimi ile birlikte, Gao ve diğerlerinin eğilimi gibi, peak değerine ulaşmadan önce yeniden çöküş şekli oluşturur.

DAA'nın eski Hard-Hart fenomeninden kaçınması mümkün değil. Bunlar sadece sorunların ortaya çıkışını bir ödüllendirme modeli aşırı optimize edilmesinden  referans stratejisi oranına dönüştürür.  Daha iyi veri, entegrasyon ve öncesinde durdurulması.

### 如何选择(Onlar arasında seçim yapmak,2026)

- Eğer çok fazla tercih verisi varsa, korunan beta DPO kullanın; uzunluk farkı belirginse, SimPO kullanın.
- Eğer ikili karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı
- Eğer temel modelden tek aşama su akımı hattı kullanmaya başlamak istiyorsanız, ORPO kullanın.
- Eğer DPO güncüleri içinde seçilmiş cevapların karşı sayı olasılığı geri dönüşü ortaya çıkarsa, BPO kullanın.
- Eğer tercih güçlüği farkı büyükse ve DPO 和'ya doğru ilerliyorsa, IPO kullanın.

Her laboratuvar, her beş yöntemle bir dizi test yapacaktır, her görev için en iyi yöntem seçerek tekrar performans gösterir.

```figure
dpo-margin
```

## 实际应用(Use It)

`code/main.py`Bir oyuncak tercih verisi üzerinde altı kayıp karşılaştırın: DPO, IPO, KTO, Simpo, ORPO ve BPO, bunların gerçek kayıpların yoğunluğu eşleşme ve değişimlerle birlikte. Her kayıp, küçük bir softmax stratejisi kullanır.

## 交付成果(Gemiş Yap)

本课生成 `outputs/skill-preference-loss-selector.md` Verilen veri kümesi istatistikleri,                                                                                                                                                                                                                                                         

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`Rapor DPO ve BPO, son seçilmişlerin sayısal olasılık düşüşüne cevap vermesi gerekir.

2. Devamlı bir şekilde tüm ortaklıkların aynı güçlüğe sahip olmasını sağlayan tercih verilerini değiştirmek.

3. 让被拒绝回答的平均长度达到被选中回答的2倍――, diğer ayarları değiştirmediği durumlarda, DPO'nun uzunluğu kullanımı ve SimPO'nun bu sorunun düzeltilmesi için sayısal değer kullanın.

4. Raphailov 等人(NeurIPS 2024) DAA 会过度优化──复现一个单点版本:

5. BPO'nun başvurusunun özetini okuyun.`code/main.py`Çevreye çekim çekimleri

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 直接偏好优化（DPO） | “没有奖励模型的 RLHF” | 从 RLHF 闭式最优解推导的损失，只涉及策略参数 |
| 隐式奖励（Implicit reward） | “对数比” | `beta * log(pi(y\|x) / pi_ref(y\|x))`，即 DPO 隐含的奖励 |
| 恒等偏好优化（IPO） | “有界 DPO” | 用恒等映射替代对数 sigmoid；隐式奖励差距以 `1/(2 beta)` 为上限 |
| 卡尼曼–特沃斯基优化（KTO） | “非配对 DPO” | 在单个标签上使用带损失厌恶的前景理论效用 |
| 简单偏好优化（SimPO） | “无参考策略的 DPO” | 长度归一化对数似然加间隔，不使用参考策略 |
| 优势比偏好优化（ORPO） | “单阶段 DPO” | 负对数似然加优势比偏好项，从基础模型开始一次完成训练 |
| 行为保持优化（BPO） | “保持被选中回答的 DPO” | 在 DPO 上增加惩罚项，惩罚被选中回答绝对对数概率的下降 |
| 被选中回答退化（Degraded Chosen） | “被选中的也下降了” | 只要被拒绝回答下降得更快，DPO 就会降低被选中回答的对数概率 |
| 直接对齐算法（DAA） | “直接对齐算法” | 任何跳过显式奖励模型的偏好损失方法 |

## 延伸阅读(Daha Fazla Okumak)

- [Rafailov 等：直接偏好优化（Direct Preference Optimization，NeurIPS 2023，arXiv:2305.18290）](https://arxiv.org/abs/2305.18290)
- [Azar 等：理解从人类偏好中学习的通用理论范式（A General Theoretical Paradigm to Understand Learning from Human Preferences，AISTATS 2024，arXiv:2310.12036）](https://arxiv.org/abs/2310.12036)İİP.
- [Ethayarajh 等：KTO，将模型对齐视为前景理论优化（KTO: Model Alignment as Prospect Theoretic Optimization，arXiv:2402.01306）](https://arxiv.org/abs/2402.01306)
- [Meng、Xia、Chen：简单偏好优化（SimPO，NeurIPS 2024，arXiv:2405.14734）](https://arxiv.org/abs/2405.14734)
- [Hong、Lee、Thorne：优势比偏好优化（ORPO，EMNLP 2024，arXiv:2403.07691）](https://arxiv.org/abs/2403.07691)
- [BPO：行为保持优化（Behavior Preservation Optimization，ICLR 2026，OpenReview b97EwMUWu7）](https://openreview.net/forum?id=b97EwMUWu7)
- [Rafailov 等：直接对齐算法中奖励模型过度优化的缩放定律（Scaling Laws for RM Overoptimization in DAAs，NeurIPS 2024，arXiv:2406.02900）](https://arxiv.org/abs/2406.02900)
