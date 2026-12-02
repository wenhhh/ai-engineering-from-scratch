# 神经音频编解码器:EnCodec、SNAC、Mimi、DAC 与语义声学分离(Neural Audio Codecs EnCodec, SNAC, Mimi, DAC ve Semantic-Acoustic Split)

> 2026 yılının ses üretimi neredeyse kelimelere dayanır. EnCodec、SNAC、Mimi 和 DAC, bir dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlü dönüşümlüdür.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（频谱图），阶段 10 · 11（量化），阶段 5 · 19（子词分词）
**Time:** ~60 分钟

## 问题(Problem)

语言模型处理离散词元,音频却是连续的.**神经音频编解码器（Neural Audio Codec）**Bir öğrenilmiş kodlayıcı, ses ses sesini küçük kelime şeklinde parçalayacak;

Şu anda iki sınıf oluşuyor:

1. **重建优先编解码器（Reconstruction-First Codecs）**,EnCodec、DAC──优化感知音质,词元属于声学表示,涵盖说话人身份、音色、背景噪声等一切内容──
2. **语义优先编解码器（Semantic-First Codecs）**,Simi gibi ((Kyutai) 、SpeechTokenizer。强制第一码本编码语言或音素内容,通常通过WavLM 蒸实现,后续码本表示声学细节。

2024 2026 yılın gözü:**用纯重建编解码器从文本生成语音，语音会模糊**◊编解码词元语言模型必须在同一码本中同时学习语言结构和声学结构,难以扩展――将语义放在码本 0、声学放在码本 1N,正是Moshi 和Sesame CSM 能够工作的原因――

## 概念(Konsep)

![四类编解码器版图：EnCodec、DAC、多尺度 SNAC 与语义加声学 Mimi](../assets/codec-comparison.svg)

### 核心技巧:残差向量量化 (Közellik vektörü)

单个大码本若要高质量,需要数百万码字──因此, tüm现代音频编解码器都采用**残差向量量化（Residual Vector Quantization，RVQ）**Birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birinci, birçe, bir, bir, birçe, bir, bir, birçe, bir, bir, bir, birçe, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir, bir$1024^8 = 10^{24}$- Evet.

推理时,解码器对每选中的全部码字求和进行重建──

### 2026 yıl önemli dört kod kodlayıcı (The four codecs that matter in 2026)

**EnCodec（Meta，2022）。**基线方案,波形编码器解码器加 RVQ 瓶──24 kHz,可用32 个码本,默认4 个码本、1.5 kbps──采用`1D conv + transformer + 1D conv`Yapım, MüzikGen kullanın.

**DAC（Descript，2023）。**L2 kullan 归化码本、周期激活函数和改进损失的RVQ──12 个码本时有时难以区分──44.1 kHz 全频带──

**SNAC（Hubert Siuzdak，2024）。**Çok boyutlu RVQ: kaba çaplı kitapların ı oranı küçük çaplı kitaplardan düşüktür, yaklaşık 12 Hz'lik kaba çaplı tablolar ile 50 Hz'lik detaylı ses ses katmanları oluşturulur. Orpheus-3B, katman yapısı dil tabanlı modellerin üretimine uygun olduğu için kullanmaktadır.

**Mimi（Kyutai，2024）。**改变 2026年格局的方案──率仅12.5 Hz,8 个码本、4.4 kbps──码本 0 **从 WavLM 蒸馏**, training its prediction WavLM'ın ses içerik özellikleri;码本 17 表示声学残差──该分离支 Moshi(第 15 课) 和芝麻 CSM──

### 率对语言建模的重要性 (Dil modelleri için çerçeve oranları önemlidir)

率越低,序列越短,语言模型越快──

| 编解码器 | 帧率 | 1 秒的帧数 | 适用场景 |
|-------|-----------|----------------|---------|
| EnCodec-24k | 75 Hz | 75 | 音乐、通用音频 |
| DAC-44.1k | 86 Hz | 86 | 高保真音乐 |
| SNAC-24k（粗尺度） | ~12 Hz | 12 | 高效自回归语言模型 |
| Mimi | 12.5 Hz | 12.5 | 流式语音 |

12.5 Hz Aşağı, 10 saniye语句 Sadece 125 编解码,Transformer 易预测

### 语义与声学词元(Semantik vs akustik işaretler)

```
frame_t → [semantic_token_t, acoustic_token_0_t, acoustic_token_1_t, ..., acoustic_token_6_t]
```

- **语义词元（Semantic Token，Mimi 码本 0）。**编码所说内容:音素、词和内容,通过辅助预测损失从波LM 蒸──
- **声学词元（Acoustic Tokens，码本 1–7）。**编码音色、说话人身份、律、背景噪音和精细信息──

Öz归言語模型先以文本为条件预测语义词元,再以语义和说话人参考为条件预测声学词元――这种分解让现代文本转语音(Teks-to-Speech,TTS)能够零样本克隆声音:语义模型处理内容,声学模型处理音色――

### 2026 yıl yeniden inşa edilmesi, her saniye bit sayısı越低越好(2026 yeniden inşa kalitesi (bir saniyede bitler, daha düşük bit hızı daha iyidir))

| 编解码器 | 码率 | PESQ | ViSQOL |
|-------|---------|------|--------|
| Opus-20kbps | 20 kbps | 4.0 | 4.3 |
| EnCodec-6kbps | 6 kbps | 3.2 | 3.8 |
| DAC-6kbps | 6 kbps | 3.5 | 4.0 |
| SNAC-3kbps | 3 kbps | 3.3 | 3.8 |
| Mimi-4.4kbps | 4.4 kbps | 3.1 | 3.7 |

Opus gibi geleneksel kodlama makineleri, birim bitlerinin algılama kalitesi konusunda önde kalıyor.**离散词元**(Opus 不提供) ve**生成模型质量**(语言模型可用这些词元做什么)

```figure
rvq-codec-cascade
```

## 动手实现(Build It)

### 第 1 步:用EnCodec 编码(Adım 1: EnCodec ile kodlayın)

```python
from encodec import EncodecModel
import torch

model = EncodecModel.encodec_model_24khz()
model.set_target_bandwidth(6.0)  # kbps

wav = torch.randn(1, 1, 24000)
with torch.no_grad():
    encoded = model.encode(wav)
codes, scale = encoded[0]
# codes: (1, n_codebooks, n_frames), dtype=int64
```

6 kbps 时`n_codebooks=8`, her kodı değer 01023, yani 10 位──

### 第 2 步:解码并测量重建(Adım 2: Şifreleme ve ölçüm yeniden inşa)

```python
with torch.no_grad():
    wav_recon = model.decode([(codes, scale)])

from torchaudio.functional import compute_deltas
import torch.nn.functional as F

mse = F.mse_loss(wav_recon[:, :, :wav.shape[-1]], wav).item()
```

### 第 3 步:Mimi 风格的语义声学分离(Adım 3: semantik-akustik bölünme (Mimi tarzı))

```python
from moshi.models import loaders
mimi = loaders.get_mimi()

with torch.no_grad():
    codes = mimi.encode(wav)  # shape (1, 8, frames@12.5Hz)

semantic = codes[:, 0]
acoustic = codes[:, 1:]
```

语义码本 0 与 WavLM 对齐──你可以训练文本到语义的变化器,词表远小于直接生成音频的方案,再使用独立的声学到波形解码器,以说话人参考为条件生成──

### 第 4 步:为何编解码词元上的自归语言模型有效(Adım 4: neden AR LM kodek jetonları üzerinde çalışır)

Mimi'nin 12.5 Hz'inde 10 saniye ses:

```math
N_{\text{tokens}} = 10 \times 12.5 \times 8 = 1000 \text{ tokens}
```

1000 个词元对变压器 只是很短的上下文──2.56 亿参数的变压器 可在现代GPU 上以毫秒级耗时生成10秒语音──

## 实际应用(Use It)

Sorunu çözücüye aktar:

| 任务 | 编解码器 |
|------|-------|
| 通用音乐生成 | EnCodec-24k |
| 最高保真重建 | DAC-44.1k |
| 语音上的自回归语言模型（TTS） | SNAC 或 Mimi |
| 流式全双工语音 | Mimi（12.5 Hz） |
| 带文本的音效库 | EnCodec 加 T5 条件 |
| 细粒度音频编辑 | DAC 加局部重绘 |

经验法则:**构建生成模型，先用 Mimi 或 SNAC；构建压缩流水线，用 Opus。**

## 常见陷(Şeytanlar)

- **码本过多。**增加码本会线性提高保真度,也线性增加语言模型序列长度──至812 个就停止──
- **帧率不匹配。**12.5 Hz Mimi 上训练语言模型,再到50 Hz EnCodec 上微调,会静默失败──
- **假定各码本等价。**Mimi'nin kod kitabı 0  içerik taşır, kayboluyor, anlamını yok eder; 7  kayboluyor neredeyse fark edilmez.
- **只看重建质量。**编解码器重建可以很好,但语义结构差时,语言模型生成仍然没有用处──

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-codec-picker.md`❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖

## 练习(Eğitimler)

1. **简单。**运行  İşlem`code/main.py`, ölçüm oranı artırmak için bir ölçüm oranı artırmak için bir ölçüm oranı artırmak için bir ölçüm oranı artırmak için bir ölçüm oranı artırmak için bir ölçüm oranı artırmak için bir ölçüm oranı artırmak için bir ölçüm oranı kullanmak için bir ölçüm oranı artırmak için bir ölçüm oranı artırmak için bir ölçüm oranı artırmak için bir ölçüm oranı artırmak için bir ölçüm oranı artırmak için bir ölçüm oranı kullanmak için bir ölçüm oranı kullanmak için bir ölçüm oranı kullanmak için bir ölçüm oranı kullanmak için bir ölçüm oranı kullanmak için bir ölçüm oranı kullanmak için bir yöntemdir.
2. **中等。**- Yapımcılık`encodec`, 1、4、8、32 个码本, PESQ veya ortalama hatalar (MSE) 随码率的变化,
3. **困难。**Üzgünüm, bu yüzden, bu konuda bir şey yapmamalıyız. Bu yüzden, bu konuda bir şey yapmamalıyız.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 残差向量量化（RVQ） | 残差量化 | 小码本级联，每个量化前一步残差。 |
| 帧率（Frame Rate） | 编解码器速度 | 每秒词元帧数，越低则语言模型越快。 |
| 语义码本（Semantic Codebook） | Mimi 的码本 0 | 从自监督特征蒸馏、编码内容的码本。 |
| 声学码本（Acoustic Codebooks） | 其余全部 | 音色、韵律、噪声和精细信息。 |
| 语音质量感知评估（PESQ）/ 虚拟语音质量客观评估（ViSQOL） | 感知质量 | 与平均意见分（MOS）相关的客观指标。 |
| EnCodec | Meta 编解码器 | RVQ 基线，MusicGen 使用它。 |
| Mimi | Kyutai 编解码器 | 12.5 Hz 帧率、语义–声学分离，支撑 Moshi。 |

## 延伸阅读(Daha Fazla Okumak)

- [Défossez 等（2023）：EnCodec 论文](https://arxiv.org/abs/2210.13438):RVQ 基线。
- [Kumar 等（2023）：Descript 音频编解码器 DAC](https://arxiv.org/abs/2306.06546)En iyi açık programı.
- [Siuzdak（2024）：SNAC 论文](https://arxiv.org/abs/2410.14411)Çok büyüklükte bir RVQ.
- [Kyutai（2024）：Mimi 编解码器说明](https://kyutai.org/codec-explainer)Dolayısıyla, bu da bir diğer şey.
- [Borsos 等（2023）：AudioLM 论文](https://arxiv.org/abs/2209.03143): 声学范式──: 声学范式──: 声学范式──: 声学范式──: 声学范式──: 声学范式──: 声学范式──: 声学范式──: 声学范式──: 声学范式──: 声学范式──: 声学范式──: 声学范式──: 声学范式──: 声学范式──: 声学范式──: 声学范式──: 声学范式──: 声学范式──: 声学范式──: 声学范式──: 声学范式──
- [Zeghidour 等（2021）：SoundStream 论文](https://arxiv.org/abs/2107.03312): 原始可流式 RVQ 编解码器──
