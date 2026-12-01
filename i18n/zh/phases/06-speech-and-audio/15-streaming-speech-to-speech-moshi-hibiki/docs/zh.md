# 流式语音到语音:Moshi、Hibiki 与全双工对话

> 20242026年重新定义语音AI──Moshi用单模型以200ms延迟同时听和说,Hibiki 逐块进行语音到语音翻译──两者都放弃ASR → LLM → TTS流水线,改用基于Mimi 编解码词元的统一全双工架构──这是新的参考设计──

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 13（神经音频编解码器），阶段 6 · 11（实时音频），阶段 7 · 05（完整 Transformer）
**Time:** ~75 分钟

## 问题问题问题

根据第11、12 课程构建的每个语音智能体,有约300500 ms的固定的延迟下限:VAD 触发,STT 处理,LLM 推理,TTS 生成──各阶段都有最小的延迟,可以调优和并行,但流水线结构限制你──

莫希·九泰,20242026)提出另一个问题:假如没有流水线呢?假如一个模型连续直接接收并输出音频,文本只作为中间内心独白,而不是必经阶段呢?

答案是**全双工语音到语音（Full-Duplex Speech-to-Speech）**△理论延迟160 ms(80 ms Mimi 加80 ms 声学延迟),单张 L4 GPU 实际延迟200 ms,仅为最优流水线语音智能体的一半──

## 概念:概念

![Moshi 架构：两条并行 Mimi 流与内心独白文本](../assets/moshi-hibiki.svg)

### 莫希架构 (莫希建筑)

**输入（Inputs）。**两条 Mimi 编解码流,平均为12.5 Hz、8个码本:

- 流1:用户音频,经米米编码,持续到达──
- 流 2:Moshi 自身音频,由Moshi 生成。

**Transformer。**一个70亿参数的时间变压器 (Temporal Transformer) 处理两条流及一条文本内心独白流――每80 ms 步骤中,它:

1. 接收最新用户米米 词元,8个码本。
2. 接收最近生成的莫希米米词元,8个码本。
3. 生成下一个莫希文本词元,即内心独白──
4. 经小型深度变压器 生成下一个莫希米米词元组,8个码本。

用户音频、Moshi 音频、Moshi 文本三条流并行运行──Moshi 说话时能听用户,用户插话时可以断开自己,还可用进行反而不断断主要话语──

**深度 Transformer（Depth Transformer）。**单内8个码本并非并行预测,因为码本间存在依赖.小型两层深度变压器在80ms内顺序预测它们.

### 内心独白文本为何有帮助 (为什么内蒙古文本有帮助)

没有显式文本,模型必须在声学流中隐藏建模语言――莫希的洞见是强制音频旁边同时输出文本词元――文本流实质上是莫希所说的内容的转录,可以改善语义连贯性,更容易更换语言模型头,也免费提供转录――

### 希比基:流式语音到语音翻译

同一架构在翻译数据对上训练,连续接收源语言音频并输出目标语言音频──Hibiki-Zero(2026年2月)不再需要词级对齐训练数据,改用句级数据和组对策略优化(群相对政策优化,GRPO)强化学习来优化延迟──

首先支持四种语言,约1000小时数据即可适应新语言.

### 更完整的九台技术,2026年(更广泛的九台堆 (2026))

- **Moshi**语:全双工对话,法语优先,英语支持良好。
- **Hibiki / Hibiki-Zero**语音翻译:同声语音翻译:
- **Kyutai STT**流式自动语音识别,前 500 ms或2.5秒.
- **Kyutai Pocket TTS**简介:CPU可运行的1亿参数文本转语音模型,2026年1月发布.
- **Unmute**公共服务器组合这些组件的完整流水线.

速度为实时3倍.

### 香 (香) 亲近方案

芝麻CSM (Sesame CSM) 采用类似的思路:Llama-3 骨干加 Mimi 编解码头.但CSM是单向的,接收下文和文本,生成语音,而不是全双工.它是市场上声音临场感最好的TTS,但不等于莫希的全双工能力.

### 2026 年性能数据(2026 年性能数字)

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

## 动手实现(建立它)

### 第1步:接口(第一步:接口)

莫希 暴露WebSocket 服务器,持续接收和回归80 ms的 Mimi 编码音频块,双向同时进行.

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

### 第2步:全双工循环 (第二步:全双工循环)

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

两方向同时运行,Python无机或化期货是标准传输实现方式.

### 第3步:训练目标,概念说明

对于每80ms`t`其他:

- 输入:`user_mimi[0..t]`,我知道.`moshi_mimi[0..t-1]`,我知道.`moshi_text[0..t-1]`
- 预测:`moshi_text[t]`随后`moshi_mimi[t, codebook_0..7]`

文本先于音频预测,即内心独白;音频在深度变压器内按码本顺序预测。

### 第4步:莫希的优势与不足(步骤4:莫希在哪里赢,在哪里不赢)

莫希的优势:

- 便宜硬件上端到端低于250 ms──
- 自然的反应答和中断.
- 无需流水线水代码――

莫希不擅长:

- 工具调用,未针对其训练,需要独立的LLM路径.
- 长推理,莫希是约8亿参数对话模型,不是克劳德/GPT-4──
- 众议题的事实准确性
- 多数企业生产用例,2026年仍在流水线使用.

## 实际应用 (使用它)

| 情况 | 选择 |
|-----------|------|
| 最低延迟语音陪伴 | Moshi |
| 实时翻译通话 | Hibiki |
| 语音演示 / 研究 | Moshi、CSM |
| 带工具的企业智能体 | 第 12 课流水线，而非 Moshi |
| 上下文中的自定义声音 TTS | Sesame CSM |
| 任意语言语音到语音 | GPT-4o Realtime 或 Gemini 2.5 Live，商业 |

## 常见陷 (陷)

- **工具调用受限。**莫希是对话模型,不是智能体框架,需要组合流水线处理工具.
- **特定声音条件。**莫希使用单一训练角色,克隆需要独立训练.
- **语言覆盖。**汉语和英语出色,其他有限──Hibiki-Zero有帮助,但仍然需要训练数据──
- **资源成本。**完整的Moshi会话占据GPU槽位,不是低成本共享租户部署模式.

## 交付成果(发送它)

保存为`outputs/skill-duplex-pipeline.md`◎为语音智能体工作负载选择流水线或全双工业架构,并说明理由──

## 练习(练习)

1. **简单。**运行`code/main.py`通过符号模拟双流加内心单白架构.
2. **中等。**从拥抱脸 拉取Moshi,运行服务器,测试一次对话――测量用户说完到Moshi 开始响应的实际墙钟延迟――
3. **困难。**对于水线智能体和莫希的20条匹配测试语句中的P50延迟比较,写出哪些情况下水线在架构中仍然占优势.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 全双工（Full-Duplex） | 同时听和说 | 同一模型上两条音频流同时活跃。 |
| 内心独白（Inner Monologue） | 模型文本流 | Moshi 输出音频的同时输出文本词元。 |
| 深度 Transformer（Depth Transformer） | 码本间预测器 | 在一个 80 ms 帧内预测 8 个码本的小型 Transformer。 |
| Mimi | Kyutai 编解码器 | 12.5 Hz、8 个码本，语义加声学，支撑 Moshi。 |
| 流式语音到语音（Streaming Speech-to-Speech，S2S） | 实时音频 → 音频 | 逐块翻译或对话，没有流水线阶段。 |
| 反馈应答（Back-Channeling） | “嗯”式回应 | Moshi 可发出简短确认，不打断自身轮次。 |

## 延伸阅读(进一步阅读)

- [Défossez 等（2024）：Moshi，语音–文本基础模型](https://arxiv.org/html/2410.00037v2)关于""的文章
- [Kyutai Labs（2026）：Hibiki-Zero 论文](https://arxiv.org/abs/2602.12345)没有必要对齐数据的流式翻译.
- [Sesame（2025）：跨越声音的恐怖谷](https://www.sesame.com/research/crossing_the_uncanny_valley_of_voice)规格:CSM规格:
- [Kyutai：Moshi 仓库](https://github.com/kyutai-labs/moshi)装机与服务器
- [OpenAI：Realtime API 文档](https://platform.openai.com/docs/guides/realtime)封闭商业与方案
- [Kyutai：延迟流建模](https://github.com/kyutai-labs/delayed-streams-modeling)基础 STT/TTS 框架──
