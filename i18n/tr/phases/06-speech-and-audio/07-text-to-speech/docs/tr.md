# 文本转语音: Tacotron'dan F5'e Kokoro ile birlikte

> Otomatik语音识别将语音转换为文本,文本转语音则反向将文本转换为语音──2026 yılının teknikası分三部分:文本 → 词元、词元 → 梅特征、梅特征 → 波形── her bölümün bir bilgisayarın standart modeliye uygun olması gerekir──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（频谱图与梅尔特征），阶段 5 · 09（序列到序列），阶段 7 · 05（完整 Transformer）
**Time:** ~75 分钟

## 问题(Problem)

                                                                                                                                                                                                                                                              

现代文本转语音(Message-to-Speech,TTS) 流水线如下:

1. **文本前端（Text Frontend）。**归一化文本(日期、数字、邮箱),转为音素或子词词元,预测律特征──
2. **声学模型（Acoustic Model）。**文本 → 梅尔频谱图──包括 Tacotron 2(2017)、FastSpeech 2(2020)、VITS(2021)、F5-TTS(2024)、Kokoro(2024)。
3. **声码器（Vocoder）。**梅特征 → 波形──包括 WaveNet(2016)、WaveRNN、HiFi-GAN(2020)、BigVGAN(2022), yanı sıra 2024 yılının sonraki sinir编解码声码器──

2026 yılında, sonuna sonuna yayılma ve akış uyum modeli, sesli model ile ses kodlayıcı arasındaki sınırları bulanık hale getirdi, ancak üç bölümlü düşünce modeli hala düzenlemeye uygun hale geldi.

## 概念(Konsep)

![Tacotron、FastSpeech、VITS 与 F5/Kokoro 的并列比较](../assets/tts.svg)

**Tacotron 2（2017）。**序列到序列(Sequence-to-Sequence,Seq2seq):字符嵌入 → 双向长长短期记忆网络(BiLSTM)编码器 → 位置敏感注意力 → 自归 LSTM 解码器输出梅尔── 自归导致速度慢,长文本上不稳定,仍常被引用为基线──

**FastSpeech 2（2020）。**Bu nedenle, bu durumun daha da yaygınlaşması için, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre, bir süre sonra, bir sürece, bir sürece, bir sürece, bir sürece, bir sürece, bir sürece, bir sürecececececece, bir sürececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececece

**VITS（2021）。**通过变分推断,端到端联合训练编码器、基于流的时长建模和 HiFi-GAN 声码器──单模型、高质量,是20222024年主导的开源 TTS──变体包括YourTTS(多说话人零样本) 和XTTS v2(2024,Coqui)──

**F5-TTS（2024）。**基于流匹配(Flow Matching) 的扩散 变压器──律自然,仅需5秒参考音频即可零样本声音克隆,位居 2026年开源 TTS 排行榜前列,参数3.35亿──

**Kokoro（2024）。**Küçük tip model (rüzgârı 82 milyon), CPU üzerinde çalıştırılabilir, gerçek zamanlı İngilizce TTS'de önde gelen bir programdır.

**OpenAI TTS-1-HD、ElevenLabs v2.5、Google Chirp-3。**商业最先进方案──ElevenLabs v2.5 的情绪标签([flüflü],低声说;[gülüş],笑着说) 和角色声音在 2026年有声书制作中占主导──

### 声码器演进(Vocoder evrimi)

| 年代 | 声码器 | 延迟 | 质量 |
|-----|---------|---------|---------|
| 2016 | WaveNet | 仅离线 | 发布时最先进 |
| 2018 | WaveRNN | 约实时 | 良好 |
| 2020 | HiFi-GAN | 100× 实时 | 接近人声 |
| 2022 | BigVGAN | 50× 实时 | 可泛化到不同说话人与语言 |
| 2024 | SNAC、DAC（神经编解码器） | 与自回归模型集成 | 离散词元、比特效率高 |

2026 yılına kadar, çoğu TTS modeli, metin üretimi şeklinde, iç gösterim haline gelmiştir.

### 评估(Beyalanma)

- **平均意见分（Mean Opinion Score，MOS）。**Bu, altın standart olarak kabul edilir ama hız yavaş.
- **比较平均意见分（Comparative MOS，CMOS）。**A ile B'nin tercihlerine göre, tek bir işaret daha dar bir güven bölgesi elde edilebilir.
- **UTMOS、DNSMOS。**无参考 神经网络 MOS 预测器, sıralanmaya kullanılır。
- **通过 ASR 计算字符错误率（Character Error Rate，CER）。**TTS 输出送入 Whisper,对照输入文本计算 CER,作为可理解的代理标志──
- **说话人嵌入余弦相似度（Speaker Embedding Cosine Similarity，SECS）。**衡量声音克隆质量──

2026 yıl LibriTTS test-clean 数据:

| 模型 | UTMOS | CER（通过 Whisper） | 大小 |
|-------|-------|-------------------|------|
| 真实录音 | 4.08 | 1.2% | — |
| F5-TTS | 3.95 | 2.1% | 3.35 亿 |
| XTTS v2 | 3.81 | 3.5% | 4.7 亿 |
| VITS | 3.62 | 3.1% | 2500 万 |
| Kokoro v0.19 | 3.87 | 1.8% | 8200 万 |
| Parler-TTS Large | 3.76 | 2.8% | 23 亿 |

```figure
sp-tts-stack
```

## 动手实现(Build It)

### 第 1 步:将输入转换为音素(Adım 1: fonemize giriş)

```python
from phonemizer import phonemize
ph = phonemize("Hello world", language="en-us", backend="espeak")
# 'həloʊ wɜːld'
```

音素是通用桥梁──质量低于VITS 水平的模型,应避免直接输入原始文本──

### 第 2 步:运行 Kokoro,2026 yılın CPU 默认选择(Adım 2: Kokoro (2026 CPU varsayılan) çalıştırın

```python
from kokoro import KPipeline
tts = KPipeline(lang_code="a")  # "a" = American English
audio, sr = tts("Please remind me to water the plants at 6 pm.", voice="af_bella")
# audio: float32 tensor, sr=24000
```

İletişim, tek dosya 82 milyon parametre

### 第 3 步:运行带声音克隆的 F5-TTS(Adım 3: ses klonlaması ile F5-TTS çalıştırın)

```python
from f5_tts.api import F5TTS
tts = F5TTS()
wav = tts.infer(
    ref_file="my_voice_5s.wav",
    ref_text="The quick brown fox jumps over the lazy dog.",
    gen_text="Please remind me to water the plants.",
)
```

传入 5 秒参考片段及其转录文本,F5 会克隆律与音色──

### 第 4 步:零构建 HiFi-GAN 声码器(Adım 4: HiFi-GAN vokoderi sıfırdan)

完整实现太大,教程脚本入不能,但结构如下:

```python
class HiFiGAN(nn.Module):
    def __init__(self, mel_channels=80, upsample_rates=[8, 8, 2, 2]):
        super().__init__()
        # 4 upsample blocks, total 256x to go from mel-rate to audio-rate
        ...
    def forward(self, mel):
        return self.blocks(mel)  # -> waveform
```

訓練包括对抗损失 (短窗上使用判辨器) 、梅尔频谱图重建损失和特征匹配损失──`hifi-gan`倉庫或nvidia-NeMo'nın önceden eğitim kontrol noktası

### 第 5 步:完整流水线,伪代码(Adım 5: Tam boru hattı (pseudokod))

```python
text = "Please remind me at 6 pm."
phones = phonemize(text)
mel = acoustic_model(phones, speaker=alice)      # [T, 80]
wav = vocoder(mel)                                # [T * 256]
soundfile.write("out.wav", wav, 24000)
```

## 实际应用(Use It)

2026 yılının teknolojisi:

| 情况 | 选择 |
|-----------|------|
| 实时英语语音助手 | Kokoro（CPU）或 XTTS v2（GPU） |
| 根据 5 秒参考音频克隆声音 | F5-TTS |
| 商业角色声音 | ElevenLabs v2.5 |
| 有声书旁白 | ElevenLabs v2.5 或微调 XTTS v2 |
| 低资源语言 | 在 5–20 小时目标语言数据上训练 VITS |
| 表现力 / 情绪标签 | ElevenLabs v2.5 或微调 StyleTTS 2 |

截至2026年,开源领先选择是:**质量选 F5-TTS，效率选 Kokoro**Tarihi araştırmak dışında, Tacotron'u yeniden seçmek zorunda değiliz.

## 常见陷(Şeytanlar)

- **没有文本归一化器。**Dr. Smith中的 Dr. 读作 Doktor(博士)还是 Drive(道路)?2026读作 yirmi yirmi altı 还是两零两六?在音素转换之前归归一化。
- **词表外专有名词（Out-of-Vocabulary，OOV）。**Ghumare会被读成高yu-mair吗?
- **削波（Clipping）。**Ses kodlayıcı çıkışı çok az kesim, ancak tahmin edilen zaman, oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan oluşan olu`np.clip(wav, -1, 1)`- Evet.
- **采样率不匹配。**Kokoro 输出 24 kHz,下游要求 16 kHz, yeniden kullanılması gerekir, aksi takdirde karışıklık oluşur.

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-tts-designer.md`❖ belirli seslere yönelik ❖ geçit ve dil hedefleri TTS 流水线

## 练习(Eğitimler)

1. **简单。**运行  İşlem`code/main.py`︎ O, öğretim sözcüklerinin bir parçasıdır.
2. **中等。**Kokoro'yu sesle ayarlayın.`af_bella`ile`am_adam`合成同一句话,比较音频时长与主观质量──
3. **困难。**5 saniyelik ses kayıtları, F5-TTS 克隆, rapor referenc音频与克隆输出之间的SECS──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 音素（Phoneme） | 声音单位 | 抽象语音类别；英语 ARPABet 有 39 个。 |
| 时长预测器（Duration Predictor） | 每个音素持续多久 | 非自回归模型的输出，即每个音素对应的整数帧数。 |
| 声码器（Vocoder） | 梅尔特征 → 波形 | 将梅尔频谱图映射为原始采样点的神经网络。 |
| HiFi-GAN | 标准声码器 | 基于生成对抗网络，2020–2024 年占主导。 |
| 平均意见分（MOS） | 主观质量 | 人工评分者给出的 1–5 分平均意见分。 |
| 说话人嵌入余弦相似度（SECS） | 声音克隆指标 | 目标与输出说话人嵌入的余弦相似度。 |
| F5-TTS | 2024 年开源最先进方案 | 流匹配扩散，支持零样本克隆。 |
| Kokoro | CPU 英语领先方案 | 8200 万参数模型，Apache 2.0。 |

## 延伸阅读(Daha Fazla Okumak)

- [Shen 等（2017）：Tacotron 2 论文](https://arxiv.org/abs/1712.05884):序列到序列基线──
- [Kim、Kong、Son（2021）：VITS 论文](https://arxiv.org/abs/2106.06103):Basez flux'ın sonu sonu modeli
- [Chen 等（2024）：F5-TTS 论文](https://arxiv.org/abs/2410.06885): Current Open Source en gelişmiş programı
- [Kong、Kim、Bae（2020）：HiFi-GAN 论文](https://arxiv.org/abs/2010.05646):2026 yılında hâlâ şöyledir.
- [Hugging Face 上的 Kokoro-82M 模型](https://huggingface.co/hexgrad/Kokoro-82M):2024 yıl CPU'ya uygun İngilizce TTS
