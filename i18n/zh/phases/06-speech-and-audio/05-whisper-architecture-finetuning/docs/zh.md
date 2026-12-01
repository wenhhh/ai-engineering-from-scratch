# 语:架构与微调语 建筑与精细调节)

> 微笑是窗口30秒的变压器编码器解码器,在68万小时多语言弱监督音频文本对上训练――一个架构支持多项任务,在99种语言表现稳健,是2026年参考自动语音识别模型――

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 04（自动语音识别），阶段 5 · 10（注意力），阶段 7 · 05（完整 Transformer）
**Time:** ~75 分钟

## 问题问题问题

开通AI于2022年9月发布Whisper,这是首个自动语音识别系统,以现成工具形式交付的自动语音识别系统. 开通AI的模型:输入音频,获得文本,支持99种语言,耐噪声,还能在笔记本电脑上运行. 到2024年,开通AI已经推出了Large-v3和Turbo. 到2026年,从播客转录,语音助手到YouTube字幕,Whisper 都是默认基线.

但你不能永远把语当成黑箱流水线――领域偏移会使它失效:技术术语、说话人口音、专名词、短片段和静音都可能出问题――你需要知道:

1. 它的内部是什么?
2. 如何正确输入分块、流式或长音频──
3. 需要微调的时间以及如何微调的时间.

## 概念:概念

![Whisper 编码器–解码器、任务、分块推理与微调](../assets/whisper.svg)

**架构（Architecture）。**标准变压器 编码器 解码器

- 输入30秒对数码的频率图,80维米尔特征,10 ms 移 →3000 ──较短片段补零,较长片段分块──
- 编码器:卷积降采样(步幅2)加 `N`个变压器块──大型v3 为32层,1280维,20个头──
- 解码器:`N`个变压器块,包含因子自注意和对编码器输出交叉注意,大小与编码器相同.
- 输出:在包含51,865个词元的词表上生成字节对编码 (BPE) 词元.

大v3有1550亿参数――Turbo将解码器从32层减至4层,延迟缩短8倍,词错率退化不到1%――

**提示词格式（Prompt Format）。**语是多任务模型,通过解码器提示词中的特殊词元控制任务:

```
<|startoftranscript|><|en|><|transcribe|><|notimestamps|> Hello world.<|endoftext|>
```

- `<|en|>`语标签,标明音频中说的语言──省略它,语 会先检测语言──
- `<|transcribe|>`或`<|translate|>`任务标签,用源语言转录语音,或将其翻译为英语文本.
- `<|notimestamps|>`跳过词级时间,速度更快.

提示词让一个模型执行多种任务.`<|en|>`改为`<|fr|>`现在,它已经转录到法语.

**30 秒窗口（30-Second Window）。**所有处理都固定在30秒窗口上,长音频分块,短音频填充.窗口并非原生流式处理,这就是WhisperX、Whisper-Streaming 和更快的语存在的原因.

**对数梅尔归一化（Log-Mel Normalization）。** `(log_mel - mean) / std`统计量来自语料――你*必须*使用语的预处理(`whisper.audio.log_mel_spectrogram`),而非`librosa.feature.melspectrogram`,我知道.

### 2026 年的变体 (变体)

| 变体 | 参数量 | 延迟（A100） | 词错误率（LibriSpeech-clean） |
|---------|--------|----------------|------------------------|
| Tiny | 3900 万 | 1× 实时 | 5.4% |
| Base | 7400 万 | 1× | 4.1% |
| Small | 2.44 亿 | 1× | 3.0% |
| Medium | 7.69 亿 | 1× | 2.7% |
| Large-v3 | 15.5 亿 | 2× | 1.8% |
| Large-v3-turbo | 8.09 亿 | 8× | 1.58% |
| Whisper-Streaming（2024） | 15.5 亿 | 流式 | 2.0% |

### 微调(精细调节)

2026 年标准流程:

1. 收集 10100 小时带对齐转录文本的目标领域音频──
2. 使用带`generate_with_loss`回调的`transformers.Seq2SeqTrainer`,我知道.
3. 参数高效方法:在注意力层的`q_proj`,我知道.`k_proj`,我知道.`v_proj`上使用低秩适配(低级适应,LoRA),GPU内存需求降至1/4,WER 代价小于0.3──
4. 只有微调解码器.
5. 使用 语自带分词器和提示词格式,绝不替换分词器──

社区结果:用20小时医疗口述微调中,医疗词汇上的WER从12%降至4.5%;用4小时冰岛语微调Turbo,WER从18%降至6%──

```figure
sp-asr-attention
```

## 动手实现(建立它)

### 第1步:直接运行 语(第一步:运行 语从盒子里)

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

应始终覆盖的关键默认值:`temperature=0.0`(采样默认采用0.0 → 0.2 → 0.4 ... 的回退链)`condition_on_previous_text=False`防止级联幻觉`no_speech_threshold=0.6`现在,我知道.

### 第2步:长音频分块(步骤2:长形的碎片)

```python
# whisperx is the 2026 reference for long-form with word-level timestamps
import whisperx
model = whisperx.load_model("large-v3-turbo", device="cuda", compute_type="float16")
segments = model.transcribe("1hour.mp3", batch_size=16, chunk_size=30)
```

微声X 增加了三项功能:(1) Silero 语音活动检测(声活动检测,VAD)门控,(2) 通过 wav2vec 2.0 做词级对齐,(3) 通过 通过`pyannote.audio`作为一个"人分离"的工具,

### 第3步:用LoRA微调(步骤3:细调用LoRA)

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

随后使用标准训练者循环,每1000步保存检查点,在留出集上使用词错率,WER) 评估──

### 第四步:查看每层学到了什么?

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

用热力图可视化,你会看到解码步骤扫描编码器时形成对角线对齐.

## 实际应用 (使用它)

2026 年技术:

| 情况 | 选择 |
|-----------|------|
| 通用英语、离线 | 通过 `whisperx` 使用 Large-v3-turbo |
| 移动端 / 边缘端 | int8 量化 Whisper-Tiny 或 Moonshine |
| 多语言长音频 | 通过 `whisperx` 使用 Large-v3，加说话人分离 |
| 低资源语言 | 用 LoRA 微调 Medium 或 Turbo |
| 流式（延迟 2 秒） | Whisper-Streaming 或 Parakeet-TDT |
| 词级时间戳 | WhisperX（通过 wav2vec 2.0 强制对齐） |

`faster-whisper`转换2后端) 是2026年最快的CPU+GPU 推理运行时,比原版快4倍,输出相同.

## 2026年仍将进入生产问题 (陷在2026年仍将出现)

- **静音上产生幻觉文本。**语的字幕训练数据包括谢观看!、请订阅!和歌词――调用前始终使用 VAD门控――
- **`condition_on_previous_text` 级联。**经过一次幻觉会污染后续窗口,除非需要跨块流性,否则设为`False`,我知道.
- **短片段填充。**尾部静音可能触发幻觉――使用 `pad=False`或是有所控制.
- **错误的梅尔统计量。**使用图书馆的特征而不是语的,会产生近似随机输出.`whisper.audio.log_mel_spectrogram`,我知道.

## 交付成果(发送它)

保存为`outputs/skill-whisper-tuner.md`◎为特定领域设计 微调或推理流水线──

## 练习(练习)

1. **简单。**运行`code/main.py`△它对 微笑 风格提示词分词,计算解码的形状预算,并打印 10 分钟音频的分块计划──
2. **中等。**装备`faster-whisper`转录10分钟播客,与人工转录比较 WER.`language="auto"`与强制`language="en"`,我知道.
3. **困难。**使用拥抱脸的`datasets`选择 微调 平均 两轮,报告 WER 变化──

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 30 秒窗口（30-Sec Window） | Whisper 的限制 | 硬性输入上限，长音频需分块。 |
| 转录起始（Start-of-Transcript，SOT） | 转录的开头 | `<\|startoftranscript\|>` 启动解码器提示词。 |
| 时间戳词元（Timestamps Token） | 时间对齐 | 每 0.02 秒偏移对应 51k 词表中的一个特殊词元。 |
| Turbo | 快速变体 | 4 层解码器、快 8 倍、WER 退化 <1%。 |
| WhisperX | 长音频封装 | VAD + Whisper + wav2vec 对齐 + 说话人分离。 |
| LoRA 微调（LoRA Fine-Tune） | 高效调优 | 在注意力中加入低秩适配器，训练约 0.3% 参数。 |
| 幻觉（Hallucination） | 静默故障 | Whisper 从噪声或静音生成流畅英语。 |

## 延伸阅读(进一步阅读)

- [Radford 等（2022）：Whisper 论文](https://arxiv.org/abs/2212.04356)基本结构与训练方案
- [OpenAI（2024）：Whisper Large-v3-turbo 发布说明](https://github.com/openai/whisper/discussions/2363)解码器, 快速8倍
- [Bain 等（2023）：WhisperX 论文](https://arxiv.org/abs/2303.00747)长音频、词级对齐和说话的人分离──
- [Systran：faster-whisper 仓库](https://github.com/SYSTRAN/faster-whisper)基于CTranslate2,快4倍.
- [Hugging Face：Whisper 微调教程](https://huggingface.co/blog/fine-tune-whisper)标准 LoRA / 全量微调教程──
