# همس:架构与微调(سسس  معماری و تنظیم دقیق)

> Whisper یک پنجره 30 ثانیه است Transformer 编码器 解码器, در 680000 ساعات بیشتر زبان ضعیف نظارت صوتی文本对上训练── یک ساختار پشتیبانی از چندین وظیفه, در 99 زبان پرفارمنس استاندارده, استاندارده ای است برای سال 2026 خودکاره زبان شناخت مدل──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 04（自动语音识别），阶段 5 · 10（注意力），阶段 7 · 05（完整 Transformer）
**Time:** ~75 分钟

## 问题(مشکل)

OpenAI Whisper را در ماه سپتامبر سال 2022 منتشر کرد، اولین دستگاه شناسایی خودکار صدا که به صورت ابزار فعلی در دسترس است. مدل:输入音频、获得文本,支持99种语言、耐噪声,还能在笔记本电脑上运行── تا سال 2024، OpenAI Large-v3 和 Turbo را معرفی کرد. تا سال 2026، از پخش کننده ها به YouTube 字幕, Whisper 都是默认基线──

اما شما نمی توانید همیشه به عنوان یک جعبه سیاه جریان آب و هوا به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به عنوان یک لغت به شما نیاز به شما نیاز به این موضوع به شما نیاز است.

1. در داخلش اون چه بود؟
2. چطور درست وارد کردن قطعه ها و یا بلند صداها شد؟
3. چه وقت نیاز به تغییر و چه طور تغییر می کند.

## مفهوم

![Whisper 编码器–解码器、任务、分块推理与微调](../assets/whisper.svg)

**架构（Architecture）。**标准 ترانسفورماتور 编码器 解码器

- 输入:30 ثانیه نسبت به عدد میلر频谱图,80 维梅尔特征,10 ms 移 → 3000 ──较短片段补零,较长片段分块──
- 编码器:卷积降采样(步幅 2)加 `N`个 个 块. 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个
- 解码器:`N`个 个 块 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个 个
- 输出: در شامل 51,865 个词元的词表上生成字节对编码(Byte-Pair Encoding,BPE)词元。

در big-v3 15.5 میلیارد دگرگونی وجود دارد.

**提示词格式（Prompt Format）。**Whisper is multi-task model, از طریق解码器提示词中的特殊词元控制任务:

```
<|startoftranscript|><|en|><|transcribe|><|notimestamps|> Hello world.<|endoftext|>
```

- `<|en|>`زبان برچسب: زبان برچسب, زبان برچسب, زبان زبان زبان, زبان زبان, زبان زبان, زبان زبان
- `<|transcribe|>`یا`<|translate|>`: task tag, using source language转录语音, یا将其翻译为英语文本。
- `<|notimestamps|>`. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .

提示词让一个模型执行多种任务――把 `<|en|>`改为 `<|fr|>`، آن را به فرانسه ترجمه شده است

**30 秒窗口（30-Second Window）。**تمام پردازش ها در پنجره 30 ثانیه ثابت می شوند، طولانی مدت، کوتاه مدت، کوتاه مدت، کوتاه مدت.

**对数梅尔归一化（Log-Mel Normalization）。** `(log_mel - mean) / std`,统计量来自Whisper 自身训练语料――你*必须*使用Whisper 的预处理(`whisper.audio.log_mel_spectrogram`),而非 `librosa.feature.melspectrogram`

### تغییرات سال 2026 (فارینت های سال 2026)

| 变体 | 参数量 | 延迟（A100） | 词错误率（LibriSpeech-clean） |
|---------|--------|----------------|------------------------|
| Tiny | 3900 万 | 1× 实时 | 5.4% |
| Base | 7400 万 | 1× | 4.1% |
| Small | 2.44 亿 | 1× | 3.0% |
| Medium | 7.69 亿 | 1× | 2.7% |
| Large-v3 | 15.5 亿 | 2× | 1.8% |
| Large-v3-turbo | 8.09 亿 | 8× | 1.58% |
| Whisper-Streaming（2024） | 15.5 亿 | 流式 | 2.0% |

### 微调(فائن تونیگ)

استاندارد جریان سال 2026:

1. 收集 10100 小时带对齐转录文本的目标领域音频──
2. استفاده کنید`generate_with_loss`回调的`transformers.Seq2SeqTrainer`
3. 参数高效方法: در تمرکز`q_proj``k_proj``v_proj`上使用低秩适配(Low-Rank Adaptation,LoRA),GPU 内存需求降至1/4,WER 代价小于0.3──
4. داده ها کم 10 ساعت زمان
5. استفاده از Whisper 自带分词器和提示词格式,绝不替换分词器──

社区结果: با استفاده از 20 小时医疗口述微调 متوسط، WER در词汇医疗 از 12٪ 降至 4.5%؛ با استفاده از 4 小时冰岛语微调 Turbo، WER از 18٪ 降至 6%──

```figure
sp-asr-attention
```

## 动手实现(بنیادش کنید)

### 第 1 步:直接运行 همسفر(خطای 1: همسفر را از جعبه بیرون بزن)

```python
import whisper
model = whisper.load_model("large-v3-turbo")
result = model.transcribe(
    "clip.wav",
    language="en",
    task="transcribe",
    temperature=0.0,
    condition_on_previous_text=False,  # prevents runaway repetition
)
print(result["text"])
for seg in result["segments"]:
    print(f"[{seg['start']:.2f}–{seg['end']:.2f}] {seg['text']}")
```

应始终覆盖的关键默认值:`temperature=0.0`(采样默认采用 0.0 → 0.2 → 0.4 ... 的回退链)`condition_on_previous_text=False`(防止级联幻觉) و`no_speech_threshold=0.6`(静音检测)

### 第2 步:长音频分块( مرحله 2: شکسته شده شکل طولانی)

```python
# whisperx is the 2026 reference for long-form with word-level timestamps
import whisperx
model = whisperx.load_model("large-v3-turbo", device="cuda", compute_type="float16")
segments = model.transcribe("1hour.mp3", batch_size=16, chunk_size=30)
```

WhisperX  افزوده شده است سه ویژگی: 1) Silero 语音活动检测(Voice Activity Detection,VAD)门控,(2) 通过 wav2vec 2.0 做词级对齐,(3) 通过 `pyannote.audio`انجام گفتار (بخش)

### 第3 步:用 LoRA 微调( مرحله 3: با LoRA خوب تنظیم کنید)

```python
from transformers import WhisperForConditionalGeneration, WhisperProcessor
from peft import LoraConfig, get_peft_model

model = WhisperForConditionalGeneration.from_pretrained("openai/whisper-large-v3-turbo")
lora = LoraConfig(
    r=16, lora_alpha=32, target_modules=["q_proj", "v_proj"],
    lora_dropout=0.1, bias="none", task_type="SEQ_2_SEQ_LM",
)
model = get_peft_model(model, lora)
# model.print_trainable_parameters()  -> ~3M trainable / 809M total
```

随后 با استفاده از استاندارد مربی 循环, هر 1000 步保存检查点,在留出集上使用词错率,WER) ارزیابی کنید.

### 第4 步:查看每层学到了什么( مرحله 4: بررسی آنچه هر لایه یاد می گیرد)

```python
# Grab cross-attention weights during decode to see what the decoder attends to.
with torch.inference_mode():
    out = model.generate(
        input_features=features,
        return_dict_in_generate=True,
        output_attentions=True,
    )
# out.cross_attentions: layer × head × step × src_len
```

با استفاده از تصویر گرم، شما می بینید که کد را در حال شکل گیری در مقابل خط به سمت.

## 实际应用(استفاده کنید)

سال 2026:

| 情况 | 选择 |
|-----------|------|
| 通用英语、离线 | 通过 `whisperx` 使用 Large-v3-turbo |
| 移动端 / 边缘端 | int8 量化 Whisper-Tiny 或 Moonshine |
| 多语言长音频 | 通过 `whisperx` 使用 Large-v3，加说话人分离 |
| 低资源语言 | 用 LoRA 微调 Medium 或 Turbo |
| 流式（延迟 2 秒） | Whisper-Streaming 或 Parakeet-TDT |
| 词级时间戳 | WhisperX（通过 wav2vec 2.0 强制对齐） |

`faster-whisper`(CTranslate2 后端) در سال 2026 سریعترین CPU + GPU 推理运行时,比原版快4倍,输出相同──

## سال 2026 هنوز به تولید وارد می شود مشکلات (در سال 2026)

- **静音上产生幻觉文本。**Whisper's زیرنویس آموزش داده شامل感谢观看!、请订阅!和歌词──调用前始终使用VAD门控──
- **`condition_on_previous_text` 级联。**یک بار حسی در جریان آلودگی بعد از پنجره است مگر اینکه نیاز به عبور از یک بلاک باشد.`False`
- **短片段填充。**2 ثانیه صوتی به صورت کامل تا 30 ثانیه بعد،`pad=False`یا اینکه کنترلش رو داشته باشه
- **错误的梅尔统计量。**استفاده از کتابچه ها از ویژگی های بیشتر و نه از Whisper ها، تولید می شود به طور تصادفی به طور نزدیک.`whisper.audio.log_mel_spectrogram`

## 交付成果(باده اش)

保存为 `outputs/skill-whisper-tuner.md` برای یک حوزه مشخص طراحی Whisper 微调或推理流水线

## تمرینات

1. **简单。**运行 `code/main.py`✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿
2. **中等。**نصب کردن`faster-whisper`, ترجمه 10 دقیقه播客, با ترجمه مصنوعی مقایسه WER `language="auto"`با اجباری`language="en"`
3. **困难。**استفاده از آغوش دادن صورت`datasets`,选择 Whisper 不擅长的语言(如乌尔都语),在 2 小时数据上使用 LoRA 微调 两轮,报告 WER 变化──

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 30 秒窗口（30-Sec Window） | Whisper 的限制 | 硬性输入上限，长音频需分块。 |
| 转录起始（Start-of-Transcript，SOT） | 转录的开头 | `<\|startoftranscript\|>` 启动解码器提示词。 |
| 时间戳词元（Timestamps Token） | 时间对齐 | 每 0.02 秒偏移对应 51k 词表中的一个特殊词元。 |
| Turbo | 快速变体 | 4 层解码器、快 8 倍、WER 退化 <1%。 |
| WhisperX | 长音频封装 | VAD + Whisper + wav2vec 对齐 + 说话人分离。 |
| LoRA 微调（LoRA Fine-Tune） | 高效调优 | 在注意力中加入低秩适配器，训练约 0.3% 参数。 |
| 幻觉（Hallucination） | 静默故障 | Whisper 从噪声或静音生成流畅英语。 |

## 延伸阅读( ادامه مطلب)

- [Radford 等（2022）：Whisper 论文](https://arxiv.org/abs/2212.04356): ساختار اولیه و برنامه آموزش
- [OpenAI（2024）：Whisper Large-v3-turbo 发布说明](https://github.com/openai/whisper/discussions/2363)4 مرحله حل و فصل، 8 بار سرعت
- [Bain 等（2023）：WhisperX 论文](https://arxiv.org/abs/2303.00747):长音频、词级对齐和说话的人分离──
- [Systran：faster-whisper 仓库](https://github.com/SYSTRAN/faster-whisper): بر اساس CTranslate2,快4 倍。
- [Hugging Face：Whisper 微调教程](https://huggingface.co/blog/fine-tune-whisper): استاندارد LoRA / 全量微调教程。
