# 流式语音到语音:Moshi、Hibiki 与全双工对话(Streaming Speech-to-Speech  Moshi, Hibiki, và Full-Duplex Dialogue)

> 20242026 năm tái định nghĩa ngữ音 AI。Moshi dùng mô hình đơn với 200 ms 延迟同时听和说,Hibiki 逐块进行语音到语音翻译。两者都放弃ASR → LLM → TTS 流水线,改用基于Mimi 编解码词元的统一全双工架构──这是新的参考设计。

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 13（神经音频编解码器），阶段 6 · 11（实时音频），阶段 7 · 05（完整 Transformer）
**Time:** ~75 分钟

## 问题(Vấn đề)

Theo thứ 11、12   lớp xây dựng mỗi bộ điện thoại thông minh, có khoảng 300500 ms của cố định chậm trễ: VAD 触发,STT  xử lý,LLM 推理,TTS 生成── từng giai đoạn có độ chậm tối thiểu, có thể điều chỉnh và đồng hành, nhưng dòng chảy đường cấu trúc hạn chế bạn──

Moshi ((Kyutai,20242026) đưa ra một vấn đề khác: Nếu không có dòng nước? Nếu một mô hình tiếp tục tiếp nhận trực tiếp và xuất phát âm thanh, văn bản chỉ là trung tâm 内心独白, chứ không phải là giai đoạn cần thiết?

Câu trả lời là**全双工语音到语音（Full-Duplex Speech-to-Speech）**△ Theoretical delay 160 ms(80 ms Mimi 加 80 ms 声学延迟),单张 L4 GPU 实际延迟 200 ms, chỉ为最优流水线语音智能体的一半──

## 概念(The Concept)

![Moshi 架构：两条并行 Mimi 流与内心独白文本](../assets/moshi-hibiki.svg)

### Moshi 架构(Khảo trúc Moshi)

**输入（Inputs）。**两条 Mimi 编解码流, trung bình là 12,5 Hz、8 个码本:

- 流 1: User音频,经 Mimi 编码,持续到达──
- 流 2:Moshi 自身音频,由Moshi 生成。

**Transformer。**Một 70 tỷ tham số thời gian Transformer(Temporal Transformer) xử lý hai dòng chảy及一条文本内心独白流── mỗi 80 ms 步骤中, nó:

1. 接收最新用户 Mimi 词元,8 个码本。
2. 接收最近生成的Moshi Mimi 词元,8 个码本。
3. 生成下一个Moshi 文本词元,即内心独白──
4. 经小型深度变压器 生成下一个Moshi Mimi 词元组,8 个码本。

Người dùng nghe thanh thanh, người dùng nhầm nhầm, người dùng cũng có thể nhầm nhầm, không nhầm nhầm chính.

**深度 Transformer（Depth Transformer）。**Trong 8 个码本 trong đơn  không phải là dự đoán đồng hành, vì trong码本 tồn tại phụ thuộc.

### 内心独白文本为何有帮助 (Tại sao văn bản nội dung có ích)

Không có văn bản rõ ràng, mô hình phải được ẩn trong dòng âm học trong khuôn mẫu ngôn ngữ. Nhìn của Moshi là một bản sao âm thanh bắt buộc bên cạnh các tần số âm thanh.

### Hibiki:流式语音到语音翻译 (tạm dịch: dịch vụ phát thanh trực tiếp)

Đồng thời, các nhà nghiên cứu đã phát triển các phương pháp học tập về các phương pháp học tập và các phương pháp học tập về các phương pháp học tập.

Ban đầu hỗ trợ bốn ngôn ngữ, khoảng 1000 giờ dữ liệu có thể phù hợp với các ngôn ngữ mới.

### 更完整的 Kyutai 技术,2026 年(Lưu trữ Kyutai rộng hơn (2026))

- **Moshi**:全双工对话, Pháp语优先,英语支持良好。
- **Hibiki / Hibiki-Zero**:同声语音翻译。
- **Kyutai STT**:流式自动语音识别,前 500 ms hoặc 2,5 秒──
- **Kyutai Pocket TTS**:CPU 可运行的 1 tỷ参数文本转语音模型,2026 年 1 月发布──
- **Unmute**: Bộ phận này được kết hợp trên máy chủ công cộng.

L40S GPU 吞吐量:64 个并发会话, tốc độ thực tế 3 倍.

### Sesame CSM: gần亲方案(Sesame CSM  người anh em họ)

Sesame CSM(2025) sử dụng một cách tương tự:Llama-3 骨干加 Mimi 编解码头── nhưng CSM là đơn hướng, nhận được văn bản và văn bản, tạo ra tiếng nói, chứ không phải toàn bộ công trình── nó là TTS tốt nhất trên thị trường, nhưng không bằng với toàn bộ công trình của Moshi──

### 2026 năm hiệu suất dữ liệu(2026 số hiệu suất)

| 模型 | 延迟 | 用例 | 许可 |
|-------|---------|----------|---------|
| Moshi | 200 ms（L4） | 英语 / 法语全双工对话 | CC-BY 4.0 |
| Hibiki | 帧率 12.5 Hz | 法语 ↔ 英语流式翻译 | CC-BY 4.0 |
| Hibiki-Zero | 相同 | 5 个语言对，无需对齐数据 | CC-BY 4.0 |
| Sesame CSM-1B | 首音频时间 200 ms | 上下文条件 TTS | Apache-2.0 |
| GPT-4o Realtime | ~300 ms | 闭源，OpenAI API | 商业 |
| Gemini 2.5 Live | ~350 ms | 闭源，Google API | 商业 |

```figure
sp-fullduplex
```

## 动手实现(Construit It)

### 第 1 步:接口(Bước 1: giao diện)

Moshi 曝 WebSocket 服务器, tiếp tục nhận và trả lại 80 ms của Mimi 编码音频块, hai chiều cùng một lúc.

```python
import asyncio
import websockets
from moshi.client_utils import encode_audio_mimi, decode_audio_mimi

async def moshi_chat():
    async with websockets.connect("ws://localhost:8998/api/chat") as ws:
        mic_task = asyncio.create_task(stream_mic_to(ws))
        spk_task = asyncio.create_task(stream_from_to_speaker(ws))
        await asyncio.gather(mic_task, spk_task)
```

### 第 2 步:全双工循环(Bước 2: vòng lặp đầy đủ duplex)

```python
async def stream_mic_to(ws):
    async for chunk_80ms in mic_stream_at_12_5_hz():
        mimi_tokens = encode_audio_mimi(chunk_80ms)
        await ws.send(serialize(mimi_tokens))

async def stream_from_to_speaker(ws):
    async for msg in ws:
        mimi_tokens, text_token = deserialize(msg)
        audio = decode_audio_mimi(mimi_tokens)
        await play(audio)
```

两个方向同时运行, Python asyncio 或 Rust futures là phương thức truyền tải tiêu chuẩn để thực hiện.

### 第 3 步: training目标,概念说明(Bước 3: mục tiêu đào tạo (tầm nhìn))

 Đối với mỗi 80 ms `t`- Có thể là:

- 输入:`user_mimi[0..t]``moshi_mimi[0..t-1]``moshi_text[0..t-1]`
- 预测:`moshi_text[t]`, sau đó`moshi_mimi[t, codebook_0..7]`

文本先于音频预测,即内心独白;音频在深度 Transformer 内按码本顺序预测。

### 第 4 步:Moshi's优势与不足(Bước 4: nơi mà Moshi thắng và nơi mà nó không thắng)

Ưu điểm của Moshi:

- 便宜硬件上端到端低于250 ms。
- tự nhiên của phản ứng và中断.
- 无需流水线 水代码──

Moshi không giỏi:

- 工具调用,未针对其训练,需要独立 LLM 路径──
- 长推理,Moshi là khoảng 80 tỷ tham số mô hình đối thoại, không phải là Claude/GPT-4。
- Ước tính thực tế
- Nhiều doanh nghiệp sản xuất sử dụng, năm 2026 vẫn sử dụng dòng nước.

## 实际应用( Sử dụng nó)

| 情况 | 选择 |
|-----------|------|
| 最低延迟语音陪伴 | Moshi |
| 实时翻译通话 | Hibiki |
| 语音演示 / 研究 | Moshi、CSM |
| 带工具的企业智能体 | 第 12 课流水线，而非 Moshi |
| 上下文中的自定义声音 TTS | Sesame CSM |
| 任意语言语音到语音 | GPT-4o Realtime 或 Gemini 2.5 Live，商业 |

## 常见陷(Thân thủng)

- **工具调用受限。**Moshi là mô hình đối thoại, không phải là khuôn khổ của một cơ thể thông minh, cần phải được hợp tác với các công cụ xử lý dòng nước.
- **特定声音条件。**Moshi sử dụng một vai trò đào tạo đơn lẻ, Klon cần đào tạo độc lập.
- **语言覆盖。**Pháp语和英语出色,其他有限──Hibiki-Zero có giúp đỡ, nhưng vẫn cần đào tạo dữ liệu──
- **资源成本。**完整Moshi 会话占用GPU槽位, không phải là một mô hình phân bố thuê nhà chi phí thấp.

## 交付成果(Ship It)

保存为 `outputs/skill-duplex-pipeline.md`❖ cho tiếng 语智能体工作负载选择流水线或全双工架构,并说明理由──

## 练习(Các bài tập)

1. **简单。**运行 `code/main.py`, dùng符号模拟双流加内心独白架构──
2. **中等。**Từ Hugging Face 拉取 Moshi,运行服务器,测试一次对话──测量用户说完到 Moshi 开始响应的实际墙钟延迟──
3. **困难。**Để phân tích các trường hợp trong đó dòng nước vẫn chiếm ưu thế trong cấu trúc, hãy so sánh P50 延迟 trong bài viết của bài học 12 流水线智能体与Moshi 在 20条匹配测试语句中.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 全双工（Full-Duplex） | 同时听和说 | 同一模型上两条音频流同时活跃。 |
| 内心独白（Inner Monologue） | 模型文本流 | Moshi 输出音频的同时输出文本词元。 |
| 深度 Transformer（Depth Transformer） | 码本间预测器 | 在一个 80 ms 帧内预测 8 个码本的小型 Transformer。 |
| Mimi | Kyutai 编解码器 | 12.5 Hz、8 个码本，语义加声学，支撑 Moshi。 |
| 流式语音到语音（Streaming Speech-to-Speech，S2S） | 实时音频 → 音频 | 逐块翻译或对话，没有流水线阶段。 |
| 反馈应答（Back-Channeling） | “嗯”式回应 | Moshi 可发出简短确认，不打断自身轮次。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Défossez 等（2024）：Moshi，语音–文本基础模型](https://arxiv.org/html/2410.00037v2):原始论文──
- [Kyutai Labs（2026）：Hibiki-Zero 论文](https://arxiv.org/abs/2602.12345):无需对齐数据的流式翻译──
- [Sesame（2025）：跨越声音的恐怖谷](https://www.sesame.com/research/crossing_the_uncanny_valley_of_voice):CSM 规格。
- [Kyutai：Moshi 仓库](https://github.com/kyutai-labs/moshi):安装与服务器。
- [OpenAI：Realtime API 文档](https://platform.openai.com/docs/guides/realtime): đóng cửa thương mại và các chương trình
- [Kyutai：延迟流建模](https://github.com/kyutai-labs/delayed-streams-modeling): tầng STT/TTS 框架。
