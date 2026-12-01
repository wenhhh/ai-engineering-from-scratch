# Evidence: cheatsheets/voice-assistants-realtime.md

缩写: L11 = phases/06-speech-and-audio/11-real-time-audio-processing, L12 = phases/06-speech-and-audio/12-voice-assistant-pipeline, L14 = phases/06-speech-and-audio/14-voice-activity-detection-turn-taking, L15 = phases/06-speech-and-audio/15-streaming-speech-to-speech-moshi-hibiki, A22 = phases/14-agent-engineering/22-voice-agents-pipecat-livekit, C03 = phases/19-capstone-projects/03-realtime-voice-assistant. d = docs/en.md, c = code/main.py, ts = code/ts.

## 级联式语音流水线 (architecture, 8 nodes, 8 edges)
- 麦克风 16 kHz 单声道 20 ms 分块: L12/d:14, L12/d:30
- VAD Silero 语音门控: L12/d:31, C03/d:39-42
- 流式 STT 输出中间转写: L12/d:32, C03/d:19
- 轮次检测器分数阈值 0.6: C03/d:82
- 带工具 LLM 流式吐出词元: L12/d:33, C03/d:84
- 工具旁路通道超 300ms 播报填充语: C03/d:21, C03/d:90
- 流式 TTS 首块在 200ms 内返回: C03/d:86
- 扬声器与 WebRTC 抖动缓冲: C03/d:86
- 麦克风至扬声器链路边: L12/d:26；VAD 至 TTS 打断取消边: L12/d:36, C03/d:88

## 综合项目调度器单轮状态流 (flow, 8)
1. 检测到语音从 IDLE 转至 LISTENING: C03/ts/src/orchestrator.ts:78-83
2. `silenceRunMs += 20` 累加静音帧: C03/ts/src/orchestrator.ts:90-91
3. 达 500 ms 时调用 `turnCompletionScore(finalPartial)`: C03/ts/src/orchestrator.ts:92-93
4. `score >= 0.6` 转入 WAITING 并设 `turnCompleteMs`: C03/ts/src/orchestrator.ts:94-96
5. 触发工具调用并在 300 ms 播报填充语: C03/ts/src/orchestrator.ts:108-111, 123-125
6. 工具 `latencyMs` 420 返回，`llmStartedAt + 140` 出词元: C03/ts/src/orchestrator.ts:13, 127-130
7. `ttsStartedAt + 180` 输出首段音频: C03/ts/src/orchestrator.ts:137, 143-146
8. SPEAKING 或 THINKING 阶段打断取消 TTS 并重武装 ASR: C03/ts/src/orchestrator.ts:59-66, C03/c:136-141

## 单轮端到端延迟预算 (defaults, 8)
- 麦克风入缓冲 20 ms: L11/d:16
- VAD 10 ms: L11/d:17；Silero 每帧低于 1 ms: L11/d:34
- 流式 ASR 150 ms: L11/d:18
- LLM 首词元 100 ms: L11/d:19
- TTS 首音频块 100 ms: L11/d:20
- 扬声器渲染 20 ms: L11/d:21
- 总计约 400 ms: L11/d:22；超 500 ms 显迟钝: L11/d:12
- 笔记本 CPU 首段 TTS 800 ms 以内: L12/d:22

## VAD 与轮次切分参数 (defaults, 8)
- 阈值 0.5（0.3 更灵敏、减少首字吞音）: L14/d:34
- 最短语音 250 ms 过滤咳嗽或椅子噪声: L14/d:35
- 静音拖尾 500-800 ms，过短易误打断: L14/d:36
- 预卷缓冲 300-500 ms: L14/d:37
- 能量门限 -40 dBFS 对任何高噪触发: L14/d:26
- 20 ms 帧长在 16 kHz 下为 320 采样点: L11/d:30
- 环形缓冲 32,000 采样点即 2 秒: L11/d:32
- 轮次提交 0.6 加 500ms VAD 静音: C03/d:82

## Silero VAD 语音切分 (annotated-code, 12 lines)
- 示例代码主体: L14/d:74-86
- 0.3 灵敏度: L14/d:34；250 ms 过滤咳嗽: L14/d:35；500 ms 拖尾: L14/d:36；300 ms 预卷: L14/d:37

## 打断处理与刷新技巧 (annotated-code, 13 lines)
- 打断检测循环: L12/d:123-131；TTS 期间 VAD 触发即取消: L12/d:36
- `flush_on_end`: L14/d:118-122；flush 强制立即输出: L14/d:41

## 运行课程与综合项目 (command-table, 8)
- `python3 code/main.py`: L11/c:6
- `python main.py` 正常与打断会话: C03/c:10, C03/c:211, C03/c:222
- `pip install silero-vad`: L12/d:138
- `npm install`: C03/ts/README.md:26
- `npm start` 两次离线会话与 ws 自检并退出 0: C03/ts/README.md:27
- `npm start -- --serve`: C03/ts/README.md:28
- `npm test` 通过 tsx 运行 `node --test`: C03/ts/README.md:29
- `npm run typecheck` 运行 `tsc --noEmit`: C03/ts/README.md:30

## 核心概念 (concepts, 9)
- 环形缓冲区热路径禁止分配: L11/d:32
- 抖动缓冲太小断音、太大增延迟: L11/d:42
- 预卷防止首字被截断: L12/d:171, L14/d:37
- VAD 归零后的静音拖尾等待: L14/d:36, L14/d:164
- 语义端点检测读词而非只看静音: L14/d:167
- flush 技巧让 500 ms 缓冲在约 125 ms 结束: L14/d:41
- 工具超 300ms 播报填充语: C03/d:21, C03/d:143
- DOWNSTREAM 帧由信源至信宿传递音视频: A22/d:28, A22/d:121
- UPSTREAM 帧回传取消、指标与打断信号: A22/d:29, A22/d:122

## 全双工 Moshi 的单步 80 ms 循环 (flow, 6)
1. Mimi 12.5 Hz × 8 码本: L15/d:24, L15/c:20
2. 7B 时序 Transformer 读取用户与自身词元: L15/d:29, L15/d:31-32
3. 生成下一文本词元即内部独白: L15/d:33
4. 2 层深度 Transformer 顺序预测码本: L15/d:38
5. `decode_audio_mimi` 解码并播放: L15/d:105-109
6. 理论 160 ms（80 + 80），单卡 L4 实测 200 ms: L15/d:16

## 故障排查 (troubleshooting, 8)
- 首字丢失设阈值 0.3: L12/d:40；加预卷: L14/d:145
- 抢话不断需将 VAD 接至取消 LLM: L12/d:41
- 静音幻觉“Thanks for watching”需 VAD 门控: L12/d:42
- 无 AEC 导致 TTS 回灌麦克风，启用 WebRTC AEC3: L11/d:49
- 拖尾太短误打断，设 500-800 ms 与语义轮次检测: L14/d:143, L14/d:146
- 首次回复慢需假请求预热 TTS: L11/d:48
- 小于 200 ms 分块产生声码器杂音，改用 320 ms 块: L11/d:142
- GIL 饿死音频线程，换用 C 回调音频库: L11/d:46

## 术语表 (glossary, 4)
- AEC 减去扬声器至麦克风回声路径: L11/d:164
- TPR @ 5% FPR 下 Silero 87.7%、WebRTC VAD 50.0%: L14/d:49-50, L14/d:168
- MultimodalAgent 直通音频、无中间文本: A22/d:47, A22/d:125
- VoicePipelineAgent 串联 STT/LLM/TTS、支持文本控制: A22/d:48, A22/d:126

## 常见问答 (qa, 6)
- 人类换手延迟 ~230 ms，超 1500 ms 体感损坏: L11/d:12
- 工具调用选流水线，Moshi 未针对工具调用训练: L15/d:133, L15/d:145
- Whisper 流式基于分块因而无法 flush: L14/d:125
- 450-600ms 顶级体验、800-1200ms 业界常见: A22/d:73
- 首段音频 p50 < 800ms、误截断 < 3%: C03/d:115-116
- Pipecat 插话需向上发回 UPSTREAM 取消帧: A22/d:60, A22/c:152
