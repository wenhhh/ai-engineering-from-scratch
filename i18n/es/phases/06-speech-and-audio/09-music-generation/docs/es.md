# 音乐生成:MusicGen、Stable Audio、Suno 与许可变局(Music Generation  MusicGen, Stable Audio, Suno, y el Terremoto de Licencia)

> 2026 años en el campo de la producción de música,Suno v5 y Udio v4 主导商业市场,MusicGen、Stable Audio Open 和 ACE-Step 领先开源领域──技术问题大体解决,法律问题(Warner Music 的 5 亿美元和解、UMG 和解) en 20252026 años ha vuelto a transformar el sector──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（频谱图），阶段 4 · 10（扩散模型）
**Time:** ~75 分钟

## 问题(El problema)

Desde el texto generado 30 segundos a 4 minutos de música, contiene canciones, voz y estructura.

1. **器乐生成（Instrumental Generation）。**带温暖键盘音色的低保真哈鼓点之类文本 → 音频──模型包括 MusicGen、Stable Audio、AudioLDM──
2. **歌曲生成（Song Generation，含人声与歌词）。** Sobre el tema                                                                                                                                                                                                                                                             
3. **条件化 / 可控生成（Conditional / Controllable）。**延长已有段段、重生桥段、切换流派、分离分轨或局部重绘──Udio de la局部重绘加分轨分离是2026年需要对标的功能──

## 概念(El concepto)

![音乐生成：词元语言模型与扩散，以及 2026 年模型版图](../assets/music-generation.svg)

### 神经编解码词元上的语言模型(Token LM sobre los tokens de codec neuronal)

Meta de **MusicGen**(2023, MIT) y numerosos modelos derivados, en el texto o旋律嵌为条件, auto-归归预测 EnCodec 词元(32 kHz、4 个码本), reutilizar EnCodec 解码──参数 3 亿至 33 亿,是强基线,但超过 30 秒便力不从心──

**ACE-Step**(Open Source, 40 mil millones de parámetros XL 于 2026 4月发布) se extenderá este método a la generación de canciones completas en condiciones de canciones, es el esquema más cercano a la comunidad Open Source de Suno.

### 梅特征或潜变量上的扩散 (difusión sobre las mezclas o los latences)

**Stable Audio（2023）**Con**Stable Audio Open（2024）**En la frecuencia de la presión de hacer una posible expansión.

**AudioLDM / AudioLDM2**: la adopción de texto a imagen de forma potencial de la expansión de lograr texto a audio, la promoción a música、 sonido y语音──

### 混合生产方案:Suno、Udio 与 Lyria(Híbrido (producción)  Suno, Udio, Lyria)

权重不公开──可能采用自归编解码词元语言模型,加基于扩散的声码器,以及专门的人声、鼓点、旋律头──Suno v5(2026) con ELO 1293 领先质量榜──Udio v4 增加局部重绘和分轨分离,低音、鼓、人声可单独下载──

### 评估(Evaluación)

- **弗雷歇音频距离（Fréchet Audio Distance，FAD）。**Utilizando VGGish o PANNs características, medir la producción de sonido con el real audio distribuido en la distancia de la capa de inserción, más bajo más bueno.
- **音乐性（主观）。**El hombre tiene preferencias.
- **文本–音频对齐。**提示词与输出间的对比语言音频预训练(Contrastivo Pretraining de Idioma-Audio, CLAP) 分数──
- **音乐性伪影。**转场不合拍、人声乐句漂移、 más de 30 segundos después de la estructura se perdió。

## Mapa modelo de 2026

| 模型 | 参数量 | 时长 | 人声 | 许可 |
|-------|--------|--------|--------|---------|
| MusicGen-large | 33 亿 | 30 秒 | 无 | MIT |
| Stable Audio Open | 12 亿 | 47 秒 | 无 | Stability 非商业 |
| ACE-Step XL（2026 年 4 月） | 40 亿 | &gt; 2 分钟 | 有 | Apache-2.0 |
| YuE | 70 亿 | &gt; 2 分钟 | 有，多语言 | Apache-2.0 |
| Suno v5（闭源） | ? | 4 分钟 | 有，ELO 1293 | 商业 |
| Udio v4（闭源） | ? | 4 分钟 | 有，带分轨 | 商业 |
| Google Lyria 3（闭源） | ? | 实时 | 有 | 商业 |
| MiniMax Music 2.5 | ? | 4 分钟 | 有 | 商业 API |

## 法律环境,20252026 年(El panorama legal (2025-2026))

- **Warner Music 与 Suno 和解。**El grupo de trabajo de la compañía de música de la Unión Europea (UAE) ha alcanzado un acuerdo similar con Udio.
- **欧盟《人工智能法案》**con**加州 SB 942**Hay que revelar la inteligencia artificial.
- **Riffusion / MusicGen**Utiliza MIT 许可, no hay ningún acuerdo, pero tampoco ofrece voz de empresario.

Modelo de entrega segura:

1. 仅生成器乐(MusicGen、Stable Audio Open,MIT/CC0 输出)
2. Uso de API comercial (Suno, Audio, ElevenLabs Music), generado de forma gradual.
3. En el entrenamiento de la propia o autorizada curva, la mayoría de las empresas finalmente eligieron este camino.
4. Para generar contenido añadir agua y datos.

```figure
sp-codec-tokens
```

## 动手实现(Construirlo)

### 第 1 步:用 MusicGen 生成(Pase 1: generar con MusicGen)

```python
from audiocraft.models import MusicGen
import torchaudio

model = MusicGen.get_pretrained("facebook/musicgen-small")
model.set_generation_params(duration=10)
wav = model.generate(["upbeat synthwave with driving drums, 128 BPM"])
torchaudio.save("out.wav", wav[0].cpu(), 32000)
```

Tres tipos de tamaño:`small`(3 millones, velocidad)`medium`(15 mil millones)`large`¿Es esta idea válida?

### Paso 2: Condicionamiento de la melodía)

```python
melody, sr = torchaudio.load("humming.wav")
wav = model.generate_with_chroma(
    ["jazz piano cover"],
    melody.squeeze(),
    sr,
)
```

MúsicaGen-melodia 接收色度图(Chromagram), retención de la melodía y sustitución de la voz, adaptado a la interpretación de esta melodía en un cuadro de cuento

### 第 3 步:FAD 评估(Pase 3: Evaluación del FAD)

```python
from frechet_audio_distance import FrechetAudioDistance
fad = FrechetAudioDistance()

fad.get_fad_score("generated_folder/", "reference_folder/")
```

计算 VGGish 嵌入距离,适合流派级回归测试, pero no puede reemplazar a la verdadera persona 听──

### 第 4 步:加入大语言模型音乐工作流(Etaposo 4: añadir al flujo de trabajo de LLM-música)

结合第 78 课的思路:

```python
prompt = "Write a 30-second jazz loop. Describe the drums, bass, and piano voicing."
description = llm.complete(prompt)
music = musicgen.generate([description], duration=30)
```

## 实际应用(Use It)

| 目标 | 技术栈 |
|------|-------|
| 器乐声音设计 | Stable Audio Open |
| 游戏 / 自适应音乐 | Google Lyria RealTime（闭源） |
| 带人声完整歌曲，商业 | 有明确许可的 Suno v5 或 Udio v4 |
| 带人声完整歌曲，开放 | ACE-Step XL 或 YuE |
| 短广告曲 | 以哼唱参考做旋律条件的 MusicGen |
| 音乐视频背景 | MusicGen 加 Stable Video Diffusion |

## 2026 años todavía entrar en producción problemas(Trampas que todavía envían en 2026)

- **借提示词规避版权。**Taylor Swift 风格的歌曲:商业 Suno/Udio 已过此类请求,开放模型不会──需要自己的过列表──
- **超过 30 秒后的重复与漂移。**Auto-regreso del modelo ciclo.
- **速度漂移。**模型会偏离每分钟拍数(Beats Per Minute,BPM) 』在提示词中标注 BPM,再用图书馆的 `beat_track`后置 选──
- **人声可懂度。**Suno 表现出色,开放模型的词语常含糊──歌词重要时,使用商业API或微调──
- **单声道输出。**Open model generar un solo sonido o un falso sonido.

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-music-designer.md` para la producción de música, la implementación de modelos de selección, estrategias de licencia, tiempo y esquemas de estructura y la divulgación de datos.

## 练习(Ejercicios)

1. **简单。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` Se produce con símbolos ASCII  generando  y la cuerda se realiza con el modo tambor, es una simplificación de la producción de música .
2. **中等。**Instalación`audiocraft`, Used MusicGen-small 针对 4 种流派提示词生成 10 秒片段,对照参考流派集测量 FAD──
3. **困难。**Utilización de ACE-Step (o MusicGen-melody), en diferentes sonidos para producir tres variaciones en la misma melodía, calculación y similitud de CLAP de la palabra para probar a la misma.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 弗雷歇音频距离（FAD） | 音频版 FID | 真实与生成音频嵌入分布之间的弗雷歇距离。 |
| 色度图（Chromagram） | 用音高表示旋律 | 每帧 12 维向量，是旋律条件输入。 |
| 分轨（Stems） | 乐器轨道 | 分离出的低音、鼓、人声、旋律 WAV。 |
| 局部重绘（Inpainting） | 重新生成某一段 | 遮蔽时间窗，让模型只重生成该处。 |
| 对比语言–音频预训练（CLAP） | 文本–音频版 CLIP | 对比式音频–文本嵌入，评估两者对齐。 |
| EnCodec | 音乐编解码器 | MusicGen 使用的 Meta 神经编解码器，32 kHz、4 个码本。 |

## 延伸阅读(Lea más)

- [Copet 等（2023）：MusicGen 论文](https://arxiv.org/abs/2306.05284): abierto de regreso a la base
- [Evans 等（2024）：Stable Audio Open 论文](https://arxiv.org/abs/2407.14358)El proyecto de diseño de la empresa
- [ACE-Step 项目](https://github.com/ace-step/ACE-Step):2026  4月推出的 开放 40 亿参数完整歌曲生成器──
- [Suno v5 平台文档](https://suno.com): líder en calidad comercial
- [AudioLDM2 论文](https://arxiv.org/abs/2308.05734): para la posible expansión de la música y el efecto sonoro.
- [WMG 与 Suno 和解报道](https://www.musicbusinessworldwide.com/warner-music-group-settles-with-suno-strikes-first-of-its-kind-deal-with-ai-song-generator/):2025 年 11 月的先例──
