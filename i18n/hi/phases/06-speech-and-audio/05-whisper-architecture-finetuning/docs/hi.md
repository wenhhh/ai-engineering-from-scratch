# विस्फोरः架构与微调(विस्फोर  वास्तुकला और ठीक-ठीक)

> विस्पर एक 30 सेकंड का विंडो है ट्रांसफार्मर 编码器 解码器, 680000 घंटे में अधिक भाषा कमजोर निगरानी音频文本对上训练── एक संरचना समर्थन बहु परियोजनाओं, 99 भाषाओं पर प्रदर्शन स्थिर, 2026 के लिए संदर्भ स्वचालित भाषा पहचान मॉडल──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 04（自动语音识别），阶段 5 · 10（注意力），阶段 7 · 05（完整 Transformer）
**Time:** ~75 分钟

## 问题(प्रश्न)

OpenAI ने सितंबर 2022 में Whisper जारी किया, यह पहले स्वचालित ध्वनि पहचान (Automatic Speech Recognition, ASR) मॉडल है जो कि सामान्य रूप से मौजूदा उपकरण के रूप में दिया गया हैः输入音频、获得文本,支持99种语言、耐受噪音,还能在笔记本电脑上运行── 2024 तक, OpenAI ने Large-v3 和 Turbo लॉन्च किया है; 2026 तक,播客转录、语音助手到YouTube 字幕,Whisper 都是默认基线──

लेकिन आप हमेशा के लिए विस्पर को ब्लैक बॉक्स में नहीं रख सकते हैं। क्षेत्र की विचलन इसे विफल कर देगी।

1. यह अंदर क्या है
2. 如何正确输入分块、流式或长音频──
3. किस समय आवश्यक है, तथा किस प्रकार आवश्यक है।

## 概念(कन्सेप्ट)

![Whisper 编码器–解码器、任务、分块推理与微调](../assets/whisper.svg)

**架构（Architecture）。**标准 ट्रांसफार्मर 编码器 解码器──

- 输入:30 सेकंड से अधिक मेल की संख्या,80 维梅尔特征,10 ms 移 → 3000 ──较短片段补零,较长片段分块──
- 编码器:卷积降采样(步幅 2)加 `N`个 ट्रांसफार्मर 块──Large-v3 为 32 层、1280 维、20 个头──
- 解码器:`N`个 ट्रांसफार्मर 块, जिसमें कारक स्वयं ध्यान और कोडर पर आउटपुट के पारस्परिक ध्यान शामिल है, आकार कोडर के समान है
- 输出:在包含 51,865 个词元的词表上生成字节对编码(बाइट-पैर एन्कोडिंग,BPE)词元。

बड़े-v3 में 15.5 अरब पैरामीटर हैं। टर्बो डिलीटर्स को 32 लेयर से घटाकर 4 लेयर कर देगा।

**提示词格式（Prompt Format）。**विस्पर है मल्टी टास्क मॉडल, के माध्यम से

```
<|startoftranscript|><|en|><|transcribe|><|notimestamps|> Hello world.<|endoftext|>
```

- `<|en|>`भाषाः भाषा标签,标明音频中说的语言──省略它,Whisper 会先检测语言──
- `<|transcribe|>`या `<|translate|>`:任务标签,用源语言转录语音,或将其翻译为英语文本──
- `<|notimestamps|>`: कूदती हुई शब्द श्रेणी समय, गति अधिक तेजी से

提示词让一个模型执行多种任务――把 `<|en|>`改为 `<|fr|>`, यह फ्रेंच में अनुवादित किया गया है.

**30 秒窗口（30-Second Window）。**सभी प्रसंस्करण 30 सेकंड विंडो पर फिक्स्ड हैं,长音频分块,短音频填充── विंडो मूल रूप से प्रसंस्करण नहीं है, यही कारण है कि WhisperX、Whisper-Streaming 和 faster-whisper 存在──

**对数梅尔归一化（Log-Mel Normalization）。** `(log_mel - mean) / std`,统计量来自 Whisper 自身训练语料──你*必须*使用 Whisper 的预处理(`whisper.audio.log_mel_spectrogram`),而非 `librosa.feature.melspectrogram`

### 2026 साल की परिवर्तन (वर्ग)

| 变体 | 参数量 | 延迟（A100） | 词错误率（LibriSpeech-clean） |
|---------|--------|----------------|------------------------|
| Tiny | 3900 万 | 1× 实时 | 5.4% |
| Base | 7400 万 | 1× | 4.1% |
| Small | 2.44 亿 | 1× | 3.0% |
| Medium | 7.69 亿 | 1× | 2.7% |
| Large-v3 | 15.5 亿 | 2× | 1.8% |
| Large-v3-turbo | 8.09 亿 | 8× | 1.58% |
| Whisper-Streaming（2024） | 15.5 亿 | 流式 | 2.0% |

### 微调(फाइन-ट्यूनिंग)

2026 के मानक प्रवाहः

1. 收集 10100 小时带对齐转录文本的目标领域音频──
2. उपयोग `generate_with_loss` 回调 的`transformers.Seq2SeqTrainer`
3. 参数高效方法: ध्यान स्तर में `q_proj``k_proj``v_proj`上使用低秩适配(Low-Rank Adaptation,LoRA),GPU内存需求降至1/4,WER 代价小于0.3──
4. आंकड़े कम हैं 10 小时时结编码器, केवल लघु调解码器
5. प्रयोग Whisper 自带分词器和提示词格式,绝不替换分词器──

社区结果: 20 小时医疗口述微调 मध्यम, चिकित्सा词汇 पर WER 12% से घटकर 4.5%; 4 小时冰岛语微调 टर्बो,WER 18% से घटकर 6%──

```figure
sp-asr-attention
```

## 动手实现(यह निर्माण)

### 第 1 步:直接运行 विस्पर(चरण 1: बॉक्स से बाहर विस्पर चलाएं)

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

应始终覆盖的关键默认值:`temperature=0.0`(采样默认采用 0.0 → 0.2 → 0.4 ... 的回退链)`condition_on_previous_text=False`(防止级联幻觉) तथा`no_speech_threshold=0.6`(静音检测)

### 第 2 步:长音频分块(चरण 2: टुकड़ा-लंबा-रूप)

```python
# whisperx is the 2026 reference for long-form with word-level timestamps
import whisperx
model = whisperx.load_model("large-v3-turbo", device="cuda", compute_type="float16")
segments = model.transcribe("1hour.mp3", batch_size=16, chunk_size=30)
```

WhisperX 增加了三项功能:(1) Silero 语音活动检测(Voice Activity Detection,VAD)门控,(2) 通过 wav2vec 2.0 做词级对齐,(3) 通过`pyannote.audio`                                                                                                                                                                                                                                                              

### 第 3 步:用 LoRA 微调(चरण 3: LoRA के साथ बारीक-ट्यून)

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

 तब मानक ट्रेनर 循环, प्रति 1000 步保存检查点,在留出集上使用词错率,WER) मूल्यांकन──

### 第4 步:查看每层学到了什么(चरण 4: प्रत्येक परत क्या सीखती है का निरीक्षण करें)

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

इस प्रकार, आप एक शब्द के लिए एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक शब्द के रूप में एक रूप में एक शब्द को परिभाषित किया है।

## 实际应用(इसे उपयोग करें)

2026 साल की तकनीक:

| 情况 | 选择 |
|-----------|------|
| 通用英语、离线 | 通过 `whisperx` 使用 Large-v3-turbo |
| 移动端 / 边缘端 | int8 量化 Whisper-Tiny 或 Moonshine |
| 多语言长音频 | 通过 `whisperx` 使用 Large-v3，加说话人分离 |
| 低资源语言 | 用 LoRA 微调 Medium 或 Turbo |
| 流式（延迟 2 秒） | Whisper-Streaming 或 Parakeet-TDT |
| 词级时间戳 | WhisperX（通过 wav2vec 2.0 强制对齐） |

`faster-whisper`(CTranslate2 后端) 2026 वर्ष का सबसे तेज CPU+GPU 推理运行时,比原版快4倍,输出相同──

## 2026 साल में उत्पादन में समस्याएं आएंगी (जिसमें 2026 में भी समस्याएं आएंगी)

- **静音上产生幻觉文本。**विस्पर के लेख प्रशिक्षण डेटा में शामिल हैं 感谢观看!、请订阅!和歌词──调用前始终使用 VAD门控──
- **`condition_on_previous_text` 级联。**एक बार दर्शन में प्रदूषण के बाद की खिड़की`False`
- **短片段填充。**2 सेकंड में ध्वनि भरें 30 सेकंड बाद,尾部静音可能触发幻觉──使用 `pad=False`या VAD 门控──
- **错误的梅尔统计量。**प्रयोग पुस्तकालय के मेल लक्षण और न कि चुप्पी के, उत्पन्न होगा लगभग यादृच्छिक के आउटपुट.`whisper.audio.log_mel_spectrogram`

## 交付成果(जहाज यह)

保存为 `outputs/skill-whisper-tuner.md`                                                                                                                                                                                                                                                              

## 练习(अनुশীলन)

1. **简单。**运行 `code/main.py` यह विस्पर 风格提示词分词,计算解码的形状预算,并印打印 10 分钟音频的分块计划──
2. **中等。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `faster-whisper`, ट्रांसक्रिप्शन 10 मिनट播客, कृत्रिम ट्रांसक्रिप्शन के साथ तुलना WER 尝试`language="auto"`बाध्यता के साथ`language="en"`
3. **困难。** `datasets`, चुनें चुप्पी न擅长的语言(如乌尔都语),在 2 小时数据上使用 LoRA 微调 两轮,报告 WER 变化──

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 30 秒窗口（30-Sec Window） | Whisper 的限制 | 硬性输入上限，长音频需分块。 |
| 转录起始（Start-of-Transcript，SOT） | 转录的开头 | `<\|startoftranscript\|>` 启动解码器提示词。 |
| 时间戳词元（Timestamps Token） | 时间对齐 | 每 0.02 秒偏移对应 51k 词表中的一个特殊词元。 |
| Turbo | 快速变体 | 4 层解码器、快 8 倍、WER 退化 <1%。 |
| WhisperX | 长音频封装 | VAD + Whisper + wav2vec 对齐 + 说话人分离。 |
| LoRA 微调（LoRA Fine-Tune） | 高效调优 | 在注意力中加入低秩适配器，训练约 0.3% 参数。 |
| 幻觉（Hallucination） | 静默故障 | Whisper 从噪声或静音生成流畅英语。 |

## 延伸阅读( आगे पढ़ना)

- [Radford 等（2022）：Whisper 论文](https://arxiv.org/abs/2212.04356): मूल संरचना एवं प्रशिक्षण कार्यक्रम
- [OpenAI（2024）：Whisper Large-v3-turbo 发布说明](https://github.com/openai/whisper/discussions/2363)4 层解码器, 8 倍加速.
- [Bain 等（2023）：WhisperX 论文](https://arxiv.org/abs/2303.00747):长音频、词级对齐和说话的人分离──
- [Systran：faster-whisper 仓库](https://github.com/SYSTRAN/faster-whisper): आधारित CTranslate2,快4 倍。
- [Hugging Face：Whisper 微调教程](https://huggingface.co/blog/fine-tune-whisper): मानक लोरा / 全量微调教程──
