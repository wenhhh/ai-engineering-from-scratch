# 音频评估:WER、MOS、UTMOS、MMAU、FAD 与开放排行榜(Évaluation audio  WER, MOS, UTMOS, MMAU, FAD, et les classements ouverts)

> 无法衡量,就无法交付──本课列出 2026年各音频任务的指标:自动语音识别(WER、CER、RTFx)、文本转语音(MOS、UTMOS、SECS、ASR 往返词错误率)、音频语言(MMAU、LongAudioBench)、音乐(FAD、CLAP)、说话人(EER), ainsi que des classements à utiliser pour comparer──

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 04、06、07、09、10；阶段 2 · 09（模型评估）
**Time:** ~60 分钟

## 问题(Le problème)

Chaque tâche audio a plusieurs indicateurs, mesurer différentes dimensions.

| 任务 | 主指标 | 次指标 |
|------|---------|-----------|
| 自动语音识别（ASR） | 词错误率 WER | 字符错误率 CER、实时因子倒数 RTFx、首词元延迟 |
| 文本转语音（TTS） | 平均意见分 MOS / UTMOS | 说话人嵌入余弦相似度 SECS、ASR 往返 WER、CER、首音频时间 TTFA |
| 声音克隆 | SECS（ECAPA 余弦） | MOS、CER |
| 说话人验证 | 等错误率 EER | 最小检测成本 minDCF、工作点的错误接受率 FAR / 错误拒绝率 FRR |
| 说话人分离 | 分离错误率 DER | Jaccard 错误率 JER、说话人混淆 |
| 音频分类 | top-1、平均精度均值 mAP | 宏平均 F1、逐类召回率 |
| 音乐生成 | 弗雷歇音频距离 FAD | CLAP、听评小组 MOS |
| 音频语言模型 | MMAU-Pro | LongAudioBench、AudioCaps FENSE |
| 流式语音到语音（S2S） | 延迟 P50/P95 | WER、MOS |

## 概念(Le concept)

![音频评估矩阵：指标、任务与 2026 年排行榜](../assets/eval-landscape.svg)

### Autonomie des données (en anglais seulement)

**词错误率（Word Error Rate，WER）。** `(S + D + I) / N`◊评分前转小写、去标点、归结数字──使用 `jiwer`Ou ouvrir des`whisper_normalizer`5% ont déclaré que leur niveau de lecture était le même que celui des humains.

**字符错误率（Character Error Rate，CER）。**Pour les mots de la langue, la langue est utilisée comme un langage de langue.

**实时因子倒数（Inverse Real-Time Factor，RTFx）。**Chaque seconde de traitement de temps réel de son est plus élevé que le temps.

**首词元延迟（First-Token Latency）。**De l'entrée audio à la première transcription du mot, le temps de traitement est essentiel.

### 文本转语音指标(TTS métriques)

**平均意见分（Mean Opinion Score，MOS）。**Il y a aussi des modèles de la même taille.

**UTMOS（2022–2026）。**Le MOS  prédicteur de l'apprentissage, en standard basé sur le MOS  association avec l'artisanat est d'environ 0,9♦ F5-TTS pour 3,95, réel enregistrement pour 4,08♦

**说话人编码器余弦相似度（Speaker Encoder Cosine Similarity，SECS）。**Utilisé pour le son de clone, calculs référence avec clone de sortie ECAPA 嵌入余弦──&gt; 0.75 表示可辨识的klone──

**ASR 往返词错误率（WER-on-ASR-Round-Trip）。**Utilisation de la méthode de test de langue anglaise en ligne et en ligne.

**首音频时间（Time-to-First-Audio，TTFA）。**Le temps de réaction est de 1 seconde.

### 声音克隆专用指标(Sécificément pour le clonage de la voix)

Utilisation **SECS、MOS、CER**3 sujets. SECS High et MOS Low signifie "sonne à la nature mais pas à la nature";

### Il est également possible de vérifier la qualité de la voix.

**等错误率（Equal Error Rate，EER）。**Le taux d'erreur d'acceptation est égal au taux d'erreur de rejet.

**最小检测成本（Minimum Detection Cost，minDCF）。**Les coûts de production de plus en plus élevés, par rapport à la RTE, sont souvent réduits à 0,01%.

### Il est un peu plus tard.

**说话人分离错误率（Diarization Error Rate，DER）。** `(FA + Miss + Confusion) / total_speaker_time`◊漏检语音、误报语音、说话人混分别按占比计算──AMI 会议现实范围约1020%──piano note 3.1 加商业精度-2,在录音良好的音频上 DER &lt;10%──

**Jaccard 错误率（Jaccard Error Rate，JER）。**DER est un indicateur de remplacement, pour les courts épisodes.

### 音频分类(Classification audio)

Multi-tags utilisant toutes les catégories**平均精度均值（Mean Average Precision，mAP）**❖ BEATs-iter3 en AudioSet 上为 0.548♦

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             **top-1、top-5 准确率**◊Audio-MAE en commandes de parole v2 上 1 为 99.0%──

utilisation des tâches**宏平均 F1**和**逐类召回率**◊ par rapport au classement, le taux de réussite est masqué par le classement.

### 音乐生成(Génération de la musique)

**弗雷歇音频距离（Fréchet Audio Distance，FAD）。**La musique est un peu plus petite que la musique.

**CLAP 分数（CLAP Score）。**Utilisation par rapport à la langue 音频预训练(CLAP)

**听评小组 MOS（Listening Panel MOS）。**仍是消费级音乐的最终判断. Suno v5 a obtenu ELO 1293 dans son propre test de préférence de base.

### 音频语言基准(Préférences de la langue audio)

**大规模多音频理解（Massive Multi-Audio Understanding，MMAU）。**10 000 pour les réponses.

**MMAU-Pro。**1800 个难例,分语音、声音、音乐、多音频四类──四选一随机概率 25%──Gemini 2.5 Pro 总体约60%,所有模型多音频约22%.──

**LongAudioBench。**Peut-être que vous avez déjà entendu parler de la série.

**AudioCaps / Clotho。**音频描述基准, utiliser SPICE、CIDER、FENSE 指标──

### 流式语音到语音(Streaming de discours à discours)

**延迟 P50 / P95 / P99。**De l'utilisateur à la première réponse en temps réel.

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             **WER / MOS**Il y a une autre.

**插话响应性（Barge-In Responsiveness）。**Du temps de l'utilisateur à l'aide du silence, objectif &lt;150 ms。

### Les classements de 2026

| 排行榜 | 赛道 | URL |
|------------|--------|-----|
| Open ASR 排行榜（HF） | 英语、多语言、长音频 | `huggingface.co/spaces/hf-audio/open_asr_leaderboard` |
| TTS Arena（HF） | 英语 TTS | `huggingface.co/spaces/TTS-AGI/TTS-Arena` |
| Artificial Analysis Speech | TTS 与 STT，成对投票计算 ELO | `artificialanalysis.ai/speech` |
| MMAU-Pro | 大型音频语言模型推理 | `sonalkum.github.io/mmau-pro` |
| SpeakerBench / VoxSRC | 说话人识别 | `voxsrc.github.io` |
| MMAU 音乐子集 | 音乐音频语言模型 | MMAU 内部 |
| HEAR 基准 | 自监督音频 | `hearbenchmark.com` |

```figure
sp-wer-align
```

## 动手实现(Cachez-le)

### 第 1 步: WER de reprise (étape 1: WER avec normalisation)

```python
from jiwer import wer, Compose, ToLowerCase, RemovePunctuation, Strip

transform = Compose([ToLowerCase(), RemovePunctuation(), Strip()])
score = wer(
    truth="Please turn on the lights.",
    hypothesis="please turn on the light",
    truth_transform=transform,
    hypothesis_transform=transform,
)
# ~0.17
```

### 第 2 步:TTS 往返 WER(Étapes 2: TTS retour en arrière WER)

```python
def ttr_wer(tts_model, asr_model, texts):
    errors = []
    for txt in texts:
        audio = tts_model.synthesize(txt)
        recog = asr_model.transcribe(audio)
        errors.append(wer(truth=txt, hypothesis=recog))
    return sum(errors) / len(errors)
```

### 第 3 步:声音克隆 SECS(Étapes 3: SECS pour le clonage vocale)

```python
from speechbrain.inference.speaker import EncoderClassifier
sv = EncoderClassifier.from_hparams("speechbrain/spkrec-ecapa-voxceleb")

emb_ref = sv.encode_batch(load_wav("reference.wav"))
emb_clone = sv.encode_batch(load_wav("cloned.wav"))
secs = torch.nn.functional.cosine_similarity(emb_ref, emb_clone, dim=-1).item()
```

### 第 4 步:音乐生成 FAD(Étapes 4: FAD pour la génération de musique)

```python
from frechet_audio_distance import FrechetAudioDistance
fad = FrechetAudioDistance()
score = fad.get_fad_score("generated_folder/", "reference_folder/")
```

### 第 5 步:说话人验证 EER,与第 6 课相同代码(Étapes 5: EER pour la vérification des haut-parleurs (même code que le cours 6))

```python
def eer(same_scores, diff_scores):
    thresholds = sorted(set(same_scores + diff_scores))
    best = (1.0, 0.0)
    for t in thresholds:
        far = sum(1 for s in diff_scores if s >= t) / len(diff_scores)
        frr = sum(1 for s in same_scores if s < t) / len(same_scores)
        if abs(far - frr) < best[0]:
            best = (abs(far - frr), (far + frr) / 2)
    return best[1]
```

## 实际应用(Utilisez-le)

Chaque déploiement comporte un outil d'évaluation fixe, chaque modèle met à jour la fonctionnement.

1. **评分前归一化。**转小写、去标点、展开数字, rapport归一化规则──
2. **报告分布而非均值。**Résultats de la révision du rapport P50/P95/P99,
3. **运行一个标准公共基准。**Même si les données de production diffèrent, le rapport Open ASR / TTS Arena / MMAU 结果, également peut permettre aux évaluateurs de comparer selon les mêmes conditions:

## - Je suis en train de vous dire.

- **UTMOS 外推。**En train de faire du bruit, le bruit, le bruit, l'émotion, le son sont mauvais.
- **MOS 听评偏差。**20 Nom Amazon Mechanical Turk 工人不等于 20 Nom d'utilisateur cible ➡️
- **FAD 依赖参考集。**Différents modèles doivent être comparés à la même répartition de référence.
- **汇总 WER。** 5% possible de couvrir avec 30% de la RER, selon le rapport de la population
- **公共基准饱和。**Le nombre de modèles avant-coureurs approchant la limite supérieure sur le fond de la norme doit refléter le flux interne de la vraie réserve de flux.

## 交付成果(Envoyez-le)

保存为 `outputs/skill-audio-evaluator.md`◊ Pour un modèle de fréquence libre, éditer des indicateurs de sélection, des bases et des formats de rapport.

## 练习(Les exercices)

1. **简单。**运行  référencement`code/main.py`, en cours de formation, calculer le WER, CER, EER, SECS, approximation FAD et approximation MMAU
2. **中等。**构建 TTS 往返 WER 评估工具,将 Kokoro 或 F5-TTS 输出送进 Whisper,对 50 条提示词计算 WER,标记 &gt; 10% 的提示词──
3. **困难。**Dans le MMAU-Pro 语音与多音频子集 (en anglais) [50 项] sur l'évaluation du 10ème cours choisi par LALM, rapport par catégorie de précision, comparer avec les données publiées.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 词错误率（WER） | ASR 分数 | 归一化后词级 `(S+D+I)/N`。 |
| 字符错误率（CER） | 字符版 WER | 用于声调语言或字符级系统。 |
| 平均意见分（MOS） | 人的意见 | 1–5 分，至少 20 名听者 × 100 个样本。 |
| UTMOS | 机器学习 MOS 预测器 | 学得的模型，与人工 MOS 相关性约 0.9。 |
| 说话人编码器余弦相似度（SECS） | 声音克隆相似度 | 参考与克隆的 ECAPA 余弦。 |
| 等错误率（EER） | 说话人验证分数 | FAR = FRR 的阈值处错误率。 |
| 说话人分离错误率（DER） | 说话人分离分数 | (FA + Miss + Confusion) / total。 |
| 弗雷歇音频距离（FAD） | 音乐生成质量 | VGGish 嵌入上的弗雷歇距离。 |
| 实时因子倒数（RTFx） | 吞吐量 | 每秒实际时间处理的音频秒数。 |

## 延伸阅读(Profondir la lecture)

- [jiwer 项目](https://github.com/jitsi/jiwer)Le programme de réforme des ressources humaines est présenté en ligne.
- [UTMOS 论文，Saeki 等（2022）](https://arxiv.org/abs/2204.02152):Studé de MOS 预测器。
- [弗雷歇音频距离论文，Kilgour 等（2019）](https://arxiv.org/abs/1812.08466)Le niveau de production est de 5%.
- [Open ASR 排行榜](https://huggingface.co/spaces/hf-audio/open_asr_leaderboard):2026 动态排名──
- [TTS Arena 排行榜](https://huggingface.co/spaces/TTS-AGI/TTS-Arena): vote artificiel TTS 排名。
- [MMAU-Pro 基准](https://sonalkum.github.io/mmau-pro/):: modèle de séries de séries de télévision
- [HEAR 基准](https://hearbenchmark.com/):音频自监督学习基准。
