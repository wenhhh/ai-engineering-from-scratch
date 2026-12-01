# Evidence: cheatsheets/asr-whisper.md

缩写: P06 = phases/06-speech-and-audio. L04 = P06/04-speech-recognition-asr, L05 = P06/05-whisper-architecture-finetuning, L14 = P06/14-voice-activity-detection-turn-taking, W07 = phases/07-transformers-deep-dive/10-audio-transformers-whisper, PJ = projects/voice-note-transcriber-pipeline. d = docs/en.md, c = code/main.py, S = PJ/solution.

## 代码常用操作 (task-table, 6)
- ctc_greedy(frame_probs): L04/c:16
- ctc_beam(frame_probs, beam_width=8): L04/c:27
- wer(ref, hyp): L04/c:50
- chunk_schedule(600.0, chunk_s=30.0, stride_s=5.0) 10 分钟音频: L05/c:34, 86-87
- TurnDetector(silence_hangover_ms=500, min_speech_ms=250): L14/c:39-40
- LoraConfig(r=16, lora_alpha=32, target_modules=["q_proj", "v_proj"]): L05/d:116-117

## Whisper 内部架构 (architecture, 7 nodes, 6 edges)
- 音频 16 kHz，补齐或截断至 30 s: W07/d:28
- Log-mel 80 个梅尔频带、约 3,000 帧: W07/d:28, L05/d:26
- 卷积干 核 3、步长 2，从 3,000 降至 1,500: W07/d:32
- 编码器处理 1,500 个时间步: W07/d:36
- 任务词元含语言、任务、时间戳: L05/d:39-41
- 解码器因果自注意加交叉注意: L05/d:28
- BPE 词元基于 51,865 词表: L05/d:29
- prompt 作为解码器前缀: W07/d:44, 56

## 使用 Whisper 转写音频 (annotated-code, 10 lines)
- import whisper 与 load_model("large-v3-turbo"): L05/d:82-83
- model.transcribe 参数 language、task、temperature、condition_on_previous_text: L05/d:84-90
- language="en" 防止 LID 漂移: L04/d:154
- translate 任务译为英文: L05/d:40
- temperature=0.0 覆盖温度回退链: L05/d:96
- 防止失控重复: L05/d:89
- result["text"]、result["segments"] 与每段 start/end/text: L05/d:91-93

## 加速推理运行时与 VAD (annotated-code, 7 lines)
- from faster_whisper import WhisperModel 与 compute_type="int8_float16": W07/d:147-148
- 提速 4 倍: W07/d:187
- model.transcribe("meeting.wav", vad_filter=True): W07/d:149
- 导入 silero_vad 与 load_silero_vad(): L14/d:74-76
- get_speech_timestamps(... sampling_rate=16000, threshold=0.5, min_speech_duration_ms=250, min_silence_duration_ms=500, speech_pad_ms=300): L14/d:78-84

## ASR 核心范式与公式 (concepts, 7)
- CTC 逐帧词元加空白符，无内部 LM，非自回归快速: L04/d:16, 26-28
- 贪心合并重复去空白，a a _ _ a b b _ c 得 a a b c: L04/d:72
- RNN-T 预测器+联合网络，支持流式与内部 LM: L04/d:30-32
- 注意力编解码离线最佳，流式化需工程改造: L04/d:36
- WER (S + D + I) / N，>20% 不可用，<5% 达人类水平: L04/d:40
- Turbo 由 32 层减至 4 层，提速 8× 且 WER 损失 <1%: L05/d:31
- 提示词词元 startoftranscript、en、transcribe/translate、notimestamps: L05/d:36-41

## 默认参数 (defaults, 7)
- temperature 0.0 与回退链: L05/d:96
- condition_on_previous_text False 与级联幻觉: L05/d:96
- no_speech_threshold 0.6 静音检测: L05/d:96
- Silero 阈值默认 0.5，0.3 更灵敏: L14/d:34
- 最短语音 250 ms 过滤咳嗽和椅子噪声: L14/d:35, 81
- 静音挂起 500-800 ms，过短打断、过长迟钝: L14/d:36
- 预卷 300-500 ms 防止截掉首词: L14/d:37

## 运行实战项目 (annotated-code, 6 lines)
- project_test.py --init my-voice-pipeline: PJ/README.md:8
- project_test.py --all --solution --strict: PJ/README.md:10
- cd projects/voice-note-transcriber-pipeline/solution: PJ/README.md:11
- pipeline.py --input fixtures/repair-note.wav --transcript-file fixtures/reference.json --out voice-output: PJ/README.md:12
- ffmpeg -i YOUR_NOTE.m4a -ac 1 -ar 16000 -c:a pcm_s16le YOUR_NOTE.wav: PJ/README.md:32
- pipeline.py --endpoint ... --model YOUR_MODEL: PJ/README.md:24

## 实战项目处理流水线 (flow, 6 steps)
1. decode_wav 单声道、sampwidth 2、comptype NONE、除以 32768: S/pcm.py:13-29
2. activity frame_ms=20、threshold=0.02、min_ms=40、gap_ms=40、RMS 合并与过滤: S/activity.py:11, 22-34. 仅随 --segment 启用: S/pipeline.py:115-118
3. transcribe 对每段 encode_wav，TimeoutError 重试 retries=1，保留 audio_sha256 与 attempts: S/transcribe.py:12, 27-44
4. http_recognizer multipart model 与 file 字段，1 MB 响应上限，timeout=30: S/provider.py:63, 85, 102-103
5. captions WEBVTT 头，stamp hh:mm:ss.mmm，重叠字幕报错: S/captions.py:12-23, 27, 40-41
6. export_transcript 写出 transcript.json、captions.vtt、audio.wav、index.html: S/pipeline.py:15, 30-32, 53

## 项目 CLI 参数 (command-table, 6)
- --input 限制 20 MB: S/pipeline.py:61, 86-87, PJ/README.md:29
- --out 默认 voice-output: S/pipeline.py:62
- --transcript-file 绑定音频 SHA256: S/pipeline.py:68-72
- --endpoint 上传选定音频: S/pipeline.py:64-67, PJ/README.md:21
- --segment 按声学能量切分: S/pipeline.py:79-83
- --review-file 读取编辑后的 transcript.json: S/pipeline.py:73-77

## 故障排查 (troubleshooting, 8)
- 静音输出 "Thanks for watching!" 需 VAD 门禁: L04/d:152, L05/d:158
- LID 漂移至日语或威尔士语需固定 language="en": L04/d:154
- condition_on_previous_text 级联重复设 False: L05/d:159
- 短片段补齐 30 s 需 pad=False 或 VAD 门禁: L05/d:160
- librosa 梅尔谱改用 whisper.audio.log_mel_spectrogram: L05/d:161
- 挂起过短打断用户，用 500-800 ms 与语义端点: L14/d:143, 146
- "16-bit mono PCM required": S/pcm.py:20, 用 ffmpeg 转换: PJ/README.md:29-32
- "Remote endpoints require HTTPS"，HTTP 仅限回环: S/provider.py:54-55, PJ/README.md:27

## 常见问题 (qa, 5)
- 少于 10 小时冻结编码器: L05/d:68
- 10-100 小时目标领域音频: L05/d:65
- 束搜索接入外部 LM，CTC 无内部 LM: L04/d:28
- 冲洗技巧 500 ms 缓冲约 125 ms 结束: L14/d:41
- -40 dBFS 能量门禁易受噪声误触发，不可用于生产: L14/d:26, 54
