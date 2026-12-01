# 音频生成(Génération audio)

> 音频是采集率 16至48 kHz的一维信号──五秒片段有80k至240k个采样点──没有变压器 直接对如此长序列做注意──2026年所有生产音频模型采用相同解法:神经编码器(Encodec、SoundStream、DAC) 以50至75 Hz 将音频压缩成离散词元,再由变压器或扩散模型生成词元──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（音频特征），阶段 6 · 04（自动语音识别），阶段 8 · 06（DDPM）
**Time:** ~45 分钟

## 问题(Le problème)

3 types de tâches de production:

1. **文本转语音（Text-to-Speech，TTS）。**给定文本产生语音──干净语音带宽窄,语音结构强,词元上的变体former 已能很好解决──VALL-E(Microsoft)、NaturalSpeech 3、ElevenLabs、OpenAI TTS──
2. **音乐生成（Music Generation）。**给定提示词(文本、旋律、和弦进行、流派)产生音乐──分布广泛得多──MusicGen(Meta)、Stable Audio 2.5、Suno v4、Udio、Riffusion──
3. **音效／声音设计（Audio Effects / Sound Design）。**给定提示词产生环境声或拟音(Foley) ――AudioGen、AudioLDM 2、Stable Audio Open。

Les trois sont basés sur un générateur de propagation.

## 概念(Le concept)

![音频生成：编解码器词元与 Transformer 或扩散](../assets/audio-generation.svg)

### 神经音频编解码器 (codecs audio neuronaux)

Encodec(Meta,2022)、SoundStream(Google,2021)、Descript Audio Codec(DAC,2023)。卷积编码器将波形压缩为逐时间步向量;残差向量量化(Résidual Vector Quantization,RVQ) mettre à chaque向量 de changer en K 个码本索引的级联──解码器逆转过程──24 kHz 音频以 2 kbps 编码, utiliser 8  75 Hz de RVQ 码本,即 600 词元/秒──

```text
波形（waveform，16000 samples/sec）
    └─ 编码器卷积（encoder conv）─┐
                                ├─ RVQ 第 1 层（layer 1）→ 75 Hz 索引（indices）
                                ├─ RVQ 第 2 层（layer 2）→ 75 Hz 索引（indices）
                                ├─ ...
                                └─ RVQ 第 8 层（layer 8）
```

### Deux paradigmes génératifs en haut)

**词元自回归（Token-autoregressive）。**Pour chaque flux, le flux est déplacé, le flux est émis en fonction du texte.

**潜空间扩散（Latent Diffusion）。**L'audioLDM 2 utilise le texte jusqu'à la fréquence de répartition jusqu'à la fréquence de répartition de l'audio.

Les tendances du monde de la musique (en anglais: Musik in the world) sont encore dominées par les mots, car ils sont naturellement adaptés à la production.

## 生产格局 (paysage de la production)

| 系统 | 任务 | 骨干 | 延迟 |
|--------|------|----------|---------|
| ElevenLabs V3 | 文本转语音（TTS） | 词元自回归与神经声码器 | 首词元约 300ms |
| OpenAI GPT-4o audio | 全双工语音 | 端到端多模态自回归 | ~200ms |
| NaturalSpeech 3 | 文本转语音（TTS） | 潜空间流匹配 | 非流式 |
| Stable Audio 2.5 | 音乐／音效（Sound Effects，SFX） | DiT 与音频潜变量流匹配 | 1 分钟片段约 10s |
| Suno v4 | 完整歌曲 | 未公开；推测为词元自回归 | 每首约 30s |
| Udio v1.5 | 完整歌曲 | 未公开 | 每首约 30s |
| MusicGen 3.3B | 音乐 | Encodec 32kHz 上的词元自回归 | 实时 |
| AudioCraft 2 | 音乐与音效 | 流匹配 | 5s 片段约 5s |
| Riffusion v2 | 音乐 | 频谱图扩散 | ~10s |

```figure
score-matching
```

## 动手实现(Cachez-le)

`code/main.py`模拟核心思路: avec deux différents styles de synthèse 音频词元序列训练微型下一词元 Transformer 风格 A 交换使用低、高词元,风格 B 单调递增) ∼以风格为条件并采样。

### 第 1 步: synthèse音频词元(Étapes 1: jetons audio synthétiques)

```python
def make_tokens(style, length, vocab_size, rng):
    if style == 0:  # "speech-like": alternating
        return [i % vocab_size for i in range(length)]
    # "music-like": ramp
    return [(i * 3) % vocab_size for i in range(length)]
```

### 第 2 步: entraîner un petit prédicteur de jetons)

Un système de prédiction de langage à double format est un système de prédiction de langage à double format.

### 第 3 步: conditions de prise de vue

给定风格词元和起始词元, de prédiction de la distribution de la même façon, continue à générer 20 à 40 词元。

## - Je suis en train de vous dire.

- **编解码器质量决定输出上限。**Si le codeur ne peut pas faire preuve de fidélité à la production de son, le générateur ne peut pas être réutilisé.
- **RVQ 误差累积。**Chaque couche de RVQ est construite avec des débris de première couche.
- **音乐结构。**75 Hz 下,30 秒词元序列 dépasse 20k 词元, pour Transformer 很难──MusicGen Utilisez la fenêtre de mouvement avec la pointe de continuation;Stable Audio Utilisez la courte vidéo加交叉淡化(Crossfading)──
- **边界伪影。**Il faut faire attention à la mise en place de la même structure.
- **对干净数据的需求。**La demande de l'Association américaine de l'industrie du enregistrement (RIAA) pour obtenir le droit de produire des chansons en ligne est en cours.
- **声音克隆伦理。**3 秒样本加文本提示词,就足够 VALL-E/XTTS/ElevenLabs 克隆声音── Tous les modèles de production doivent être utilisés avec le seul outil de sortie.

## 实际应用(Utilisez-le)

| 任务 | 2026 年技术栈 |
|------|------------|
| 商业文本转语音 | ElevenLabs、OpenAI TTS 或 Azure Neural |
| 声音克隆（已核实同意） | XTTS v2（开放）或 ElevenLabs Pro |
| 快速背景音乐 | Stable Audio 2.5 API、Suno 或 Udio |
| 带歌词音乐 | Suno v4 或 Udio v1.5 |
| 音效／拟音 | AudioCraft 2、ElevenLabs SFX 或 Stable Audio Open |
| 实时语音智能体（Agent） | GPT-4o realtime 或 Gemini Live |
| 开放权重音乐研究 | MusicGen 3.3B、Stable Audio Open 1.0、AudioLDM 2 |
| 配音／翻译 | HeyGen、ElevenLabs Dubbing |

## 交付成果(Envoyez-le)

保存 `outputs/skill-audio-brief.md` compétences de réception de la voix (en anglais seulement)  tâches, temps, style, voix, permis, sortie: modèle et gestion  suggestions  étiquettes  références  références  références  références  références  références  références  références  références  références  références  références  références  références  références  références  références  références  références  références  références  références  références  références  références  références  références  références  références  références  références  références  références  références  références  références  références  références  références  références  références  références  références                                                                                                                                               

## 练习(Les exercices)

1. **简单。**运行  référencement`code/main.py`Il est évident que la séquence de production de test est conforme à ce modèle.
2. **中等。**加入延迟并行解码,模拟必须保持一步偏移的两条词元流,训练联合预测器──
3. **困难。**Utilisation de transformateurs de visage en échange de musique Gen-small. Utilisation de trois différents éléments de texte pour produire des épisodes de 10 secondes.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 编解码器（Codec） | “神经压缩” | 音频编码器与解码器，典型输出为 50 至 75 Hz 词元。 |
| RVQ | “残差向量量化” | K 个量化器级联，各自建模前一个的残差。 |
| 词元（Token） | “一个编解码器符号” | 码本中的离散索引，通常 1024 或 2048。 |
| 延迟并行（Delayed Parallel） | “错位码本” | 以交错偏移输出 K 条词元流，缩短序列。 |
| 流匹配（Flow Matching） | “2024 年音频赢家” | 路径更直的扩散替代方案，采样更快。 |
| 声音提示（Voice Prompt） | “3 秒样本” | 引导克隆声音的说话人嵌入或词元前缀。 |
| 梅尔频谱图（Mel Spectrogram） | “可视化” | 对数幅度的感知频谱图，许多 TTS 系统采用。 |
| 声码器（Vocoder） | “梅尔到波形” | 将梅尔频谱图还原为音频的神经组件。 |

## 生产说明:音频的核心是流式输出(Note de production: l'audio est un problème de streaming)

Le temps de sortie est important, car le temps de sortie est déterminé par la vitesse de lecture et non par la vitesse de lecture. Le serveur doit générer ≥ 75 mots par seconde pour pouvoir le lire.

∆ Deux structures:

- **流匹配音频模型无法直接流式输出。**Stable Audio 2.5 avec AudioCraft 2 un fois un rendement fixe de longueur de fragmentation.

产品若是实时语音聊天或实时音乐续写,选编解码器自归路径──若是提交后染 30秒片段,流匹配在质量与总延迟上胜出──

## 延伸阅读(Profondir la lecture)

- [Défossez 等（2022）：Encodec：高保真神经音频压缩（Encodec: High Fidelity Neural Audio Compression）](https://arxiv.org/abs/2210.13438):编解码器标准。
- [Zeghidour 等（2021）：SoundStream](https://arxiv.org/abs/2107.03312)Le premier éditeur de code à usage large.
- [Kumar 等（2023）：使用改进 RVQGAN 的高保真音频压缩（High-Fidelity Audio Compression with Improved RVQGAN，DAC）](https://arxiv.org/abs/2306.06546)Je suis désolé.
- [Wang 等（2023）：神经编解码器语言模型是零样本文本转语音合成器（Neural Codec Language Models are Zero-Shot Text to Speech Synthesizers，VALL-E）](https://arxiv.org/abs/2301.02111)Je suis désolé.
- [Copet 等（2023）：简单且可控的音乐生成（Simple and Controllable Music Generation，MusicGen）](https://arxiv.org/abs/2306.05284)La musique
- [Liu 等（2023）：AudioLDM 2：通过自监督预训练学习整体音频生成（AudioLDM 2: Learning Holistic Audio Generation with Self-supervised Pretraining）](https://arxiv.org/abs/2308.05734)Le code de conduite est le code de conduite.
- [Stability AI（2025）：Stable Audio 2.5](https://stability.ai/news-updates/stability-ai-introduces-stable-audio-25-the-first-audio-model-built-for-enterprise-sound-production-at-scale) 2025 adoption de modèle de production de musique en ligne
