# 音乐生成:MusicGen、Stable Audio、Suno 与许可变局(Music Generation  MusicGen, Stable Audio, Suno, e o Terremoto de Licença)

> 2026 音乐生成领域,Suno v5 和 Udio v4 主导商业市场,MusicGen、Stable Audio Open 和 ACE-Step 领先开源领域──技术问题大体解决,法律问题(Warner Music 的 5 亿美元和解、UMG 和解) em 20252026 年重塑行业──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（频谱图），阶段 4 · 10（扩散模型）
**Time:** ~75 分钟

## 问题(O problema)

Do texto gerado 30 segundos a 4 minutos de música, contém canções, voz e estrutura.

1. **器乐生成（Instrumental Generation）。**带温暖键盘音色的低保真哈鼓点之类文本 → 音频──模型包括 MusicGen、Stable Audio、AudioLDM──
2. **歌曲生成（Song Generation，含人声与歌词）。** Sobre o que aconteceu na noite da chuva  → 完整歌曲──模型包括 Suno、Udio、YuE、ACE-Step──
3. **条件化 / 可控生成（Conditional / Controllable）。**延长已有段段、重新生成桥段、切换流派、分离分轨或局部重绘──Udio's局部重绘加分轨分离是2026 年需要对标的功能──

## 概念(O conceito)

![音乐生成：词元语言模型与扩散，以及 2026 年模型版图](../assets/music-generation.svg)

### 神经编解码词元上的语言模型(Token LM sobre tokens neural-codec)

Meta de **MusicGen**(2023, MIT)及众多衍生模型,以文本或旋律嵌入为条件,自归预测 EnCodec 词元(32 kHz、4 个码本), reutilize EnCodec 解码──参数 3 亿至 33 亿,是强基线,但超过 30 秒便力不从心──

**ACE-Step**(Open Source, 40 bilhões de parâmetros XL                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                

### 梅特征或潜变量上的扩散 (difusão sobre fusões ou latentes)

**Stable Audio（2023）**Com**Stable Audio Open（2024）**Em um volume de som comprimido, a expansão potencial é realizada.

**AudioLDM / AudioLDM2**A adopção do texto para imagens, a potencial expansão de texto para a audiência, a promoção para música, efeitos sonoros e语音.

### 混合生产方案:Suno、Udio 与 Lyria(Híbrido (produção)  Suno, Udio, Lyria)

权重不公开──可能采用自归编解码词元语言模型,加基于扩散的声码器,以及专门的人声、鼓点、旋律头──Suno v5(2026) com ELO 1293 领先质量榜──Udio v4 增加局部重绘和分轨分离,低音、鼓、人声可单独下载──

### 评估(Evaluation)

- **弗雷歇音频距离（Fréchet Audio Distance，FAD）。**Usar VGGish ou PANNs características, medir a produção de áudio e o real áudio distribuído na distância de nível embutida, cada vez menor e melhor.
- **音乐性（主观）。**O que é que é que é?
- **文本–音频对齐。**提示词与输出间的对比语言音频预训练(Contrastive Language-Audio Pretraining, CLAP) 分数──
- **音乐性伪影。**转场不合拍、人声乐句漂移、 mais de 30 segundos depois a estrutura foi perdida。

## 2026 年模型版图(2026 mapa modelo)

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

## 法律环境,20252026 年(O cenário legal (2025-2026))

- **Warner Music 与 Suno 和解。**O grupo de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa em pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa em pesquisa de pesquisa de pesquisa em pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa em pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa em pesquisa de pesquisa em pesquisa de pesquisa em pesquisa de
- **欧盟《人工智能法案》**Com**加州 SB 942**É preciso revelar a arte de produzir música.
- **Riffusion / MusicGen**Utilize MIT  Permissão, não há acordo, mas não fornece voz de empresários.

Modelo de entrega segura:

1. 仅生成器乐(MusicGen、Stable Audio Open,MIT/CC0 输出)
2. Utilize API comercial ((Suno、Udio、ElevenLabs Music), de forma gradual
3. Em formação em sua própria ou autorizada biblioteca, a maioria das empresas finalmente escolheu este caminho.
4. Para gerar conteúdo adicionar água e dados.

```figure
sp-codec-tokens
```

## 动手实现(Construir)

### 第 1 步:用 MusicGen 生成(Passo 1: gerar com MusicGen)

```python
from audiocraft.models import MusicGen
import torchaudio

model = MusicGen.get_pretrained("facebook/musicgen-small")
model.set_generation_params(duration=10)
wav = model.generate(["upbeat synthwave with driving drums, 128 BPM"])
torchaudio.save("out.wav", wav[0].cpu(), 32000)
```

Três grandes:`small`- Não, não.`medium`(15 mil milhões)`large`O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?

### 第 2 步:旋律条件化(Passo 2: condicionamento da melodia)

```python
melody, sr = torchaudio.load("humming.wav")
wav = model.generate_with_chroma(
    ["jazz piano cover"],
    melody.squeeze(),
    sr,
)
```

MúsicaGênero-melodia 接收色度图(Chromagram), retenção曲调并替换音色, adaptado把这段旋律改成弦乐四重奏──

### 第 3 步:FAD 评估(Passo 3: Avaliação do FAD)

```python
from frechet_audio_distance import FrechetAudioDistance
fad = FrechetAudioDistance()

fad.get_fad_score("generated_folder/", "reference_folder/")
```

計算 VGGish 嵌入距離,适合流派级回归测试,但不能替代真人听──

### 第 4 步:加入大语言模型音乐工作流(Passo 4: adição ao fluxo de trabalho de LLM-música)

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

## 2026 anos ainda entrar em produção problemas ((Trampas que ainda enviam em 2026)

- **借提示词规避版权。**Taylor Swift 风格的歌曲:商业 Suno/Udio 已过此类请求,开放模型不会──需要自己的过列表──
- **超过 30 秒后的重复与漂移。**Auto-regressão do modelo: ciclo de produção, processo de transformação de múltiplas gerações, ou processo de transformação de uma estrutura em fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase de fase
- **速度漂移。**模型会偏离每分钟拍数(Beats Per Minute,BPM) 』在提示词中标注 BPM,再用图书馆的 `beat_track`后置选──
- **人声可懂度。**Suno 表现出色,开放模型的词语常含糊──歌词重要时,使用商业API或微调──
- **单声道输出。**Open model generating single voiceway or pseudo-tropiano voice.  Use correct tropiano voice rebuilding improvements, e.g. ezst  Cartesia's tropiano voice propagation

## 交付成果(Enviá-lo)

保存为 `outputs/skill-music-designer.md` para a produção musical, a implementação de modelos de seleção, estratégias de licença, tempo e estrutura de programação, bem como a divulgação de dados.

## 练习(Exercícios)

1. **简单。**运行 `code/main.py` É uma forma de reprodução de música em formato de música, que é uma forma de reprodução de música em formato de música.
2. **中等。**Instalação`audiocraft`, us MusicGen-small 针对 4 种流派提示词生成 10 秒片段,对照参考流派集测量 FAD──
3. **困难。**Utilize ACE-Step (ou MusicGen-melody), em diferentes tons de notas para produzir três variações na mesma melodia, calculação e comparação de notas para verificar a mesma.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 弗雷歇音频距离（FAD） | 音频版 FID | 真实与生成音频嵌入分布之间的弗雷歇距离。 |
| 色度图（Chromagram） | 用音高表示旋律 | 每帧 12 维向量，是旋律条件输入。 |
| 分轨（Stems） | 乐器轨道 | 分离出的低音、鼓、人声、旋律 WAV。 |
| 局部重绘（Inpainting） | 重新生成某一段 | 遮蔽时间窗，让模型只重生成该处。 |
| 对比语言–音频预训练（CLAP） | 文本–音频版 CLIP | 对比式音频–文本嵌入，评估两者对齐。 |
| EnCodec | 音乐编解码器 | MusicGen 使用的 Meta 神经编解码器，32 kHz、4 个码本。 |

## 延伸阅读(Ler mais)

- [Copet 等（2023）：MusicGen 论文](https://arxiv.org/abs/2306.05284)O que é que é o "Centro de Investimento"?
- [Evans 等（2024）：Stable Audio Open 论文](https://arxiv.org/abs/2407.14358)O programa é o seguinte:
- [ACE-Step 项目](https://github.com/ace-step/ACE-Step):2026  4 月推出的开放 40 亿参数完整歌曲生成器──
- [Suno v5 平台文档](https://suno.com): líder em qualidade comercial
- [AudioLDM2 论文](https://arxiv.org/abs/2308.05734): para a potencial expansão da música e do efeito sonoro.
- [WMG 与 Suno 和解报道](https://www.musicbusinessworldwide.com/warner-music-group-settles-with-suno-strikes-first-of-its-kind-deal-with-ai-song-generator/):2025 年 11 月 の先例。
