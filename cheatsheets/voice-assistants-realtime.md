---
id: voice-assistants-realtime
title: 实时语音助手架构与调优
code: RT
subtitle: VAD、轮次检测、打断插话、延迟预算与全双工语音流，打造准时响应的语音智能体。
hue: 285
sources: phases/06-speech-and-audio/11-real-time-audio-processing, phases/06-speech-and-audio/12-voice-assistant-pipeline, phases/06-speech-and-audio/14-voice-activity-detection-turn-taking, phases/06-speech-and-audio/15-streaming-speech-to-speech-moshi-hibiki, phases/14-agent-engineering/22-voice-agents-pipecat-livekit, phases/19-capstone-projects/03-realtime-voice-assistant
source_hash: bd10481585db3e17
---

## 级联式语音流水线
type: architecture
from: phases/06-speech-and-audio/12-voice-assistant-pipeline/docs/en.md, phases/19-capstone-projects/03-realtime-voice-assistant/docs/en.md

```arch
node | mic | 1,1 | 麦克风 | 16 kHz 单声道, 20 ms | client
node | vad | 2,1 | VAD | Silero 语音门控 | process
node | stt | 3,1 | 流式 STT | 输出中间转写 | model
node | turn | 4,1 | 轮次检测器 | 分数高于 0.6 | model
node | llm | 4,2 | 带工具 LLM | 流式吐出词元 | model
node | tool | 3,2 | 工具旁路通道 | 超 300ms 播报填充语 | process
node | tts | 2,2 | 流式 TTS | 首块 200ms 内输出 | model
node | spk | 1,2 | 扬声器 | WebRTC 抖动缓冲 | client
edge | mic | vad | 音频帧
edge | vad | stt | 语音段
edge | stt | turn | 中间结果
edge | turn | llm | 提交轮次
edge | llm | tool | 工具调用
edge | llm | tts | 词元流
edge | tts | spk | 合成音频
edge | vad | tts | 打断取消
```

## 综合项目调度器单轮状态流
type: flow
from: phases/19-capstone-projects/03-realtime-voice-assistant/code/ts/src/orchestrator.ts, phases/19-capstone-projects/03-realtime-voice-assistant/code/main.py

1. **IDLE**: 检测到首个语音帧即转入 LISTENING 状态。
2. **LISTENING**: 每收到一帧静音，`silenceRunMs` 累加 20 ms。
3. **LISTENING**: 静音累计达 500 ms 时，由 `turnCompletionScore` 评估最后一条中间转写。
4. **WAITING**: 评分达到或超过 0.6 即提交轮次，并记录 `turnCompleteMs`。
5. **THINKING**: 触发工具调用；耗时达 300 ms 时先播报提示语“稍等一下，我查一下”。
6. **THINKING**: 工具在 420 ms 返回，140 ms 后生成首个 LLM 词元。
7. **SPEAKING**: 首个 LLM 词元出现后 180 ms 输出第一段语音。
8. **打断插话**: 在 THINKING 或 SPEAKING 阶段检测到说话，立即取消 TTS 并重启 ASR。

## 单轮端到端延迟预算
type: defaults
from: phases/06-speech-and-audio/11-real-time-audio-processing/docs/en.md, phases/06-speech-and-audio/12-voice-assistant-pipeline/docs/en.md

| 设置项 | 默认值 | 说明 |
|---|---|---|
| 麦克风入缓冲 | 20 ms | 单帧时长 |
| VAD 检测 | 10 ms | Silero 单帧耗时低于 1 ms |
| 流式 ASR | 150 ms | 输出中间识别文本 |
| LLM（首词元） | 100 ms | 必须流式生成词元 |
| TTS（首音频块） | 100 ms | 无需等待整句生成完毕 |
| 扬声器渲染 | 20 ms | 单帧输出时长 |
| 总计 | ~400 ms | 超过 500 ms 就会显得生硬迟钝 |
| 笔记本 CPU 首段 TTS | 800 ms | 第六阶段综合项目目标上限 |

## VAD 与轮次切分参数
type: defaults
from: phases/06-speech-and-audio/14-voice-activity-detection-turn-taking/docs/en.md, phases/06-speech-and-audio/11-real-time-audio-processing/docs/en.md, phases/19-capstone-projects/03-realtime-voice-assistant/docs/en.md

| 设置项 | 默认值 | 说明 |
|---|---|---|
| Silero 判定阈值 | 0.5 | 设 0.3 更灵敏，可减少首字吞音 |
| 最短语音时长 | 250 ms | 过滤咳嗽声与椅子摩擦声 |
| 静音拖尾保留 | 500-800 ms | 过短容易在停顿时误打断用户 |
| 预卷缓冲（Pre-roll） | 300-500 ms | 保留触发前的首字发音 |
| 能量门限 | -40 dBFS | 只要声压高过阈值就会触发 |
| 音频帧大小 | 20 ms | 16 kHz 采样下每帧 320 个采样点 |
| 环形缓冲区 | 32,000 samples | 16 kHz 下可容纳 2 秒音频 |
| 轮次提交阈值（综合项目） | 0.6 | 另需叠加 500ms VAD 静音 |

## Silero VAD 语音切分
type: annotated-code
lang: python
from: phases/06-speech-and-audio/14-voice-activity-detection-turn-taking/docs/en.md

```python
from silero_vad import load_silero_vad, get_speech_timestamps
vad = load_silero_vad()
audio = torch.tensor(waveform_16k, dtype=torch.float32)
segments = get_speech_timestamps(
    audio, vad, sampling_rate=16000,
    threshold=0.5,  # 0.3 更灵敏
    min_speech_duration_ms=250,  # 滤除咳嗽等短噪
    min_silence_duration_ms=500,  # 静音拖尾时长
    speech_pad_ms=300,  # 预卷填充时长
)
for s in segments:
    print(f"{s['start']/16000:.2f}s - {s['end']/16000:.2f}s")
```

## 打断处理与刷新技巧
type: annotated-code
lang: python
from: phases/06-speech-and-audio/12-voice-assistant-pipeline/docs/en.md, phases/06-speech-and-audio/14-voice-activity-detection-turn-taking/docs/en.md

```python
tts_task = asyncio.create_task(tts_loop())
while True:
    chunk = await mic.get()
    if vad(chunk):  # 用户在 TTS 播报期间开口说话
        tts_task.cancel()  # 立即中止当前回复
        await speaker.stop()
        await new_turn()  # 重置并重启 STT
        break

def flush_on_end(stt_client, audio_buffer):
    stt_client.send_audio(audio_buffer)
    stt_client.send_flush()  # 强制立即吐出识别结果
    return stt_client.recv_transcript(timeout_ms=150)
```

## 运行课程与综合项目
type: command-table
from: phases/06-speech-and-audio/11-real-time-audio-processing/code/main.py, phases/06-speech-and-audio/12-voice-assistant-pipeline/docs/en.md, phases/19-capstone-projects/03-realtime-voice-assistant/code/main.py, phases/19-capstone-projects/03-realtime-voice-assistant/code/ts/README.md

| 命令 | 作用 |
|---|---|
| `python3 code/main.py` | 运行单节课程的仿真脚本 |
| `python main.py` | 运行综合项目调度器（正常对话与插话打断） |
| `pip install silero-vad` | 用真实 VAD 模型替换占位桩 |
| `npm install` | 安装 TypeScript 客户端依赖 |
| `npm start` | 运行两次离线会话及 WebSocket 自检后退出 |
| `npm start -- --serve` | 持续启动 WebSocket 服务端 |
| `npm test` | 通过 `tsx` 运行 `node --test` 测试套件 |
| `npm run typecheck` | 执行 `tsc --noEmit` 类型检查 |

## 核心概念
type: concepts
from: phases/06-speech-and-audio/11-real-time-audio-processing/docs/en.md, phases/06-speech-and-audio/14-voice-activity-detection-turn-taking/docs/en.md, phases/19-capstone-projects/03-realtime-voice-assistant/docs/en.md, phases/14-agent-engineering/22-voice-agents-pipecat-livekit/docs/en.md

- **环形缓冲区**: 固定长度循环内存区，热路径中严禁动态内存分配。
- **抖动缓冲区**: 重排乱序或迟到数据包；过小会断音卡顿，过大则拉高延迟。
- **预卷（Pre-roll）**: 保留 VAD 触发前的音频片段，防止漏掉首字开头。
- **静音拖尾（Silence hangover）**: VAD 归零后仍等待确认的时间，避免过早截断发言。
- **语义端点检测**: 结合已识别文本语义判断说话是否结束，而非只看静音时长。
- **刷新技巧（Flush trick）**: 讲话结束立即刷新 STT，把 500 ms 前瞻延迟压到 ~125 ms。
- **填充过渡语（Filler）**: 工具耗时超过 300ms 时先播放简短提示语安抚等待。
- **DOWNSTREAM**: Pipecat 中从信源流向信宿的数据帧（如输入音频与输出语音）。
- **UPSTREAM**: Pipecat 中反向传播的控制帧（如取消指令、指标与打断信号）。

## 全双工 Moshi 的单步 80 ms 循环
type: flow
from: phases/06-speech-and-audio/15-streaming-speech-to-speech-moshi-hibiki/docs/en.md, phases/06-speech-and-audio/15-streaming-speech-to-speech-moshi-hibiki/code/main.py

1. **Mimi 编解码**: 以 12.5 Hz 帧率与 8 个码本编码用户音频。
2. **时序 Transformer**: 7B 参数规模，同时读取用户声学词元与自身上一帧词元。
3. **时序 Transformer**: 率先预测下一个文本词元（内部独白）。
4. **深度 Transformer**: 2 层网络依次自回归预测 8 个声学码本。
5. **客户端播放**: 调用 `decode_audio_mimi` 将声学词元还原为波形并播放。
6. **延迟预算**: 80 ms 帧长加 80 ms 声学延迟理论 160 ms，单卡 L4 GPU 实测约 200 ms。

## 故障排查
type: troubleshooting
from: phases/06-speech-and-audio/12-voice-assistant-pipeline/docs/en.md, phases/06-speech-and-audio/11-real-time-audio-processing/docs/en.md, phases/06-speech-and-audio/14-voice-activity-detection-turn-taking/docs/en.md

| 现象 | 原因 | 解决方法 |
|---|---|---|
| 句子开头第一个字丢失 | VAD 触发慢了一拍 | 把阈值降至 0.3 并加预卷缓冲 |
| 用户插话时机器人还在自顾自说话 | 打断后 LLM 仍在继续生成 | 将 VAD 信号直接接入 LLM 取消链路 |
| 静音时识别出“感谢观看”等幻觉文本 | Whisper 持续处理无声帧 | 始终在送入识别前先经过 VAD 门控 |
| ASR 把机器人自己的声音录进去 | 缺少回声消除 | 启用 WebRTC AEC3 回声消除 |
| 用户刚停顿喘气就被助手抢话 | 静音拖尾时间太短 | 设为 500-800 ms 并配语义轮次检测器 |
| 首轮回复明显卡顿很慢 | 首次请求才触发 TTS 冷启动预热 | 服务启动后先用假请求预热 TTS |
| 语音带有明显声码器撕裂杂音 | TTS 分块小于 200 ms | 将音频输出块增大到 320 ms |
| 高负载下音频出现断续爆音 | Python GIL 阻塞了音频采集线程 | 改用带 C 回调的音频采集库 |

## 术语表
type: glossary
from: phases/06-speech-and-audio/11-real-time-audio-processing/docs/en.md, phases/06-speech-and-audio/14-voice-activity-detection-turn-taking/docs/en.md, phases/14-agent-engineering/22-voice-agents-pipecat-livekit/docs/en.md

- **AEC**: 声学回声消除，从麦克风信号中减去扬声器播出的回声路径。
- **TPR @ 5% FPR**: VAD 评测标准点；Silero 达 87.7%，WebRTC VAD 仅 50.0%。
- **MultimodalAgent**: LiveKit 原生端到端语音类，音频进音频出，中间不经过文本。
- **VoicePipelineAgent**: LiveKit 级联语音类，串联 STT-LLM-TTS 并支持文本级控制。

## 常见问答
type: qa
from: phases/06-speech-and-audio/11-real-time-audio-processing/docs/en.md, phases/06-speech-and-audio/14-voice-activity-detection-turn-taking/docs/en.md, phases/06-speech-and-audio/15-streaming-speech-to-speech-moshi-hibiki/docs/en.md, phases/14-agent-engineering/22-voice-agents-pipecat-livekit/docs/en.md, phases/19-capstone-projects/03-realtime-voice-assistant/docs/en.md

- **人类自然对话轮次切换有多快？** 约 230 ms；延迟超过 1500 ms 就会让人觉得对话系统坏掉了。
- **选级联流水线还是 Moshi？** 需要调用工具选级联流水线；Moshi 未针对工具调用进行训练。
- **为什么 Whisper 流式模式没法做 flush？** 它是基于固定时间块运行的，必须等满块才会输出。
- **端到端语音助手的延迟水准是多少？** 顶级体验在 450 至 600 ms，业界常见水平为 800 至 1200 ms。
- **综合项目的验收基线是什么？** 首段音频输出 p50 低于 800ms，误截断率低于 3%。
- **在 Pipecat 中实现插话打断靠什么？** 向上游发回 UPSTREAM 取消帧，通知 TTS 与 LLM 立即停下。
