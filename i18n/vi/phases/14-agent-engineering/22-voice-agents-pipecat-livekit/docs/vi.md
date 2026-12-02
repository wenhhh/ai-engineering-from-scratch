# 语音智能体:Pipecat 与 LiveKit(Đại diện giọng nói: Pipecat và LiveKit)

> 语音智能体 trong năm 2026 đã trở thành một loại sản xuất quan trọng. Pipecat 提供 Python 式流水线(VAD → STT → LLM → TTS → 传输)  LiveKit Agents 通过 WebRTC sẽ kết nối AI 模型 với người dùng.

**Type:** Learn
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 01（智能体循环），第 14 阶段 · 12（工作流模式）
**Time:** 约 60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 描述 Pipecat 的式流水线:DOWNSTREAM(源到汇) 和 UPSTREAM(控制)
- 列出典型语音流水线阶段及 Pipecat 支持的传输方式──
- 解释 hai loại ngôn ngữ của LiveKit Agents (MultimodalAgent, VoicePipelineAgent), cũng như các ứng dụng riêng rẽ của họ.
- 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概 概

## 问题(Vấn đề)

语音智能体不是给文本循环附加一个TTS──延迟预算苛刻(约600毫秒),音频默认以不完整段流动,轮次检测本身也是模型,传输方式从电话SIP到WebRTC 不等──你可以构建式流水线(Pipecat),也可以依赖平台(LiveKit)。

## 概念(The Concept)

### Pipecat (pipecat-ai)

- Python 式流水线框架──
- `Frame`→ `FrameProcessor`链。
- Hai hướng di chuyển:
  - **DOWNSTREAM（下游）**:源 → 汇,即音频输入、TTS 输出。
  - **UPSTREAM（上游）**:反与控制,包括取消、指标和插话打断(Barge-in)
- `PipelineTask`通过事件(`on_pipeline_started``on_pipeline_finished``on_idle_timeout`(c) và sử dụng để chỉ định, theo dõi, quản lý vòng đời của người quan sát RTVI.

典型流水线:

```
VAD (Silero) → STT → LLM（上下文交替使用 user/assistant）→ TTS → 传输（transport）
```

传输方式:Daily、LiveKit、SmallWebRTCTransport、FastAPI WebSocket、WhatsApp。

Pipecat Flow 增加结构化对话(状态机) ――Pipecat Cloud 是托管运行时――

### LiveKit Agents (Đội ngũ nhân viên)

- Thông qua WebRTC sẽ kết nối AI với người dùng.
- 关键概念:`Agent``AgentSession``entrypoint``AgentServer`
- 两种语音智能体类:
  - **MultimodalAgent**: Thông qua OpenAI Realtime hoặc cùng loại dịch vụ trực tiếp xử lý âm thanh.
  - **VoicePipelineAgent**:STT → LLM → TTS 级联, cung cấp văn bản cấp độ của kiểm soát.
- 通过 Transformer 模型进行语义轮次检测(Semantic turn detection)。
- Đáng sinh tập hợp MCP
- 通过SIP 接入电话。
- Thông qua LiveKit Inference  không cần API 密钥即可使用 50多模型, thông qua插件 cũng có thể sử dụng 200多模型──

### 商业平台(Các nền tảng thương mại)

Vapi(được tối ưu hóa sau khi high-end kỹ thuật (~ 450~600 毫秒) và Retell(180 lần thử nghiệm cuộc gọi cuối đến cuối chậm khoảng 600 毫秒) được xây dựng trên các bộ phận này.

### 模式的失效点 ((Khi mô hình này sai)

- **没有处理插话打断（No barge-in handling）。**Người dùng đã bị gián đoạn, người thông minh tiếp tục nói.
- **忽略 STT 置信度（STT confidence ignored）。**Để chuyển đổi độ tin cậy thấp như là những nội dung hoàn toàn chính xác truyền cho LLM.
- **TTS 句中截断（TTS mid-sentence cutoff）。**Khi dòng nước trong cuộc nói chuyện bị hủy bỏ, phải thông báo cho TTS hoặc cắt đoạn âm thanh.
- **忽略延迟预算（Latency budget ignored）。**Mỗi bộ phận tăng 50200 毫秒──交付前应计算整条链的总延迟──

### 2026 年典型延迟(Tình thường là thời gian trễ năm 2026)

- 语音活动检测(VAD):2060 毫秒
- 语音转文本(STT) phần kết quả:100250 毫秒
- LLM 首词元:150400 毫秒
- 文本转语音(TTS) 首段音频:100200毫秒
- 传输往返时间(RTT) 3080毫秒

端到端450600毫秒 thuộc cấp độ cao; 8001200毫秒 là rất phổ biến; hơn 1500毫秒 sẽ khiến người ta cảm thấy hệ thống gặp vấn đề.

```figure
voice-pipeline
```

## 动手实现(Construit It)

`code/main.py`là một đường truyền thử nghiệm, bao gồm:

- `Frame`类型(audio、transcript、text、tts_audio、control)
- 带 `process(frame)`của `Processor`接口.
- By脚本化处理器构成的五阶段流水线:VAD → STT → LLM → TTS → 传输。
- Sử dụng để biểu diễn sự gián đoạn của UPSTREAM 取消──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

追踪 hiển thị lưu lượng dữ liệu bình thường, cũng như quá trình xóa bỏ các đoạn văn trong quá trình dừng lại của TTS

## 实际应用( Sử dụng nó)

- **Pipecat**: cần kiểm soát hoàn chỉnh, xử lý tự xác định, sử dụng Python cho chủ và có thể phân phối các nhà cung cấp.
- **LiveKit Agents**::  WebRTC vì chủ nhân triển khai và điện thoại tiếp nối
- **Vapi / Retell**: không có WebRTC 团队时使用托管语音智能体──
- **OpenAI Realtime / Gemini Live**: trực tiếp音频输入与输出 (Multi-modualAgent)

## 交付成果(Ship It)

`outputs/skill-voice-pipeline.md`搭建 Pipecat 式语音流水线骨架,包含 VAD + STT + LLM + TTS + 传输,以及插话打断处理──

## 练习(Các bài tập)

1. Để thử nghiệm dòng chảy nước, người xem chỉ số, thống kê số lượng  mỗi giây mỗi giai đoạn.
2. 实现按信度把关的STT:低于值时请求能再说吗?
3. 添语义轮次检测: áp dụng đơn giản quy tắc, nếu chuyển viết vào 结尾,就结束轮次.
4. 阅读 Pipecat's传输文档――将标准库传输替换为 SmallWebRTCTransport 配置──
5. Đối với cùng một phép đo truy vấn OpenAI thời gian thực với STT + LLM + TTS 级联── kiểm soát cấp văn bản mang lại bao nhiêu chi phí chậm trễ?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 帧（Frame） | “事件” | 流水线中带类型的数据单元，包括音频、转写、文本和控制 |
| 处理器（Processor） | “流水线阶段” | 具有 process(frame) 的处理程序 |
| DOWNSTREAM | “正向流” | 从源到汇：音频输入，语音输出 |
| UPSTREAM | “反馈流” | 控制：取消、指标、插话打断 |
| VAD | “语音活动检测（Voice activity detection）” | 检测用户何时在说话 |
| 语义轮次检测（Semantic turn detection） | “智能判断轮次结束” | 由模型决定用户是否已说完 |
| MultimodalAgent | “直接音频智能体” | 音频输入、音频输出，中间没有文本 |
| VoicePipelineAgent | “级联智能体” | STT + LLM + TTS，提供文本层面的控制 |

## 延伸阅读(Vì tiếp tục đọc)

- [Pipecat 文档](https://docs.pipecat.ai/getting-started/introduction):式流水线、处理器、传输
- [LiveKit Agents 文档](https://docs.livekit.io/agents/): WebRTC và语音 cơ bản cấu thành
- [Vapi](https://vapi.ai/):托管语音平台
- [Retell AI](https://www.retellai.com/):经过延迟基准测试的托管语音平台
