# 音频 Transformer:Whisper 架构(Audio Transformers  Whisper Arsitektur)

> 音频是频率随时变化的图像──语就像读取梅尔频谱图并以文字回应的 ViT──

**Type:** Learn
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 7 · 08（编码器—解码器），阶段 7 · 09（ViT）
**Time:** ~45 分钟

## 问题(Problem)

Whisper, OpenAI, Radford vb. (2022) öncesinde, en gelişmiş otomatik dil tanıma, Otomatik Konuşma Tanıması, ASR) wav2vec 2.0 ve HuBERT anlamına gelir:

Şapşır 作出三项选择:

1. **用所有数据训练。**İnternetten toplam 97 种语言的680,000 小时弱标注音频──不使用干净的学术语料,也不需要音素标签──
2. **单模型多任务。**通过任务词元,联合训练一个解码器完成转录、翻译、语音活动检测、语言识别和时间标注──
3. **标准编码器—解码器 Transformer。**编码器接收对数梅尔频谱图,解码器自归生成文本词元──没有声码器,没有连接主义时序分类(Connectionist Temporal Classification,CTC),也没有隐马尔可夫模型(Hidden Markov Model,HMM)。

Sonuç olarak, her türlü konuşma, gürültü ve tamamen temiz olmayan bir sesli bir iletişim sistemi oluşturulmuştur.

## 概念(Konsep)

![Whisper 流程：音频 → 梅尔频谱 → 编码器 → 解码器 → 文本](../assets/whisper.svg)

### 第 1 步:重采样与加窗(Adım 1  yeniden örnek + pencereler)

音频采样率 16 kHz,截断或填充到30秒──计算对数梅尔频谱图:80 个梅尔频带、10 ms 步幅,获得约 3,000  × 80 特征──这是Whisper 看到的输入图片──

### 第 2 步:卷积前端(Adım 2  kıvrımlı kök)

İki bölük nükleer 3′, 2′ olarak yapılan bir konv1D katmanı 3.000  olarak 1500′ye düşürür.

### 第 3 步:编码器(Adım 3  kodlayıcı)

24 层(küyük 版本)Transformer 编码器处理 1,500 个时间步,正弦位置编码、自注意力和 GELU FFN kullanarak, 1.500 × 1,280 隐藏状态产生──

### 第 4 步:解码器(Adım 4  dekodör)

24 层 Transformer 解码器自归输出词元──其字节对编码(Byte Pair Encoding,BPE)词表是 GPT-2 词表的超集,加入少量音频专用特殊词元──

### 第 5 步:任务词元(Adım 5  görev işaretleri)

解码器提示词以控制词元开头, model'e ne yapması gerektiğini söyle:

```
<|startoftranscript|>  <|en|>  <|transcribe|>  <|0.00|>
```

Ya da:

```
<|startoftranscript|>  <|fr|>  <|translate|>   <|0.00|>
```

模型根据这个约定训练,通过前控制任务――2026 yılının talimatlarına eşdeğer, ancak语音―― için uygulanır.

### 第 6 步:输出(Hatım 6  çıkış)

Use width 5 ′s束搜索及对数概率──没有 `<|notimestamps|>`词元时,按音频每0.02秒的粒度预测时间──

### Şapış 规模(Şapış boyutları)

| 模型 | 参数 | 层数 | d_model | 头数 | 显存（fp16） |
|-------|--------|--------|---------|-------|-------------|
| Tiny | 39M | 4 | 384 | 6 | ~1 GB |
| Base | 74M | 6 | 512 | 8 | ~1 GB |
| Small | 244M | 12 | 768 | 12 | ~2 GB |
| Medium | 769M | 24 | 1024 | 16 | ~5 GB |
| Large | 1550M | 32 | 1280 | 20 | ~10 GB |
| Large-v3 | 1550M | 32 | 1280 | 20 | ~10 GB |
| Large-v3-turbo | 809M | 32 | 1280 | 20 | ~6 GB（4 层解码器） |

Büyük-v3-turbo(2024) çözdürücü 32 katından 4 katına düşecek.

### Şapışmak 不做什么(Şapışmak ne yapmaz)

- Diaryizasyon, yani kim konuşuyor), bir piyannotla birlikte olması gerekir.
- Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çözüm: Çüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüzüz`faster-whisper`- Evet.`WhisperX`) (Voice Activity Detection, VAD) ile yüklenmiş pencereler
- Çeviri, 30 saniyeden fazla uzunlukta gerçekleşemez.

### 2026 yıl 格局(2026 manzara)

| 任务 | 模型 | 说明 |
|------|-------|-------|
| 英语 ASR | Whisper-turbo, Moonshine | Moonshine 在边缘设备快 4 倍 |
| 多语言 ASR | Whisper-large-v3 | 97 种语言 |
| 流式 ASR | faster-whisper + VAD | 可实现 150 ms 延迟目标 |
| 文本转语音（Text-to-Speech，TTS） | Piper, XTTS-v2, Kokoro | 编码器—解码器模式，形态类似 Whisper |
| 音频与语言 | AudioLM, SeamlessM4T | 同一 Transformer 中组合文本词元与音频词元 |

```figure
n5-mel-decode
```

## 动手实现(Build It)

参见 `code/main.py` Biz fısıltı eğitmiyoruz, tersine, birçok adet frekans akış hattı ve görev kelime biçimi biçiminde yapılandırıyoruz. Bunlar üretim ortamında sizin gerçekte temas kurduğunuz bir bölümdür.

### 第 1 步:合成音频(Adım 1: ses sentezi)

1 saniyede 440 Hz'lik bir gergin dalga, 16 kHz'lik 16 bin örnek.

### 第 2 步:简化对数梅尔频谱图(第 2 adım: log-mel spektrogramı (sederleştirilir))

完整梅尔频谱需要快速里叶变换(Fast Fourier Transform,FFT) ・・・这里使用简化的分与逐能量版本,不依赖 `librosa`Gösterme süreci:

```python
def frame_signal(x, frame_size=400, hop=160):
    frames = []
    for start in range(0, len(x) - frame_size + 1, hop):
        frames.append(x[start:start + frame_size])
    return frames
```

长 25 ms,移 10 ms,与Whisper加窗一致──教学上用逐能量代替梅尔频带──

### 第 3 步: 30 saniye kadar doldur .

Sısırtma 始终处理 30 秒分块,将频谱图填充或截断到3000 ──

### 第 4 步:构建提示词元(Adım 4: Anlık simgeler oluşturun)

```python
def whisper_prompt(lang="en", task="transcribe", timestamps=True):
    tokens = ["<|startoftranscript|>", f"<|{lang}|>", f"<|{task}|>"]
    if not timestamps:
        tokens.append("<|notimestamps|>")
    return tokens
```

Bu tüm görev kontrolü.

## 实际应用(Use It)

```python
import whisper
model = whisper.load_model("large-v3-turbo")
result = model.transcribe("meeting.wav", language="en", task="transcribe")
print(result["text"])
print(result["segments"][0]["start"], result["segments"][0]["end"])
```

Daha hızlı ve uyumlu OpenAI'nın versiyonu:

```python
from faster_whisper import WhisperModel
model = WhisperModel("large-v3-turbo", compute_type="int8_float16")
segments, info = model.transcribe("meeting.wav", vad_filter=True)
for s in segments:
    print(f"{s.start:.2f} - {s.end:.2f}: {s.text}")
```

**2026 年何时选择 Whisper：**

- 单模型多语言 ASR──
- Çeviri: 杂、多样音频 için sabit bir kayda geçiş yapın.
- Araştırma/Original ASR, en hızlı başlangıç noktası

**何时选择其他方案：**

- 边缘端超低延迟流式处理:同等质量下 Moonshine 优于 Whisper。
- 需要 <200 ms 的实时对话 AI:专用流式 ASR kullanmak
- Konuşmak için bir tane daha istiyorum.

## 交付成果(Gemiş Yap)

参见 `outputs/skill-asr-configurator.md`◊ Bu beceri yeni dil uygulamaları için seçmek ASR 模型、解码参数与预处理流水线──

## 练习(Eğitimler)

1. **简单。**运行  İşlem`code/main.py`❖ 16 kHz ❖ 1 saniye sinyalini 10 ms   移下 約 100 ; 30 秒 約 3,000 ──
2. **中等。**Kullan .`numpy.fft`构建完整对数数频谱图――验证 80 个数频带在数值差内与 `librosa.feature.melspectrogram(n_mels=80)`Birlikte.
3. **困难。**实现流式推理:音频按10秒窗口、2秒重叠分块,逐块运行 Whisper,再合并转录──在5分播客样本上测量对单次处理的词错率──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 梅尔频谱图（Mel spectrogram） | “音频图像” | 二维表示：一轴为频带，另一轴为时间帧，每格是对数缩放的能量。 |
| 对数梅尔（Log-mel） | “Whisper 看到的内容” | 对梅尔频谱取对数，近似人类对响度的感知。 |
| 帧（Frame） | “一个时间切片” | 25 ms 样本窗口，以 10 ms 步幅重叠。 |
| 任务词元（Task token） | “语音的提示前缀” | 解码器提示词中的 `<\|transcribe\|>` / `<\|translate\|>` 等特殊词元。 |
| 语音活动检测（VAD） | “找到语音” | 在 ASR 前移除静音的门控，大幅降低成本。 |
| 连接主义时序分类（CTC） | “无需对齐的时序分类” | 用于免对齐训练的经典 ASR 损失；Whisper 不使用它。 |
| Whisper-turbo | “小解码器、完整编码器” | large-v3 编码器与 4 层解码器，解码快 8 倍。 |
| Faster-whisper | “生产封装” | 基于 CTranslate2 重新实现，支持 int8 量化，比 OpenAI 参考实现快 4 倍。 |

## 延伸阅读(Daha Fazla Okumak)

- [Radford 等（2022）：通过大规模弱监督实现稳健语音识别（Robust Speech Recognition via Large-Scale Weak Supervision）](https://arxiv.org/abs/2212.04356)Şapşırın.
- [OpenAI Whisper 仓库](https://github.com/openai/whisper)Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference Code: Reference to Reference Code: Reference to Reference Code: Reference to Reference to Reference to Reference Code: Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to Reference to refer to refer to refer to refer to refer to refer to refer to to to to refer to refer to to to to refer to refer to to to to to to to to to to to to to to to to refer to to to to to to refer to to to to to to to to to to to to to to to to to to to to refer to to to to to to to to to to to to to to to refer to to to to to to to to to to to to to to refer to to to to to to to to to to to to to to to to to to to to to to to to refer to to to to to to to to to to to to to refer to to to to to to to refer to to to to to to to to to to to to to to to to to to to to to to to to to to to to to to to to to to to to to to to to to to to to to to to to to to to to as refer to by refer to by refer to as refer to`whisper/model.py`, yaklaşık 400 行'den baştan sonuna kadar Conv1D ön uç, kodlayıcı ve kodlayıcı olarak anlayabilirsiniz.
- [OpenAI Whisper：`whisper/decoding.py`](https://github.com/openai/whisper/blob/main/whisper/decoding.py)5.6 aşama: 5  6 步的束搜索与任务词元逻辑在此,500 行,可完整阅读──
- [Baevski 等（2020）：wav2vec 2.0：语音表示自监督学习框架（wav2vec 2.0: A Framework for Self-Supervised Learning of Speech Representations）](https://arxiv.org/abs/2006.11477)Önceki: Bazı durumlarda en gelişmiş özellikler sunulmaktadır.
- [SYSTRAN/faster-whisper](https://github.com/SYSTRAN/faster-whisper)Bu nedenle, bu durumun daha da yaygınlaşması için,
- [Jia 等（2024）：Moonshine：面向实时转录与语音命令的语音识别（Moonshine: Speech Recognition for Live Transcription and Voice Commands）](https://arxiv.org/abs/2410.15608):2024                                                                                                                                                                                                                                                              
- [HuggingFace 博客：使用 Transformers 微调 Whisper 实现多语言 ASR（Fine-Tune Whisper For Multilingual ASR with Transformers）](https://huggingface.co/blog/fine-tune-whisper)Tipik biçim biçimi, içinde bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir bir de bir de bir de bir bir de bir de bir de bir bir de bir de bir de bir bir de bir de bir bir de bir de bir de bir bir de bir de bir bir de bir de bir de bir bir de bir de bir de bir bir bir de bir de bir de bir de bir de bir bir de bir de bir de bir de bir de bir de bir de bir bir bir de bir de bir de bir de bir de bir de bir bir de bir de bir bir de bir de bir de bir de bir bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir
- [HuggingFace 的 `modeling_whisper.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/models/whisper/modeling_whisper.py)Bu nedenle, bu programın temelinde, bir dizi program oluşturmak ve bir dizi program oluşturmak için, bir dizi program oluşturmak gerekir.
