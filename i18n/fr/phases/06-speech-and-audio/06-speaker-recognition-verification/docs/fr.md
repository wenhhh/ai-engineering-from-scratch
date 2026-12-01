# Il est également possible de faire une vérification de la qualité des états de la langue.

> Automatisez la forme mathématique de la langue, mais chaque décision de la production est axée sur un taux d'erreur numérique égal.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（频谱图与梅尔特征），阶段 5 · 22（嵌入模型）
**Time:** ~45 分钟

## 问题(Le problème)

Utilisateur dit export order, vous voulez savoir: est-ce que cette personne est son identité de revendication ?

Avant 2018, il est possible d'utiliser des modèles de contexte général avec des i-vecteurs, mais facilement affectés par les changements de voie.

Cet indicateur est**等错误率（Equal Error Rate，EER）**Le taux d'acceptation et de mise en marché sont les mêmes que les taux de rejet et de rejet.

## 概念(Le concept)

![通过嵌入、余弦与等错误率实现注册及验证的流水线](../assets/speaker-verification.svg)

**流水线（Pipeline）。**Registre en temps d'enregistrement objectif de la personne 530 秒音频, calcul déterminé 嵌入(ECAPA-TDNN 为 192 维,WavLM-large 为 256 维) 

**ECAPA-TDNN（2020，2026 年仍占主导）。**强化通道注意力、传播与聚聚合的时延神经网络(Emphasised Channel Attention, Propagation and Aggregation - Time-Delay Neural Network) ⋅ Adoption avec une dimension de volume de concentration stimulant ⋅多头注意力池化, reconnexion de la carte jusqu'à 192 维的线性层── dans VoxCeleb 1+2 ((2,700 名说话人、110条万语句) ⋅ sur un angle de séparation additif ⋅Additive Angular Margin,AAM-softmax)

**WavLM-SV（2022 年以后）。**Avec AAM 损失微调已预训练的 WavLM-large 自监督学习(Self-supervised Learning,SSL) 骨干──质量更高但更慢,大小超过300 MB,相比之下另方案为15 MB──

**x-vector（基线）。**Le système neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural neural ne ne ne ne neural neural ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne ne

**AAM-softmax。**Dans le standard softmax de l'angle de l'espace`m`,正确类别 usage `cos(θ + m)`, forcément différentes catégories à l'angle de séparation.`m=0.2`、 réduire le nombre `s=30`Il y a une autre.

### - Je suis en train de faire un test.

- Inscrivez-vous entre les emplacements et les tests**余弦相似度（Cosine）**, selon les décisions de valeur.
- **概率线性判别分析（Probabilistic Linear Discriminant Analysis，PLDA）。**Il est possible de créer des projections dans des espaces potentiels, dans lesquels les mêmes personnes peuvent être utilisées pour des discussions différentes.
- **分数归一化（Score Normalization）。** `S-norm`Ou `AS-norm`Selon un groupe de participants, l'évaluation entre les domaines est indispensable.

### 应了解的 2026年数据(Les chiffres que vous devriez connaître (2026))

| 模型 | VoxCeleb1-O 等错误率 | 参数量 | 吞吐量（A100） |
|-------|-----------------|--------|-------------------|
| x-vector（经典） | 3.10% | 500 万 | 400× 实时 |
| ECAPA-TDNN | 0.87% | 1500 万 | 200× 实时 |
| WavLM-SV large | 0.42% | 3.16 亿 | 20× 实时 |
| Pyannote 3.1 分段与嵌入 | 0.65% | 600 万 | 100× 实时 |
| ReDimNet（2024） | 0.39% | 2400 万 | 100× 实时 |

### Il est un peu plus tard.

确定多人音频中谁在何时说话──流水线为:语音活动检测(Voice Activity Detection,VAD)→ 分段 → 每段提取嵌入 → 聚类(凝聚式或谱聚类)→ 平滑边界──现代技术 `pyannote.audio`3.1 Le taux d'erreur de division des discours est d'environ 15%, inférieur à 23% en 2022[2].

```figure
sp-eer-crossover
```

## 动手实现(Cachez-le)

### 第 1 步: du MFCC 统计量构造教学嵌入(Étapes 1: intégration de jouets à partir des statistiques du MFCC)

```python
def embed_mfcc_stats(signal, sr):
    frames = featurize_mfcc(signal, sr, n_mfcc=13)
    mean = [sum(f[i] for f in frames) / len(frames) for i in range(13)]
    std = [
        math.sqrt(sum((f[i] - mean[i]) ** 2 for f in frames) / len(frames))
        for i in range(13)
    ]
    return mean + std  # 26-d
```

Il n'est pas le moyen le plus avancé, il est uniquement utilisé pour l'enseignement.`code/main.py`Dans le synthèse de la parole humaine, il est utilisé pour faire des concepts de validation.

### 第 2 步:余弦相似度与值(Étapes 2: similitude cosine + seuil)

```python
def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(x * x for x in b))
    return dot / (na * nb) if na and nb else 0.0

def verify(enroll, test, threshold=0.75):
    return cosine(enroll, test) >= threshold
```

### 第 3 步: de la réalisation à la comparabilité calculé EER ((étape 3: EER à partir de paires de similitudes)

```python
def eer(same_scores, diff_scores):
    thresholds = sorted(set(same_scores + diff_scores))
    best = (1.0, 1.0, 0.0)  # (fa, fr, threshold)
    for t in thresholds:
        fr = sum(1 for s in same_scores if s < t) / len(same_scores)
        fa = sum(1 for s in diff_scores if s >= t) / len(diff_scores)
        if abs(fa - fr) < abs(best[0] - best[1]):
            best = (fa, fr, t)
    return (best[0] + best[1]) / 2, best[2]
```

返回等错误率及对应值 (RETRIT), les deux doivent être rapportés

### 第 4 步: avec SpeechBrain 实现生产方案(Étapes 4: production avec SpeechBrain)

```python
from speechbrain.pretrained import EncoderClassifier

clf = EncoderClassifier.from_hparams(source="speechbrain/spkrec-ecapa-voxceleb")

# enroll: average the embeddings of 3-5 clean samples
enroll = torch.stack([clf.encode_batch(load(x)) for x in enrollment_clips]).mean(0)
# verify
score = clf.similarity(enroll, clf.encode_batch(load("test.wav"))).item()
verdict = score > 0.25   # ECAPA typical threshold; tune on your data
```

### 第5 步: faire une conversation avec une note de piano

```python
from pyannote.audio import Pipeline

pipe = Pipeline.from_pretrained("pyannote/speaker-diarization-3.1")
diarization = pipe("meeting.wav", num_speakers=None)
for turn, _, speaker in diarization.itertracks(yield_label=True):
    print(f"{turn.start:.1f}–{turn.end:.1f}  {speaker}")
```

## 实际应用(Utilisez-le)

2026:

| 情况 | 选择 |
|-----------|------|
| 封闭集 1:1 验证、边缘端 | ECAPA-TDNN 加余弦阈值 |
| 开放集验证、云端 | WavLM-SV 加 AS-norm |
| 说话人分离（会议、播客） | `pyannote/speaker-diarization-3.1` |
| 防伪（重放 / 深度伪造检测） | AASIST 或 RawNet2 |
| 微型嵌入式设备（关键词检测加注册） | Titanet-Small（NeMo） |

## - Je suis en train de vous dire.

- **通道不匹配。**VoxCeleb (en anglais seulement)
- **语句过短。**L'émission est terminée en 3 secondes.
- **带噪注册。**Un article 杂注册音频就会污染参考点──至少使用3条干净样本并取平均──
- **跨条件固定阈值。**始终在来自目标领域的留出开发集上调值──
- **对未归一化嵌入使用余弦。**Il est nécessaire de faire une L2 de la résolution, sinon la valeur de la résolution est la principale.

## 交付成果(Envoyez-le)

保存为 `outputs/skill-speaker-verifier.md` choisir un modèle, signer un accord, mettre en place un programme de réforme de la valeur et des mesures de lutte contre la fraude.

## 练习(Les exercices)

1. **简单。**运行  référencement`code/main.py`Il a constitué un ensemble de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes de groupes
2. **中等。**Dans le texte suivant, le texte est écrit:
3. **困难。**- Je veux le faire .`pyannote.audio`构建完整注册 → 说话人分离 → 验证流水线, évaluer le taux d'erreur de la personne qui parle dans le groupe AMI 开发集

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 等错误率（EER） | 核心指标 | 错误接受率等于错误拒绝率的阈值处的错误率。 |
| 验证（Verification） | 1:1 | “这是 Alice 吗？” |
| 辨识（Identification） | 1:N | “是谁在说话？” |
| 开放集（Open-Set） | 可能未知 | 测试集可以包含未注册说话人。 |
| 注册（Enrollment） | 登记 | 计算说话人的参考嵌入。 |
| AAM-softmax | 那个损失函数 | 带加性角度间隔的 softmax，强制簇间分离。 |
| 概率线性判别分析（PLDA） | 经典打分 | 在嵌入上进行似然比打分的概率线性判别分析。 |
| 说话人分离错误率（Diarization Error Rate，DER） | 说话人分离指标 | 漏检加误报加说话人混淆。 |

## 延伸阅读(Profondir la lecture)

- [Snyder 等（2018）：X-Vectors，用于说话人识别的稳健深度神经网络嵌入](https://www.danielpovey.com/files/2018_icassp_xvectors.pdf)Le thème de la rédaction de l'article est:
- [Desplanques 等（2020）：ECAPA-TDNN 论文](https://arxiv.org/abs/2005.07143):20202026 année de la structure de la direction
- [Chen 等（2022）：WavLM，面向全栈语音处理的大规模自监督预训练](https://arxiv.org/abs/2110.13900)Il est utilisé pour la communication et la communication.
- [Bredin 等（2023）：pyannote.audio 3.1 项目](https://github.com/pyannote/pyannote-audio)La production est une technique de production.
- [VoxCeleb 排行榜（2026 年更新）](https://www.robots.ox.ac.uk/~vgg/data/voxceleb/):各模型的当前 EER 排名──
