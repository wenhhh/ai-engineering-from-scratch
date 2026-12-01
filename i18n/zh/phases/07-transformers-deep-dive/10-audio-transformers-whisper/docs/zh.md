# 音频变压器:语架构

> 音频是频率随时间变化的图像.

**Type:** Learn
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 7 · 08（编码器—解码器），阶段 7 · 09（ViT）
**Time:** ~45 分钟

## 问题问题问题

之前,最先进的自动语音识别 (自动语音识别,ASR) 意味着WAV2vec 2.0 和 HuBERT:自监督特征提取器加微调输出头──质量高,但数据流水线昂贵,对领域变化脆弱──多语言语音识别需要为各语系单独建模──

语 作出三项选择:

1. **用所有数据训练。**没有使用干净的学术语料,也不需要音标.
2. **单模型多任务。**通过任务词元,联合训练一个解码器完成转录,翻译,语音活动检测,语言识别和时间标注.
3. **标准编码器—解码器 Transformer。**编码器接收对数梅尔频谱图,解码器自归生成文本词元──没有声码器,没有连接主义时序分类(Connectionist Temporal Classification,CTC),也没有隐马尔可夫模型(隐藏的马尔科夫模型,HMM)──

结果是对各种口音,噪音和完全没有干净标签数据的语言都很稳定.

## 概念:概念

![Whisper 流程：音频 → 梅尔频谱 → 编码器 → 解码器 → 文本](../assets/whisper.svg)

### 第1步:重采样与加窗 (步骤1)

频率采样率16kHz,截断或填充到30秒.

### 第2步:卷积前端(步骤2 卷积干)

两个卷积核为3、步幅为2的Conv1D层将减少3000至1,500──序列长度减半,参数增加不多──

### 第3步:编码器(步3 编码器)

24 层(大版本) 变压器编码器处理 1,500 个时间步,使用正弦位置编码、自注意力和 GELU FFN,产生 1,500 × 1,280 隐藏状态──

### 第4步:解码器(步4 解码器)

24 层变压器 解码器自归输出词元――其字节对编码(Byte Pair Encoding,BPE) 词表是GPT-2 词表的超集,加入少量音频专用特殊词元――

### 第5步:任务词元(步5 任务代币)

解码器提示词以控制词元开头,告诉模型要做什么:

```
<|startoftranscript|>  <|en|>  <|transcribe|>  <|0.00|>
```

或是:

```
<|startoftranscript|>  <|fr|>  <|translate|>   <|0.00|>
```

模型根据这一约定训练,通过前控制任务――相当于2026年指令微调,但应用于语音――

### 第6步:输出 (输出)

使用宽度 5 的束搜索及对数概率值──没有`<|notimestamps|>`词元时,按音频每0.02秒的粒度预测时间──

### 语 规模(语大小)

| 模型 | 参数 | 层数 | d_model | 头数 | 显存（fp16） |
|-------|--------|--------|---------|-------|-------------|
| Tiny | 39M | 4 | 384 | 6 | ~1 GB |
| Base | 74M | 6 | 512 | 8 | ~1 GB |
| Small | 244M | 12 | 768 | 12 | ~2 GB |
| Medium | 769M | 24 | 1024 | 16 | ~5 GB |
| Large | 1550M | 32 | 1280 | 20 | ~10 GB |
| Large-v3 | 1550M | 32 | 1280 | 20 | ~10 GB |
| Large-v3-turbo | 809M | 32 | 1280 | 20 | ~6 GB（4 层解码器） |

由于这种速度提升使"语"成为2026年实时语音智能体的默认方案.

### 语 不做什么(语不做什么)

- 不做说话的人分离(日记,即谁在说话),需要搭配笔记.
- 由于窗户固定为30秒.`faster-whisper`,我知道.`WhisperX`通过语音活动检测 (VAD) 和重叠窗口补上流式能力.
- 实际上,由于转录人类语音很少需要长距离下文,因此无法获得超过30秒的长度下文.

### 现在,我们在这个地方.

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

## 动手实现(建立它)

参见`code/main.py`我们不训练语,而是构建了数个频谱流水线和任务词元提示格式化器.

### 第1步:合成音频(第一步:合成音频)

产成1秒,440Hz的正弦波,采样率16kHz,共16000个样本.

### 第2步:简化对数量梅尔频谱图(第2步:日志-梅尔谱图 (简化))

完整梅尔频谱需要快速里叶变换(Fast Fourier Transform,FFT) ──这里使用简化的分与逐个能量版本,不依赖`librosa`即可展示流程:

```python
def frame_signal(x, frame_size=400, hop=160):
    frames = []
    for start in range(0, len(x) - frame_size + 1, hop):
        frames.append(x[start:start + frame_size])
    return frames
```

长度25 ms,移动10 ms,与Whisper加窗一致──教学上使用逐个能量代替梅尔频带──

### 第3步:填充到30秒

语总是处理30秒分块,将频谱图填充或截断到3000.

### 第4步:构建提示词元(步骤4:构建提示代币)

```python
def whisper_prompt(lang="en", task="transcribe", timestamps=True):
    tokens = ["<|startoftranscript|>", f"<|{lang}|>", f"<|{task}|>"]
    if not timestamps:
        tokens.append("<|notimestamps|>")
    return tokens
```

这就是所有任务控制接口:4个词元前.

## 实际应用 (使用它)

```python
import whisper
model = whisper.load_model("large-v3-turbo")
result = model.transcribe("meeting.wav", language="en", task="transcribe")
print(result["text"])
print(result["segments"][0]["start"], result["segments"][0]["end"])
```

更多快速兼容的OpenAI版本:

```python
from faster_whisper import WhisperModel
model = WhisperModel("large-v3-turbo", compute_type="int8_float16")
segments, info = model.transcribe("meeting.wav", vad_filter=True)
for s in segments:
    print(f"{s.start:.2f} - {s.end:.2f}: {s.text}")
```

**2026 年何时选择 Whisper：**

- 单模型多语言ASR──
- 对于杂,多样音频进行稳健转录.
- 研究/原型ASR,最快的起点.

**何时选择其他方案：**

- 边缘端超低延迟流式处理:同等质量下月光 优于语
- 需要 <200 ms 的实时对话 AI:使用专用流式ASR
- 说话人分离: 低声 不支持,需要附加笔记.

## 交付成果(发送它)

参见`outputs/skill-asr-configurator.md`△该技能为新语音应用选择ASR模型、解码参数与预处理流水线――

## 练习(练习)

1. **简单。**运行`code/main.py`△确认16kHz、1秒信号在10ms 移下约100;30秒约3,000──
2. **中等。**用`numpy.fft`构建完整对数量频谱图――验证 80 个数量频带在数值差异内与`librosa.feature.melspectrogram(n_mels=80)`一致的.
3. **困难。**实现流式推理:音频按10秒窗口,2秒重叠分块,逐块运行 语,再合并转录――在5分钟播客样本上测量对单次处理的词错率――

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [Radford 等（2022）：通过大规模弱监督实现稳健语音识别（Robust Speech Recognition via Large-Scale Weak Supervision）](https://arxiv.org/abs/2212.04356)语论文:
- [OpenAI Whisper 仓库](https://github.com/openai/whisper)参考代码与模型权重――阅读`whisper/model.py`约400行即可从头到尾了解Conv1D前端编码器和编码器.
- [OpenAI Whisper：`whisper/decoding.py`](https://github.com/openai/whisper/blob/main/whisper/decoding.py)五六步的束搜索与任务词元逻辑在此,500 行,可完整阅读.
- [Baevski 等（2020）：wav2vec 2.0：语音表示自监督学习框架（wav2vec 2.0: A Framework for Self-Supervised Learning of Speech Representations）](https://arxiv.org/abs/2006.11477)某些场景中,仍提供最先进的特征.
- [SYSTRAN/faster-whisper](https://github.com/SYSTRAN/faster-whisper)产品封装,比参考实现快4倍
- [Jia 等（2024）：Moonshine：面向实时转录与语音命令的语音识别（Moonshine: Speech Recognition for Live Transcription and Voice Commands）](https://arxiv.org/abs/2410.15608):2024 年边缘友好的ASR,形态类似于语,但更小.
- [HuggingFace 博客：使用 Transformers 微调 Whisper 实现多语言 ASR（Fine-Tune Whisper For Multilingual ASR with Transformers）](https://huggingface.co/blog/fine-tune-whisper)典型微调配方,包括梅尔频谱预处理器和词元时间处理.
- [HuggingFace 的 `modeling_whisper.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/models/whisper/modeling_whisper.py)编码器,解码器,交叉注意力,生成),对应本课架构图.
