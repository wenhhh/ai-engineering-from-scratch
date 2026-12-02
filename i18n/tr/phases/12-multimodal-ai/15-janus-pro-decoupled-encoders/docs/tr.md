# Janus-Pro:统一多模态模型的解编码器 (Yüksel Çok Modal Modeller için Çıkarılmış Kodlayıcılar)

> 统一多模态模型存在不可避免的矛盾──理解需要语义特征,即 SigLIP veya DINOv2 输出、富含概念级信息的向量──生成需要便于重建编码,即能组合 再原出清晰像素的向量化(VQ) 词元──单个编码器无法兼顾这两个目标──Janus(DeepSeek,2024年10月) 和 Janus-Pro(DeepSeek,2025年1月) 解决办法是停止强:将两编码器解──任务之间共享变换器──Transformer) 主体,但理解课程走走 SigLIP 路径,生成了 VQ 搜索器 路径──数量规模为7BVA 时,us- 在 Gen E DALL-E-MMU                                                                                                                                                                

**Type:** Build
**Languages:** Python, TypeScript（标准库，双编码器路由 + 共享主体信号）
**Prerequisites:** 阶段 12 · 13（Transfusion），阶段 12 · 14（Show-o）
**Time:** ~120 分钟

## 学习目标(Eğitim hedefleri)

- 解释为什么共享单个编码器会牺牲理解或生成质量──
- 描述 Janus-Pro 的路由:理解任务的输入使用 SigLIP 特征,生成任务的输入和输出都使用 VQ 词元。
-  Track Janus-Pro'nun Janus'ta başarısız olduğu yerlerde başarılı olan veri karışımı genişlemesini sağladı.
- BİRÇİN: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çizüm: Çizüm: Çizüm: Çizüm: Çizüm: Çizüm: Çizüm: Çizüm: Çizüm: Çizüm: Çizüm: Çiz bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir bir

## 问题(Problem)

统一模型让理解与生成共享变换器主体──此前的尝试(Chameleon、Show-o、Transfusion)均在两方向使用同视觉分词器──这种分词器是一种折中:

- 针对重建(生成)优化:VQ-VAE 能捕获细粒度像素细节,但产生的词元在语义上连贯性较弱──
- 针对语义(理解) Optimization:SigLIP 嵌入会将猫的图像聚集到猫词元附近,但无法实现良好重建──

Show-o 和 Transfusion bunun için bir fiyat ödedi, bunlardan bir yönün kalitesi belirgin bir şekilde zarar gördü.

## 概念(Konsep)

### 解视觉编码(Kısıtlı görsel kodlama)

Janus-Pro'nun yapı iki kodlama makinesiyle ayrılır:

- Anlamak yolları──输入图像 → SigLIP-SO400m → 2 层多层感知机(MLP)→ 变换器主体──
- 生成路径──输入图像(如果以现有图像为条件)→ VQ 分词器 → 词元 ID → 变换器主体──
- 输出生成──变换器预测的图像词元 → VQ 解码器 → 像素──

变换器主体共享──主体上游和下游的所有部分都针对各自任务──

输入通过提示词格式区分:`<understand>`标签路由到 SigLIP;`<generate>`路由到VQ── ayrıca görevlerin gizli olduğu gibi 路由── belirlebilir.

### Neden işe yarıyor?

Bu özellikleri ifade etmenin kelime benzerliği için daha uygun hale getirmiştir.

生成损失收录 VQ 词元,分词器已将这些词元针对重建进行优化──由于 VQ 编码能够清晰地组合再原为像素,图像质优于Show-o──

Bu değişimlerin birbiriyle bağlantısı vardır. Bu değişimlerin birbiriyle bağlantısı vardır.

### 数据规模扩展:Janus vs Janus-Pro(Veriler ölçeklendirme  Janus vs Janus-Pro)

Janus(原版,arXiv 2410.13848) 了解, but size than small(1.3B 参数,数据有限) ・Janus-Pro(arXiv 2501.17811) 扩大规模:

- 参数 7B'ye kadar artmıştır.
- 阶段 1 对齐) 图文对对对 72M  增加到90M
- 阶段 2 (统一训练) nın verileri 26M'den 72M'ye yükseldi.
- 阶段 3 新增 200k 条 Görüntü Yükleme Görev örneği

Sonuç: Janus-Pro-7B MMMU'da LLaVA'ya = ((60.3 = 58), GenEval'de DALL-E'yi 3 ((0.80 = 0.67) = (→ 0.80) = (→ 0.67) = (→ 0.80) = (→ 0.67) = (→ 0.80) = (→ 0.67) = (→ 0.80) = (→ 0.67) = (→ 0.80) = (→ 0.80) = (→ 0.67) = (→ 0.80) = (→ 0.80) = (→ 0.80) = (→ 0.80) = (→ 0.80) = (→ 0.80) = (→ 0.80) = (→ 0.80) = (→ 0.80) = (→ 0.80) =) = (→ 0.80) = (→ 0.80) =) = (→ 0.80) = (→ 0.80) =) = (→ 0.80) = (→ 0.80) =========================================================================================================================================================================================================================================

### JanusFlow:整流流变体(JanusFlow  düzeltilmiş akış varianti)

JanusFlow(arXiv 2411.07975) VQ 生成路径を整流に替える.

### 共享主体的职责(Bütündüzü organın işi)

变换器主体处理统一序列, ancak iki tür giriş dağılımına karşıdır.

- 对于理解:接收 SigLIP 特征 + 文本词元 → 自回归地输出文本。
- 对于生成:接收文本词元 +(可选的图像 VQ 词元)→ 自归地输出图像 VQ 词元。

Önemli olan her bir parçada özel bir modem yoktur. Bu da içi sıkı görülen bir metin değişkenidir.

Bu, Janus-Pro'nun 的主体 预训练大语言模型 (LLM) 初始化――Janus-Pro 确实从DeepSeek-MoE-7B初始化―― bu seçim çok önemlidir:LLM 纯头训练的统一模型提供了难以达到的推理能力――

### InternVL-U ile karşılaştırıldığında

InternVL-U (第 12.10 课) 2026 yılının sonraki programıdır.

- Ürünler: (Dünyada)
- 解编码器路由(SigLIP 输入,VQ + 扩散头输出)
- 统一的理解 + 生成 + 编辑。

InternVL-U, Janus-Pro'nun yapısal seçeneğini daha büyük bir çerçeveye dahil etti.

### 局限(Sınırlamalar)

Çözüm: 编码器 artan yapı karmaşıklığıdır.

对于不需要理解的产品,Janus-Pro'nun kapasitesi ihtiyaçtan fazlasını gerektiriyor,应选择稳定扩散3 /流动模型――

Bu iki ürün için de Janus-Pro bugün açık bir referans olarak kullanılıyor.

```figure
l5-janus-decouple
```

## 动手使用(Yap)

`code/main.py`模拟 Janus-Pro 路由:

- 两个模拟编码器:类 SigLIP 编码器(生成 256 维语义向量) 和类 VQ 编码器(生成整数编码)
- Bir görev etiket seçme kodlayıcıın ipucu sözcüğü yolcu.
- Bir ortaklık yöntemi (a) var, kelimeler dizisi hangi kodlayıcıdan gelirse olsun, hepsini işleyebilir.
- Sınıf 1                                                                                                                                                                                                                                                             

印 3 図示の路由路径: 図像问答、文生图(T2I) 図像編集。

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-decoupled-encoder-picker.md`❖ Bir yaşam boyu birliği ve anlayışlılık ile bir arada ön kenar kalitesine yakın bir ürün elde etme arzusu belirlenir, Janus-Pro、JanusFlow ve InternVL-U arasında seçim yapar ve belirli veri boyut önerileri sunar.

## 练习(Eğitimler)

1. Janus-Pro-7B GenEval'de DALL-E 3'ü aşar. Neden bir 7B açık modeli üretim açısından ön kenar özel modelle eşleşebilir ama bunu anlama açısından yapamıyor?

2. 实现路由函数:给定提示词文本,将其分类为 `understand`Ya da`generate`                                                                                                                                                                                                                                                              

3. JanusFlow VQ yollarını tüm akımlara değiştirecek.

4. Janus-Pro'nun tasarımı için dördüncü görev önerildi.

5. Janus-Pro Bölüm 4.2'de veri ölçeğinin genişletilmesi hakkında yazılanlar.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 解耦编码（Decoupled encoding） | “两个视觉编码器” | 每个方向使用独立的分词器或编码器：理解侧面向语义，生成侧面向重建 |
| 共享主体（Shared body） | “一个变换器” | 单个变换器处理任一编码器的输出；没有模态专属权重 |
| 用于理解的 SigLIP（SigLIP for understanding） | “语义特征” | CLIP 系列视觉塔，提供丰富的概念特征，但重建能力较弱 |
| 用于生成的 VQ（VQ for generation） | “重建编码” | 能清晰解码还原为像素的向量量化词元 |
| JanusFlow | “整流流变体” | 用连续流匹配生成头取代 VQ 的 Janus-Pro |
| 路由标签（Routing tag） | “任务标签” | 选择输入编码器的提示词标记（`<understand>` / `<generate>`） |

## 延伸阅读(Daha Fazla Okumak)

- [Wu 等人：Janus（arXiv:2410.13848）](https://arxiv.org/abs/2410.13848)
- [Chen 等人：Janus-Pro（arXiv:2501.17811）](https://arxiv.org/abs/2501.17811)
- [Ma 等人：JanusFlow（arXiv:2411.07975）](https://arxiv.org/abs/2411.07975)
- [InternVL-U（arXiv:2603.09877）](https://arxiv.org/abs/2603.09877)
- [Dong 等人：DreamLLM（arXiv:2309.11499）](https://arxiv.org/abs/2309.11499)
