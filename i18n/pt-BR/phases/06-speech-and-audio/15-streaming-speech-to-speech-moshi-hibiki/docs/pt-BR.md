# 流式语音到语音:Moshi、Hibiki 与全双工对话(Streaming Speech-to-Speech  Moshi, Hibiki, e Full-Duplex Dialogue)

> 20242026                                                                                                                                                                                                                                                             

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 13（神经音频编解码器），阶段 6 · 11（实时音频），阶段 7 · 05（完整 Transformer）
**Time:** ~75 分钟

## 问题(O problema)

Segundo a secção 11 、12                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      

Moshi ((Kyutai,20242026) propõe outra questão: se não houver fluxo de água? se um modelo continuasse a receber e a fazer ouvir, o texto só seria como um intermediário, e não como um período de transmissão?

A resposta é:**全双工语音到语音（Full-Duplex Speech-to-Speech）**△ teoria延迟 160 ms(80 ms Mimi 加 80 ms 声学延迟),单张 L4 GPU 实际延迟 200 ms, apenas para a melhor fluência de água

## 概念(O conceito)

![Moshi 架构：两条并行 Mimi 流与内心独白文本](../assets/moshi-hibiki.svg)

### Moshi 架构(A arquitetura de Moshi)

**输入（Inputs）。**两条 Mimi 编解码流, média de 12,5 Hz、8 个码本:

- 流 1: usuário 音频,经 Mimi 编码,持续到达──
- 流 2:Moshi 自身音频,由 Moshi 生成。

**Transformer。**Uma transição de tempo de 70 mil milhões de parametros (Temporal Transformer) processar dois fluxos e um texto 內心独白流── cada 80 ms 步骤中,它:

1. 接收最新用户 Mimi 词元,8 个码本。
2. Recebi o último filme de Moshi Mimi.
3. 生成下一个莫西文词元,即内心独白──
4. 经小型深度 Transformer 生成下一个Moshi Mimi 词元组,8 个码本。

Usador de som, usuário de sugestão, usuário de sugestão, também pode fazer o seu próprio comentário sem interromper o seu discurso principal.

**深度 Transformer（Depth Transformer）。**单内 8 个码本并非并行预测,因为码本间存在依赖――小型两层深度变压器 在 80 ms内顺序预测它们――这是自归编解码语言模型的标准分解方式,VALL-E、VibeVoice也使用──

### Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao livro Introdução ao qual é (P.

没有显式文本,模型必须在声学流中隐式建模语言──Moshi's洞见是强制音频旁同时输出文本词元──文本流实质上是Moshi's所说内容的转录,可以改善语义连贯性,更容易更换语言模型头,也免费提供转录──

### Hibiki:流式语音到语音翻译 (Hibiki: translação de fala em fala em streaming)

Assim, a construção de um sistema de dados em tradução para o treinamento, continuação de dados em língua estrangeira e continuação de dados em língua estrangeira.

Inicialmente, suportou quatro idiomas, cerca de 1000 horas de dados.

### 更完整的 Kyutai 技术,2026 年(A pilha mais ampla de Kyutai (2026))

- **Moshi**:全双工对话, francês prioritário, francês suportado bem.
- **Hibiki / Hibiki-Zero**O que é que eu faço?
- **Kyutai STT**:流式自动语音识别,前 500 ms ou 2,5 segundos
- **Kyutai Pocket TTS**O sistema operacional pode ser executado em 1 bilhão de páginas em 2026
- **Unmute**A linha de água completa dos componentes é montada em servidores públicos.

L40S GPU 吞吐量:64 个并发会话, velocidade为实时 3 倍.

### Césamo de sésamo (Césamo de sésamo)

O CSM de sésamo (Llama-3 骨干加 Mimi 编解码头―― mas o CSM é unidirecional, recebe o texto e o texto, produz o som, e não o conjunto de trabalhos. É o melhor TTS do mercado, mas não é igual ao conjunto de trabalhos de Moshi.

### 2026 Anos de desempenho dados ((2026 números de desempenho)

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

## 动手实现(Construir)

### 第 1 步:接口(Passo 1: a interface)

Moshi expõe WebSocket  servidor, contínua recepção e retorno de 80 ms de Mimi 编码音频块, executado em duplo sentido.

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

### 第 2 步:全双工循环(Passo 2: o ciclo duplex completo)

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

两个方向同时运行,Python asyncio或Rust futures 是标准传输实现方式──

### 第 3 步: trainingobjective,概念说明(Passo 3: o objectivo da formação (conceptual))

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `t`- Não .

- 输入:`user_mimi[0..t]`- Não.`moshi_mimi[0..t-1]`- Não.`moshi_text[0..t-1]`
- 预测:`moshi_text[t]`, subsequentemente `moshi_mimi[t, codebook_0..7]`

文本先于音频预测,即内心独白;音频在深度 Transformer 内按码本顺序预测。

### 第 4 步:Moshi's优势与不足(Step 4: onde Moshi ganha e onde não ganha)

Os benefícios de Moshi:

- 便宜硬件上端到端低于250 ms。
- Naturals                                                                                                                                                                                                                                                              
- Não é preciso fluir água.

Moshi não é bom:

- 工具调用,未针对它训练,需要独立 LLM 路径──
- 长推理,Moshi é um modelo de diálogo de 80 mil milhões de dólares, não é Claude/GPT-4.
- O que é que é o problema?
- Empresas de produção em número elevado, em 2026, ainda usam as linhas de fluxo de água.

## 实际应用(Use It)

| 情况 | 选择 |
|-----------|------|
| 最低延迟语音陪伴 | Moshi |
| 实时翻译通话 | Hibiki |
| 语音演示 / 研究 | Moshi、CSM |
| 带工具的企业智能体 | 第 12 课流水线，而非 Moshi |
| 上下文中的自定义声音 TTS | Sesame CSM |
| 任意语言语音到语音 | GPT-4o Realtime 或 Gemini 2.5 Live，商业 |

## 常见陷(Pitfalls)

- **工具调用受限。**Moshi é um modelo de diálogo, não um quadro de inteligência, precisa de um conjunto de ferramentas de tratamento de fluxo de água.
- **特定声音条件。**Moshi usa um único treinamento papel, Klon precisa de treinamento independente.
- **语言覆盖。**Français e Inglês, Outro limitado. Hibiki-Zero tem ajuda, mas ainda precisa de treinamento.
- **资源成本。**完整Moshi 会话占用GPU槽位, não é um baixo custo de distribuição de aluguel.

## 交付成果(Enviá-lo)

保存为 `outputs/skill-duplex-pipeline.md`❖ para a língua inteligente corpo de trabalho carga escolher fluxo de água ou total dupla estrutura,并说明理由──

## 练习(Exercícios)

1. **简单。**运行 `code/main.py`, usando símbolos de forma dupla,
2. **中等。**Desde Abraçando o Rosto 拉取 Moshi,运行服务器,测试一次对话──测量用户说完到 Moshi 开始响应的实际墙钟延迟──
3. **困难。**A primeira é a de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de um sistema de controle de dados de dados de um sistema de controle de dados de dados de um sistema de controle de dados de dados de um sistema de controle de dados de dados de um sistema de controle de dados de dados de um sistema de dados de dados de dados de dados de um sistema de dados de dados de dados de dados de dados de dados de dados de um sistema de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 全双工（Full-Duplex） | 同时听和说 | 同一模型上两条音频流同时活跃。 |
| 内心独白（Inner Monologue） | 模型文本流 | Moshi 输出音频的同时输出文本词元。 |
| 深度 Transformer（Depth Transformer） | 码本间预测器 | 在一个 80 ms 帧内预测 8 个码本的小型 Transformer。 |
| Mimi | Kyutai 编解码器 | 12.5 Hz、8 个码本，语义加声学，支撑 Moshi。 |
| 流式语音到语音（Streaming Speech-to-Speech，S2S） | 实时音频 → 音频 | 逐块翻译或对话，没有流水线阶段。 |
| 反馈应答（Back-Channeling） | “嗯”式回应 | Moshi 可发出简短确认，不打断自身轮次。 |

## 延伸阅读(Ler mais)

- [Défossez 等（2024）：Moshi，语音–文本基础模型](https://arxiv.org/html/2410.00037v2)O que é que é o que é?
- [Kyutai Labs（2026）：Hibiki-Zero 论文](https://arxiv.org/abs/2602.12345)Não é necessário que haja um conjunto de dados.
- [Sesame（2025）：跨越声音的恐怖谷](https://www.sesame.com/research/crossing_the_uncanny_valley_of_voice):CSM 规格──
- [Kyutai：Moshi 仓库](https://github.com/kyutai-labs/moshi):安装与服务器──
- [OpenAI：Realtime API 文档](https://platform.openai.com/docs/guides/realtime)• encerramento dos negócios e dos programas;
- [Kyutai：延迟流建模](https://github.com/kyutai-labs/delayed-streams-modeling): Estrutura de base STT/TTS 框架。
