# 说话人识别与验证(Reconocimiento y verificación de altavoces)

> La forma matemática se ve igual, está enlazada en un acrónimo, pero cada decisión en la producción se centra en una tasa de error igual en el desarrollo digital.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（频谱图与梅尔特征），阶段 5 · 22（嵌入模型）
**Time:** ~45 分钟

## 问题(El problema)

Usuario dice que la orden de salida, ¿quieres saber: ¿este persona es su afirmación de identidad? ¿Está usted en el primer lugar en el registro?

Antes de 2018 se utiliza el modelo de alto mezclado modelo de contexto generalGMM-UBM) + i-vectores, etc. La tasa de error todavía es posible, pero fácilmente se puede cambiar de vía (telefon y notes) y se ve afectado por el estado de ánimo.

Este indicador es**等错误率（Equal Error Rate，EER）**La tasa de aceptación falsa, la tasa de rechazo falsa, la tasa de rechazo falsa, la tasa de rechazo falsa, la tasa de rechazo falsa, la tasa de rechazo falsa, la tasa de rechazo falsa, la tasa de rechazo falsa, la tasa de rechazo falsa, la tasa de rechazo falsa, la tasa de rechazo falsa, la tasa de rechazo falsa, la tasa de rechazo falsa, la tasa de rechazo falsa, la tasa de rechazo falsa, la tasa de rechazo falsa, la tasa de rechazo falsa, la tasa de rechazo falsa, la tasa de rechazo falsa, la tasa de rechazo, la tasa de rechazo, la tasa de rechazo, la tasa de rechazo, la tasa de rechazo, la tasa de rechazo, la tasa de rechazo, la tasa de rechazo, la tasa de aceptación de rechazo, la tasa de aceptación de rechazo, la tasa de aceptación, la tasa de aceptación, la tasa de aceptación, la tasa de aceptación, la tasa de aceptación, la tasa de aceptación, la tasa de la tasa de aceptación, la tasa de la tasa de aceptación, la tasa de la tasa de la tasa de rechazo, la tasa de la tasa de rechazo, la tasa de la tasa de rechazo, la tasa de la tasa de rechazo, la tasa de la tasa de rechazo, la tasa de la tasa de rechazo, la tasa de rechazo, la tasa de la tasa de rechazo, la tasa de rechazo, la tasa de rechazo, la tasa de rechazo, la tasa de rechazo, la tasa de rechazo, la tasa de rechazo, la tasa de rechazo, la tasa de rechazo, la tasa de rechazo, la tasa de la tasa de rechazo, la tasa de rechazo, la tasa de rechazo, la tasa de rechazo, la tasa de rechazo, la tasa de la tasa de rechazo, la tasa de rechazo, la tasa de rechazo, la tasa de la tasa de rechazo, la tasa de rechazo, la tasa de la tasa de rechazo, la cual se utiliza la tasa de la tasa de la tasa de rechazo, la tasa de la tasa de rechazo, la cual se utiliza la tasa de la tasa de la tasa de rechazo, la cual se utiliza la tasa de la tasa de la tasa

## 概念(El concepto)

![通过嵌入、余弦与等错误率实现注册及验证的流水线](../assets/speaker-verification.svg)

**流水线（Pipeline）。**Registro de tiempo de registro objetivo de la lengua 530 秒音频, calcular determinación de tiempo de inserción ⋅ ECAPA-TDNN 为 192 维,WavLM-large 为 256 维) ⋅

**ECAPA-TDNN（2020，2026 年仍占主导）。**强化通道注意力、传播与聚聚合的时延神经网络(Emphasized Channel Attention, Propagation and Aggregation - Time-Delay Neural Network) ⋅ Adopción de un impulso de compresión de un volumen de bloques、多头注意力池化, re-connection mapping to 192 维的线性层── en VoxCeleb 1+2 ((2,700 名说话人、110条万语句) ⋅ adición de ángulos interseparación sobre el aumento de la diferenciación de los niveles de la información.

**WavLM-SV（2022 年以后）。**Utilizando AAM 损失微调已预训练的 WavLM-large 自监督学习(Self-Supervised Learning,SSL) 骨干──质量更高但更慢,大小超过300 MB, en comparación con otro programa de 15 MB──

**x-vector（基线）。**时延神经网络 (TDNN) 加统计池化──经典方案, en el CPU 和边端 todavía tiene valor──

**AAM-softmax。**En el estándar de la suavidad de la escala de espacio`m`,正确类别 `cos(θ + m)`, forzar diferentes clases en ángulos separados.`m=0.2`、 reducción de los números `s=30`¿Qué es eso?

### 打分(Punto de juego)

- Registrar entre el registro y el registro**余弦相似度（Cosine）**, según la decisión de valor.
- **概率线性判别分析（Probabilistic Linear Discriminant Analysis，PLDA）。**Se incorporará proyección a un espacio potencial, en el que se puede calcular la similitud de cierre entre personas que hablan con personas diferentes.
- **分数归一化（Score Normalization）。** `S-norm`O `AS-norm`Según un grupo de participantes, el valor medio y el estándar de diferenciación de cada uno de ellos, la evaluación en distintos ámbitos es indispensable.

### 应了解的 2026年数据(Números que usted debe saber (2026))

| 模型 | VoxCeleb1-O 等错误率 | 参数量 | 吞吐量（A100） |
|-------|-----------------|--------|-------------------|
| x-vector（经典） | 3.10% | 500 万 | 400× 实时 |
| ECAPA-TDNN | 0.87% | 1500 万 | 200× 实时 |
| WavLM-SV large | 0.42% | 3.16 亿 | 20× 实时 |
| Pyannote 3.1 分段与嵌入 | 0.65% | 600 万 | 100× 实时 |
| ReDimNet（2024） | 0.39% | 2400 万 | 100× 实时 |

### 说话人分离(Diarización)

确定多人音频中谁在何时说话──流水线为:语音活动检测(Voice Activity Detection,VAD)→ 分段 → 每段提取嵌入 → 聚类(凝聚式或谱聚类)→ 平滑边界──现代技术 `pyannote.audio`3.1 El número de palabras en el segmento de persona, la inserción y el envase de la clase se utilizarán de forma única. En el AMI de 2026, la tasa de error de persona en el discurso más avanzado se situó en un 15%, por debajo del 23% de 2022.

```figure
sp-eer-crossover
```

## 动手实现(Construirlo)

### 第 1 步: desde MFCC 统计量构造教学嵌入(Pase 1: juego de incorporación de las estadísticas de la MFCC)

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

No es el método más avanzado, sólo para enseñar.`code/main.py`En sintético habla, se utiliza en datos de la gente para hacer la prueba de conceptos.

### Paso 2: similitud cosínica + umbral)

```python
def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(x * x for x in b))
    return dot / (na * nb) if na and nb else 0.0

def verify(enroll, test, threshold=0.75):
    return cosine(enroll, test) >= threshold
```

### Sección 3: desde el cálculo de la similaridad a la EER (Etapía 3: EER a partir de parejas de similitud)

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

返回等错误率及对应值 (RETRIT)                                                                                                                                                                                                                                                      

### 第 4 步: con SpeechBrain 实现生产方案(Pase 4: producción con SpeechBrain)

```python
from speechbrain.pretrained import EncoderClassifier

clf = EncoderClassifier.from_hparams(source="speechbrain/spkrec-ecapa-voxceleb")

# enroll: average the embeddings of 3-5 clean samples
enroll = torch.stack([clf.encode_batch(load(x)) for x in enrollment_clips]).mean(0)
# verify
score = clf.similarity(enroll, clf.encode_batch(load("test.wav"))).item()
verdict = score > 0.25   # ECAPA typical threshold; tune on your data
```

### 第5 步: con nota de piano hacer la conversación

```python
from pyannote.audio import Pipeline

pipe = Pipeline.from_pretrained("pyannote/speaker-diarization-3.1")
diarization = pipe("meeting.wav", num_speakers=None)
for turn, _, speaker in diarization.itertracks(yield_label=True):
    print(f"{turn.start:.1f}–{turn.end:.1f}  {speaker}")
```

## 实际应用(Use It)

Tecnología de 2026:

| 情况 | 选择 |
|-----------|------|
| 封闭集 1:1 验证、边缘端 | ECAPA-TDNN 加余弦阈值 |
| 开放集验证、云端 | WavLM-SV 加 AS-norm |
| 说话人分离（会议、播客） | `pyannote/speaker-diarization-3.1` |
| 防伪（重放 / 深度伪造检测） | AASIST 或 RawNet2 |
| 微型嵌入式设备（关键词检测加注册） | Titanet-Small（NeMo） |

## 常见陷(Pitras)

- **通道不匹配。**VoxCeleb (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en inglés) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en) (en)
- **语句过短。**测试音频短于3秒时,EER rápidamente empeoró.
- **带噪注册。**Una 条杂注册音频就会污染参考点──至少使用3 条干净样本并取平均──
- **跨条件固定阈值。**始终在来自目标领域的留出开发集上调值──
- **对未归一化嵌入使用余弦。**Antes de hacer L2 归一化, en caso contrario la magnitud del valor se ejecutará en el resultado.

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-speaker-verifier.md` Selección de modelos, acuerdo de registro, programa de mejoras de valor y medidas de prevención contra el fraude.

## 练习(Ejercicios)

1. **简单。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` Construye un conjunto de diferentes grupos de ensayos, se registra y calcula el EER en 100 de las listas de ensayos.
2. **中等。**En 30 条 VoxCeleb1 语句上使用SpeechBrain ECAPA(5 名说话人,每人 6 条),分别用余弦与PLDA 计算 EER。
3. **困难。**¿ Qué ?`pyannote.audio`构建完整注册 → 说话人分离 → 验证流水线, en AMI 开发集评估说话人分离错误率──

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [Snyder 等（2018）：X-Vectors，用于说话人识别的稳健深度神经网络嵌入](https://www.danielpovey.com/files/2018_icassp_xvectors.pdf)El tema es el tema de la historia.
- [Desplanques 等（2020）：ECAPA-TDNN 论文](https://arxiv.org/abs/2005.07143):20202026 años de arquitectura de la dirección
- [Chen 等（2022）：WavLM，面向全栈语音处理的大规模自监督预训练](https://arxiv.org/abs/2110.13900)Para el uso de la lengua:
- [Bredin 等（2023）：pyannote.audio 3.1 项目](https://github.com/pyannote/pyannote-audio)Producción de lenguaje:
- [VoxCeleb 排行榜（2026 年更新）](https://www.robots.ox.ac.uk/~vgg/data/voxceleb/):各模型的当前 EER 排名──
