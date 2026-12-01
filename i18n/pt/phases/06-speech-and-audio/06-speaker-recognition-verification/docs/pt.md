# 说话人识别与验证(Reconhecimento e verificação de falantes)

> Automatic语音识别问说了什么,说话人识别问谁说的──forma matemática parece a mesma, são todos embutidos em acústros, mas cada decisão na produção é em torno de uma taxa de erro igual de números de desenvolvimento──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（频谱图与梅尔特征），阶段 5 · 22（嵌入模型）
**Time:** ~45 分钟

## 问题(O problema)

Usador diz a ordem de saída, você quer saber: este pessoa é a sua identidade de suposta identidade?

2018 anos antes de usar alta combinação de modelos modelo de contexto geral (GMM-UBM) adicionado i-vectores, etc taxa de erro ainda é possível, mas facilmente transformada em viagem (telefonia e notebook) e influenciado pelo sentimento. 20182022 anos de uso de x-vectores (x-vectors) (em angular intervalos de treinamento de tempo) ⋅2022 anos de uso ECAPA-TDNN e WavLM-large 嵌入.

Este indicador é**等错误率（Equal Error Rate，EER）**O que é um problema de segurança social?

## 概念(O conceito)

![通过嵌入、余弦与等错误率实现注册及验证的流水线](../assets/speaker-verification.svg)

**流水线（Pipeline）。**Registro de tempo de gravação objetivo de conversação 530 秒音频, calcular determinação de inserção(ECAPA-TDNN 为 192 维,WavLM-large 为 256 维) 

**ECAPA-TDNN（2020，2026 年仍占主导）。**强化通道注意力、传播与聚聚合的时延神经网络(Emphasized Channel Attention, Propagation and Aggregation - Time-Delay Neural Network) ⋅ Adopção de incentivos com compressão de um volume de blocos、多头注意力池化, re-ligação mapeada até 192 维的线性层── em VoxCeleb 1+2 ((2,700 名说话人、110条万语句) ⋅ adição de ângulos intersegurança ⋅Additive Angular Margin,AAM-softmax)

**WavLM-SV（2022 年以后）。**Us AAM 损失微调已预训练的 WavLM-large 自监督学习(Self-Supervised Learning,SSL)骨干──质量更高但更慢,大小超过300 MB,相比之下另一方案为15 MB──

**x-vector（基线）。**时延神经网络 (TDNN) 加统计池化──经典方案, em CPU 和边端 ainda há valor──

**AAM-softmax。**Em um ângulo de espaço de inserção de intervalos`m`,正确类别 `cos(θ + m)`, forçando diferentes classes em ángulos separados.`m=0.2`、 reduzir o número `s=30`- Não.

### - Não, não.

- Registrar entre inserção e test inserção**余弦相似度（Cosine）**,de acordo com a decisão de valor.
- **概率线性判别分析（Probabilistic Linear Discriminant Analysis，PLDA）。**O projeto será incorporado em um espaço potencial, no qual a mesma pessoa e pessoas diferentes podem ser calculadas como sendo fechadas.
- **分数归一化（Score Normalization）。** `S-norm`Ou `AS-norm`De acordo com um grupo de participantes, a avaliação entre os domínios é indispensável.

### 应了解的 2026年数据(Números que você deve saber (2026))

| 模型 | VoxCeleb1-O 等错误率 | 参数量 | 吞吐量（A100） |
|-------|-----------------|--------|-------------------|
| x-vector（经典） | 3.10% | 500 万 | 400× 实时 |
| ECAPA-TDNN | 0.87% | 1500 万 | 200× 实时 |
| WavLM-SV large | 0.42% | 3.16 亿 | 20× 实时 |
| Pyannote 3.1 分段与嵌入 | 0.65% | 600 万 | 100× 实时 |
| ReDimNet（2024） | 0.39% | 2400 万 | 100× 实时 |

### 说话人分离 (diarização)

确定多人音频中谁在何时说话──流水线为:语音活动检测(Voice Activity Detection,VAD)→ 分段 → 每段提取嵌入 → 聚类(凝聚式或谱聚类)→ 平滑边界──现代技术 `pyannote.audio`3.1 O discurso será dividido em segmentos, inserções e envases de grupos para uma única utilização. Em 2026 AMI, a taxa de erro de separação de pessoas no discurso mais avançado foi de cerca de 15%, inferior a 23% em 2022.

```figure
sp-eer-crossover
```

## 动手实现(Construir)

### 第 1 步: de MFCC 统计量构造教学嵌入(Passo 1: inserção de brinquedos de estatísticas da MFCC)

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

É muito mais avançado, só para ensino.`code/main.py`Em sintese fala-se em dados humanos usando-o para fazer a verificação de conceitos.

### 第 2 步:余弦相似度与值(Passo 2: semelhança cosínica + limiar)

```python
def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(x * x for x in b))
    return dot / (na * nb) if na and nb else 0.0

def verify(enroll, test, threshold=0.75):
    return cosine(enroll, test) >= threshold
```

### 第 3 步:从成对相似度计算 EER (Etapho 3: EER a partir de pares de semelhança)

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

返回等错误率及对应值 (Return等 error rate及对应值)                                                                                                                                                                                                                                                   

### 第 4 步:用SpeechBrain 实现生产方案(Step 4: produção com SpeechBrain)

```python
from speechbrain.pretrained import EncoderClassifier

clf = EncoderClassifier.from_hparams(source="speechbrain/spkrec-ecapa-voxceleb")

# enroll: average the embeddings of 3-5 clean samples
enroll = torch.stack([clf.encode_batch(load(x)) for x in enrollment_clips]).mean(0)
# verify
score = clf.similarity(enroll, clf.encode_batch(load("test.wav"))).item()
verdict = score > 0.25   # ECAPA typical threshold; tune on your data
```

### 第 5 步: usando nota de piano fazer conversa para pessoas separadas (Step 5: Diário com nota de piano)

```python
from pyannote.audio import Pipeline

pipe = Pipeline.from_pretrained("pyannote/speaker-diarization-3.1")
diarization = pipe("meeting.wav", num_speakers=None)
for turn, _, speaker in diarization.itertracks(yield_label=True):
    print(f"{turn.start:.1f}–{turn.end:.1f}  {speaker}")
```

## 实际应用(Use It)

Tecnologia de 2026:

| 情况 | 选择 |
|-----------|------|
| 封闭集 1:1 验证、边缘端 | ECAPA-TDNN 加余弦阈值 |
| 开放集验证、云端 | WavLM-SV 加 AS-norm |
| 说话人分离（会议、播客） | `pyannote/speaker-diarization-3.1` |
| 防伪（重放 / 深度伪造检测） | AASIST 或 RawNet2 |
| 微型嵌入式设备（关键词检测加注册） | Titanet-Small（NeMo） |

## 常见陷(Pitfalls)

- **通道不匹配。**VoxCeleb (WEB) Training Model não é igual ao modelo de telefonia, sempre em avaliação no objetivo.
- **语句过短。**O tempo de teste é de 3 segundos, a EER está a piorar.
- **带噪注册。**Uma série de artigos em inglês sobre contaminação em inglês.
- **跨条件固定阈值。**始终在来自目标领域的留出开发集上调值──
- **对未归一化嵌入使用余弦。**Antes de fazer L2 归一化,否则幅值会主导结果──

## 交付成果(Enviá-lo)

保存为 `outputs/skill-speaker-verifier.md` Selection Model  Registro de acordo  Valor de programação e medidas de prevenção contra fraude 

## 练习(Exercícios)

1. **简单。**运行 `code/main.py` It constituted synthesis说话人(不同音调组合) 
2. **中等。**Em 30 条 VoxCeleb1 语句上使用SpeechBrain ECAPA(5 名说话人,每人 6 条),分别用余弦与PLDA 计算 EER。
3. **困难。**- Não .`pyannote.audio`构建完整的注册 → 说话人分离 → 验证流水线, em AMI 开发集评估说话人分离错误率──

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [Snyder 等（2018）：X-Vectors，用于说话人识别的稳健深度神经网络嵌入](https://www.danielpovey.com/files/2018_icassp_xvectors.pdf)O que é o "Classical Depth Embedded Essays"?
- [Desplanques 等（2020）：ECAPA-TDNN 论文](https://arxiv.org/abs/2005.07143):20202026 anos
- [Chen 等（2022）：WavLM，面向全栈语音处理的大规模自监督预训练](https://arxiv.org/abs/2110.13900)O que é o "controle de pessoas"
- [Bredin 等（2023）：pyannote.audio 3.1 项目](https://github.com/pyannote/pyannote-audio)A produção de línguas é dividida entre a produção e a tecnologia de inserção.
- [VoxCeleb 排行榜（2026 年更新）](https://www.robots.ox.ac.uk/~vgg/data/voxceleb/):各模型的当前 EER 排名──
