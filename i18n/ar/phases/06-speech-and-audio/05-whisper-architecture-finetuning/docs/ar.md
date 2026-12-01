# * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *

> فيسبر هو نافذة لمدة 30 ثانية Transformer 编码器 解码器, في 680000 ساعات多语言弱监督音频文本对上训练──一个架构支持多项任务,在99种语言上表现稳健,是2026年参考自动语音识别模型──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 04（自动语音识别），阶段 5 · 10（注意力），阶段 7 · 05（完整 Transformer）
**Time:** ~75 分钟

## مشكلة (المشكلة)

أصدرت OpenAI في سبتمبر 2022 Whisper ، وهي أول نموذج للتعرف على الصوت الآلي يتم تسليمه على شكل أداة عامة حالية.

ولكن لا يمكنك دائماً أن تضع "السسسل" عندما تكون في صندوق أسود تدفق الماء.

1. ما هو بداخله ؟
2. كيف صحيح انخراط قطعة أو طرق أو طرق الصوت
3. ماذا تحتاج إلى التغييرات، وكيف تغيرها؟

## مفهوم (المفهوم)

![Whisper 编码器–解码器、任务、分块推理与微调](../assets/whisper.svg)

**架构（Architecture）。**标准 محول 编码器解码器。

- 输入30 秒对数梅尔频谱图,80 维梅尔特征,10 ms 移 → 3000 ──较短片段补零,较长片段分块──
- 编码器:卷积降采样(步幅 2)加 `N`个 تحويلات الكتلة ∙∙ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ √ 
- 解码器:`N`个 تحويل الكتلة، يحتوي على الاهتمام الذاتي للنتيجة والاهتمام المتبادل المخرج من المعدل، الكبير هو نفسه مع المعدل.
- 输出: در包含 51,865 个词元的词表上生成字节对编码(Byte-Pair Encoding,BPE)词元。

في v3 الكبير هناك 15.5 مليار عنصر.

**提示词格式（Prompt Format）。**فسبر هو نموذج المهام المتعددة، من خلال تحديد المهام:

```
<|startoftranscript|><|en|><|transcribe|><|notimestamps|> Hello world.<|endoftext|>
```

- `<|en|>`: لغة标签,标明音频中说的语言──省略它,Whisper 会先检测语言──
- `<|transcribe|>`أو`<|translate|>`: تدوين المهمة, باستخدام لغة المصدر, أو إعادة ترجمة إلى الإنجليزية文本。
- `<|notimestamps|>`: قفز كلمات درجة زمنية, سرعت أسرع

提示词让一个模型执行多种任务――把 `<|en|>`改为 `<|fr|>`لقد تم تحويلها إلى اللغة الفرنسية

**30 秒窗口（30-Second Window）。**جميع المعالجة تم تحديدها على نافذة 30 ثانية،长音频分块،短音频填充── نافذة ليست عملية معالجة أساسية، وهذا هو سبب وجود WhisperX、Whisper-Streaming 和 أسرع-سوسر──

**对数梅尔归一化（Log-Mel Normalization）。** `(log_mel - mean) / std`,统计量来自Whisper 自身训练语料──你*必须*使用Whisper 的预处理(`whisper.audio.log_mel_spectrogram`),而非 `librosa.feature.melspectrogram`.

### 2026 年的变体(المختلفات في 2026)

| 变体 | 参数量 | 延迟（A100） | 词错误率（LibriSpeech-clean） |
|---------|--------|----------------|------------------------|
| Tiny | 3900 万 | 1× 实时 | 5.4% |
| Base | 7400 万 | 1× | 4.1% |
| Small | 2.44 亿 | 1× | 3.0% |
| Medium | 7.69 亿 | 1× | 2.7% |
| Large-v3 | 15.5 亿 | 2× | 1.8% |
| Large-v3-turbo | 8.09 亿 | 8× | 1.58% |
| Whisper-Streaming（2024） | 15.5 亿 | 流式 | 2.0% |

### 微调(التأقلم الجيد)

2026 عام:

1. جمع 10100 小时带对齐转录文本的目标领域音频──
2. استخدام `generate_with_loss`回调的 `transformers.Seq2SeqTrainer`.
3. 参数高效方法: في درجة الاهتمام `q_proj`.`k_proj`.`v_proj`上使用低秩适配(Low-Rank Adaptation,LoRA),GPU نسبة احتياجات الاحتفاظ بالخزانة انخفضت إلى 1/4,WER 代价小于 0.3──
4. لا يوجد سوى 10 ساعات في جهاز التنسيق
5. استخدام فـسـر 自带分词器和提示词格式,绝不替换分词器──

社区结果: باستخدام 20 小时医疗口述微调 متوسط، WER على الكلمات الطبية من 12% 降至 4.5%؛ باستخدام 4 小时冰岛语微调 Turbo، WER من 18% 降至 6%。

```figure
sp-asr-attention
```

## 动手实现(بنيها)

### 第 1 步: مباشرة运行 فيسبر(خطوة 1: تشغيل فيسبر خارج الصندوق)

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

应始终覆盖的关键默认值:`temperature=0.0`(采样默认采用 0.0 → 0.2 → 0.4 ... 的回退链)`condition_on_previous_text=False`(防止级联幻觉) و `no_speech_threshold=0.6`(静音检测)

### 第2 步:长音频分块(خطوة 2: شكل طويل)

```python
# whisperx is the 2026 reference for long-form with word-level timestamps
import whisperx
model = whisperx.load_model("large-v3-turbo", device="cuda", compute_type="float16")
segments = model.transcribe("1hour.mp3", batch_size=16, chunk_size=30)
```

WhisperX 增加了三项功能:(1) Silero 语音活动检测(Voice Activity Detection,VAD)门控,(2) 通过 wav2vec 2.0 做词级对齐,(3) 通过 `pyannote.audio`فعل حديث إنسان منفصلة عن النسخة الإلكترونية.

### 第 3 步:用 LoRA 微调(خطوة 3: ضبط مع LoRA)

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

随后使用标准 Trainer 循环,每 1000 步保存检查点,在留出集上使用词错率(Word Error Rate,WER) 评估──

### 第4 步:查看每层学到了什么(خطوة 4: تحقق ما يتعلمه كل طبقة)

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

باستخدام الحرارة الرسمية المرئية، سترى الحل الخطوة التسجيل المعدات المعدة عندما تشكل على الزاوية على الزاوية.

## 实际应用(استعمل ذلك)

2026 سنة التقنية:

| 情况 | 选择 |
|-----------|------|
| 通用英语、离线 | 通过 `whisperx` 使用 Large-v3-turbo |
| 移动端 / 边缘端 | int8 量化 Whisper-Tiny 或 Moonshine |
| 多语言长音频 | 通过 `whisperx` 使用 Large-v3，加说话人分离 |
| 低资源语言 | 用 LoRA 微调 Medium 或 Turbo |
| 流式（延迟 2 秒） | Whisper-Streaming 或 Parakeet-TDT |
| 词级时间戳 | WhisperX（通过 wav2vec 2.0 强制对齐） |

`faster-whisper`(CTranslate2 后端) هو أسرع CPU + GPU من عام 2026 推理运行时,比原版快4倍,输出相同──

## 2026 سنة لا تزال ستدخل مشكلة الإنتاج ((مشاكل لا تزال تشحن في 2026)

- **静音上产生幻觉文本。**ويشمل بيانات تدريب لغات Whisper 感谢观看!、请订阅!和歌词──调用前始终使用 VAD 门控──
- **`condition_on_previous_text` 级联。**1- حدوث تلوث بعد النوافذ.`False`.
- **短片段填充。**2 ثانية الصوت频充满到30 ثانية بعد ذلك،尾部静音可能触发幻觉──使用 `pad=False`أو فيديو
- **错误的梅尔统计量。**استخدام المكتبة من الميزات المميزة بدلا من النفيس، سوف تظهر الناتج المنتظر تقريبا.`whisper.audio.log_mel_spectrogram`.

## 交付成果(شحن ذلك)

保存为 `outputs/skill-whisper-tuner.md`为给定领域设计 微调或推理流水线

## 练习(تمارين)

1. **简单。**运行 `code/main.py`它对 Whisper 风格提示词分词,计算解码的形状预算,并印打印 10 分钟音频的分块计划──
2. **中等。**إعداد`faster-whisper`, تحويل 10 دقيقة ,播客 , مقارنة مع التحويل الاصطناعي`language="auto"`مع الإجبار`language="en"`.
3. **困难。**استخدام معنى الاعتناق`datasets`, اختيار فسوس غير ماهر في اللغة (((مثلاً أوردو) ، في 2 ساعات على البيانات باستخدام LoRA 微调 两轮, 报告 WER 变化──

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 30 秒窗口（30-Sec Window） | Whisper 的限制 | 硬性输入上限，长音频需分块。 |
| 转录起始（Start-of-Transcript，SOT） | 转录的开头 | `<\|startoftranscript\|>` 启动解码器提示词。 |
| 时间戳词元（Timestamps Token） | 时间对齐 | 每 0.02 秒偏移对应 51k 词表中的一个特殊词元。 |
| Turbo | 快速变体 | 4 层解码器、快 8 倍、WER 退化 <1%。 |
| WhisperX | 长音频封装 | VAD + Whisper + wav2vec 对齐 + 说话人分离。 |
| LoRA 微调（LoRA Fine-Tune） | 高效调优 | 在注意力中加入低秩适配器，训练约 0.3% 参数。 |
| 幻觉（Hallucination） | 静默故障 | Whisper 从噪声或静音生成流畅英语。 |

## 延伸阅读(تعالي القراءة)

- [Radford 等（2022）：Whisper 论文](https://arxiv.org/abs/2212.04356): البناء والتربية المبدئية
- [OpenAI（2024）：Whisper Large-v3-turbo 发布说明](https://github.com/openai/whisper/discussions/2363)4 層解码器 8 倍加速──
- [Bain 等（2023）：WhisperX 论文](https://arxiv.org/abs/2303.00747):长音频、词级对齐和说话的人分离──
- [Systran：faster-whisper 仓库](https://github.com/SYSTRAN/faster-whisper): على أساس CTranslate2,快4 倍。
- [Hugging Face：Whisper 微调教程](https://huggingface.co/blog/fine-tune-whisper): معيار LoRA / 全量微调教程。
