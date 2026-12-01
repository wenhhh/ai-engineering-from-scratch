# 神经音频编解码器:EnCodec、SNAC、Mimi、DAC 与语义声学分离(Neural Audio Codecs  EnCodec, SNAC, Mimi, DAC et le séparation sémantique-acoustique)

> La production de son en 2026 est basée sur des mots. EnCodec, SNAC, Mimi et DAC vont continuer à se transformer en transformateur.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（频谱图），阶段 10 · 11（量化），阶段 5 · 19（子词分词）
**Time:** ~60 分钟

## 问题(Le problème)

语言模型处理离散词元,音频却是连续的. Il faut construire un système similaire à un grand modèle de langage pour le langage ou la musique, par exemple MusicGen, Moshi, Sesame CSM, VibeVoice, Orpheus, tout d'abord.**神经音频编解码器（Neural Audio Codec）**Un éditeur apprit à dissoudre le son en petits mots.

Actuellement, deux catégories sont formées:

1. **重建优先编解码器（Reconstruction-First Codecs）**, comme EnCodec、DAC──, améliorer le sens de la voix, les mots appartiennent à la 声学表示, couvrent le langage de la personne identité、音色、背景噪音 etc. tout le contenu──
2. **语义优先编解码器（Semantic-First Codecs）**, comme Mimi(Kyutai)、SpeechTokenizer。强制第一码本编码语言或音素内容, généralement par l'intermédiaire de WavLM 蒸实现,后续码本表示声学细节。

Les résultats de l'année 2024-2026 sont:**用纯重建编解码器从文本生成语音，语音会模糊**◊编解码词元语言模型必须同时学习语言结构和声学结构在同一码本中,难以扩展――将语义放在码本 0、声学放在码本 1N,正是Moshi 和芝麻CSM 能够工作的原因――

## 概念(Le concept)

![四类编解码器版图：EnCodec、DAC、多尺度 SNAC 与语义加声学 Mimi](../assets/codec-comparison.svg)

### 核心技巧:残差向量量化 (RVQ)

单个大码本若要高质量,需要数百万码字──因此, tous les appareils de résolution audio modernes sont utilisés**残差向量量化（Residual Vector Quantization，RVQ）**: classe un peu plus petit codebook. Première éditeur de code de sortie, deuxième éditeur de code de résidu, selon ce type de recommandation.$1024^8 = 10^{24}$Il y a une autre.

推理时,解码器 pour chaque code de la sélection et effectuer la reconstruction

### 2026: Les quatre codecs qui comptent en 2026)

**EnCodec（Meta，2022）。**基线方案,波形编码器解码器加 RVQ 瓶──24 kHz, disponible 32 个码本, par défaut 4 个码本、1.5 kbps──采用 `1D conv + transformer + 1D conv`La musique, la musique, la musique.

**DAC（Descript，2023）。**Utilisation de l2 归化码本、周期激活函数和改进损失的RVQ── dans un codex ouvert, la hauteur de la réconstruction est de 12 个码本时有时与原始语音难区分──44.1 kHz 全频带──

**SNAC（Hubert Siuzdak，2024）。**RQM à plusieurs dimensions: le taux de fréquence de grosse bande passante est inférieur à celui de petit bande passante, avec une fréquence d'environ 12 Hz, avec un détail de 50 Hz. Orpheus-3B utilise cette méthode, car la structure de la bande passante est adaptée à la production de modèles linguistiques.

**Mimi（Kyutai，2024）。**改变 2026 年格局的方案──率只有12.5 Hz,8 个码本、4.4 kbps──码本 0 **从 WavLM 蒸馏**, train its prédiction Les caractéristiques du contenu du langage de WavLM;码本 17 表示声学残差──该分离支 Moshi(第 15 课)

### 率对语言建模的重要性 (la valeur des taux de cadres est importante pour la modélisation des langues)

率越低,序列越短,语言模型越快──

| 编解码器 | 帧率 | 1 秒的帧数 | 适用场景 |
|-------|-----------|----------------|---------|
| EnCodec-24k | 75 Hz | 75 | 音乐、通用音频 |
| DAC-44.1k | 86 Hz | 86 | 高保真音乐 |
| SNAC-24k（粗尺度） | ~12 Hz | 12 | 高效自回归语言模型 |
| Mimi | 12.5 Hz | 12.5 | 流式语音 |

En seulement 12,5 Hz, le transformateur est facile à prévoir.

### 语义与声学词元(Token sémantique contre acoustique)

```
frame_t → [semantic_token_t, acoustic_token_0_t, acoustic_token_1_t, ..., acoustic_token_6_t]
```

- **语义词元（Semantic Token，Mimi 码本 0）。**编码所说内容:音素、词和内容,通过辅助预测损失从波LM 蒸──
- **声学词元（Acoustic Tokens，码本 1–7）。**编码音色、说话人身份、律、背景噪音和精细信息──

Autoreclassification du langage: TTS) (en anglais seulement, TTS)

### 2026 年重建质量,每秒比特数越低越好(2026 qualité de reconstruction (bits par seconde, moins de bitrate est mieux))

| 编解码器 | 码率 | PESQ | ViSQOL |
|-------|---------|------|--------|
| Opus-20kbps | 20 kbps | 4.0 | 4.3 |
| EnCodec-6kbps | 6 kbps | 3.2 | 3.8 |
| DAC-6kbps | 6 kbps | 3.5 | 4.0 |
| SNAC-3kbps | 3 kbps | 3.3 | 3.8 |
| Mimi-4.4kbps | 4.4 kbps | 3.1 | 3.7 |

L'Opus et les codes classiques sont toujours à la pointe de la qualité de perception des unités.**离散词元**(Opus n'est pas fourni)**生成模型质量**(L'utilisation de ces mots est possible)

```figure
rvq-codec-cascade
```

## 动手实现(Cachez-le)

### 第 1 步:用EnCodec 编码(Étapes 1: encoder avec EnCodec)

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

6 kbps 时`n_codebooks=8`, chaque code prend une valeur de 01023, c'est-à-dire 10 places.

### 第 2 步:解码并测量重建(Étapes 2: décode et mesure la reconstruction)

```python
with torch.no_grad():
    wav_recon = model.decode([(codes, scale)])

from torchaudio.functional import compute_deltas
import torch.nn.functional as F

mse = F.mse_loss(wav_recon[:, :, :wav.shape[-1]], wav).item()
```

### 第 3 步:Mimi 风格的语义声学分离(Étapes 3: la séparation sémantique-acoustique (à la manière de Mimi))

```python
from moshi.models import loaders
mimi = loaders.get_mimi()

with torch.no_grad():
    codes = mimi.encode(wav)  # shape (1, 8, frames@12.5Hz)

semantic = codes[:, 0]
acoustic = codes[:, 1:]
```

语义码本 0 avec WavLM 对齐──你可以训练文本到语义的变化器,词表远小于直接生成音频的方案,再使用独立的声学到波形解码器,以说话人参考为条件生成──

### 第 4 步:为何编解码词元上的自归语言模型有效(Étapes 4: pourquoi AR LM sur les jetons codec fonctionne)

10 secondes de voix dans les 12,5 Hz de Mimi 、 8 个码本下:

```math
N_{\text{tokens}} = 10 \times 12.5 \times 8 = 1000 \text{ tokens}
```

1000 mots pour Transformer 只是很短的上下文──2.56 milliards de paramètres de Transformer pouvant être généré en 10 secondes de temps par GPU moderne.

## 实际应用(Utilisez-le)

Pour le schéma de programmation:

| 任务 | 编解码器 |
|------|-------|
| 通用音乐生成 | EnCodec-24k |
| 最高保真重建 | DAC-44.1k |
| 语音上的自回归语言模型（TTS） | SNAC 或 Mimi |
| 流式全双工语音 | Mimi（12.5 Hz） |
| 带文本的音效库 | EnCodec 加 T5 条件 |
| 细粒度音频编辑 | DAC 加局部重绘 |

经验法则:**构建生成模型，先用 Mimi 或 SNAC；构建压缩流水线，用 Opus。**

## - Je suis en train de vous dire.

- **码本过多。**增加码本会线性提高保真度,也线性增加语言模型序列长度──至812 个就停止──
- **帧率不匹配。**À 12,5 Hz Mimi 上训练语言模型, encore à 50 Hz EnCodec 上微调,会静默失败──
- **假定各码本等价。**Le code de Mimi est un code de 7 qui est perdu, il est perdu, il est perdu, il est presque perdu.
- **只看重建质量。**La reconstruction du codeur peut être très bonne, mais lorsque la structure de la langue est différente, la génération de modèles linguistiques n'est toujours pas utile.

## 交付成果(Envoyez-le)

保存为 `outputs/skill-codec-picker.md`◊ Pour une tâche de production ou de compression de choix de codeur.

## 练习(Les exercices)

1. **简单。**运行  référencement`code/main.py`, réaliser des enseignements avec des quantificateurs de résidu accru, des mesures d'augmentation des erreurs de reconstruction de code en cours.
2. **中等。**Montage`encodec`, en laissant entendre des échanges de voix, en traçant des échanges de PESQ ou des écarts de moyenne (MSE) avec le taux de variation de la voix, en
3. **困难。**Résumé de l'article: "Résumé de l'article: "Résumé de l'article: "Résumé de l'article: "Résumé de l'article: "Résumé de l'article: "Résumé de l'article: "Résumé de l'article: "Résumé de l'article: "Résumé de l'article: "Résumé de l'article: "Résumé de l'article: "Résumé de l'article: "Résumé de l'article: "Résumé de l'article: "Résumé de l'article: "Résumé de l'article: "Résumé de l'article: "Résumé de l'article: "Résumé de l'article: "Résumé de l'article: "Résumé de l'article: "Résumé de l'article: "Résumé de l'article: "Résumé de l'article: "Résumé de l'article: "Résumé de l'article: "Résumé de la section: "Résumé de la section: "Résumé de la section: "Résumé de la section: "Résumé de la section: "Résumé du article: "Résumé du article: "Résumé du texte: "Résumé du texte: "Résumé du texte: "Résumé du texte: "Résumé du texte: "Résumé du texte est un article: "Résumé du texte est un peu modifié par la page de la page: "Résumé du texte est restant: "Résumé du texte: "Résumé du texte est une révisit:

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 残差向量量化（RVQ） | 残差量化 | 小码本级联，每个量化前一步残差。 |
| 帧率（Frame Rate） | 编解码器速度 | 每秒词元帧数，越低则语言模型越快。 |
| 语义码本（Semantic Codebook） | Mimi 的码本 0 | 从自监督特征蒸馏、编码内容的码本。 |
| 声学码本（Acoustic Codebooks） | 其余全部 | 音色、韵律、噪声和精细信息。 |
| 语音质量感知评估（PESQ）/ 虚拟语音质量客观评估（ViSQOL） | 感知质量 | 与平均意见分（MOS）相关的客观指标。 |
| EnCodec | Meta 编解码器 | RVQ 基线，MusicGen 使用它。 |
| Mimi | Kyutai 编解码器 | 12.5 Hz 帧率、语义–声学分离，支撑 Moshi。 |

## 延伸阅读(Profondir la lecture)

- [Défossez 等（2023）：EnCodec 论文](https://arxiv.org/abs/2210.13438):RVQ 基线。
- [Kumar 等（2023）：Descript 音频编解码器 DAC](https://arxiv.org/abs/2306.06546)Le programme est ouvert.
- [Siuzdak（2024）：SNAC 论文](https://arxiv.org/abs/2410.14411): plusieurs dimensions RVQ
- [Kyutai（2024）：Mimi 编解码器说明](https://kyutai.org/codec-explainer):语义声学分离与波LM 蒸──
- [Borsos 等（2023）：AudioLM 论文](https://arxiv.org/abs/2209.03143): 声学范式──: 声学范式──:
- [Zeghidour 等（2021）：SoundStream 论文](https://arxiv.org/abs/2107.03312): original可流式 RVQ 编解码器──
