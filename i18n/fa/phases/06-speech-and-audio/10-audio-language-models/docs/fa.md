# 音频语言模型:Qwen2.5Omni、Audio Flamingo 与 GPT-4o Audio(نمادها زبان صوتی  Qwen2.5Omni, Audio Flamingo, GPT-4o Audio)

> مدل زبان صوتی 2026 سال می تواند در مورد语音、环境声音和音乐 به نظر برسد. Qwen2.5-Omni-7B در MMAU-Pro بالا دنبال GPT-4o Audio,Audio Flamingo Next در LongAudioBench بالا از Gemini 2.5 Pro.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 04（自动语音识别），阶段 12 · 03（视觉语言模型），阶段 7 · 10（音频 Transformer）
**Time:** ~45 分钟

## 问题(مشکل)

یک段5 ثانیه در صوتی، اول سگ می زند، کسی می زند، سپس می شنید.

- **转录。**说了什么?属于自动语音识别(Automatic Speech Recognition,ASR) 
- **语义推理。** آیا این مرد در معرض خطر است؟  نیاز به درک مشترک سگ است که می گوید 
- **音乐推理。** کدام ابزارها در حال اجرا旋律 هستند؟
- **长音频检索。**در کلاس 90 دقیقه ای، معلم کجا توضیح داد که درجه پایین میاد؟

یک مدل از طریق یک پیشنهاد کلمات پاسخ به این سوالات، این است**音频语言模型（Audio-Language Model，ALM；大型版本也称 LALM）** متفاوت از خالص ASR,LALM 生成自由形式的自然语言回答,不仅仅是转录

## مفهوم

![音频语言模型：音频编码器、投影器与大语言模型解码器](../assets/alm-architecture.svg)

### 三组件模板 (تین عنصر قالب)

در سال 2026 هر شهر يه ساختار مشابهي داره

1. **音频编码器（Audio Encoder）。**Whisper 编码器、BEATs、CLAP、WavLM، یا مدل خود تعریف编码器。
2. **投影器（Projector）。**با استفاده از سطحی یا چند سطحی دستگاه درک (Multilayer Perceptron,MLP) ، ویژگی های دستگاه ضبط صدا را به کلمات مدل زبان بزرگ متصل می کند.
3. **大语言模型（Large Language Model，LLM）。**基于 Llama、Qwen یا Gemma的解码器,接收交错的文本与音频词元,生成文本──

آموزش:

- **阶段 1。**结编码器和LLM, فقط در ASR / 音频描述数据 آموزش投影器
- **阶段 2。**در دنبال کردن دستورات صوتی وظیفه است (سوالات، جوابات، استدلال، موسیقی درک)
- **阶段 3（可选）。**语音输入和输出 نیاز به افزایش语音解码器,Qwen2.5-Omni 和 AF3-Chat 采用 این روش。

### 2026 سال مدل نسخه نقشه مدل 2026

| 模型 | 骨干 | 音频编码器 | 输出模态 | 获取方式 |
|-------|----------|---------------|-----------------|--------|
| Qwen2.5-Omni-7B | Qwen2.5-7B | 自定义 + Whisper | 文本 + 语音 | Apache-2.0 |
| Qwen3-Omni | Qwen3 | 自定义 | 文本 + 语音 | Apache-2.0 |
| Audio Flamingo 3 | Qwen2 | AF-CLAP | 文本 | NVIDIA 非商业 |
| Audio Flamingo Next | Qwen2 | AF-CLAP v2 | 文本 | NVIDIA 非商业 |
| SALMONN | Vicuna | Whisper + BEATs | 文本 | Apache-2.0 |
| LTU / LTU-AS | Llama | CAV-MAE | 文本 | Apache-2.0 |
| GAMA | Llama | AST + Q-Former | 文本 | Apache-2.0 |
| Gemini 2.5 Flash/Pro（闭源） | Gemini | 专有 | 文本 + 语音 | API |
| GPT-4o Audio（闭源） | GPT-4o | 专有 | 文本 + 语音 | API |

### 基准现实检验,2026 年(برنامه بررسی واقعیت (2026))

**MMAU-Pro。**1800 برای سوالات و پاسخ، پوشش语音、声音、音乐及混合任务, همچنین شامل多音频子集.

| 模型 | 总体 | 语音 | 声音 | 音乐 | 多音频 |
|-------|---------|--------|-------|-------|-------------|
| Gemini 2.5 Pro | ~60% | 73.4% | 51.9% | 64.9% | ~22% |
| Gemini 2.5 Flash | ~57% | 73.4% | 50.5% | 64.9% | 21.2% |
| GPT-4o Audio | 52.5% | — | — | — | 26.5% |
| Qwen2.5-Omni-7B | 52.2% | 57.4% | 47.6% | 61.5% | ~20% |
| Audio Flamingo 3 | ~54% | — | — | — | — |
| Audio Flamingo Next | LongAudioBench 最先进水平 | — | — | — | — |

**多音频一列暴露了所有模型的短板。**نرخ دقت حدس زدن 25 درصد است، اکثر مدل ها در این سطح نزدیک هستند.

### سال 2026 LALM 有用的场景(که LALM در سال 2026) مفید است

- **呼叫中心录音合规审计。**客服 آیا اعلامیه های مقرر را اعلام کرده است؟
- **无障碍。**به کاربری ناشنوا شرح حادثه های صوتی، نه فقط به ثبت
- **内容审核。**检测暴力语言、威胁语气及背景上下文──
- **播客 / 会议分章。**生成语义摘要, نه تنها تقسیم کردن گفتار
- **音乐曲库分析。** پیدا کردن تمام B 段发生转调的曲目──

### 尚不适用的场景(که هنوز مفید نیستند)

- 细粒度乐理,细于和弦层面的分析.
- 长对话中带话人归属的推理,超过10分钟就会退化.
- 2226%  تقریباً با حدس زدن خوب نیست
- 实时流式推理,大多数模型采用离线批量推理.

```figure
v4-alm-tokens
```

## 动手实现(بنیادش کنید)

### 第 1 步:查询 Qwen2.5-Omni( مرحله 1: سوال Qwen2.5-Omni)

```python
from transformers import AutoModelForCausalLM, AutoProcessor

processor = AutoProcessor.from_pretrained("Qwen/Qwen2.5-Omni-7B")
model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen2.5-Omni-7B", torch_dtype="auto")

audio, sr = load_wav("clip.wav", sr=16000)
messages = [{
    "role": "user",
    "content": [
        {"type": "audio", "audio": audio},
        {"type": "text", "text": "What sounds do you hear, and what's happening?"},
    ],
}]
inputs = processor.apply_chat_template(messages, tokenize=True, return_tensors="pt")
output = model.generate(**inputs, max_new_tokens=200)
print(processor.decode(output[0], skip_special_tokens=True))
```

### 第2 步:投影器模式( مرحله 2: الگوی پروژکتور)

```python
import torch.nn as nn

class AudioProjector(nn.Module):
    def __init__(self, audio_dim=1280, llm_dim=4096):
        super().__init__()
        self.down = nn.Linear(audio_dim, llm_dim)
        self.act = nn.GELU()
        self.up = nn.Linear(llm_dim, llm_dim)

    def forward(self, audio_features):
        return self.up(self.act(self.down(audio_features)))
```

در ASR اعداد و ارقام برای آموزش آن، این مرحله یک از وظایف است.

### 第 3 步:测试 MMAU / LongAudioBench( مرحله 3: مقایسه MMAU / LongAudioBench)

```python
from datasets import load_dataset
mmau = load_dataset("gamma-lab-umd/MMAU-Pro", split="test")
mcq = mmau.filter(lambda item: len(item["choices"] or []) > 1)

correct = 0
for item in mcq:
    answer = call_model(item["audio_path"], item["question"], item["choices"])
    if answer == item["answer"]:
        correct += 1
print(f"Accuracy: {correct / len(mcq):.3f}")
```

`audio_path` 指向 در مخزن داده ها`data.zip`(حدود 47 GB) ، بنابراین ارزیابی پیش نیاز است برای اولین بار دانلود و تحلیل فشار. این چرخه کاملاً تطابق فقط برای بررسی منطقی اساسی استفاده می شود، نتایج آن نمی تواند با نتایج منتشر شده MMAU-Pro 基准 مقایسه مستقیم شود.`model_output`列, سپس运行 [MMAU-Pro 仓库](https://github.com/sonalkum/MMAUPro)در وسط`evaluate_mmau_pro_comprehensive.py`应分别 گزارش هر یک`category`(خطاب، صدا، موسیقی، چند و غیره) نتیجه،汇总分数会掩盖模型的弱点之处――

## 实际应用(استفاده کنید)

| 任务 | 2026 年选择 |
|------|-----------|
| 自由形式音频问答，开放 | Qwen2.5-Omni-7B |
| 长音频最佳开放模型 | Audio Flamingo Next |
| 最佳封闭模型 | Gemini 2.5 Pro |
| 语音输入与输出智能体 | Qwen2.5-Omni 或 GPT-4o Audio |
| 音乐推理 | Audio Flamingo 3 或 2，使用专门面向音乐的 AF-CLAP |
| 呼叫中心审计 | 通过 API 使用 Gemini 2.5 Pro，结合政策文档的检索增强生成（RAG） |

## 常见陷(مصیبات)

- **过度相信多音频能力。**اگر وظیفه پرسید که کدام قسمت X دارد، نمایش سطحی آن ها واقعی است.
- **长音频退化。**超过 10 分钟, بیشتر مدل های گفتگوی انسان به اشتباه تعلق می گیرد.
- **静音幻觉。**استفاده از Whisper 编码器的 LALM 继承了同类问题──加入语音活动检测(VAD)门控──
- **挑选有利基准。**厂商博客突出表现最好的类别──应亲自运行 MMAU-Pro 多音频子集──

## 交付成果(باده اش)

保存为 `outputs/skill-alm-picker.md`△ برای تعیین صوتی درک وظیفه انتخاب LALM、基准子集和输出模态(文本或语音)

## تمرینات

1. **简单。**运行 `code/main.py`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,
2. **中等。**در 100 نمونه زبان MMAU-Pro Qwen2.5 - Omni-7B را با مقالات گزارش مقایسه کنید.
3. **困难。**构建最小音频描述基线:BEATs 编码器、两层投影机、结的 Llama-3.2-1B──仅在AudioCaps 上微调投影机,在Clotho-AQA 上与SALMONN 比较──

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 大型音频语言模型（Large Audio-Language Model，LALM） | 音频 ChatGPT | 音频编码器加投影器加 LLM 解码器。 |
| 投影器（Projector） | 适配器 | 将音频特征映射到 LLM 嵌入空间的小型 MLP。 |
| MMAU | 那个基准 | 跨语音、声音和音乐的 1 万对音频问答。 |
| MMAU-Pro | 更难的 MMAU | 1800 道多音频或偏重推理的问题。 |
| LongAudioBench | 长音频评估 | 多分钟片段搭配语义查询。 |
| 语音输入与输出（Voice-In / Voice-Out） | 语音原生 | 模型直接接收并输出语音，不绕道文本。 |

## 延伸阅读( ادامه مطلب)

- [Chu 等（2024）：Qwen2-Audio 论文](https://arxiv.org/abs/2407.10759): به خاطر ساخت و ساز
- [Alibaba（2025）：Qwen2.5-Omni 模型](https://huggingface.co/Qwen/Qwen2.5-Omni-7B):语音输入与输出。
- [NVIDIA（2025）：Audio Flamingo 3 论文](https://arxiv.org/abs/2507.08128): 开放长音频领先模型──
- [NVIDIA（2026）：Audio Flamingo Next 论文](https://arxiv.org/abs/2604.10905):LongAudioBench 最先进水平――
- [Tang 等（2023）：SALMONN 论文](https://arxiv.org/abs/2310.13289): دو کدگر پیشگام
- [MMAU-Pro 排行榜](https://sonalkum.github.io/mmau-pro/) 2026 سال واقعی زمان排名。
