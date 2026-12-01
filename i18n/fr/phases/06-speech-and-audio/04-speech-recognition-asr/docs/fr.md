# Autonomie du langage: CTC、RNN-T avec attention

> L'identification du langage est effectuée à chaque étape du processus de classification du langage, en utilisant à nouveau la compréhension du langage et de la structure du langage.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（频谱图与梅尔特征），阶段 5 · 08（用于文本的卷积神经网络与循环神经网络），阶段 5 · 10（注意力）
**Time:** ~45 分钟

## 问题(Le problème)

Vous avez une section de 10 secondes ∼ 16 kHz de son, vous souhaitez obtenir des lignes de ce type.

Trois méthodes de construction ont résolu ce problème:

1. **连接时序分类（Connectionist Temporal Classification，CTC）。**输出每的词元概率, qui contient des spéciaux *空白词元(Blank) *──解码时合并重复并移除空白──非自归、速度快,wav2vec 2.0 和 MMS 使用它──
2. **循环神经网络转导器（Recurrent Neural Network Transducer，RNN-T）。**联合网络根据编码器和先前词元预测 下一个词元,支持流式处理──Google 端侧 ASR 和 NVIDIA Parakeet 使用它──
3. **注意力编码器–解码器（Attention Encoder-Decoder）。**Le codeur va se réduire à un état caché, le codeur à travers un lien de mise à jour.

En 2026 année, LibriSpeech test-clean 上最先进的词错误率为1.4%(NVIDIA Parakeet-TDT-1.1B) 和1.58%(Whisper-Large-v3-turbo) ⋅ Qualité différence très petite, déploiement différence mais très grande。

## 概念(Le concept)

![三种 ASR 建模方式：CTC、RNN-T 和注意力编码器–解码器](../assets/asr-formulations.svg)

**CTC 直觉。**编码器输出 `T`个级分布, chaque distribution est couverte `V+1`个词元(V 个字符加空白)`y`La durée de vie`U < T`Tout peut se plier.`y`Les résultats de la recherche ont été obtenus en raison de la répartition des données sur les données.

优点:非自归、可流式处理、不需前──缺点是*条件独立假设) *:各预测彼此独立,因此没有内部语言模型──可通过束搜索或浅层融合引入外部语言模型──Language Model,LM)弥补──

**RNN-T 直觉。**增加一个嵌入式词元历史的*预测器(Predictor) *网络, ainsi que把预测器状态与编码器合并成 `V+1`联合分布的*连接器 (joiner)`+1`Il est évidemment construit en fonction des conditions de CTC 忽略的条件依赖──每一步只依赖过去的和词元,因此支持流式处理──

优点:支持流式处理并包含内部语言模型──缺点: entraînement plus complexe、更耗内存(三维损失格);RNN-T 损失内核本身就构成一类库──

**注意力编码器–解码器。**编码器用 632 层变压器 处理对数梅尔──解码器也有 632 层,通过对编码器输出做交叉注意力,自归生成词元──没有对齐约束,注意力可查看音频任意位置──除非限制注意力,否则不能流式处理(例如 2024年分块的语流)──

优点:离线 ASR 质量最高,可用标准序列到序列(Sequence-to-Sequence,seq2seq) outil facile à entraîner。缺点:自归延迟与输出长度成正比,需要额外工程才能流式处理。

### 词错误率:核心指标(WER: le numéro un)

**词错误率（Word Error Rate，WER）**- Je suis là.$(S + D + I) / N$, parmi lesquels $S$Pour le nombre,$D$Pour supprimer le nombre,$I$Pour insérer le nombre,$N$Pour référence au nombre de mots. Il est à l'origine de la classe Levenshtein.

| 模型 | LibriSpeech test-clean | LibriSpeech test-other | 大小 |
|-------|------------------------|------------------------|------|
| Parakeet-TDT-1.1B | 1.40% | 2.78% | 11 亿参数 |
| Whisper-Large-v3-turbo | 1.58% | 3.03% | 8.09 亿 |
| Canary-1B Flash | 1.48% | 2.87% | 10 亿 |
| Seamless M4T v2 | 1.7% | 3.5% | 23 亿 |

Elles sont basées sur des codeurs ou des RNN-T── purement CTC 系统(wav2vec 2.0) en test-clean.

```figure
ctc-collapse
```

## 动手实现(Cachez-le)

### 第 1 步:CTC 贪心解码(Étapes 1: décodeur avide de CTC)

```python
def ctc_greedy(frame_logits, blank=0, vocab=None):
    # frame_logits: list of per-frame probability vectors
    preds = [max(range(len(p)), key=lambda i: p[i]) for p in frame_logits]
    out = []
    prev = -1
    for p in preds:
        if p != prev and p != blank:
            out.append(p)
        prev = p
    return "".join(vocab[i] for i in out) if vocab else out
```

两条规则:合并连续重复,删除空白──`a a _ _ a b b _ c`- Je suis là.`a a b c`Il y a une autre.

### 第 2 步:CTC 束搜索(Étapes 2: recherche par faisceau CTC)

```python
def ctc_beam(frame_logits, beam=8, blank=0):
    import math
    beams = [([], 0.0)]  # (tokens, log_prob)
    for p in frame_logits:
        log_p = [math.log(max(pi, 1e-10)) for pi in p]
        candidates = []
        for seq, lp in beams:
            for t, lpt in enumerate(log_p):
                new = seq[:] if t == blank else (seq + [t] if not seq or seq[-1] != t else seq)
                candidates.append((new, lp + lpt))
        candidates.sort(key=lambda x: -x[1])
        beams = candidates[:beam]
    return beams[0][0]
```

Il s'agit d'un modèle de conception de la conception de l'environnement.

### 第 3 步:词错误率(Étapes 3: REM)

```python
def wer(ref, hyp):
    r, h = ref.split(), hyp.split()
    dp = [[0] * (len(h) + 1) for _ in range(len(r) + 1)]
    for i in range(len(r) + 1):
        dp[i][0] = i
    for j in range(len(h) + 1):
        dp[0][j] = j
    for i in range(1, len(r) + 1):
        for j in range(1, len(h) + 1):
            cost = 0 if r[i - 1] == h[j - 1] else 1
            dp[i][j] = min(
                dp[i - 1][j] + 1,
                dp[i][j - 1] + 1,
                dp[i - 1][j - 1] + cost,
            )
    return dp[len(r)][len(h)] / max(1, len(r))
```

### 第 4 步: utiliser Whisper 推理(Étapes 4: inférence contre Whisper)

```python
import whisper
model = whisper.load_model("large-v3-turbo")
result = model.transcribe("clip.wav")
print(result["text"])
```

几行代码即可调用 2026年最强的通用ASR── sur une GPU de 24 Go, la vitesse de fonctionnement est d'environ 20 fois supérieure à celle du temps réel──

### 第 5 步: utiliser Parakeet ou wav2vec 2.0 流式处理(Étapes 5: streaming avec Parakeet ou wav2vec 2.0)

```python
from transformers import pipeline
asr = pipeline("automatic-speech-recognition", model="nvidia/parakeet-tdt-1.1b")
for chunk in streaming_audio():
    print(asr(chunk, return_timestamps=True))
```

流式 ASR 需要分块编码器注意与跨块状态传递; utiliser pour soutenir ces capacités de la bibliothèque `chunk_length_s``transformers`Le réchauffement climatique

## 实际应用(Utilisez-le)

2026:

| 情况 | 选择 |
|-----------|------|
| 英语、离线、追求最高质量 | Whisper-large-v3-turbo |
| 多语言、要求稳健 | SeamlessM4T v2 |
| 流式、低延迟 | Parakeet-TDT-1.1B 或 Riva |
| 边缘端、移动端、延迟 <500 ms | 量化 Whisper-Tiny 或 Moonshine（2024） |
| 长音频 | 基于语音活动检测分块的 Whisper（WhisperX） |
| 专业领域（医疗、法律） | 微调 wav2vec 2.0，加领域语言模型融合 |

## 2026 années encore entrer en production problèmes(Pages qui sont encore expédiés en 2026)

- **没有语音活动检测（Voice Activity Detection，VAD）。**Je suis en train de faire une pause.
- **字符、词与子词级 WER 混淆。**应在文本归一化 (小写、去标点) *之后* rapport词级 WER。
- **语言识别漂移。**Whisper Automatic Language Identification会将杂音频错分为日语或威尔士语; déjà connues langues lors de la définition obligatoire `language="en"`Il y a une autre.
- **长音频不分块。**Fusser  fenêtre pour 30 secondes,更长内容使用 `chunk_length_s=30, stride=5`Il y a une autre.

## 交付成果(Envoyez-le)

保存为 `outputs/skill-asr-picker.md`◊ Pour un déploiement déterminé, l'objectif est de choisir un modèle, de déchiffrer une stratégie, de partager des blocs et de combiner des modèles linguistiques.

## 练习(Les exercices)

1. **简单。**运行  référencement`code/main.py`Il s'agit de la CTC de construction manuelle, et il est comparé au texte de référence.
2. **中等。**Pour réaliser correctement la recherche de la première étape, considérez les règles de concassage de la blanche blanche.
3. **困难。**Dans le[LibriSpeech test-clean 数据集](https://www.openslr.org/12)上使用 `whisper-large-v3-turbo`◊ calcul de la répartition des données de la répartition des données de la répartition des données.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 连接时序分类（CTC） | 空白词元损失 | 对所有帧到词元对齐进行边缘化；非自回归。 |
| 循环神经网络转导器（RNN-T） | 流式损失 | CTC 加下一词元预测器；能处理词序。 |
| 注意力编码器–解码器（Attention Enc-Dec） | Whisper 风格 | 编码器加交叉注意力解码器；离线质量最佳。 |
| 词错误率（WER） | 要报告的那个数字 | 词级 `(S+D+I)/N`。 |
| 空白（Blank） | 空内容 | CTC 中表示“本帧不输出”的特殊词元。 |
| 语言模型融合（LM Fusion） | 外部语言模型 | 束搜索时加入加权的语言模型对数概率。 |
| 语音活动检测（VAD） | 静音门控 | 检测语音活动，裁去非语音内容。 |

## 延伸阅读(Profondir la lecture)

- [Graves 等（2006）：连接时序分类](https://www.cs.toronto.edu/~graves/icml_2006.pdf):CTC 论文。
- [Graves（2012）：使用循环神经网络进行序列转导](https://arxiv.org/abs/1211.3711)Le thème de la réforme
- [Radford 等 / OpenAI（2022）：Whisper，通过大规模弱监督实现稳健语音识别](https://arxiv.org/abs/2212.04356):2022                                                                                                                                                                                                                                                              
- [NVIDIA NeMo：Parakeet-TDT 模型卡](https://huggingface.co/nvidia/parakeet-tdt-1.1b):2026  Open ASR 排行榜领先者──
- [Hugging Face：Open ASR 排行榜](https://huggingface.co/spaces/hf-audio/open_asr_leaderboard): couvrant 25 modèles ou plus
