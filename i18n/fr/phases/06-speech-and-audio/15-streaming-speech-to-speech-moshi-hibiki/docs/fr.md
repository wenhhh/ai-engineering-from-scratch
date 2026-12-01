# 流式语音到语音:Moshi、Hibiki 与全双工对话(Streaming Speech-to-Speech  Moshi, Hibiki, et le dialogue à double double)

> 20242026 année de redefinition du langage AI──Moshi utilisant un seul modèle à 200 ms 延迟同时听和说,Hibiki 逐块进行语音到语音翻译──两者都放弃ASR → LLM → TTS 流水线,改用基于Mimi 编解码词元的统一全双工架构──这是一个新的参考设计──

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 13（神经音频编解码器），阶段 6 · 11（实时音频），阶段 7 · 05（完整 Transformer）
**Time:** ~75 分钟

## 问题(Le problème)

Selon le 11e ou 12e cours, chaque système intelligent de la construction de la voix a une latence fixe de 300500 ms: VAD 触发, STT 处理, LLM 推理, TTS 生成── chaque étape a un retard minimum, peut être ajusté et aligné, mais la structure du flux de l'eau vous limite──

Moshi [Kyutai, 2024] [2026] pose une autre question: si il n'y a pas de ligne de courant ?

La réponse est:**全双工语音到语音（Full-Duplex Speech-to-Speech）**△ théorique retard de 160 ms(80 ms Mimi 加 80 ms 声学延迟),单张 L4 GPU 实际延迟 200 ms, seulement pour la moitié du corps intelligent de la langue.

## 概念(Le concept)

![Moshi 架构：两条并行 Mimi 流与内心独白文本](../assets/moshi-hibiki.svg)

### Moshi 架构(L'architecture de Moshi)

**输入（Inputs）。**两条 Mimi 编解码流, moyenne de 12,5 Hz、8 个码本:

- 流 1: utilisateur 音频,经 Mimi 编码,持续到达──
- 流 2:Moshi 自身音频,由 Moshi 生成。

**Transformer。**Un transformateur de temps de 70 milliards de paramètres (Transformateur Temporal) traite les deux flux et une seule couche de temps de chaque étape de 80 ms.

1. 接收最新用户 Mimi 词元,8 个码本。
2. 接收最近生成的Moshi Mimi 词元,8 个码本。
3. 生成下一个Moshi 文本词元,即内心独白──
4. 经小型深度 Transformer 生成下一个Moshi Mimi 词元组,8 个码本。

Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usager sondage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage, Usage

**深度 Transformer（Depth Transformer）。**单内 8 码本并非并行预测,因为码本间存在依赖――小型两层深度变压器 在 80 ms内顺序预测它们――这是自归编解码语言模型的标准分解方式,VALL-E、VibeVoice也使用――

### Pourquoi le texte interne du monologue aide)

没有显式文本,模型必须在声学流中隐式建模语言──Moshi's洞见是强制音频旁同时输出文本词元──文本流实质上是Moshi's所说内容的转录,可以改善语义连贯性,更容易更换语言模型头,也免费提供转录──

### Hibiki:流式语音到语音翻译 (en hébreu: traduction en continu du langage au langage)

Comme dans la même structure, les données sont utilisées pour l'optimisation de la stratégie de formation, la mise en œuvre de la stratégie de formation et de l'optimisation des politiques relatives au groupe, la mise en œuvre de la stratégie de formation.

Au départ, il était disponible en quatre langues, environ 1000 heures de données.

### 更完整的 Kyutai 技术,2026 年(La pile de Kyutai plus large (2026))

- **Moshi**:全双工对话, français priorité, anglais soutien bon。
- **Hibiki / Hibiki-Zero**Il est aussi un écrivain.
- **Kyutai STT**:流式自动语音识别,前 500 ms ou 2,5 secondes
- **Kyutai Pocket TTS**: CPU 可运行的 1 milliard de paramètres文本转语音模型,2026 年 1 月发布──
- **Unmute**: assembler ces composants sur un serveur public.

L40S GPU 吞吐量:64 个并发会话,速度为实时3倍──

### Le CSM de sésame: "proximité"

Le CSM de sésame (en anglais: Sesame CSM) est un système de gestion de contenu qui est un système de gestion de contenu et de production de contenu.

### 2026 années de performances données(2026 chiffres de performances)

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

## 动手实现(Cachez-le)

### 第 1 步:接口(Étap 1: l'interface)

Moshi  exposer WebSocket  serveur, continuation de la réception et retour 80 ms de Mimi 编码音频块, deux fois en même temps.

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

### 第 2 步:全双工循环(Étapes 2: la boucle à double double)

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

Les futures de Python sont les modes de transmission standard.

### 第 3 步: training objectif, concept说明(Étapes 3: l'objectif de la formation (conceptuel))

 Pour chaque 80 ms  `t`- Le numéro de la liste:

- 输入:`user_mimi[0..t]`- Je suis là.`moshi_mimi[0..t-1]`- Je suis là.`moshi_text[0..t-1]`
- 预测:`moshi_text[t]`, puis `moshi_mimi[t, codebook_0..7]`

文本先于音频预测,即内心独白;音频在深度 Transformer 内按码本顺序预测。

### 第4 步:Mochi's优势与不足(Étapes 4: où Mochi gagne et où il ne gagne pas)

Les avantages de Moshi:

- 便宜硬件上端到端低于250 ms。
- La réponse et la rupture naturelles.
- Il n'y a pas besoin de la ligne de l'eau.

Moshi ne sait pas faire:

- 工具调用,未针对它训练,需要独立LLM 路径──
- Il est un modèle de dialogue de 80 milliards de dollars, pas Claude/GPT-4.
- La rédaction de la série de téléchargements
- La production de plusieurs entreprises est encore en cours en 2026.

## 实际应用(Utilisez-le)

| 情况 | 选择 |
|-----------|------|
| 最低延迟语音陪伴 | Moshi |
| 实时翻译通话 | Hibiki |
| 语音演示 / 研究 | Moshi、CSM |
| 带工具的企业智能体 | 第 12 课流水线，而非 Moshi |
| 上下文中的自定义声音 TTS | Sesame CSM |
| 任意语言语音到语音 | GPT-4o Realtime 或 Gemini 2.5 Live，商业 |

## - Je suis en train de vous dire.

- **工具调用受限。**Moshi est un modèle de dialogue, pas un cadre intelligent, il faut un outil de traitement de flux de l'eau.
- **特定声音条件。**Moshi utilise un seul rôle de formation, Kwon a besoin d'une formation indépendante.
- **语言覆盖。**Hébreu et anglais: français et anglais: équivoque, autres limitées.
- **资源成本。**完整Moshi 会话占用GPU槽位,不是低成本共享租户部署模式──

## 交付成果(Envoyez-le)

保存为 `outputs/skill-duplex-pipeline.md`◊ Pour le langage intelligent, le travail et la charge de sélection de flux de l'eau ou de l'ensemble de l'architecture,并说明理由──

## 练习(Les exercices)

1. **简单。**运行  référencement`code/main.py`, avec un symbole de double flux,
2. **中等。**De Hugging Face 拉取 Moshi,运行服务器,测试一次对话──测量用户说完到 Moshi 开始响应的实际墙钟延迟──
3. **困难。**Pour la première fois, le système de gestion des ressources humaines est un système de gestion des ressources humaines.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 全双工（Full-Duplex） | 同时听和说 | 同一模型上两条音频流同时活跃。 |
| 内心独白（Inner Monologue） | 模型文本流 | Moshi 输出音频的同时输出文本词元。 |
| 深度 Transformer（Depth Transformer） | 码本间预测器 | 在一个 80 ms 帧内预测 8 个码本的小型 Transformer。 |
| Mimi | Kyutai 编解码器 | 12.5 Hz、8 个码本，语义加声学，支撑 Moshi。 |
| 流式语音到语音（Streaming Speech-to-Speech，S2S） | 实时音频 → 音频 | 逐块翻译或对话，没有流水线阶段。 |
| 反馈应答（Back-Channeling） | “嗯”式回应 | Moshi 可发出简短确认，不打断自身轮次。 |

## 延伸阅读(Profondir la lecture)

- [Défossez 等（2024）：Moshi，语音–文本基础模型](https://arxiv.org/html/2410.00037v2): original论文──
- [Kyutai Labs（2026）：Hibiki-Zero 论文](https://arxiv.org/abs/2602.12345): sans avoir besoin de données de manière cohérente.
- [Sesame（2025）：跨越声音的恐怖谷](https://www.sesame.com/research/crossing_the_uncanny_valley_of_voice):CSM 规格。
- [Kyutai：Moshi 仓库](https://github.com/kyutai-labs/moshi):安装与服务器。
- [OpenAI：Realtime API 文档](https://platform.openai.com/docs/guides/realtime)Le programme de formation est le premier programme de formation.
- [Kyutai：延迟流建模](https://github.com/kyutai-labs/delayed-streams-modeling): cadre de la TTS/STT de base
