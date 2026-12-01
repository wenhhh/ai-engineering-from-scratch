# 说话人识别与验证 ((تعرف المتحدثين والتحقق)

> تظهر أشكال الرياضيات نفسها، كلها متضمنة في السلاسل المضافة، ولكن كل قرار في الإنتاج يتجاوز عدد من أسعار الخطأ.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（频谱图与梅尔特征），阶段 5 · 22（嵌入模型）
**Time:** ~45 分钟

## مشكلة (المشكلة)

المستخدم يقول تصريح صادرة، هل تريد أن تعرف: هل هذا الشخص هو هو اسمه المزعومة身份 ((*验证,تحقق*,1:1) ، أو أول شخص في المجلة ((*辨识,识别*,1:N) ؟

2018 قبل استخدام النموذج المختلط العالي النموذج العام للخلفية (GMM-UBM) + الجهازات المتجهة، والتي لا تزال هناك معدلات خطأ، ولكن يمكن أن تتغير بشكل سهل (تصويرات) وآثار عاطفية. 20182022 استخدام الجهاز المتجهة لـ x-x (تدريبات وقت متفرق في الزاوية) 2022 استخدام ECAPA-TDNN و TWLM-Large 嵌入.

هذا المؤشر هو**等错误率（Equal Error Rate，EER）**:调整决策值,使错误接受率,FAR) = خطأ رفض معدل,FRR),交点即 EER──论文、排行榜和采购讨论都会使用它──

## مفهوم (المفهوم)

![通过嵌入、余弦与等错误率实现注册及验证的流水线](../assets/speaker-verification.svg)

**流水线（Pipeline）。**注册时录制目标说话人 530秒音频,计算定维嵌入(ECAPA-TDNN 为 192 维,WavLM-大为 256 维)  تجربة时提取测试语句嵌入,计算余弦相似度,与值比较──

**ECAPA-TDNN（2020，2026 年仍占主导）。**强化通道注意力、传播与聚聚合的时延神经网络(تأكيد القناة الاهتمام، الانتشار والتكامل - Time-Delay Neural Network)  اعتماد تحفيز مع ضغط حجم حجم الحجم 多头注意力池化، وإعادة التأثير إلى 192 维的线性层──在 VoxCeleb 1+2(2,700 名说话人、110条万语句)                                                                                                                                                                                                            

**WavLM-SV（2022 年以后）。**استخدام AAM 损失微调已预训练的 WavLM-大自监督学习(Self-supervised Learning,SSL) 骨干──质量更高但更慢,大小超过300MB,相比之下另方案为15MB──

**x-vector（基线）。**时延神经网络(Time-Delay Neural Network,TDNN)加统计池化──经典方案,在CPU 和边缘端仍然有价值──

**AAM-softmax。**في المعيار softmax 的角度空间加入间隔 `m`,正确类别 استخدام `cos(θ + m)`, الضغط على مختلف الفئات على المنحدرات`m=0.2`、تقلص العدد `s=30`.

### 打分(سجل)

- بين اندراج الاختبار والإدراج**余弦相似度（Cosine）**, حسب القيمة القرارية
- **概率线性判别分析（Probabilistic Linear Discriminant Analysis，PLDA）。**سيتم إدخال الإضفاء على الإضافة إلى الفضاء المحتمل، حيث يمكن حسابها على نفس الكلام والكلام المختلف.
- **分数归一化（Score Normalization）。** `S-norm`أو`AS-norm`: وفقاً لمجموعة من المشاركين في الفصل، فإن تقييمات عبر المجالات لا غنى عنها.

### 应了解的 2026 年数据(أرقام يجب أن تعرفها (2026))

| 模型 | VoxCeleb1-O 等错误率 | 参数量 | 吞吐量（A100） |
|-------|-----------------|--------|-------------------|
| x-vector（经典） | 3.10% | 500 万 | 400× 实时 |
| ECAPA-TDNN | 0.87% | 1500 万 | 200× 实时 |
| WavLM-SV large | 0.42% | 3.16 亿 | 20× 实时 |
| Pyannote 3.1 分段与嵌入 | 0.65% | 600 万 | 100× 实时 |
| ReDimNet（2024） | 0.39% | 2400 万 | 100× 实时 |

### 说话人分离(إغلاق السن)

确定多人音频中谁在何时说话──流水线为:语音活动检测(تصوير نشاط الكشف،VAD) → 分段 → 每段提取嵌入 → 聚类(凝聚式或谱聚类) → 平滑边界──现代技术 `pyannote.audio`3.1 سيتم استخدام تقسيمات الكلام وتحويلها للاستخدام المحدد.

```figure
sp-eer-crossover
```

## 动手实现(بنيها)

### 第 1 步: من MFCC 统计量构造教学嵌入(خطوة 1: إدراج الألعاب من إحصاءات MFCC)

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

انها ليست الطريقة الاولى فقط للتدريس`code/main.py`في المجموعة الحديثة البيانات الإنسانية استخدمها لتثبيت المفاهيم.

### 第2 步:余弦相似度与值(الخطوة 2: تشابه الكوسين + عتبة)

```python
def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(x * x for x in b))
    return dot / (na * nb) if na and nb else 0.0

def verify(enroll, test, threshold=0.75):
    return cosine(enroll, test) >= threshold
```

### 第3 步: من成对相似度 حساب EER ((خطوة 3: EER من أزواج التشابه)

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

返回等错误率及对应值 (→                                                                                                                                                                                                                                                        

### 第 4 步: استخدام SpeechBrain 实现生产方案(الخطوة 4: إنتاج مع SpeechBrain)

```python
from speechbrain.pretrained import EncoderClassifier

clf = EncoderClassifier.from_hparams(source="speechbrain/spkrec-ecapa-voxceleb")

# enroll: average the embeddings of 3-5 clean samples
enroll = torch.stack([clf.encode_batch(load(x)) for x in enrollment_clips]).mean(0)
# verify
score = clf.similarity(enroll, clf.encode_batch(load("test.wav"))).item()
verdict = score > 0.25   # ECAPA typical threshold; tune on your data
```

### 第5 步: باستخدام بيانوت做说话人分离(خطوة 5: تنسخ مع بيانوت)

```python
from pyannote.audio import Pipeline

pipe = Pipeline.from_pretrained("pyannote/speaker-diarization-3.1")
diarization = pipe("meeting.wav", num_speakers=None)
for turn, _, speaker in diarization.itertracks(yield_label=True):
    print(f"{turn.start:.1f}–{turn.end:.1f}  {speaker}")
```

## 实际应用(استعمل ذلك)

2026 سنة التقنية:

| 情况 | 选择 |
|-----------|------|
| 封闭集 1:1 验证、边缘端 | ECAPA-TDNN 加余弦阈值 |
| 开放集验证、云端 | WavLM-SV 加 AS-norm |
| 说话人分离（会议、播客） | `pyannote/speaker-diarization-3.1` |
| 防伪（重放 / 深度伪造检测） | AASIST 或 RawNet2 |
| 微型嵌入式设备（关键词检测加注册） | Titanet-Small（NeMo） |

## عادةً ما تكون في حيل

- **通道不匹配。**VoxCeleb (شبكة فيديو) نموذج التدريب ليس على قدم المساواة مع نموذج الهاتف الصوتي، دائماً في طريق الهدف على تقييمها.
- **语句过短。**测试音频短于3秒时,EER 急剧恶化.
- **带噪注册。**1 条杂注册音频就会污染参考点──至少使用 3 条干净样本并取平均──
- **跨条件固定阈值。**始终在来自目标领域的留出开发集上调值──
- **对未归一化嵌入使用余弦。**قبل القيام L2 归一化، وإلا فإن ارتفاع القيمة سوف يسيطر النتيجة.

## 交付成果(شحن ذلك)

保存为 `outputs/skill-speaker-verifier.md` اختيار النموذج  اتفاقية التسجيل  خطة تحسين القيمة ومكافحة الاحتيال

## 练习(تمارين)

1. **简单。**运行 `code/main.py`هي تكوين المجموعة                                                                                                                                                                                                                                                          
2. **中等。**في 30 条 VoxCeleb1 语句上使用SpeechBrain ECAPA(5 名说话人,每人 6 条),分别用余弦与PLDA 计算 EER。
3. **困难。**استخدام`pyannote.audio`构建完整注册 → 说话人分离 → 验证流水线,在 AMI 开发集上评估说话人分离错误率──

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [Snyder 等（2018）：X-Vectors，用于说话人识别的稳健深度神经网络嵌入](https://www.danielpovey.com/files/2018_icassp_xvectors.pdf): كتابة مقالات عميقة
- [Desplanques 等（2020）：ECAPA-TDNN 论文](https://arxiv.org/abs/2005.07143):20202026 سنة的主导架构──
- [Chen 等（2022）：WavLM，面向全栈语音处理的大规模自监督预训练](https://arxiv.org/abs/2110.13900): للمستخدمين في التعرف على التفريق
- [Bredin 等（2023）：pyannote.audio 3.1 项目](https://github.com/pyannote/pyannote-audio): إنتاج درجة الحديث: الإنسان منفصل عن التكنولوجيا المُثبتة
- [VoxCeleb 排行榜（2026 年更新）](https://www.robots.ox.ac.uk/~vgg/data/voxceleb/):各模型的当前 EER 排名──
