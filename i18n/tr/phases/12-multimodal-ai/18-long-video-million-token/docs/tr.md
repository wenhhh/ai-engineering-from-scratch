# 百万词元上下文中的长视频理解(Million-Token Kontext'ta Uzun Video Anlayışı)

> 1 saat、24 FPS'in 4K videoları görüntü blokları arasında bölünmüş ve yerleştirildikten sonra yaklaşık 6.000.000 sözcüğü üretir. 2 saat播客 programı için kaydedilen metin yaklaşık 30.000 sözcüğü üretir. Tam bir Blu-ray uzun filmi, güçlü bir baskı kullansa bile, yüz binlerce sözcüğü de içerir. Google'ın Gemini 1.5 (Mart 2024) bu çağı 1000.000 sözcük üzerinde başlattı. Bir saatlik videolarda güvenilir bir şekilde büyük deniz ücreti tamamlayabilir.

**Type:** Build
**Languages:** Python（标准库，大海捞针模拟器 + 智能体式检索路由器）, TypeScript
**Prerequisites:** 阶段 12 · 17（视频时间词元）
**Time:** ~180 分钟

## 学习目标(Eğitim hedefleri)

- 計算不同率和池化配置 下长视频的视觉词元总数──
- 解释四条扩展路径:直接扩大上下文(Gemini 1.5)、环形注意力(LWM)、词元压缩(LongVILA / Video-XL)、智能体式检索(VideoAgent)。
- Doğruluk oranı ve gecikme oranı, orijinal karşılaştırma yapılır.
- 30 dakika video tasarımı,                                                                                                                                                                                                                                                            

## 问题(Problem)

采用Qwen2.5-VL 大小的图像块,在384 原生分辨率下,单约有729个词元──使用3x3 池化后,每为81个词元──30 分钟片段按1 FPS 采样 = 1800  = 145,800个词元──2025年开放 VLM 勉强可以处理──若为2 FPS,则有291,600个词元,只有最大的下文才能容纳──

2 saat film 1 FPS altında 583k 个词元── 2026 yılının açık modelinin genişliğinden çok daha fazla, Gemini 2.5 Pro veya daha güçlü bir toplam gerektirir──

Bu nedenle dört genişleme yolu ortaya çıktı.

## 概念(Konsep)

### 路径 1:直接扩大上下文(Path 1: Brute context (Gemini 1.5, Claude Opus))

Daha fazla donanımlı çözümle­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­

Gemini 1.5 Pro  yayınlama sırasında destek 1M 词元; Gemini 1.5 Ultra  ulaşmak 10M; 2026 yılının Gemini 2.5 Pro 能可靠处理数小时视频──论文(arXiv:2403.05530) yaklaşık 9.5M 词元 aralığında 99.7% 'ın büyük deniz ipleri çağrısı oranını kaydetti.

工程实现:带储备层次结构 (局部 + 全局 + 稀疏) 定制注意力实现,加上混合专家 (HK) 专家路由,以提高长上下文效率──完整细节未公开,也未开源──

### 路径 2:环形注意力(Path 2: Yüzük dikkat (LWM, LongVILA))

Çemberde dikkat, cihazların oluşturduğu çemberde yayılacak, her cihaz bir parça kaydetecek.

LWM ((Liu 等人,2024) bu şekilde 1M 词元上下文模型を訓練した. Her bir cihazın内存ı, saklanan bölük büyüklüğünde genişledi, bu nedenle, cihazın büyük ölçüde linear olarak genişleyebileceği şekilde genişledi.

LongVILA(arXiv:2408.10188) bu modayı VLM için kullanılacak.

### 路径 3:词元压缩(Path 3: Token sıkıştırma (Video-XL, LongVA))

Bille directe ampliar上下文更便宜: LLM'de 看到序列之前强压缩──

Video-XL(arXiv:2409.14485) kullanın: her N                                                                                                                                                                                                                                                      

LongVA 通過长上下文迁移技术将 LLM 上下文 200k 扩展至2M──先在长上下文文文文上训练,再通过共享表示迁移至长上下文视频──

词元压缩到特定时间的召回率换取可扩展性──模型大致知道发生了什么,但有时会遗漏精确──

### 路径 4:智能体式检索(Path 4: Ajantik geri alım (VideoAgent))

Tam videoyu LLM'ye göndermek yerine videoyu bir veri tabanı olarak bulur, LLM'yi kullanarak sorar.

VideoAgent ((arXiv:2403.10517):

1. LLM 阅读问题──
2. LLM Lütfen kontrol et araçlar aramak ilgili bölümler
3. 工具返回匹配片段的时间──
4. LLM  VLM 阅读这些片段──
5. LLM  organize answer, veya gönderilmesi sonrası sorgu

Bu nedenle, bu programın daha kolay ve daha kolay bir şekilde yapılması için daha fazla bilgi almak için daha fazla bilgi almak gerekir.

### Büyük denizde su çekimleri (Satır)

标准长上下文测试: videoda her zamanki konumunda benzersiz bir görüntü veya metin işaretini ekle, tekrar bir soru cevaplamak için hatırlama ihtiyacı olan bir işaret ortaya koyun.

標標:不同视频长度和标记位置 下 Recall@k。

Gemini 2.5 Pro, en uzun 90 dakikada %99'a ulaştı.

VideoAgent, 2+ saat video üzerinde orijinal aşağıdaki model ile eşleşebilir veya üstesinden gelebilir, çünkü araç yeterince iyi olursa, araştırma o köken bulabilir.

### 选择哪条路径(Kimin yolu seçilir)

对于要求前沿准确率的15 分片段:开放 72B + 原生上下文通常可行──选择 Qwen2.5-VL-72B──

对于30分到1小时内容:开放方案使用LongVILA或Video-XL;闭源方案使用Gemini 2.5 Pro──质量门很重要,前沿要求应选闭源──

2+ saat içerik için: VideoAgent veya benzer bir arama modeli kullanın.

### 2026 yıl üretim modeli (2026 üretim modeli)

实践中,生产长视频流水线混合方案:

1. Tüm video için  强池化 (%1) %100 词元全局表示)
2. 72B VLM'ye teslim et.
3. Kullanıcı ayrıntılı bir soru sorduğunda, bir anket için bir indeks oluşturarak akıllı beden biçiminde bir arama yapın.

Bu, genel anlamda kullanılacak doğrudan üst-üstün yazılım işleme ile yerel ayrıntıların araştırılması ile birleştirilmiştir.

```figure
mm-video-token-budget
```

## 动手使用(Yap)

`code/main.py`- ...

- 計算 率與池化配置下, 1 分~3 小時视频的词元预算──
- 模拟大海捞针测试:随时插入标记,提出问题,计算召回率──
- 包含智能体式检索路由模拟器,选择具体片段送入下游 VLM。

运行预算表,体会规模差距──

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-long-video-strategy-planner.md`❖ Video süresi ve sorgu karmaşıklığı verildiğinde, doğrudan genişleyen aşağıdaki metin ❖ sıkıştırma ve akıllı bedenli sorgu arasında seçim yapılır, ve beklenen gecikme ve kaliteyi hesaplar.

## 练习(Eğitimler)

1. 45 分钟讲座,1 FPS, her  81 词元。 toplam sözcüğ sayısı nedir? Hangi modelleri üst aşağıda yerleştirebiliriz?

2. 设计大海捞针测试: ilk birkaç dakikada işaretleme yerleştirmek sorguların kesin biçimi nedir?

3. 1 saat video üzerinde doğrudan kullanımı ile karşılaştırın Qwen2.5-VL-72B(80k 上下文) ve VideoAgent(Claude 3.5 + 检索) ・・・ kimin çağrı oranı daha yüksek? kimin gecikmesi daha düşük?

4. Çemberde dikkat çekilen her cihazın kaydını, sıradaki uzunluktan sonra cihaz sayısının genişlemesi ile birlikte, toplam dikkat hesaplama miktarı iki kez kalır.

5. 阅读 Gemini 1.5 第 5 节 大海捞针测试――论文 1M ve 10M 词元边界处的召回率有什么发现?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 直接扩大上下文（Brute context） | “只是更多词元” | 将 LLM 上下文扩展到数百万词元，一次处理所有内容 |
| 环形注意力（Ring attention） | “LWM 式并行” | 每台设备保存分块并轮转的分布式注意力模式 |
| 词元压缩（Token compression） | “摘要词元” | 在 LLM 前通过可学习压缩器减少每片段的词元 |
| 大海捞针（Needle-in-haystack） | “NIH 测试” | 在随机位置插入独特标记，测试时要求模型回忆 |
| 智能体式检索（Agentic retrieval） | “LLM 作为查询规划器” | LLM 请求检索工具查找相关片段，通过 VLM 阅读并组织答案 |
| VideoAgent | “视频检索模式” | 典型的智能体式检索设计：问题 -> 工具 -> 片段 -> 答案 |

## 延伸阅读(Daha Fazla Okumak)

- [Gemini 团队：Gemini 1.5（arXiv:2403.05530）](https://arxiv.org/abs/2403.05530)
- [Liu 等人：LWM / RingAttention（arXiv:2402.08268）](https://arxiv.org/abs/2402.08268)
- [Xue 等人：LongVILA（arXiv:2408.10188）](https://arxiv.org/abs/2408.10188)
- [Shu 等人：Video-XL（arXiv:2409.14485）](https://arxiv.org/abs/2409.14485)
- [Wang 等人：VideoAgent（arXiv:2403.10517）](https://arxiv.org/abs/2403.10517)
