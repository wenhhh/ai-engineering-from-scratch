# 综合实践 03:实时语音助手, từ ASR đến LLM 再到 TTS(Capstone 03  Real-Time Voice Assistant)

> 交互自然的语音智能体应有低于800ms的端到端延迟,知道你何时说完,支持插话打断(Barge-in),还能调用工具而不阻塞──Retell、Vapi、LiveKit Agents 和 Pipecat 在 2026年都达到这个水平──它们采用相同的结构:流式自动语音识别(流式自动语音识别,ASR)、轮检测器、流式大语言模型(LLM) 和流式文本转语音Text-to-Speech,TTS),通过WebRTC 连接,每个跳都有严格延迟预算──构建一个,测字错误率,Word Error Rate,WER)、平均意见分分分分(Mean Opinion,MOS) 截断率,丢失包运行率.

**Type:** Capstone
**Languages:** Python (agent + pipeline), TypeScript (web client, scheduler scaffold)
**Prerequisites:** 阶段 6（语音与音频）、阶段 7（Transformer）、阶段 11（大语言模型工程）、阶段 13（工具）、阶段 14（智能体）、阶段 17（基础设施）
**涉及阶段（Phases exercised）：**P6 · P7 · P11 · P13 · P14 · P17
**Time:** 30 小时

## 问题(vấn đề)

语音是 20252026年发展最快的AI用户体验类别,技术门每季都在下降――OpenAI Realtime API、Gemini 2.5 Live、Cartesia Sonic-2、ElevenLabs Flash v3、LiveKit Agents 1.0 和 Pipecat 0.0.70,都让低于800ms đầu tiên phát thanh đầu tiên của AI được tác động đến.

串接三个 REST调用无法做到. 架构必须端到端流水线式流处理. 动手实现后,失效模式会显现:为电话音频调校的VAD 被背景电视触发,轮次检测器等待永远不来标点,TTS 输出前缓冲 400ms.

## 概念(Concept)

流水线 có 5 giai đoạn:**音频输入（Audio In）**, từ WebRTC của trình duyệt hoặc mạng lưới điện thoại công cộng chuyển đổi, PSTN;**ASR**,Deepgram Nova-3 hoặc nhanh hơn thì thầm 流式输出部分转写;**轮次检测（Turn Detection）**,语音活动检测(Voice Activity Detection,VAD)配合读取部分转写、寻找结束线索的小型轮次检测模型;**LLM**, định định lượt sau khi hoàn thành ngay lập tức dòng chảy**TTS**, trong đầu tiên LLM 词元后约200ms 内输出流式音频──

Có 3 câu hỏi trong suốt đường.**插话打断：**智能体说话时用户开始说话, TTS 取消,ASR 立即接管──**工具使用：**Đối với các hàm trong bài nói, các hàm trong bài nói phải được sử dụng ở bên đường, không cản trở âm thanh; khi chậm hơn 300ms, các bộ thông minh đầu tiên phát ra xác nhận ngắn gọn, chẳng hạn như:**背压（Backpressure）：**丢包时暂存部分转写,VAD 提高语音门限,智能体避免在未确认消息上抢话──

验收标准是量化: trên Hamming VAD基准 (Signal-to-Noise Ratio,SNR) ở 15 dB,WER thấp hơn 8%;100 lần thực测通话 đầu tiên phát thanh p50 thấp hơn 800ms; tỷ lệ cắt lỗi thấp hơn 3%; TTS MOS cao hơn 4,2; đơn台 g5.xlarge 支持 50 路并发;;

## 架构(Kiến trúc)

```
浏览器 / Twilio PSTN
        |
        v
   WebRTC / SIP 边缘接入
        |
        v
  LiveKit Agents 1.0（或 Pipecat 0.0.70）
        |
   +----+--------------+--------------+-----------------+
   |                   |              |                 |
   v                   v              v                 v
  ASR              VAD v5         轮次检测器        旁路通道
（Deepgram        （Silero）        （LiveKit）       工具
 Nova-3 /          语音门控         基于部分转写     （天气、
 Whisper-v3）      每 20ms          计算结束得分       日历）
   |                   |              |
   +--------+----------+--------------+
            v
        LLM（流式）
     GPT-4o-realtime / Gemini 2.5 Flash /
     级联 Claude Haiku 4.5
            |
            v
        流式 TTS
     Cartesia Sonic-2 / ElevenLabs Flash v3
            |
            v
     音频返回通话方
            |
            v
   OpenTelemetry 语音追踪 -> Langfuse
```

## 技术(Stack)

- 传输:LiveKit Agents 1.0(WebRTC)加 Twilio PSTN 网关;Pipecat 0.0.70 作为替代框架
- ASR:Deepgram Nova-3,流式且首个部分转写低于300ms; hoặc tự quản nhanh hơn thì thầm Whisper-v3-turbo
- VAD:Silero VAD v5 cộng với LiveKit 轮次检测器, sau đó là đọc phần chuyển viết của bộ chuyển đổi nhỏ
- LLM:紧密集成使用OpenAI GPT-4o-time,也可用 Gemini 2.5 Flash Live,或级联 Claude Haiku 4.5,流式补全文并使用独立音频路径
- TTS:首字节延迟最低的Cartesia Sonic-2、ElevenLabs Flash v3, hoặc tự托管开源Orpheus
- 工具:FastMCP 旁路通道, xử lý天气、日历、预订;工具超过300ms 时智能体预先输出填短语
- 可观测性:OpenTelemetry 语音跨度、支持音频回放的 Langfuse 语音追踪
- 部署:单台 g5.xlarge,24GB 显存,自托管 Whisper + Orpheus; tối thiểu延迟使用托管 API

```figure
ce-voice-latency
```

## 动手实现(Construit It)

1. **WebRTC 会话。**搭建LiveKit 房间和流式发送麦克风音频的网页客户端──服务端连接加入房间的智能体工作器──

2. **流式 ASR。**Để có thể ghi lại các bản sao của mình, bạn có thể ghi lại các bản sao của mình.

3. **VAD 与轮次检测器。**Đối với 流运行 Silero VAD v5──发生语音结束事件后, đối với phần mới nhất chuyển写触发 LiveKit 轮次检测器──只有 VAD 判定静音 500ms 且结束得分 > 0.6,才确认轮次完成──

4. **LLM 流。**Sau khi hoàn thành, sẽ có cuộc hội thoại hiện tại với chuyển văn cuối cùng chuyển giao vào LLM 调用,流式输出词元──首个词元到达时交给TTS──

5. **TTS 流。**Cartesia Sonic-2 流式返回音频块──首块必须在首个 LLM 词元后200ms内离开服务器──音频块发送到LiveKit 房间,客户端通过WebRTC 动缓冲区播放──

6. **插话打断。**TTS 播放时 VAD 检测到用户新语音,立即取消 TTS 流,丢弃剩余LLM 输出,重新启动ASR──发布 `tts_canceled`跨度──

7. **工具旁路通道。**Để có thể sử dụng các công cụ này, hãy xem xét các công cụ này và xem xét các công cụ này.

8. **评估框架。**录制 100 次通话──计算对留出转写的 WER、误截断率(用户说到句中时 TTS被取消)、首次音频输出 p50、TTS MOS(人工或 NISQA),以及动丢包测试,丢弃3% 数据包──

9. **负载测试。**Sử dụng tổng hợp điện thoại trên một máy g5.xlarge 驱动 50 路并发, đo đầu tiên âm thanh đầu ra trong thời gian vận hành liên tục p95。

## 实际应用( Sử dụng nó)

```
caller: "what is the weather in tokyo tomorrow"
[asr  ] partial @280ms: "what is the"
[asr  ] partial @540ms: "what is the weather"
[turn ] completion score 0.82 at @820ms; commit
[llm  ] tool call emitted @880ms
[tool ] weather.tokyo tomorrow -> 68/52 partly cloudy @940ms
[llm  ] first token @990ms
[tts  ] first audio-out @1040ms: "Tokyo tomorrow will be partly cloudy..."
turn latency: 1040ms user-stop -> audio-out
```

## 交付成果(Ship It)

交付物为 `outputs/skill-voice-agent.md` Được cung cấp hỗ trợ khách hàng, thời gian sử dụng hoặc tự trợ kết thúc, nó xây dựng LiveKit 智能体, sẽ ASR/VAD/LLM/TTS 流水线调至量化标准:

| 权重 | 标准 | 衡量方式 |
|:-:|---|---|
| 25 | 端到端延迟 | 100 次录制通话的首次音频输出 p50 低于 800ms |
| 20 | 话轮交替质量 | Hamming VAD 基准上的误截断率低于 3% |
| 20 | 工具使用正确性 | 对话中工具调用返回正确数据而不阻塞音频 |
| 20 | 丢包下的可靠性 | 注入 3% 丢包时的 WER 与话轮交替稳定性 |
| 15 | 评估框架完整性 | 公开配置下可复现的测量 |
| **100** | | |

## 练习(Các bài tập)

1. Để thay đổi Deepgram Nova-3 thành g5.xlarge trên của nhanh hơn thì thầm v3 turbo.

2. 添加打断仲裁策略: Tool调用期间用户插话,智能体应怎么做?

3. Làm thử nghiệm lần kiểm tra kháng, để người dùng dừng lại trong thời gian dài.

4. Thông qua Twilio sẽ triển khai cùng một hệ thống thông minh lên PSTN.

5. Đối với tiếng Nhật, tiếng Tây Ban Nha, ngoại ngữ Anh, thêm các hoạt động kiểm tra tiếng Anh. So sánh Silero VAD v5 với phiên bản nhỏ đặc biệt của ngôn ngữ.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 轮次检测（Turn Detection） | “话语结束” | 根据 VAD 静音和部分转写，判断用户是否说完的分类器 |
| 插话打断（Barge-in） | “中断处理” | VAD 检测到新用户语音时，取消播放中的 TTS |
| 首次音频输出（First-audio-out） | “延迟” | 从用户停止说话到首个音频包离开服务器的时间 |
| 语音活动检测（VAD） | “语音门控” | 将音频帧分类为语音或静音的模型；Silero VAD v5 是 2026 年默认选择 |
| 抖动缓冲区（Jitter Buffer） | “音频平滑” | 客户端短暂保存数据包以吸收网络波动的缓冲区 |
| 填充短语（Filler） | “确认词元” | 工具缓慢时，智能体为避免静默而说出的短语 |
| 平均意见分（MOS） | “平均主观评分” | 感知语音质量评分，NISQA 是自动代理指标 |

## 延伸阅读(Vì tiếp tục đọc)

- [LiveKit Agents 1.0](https://github.com/livekit/agents): WebRTC 智能体参考框架
- [Pipecat](https://github.com/pipecat-ai/pipecat): Phương pháp thay thế cơ thể thông minh dựa trên Python
- [OpenAI Realtime API](https://platform.openai.com/docs/guides/realtime):集成语音模型参考
- [Deepgram Nova-3 文档](https://developers.deepgram.com/docs):流式 ASR 参考
- [Silero VAD v5](https://github.com/snakers4/silero-vad):VAD 参考模型
- [Cartesia Sonic-2](https://docs.cartesia.ai):低延迟 TTS 参考
- [Retell AI 架构](https://docs.retellai.com): sản xuất级语音 智能体架构
- [Vapi.ai 生产技术栈](https://docs.vapi.ai): Một loại sản xuất khác
