# 流式语音到语音:Moshi、Hibiki 与全双工对话(Streaming Speech-to-Speech  Moshi, Hibiki y diálogo doble completo)

> 20242026 años redefinió el lenguaje AI──Moshi utilizó un único modelo con 200 ms de retraso simultáneamente, Hibiki 逐块进行语音到语音翻译──两者都放弃ASR → LLM → TTS 流水线,改用基于 Mimi 编解码词元的统一全双工架构──这是新的参考设计──

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 13（神经音频编解码器），阶段 6 · 11（实时音频），阶段 7 · 05（完整 Transformer）
**Time:** ~75 分钟

## 问题(El problema)

Según el capítulo 11 de la clase 12, cada sistema inteligente de voz construido tiene una latencia fija de aproximadamente 300500 ms.

Moshi ((Kyutai,20242026) propone otro problema: ¿si no hay una línea de flujo de agua? ¿si un modelo continua directamente a recibir y a sacar audio, el texto sólo como un intermedio dentro de un solo contenido, y no como una etapa necesaria?

La respuesta es:**全双工语音到语音（Full-Duplex Speech-to-Speech）**△ teoría延迟 160 ms(80 ms Mimi 加 80 ms 声学延迟),单张 L4 GPU 实际延迟 200 ms, sólo para la mitad del cuerpo inteligente de la voz.

## 概念(El concepto)

![Moshi 架构：两条并行 Mimi 流与内心独白文本](../assets/moshi-hibiki.svg)

### Moshi 架构(La arquitectura de Moshi)

**输入（Inputs）。**两条 Mimi 编解码流, media de 12,5 Hz、8 个码本:

- 流 1: usuario 音频,经 Mimi 编码,持续到达──
- 流 2:Moshi 自身音频, por Moshi 生成。

**Transformer。**Un transformer temporal (Temporal Transformer) procesando dos flujos y un texto en un proceso de 80 ms.

1. 接收最新用户 Mimi 词元,8 个码本。
2. Recibe recientemente el reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reciente reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci reci
3. 生成下一个Moshi 文本词元,即内心独白──
4. 经小型深度 Transformer 生成下一个Moshi Mimi 词元组,8 个码本。

Usador de audio,Moshi 音频,Moshi 文本三条流并行运行.Moshi habla cuando puede escuchar al usuario, el usuario puede interrumpirse cuando interrumpe, también puede utilizarse para hacer un reverso sin interrumpir el principal discurso.

**深度 Transformer（Depth Transformer）。**单内 8 个码本并非并行预测,因为码本间存在依赖――小型两层深度变压器 在 80 ms内顺序预测它们――这是自归编解码语言模型的标准分解方式,VALL-E、VibeVoice也使用――

### ¿Por qué ayuda el texto monólogo interno?

没有显式文本,模型必须在声学流中隐式建模语言──Moshi's洞见是强制音频旁同时输出文本词元──文本流实质上是Moshi's所说内容的转录,可以改善语义连贯性,更容易更换语言模型头,也免费提供转录──

### Hibiki:流式语音到语音翻译 (en español: traducción de habla a habla en streaming)

Conforme a la misma estructura en traducción de datos para el entrenamiento, continuidad de la recepción de la lengua de la voz y la producción de la lengua de la voz.

Inicialmente, apoyó cuatro idiomas, aproximadamente 1000 horas de datos.

### 更完整的 Kyutai 技术,2026 年(La pila más amplia de Kyutai (2026))

- **Moshi**:全双工对话, francés prioridad, inglés apoyo bueno。
- **Hibiki / Hibiki-Zero**:同声语音翻译。
- **Kyutai STT**:流式自动语音识别,前 500 ms o 2,5 segundos
- **Kyutai Pocket TTS**: CPU 可运行的 1 亿参数文本转语音模型,2026 年 1 月发布──
- **Unmute**: la línea de flujo completo de estos componentes en el servidor público.

L40S GPU 吞吐量:64 个并发会话, velocidad para el tiempo real 3 veces.

### Seasame CSM:近亲方案(Seasame CSM  el primo)

El Sesame CSM (en inglés: Sesame CSM) adopta un método similar:Llama-3 骨干加 Mimi 编解码头―― pero el CSM es unilateral, recibe el texto y el texto, y genera el lenguaje, y no el conjunto de los trabajos.

### Datos de rendimiento 2026 años (números de rendimiento 2026)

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

## 动手实现(Construirlo)

### 第 1 步:接口(Pase 1: la interfaz)

Moshi  expone WebSocket  servidor, recibo y retorno continuo de 80 ms de Mimi 编码音频块, doble dirección simultánea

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

### 第 2 步:全双工循环(Pase 2: el bucle de doble completo)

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

两个方向同时运行,Python asyncio o Rust futuros es el estándar de transmisión de modo de realizar.

### Sección 3: objetivo de formación (conceptual))

 Por cada 80 ms  `t`¿Qué es esto ?

- 输入:`user_mimi[0..t]`¿Qué es esto?`moshi_mimi[0..t-1]`¿Qué es esto?`moshi_text[0..t-1]`
- 预测:`moshi_text[t]`, luego `moshi_mimi[t, codebook_0..7]`

文本先于音频预测,即内心独白;音频在深度 Transformer 内按码本顺序预测。

### 第4 步:Moshi's优势与不足(Pase 4: donde Moshi gana y donde no)

Los beneficios de Moshi:

- 便宜硬件上端到端低于250 ms。
- La naturaleza de la respuesta y la interrupción.
- 无需流水线 水代码──

Moshi no es bueno:

- 工具调用,未针对它训练,需要独立LLM 路径──
- 长推理, Moshi es un modelo de diálogo de 80 mil millones de dólares, no Claude/GPT-4
- La verdad es que no hay nada que ver.
- La mayoría de las empresas utilizan la línea de producción de agua en 2026.

## 实际应用(Use It)

| 情况 | 选择 |
|-----------|------|
| 最低延迟语音陪伴 | Moshi |
| 实时翻译通话 | Hibiki |
| 语音演示 / 研究 | Moshi、CSM |
| 带工具的企业智能体 | 第 12 课流水线，而非 Moshi |
| 上下文中的自定义声音 TTS | Sesame CSM |
| 任意语言语音到语音 | GPT-4o Realtime 或 Gemini 2.5 Live，商业 |

## 常见陷(Pitras)

- **工具调用受限。**Moshi es un modelo de diálogo, no un marco de inteligencia, necesita un conjunto de herramientas de tratamiento de flujo de agua.
- **特定声音条件。**Moshi utiliza un solo entrenamiento, Kwon necesita entrenamiento independiente.
- **语言覆盖。**Hibiki-Zero tiene ayuda, pero todavía necesita entrenamiento.
- **资源成本。**完整Moshi 会话占用GPU槽位, no bajo costo compartido de alquiler de la distribución de módulos.

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-duplex-pipeline.md`◊ para el lenguaje inteligente de trabajo carga de la elección de flujo de agua o de la estructura de la industria,并说明理由──

## 练习(Ejercicios)

1. **简单。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, con símbolos de forma de doble corriente, con un único arquitetura.
2. **中等。**Desde Hugging Face 拉取 Moshi,运行服务器,测试一次对话──测量用户说完到 Moshi 开始响应的实际墙钟延迟──
3. **困难。**En el artículo 20 del ensayo de evaluación de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 全双工（Full-Duplex） | 同时听和说 | 同一模型上两条音频流同时活跃。 |
| 内心独白（Inner Monologue） | 模型文本流 | Moshi 输出音频的同时输出文本词元。 |
| 深度 Transformer（Depth Transformer） | 码本间预测器 | 在一个 80 ms 帧内预测 8 个码本的小型 Transformer。 |
| Mimi | Kyutai 编解码器 | 12.5 Hz、8 个码本，语义加声学，支撑 Moshi。 |
| 流式语音到语音（Streaming Speech-to-Speech，S2S） | 实时音频 → 音频 | 逐块翻译或对话，没有流水线阶段。 |
| 反馈应答（Back-Channeling） | “嗯”式回应 | Moshi 可发出简短确认，不打断自身轮次。 |

## 延伸阅读(Lea más)

- [Défossez 等（2024）：Moshi，语音–文本基础模型](https://arxiv.org/html/2410.00037v2):原始论文──
- [Kyutai Labs（2026）：Hibiki-Zero 论文](https://arxiv.org/abs/2602.12345)No hay necesidad de hacer un análisis completo de datos.
- [Sesame（2025）：跨越声音的恐怖谷](https://www.sesame.com/research/crossing_the_uncanny_valley_of_voice):CSM 规格──
- [Kyutai：Moshi 仓库](https://github.com/kyutai-labs/moshi):安装与服务器──: instalación y servicio
- [OpenAI：Realtime API 文档](https://platform.openai.com/docs/guides/realtime)• la aplicación de la legislación comunitaria en materia de seguridad social.
- [Kyutai：延迟流建模](https://github.com/kyutai-labs/delayed-streams-modeling): Estrategia de la base de la STT/TTS 框架。
