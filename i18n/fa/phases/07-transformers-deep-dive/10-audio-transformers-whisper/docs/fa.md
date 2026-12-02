# 音频 ترانسفارمر:سسپر 架构(آدیو ترانسفارمر  معماری سسر)

> 音频是频率随时变化的图像──                                                                                                                                                                                                                                                        

**Type:** Learn
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 7 · 08（编码器—解码器），阶段 7 · 09（ViT）
**Time:** ~45 分钟

## 问题(مشکل)

Whisper (OpenAI، Radford و غیره، 2022) پیش از آن، پیشرفته ترین خودکشی از تشخیص زبان (Automatic Speech Recognition، ASR) به معنای wav2vec 2.0 و HuBERT: خود نظارت از ویژگی های استفاده از دستگاه های استفاده از داده ها و یا از طریق آن ها استفاده می شود.

تصميم هاي سه تا انتخاب

1. **用所有数据训练。**از اینترنت اکٹھا شده بین 97 زبان 680,000 小时弱标注音频──不使用干净的学术语料,也不需要音素标签──
2. **单模型多任务。**通过任务词元,联合训练一个解码器完成转录、翻译、语音活动检测、语言识别和时间标注──
3. **标准编码器—解码器 Transformer。**编码器接收对数梅尔频谱图,解码器自归生成文本词元──没有声码器,没有连接主义时序分类(Connectionist Temporal Classification,CTC),也没有隐马尔可夫模型(Hidden Markov Model,HMM)。

نتیجه این است که Whisper large-v3 برای انواع تلفظ ها و صداها و کاملا بدون هیچ گونه تمیز کردن داده ها زبان بسیار مستحکم است. در سال 2026, این تمام کمک کنندگان زبان منبع باز و اکثر کمک کنندگان تجاری است.

## مفهوم

![Whisper 流程：音频 → 梅尔频谱 → 编码器 → 解码器 → 文本](../assets/whisper.svg)

### 第 1 步:重采样与加窗( مرحله 1  نمونه مجدد + پنجره)

音频采样率 16 kHz,截断或填充到30秒――计算对数梅尔频谱图:80 个梅尔频带、10 ms步幅,得到约 3,000  × 80 标征――这是Whisper 看到的输入图片──

### 第 2 步:卷积前端( مرحله 2  ستون پیچ)

两个卷积核为3、步幅为2的Conv1D 层将 3,000 减少到 1,500──序列长度减半,参数增加不多──

### 第3 步:编码器( مرحله 3  کدر)

24 层(چوقت 版本)ترانسفارمر 编码器 پردازش 1500 个时间步, با استفاده از正弦位置编码、自注意力和 GELU FFN, تولید 1,500 × 1,280 隐藏状态──

### 第4 步:解码器( مرحله 4  decoder)

24 层 Transformer 解码器自归输出词元──其字节对编码(Byte Pair Encoding,BPE)词表是GPT-2 词表的超集,加入少量音频专用特殊词元──

### 第 5 步:任务词元( مرحله 5  توکن های وظیفه)

解码器提示词以控制词元开头, بگو مدل باید چیکار کنه:

```
<|startoftranscript|>  <|en|>  <|transcribe|>  <|0.00|>
```

یا:

```
<|startoftranscript|>  <|fr|>  <|translate|>   <|0.00|>
```

模型 مطابق این دستور آموزش،通过前控制任务──相当 به دستور微调 سال 2026، اما برای استفاده در语音──

### 第 6 步:输出 (پای قدم 6  خروجی)

استفاده از عرض 5 √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √`<|notimestamps|>`词元时,按音频每0.02秒的粒度预测时间──

### اندازه ها (سسس)

| 模型 | 参数 | 层数 | d_model | 头数 | 显存（fp16） |
|-------|--------|--------|---------|-------|-------------|
| Tiny | 39M | 4 | 384 | 6 | ~1 GB |
| Base | 74M | 6 | 512 | 8 | ~1 GB |
| Small | 244M | 12 | 768 | 12 | ~2 GB |
| Medium | 769M | 24 | 1024 | 16 | ~5 GB |
| Large | 1550M | 32 | 1280 | 20 | ~10 GB |
| Large-v3 | 1550M | 32 | 1280 | 20 | ~10 GB |
| Large-v3-turbo | 809M | 32 | 1280 | 20 | ~6 GB（4 层解码器） |

در سال 2024, WHSR-Turbo به عنوان یک برنامه هوشمند در سال 2026 تبدیل خواهد شد.

### همس نمیکنه

-                                                                                                                                                                                                                                                               
- غیر原生支持实时流式处理,因为 پنجره برای 30 ثانیه ثابت شده.`faster-whisper``WhisperX`) از طریق زبانگیری فعالیت های آزمون (VAD)
- به کمک یک بخش خارج از متن، به طور عملی به طور موثر به مدت بیش از ۳۰ ثانیه کار نمی کند، زیرا ترجمه صدای انسان به مدت کمی از متن فاصله دارد.

### سال 2026 سال格局(2026 منظره)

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

## 动手实现(بنیادش کنید)

参见 `code/main.py` ما آموزش نمی دهیم به جای اینکه به طور منظم به فرکانس ها و فرکانس های مختلف و با فرکانس های مختلف استفاده کنیم، این ها تنها بخشی از ارتباط واقعی شما در محیط تولید هستند.

### 第 1 步:合成音频( مرحله 1: سنتز صوتی)

 生成 1 ثانیه、440 هرتز 正弦波,采样率 16 kHz,共 16,000 个样本──

### 第2 步:简化对数梅尔频谱图( مرحله 2: طیف سنجی log-mel (به سادگی)

完整梅尔频谱需要快速里叶变换(Fast Fourier Transform,FFT) ──这里使用简化的分与逐能量版本,不依赖 `librosa`در ادامه می توان گفت:

```python
def frame_signal(x, frame_size=400, hop=160):
    frames = []
    for start in range(0, len(x) - frame_size + 1, hop):
        frames.append(x[start:start + frame_size])
    return frames
```

长 25 ms,移 10 ms,与Whisper加窗一致──教学上用逐能量代替梅尔频带──

### 第3 步: تا 30 ثانیه پر کنید

وسهر 始终处理 30 ثانیه分块,将频谱图填充或截断到3000 ──

### 第 4 步:构建提示词元( مرحله 4: ساخت توکن های فوری)

```python
def whisper_prompt(lang="en", task="transcribe", timestamps=True):
    tokens = ["<|startoftranscript|>", f"<|{lang}|>", f"<|{task}|>"]
    if not timestamps:
        tokens.append("<|notimestamps|>")
    return tokens
```

این تمام وظایف کنترل ارتباط است:

## 实际应用(استفاده کنید)

```python
import whisper
model = whisper.load_model("large-v3-turbo")
result = model.transcribe("meeting.wav", language="en", task="transcribe")
print(result["text"])
print(result["segments"][0]["start"], result["segments"][0]["end"])
```

نسخه ی OpenAI:

```python
from faster_whisper import WhisperModel
model = WhisperModel("large-v3-turbo", compute_type="int8_float16")
segments, info = model.transcribe("meeting.wav", vad_filter=True)
for s in segments:
    print(f"{s.start:.2f} - {s.end:.2f}: {s.text}")
```

**2026 年何时选择 Whisper：**

- 单模型多语言 ASR。
- برای 杂、多样音频 برای انجام استوار انتقال
- مطالعه/نمای اصلی ASR، سریع ترین نقطه شروع

**何时选择其他方案：**

- 边缘端超低延迟流式处理:同等质量下 Moonshine 优于 ささ──
- 需要 <200 ms 的实时对话 AI:使用专用流式 ASR
- گفت گفت: "مشک نمی کنه، نیاز به اضافه کردن یادداشت پیانو داره".

## 交付成果(باده اش)

参见 `outputs/skill-asr-configurator.md`◊ این مهارت برای استفاده جدید از زبان است انتخاب مدل ASR 、解码参数 و پیش پردازش جریان آب

## تمرینات

1. **简单。**运行 `code/main.py`❖ تایید 16 kHz、1 ثانیه سیگنال در 10 ms 移下约100 ;30 ثانیه حدود 3,000 。
2. **中等。**استفاده کن`numpy.fft`构建 کامل برای عدد میلر频谱图――验证 80 میلر频带在数值差内与`librosa.feature.melspectrogram(n_mels=80)`یکجه
3. **困难。**实现流式推理:音频按10秒窗口、2秒重叠分块,逐块运行 语,再合并转录──在5分钟播客样本上测量对单次处理的词错率──

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [Radford 等（2022）：通过大规模弱监督实现稳健语音识别（Robust Speech Recognition via Large-Scale Weak Supervision）](https://arxiv.org/abs/2212.04356):سسس کردن 论文。
- [OpenAI Whisper 仓库](https://github.com/openai/whisper): reference code and model权重──阅读 `whisper/model.py`، حدود 400 行 است که از ابتدا تا آخر می توان فهمید Conv1D پیش پای
- [OpenAI Whisper：`whisper/decoding.py`](https://github.com/openai/whisper/blob/main/whisper/decoding.py):第56 步的束搜索与任务词元逻辑在此,500 行,可完整阅读──
- [Baevski 等（2020）：wav2vec 2.0：语音表示自监督学习框架（wav2vec 2.0: A Framework for Self-Supervised Learning of Speech Representations）](https://arxiv.org/abs/2006.11477): پیشرو، در برخی از موارد هنوز هم ارائه می دهد پیشرفته ترین ویژگی ها
- [SYSTRAN/faster-whisper](https://github.com/SYSTRAN/faster-whisper): تولید封装,比参考实现快4倍
- [Jia 等（2024）：Moonshine：面向实时转录与语音命令的语音识别（Moonshine: Speech Recognition for Live Transcription and Voice Commands）](https://arxiv.org/abs/2410.15608):2024 سال کنار کنار دوستانه ASR، شکل شبیه به همسایگی اما کوچکتر
- [HuggingFace 博客：使用 Transformers 微调 Whisper 实现多语言 ASR（Fine-Tune Whisper For Multilingual ASR with Transformers）](https://huggingface.co/blog/fine-tune-whisper):معمولاً فرکانس های کوچک، شامل فرکانس های پیش پردازشگر و زمان پردازش می شود.
- [HuggingFace 的 `modeling_whisper.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/models/whisper/modeling_whisper.py): کامل实现(编码器、解码器、交叉注意力、生成),对应本课架构图──
