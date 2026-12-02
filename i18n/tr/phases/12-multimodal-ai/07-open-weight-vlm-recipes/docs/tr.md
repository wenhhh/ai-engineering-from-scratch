# 开放权重 VLM 方案:真正重要的因素(Açık Ağırlıklı VLM Reçepleri: Gerçekte Ne Önemli)

> 20242026 yıl açık hâkimiyet VLM  kitaptaki dolu tüketicileme tablosu. Apple'ın MM1'i görüntü kodlayıcıları, bağlantı cihazları ve veri karışımı'nın 13 çeşit kombinasyonunu test etti. Allen AI'nin Molmo'nun detaylı yapay açıklamasını GPT-4V'den daha iyi gösterdi. Cambrian-1'in 20+ yapay kodlayıcı türü karşılaştırmasını gerçekleştirdi. Idefics2 açıkladı beş boyutlu tasarım alanı; Prismatic VLM'ler kontrol altındaki 27 çeşit eğitim programını karşılaştırdı. Birçok sonuçta, az sayıda sonuç şu sonuca ulaştı: görüntü kodlayıcıları bağlantı cihaz yapısından daha önemli, veri karışımı daha önemlidir, ayrıntılı yapay tanımları daha iyi bir şekilde üretilmiş verileri oluşturdu.

**Type:** Learn + lab
**Languages:** Python, TypeScript（标准库，消融表解析器 + 方案选择器）
**Prerequisites:** 阶段 12 · 05（LLaVA 基线）
**Time:** ~180 分钟

## 学习目标(Eğitim hedefleri)

- VLM'yi açıklayın: 5 boyutlu tasarım alanı: görüntü kodlayıcı, bağlantı cihazı, LLM, veri karışımı, çözünürlük düzenleme.
- 阅读 MM1 / Idefics2 / Cambrian-1 消融表,预测哪个调节项影响给定基准──
- 計算予算と任務組合, yeni VLM 選択方案 için 编码器、接続器、データ、分辨率) 。
- 解释相同词元数下,为什么详细人工描述优于GPT-4V 蒸──

## 问题(Problem)

 İyi                                                                                                                                                                                                                                                             

2023 yıl bu dalga modeli(LLaVA-1.5、InstructBLIP、MiniGPT-4) kullanımı önizleme için açıklama + LLaVA-Instruct-150k──

2024 yılında bu dalga modeli (MM1、Idefics2、Molmo、Cambrian-1、Prismatic VLMs) son olarak giderek daha fazla giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek giderek artıyor.

## 概念(Konsep)

### 五维设计空间 (Beş eksel tasarım alanı)

Idefics2(Laurençon  et al., 2024) bu boyutları listedeyor:

1. 图像编码器(Image encoder) ――CLIP ViT-L/14、SigLIP SO400m/14、DINOv2 ViT-g/14、InternViT-6B── farklı编码器'ın görüntü blokları büyüklüğü、 çözünürlük ve ön eğitim hedefleri farklı¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬
2. 连接器(Connector) ――MLP(2-4 层)、Q-Former(32 查询 + 交叉注意力)、Perceiver 重采样器(64 查询)、C-Abstractor(卷积 + 双线性池化)。
3. 语言模型 (Language model) ⋅Llama-3 8B / 70B、Mistral 7B、Phi-3、Gemma-2、Qwen2.5。LLM ⋅Scale is the main parameters cost―
4. 訓練データ (Training data)  Description对(CC3M、LAION) 、交错数据 (Obeliks、MMC4)  指令数据 (LLaVA-Instruct、ShareGPT4V、PixMo、Cauldron) 
5. Çözüm oranı düzenli olarak değişir.

Her üretilen VLM, çeşitli boyutlarda seçimi yapmaktadır.

### 维度 1:编码器优于连接器(Axis 1: kodlayıcı > konektör)

MM1 第 3.2 节 gösterir: CLIP ViT-L/14 换为 SigLIP SO400m/14,MMMU 提升 3+ 个百分点;连接器 MLP 换为 Perceiver 重采样器,提升不到 1 个百分点──Idefics2 复现结果:SigLIP > CLIP;相同词元数下,Q-Former ≈ MLP ≈ Perceiver──

Cambrian-1'in Cambrian 视觉编码器对决(Cambrian Vision Encoders Match-Up) (Tong 等人,2024) 视觉中心基准(CV-Bench) üzerinde 20+ 个编码器运行了.

2026 yılında açık olan VLM'nin öntanımlı kodlayıcısı SigLIP 2 SO400m/14, bazen DINOv2 ViT-g/14 ile birlikte kullanılır.

### 维度 2:连接器设计差别不大(Axis 2: bağlantı tasarımı bir yıkama)

MM1、Idefics2、Prismatic 和 MM-Interleaved hepsi aynı sonuca varıyor: sabit görsel kelime sayısı, bağlantı aracının yapısı neredeyse sonuçları etkilemez.

Gerçekten önemli olan sözcük sayısıdır. Daha fazla görsel sözcük sayısı vardır.

Q-Former ile MLP'nin karşılaştırması maliyet sorunu, kalite sorunu değil: nasıl bir görüntü çözünürlüğü olursa olsun, Q-Former, sözcükleri 32-64'e sınırlayacaktır; MLP 输出全部图像块词元――高分辨率输入下, Q-Former 省 LLM 上下文;低分辨率下,差异可视为噪声――

### 维度 3:LLM 规模决定上限(Axis 3: LLM boyutu tavanı belirler)

Her VLM makalesinde, LLM'yi 7B'den 13B'ye kat kat artırmak, MMMU'yu 2-4% oranında yükseltmek üzere kararlı bir şekilde getirir.

Bu nedenle, Qwen2.5-VL-72B ve Claude Opus 4.7 MMMU-Pro ve ScreenSpot-Pro'da ortaya çıkmıştır.

### 维度 4:数据,详细人工描述优于蒸(Axis 4: data  ayrıntılı insan başlıkları destillasyonu yendi)

Molmo + PixMo(Deitke 等人,2024) ️ Herkes okumalı 2024 yılının sonuçları。 Allen AI ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ 

Molmo-72B, tüm 11 temel üzerinde Llama-3.2-90B-Vision'ı yendi. Farklılık, yapı değil, kaliteli bir şekilde anlatılmaktadır.

ShareGPT4V(Chen 等人,2023)和 Cauldron(Idefics2) aynı zamanda bu düşünceyi takip ediyor,混合人工与GPT-4V 描述──趋势明确:面向 2026年前沿,描述密度 > 描述数量 > 蒸便利性──

### 维度 5:分辨率及其调度(Axis 5: çözünürlük ve zamanlaması)

Idefics2 消融結果:384 -> 448 提升 1-2 个百分点;图像分拆通过AnyRes) 448 -> 980, OCR 基准上再提升 3-5 个百分点──固定分辨率训练在中等准确率处进入平台期;逐步提高分辨率(224 开始,以448 或原生分辨率结束)训练更快,最终表现更高──

Cambrian-1 çözünürlük ve kelime ağırlığını araştırmıştır: sabit hesaplama miktarı altında, daha düşük çözünürlüklü daha fazla kelime veya daha yüksek çözünürlüklü daha az kelime seçebilirsiniz. OCR'de yüksek çözünürlüklü kazanç; genel durum anlayışında, düşük çözünürlüklü daha fazla kelime kazanç sağlar.

2026 yılının üretim programı: aşama 1 = sabit 384 çözünürlük eğitimi; aşama 2 = OCR yoğun görevleri için en fazla 1280 ′ın dinamik çözünürlüğünü kullanmak için.

### Prismatik 受控比较 (Prismatik kontrol edilen karşılaştırma)

Prismatic VLMs ((Karamcheti 等人,2024) tüm boyutları kontrol etti. Aynı 13B LLM DATA and evaluation, instructions, changes only one dimension ∙ sonuç:

- Her görüntü kelimelerinin sayısı yaklaşık %60'lık bir farkı açıklıyor.
- 编码器选择解释 yaklaşık %20
- 连接器架构 açıklaması yaklaşık % 5
- 其他所有因素 (数据混合、调度器、学习率) açıklama %15'i oluşturur.

Bu sadece kaba bir ayrıntı, ama bu, edebiyatta 应先消融的最清答.

### 2026 yılın seçme programı (Bir seçmen 2026)

Kanıtlara göre , 2026 yılında yeni projeler için açık bir şekilde açılan VLM 方案:

- 编码器:带 NaFlex 的原生分辨率 SigLIP 2 SO400m/14;若需要分割/依据关联(Grounding), DINOv2 ViT-g/14 拼接以获取密集特征──
- 连接器:作用于图像块词元的两层 MLP──除非词元受限,否则跳过Q-Former──
- LLM:Qwen2.5 / Llama-3.1 / Gemma 2, according to objective延迟选择;重成本选 7B,重质量选 70B。
- 数据:PixMo + ShareGPT4V + Kağız, yeniden doldurma görevleri belirli talimatlı
- Çözüm: 动态(长边最小 256、最大 1280 像素)
- 调度:阶段 1对齐(仅投影器),阶段 2 全量微调,阶段 3 任务特定微调──

Her bir seçeneğin, bu dersin sonuna kadar uzanan bir süre içinde gerçekleştirilir.

```figure
l5-vlm-recipe-knobs
```

## 实际应用(Use It)

`code/main.py`Bu, MM1 ve Idefics2 消融表の精简版を編碼した.

- Bütçeyi belirle X ve görev Y, hangi program başarılı olacak?
-  7B Llama 上将 SigLIP 换成 CLIP,预期 MMMU 差异是多少?
- %80'lik bir güvenle cevap almak için önce hangi boyutta tüketilmelidir?

输出: 预期基准差方案排列列表, 前消融的建议, 前消融的建议, 前消融的建议, 前消融的建议, 前消融的建议, 前消融的建议, 前消融的建议, 前消融的建议, 前消融的建议, 前消融的建议, 前消融的建议, 前消融的建议, 前消融的建议, 前消融的建议, 前消融的建议, 前消融的建议, 前消融的建议, 前消融的建议, 前期基准差的方案, 前期基准差的方案, 前期基准差的方案, 前期基准差的方案, 前期基准差的方案, 前消融的建议, 前期基准差的方案, 前期期基准差的方案, 前期期期期期期差的方案, 前期期期期期期期差的方案, 前期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期期

## 交付成果(Gemiş Yap)

本课交付 `outputs/skill-vlm-recipe-picker.md` Görevi hedef görev kitlesi, hesaplama bütçesi ve gecikme hedefi, tam bir program üretir, kodlayıcı, bağlantı cihazı, LLM, veri karışımı, çözünürlük düzenlemesi) ve her seçeneğe göre bir çözümleme yapılır.

## 练习(Eğitimler)

1. 阅读MM1 第 3.2 节──固定2B LLM、预算为50M 图像时,哪个编码器胜出?换成13B LLM 后答案会反转吗?为什么?

2. Cambrian-1 发现,拼音 DINOv2 + SigLIP 在视觉中心基准上优于单独使用任一,但在MMMU上没有增加信号──预测哪些基准升升,哪些保持不变──

3. 目標是基于2B LLM'nin mobil UI 智能体──选择编码器、连接器、分辨率和数据混合──使用具体消融表论证的每项选择──

4. Molmo 提供 4B 和 72B 模型──4B 能与闭源 7B VLM 竞争,72B on 11/11 个基准上击败Llama-3.2-90B-Vision──Bu LLM ölçekli platform için hangi önemi var?

5. 设计一个消融表,在7B VLM上将数据混合质与编码器质的影响分离――最少需要几次训练――4维度设置――

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 消融（Ablation） | “调整一个旋钮” | 多次训练仅在设计空间的一个维度上不同，其他所有因素保持不变 |
| 连接器（Connector） | “桥接器” / “投影器” | 将视觉编码器输出映射到 LLM 词元空间的可训练模块（MLP、Q-Former、Perceiver） |
| 详细人工描述（Detailed human caption） | “密集描述” | 多句人工撰写的描述（通常 80-300 词元），比网页替代文字更丰富 |
| 蒸馏（Distillation） | “GPT-4V 描述” | 由更强专有 VLM 生成的训练数据；方便，但容易继承幻觉 |
| AnyRes / 动态分辨率（dynamic res） | “高分辨率路径” | 通过分块或 M-RoPE 输入大于编码器原生分辨率的图像 |
| 分辨率渐增（Resolution ramp） | “课程式训练” | 从低分辨率开始并逐渐提高的训练调度，加快对齐学习 |
| 视觉中心基准（Vision-centric bench） | “CV-Bench / BLINK” | 强调细粒度视觉感知，而非语言密集推理的评估 |
| PixMo | “Molmo 的数据” | Allen AI 的 712K 张密集描述图像数据集；将人工语音转录为密集描述 |

## 延伸阅读(Daha Fazla Okumak)

- [McKinzie 等人：MM1（arXiv:2403.09611）](https://arxiv.org/abs/2403.09611)
- [Laurençon 等人：Idefics2 /《构建 VLM 时的重要因素（What matters building VLMs）》（arXiv:2405.02246）](https://arxiv.org/abs/2405.02246)
- [Deitke 等人：Molmo 与 PixMo（arXiv:2409.17146）](https://arxiv.org/abs/2409.17146)
- [Tong 等人：Cambrian-1（arXiv:2406.16860）](https://arxiv.org/abs/2406.16860)
- [Karamcheti 等人：Prismatic VLMs（arXiv:2402.07865）](https://arxiv.org/abs/2402.07865)
