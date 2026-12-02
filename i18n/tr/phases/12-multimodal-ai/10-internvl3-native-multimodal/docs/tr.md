# InternVL3:原生多模态预训练(InternVL3: Yerli Çok Modal Pretraining)

> InternVL3 'den önce, her açık VLM aynı üç adımlı programı izledi: birkaç milyar metin kelime üzerinde eğitilmiş bir metin LLM almak, bir görsel kodlayıcıya bağlanmak, yeniden inceleme bağlantı bölümünü yeniden düzenlemek. Bu uygulama işe yarıyor, ancak bir bütün borç yüklenecektir.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，训练语料混合器）
**Prerequisites:** 阶段 12 · 05、阶段 12 · 07（方案）
**Time:** ~120 分钟

## 学习目标(Eğitim hedefleri)

- 解释事后 VLM 训练为何积累对齐债,引用三种可测症状:灾难性遗忘、回答漂移、视觉文本不一致──
- 描述 InternVL3 原生预训语料混合,以及文本: 交错: 描述比例的重要性──
- Qwen2-VL'nin M-RoPE ile karşılaştırın.
- Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çıktı: Çı: Çıktı: Çı: Çıktı: Çı: Çı: Çıktı: Çı: Çı: Çı: Çıktı: Çı: Çı: Çı: Çı: Çı: Çı: Çı: Çı: Çı: Çı: Çı: Çı: Çı: Çı: Çı: Çı: Çı: Çı: Çı: Çı: Çı: Çı: Çı: Çı: Çı: Çı: Çı: Çı: Çı: Çı: Çı: Çı: Çı: Çı: Çı: Çı: Çı: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık: Çık

## 问题(Problem)

VLM eğitimi, bir ön eğitimli LLM (Llama, Vicuna, Qwen, Mistral) olarak kabul edilir.

1. 结 LLM + 结视觉编码器 + 可训练投影机, 结视觉编码器 + 可训练投影机, 结视觉编码器 + 可训练投影机, 结视觉编码器 + 结视觉编码器 + 可训练投影机, 结视觉编辑器 + 结视觉编辑器 + 结视觉编辑器 + 结视觉编辑器 + 结视觉编辑器 + 结视觉编辑器 + 结视觉编辑器 + 结视觉编辑器
2. 解 LLM,在指令数据(LLaVA-Instruct、ShareGPT4V) 上訓練──
3. Seçim görevi belirtilmiş.

Üç farklı borç belirti ortaya çıkacak:

- 灾难性遗忘 (Katastrofic forgetting) 事后 VLM 遗忘纯文体技能──GSM8K 分数下降 5-10 个百分点,Hellaswag 分数下降,纯文本智能体退化──
- 回答漂移(Response drift) ―― Aynı görsel sorunun kelime biçiminde biraz değişiklik, farklı cevaplar elde edilir── görsel kodlayıcı ile LLM'nin bağlantısı LLM'nin kendi kelimeleri arasındaki bağlanmaya zayıflar──
- 视觉文本不一致 (Visual-text inconsistency) VLM 能正确描述图像,随后回答问题却与自己的描述矛盾──视觉词元不像文本那样参与 LLM 内部一致性检查──

Bu belirtiler yeterince kaydedilmiştir. MM1.5 Bölüm 4 ölçülmüştür.

## 概念(Konsep)

### 原生多模态预训练(Doğal multimodal öncesi eğitim)

InternVL3 Zero'dan eğitim, dil malzemesi ilk adımdan orijinal çok modoldur.

- % 40 純文本資料(FineWeb、Proof-Pile-2 etg.)
- %35 交错图文数据(OBELICS、MMC4 风格)
- % 20 配对图像描述数据
- % 5 视频文本数据

视觉词元、文本词元和跨模态交互, ilk aşama aşamasından itibaren aynı kayıpta bulunmaktadır.

Basis modeli tek aşamalı eğitim kullanır, sonra da talimatları düzenler, ancak basis modeli artık görsel kelimeyi birincil giriş olarak görüyor ve anlayabiliyor.

### V2PE:可变视觉位置编码(V2PE (değişken görsel pozisyon kodlaması))

Qwen2-VL'nin M-RoPE kullanımı sabit aksel dağılımı。InternVL3  giriş V2PE: konum kodlaması biçim tipi(文本、图像、视频) değişim,并具有可学习缩放──实践中:

- 文本词元使用一维位置 (文本索引)
- 图像块使用二维位置(行、列) 』
- 视频使用三维位置(时间、行、列)

Üç kişi aynı RoPE frekans temel sayısını paylaşır, ancak her bölgeye gizli boyut dağılımı, sabit bir bölünme değil, öğrenilme görevi olarak yapılır.

V2PE'nin giderek daha fazla kaydedilen video sayısı var.

### 视觉分辨率路由器(Visual Resolution Router,ViR)

Bu bir uygulama optimizasyonu. Tüm görüntülerin tam çözünürlük kodlaması gerekmiyor. Bir tane sadece bir nesne, küçük bir bölüm.

路由分三档:低分辨率(256 词元) 中等(576) 、高分辨率(2048+) ・・・ üretim trafiğinin %60'ının sorgu kullanımı düşük veya orta sınıfta yeterli olmuştur。 net etki aynı kaliteli altında, 吞吐量 2-3 倍に ulaşmaktadır。

### 视觉语言解部署(Kısıtlı Görüş-Dil konuşma,DvD)

服务大型VLM 时,视觉编码器每张图像运行一次,LLM 则为每输出词元自归运行──两部分瓶不同:视觉是卷积与注意力的 GPU 内存带宽,LLM是KV缓存──DVD将它们分为不同的 GPU,以流式方式交接──

8B + 400M kodlayıcı modelinde, DVD'nin tek düğüm nüfuzu, aynı yerleşimlerin iki katına denk gelir.

### 单阶段与多阶段质量(Tek aşamalı vs. çok aşamalı kalitesi)

InternVL3                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          

ZZ borç hipotezi ölçülebilir: elde edilen birim için görsel temel yükseltme, InternVL3-8B  kaybı metin temel bölümü

### InternVL3.5 ile InternVL-U(InternVL3.5 ve InternVL-U)

InternVL3.5(2025 yıl 8 月) genişletmek için bu programı kullanmak.

InternVL-U(2026) 加入统一一生成:在同一骨干网络之上通过MMDiT 输出头生成图像──U代表理解 + 生成(理解 + nesil) ,追求输血式统一模型(第 12.13 课)──同一原生预训骨干网络支持理解头与生成头──

### Doğum öncesi eğitimden çıkar)

Önemli olan,

- 計算──零訓練 新 VLM 費用與訓練文本 LLM 類似,需要数百万GPU 小時──事後适配重复既有LLM 权重,省大部分成本──
- Öbür ülkelerde de, bu kadar çok sayıda eğitim alındı ki, bu süreçte, daha fazla eğitim alındı.
- 基础 LLM 复用──原生预训练 放弃后直接替换新 LLM 的选项──事后方式只需重新训练适配器,就能将 Llama-3.1 换成 Llama-4──

InternVL3'ün yargısı: Zengin borçların yeniden kullanımı kaybetmekten daha büyük fiyatları vardır.

```figure
l5-native-pretrain
```

## 实际应用(Use It)

`code/main.py`Bu, bir dil biçimlendiricisi ve bir dil biçimlendiricisi.

- 接收目标语料比例 ((文本%、交错%、描述%、视频%),计算每种模态的预期步骤数──
- Bir grup sorguya benzer bir grup sorguya benzer bir grup sorguya benzer bir grup sorguya benzer bir grup sorguya benzer bir grup sorguya benzer bir grup sorguya benzer bir grup sorguya benzer bir grup sorguya benzer bir grup sorguya benzer bir grup sorguya benzer bir grup sorguya benzer bir grup sorguya benzer bir grup sorguya benzer bir grup sorguya benzer bir grup sorguya benzer bir grup sorguya benzer bir grup sorguya benzer bir grup sorguya benzer bir grup sorguya benzer bir grup sorguya benzer bir grup sorguya benzer bir grup sorguya benzer bir grup sorguya benzer bir grup sorguya benzer bir grup sorguya benzer bir grup sorguya benzer bir grup sorguya benzer bir grup sorguya benzer bir grup sorguya benzer bir grup sorguya olarak bir grup olarak bir grup olarak bir grup olarak bir grup olarak bir grup olarak bir grup olarak bir grup olarak bir grup olarak bir grup olarak bir grup olarak bir grup olarak bir grup olarak bir grup olarak bir grup olarak bir grup olarak bir grup olarak bir grup olarak bir grup olarak bir grup olarak bir grup olarak bir grup olarak bir grup olarak bir grup olarak bir grup olarak bir grup olarak bir grup olarak bir grup olarak bir grup olarak bir grup olarak bir grup olarak bir grup olarak bir grup olarak rapor edildimekilmektedir.
- 编码器 ve LLM 浮点运算量 raporlarına göre DvD 吞吐量估算──
- Bu, bir önceki dönemlerde yapılan eğitimlerin, önceki dönemlerde yapılan çalışmaların, önceki dönemlerde yapılan çalışmaların ve önceki dönemlerde yapılan çalışmaların, önceki dönemlerde yapılan çalışmaların, önceki dönemlerde yapılan çalışmaların ve önceki dönemlerde yapılan çalışmaların, önceki dönemlerde yapılan çalışmaların, önceki dönemlerde yapılan çalışmaların ve önceki dönemlerde yapılan çalışmaların, önceki dönemlerde yapılan çalışmaların ve önceki dönemlerde yapılan çalışmaların, önceki dönemlerde yapılan çalışmaların ve önceki dönemlerin, önceki dönemlerde yapılan çalışmaların ve sonraki dönemlerin, önceki dönemlerde yapılan çalışmaların ve sonraki dönemlerin, önceki dönemlerin, önceki dönemlerin ve sonraki dönemlerin, önceki dönemlerin, önceki dönemlerin ve sonraki dönemlerin, önceki dönemlerin, önceki dönemlerin ve sonraki dönemlerin, önceki dönemlerin, önceki dönemlerin ve sonraki dönemlerin, önceki dönemlerin, önceki dönemlerin, önceki dönemlerin ve sonraki dönemlerin, önceki dönemlerin, önceki dönemlerin, önceki dönemlerin ve sonraki dönemlerin, önceki dönemlerin, önceki dönemlerin, önceki dönemlerin ve sonraki dönemlerin, önceki dönemlerin, önceki dönemlerin, önceki dönemlerin, önceki dönemlerin, de dahilinde olan durumlarının, önceki dönemlerin, önceki dönemlerin, önceki dönemlerin ve sonraki dönemlerin, de dahilinde olan durumlarının, önceki dönemlerin, önceki dönemlerin, de dahilinde olan durumlarının, önceki dönemlerin, de dahilinde görüldür.

## 交付成果(Gemiş Yap)

本课交付 `outputs/skill-native-vs-posthoc-auditor.md` Önerilen VLM  eğitim planı, denetim yaparak, başlangıç veya sonrası yöntemleri seçmeli, borç risklerini belirlemeli, ve konuşma oranını önermelidir.

## 练习(Eğitimler)

1. 估算 InternVL3-8B (原生预训练) ile LLaVA-OneVision-7B (事后适配) 計算量差──GPU 小时比大约是多少?

2. InternVL3  rapor 40% 文本 / 35% 交错 / 20% 描述 / 5% 视频──若目标任务以视频为主,提出新比例,并论证为何基础模型仍需要大量文本和描述数据──

3. 阅读 MM1.5 第4节 关于遗忘的内容――说出后训练退化最大的具体基准,退化幅度是多少?

4. ViR, %60'lık akışın düşük çözünürlüklü kodlama yoluyla yönlendirilmesini planlıyor. Hangi sorular yanlış yönlendiriliyor, yani yüksek çözünürlükle düşük çözünürlükle yönlendirilmesi gerekiyor?

5. DVD'nin görüntüleme ve LLM'yi farklı GPU'lara ayırması ne kadar akım modunda DVD'nin toplama oranını arttırmak yerine azaltması gerekir?

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 原生多模态预训练（Native multimodal pretraining） | “一起从零训练” | 文本 + 图像 + 视频词元从第 1 步起参与损失，而非事后添加 |
| 对齐债务（Alignment debt） | “事后代价” | 向冻结 LLM 添加视觉导致的、可测量的文本技能与回答一致性退化 |
| V2PE | “可变视觉位置编码” | 按模态学习位置编码分配，是 InternVL3 对 M-RoPE 的后继方案 |
| ViR | “分辨率路由器” | 编码前逐查询选择最低所需分辨率的小分类器，节省推理词元 |
| DvD | “解耦部署” | 视觉编码器在一个 GPU，LLM 在另一个，通过流交接；大型 VLM 吞吐量翻倍 |
| InternVL-U | “统一理解 + 生成” | 2026 年后续模型，为原生预训练骨干网络增加图像生成头 |
| 交错语料（Interleaved corpus） | “OBELICS / MMC4” | 按自然阅读顺序包含文本和图像的文档，是原生预训练原料 |

## 延伸阅读(Daha Fazla Okumak)

- [Chen 等人：InternVL 1（arXiv:2312.14238）](https://arxiv.org/abs/2312.14238)
- [Zhu 等人：InternVL3（arXiv:2504.10479）](https://arxiv.org/abs/2504.10479)
- [InternVL3.5（arXiv:2508.18265）](https://arxiv.org/abs/2508.18265)
- [InternVL-U（arXiv:2603.09877）](https://arxiv.org/abs/2603.09877)
- [Zhang 等人：MM1.5（arXiv:2409.20566）](https://arxiv.org/abs/2409.20566)
