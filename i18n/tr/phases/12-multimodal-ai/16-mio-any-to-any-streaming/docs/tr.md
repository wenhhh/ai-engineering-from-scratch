# MIO ve herhangi bir modoldaki herhangi bir modoldaki çok modoldaki modeller

> GPT-4o, çoğu açık modelin tekrarlanamayacak bir ürün tanıttı:能够听语音、看视频并实时开口回应的智能体── 2024 yılının sonuna kadar, açık ekolojik çözüm MIO(Wang 等人,2024 yılının 9 月)  MIO, metin, resim,语音, müzik kelimelerini oluşturur, bir etki değişkenini (因果变换器)交交交交配序列 üzerinde eğitir,并支持任意模式生成任意模式──AnyGPT(Zhan 等人,2024 yılının 2 月) konsept deneyimi;MIO, ölçekli genişleme;Unified-IO 2Allen ders AI,2023 yılın 12 月) görsel ve hareketli atış kapasitesine sahip olan yakın bir kişi biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biçim biç

**Type:** Learn
**Languages:** Python, TypeScript（标准库，四模态词元分配器 + 流式解码循环）
**Prerequisites:** 阶段 12 · 11（Chameleon），阶段 6（语音与音频）
**Time:** ~120 分钟

## 学习目标(Eğitim hedefleri)

- デザイン一个容纳文本、图像、语音和音乐词元且不会发生冲突的共享词表──
- SEED-Tokenizer (Şekil) ve SpeechTokenizer (Şekil) ile Residual-VQ (Şekil) arasında tartışma
- 解释逐步建立任意模态互转生成能力的四阶段课程──
- 列出三种开放的任意模态互转配方及其主要权衡:MIO、AnyGPT、Unified-IO 2──

## 问题(Problem)

宣称构建统一多模态模型很容易,大规模实现却很难. 2024 yılına kadar, çoğu 任意模态互转系统 halen 流水线:视觉模型 → 文本表示 → 语音模型 → 音频。 her dönüşüm tüm bilgi kaybeder, gecikme artır, ve antrenmanı daha karmaşık yapar. GPT-4o'nun gösterim videoları, iki saniyelik yanıtlı tek bir modelin alternatif programını gösterir; açık sistem birkaç ay sonra düşer.

工程 meydan okumaları şunları içerir:

- Her modelde bir sözcük cihazı olmalıdır, yeniden inşa edilmeyi desteklemek için yeterli bilgiyi korumak ve değişim makinesi tarafından işlenme hızını oluşturmak gerekir.
- Bir kelimenin göstergesi, yazılı yazı için yapılmalıdır.
- 訓練データ bütün giriş çıkışları ve yapılarını kapsamalıdır, yoksa model kendi kendine yapılandırma kapasitesini kullanmalıdır.
- 推理必须足够快地流式输出词元,交谈延迟要求 (BİLGİN) 首音频字节时间 (BİLGİN)

## 概念(Konsep)

### 四种模态的四个分词器 (dört biçim için dört işaretlemeci)

MIO'nun 分词器:

- 文本:标准字节对编码(BPE),词表约32000──
- 图像:SEED-Tokenizer(2023), bir ayrılık görüntü分词器, 8192 个码本条目,每张图像生成 32 个词元──
- 语音:SpeechTokenizer 残差 VQ(2023), 16kHz 波形编码为 8 个分层码本;第一层表示粗粒度内容,后层补充律和说话人身份──MIO 保留内容层加上前三音色层,每层 1024 编码,共 4096 语音 ID──
- 音乐:类似的残差 VQ(Meta 的 MusicGen / Encodec 系列),4-8 个码本──MIO 本身并未附带音乐分词器( dördüncü biçimi ise video, 形式通过图像分词器); bu dersin oyuncak örnekleri müzik katarak yeni biçimlerin nasıl bir bölümde kullanılacağını göstermektedir.

Her türlü biçim bir dizi kelime oluşturur.

```
text:   0..31999
image:  32000..40191  （8192 个图像词元）
speech: 40192..44287  （4 个码本 x 1024 个语音词元）
music:  44288..52479  （8192 个音乐词元，玩具示例的扩展）
sep:    52480..52485  （<image>, <speech>, <music>, </...>）
```

总计:约52k 词表──输入嵌入和输出投影覆盖整个词表──

### 流式解码(Ağlama çözümü)

语音生成使用残差 VQ──变换器预测基础层(第 0 层)语音词元;并行解码的残差量化器预测后续层──每个第 0 层词元大约对应 16kHz 下的 50ms 音频──

流式处理模式:

1. Kullanıcı için: 实时音频分词器每50ms 输出语音词元。
2. MIO 在词元到达时处理它们 (MIO 在词元到达时处理它们) 提示词预填充 + 增量前向计算) ⋅
3. 输出词元生成后立即流式传出;并行语音解码器以约50-150ms 延迟将其转换为音频采样──
4. 首音频字节时间:MIO 论文未报告具体延迟数值──下面的预算将该设计估计在最优约300ms,而GPT-4o 约250ms──下面的预算将该设计估计在最优约300ms,而GPT-4o 约250ms──下面的预算将在最优约300ms,而GPT-4o 约250ms──下面的预算将在最优约300ms,而GPT-4o 约250ms──下面的预算将在最优约300ms,而GPT-4o 约250ms──下面的预算将在最优约300ms,而GPT-4o 约250ms──下面的预算将在最优约300ms,而GPT-4o 约250ms,而GPT-4o 约250ms,而GPT-4o 约250ms,而GPT-4o 首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首首

Mini-Omni(arXiv:2408.16725)、GLM-4-Voice(arXiv:2412.02612) y Moshi(arXiv:2410.00037) birbirine tam olarak tamamlanmış bir dil dil modeli (LLM) tasarımıdır. Özellikle Moshi, tek bir GPU'da 160 ms 往返延迟──

### 四阶段课程 (Dört aşamalı ders programı)

MIO'nun eğitim programı:

1. 阶段 1:对齐――大规模模态配对语料:文本图像、文本语音、文本音乐―― her çeşit配对 kendi kelimelerini kullanır
2. 阶段 2:交错──使用多模态交错文档(带图像与视频的博客、带转录文本的播客等)  训练跨模态上下文能力──
3. 阶段 3:语音增强──增加音频数据,提高语音质量,同时不损失文本能力──
4. 阶段 4:监督微调(SFT) ・・・跨模态指示微调:视觉问答、图像描述、旁白、语音到语音对话。

缺少某阶段会削弱特定能力:跳过阶段 2,模型会失去跨模态上下文能力;跳过阶段 3,语音质量就差──

### 视觉思维链(görünen düşünce zinciri)

MIO, bir düşünce biçiminde bir resim oluşturdu.

1. 输出 `<image>`词元, 染场景(来自输入图像或草图)
2. 输出分析草图的文本──
3. 输出最终答案──

染出的中间图像充当草稿纸──空间推理任务上的基准表现得到提升──这个思路对应于文本推理中的思维链(思维链)──

### 任意模态互转的竞争方案 (Herhangi bir şekilde rekabet edenler)

- Herhangi bir GPT(arXiv:2402.12226): 4 种模态(文本、图像、语音、音乐),设计相似──
- Birleştirilmiş-IO 2(arXiv:2312.17172): artırmak görsel hareketler 输出、深度、法线──任务更丰富,规模更小──
- NExT-GPT(arXiv:2309.05519):LLM + 模态专属扩散解码器──不是单模型方案──
- CoDi(arXiv:2305.11846):可组合扩散, ortaklık potansiyel göstergesiyle herhangi bir biçim değişim gerçekleştirmek

MIO en yakın saf kelime değerinin herhangi bir biçiminde değişimidir.

### 延迟预算 (Gecikme bütçesi)

Dialog products için, her bileşenin gecikmesi önemlidir:

- 麦克风到音频词元: Yaklaşık 50 ms。
- 预填充(音频词元 + 历史):8B 模型上约100ms。
- İlk çıkış: yaklaşık 50 ms.
- Ve VQ + 语音解码器: yaklaşık 100-150ms。

总首音频字节时间:最低约300ms──GPT-4o 宣称约250ms──Moshi 宣称160ms──MIO 与 AnyGPT 均未公布实测数值,因此请将该预算视为估算,而不是基准测试结果──

### Neden herhangi bir mod modelleşme hala zor

2026 yılına kadar bile, açık istisnasız modelleme iki boyutta kapalı kaynaklı modelle geri kalıyor:

- 语音质量──残差 VQ 分词器有损; ElevenLabs 级别的声音相比,对话语音听起来像机器──
- 跨模态推理──让模型把你看到的东西唱出来,它的失败率仍然高于纯视觉任务──

Bunlar hala açık araştırma sorunu.

```figure
any-to-any-stream
```

## 动手使用(Yap)

`code/main.py`- ...

- 定义四模态词表分配并打印──
- 通过分词器路由器处理一组多模态输入(文本、图像、音频片段、音乐)
- 模拟文本转语响应的流式解码,并统计延迟──
- 根据编码器、预填充和码器延迟计算预期首音频字节时间。

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-any-to-any-pipeline-auditor.md`◊ belirlenmiş dialog ürün kuralları, ◊ input mode, output mode,延迟目标, ◊ it will audit MIO 系列设计选择,并计算延迟预算.

## 练习(Eğitimler)

1. Ürünleriniz sesli giriş ve çıkışları kabul eder ve geri döner.

2. Konuşma Tokenizer残差 VQ kullanmak 8 个码本。 açıklama neden 串行 değil并行解码残差层(),以及能节省多少延迟。

3. 词表包含 32k 文本 + 8k 图像 + 4k 语音──再加入 8k 音乐和约10个分隔符──当隐藏维度为4096 时,嵌入矩阵的参数开销是多少?

4. 视觉思维链会输出中间图像── hangi sorunlar yararlanabilir? hangi sorunlar ek sözcüklerden zarar görebilir?

5. 阅读 Moshi(arXiv:2410.00037)。描述其内心独白技术,并与MIO's视觉思维链比较──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 任意模态互转（Any-to-any） | “多模态输入输出” | 单个模型能够沿任意方向接收并输出文本、图像、语音和音乐 |
| 残差向量量化（Residual-VQ） | “语音分词器栈” | 多码本词元化，每层添加信息；基础层表示内容，后续层表示韵律 |
| SEED-Tokenizer | “图像编码” | MIO 使用的离散图像分词器，具有 8192 个码本条目，每张图像 32 个词元 |
| 视觉思维链（Chain-of-visual-thought） | “视觉草稿纸” | 模型在最终回答前生成中间图像，作为推理步骤 |
| 首音频字节时间（Time-to-first-audio-byte） | “TTFAB” | 从用户语音到首个音频输出的延迟；对话体验要求 <500ms |
| 四阶段课程（Four-stage curriculum） | “训练配方” | 按顺序依次为对齐 -> 交错 -> 语音增强 -> SFT |

## 延伸阅读(Daha Fazla Okumak)

- [Wang 等人：MIO（arXiv:2409.17692）](https://arxiv.org/abs/2409.17692)
- [Zhan 等人：AnyGPT（arXiv:2402.12226）](https://arxiv.org/abs/2402.12226)
- [Lu 等人：Unified-IO 2（arXiv:2312.17172）](https://arxiv.org/abs/2312.17172)
- [Wu 等人：NExT-GPT（arXiv:2309.05519）](https://arxiv.org/abs/2309.05519)
- [Tang 等人：CoDi（arXiv:2305.11846）](https://arxiv.org/abs/2305.11846)
