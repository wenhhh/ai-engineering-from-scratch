# Emu3:用于图像与视频生成的下一词元预测(Emu3: Next-Token Prediction for Image and Video Generation)

> BAAI'nın Emu3(Wang 等人,2024 yılının 9 月) ise kendi kendine dönüş tartışmasının 2024 yılı sonucu olarak gerçekleşmiştir. Tek bir Llama 式 単解码器変換器, 统一文 + VQ 图像词元 + 三维 VQ 视频词表上, 単一词元预测 (Bazı VQ 视频词表) ile sadece aşağıdaki kelimeleri kullanarak gerçekleşmiştir.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，3D视频分词器数学 + 自回归采样器框架）
**Prerequisites:** 阶段 12 · 11（Chameleon）
**Time:** ~120 分钟

## 学习目标(Eğitim hedefleri)

- 解释为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为为
- 描述三维视频分词器:时空 VQ码本是什么样子,为什么图像块跨越时间──
- Emu3 ile Stabil Diffusion XL'yi karşılaştırmak için,
- Konuşma: Emu3 模型的三个角色:Emu3-Gen(图像生成)、Emu3-Chat(感知)、Emu3-Stage2(视频生成)。

## 问题(Problem)

2024 yılına kadar, geleneksel görüş hala görüntü üretimin yayılmaya ihtiyacı olduğunu düşünmektedir.

Emu3 正面挑战论文──其主张是:更好的视觉分词器 + 足够规模 + 下一词元损失 = 超越扩散的图像生成,而且同样模型还能感知──

发表时,这个判断有争议――两年后,开放源码统一一生成家族 (Emu3、Show-o、Janus-Pro、Transfusion) araştırmanın standart yolu haline geldi; üretim ön kenar modelleri de bir çeşit değişimi kabul etti gibi görünüyor――

## 概念(Konsep)

### Emu3 分词器(Emu3 işaretleyicisi)

关键是视觉分词器──Emu3 训练定制 IBQ 类分词器(逆瓶量化器,Inverse Bottleneck Quantizer,属于SBER-MoVQGAN 家族),每个词元将分辨率缩小8x8──512×512 图像变成64x64 = 4096 词元,码本大小为 32768──

Bu, Kameleon'a kıyasla her 512x512 ı görüntü k=8192 ı zamanın 1024 ı ikiden daha büyüktür: ı sözcük sayısı 4 katına ulaşır, kodın büyüklüğü de 4 katına ulaşır. Ekstra kapasite daha yüksek yeniden inşaat kalitesi için değiştirilmiştir.

视频方面,三维 VQ 分词器将一个时空图像块(4  x 8 x 8 像素)编码为一个整数──4s、8 FPS 片段有 32 ;256x256、空间缩减 8 倍、时间缩减 4 倍时,词元数为 (256/8) * (256/8) * (32/4) = 32 * 32 * 8 = 8,192──

                                                                                                                                                                                                                                                              

### 单损失训练 (tek kayıplı eğitim)

Emu3 Using a goal: in跨文本词元、二维图像词元、三维视频词元的共享词表中预测下一词元── eğitim sırasında belirli bir ağırlık biçimini çarpıp dengeleme katkılarını, ancak kayıp işlevi aynı──

訓練混合 aşağıdaki veriler:
- Şekil oluşturma:`<text caption> <image> image_tokens </image>`
- 图像感知:`<image> image_tokens </image> <question> text_tokens`
- 视频生成:`<text caption> <video> video_tokens </video>`
- 视频感知: benzer¬¬¬¬¬¬¬
- 纯文本:标准下一词元预测(NTP)。

模型 from data distribution learning 何時输出图像词元、何時输出文本词元──在 `<image>`标签后预测图像词元, 已产生生成能力──

### 无分类器引导与温度 (Klasifikasyonsız yönlendirme ve sıcaklık)

推理时使用无分类器引导(CFG),自归图像生成会好很多──Emu3 采用它:生成两次,一次使用完整描述,一次使用空描述,再通过引导权重混合未归化分数(Logits,典型 3.0-7.0)──这是扩散使用的相同 CFG 技巧,被借用自归场景──

温度(temperatür) Çok önemli: Çok yüksek sahte bir görüntü oluşur, çok düşük bir görüntü oluşur.

### Üç rol, bir model)

Emu3  üç farklı API'yi sunar, ancak alt katı bir kitlemedir:

- Emu3-Gen: görüntü üretimi,输入文本,输出图像词元──
- Emu3-Chat:VQA 和描述,输入图像词元,输出文本──
- Emu3-Stage2: Video oluşturmak ve VQA,输入文本或视频,输出文本或视频──

没有任务特定输出头,只是提示词模板不同──使用相同检查点──

### 基准(Benchmarks)

根据 Emu3 论文(2024年 9 月):

- 图像生成:MJHQ-30K FID 超越SDXL(5.4对5.6),GenEval 总体(0.54对0.55,统计上持平),Deep-Eval 综合指标相当──
- 图像感知:在 VQAv2(75.1对 81.8) ve MMMU(31.6对 35.1) 上落后于 LLaVA-1.6,但在 SEED-Bench、OCRBench 和 ChartQA 上胜出──
- 视频生成:4 秒片段 FVD 上可与 Sora 时期公开测试的模型竞争──

Bu rakamlar öncü değil, farklı projelerde her birimizin bir kazancı vardır; ancak 下一词元预测就是全部需要的主张, her türlü biçimde haklı bir temel vardır.

### 计算成本(Bilgileme maliyeti)

Emu3 bir 8B 参数 modeli. Yapılan çalışmalarda, Llama-2-7B 预训练使用了约184k A100 GPU 小时,约合21 GPU年──稳散分散3等 扩散模型训练预算近,但需要独立文本编码器和更复杂流水线──

推理时,Emu3 每图慢于SDXL:4096 个图像词元、30 tok/s,生成一张 512x512 图像约需要2分钟,而SDXL为2-5秒──推测解码(Spekülatîf dekoding)

### 重要性(Ne için önemli)

Emu3'ün derin katkıları kavramda. Eğer aşağıdaki kelime tahmininin genişletilmesi genişletilmiş bir görüntü üretimine uygun bir görüntü üretimine ulaşabilirse, o zaman bir bütünleşmiş model yolu, yani bir kayıp, bir kemik ağı, herhangi bir biçim, bu mümkündür.

Show-o、Janus-Pro 和 InternVL-U 都在延续或挑战这一论点──直到2025年,中国实验室(BAAI、DeepSeek)

```figure
l5-emu3-next-token
```

## 实际应用(Use It)

`code/main.py`İki oyuncak bileşeni oluştur:

- İki boyut ve üç boyut VQ 分词器 量计算器:给定 ( çözünürlük, yama, klip_uzunluğu, FPS),计算图像与视频词元数──
- 带无分类器引导、按温度采样自归图像词元采样器──

CFG'nin Emu3 programını takip etmeyi, koşullu ve koşulsuz birleştirilmemiş  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %  %

## 交付成果(Gemiş Yap)

本课交付 `outputs/skill-token-gen-cost-analyzer.md`△ belirlenmiş üretim ürün kuralları, △ görüntü veya video △ hedef çözünürlük △ kalite △ geçici bütçe), △ hesaplama sözcük sayısı △ tahmin maliyeti, △ seçmek Emu3 aile veya yayılma △

## 练习(Eğitimler)

1. Emu3 在 8x8 缩减下,每张 512x512 图像生成 4096 词元──计算 1024x1024 和 2048x2048 的对应值──推理延迟会如何变?

2. 阅读 Emu3 第 3.3 节的视频分词器内容──描述三维 VQ 图像块形,以及为什么它跨越4  x 8x8 像素,而不是单──

3. 无分类器引导权重5.0 ve 3.0 arasında hangi görsel fark var?  `code/main.py`Orta matematik süreci:

4. 計算 Emu3(8B) Futse 300B 词元 üzerinde yapılan eğitim浮点运算量, Stable Diffusion 3 ile karşılaştırılmaktadır.

5. Emu3 FID'de SDXL'den daha fazla, ancak VQAv2 özel VLM gibi değildir.

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 下一词元预测（Next-token prediction） | “NTP” | 标准自回归损失：给定 token[0..i] 预测 token[i+1]；分词后适用于每种模态 |
| IBQ 分词器（IBQ tokenizer） | “逆瓶颈量化器” | 一类码本更大（32768+）、重建优于 Chameleon 的 VQ-VAE |
| 三维 VQ（3D VQ） | “时空量化器” | 按时间、行、列索引的码本；一个词元覆盖 4 帧 x 8x8 像素 |
| 无分类器引导（Classifier-free guidance） | “CFG” | 用 gamma 权重混合有条件与无条件的未归一化分数，提升推理图像质量 |
| 统一词表（Unified vocabulary） | “共享词元” | 文本 + 图像 + 视频都来自同一整数空间，模型预测接下来任意模态的词元 |
| MJHQ-30K | “图像生成基准” | 包含 30k 提示词的 Midjourney 质量基准，Emu3 在此报告 FID |

## 延伸阅读(Daha Fazla Okumak)

- [Wang 等人：《Emu3：下一词元预测就是全部所需（Next-Token Prediction is All You Need）》（arXiv:2409.18869）](https://arxiv.org/abs/2409.18869)
- [Sun 等人：《Emu：多模态生成式预训练（Generative Pretraining in Multimodality）》（arXiv:2307.05222）](https://arxiv.org/abs/2307.05222)
- [Liu 等人：LWM（arXiv:2402.08268）](https://arxiv.org/abs/2402.08268)
- [Yu 等人：MAGVIT-v2（arXiv:2310.05737）](https://arxiv.org/abs/2310.05737)
- [Tian 等人：VAR（arXiv:2404.02905）](https://arxiv.org/abs/2404.02905)
