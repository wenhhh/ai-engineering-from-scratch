---
id: asr-whisper
title: 语音识别与 Whisper
code: SR
subtitle: 实现 CTC 解码、运行并微调 Whisper、接入 VAD 门禁，并交付 WAV 转字幕流水线。
hue: 265
sources: phases/06-speech-and-audio/04-speech-recognition-asr, phases/06-speech-and-audio/05-whisper-architecture-finetuning, phases/07-transformers-deep-dive/10-audio-transformers-whisper, phases/06-speech-and-audio/14-voice-activity-detection-turn-taking, projects/voice-note-transcriber-pipeline
source_hash: e022cf952606f0ed
---

## 代码常用操作
type: task-table
from: phases/06-speech-and-audio/04-speech-recognition-asr/code/main.py, phases/06-speech-and-audio/04-speech-recognition-asr/docs/en.md, phases/06-speech-and-audio/05-whisper-architecture-finetuning/code/main.py, phases/06-speech-and-audio/05-whisper-architecture-finetuning/docs/en.md, phases/07-transformers-deep-dive/10-audio-transformers-whisper/code/main.py, phases/06-speech-and-audio/14-voice-activity-detection-turn-taking/code/main.py
span: 2

| 任务 | 代码 |
|---|---|
| 贪心 CTC 解码 | `ctc_greedy(frame_probs)` |
| 束搜索 CTC 解码 | `ctc_beam(frame_probs, beam_width=8)` |
| 计算词错误率（WER） | `wer(ref, hyp)` |
| 为 10 分钟音频切分分块 | `chunk_schedule(600.0, chunk_s=30.0, stride_s=5.0)` |
| 话轮结束检测状态机 | `TurnDetector(silence_hangover_ms=500, min_speech_ms=250)` |
| 在注意力层挂载 LoRA | `LoraConfig(r=16, lora_alpha=32, target_modules=["q_proj", "v_proj"])` |

## Whisper 内部架构
type: architecture
from: phases/07-transformers-deep-dive/10-audio-transformers-whisper/docs/en.md, phases/06-speech-and-audio/05-whisper-architecture-finetuning/docs/en.md

```arch
node | audio | 1,1 | 音频输入 | 16 kHz，补齐或截断至 30 s | client
node | mel | 2,1 | Log-mel | 80 mel × 3000 帧 | process
node | stem | 3,1 | 卷积干 | 核 3，步长 2 | process
node | enc | 4,1 | 编码器 | 1500 个时间步 | model
node | prompt | 3,2 | 任务词元 | 语言、任务、时间戳 | store
node | dec | 4,2 | 解码器 | 因果自注意 + 交叉注意 | model
node | text | 2,2 | BPE 词元 | 51,865 词表 | client
edge | audio | mel |
edge | mel | stem |
edge | stem | enc | 1500
edge | enc | dec | 交叉注意
edge | prompt | dec | 前缀
edge | dec | text |
```

## 使用 Whisper 转写音频
type: annotated-code
lang: python
from: phases/06-speech-and-audio/05-whisper-architecture-finetuning/docs/en.md

```python
import whisper
model = whisper.load_model("large-v3-turbo")
result = model.transcribe("clip.wav",
    language="en",                     # 防止语种识别漂移
    task="transcribe",                 # 或设为 <|translate|> 译为英文
    temperature=0.0,                   # 禁用温度采样回退
    condition_on_previous_text=False)  # 防止失控性循环重复
print(result["text"])
for seg in result["segments"]:         # 每段包含 start、end、text
    print(seg["start"], seg["end"], seg["text"])
```

## 加速推理运行时与 VAD
type: annotated-code
lang: python
from: phases/07-transformers-deep-dive/10-audio-transformers-whisper/docs/en.md, phases/06-speech-and-audio/05-whisper-architecture-finetuning/docs/en.md, phases/06-speech-and-audio/14-voice-activity-detection-turn-taking/docs/en.md
span: 2

```python
from faster_whisper import WhisperModel
model = WhisperModel("large-v3-turbo", compute_type="int8_float16")  # 提速 4 倍
segments, info = model.transcribe("meeting.wav", vad_filter=True)    # 开启 VAD 门禁
from silero_vad import load_silero_vad, get_speech_timestamps
vad = load_silero_vad()
segments = get_speech_timestamps(audio, vad, sampling_rate=16000, threshold=0.5,
    min_speech_duration_ms=250, min_silence_duration_ms=500, speech_pad_ms=300)
```

## ASR 核心范式与公式
type: concepts
from: phases/06-speech-and-audio/04-speech-recognition-asr/docs/en.md, phases/06-speech-and-audio/05-whisper-architecture-finetuning/docs/en.md, phases/07-transformers-deep-dive/10-audio-transformers-whisper/docs/en.md

- **CTC**: 逐帧输出词元加空白符，无内部语言模型，推理速度快。
- **贪心 CTC**: 先合并连续重复再移除空白符，`a a _ _ a b b _ c` 得到 `a a b c`。
- **RNN-T**: 预测网络加联合网络，自带内部语言模型，原生支持流式传输。
- **注意力编码-解码器**: 离线转写精度最高，但流式化需要额外工程改造。
- **WER**: $(S + D + I) / N$；高于 20% 基本不可用，低于 5% 达到人类水平。
- **Turbo 版**: 解码器从 32 层减至 4 层，提速 8× 且 WER 损失小于 1%。
- **提示词格式**: `<|startoftranscript|>` `<|en|>` `<|transcribe|>` 或 `<|translate|>`，后接 `<|notimestamps|>`。

## 默认参数
type: defaults
from: phases/06-speech-and-audio/05-whisper-architecture-finetuning/docs/en.md, phases/06-speech-and-audio/14-voice-activity-detection-turn-taking/docs/en.md, projects/voice-note-transcriber-pipeline/solution/pipeline.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| `temperature` | 0.0 | 覆盖温度回退链 |
| `condition_on_previous_text` | False | 阻断级联重复幻觉 |
| `no_speech_threshold` | 0.6 | 静音段判定阈值 |
| Silero `threshold` | 0.5 | 设 0.3 会更灵敏 |
| `min_speech_duration_ms` | 250 | 过滤咳嗽与椅子摩擦噪声 |
| 静音挂起时长 | 500–800 ms | 过短易打断说话，过长响应迟钝 |
| 预卷缓冲时长 | 300–500 ms | 保留句首第一个音节 |

## 运行实战项目
type: annotated-code
lang: bash
from: projects/voice-note-transcriber-pipeline/README.md
span: 2

```bash
python3 scripts/project_test.py voice-note-transcriber-pipeline --init my-voice-pipeline
python3 scripts/project_test.py voice-note-transcriber-pipeline --all --solution --strict
cd projects/voice-note-transcriber-pipeline/solution
python3 pipeline.py --input fixtures/repair-note.wav --transcript-file fixtures/reference.json --out voice-output
ffmpeg -i YOUR_NOTE.m4a -ac 1 -ar 16000 -c:a pcm_s16le YOUR_NOTE.wav  # 转为单声道 16 位 PCM
python3 pipeline.py --input YOUR_NOTE.wav --endpoint <url> --model YOUR_MODEL --out voice-output
```

## 实战项目处理流水线
type: flow
from: projects/voice-note-transcriber-pipeline/solution/pcm.py, projects/voice-note-transcriber-pipeline/solution/activity.py, projects/voice-note-transcriber-pipeline/solution/transcribe.py, projects/voice-note-transcriber-pipeline/solution/provider.py, projects/voice-note-transcriber-pipeline/solution/captions.py, projects/voice-note-transcriber-pipeline/solution/pipeline.py

1. **decode_wav**: 仅支持单声道、16 位无压缩 PCM；采样值除以 32768 归一化。
2. **activity**: 仅在传 `--segment` 时运行；按 `frame_ms=20`、阈值 `threshold=0.02` 算 RMS，合并间隔 `gap_ms=40` 内的片段并丢弃短于 `min_ms=40` 的片段。
3. **transcribe**: 对每个片段 `encode_wav`，`TimeoutError` 重试最多 `retries=1` 次；每行记录保留 `audio_sha256` 与 `attempts`。
4. **http_recognizer**: 发送带 `model` 和 `file` 的 multipart 请求；响应上限 1 MB，超时 30 秒。
5. **captions**: 输出 `WEBVTT` 头，`stamp()` 格式化为 hh:mm:ss.mmm；时间轴重叠报错失败。
6. **export_transcript**: 写出 transcript.json、captions.vtt、audio.wav 与 index.html。

## 项目 CLI 参数
type: command-table
from: projects/voice-note-transcriber-pipeline/solution/pipeline.py, projects/voice-note-transcriber-pipeline/README.md

| 命令 | 作用 |
|---|---|
| `--input <wav>` | 单声道 16 位 PCM WAV 文件，最大 20 MB |
| `--out <dir>` | 输出目录，默认为 `voice-output` |
| `--transcript-file <json>` | 与音频 SHA256 绑定的离线参考文本 |
| `--endpoint <url>` | 将 WAV 上传至 audio/transcriptions 接口 |
| `--segment` | 识别前先按 RMS 能量切分语音活动片段 |
| `--review-file <json>` | 基于编辑后的 transcript.json 重新渲染产物 |

## 故障排查
type: troubleshooting
from: phases/06-speech-and-audio/04-speech-recognition-asr/docs/en.md, phases/06-speech-and-audio/05-whisper-architecture-finetuning/docs/en.md, phases/06-speech-and-audio/14-voice-activity-detection-turn-taking/docs/en.md, projects/voice-note-transcriber-pipeline/solution/pcm.py, projects/voice-note-transcriber-pipeline/solution/provider.py, projects/voice-note-transcriber-pipeline/README.md

| 症状 | 原因 | 修复 |
|---|---|---|
| 静音片段输出 "Thanks for watching!" | 未启用 VAD 过滤 | 调用 Whisper 前先用 VAD 门禁切分 |
| 嘈杂片段被识别成日语 | 自动语种识别发生漂移 | 显式固定 `language="en"` |
| 某句错误在后续窗口反复复读 | 上文条件引发级联幻觉 | 设置 `condition_on_previous_text=False` |
| 2 秒短音频末尾冒出多余文本 | 音频被填充补齐至 30 秒 | 设置 `pad=False` 或先经 VAD 过滤 |
| 输出结果近乎随机乱码 | 用了 librosa 梅尔谱且统计量不匹配 | 改用 `whisper.audio.log_mel_spectrogram` |
| 智能体频繁抢话打断用户 | 静音挂起时间过短 | 调至 500-800 ms 并结合语义端点检测 |
| 报错 "16-bit mono PCM required" | 输入为立体声或压缩编码 | 使用 `ffmpeg -ac 1 -ar 16000` 转码 |
| 报错 "Remote endpoints require HTTPS" | 对远程主机使用了明文 HTTP | 改用 HTTPS；HTTP 仅允许回环地址 |

## 常见问题
type: qa
from: phases/06-speech-and-audio/04-speech-recognition-asr/docs/en.md, phases/06-speech-and-audio/05-whisper-architecture-finetuning/docs/en.md, phases/06-speech-and-audio/14-voice-activity-detection-turn-taking/docs/en.md

- **什么时候应当冻结编码器？** 训练数据少于 10 小时时冻结编码器，仅微调解码器。
- **微调需要多少标注数据？** 通常需要 10 至 100 小时带字幕的目标领域音频。
- **为什么 CTC 优先用束搜索而非贪心？** 束搜索可以融合外部语言模型，而 CTC 本身没有内部语言模型。
- **什么是“冲洗技巧”（flush trick）？** 检测到说话结束时立刻冲洗 STT 缓冲，500 ms 缓冲区约 125 ms 即可收尾。
- **生产环境能直接用能量 VAD 吗？** 不能，任何高于 -40 dBFS 的环境噪声都会误触发。
