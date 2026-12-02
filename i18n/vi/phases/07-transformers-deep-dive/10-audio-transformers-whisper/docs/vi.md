# 音频 Transformer:Whisper 架构(Audio Transformers  Whisper Architecture)

> 音频是频率随时间变化的图像── sussur就像读梅尔频谱图并以文字回应的 ViT──

**Type:** Learn
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 7 · 08（编码器—解码器），阶段 7 · 09（ViT）
**Time:** ~45 分钟

## 问题(Vấn đề)

Whisper, OpenAI, Radford, và những người khác (2022), trước đây, tiên tiến nhất tự động nhận dạng ngôn ngữ (Automatic Speech Recognition, ASR) có nghĩa là wav2vec 2.0 và HuBERT: tự giám sát đặc điểm提取器加微调输出头── chất lượng cao, nhưng dữ liệu lưu thông đắt tiền, đối với khu vực thay đổi yếu kém──多语言语音识别需要为各语系单独建模──

Nhầm lên 作出三项选择:

1. **用所有数据训练。**Từ internet thu thập trên 97 ngôn ngữ 680.000 小时弱标注音频── không sử dụng các thuật ngữ, cũng không cần các nhãn âm──
2. **单模型多任务。**通过任务词元,联合训练一个解码器完成转录、翻译、语音活动检测、语言识别和时间标注──
3. **标准编码器—解码器 Transformer。**编码器接收对数梅尔频谱图,解码器自归生成文本词元──没有声码器,没有连接主义时序分类(Connectionist Temporal Classification,CTC),也没有隐马尔可夫模型(Hidden Markov Model,HMM)。

Kết quả là Whisper large-v3 đối với nhiều giọng nói, tiếng ồn và hoàn toàn không có sạch.

## 概念(The Concept)

![Whisper 流程：音频 → 梅尔频谱 → 编码器 → 解码器 → 文本](../assets/whisper.svg)

### 第 1 步:重采样与加窗(Bước 1  mẫu lại + cửa sổ)

音频采样率 16 kHz, cắt hoặc lấp đầy đến 30 giây.

### 第 2 步:卷积前端(Step 2  con trói xoắn)

Hai khối lượng hạt nhân có 3 ̊ bước幅 2 của Conv1D 层 sẽ giảm 3.000  xuống còn 1.500 ̊.

### 第 3 步:编码器(Step 3  encoder)

24 层(lớn 版本)Transformer 编码器 xử lý 1.500 个时间步, sử dụng 弦位置编码、自注意力和 GELU FFN, tạo ra 1.500 × 1.280 隐藏状态──

### 第 4 步:解码器(Bước 4  decoder)

24 层 Transformer 解码器自归输出词元──其字节对编码(Byte Pair Encoding,BPE)词表是GPT-2 词表的超集,加入少量音频专用特殊词元──

### 第 5 步: nhiệm vụ词元(Step 5  task tokens)

解码器提示词以控制词元开头, nói với mô hình phải làm gì:

```
<|startoftranscript|>  <|en|>  <|transcribe|>  <|0.00|>
```

Hoặc:

```
<|startoftranscript|>  <|fr|>  <|translate|>   <|0.00|>
```

模型根据这个约定训练,通过前控制任务──相当于2026年指令微调,但应用于语音──

### 第 6 步:输出(Stage 6  output)

Sử dụng độ rộng 5 ơng tìm kiếm及 đối với số tỷ lệ tỷ lệ ≠ ≠ ≠`<|notimestamps|>`词元时,按音频每0.02秒的粒度预测时间──

### Whisper 规模(Tầm kích thước)

| 模型 | 参数 | 层数 | d_model | 头数 | 显存（fp16） |
|-------|--------|--------|---------|-------|-------------|
| Tiny | 39M | 4 | 384 | 6 | ~1 GB |
| Base | 74M | 6 | 512 | 8 | ~1 GB |
| Small | 244M | 12 | 768 | 12 | ~2 GB |
| Medium | 769M | 24 | 1024 | 16 | ~5 GB |
| Large | 1550M | 32 | 1280 | 20 | ~10 GB |
| Large-v3 | 1550M | 32 | 1280 | 20 | ~10 GB |
| Large-v3-turbo | 809M | 32 | 1280 | 20 | ~6 GB（4 层解码器） |

Large-v3-turbo(2024) sẽ giải mã từ 32 tầng giảm xuống 4 tầng。解码快 8 倍,词错率(Word Error Rate,WER) giảm thiểu 1 点──

### Whisper 不做什么(Điều Whisper không làm)

- Không làm nói chuyện người chia rẽ (Diarization,即谁在说话), cần phải kết hợp với note piano.
- Không sinh support thực thời gian xử lý, vì cửa sổ cố định trong 30 giây.`faster-whisper``WhisperX`(VAD) với khả năng xếp chồng cửa sổ补上流式能力──
- Không sử dụng phần bên ngoài của khối lượng không thể đạt được hơn 30 giây dài trên văn bản.

### 2026 年格局(2026 cảnh quan)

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

## 动手实现(Construit It)

参见 `code/main.py`Chúng tôi không luyện tập Phầm phầm, mà xây dựng các hệ thống truyền thông và các mô hình mô hình nhiệm vụ.

### 第 1 步:合成音频(Bước 1: tổng hợp âm thanh)

生成 1 秒、440 Hz của sóng âm, tỷ lệ lấy 16 kHz, có 16.000 个样本.

### 第 2 步:简化对数梅尔频谱图(Step 2: log-mel quang phổ (đơn giản hóa))

完整梅尔频谱需要快速里叶变换(Fast Fourier Transform,FFT) ・・・这里使用简化的分与逐能量版本,不依赖 `librosa`Trình trình trình bày:

```python
def frame_signal(x, frame_size=400, hop=160):
    frames = []
    for start in range(0, len(x) - frame_size + 1, hop):
        frames.append(x[start:start + frame_size])
    return frames
```

长 25 ms,移 10 ms,与Whisper加窗一致──教学上用逐能量代替梅尔频带──

### 第 3 步:填充到30秒(步 3: pad đến 30 giây)

Whisper 始终处理 30秒分块, sẽ tấp đầy hoặc cắt thành 3.000 ──

### 第 4 步:构建提示词元(Bước 4: xây dựng các token prompt)

```python
def whisper_prompt(lang="en", task="transcribe", timestamps=True):
    tokens = ["<|startoftranscript|>", f"<|{lang}|>", f"<|{task}|>"]
    if not timestamps:
        tokens.append("<|notimestamps|>")
    return tokens
```

Đó là toàn bộ nhiệm vụ kiểm soát giao tiếp:

## 实际应用( Sử dụng nó)

```python
import whisper
model = whisper.load_model("large-v3-turbo")
result = model.transcribe("meeting.wav", language="en", task="transcribe")
print(result["text"])
print(result["segments"][0]["start"], result["segments"][0]["end"])
```

Hơn nhanh hơn và兼容 phiên bản của OpenAI:

```python
from faster_whisper import WhisperModel
model = WhisperModel("large-v3-turbo", compute_type="int8_float16")
segments, info = model.transcribe("meeting.wav", vad_filter=True)
for s in segments:
    print(f"{s.start:.2f} - {s.end:.2f}: {s.text}")
```

**2026 年何时选择 Whisper：**

- 单模型多语言 ASR──
- Chuyển đổi âm thanh ổn định
- Nghiên cứu/ nguyên mẫu ASR, điểm khởi đầu nhanh nhất.

**何时选择其他方案：**

- 边缘端超低延迟流式处理:同等质量下 Moonshine 优于 Whisper。
- 需要 <200 ms 的实时对话 AI: sử dụng chuyên dụng流式 ASR。
- Nói chuyện với người khác: Nhầm không ủng hộ, cần thêm ghi chú.

## 交付成果(Ship It)

参见 `outputs/skill-asr-configurator.md`◊ Đây là một kỹ năng cho ứng dụng mới của ASR 模型、解码参数与预处理流水线──

## 练习(Các bài tập)

1. **简单。**运行 `code/main.py`❖ xác nhận 16 kHz、1 giây tín hiệu trong 10 ms 移下约100 ;30秒约3000 。
2. **中等。**用 `numpy.fft`构建完整对数量频谱图――验证 80 个数量频带在数值差内与`librosa.feature.melspectrogram(n_mels=80)`Một chiều.
3. **困难。**实现流式推理:音频按10秒窗口、2秒重叠分块,逐块运行 语,再合并转录──在5分钟播客样本上测量对单次处理的词错率──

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

## 延伸阅读(Vì tiếp tục đọc)

- [Radford 等（2022）：通过大规模弱监督实现稳健语音识别（Robust Speech Recognition via Large-Scale Weak Supervision）](https://arxiv.org/abs/2212.04356):Whisper 论文。
- [OpenAI Whisper 仓库](https://github.com/openai/whisper): Reference code and model权重──阅读 `whisper/model.py`, khoảng 400 行 là có thể từ đầu đến cuối hiểu Conv1D trước cuối 编码器 và 编码器.
- [OpenAI Whisper：`whisper/decoding.py`](https://github.com/openai/whisper/blob/main/whisper/decoding.py):第56 步的束搜索与任务词元逻辑在此,500 行,可完整阅读──
- [Baevski 等（2020）：wav2vec 2.0：语音表示自监督学习框架（wav2vec 2.0: A Framework for Self-Supervised Learning of Speech Representations）](https://arxiv.org/abs/2006.11477): trước, trong một số trường hợp vẫn cung cấp các đặc điểm tiên tiến nhất.
- [SYSTRAN/faster-whisper](https://github.com/SYSTRAN/faster-whisper): sản xuất封装,比参考实现快4倍
- [Jia 等（2024）：Moonshine：面向实时转录与语音命令的语音识别（Moonshine: Speech Recognition for Live Transcription and Voice Commands）](https://arxiv.org/abs/2410.15608):2024 边缘友好的ASR,形态类似于 sussur nhưng更小──
- [HuggingFace 博客：使用 Transformers 微调 Whisper 实现多语言 ASR（Fine-Tune Whisper For Multilingual ASR with Transformers）](https://huggingface.co/blog/fine-tune-whisper): điển hình: bộ xử lý, bao gồm:
- [HuggingFace 的 `modeling_whisper.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/models/whisper/modeling_whisper.py): hoàn chỉnh thực hiện(编码器、解码器、交叉注意力、生成), đối phó với
