# 神经音频编解码器:EnCodec、SNAC、Mimi、DAC 与语义声学分离(Neural Audio Codecs  EnCodec, SNAC, Mimi, DAC y el Seántico-Acoustic Split)

> La generación de sonido de 2026 años se basa casi en palabras. EnCodec, SNAC, Mimi y DAC continuará transformándose en transformador. Se puede predecir la secuencia de separación.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（频谱图），阶段 10 · 11（量化），阶段 5 · 19（子词分词）
**Time:** ~60 分钟

## 问题(El problema)

语言模型处理离散词元,音频却是连续的. 语言模型处理离散词元,音频却是连续的. 语言模型处理词元,音频却是连续的. 语言模型处理离散词元,音频却是连续的. 语音或音乐构建类似于大语言模型的系统,例如 MusicGen、Moshi、Sesame CSM、VibeVoice、Orpheus,首先需要**神经音频编解码器（Neural Audio Codec）**Un codificador aprendido, se dispersará en palabras de la letra pequeña;

Actualmente se forman dos clases:

1. **重建优先编解码器（Reconstruction-First Codecs）**, como EnCodec、DAC──优化感知音质,词元属于声学表示,涵盖说话人身份、音色、背景噪音等一切内容──
2. **语义优先编解码器（Semantic-First Codecs）**, como Mimi(Kyutai)、SpeechTokenizer。强制第一码本编码语言或音素内容, usualmente a través de WavLM 蒸实现,后续码本表示声学细节。

El año 2024-2026**用纯重建编解码器从文本生成语音，语音会模糊**◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊    ◊ ◊ ◊ ◊                                                                                                                                                 

## 概念(El concepto)

![四类编解码器版图：EnCodec、DAC、多尺度 SNAC 与语义加声学 Mimi](../assets/codec-comparison.svg)

### 核心技巧:残差向量量化 (RVQ) El truco principal: Cuantización de vectores residuales (RVQ))

单个大码本若要高质量,需要数百万码字──因此, todos los modernos**残差向量量化（Residual Vector Quantization，RVQ）**Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categoría: Categor$1024^8 = 10^{24}$¿Qué es eso?

推理时,解码器对每选中的全部码字求和进行重建──

### 2026 años importantes cuatro codificadores los cuatro códecs que importan en 2026)

**EnCodec（Meta，2022）。**基线方案,波形编码器解码器加 RVQ 瓶──24 kHz, disponible 32 个码本,默认 4 个码本、1.5 kbps──采用 `1D conv + transformer + 1D conv`La arquitectura, la música, la música.

**DAC（Descript，2023）。**Utiliza L2 归化码本、周期激活函数和改进损失的 RVQ──重建保真度最高,12 个码本时有时难以区分──44.1 kHz 全频带──

**SNAC（Hubert Siuzdak，2024）。**RVQ de múltiples dimensiones: la tasa de frecuencia de un libro de código grosso es inferior a la de un libro de código pequeño, con aproximadamente 12 Hz de grosso 草图加 50 Hz 细节对音频分层建模──Orpheus-3B utiliza, ya que la estructura de la estructura se adapta a la generación de modelos basados en lenguaje──

**Mimi（Kyutai，2024）。**改变 2026 年格局的方案──率只有12.5 Hz,8 个码本、4.4 kbps──码本 0 **从 WavLM 蒸馏**, training its prediction WavLM's语音内容特征;码本 17 表示声学残差──该分离支 Moshi(第 15 课) y Sesame CSM──

### 率对语言建模的重要性 (la importancia de las tasas de marco para la modelado de idiomas)

率越低,序列越短,语言模型越快──

| 编解码器 | 帧率 | 1 秒的帧数 | 适用场景 |
|-------|-----------|----------------|---------|
| EnCodec-24k | 75 Hz | 75 | 音乐、通用音频 |
| DAC-44.1k | 86 Hz | 86 | 高保真音乐 |
| SNAC-24k（粗尺度） | ~12 Hz | 12 | 高效自回归语言模型 |
| Mimi | 12.5 Hz | 12.5 | 流式语音 |

En 12,5 Hz, bajo 10, segundos, sólo 125 个编解码,Transformer 很容易预测.

### 语义与声学词元(Token semánticos vs acústicos)

```
frame_t → [semantic_token_t, acoustic_token_0_t, acoustic_token_1_t, ..., acoustic_token_6_t]
```

- **语义词元（Semantic Token，Mimi 码本 0）。**编码所说内容:音素、词和内容, mediante la ayuda de la agencia de noticias de la India.
- **声学词元（Acoustic Tokens，码本 1–7）。**编码音色、说话人身份、律、背景噪音和精细信息──

Autorecambio de lenguaje modelo primero en texto en condiciones de predicción de palabras, reocupado en términos y palabras.

### 2026 年重建质量,每秒比特数越低越好(2026 calidad de reconstrucción (bites por segundo, menor bitrate es mejor))

| 编解码器 | 码率 | PESQ | ViSQOL |
|-------|---------|------|--------|
| Opus-20kbps | 20 kbps | 4.0 | 4.3 |
| EnCodec-6kbps | 6 kbps | 3.2 | 3.8 |
| DAC-6kbps | 6 kbps | 3.5 | 4.0 |
| SNAC-3kbps | 3 kbps | 3.3 | 3.8 |
| Mimi-4.4kbps | 4.4 kbps | 3.1 | 3.7 |

Opus y otros codificadores tradicionales siguen siendo líderes en la calidad de percepción de unidades de bits.**离散词元**(Opus 不提供) y**生成模型质量**(Lenguaje modelo utiliza estos palabras para hacer qué)

```figure
rvq-codec-cascade
```

## 动手实现(Construirlo)

### 第 1 步:用EnCodec 编码(Pase 1: codificar con EnCodec)

```python
from encodec import EncodecModel
import torch

model = EncodecModel.encodec_model_24khz()
model.set_target_bandwidth(6.0)  # kbps

wav = torch.randn(1, 1, 24000)
with torch.no_grad():
    encoded = model.encode(wav)
codes, scale = encoded[0]
# codes: (1, n_codebooks, n_frames), dtype=int64
```

6 kbps 时`n_codebooks=8`, cada código de letras tiene un valor de 01023, es decir, 10 位.

### 第 2 步:解码并测量重建(Pase 2: decodificar y medir la reconstrucción)

```python
with torch.no_grad():
    wav_recon = model.decode([(codes, scale)])

from torchaudio.functional import compute_deltas
import torch.nn.functional as F

mse = F.mse_loss(wav_recon[:, :, :wav.shape[-1]], wav).item()
```

### 第 3 步:Mimi 风格的语义声学分离(Etap 3: la división semántica-acústica (estilo de Mimi))

```python
from moshi.models import loaders
mimi = loaders.get_mimi()

with torch.no_grad():
    codes = mimi.encode(wav)  # shape (1, 8, frames@12.5Hz)

semantic = codes[:, 0]
acoustic = codes[:, 1:]
```

语义码本 0 con WavLM 对齐―― puedes entrenar el texto a la transformación de la lengua, la palabra表远小于直接生成音频的方案, volver a usar un desordenador de voz independiente a la onda, para que el habla se refiera a la generación de condiciones――

### 第 4 步:为何编解码词元上的自归语言模型有效(4o paso: por qué funciona AR LM sobre los tokens de codec)

10 segundos de voz en Mimi de 12.5 Hz ∼ 8 个码本下:

```math
N_{\text{tokens}} = 10 \times 12.5 \times 8 = 1000 \text{ tokens}
```

1000 个词元对变压器 只是很短的上下文──2.56 亿参数的变压器可在现代GPU上以毫秒级耗时生成10秒语音──

## 实际应用(Use It)

将问题映射到编解码器:

| 任务 | 编解码器 |
|------|-------|
| 通用音乐生成 | EnCodec-24k |
| 最高保真重建 | DAC-44.1k |
| 语音上的自回归语言模型（TTS） | SNAC 或 Mimi |
| 流式全双工语音 | Mimi（12.5 Hz） |
| 带文本的音效库 | EnCodec 加 T5 条件 |
| 细粒度音频编辑 | DAC 加局部重绘 |

经验法则:**构建生成模型，先用 Mimi 或 SNAC；构建压缩流水线，用 Opus。**

## 常见陷(Pitras)

- **码本过多。**增加码本会线性提高保真度,也线性增加语言模型序列长度──至812 个就停止──
- **帧率不匹配。**En 12.5 Hz Mimi 上训练语言模型,再到50 Hz EnCodec 上微调,会静默失败──
- **假定各码本等价。**El código de Mimi lleva contenido, pierde destruye comprensibilidad; el código de Mimi 7 pierde casi no se percibe.
- **只看重建质量。**La reconstrucción del código puede ser muy buena, pero cuando la estructura de los idiomas es diferente, el modelo de lenguaje sigue siendo inútil.

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-codec-picker.md`◊ para una tarea de generación o compresión determinada seleccionar un código.

## 练习(Ejercicios)

1. **简单。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, implementar la enseñanza con un escalador de residuos, y aumentar la cantidad de errores de reconstrucción en el tiempo.
2. **中等。**Instalación`encodec`, en la que se deja un texto en el que se comparan 1⁄4, 8⁄32 个码本, dibujar PESQ o error medio (MSE) con variaciones en la tasa de frecuencia (ESE).
3. **困难。**Cargar Mimi y editar la parte de la película, cambiar el código 0 por el número completo de la versión de código, volver a hacer el mismo trabajo en el código 7, comparar dos tipos de daño:

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 残差向量量化（RVQ） | 残差量化 | 小码本级联，每个量化前一步残差。 |
| 帧率（Frame Rate） | 编解码器速度 | 每秒词元帧数，越低则语言模型越快。 |
| 语义码本（Semantic Codebook） | Mimi 的码本 0 | 从自监督特征蒸馏、编码内容的码本。 |
| 声学码本（Acoustic Codebooks） | 其余全部 | 音色、韵律、噪声和精细信息。 |
| 语音质量感知评估（PESQ）/ 虚拟语音质量客观评估（ViSQOL） | 感知质量 | 与平均意见分（MOS）相关的客观指标。 |
| EnCodec | Meta 编解码器 | RVQ 基线，MusicGen 使用它。 |
| Mimi | Kyutai 编解码器 | 12.5 Hz 帧率、语义–声学分离，支撑 Moshi。 |

## 延伸阅读(Lea más)

- [Défossez 等（2023）：EnCodec 论文](https://arxiv.org/abs/2210.13438):RVQ 基线。
- [Kumar 等（2023）：Descript 音频编解码器 DAC](https://arxiv.org/abs/2306.06546)El mejor programa de seguridad.
- [Siuzdak（2024）：SNAC 论文](https://arxiv.org/abs/2410.14411):多尺寸 RVQ。
- [Kyutai（2024）：Mimi 编解码器说明](https://kyutai.org/codec-explainer)El lenguaje de la voz se separa de la onda de la voz.
- [Borsos 等（2023）：AudioLM 论文](https://arxiv.org/abs/2209.03143):两阶段语义 / 声学范式。
- [Zeghidour 等（2021）：SoundStream 论文](https://arxiv.org/abs/2107.03312): original utilizable RVQ 编解码器──
