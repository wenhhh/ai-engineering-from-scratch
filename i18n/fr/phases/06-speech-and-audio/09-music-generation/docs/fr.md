# 音乐生成:MusicGen、Stable Audio、Suno 与许可变局(Music Generation  MusicGen, Stable Audio, Suno, et le séisme de licence)

> 2026 années dans le domaine de la production de musique,Suno v5 和 Udio v4 主导商业市场,MusicGen、Stable Audio Open 和 ACE-Step 领先开源领域──技术问题大体解决,法律问题(Warner Music 的 5 亿美元和解、UMG 和解) en 20252026 ans remodèle le secteur──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（频谱图），阶段 4 · 10（扩散模型）
**Time:** ~75 分钟

## 问题(Le problème)

De texte généré de 30 secondes à 4 minutes de musique, contenant des chansons, des voix et des structures.

1. **器乐生成（Instrumental Generation）。**带温暖键盘音色的低保真哈鼓点之类文本 → 音频──模型包括 MusicGen、Stable Audio、AudioLDM──
2. **歌曲生成（Song Generation，含人声与歌词）。** About得克萨斯雨夜的乡村歌曲 → 完整歌曲──模型包括Suno、Udio、YuE、ACE-Step──
3. **条件化 / 可控生成（Conditional / Controllable）。**延长已有段段、重生桥段、切换流派、分离分轨或局部重绘──Udio's local重绘加分轨分离是2026 年需要对标的功能──

## 概念(Le concept)

![音乐生成：词元语言模型与扩散，以及 2026 年模型版图](../assets/music-generation.svg)

### Le modèle de langage de la langue est le codec neuronal.

Meta **MusicGen**(2023, MIT) et de nombreux modèles dérivés, en termes de textes ou de旋律 emplacés, auto-retour prédiction EnCodec 词元(32 kHz、4 个码本), reutilisation EnCodec 解码──参数 3 亿至 33 亿,是强基线,但超过 30 秒便力不从心──

**ACE-Step**(Open Source, 40 milliards de paramètres XL 于 2026 4月发布) Cette méthode s'étendra à la production d'une chanson complète à condition de paroles, est le projet le plus proche de Suno.

### 梅特征或潜变量上的扩散 (diffusion sur les fondements ou les latences)

**Stable Audio（2023）**Avec **Stable Audio Open（2024）**Il est également possible de faire une diffusion potentielle sur le son comprimé.

**AudioLDM / AudioLDM2**: adoption du texte à l'image et potentielle propagation du texte à la musique, promotion de la musique, son et son.

### 混合生产方案:Suno、Udio 与 Lyria(Hybrid (production)  Suno, Udio, Lyria)

权重不公开──可能采用自归编解码词元语言模型,加基于扩散的声码器,以及专门的人声、鼓点、旋律头──Suno v5(2026) selon le classement de qualité de l'ELO 1293 领先量榜──Udio v4 增加局部重绘和分轨分离,低音、鼓、人声可单独下载──

### 评估(Évaluation)

- **弗雷歇音频距离（Fréchet Audio Distance，FAD）。**Utilisation de la VGGish ou des caractéristiques de PANN, mesure la production de son et de la répartition du réel à la distance de la plage de l'intégration, plus basse et mieux.
- **音乐性（主观）。**Il est le premier à avoir été créé.
- **文本–音频对齐。**提示词与输出间的对比语言音频预训练(Contrastive Language-Audio Pretraining,CLAP) 分数──
- **音乐性伪影。**转场不合拍、人声乐句漂移、 plus de 30 secondes après la perte de la structure。

## Carte modèle 2026)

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

## 法律环境,20252026 年(Le paysage juridique (2025-2026))

- **Warner Music 与 Suno 和解。**Le groupe a été créé en 1999 pour la création de son propre groupe de musique, qui a été créé en 1999 par le groupe de musique et de musique.
- **欧盟《人工智能法案》**avec**加州 SB 942**Il faut dévoiler l'IA.
- **Riffusion / MusicGen**Utilisation MIT, pas de contrat, mais ne fournit pas de voix des commerçants.

Mode de livraison en toute sécurité:

1. 仅生成器乐(MusicGen、Stable Audio Open,MIT/CC0 输出)
2. Utilisation de l'API commerciale (Suno, Audio, ElevenLabs Music), génération par génération
3. En formation sur le livre de chansons autodidacte ou autorisé, la plupart des entreprises ont finalement choisi cette voie.
4. Pour générer du contenu ajouter de l'empreinte et des données.

```figure
sp-codec-tokens
```

## 动手实现(Cachez-le)

### 第 1 步:用 MusicGen 生成(Étapes 1: générer avec MusicGen)

```python
from audiocraft.models import MusicGen
import torchaudio

model = MusicGen.get_pretrained("facebook/musicgen-small")
model.set_generation_params(duration=10)
wav = model.generate(["upbeat synthwave with driving drums, 128 BPM"])
torchaudio.save("out.wav", wav[0].cpu(), 32000)
```

3 gros:`small`- Je suis en train de vous dire.`medium`15 milliards de personnes`large`Cette idée est-elle valable ?

### 第 2 步:旋律条件化(Étapes 2: conditionnement de la mélodie)

```python
melody, sr = torchaudio.load("humming.wav")
wav = model.generate_with_chroma(
    ["jazz piano cover"],
    melody.squeeze(),
    sr,
)
```

Musique Gen-melodie 接收色度图(Chromagram), retenir la musique调并替换音色, adapté 把这段旋律改成弦乐四重奏──

### 第 3 步:FAD 评估(Étapes 3: Évaluation du FAD)

```python
from frechet_audio_distance import FrechetAudioDistance
fad = FrechetAudioDistance()

fad.get_fad_score("generated_folder/", "reference_folder/")
```

計算 VGGish 嵌入距離, adapté aux épreuves de retour de classe, mais ne peut pas remplacer la réalité 听──

### 第 4 步:加入大语言模型音乐工作流(Étapes 4: ajout à la LM-music workflow)

结合第78 课的思路:

```python
prompt = "Write a 30-second jazz loop. Describe the drums, bass, and piano voicing."
description = llm.complete(prompt)
music = musicgen.generate([description], duration=30)
```

## 实际应用(Utilisez-le)

| 目标 | 技术栈 |
|------|-------|
| 器乐声音设计 | Stable Audio Open |
| 游戏 / 自适应音乐 | Google Lyria RealTime（闭源） |
| 带人声完整歌曲，商业 | 有明确许可的 Suno v5 或 Udio v4 |
| 带人声完整歌曲，开放 | ACE-Step XL 或 YuE |
| 短广告曲 | 以哼唱参考做旋律条件的 MusicGen |
| 音乐视频背景 | MusicGen 加 Stable Video Diffusion |

## 2026 années encore entrer en production problèmes(Pages qui sont encore expédiés en 2026)

- **借提示词规避版权。**Taylor Swift 风格的歌曲:商业 Suno/Udio 已过此类请求,开放模型不会──需要自己的过列表──
- **超过 30 秒后的重复与漂移。**La production de l'équipement est une activité de production de l'équipement.
- **速度漂移。**模型会偏离每分钟拍数(Beats Per Minute,BPM) 』在提示词中标注 BPM,再用图书的 `beat_track`后置 选──
- **人声可懂度。**Suno 表现出色, open模型的词语常含糊──歌词重要时,使用商业API或微调──
- **单声道输出。**Open model génère un seul son ou un faux son.

## 交付成果(Envoyez-le)

保存为 `outputs/skill-music-designer.md` Pour la production de musique, le déploiement de choix de modèle, de stratégie de licence, de durée et de structure, ainsi que la divulgation des données.

## 练习(Les exercices)

1. **简单。**运行  référencement`code/main.py`Il est utilisé pour la production de symboles ASCII et pour la production de chords et de tambour.
2. **中等。**Montage`audiocraft`, avec MusicGen-small 针对4 种流派提示词生成10秒片段,对照参考流派集测量 FAD──
3. **困难。**Utilisation de l'ACE-Step (ou de la musique générée par la mélodie), en utilisant différents sons pour produire trois variantes de la même mélodie, calculer la similitude de la CLAP et de la mélodie pour vérifier la même mélodie.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 弗雷歇音频距离（FAD） | 音频版 FID | 真实与生成音频嵌入分布之间的弗雷歇距离。 |
| 色度图（Chromagram） | 用音高表示旋律 | 每帧 12 维向量，是旋律条件输入。 |
| 分轨（Stems） | 乐器轨道 | 分离出的低音、鼓、人声、旋律 WAV。 |
| 局部重绘（Inpainting） | 重新生成某一段 | 遮蔽时间窗，让模型只重生成该处。 |
| 对比语言–音频预训练（CLAP） | 文本–音频版 CLIP | 对比式音频–文本嵌入，评估两者对齐。 |
| EnCodec | 音乐编解码器 | MusicGen 使用的 Meta 神经编解码器，32 kHz、4 个码本。 |

## 延伸阅读(Profondir la lecture)

- [Copet 等（2023）：MusicGen 论文](https://arxiv.org/abs/2306.05284): ouverture de retour à la base de données
- [Evans 等（2024）：Stable Audio Open 论文](https://arxiv.org/abs/2407.14358)Le programme de conception est un programme de conception.
- [ACE-Step 项目](https://github.com/ace-step/ACE-Step):2026  4 月推出的 开放 40 亿参数完整歌曲生成器──
- [Suno v5 平台文档](https://suno.com): leader de la qualité commerciale
- [AudioLDM2 论文](https://arxiv.org/abs/2308.05734): pour la propagation potentielle de la musique et de l'écoute.
- [WMG 与 Suno 和解报道](https://www.musicbusinessworldwide.com/warner-music-group-settles-with-suno-strikes-first-of-its-kind-deal-with-ai-song-generator/):2025  11 月 前例
