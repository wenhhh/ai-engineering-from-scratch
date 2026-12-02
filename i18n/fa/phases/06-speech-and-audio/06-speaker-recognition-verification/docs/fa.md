# گفتگوی افراد شناسایی و تایید

> خودکار语音识别问说了什么,说话人识别问谁说的── شکل ریاضی به نظر می رسد یکسان است, همه در اضافه弦, اما هر تصمیم گیری در تولید در اطراف یک برابر اشتباه نرخ ارقام توسعه¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（频谱图与梅尔特征），阶段 5 · 22（嵌入模型）
**Time:** ~45 分钟

## 问题(مشکل)

استفاده کننده می گوید صادرات دستور، آیا می خواهید بدانید: آیا این شخص است که ادعا شده است هویت ((* تایید، تایید*,1:1) ، یا اولین نفر در کتابخانه ثبت شده ((* شناسایی، شناسایی*,1:N) ؟

در سال 2018 قبل از استفاده از مدل های مخلوط بالا مدل های زمینه ای عمومی (GMM-UBM) به علاوه متری های i، مانند خطا هنوز وجود دارد، اما به راحتی در مسیر تغییر می کند (تصاویر و یادداشت) و تاثیرات احساسی دارد.

این شاخصه**等错误率（Equal Error Rate，EER）**:调整决策值,使错误接受率,FAR) =错误拒绝率,FRR),交点即 EER──论文、排行榜和采购讨论都会使用它──

## مفهوم

![通过嵌入、余弦与等错误率实现注册及验证的流水线](../assets/speaker-verification.svg)

**流水线（Pipeline）。**ثبت زمان ثبت هدف گفتگوی انسان 530 ثانیه音频,计算定维嵌入(ECAPA-TDNN 为 192 维,WavLM-大为 256 维) ◊验证时提取测试语句嵌入,计算余弦相似度,与值比较──

**ECAPA-TDNN（2020，2026 年仍占主导）。**强化通道注意力、传播与聚聚合的时延神经网络(توجیه شده کانال توجه، گسترش و جمع آوری - Time-Delay Neural Network)  استفاده از تحریک با فشار یکپارچه积块、多头注意力池化، دوباره نقشه برداری تا 192 维的线性层──在 VoxCeleb 1+2 ((2,700 名说话人、110条万语句) 上用加性角度间隔损失(Additive Angular Margin,AAM-softmax) آموزش。

**WavLM-SV（2022 年以后）。**استفاده از AAM 损失微调已预训练的 WavLM-大自监督学习(خود نظارت یادگیری،SSL)骨干──质量更高但更慢,大小超过300MB,相比另一方案为15MB──

**x-vector（基线）。**时延神经网络(Time-Delay Neural Network,TDNN)加统计池化──经典方案,在CPU 和边缘端仍然有价值──

**AAM-softmax。**در استاندارد نرمترین                    `m`,正确类别 استفاده`cos(θ + m)`, اجباری دسته بندی های مختلف در زاویه های جدا شده است.`m=0.2`、缩放系数 `s=30`

### 打分(سکور کردن)

- ثبت نام و ثبت نام بین**余弦相似度（Cosine）**، بر اساس تصمیمات ارزش
- **概率线性判别分析（Probabilistic Linear Discriminant Analysis，PLDA）。**در این پروژه، می توان به طور اضافی 1020% EER را کاهش داد.
- **分数归一化（Score Normalization）。** `S-norm`یا`AS-norm`بر اساس یک گروه از افراد که در این زمینه فعالیت می کنند، ارزش متوسط و استاندارد تفاوت در هر بخش، ارزیابی بین زمینه ها ضروری است.

### 应了解的 2026 年数据(عدد هایی که باید بدانید (2026))

| 模型 | VoxCeleb1-O 等错误率 | 参数量 | 吞吐量（A100） |
|-------|-----------------|--------|-------------------|
| x-vector（经典） | 3.10% | 500 万 | 400× 实时 |
| ECAPA-TDNN | 0.87% | 1500 万 | 200× 实时 |
| WavLM-SV large | 0.42% | 3.16 亿 | 20× 实时 |
| Pyannote 3.1 分段与嵌入 | 0.65% | 600 万 | 100× 实时 |
| ReDimNet（2024） | 0.39% | 2400 万 | 100× 实时 |

### گفت گفت:

确定多人音频中谁在何时说话──流水线为:语音活动检测(شرکت شنیدن صدا،VAD)→ 分段 → 每段提取嵌入 → 聚类(凝聚式或谱聚类)→ 平滑边界。现代技术 `pyannote.audio`3.1 به زبان انسان تقسیم بندی، گنجانده شدن و جمع بندی بسته بندی برای یک بار استفاده می شود.

```figure
sp-eer-crossover
```

## 动手实现(بنیادش کنید)

### 第 1 步: از MFCC 统计量构造教学嵌入( مرحله 1: ادغام اسباب بازی از آمار MFCC)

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

این روش پیشرفته نیست، فقط برای آموزش استفاده می شود.`code/main.py`در ترکیب گفتار و گفتار به طور مفاهیم استفاده می شود.

### 第2 步:余弦相似度与值( مرحله 2: شباهت کوسین + حد)

```python
def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(x * x for x in b))
    return dot / (na * nb) if na and nb else 0.0

def verify(enroll, test, threshold=0.75):
    return cosine(enroll, test) >= threshold
```

### 第3 步: از成对相似度 محاسبه EER (( مرحله 3: EER از جفت های شباهت)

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

返回等错误率及对应值 (→             )

### 第4 步: با SpeechBrain 实现 تولید方案( مرحله 4: تولید با SpeechBrain)

```python
from speechbrain.pretrained import EncoderClassifier

clf = EncoderClassifier.from_hparams(source="speechbrain/spkrec-ecapa-voxceleb")

# enroll: average the embeddings of 3-5 clean samples
enroll = torch.stack([clf.encode_batch(load(x)) for x in enrollment_clips]).mean(0)
# verify
score = clf.similarity(enroll, clf.encode_batch(load("test.wav"))).item()
verdict = score > 0.25   # ECAPA typical threshold; tune on your data
```

### 第5 步: با پیانو نوت بکن بکن گفتگویش 人分离( مرحله 5: با پیانو نوت روزانه کنید)

```python
from pyannote.audio import Pipeline

pipe = Pipeline.from_pretrained("pyannote/speaker-diarization-3.1")
diarization = pipe("meeting.wav", num_speakers=None)
for turn, _, speaker in diarization.itertracks(yield_label=True):
    print(f"{turn.start:.1f}–{turn.end:.1f}  {speaker}")
```

## 实际应用(استفاده کنید)

سال 2026:

| 情况 | 选择 |
|-----------|------|
| 封闭集 1:1 验证、边缘端 | ECAPA-TDNN 加余弦阈值 |
| 开放集验证、云端 | WavLM-SV 加 AS-norm |
| 说话人分离（会议、播客） | `pyannote/speaker-diarization-3.1` |
| 防伪（重放 / 深度伪造检测） | AASIST 或 RawNet2 |
| 微型嵌入式设备（关键词检测加注册） | Titanet-Small（NeMo） |

## 常见陷(مصیبات)

- **通道不匹配。**مدل آموزش (تدريب) شبیه مدل تلفنی نیست، همیشه در مسیر هدف ارزیابی می شود.
- **语句过短。**测试音频短于3秒时,EER 急剧恶化──
- **带噪注册。**یک条杂注册音频就会污染参考点──至少使用3条干净样本并取平均──
- **跨条件固定阈值。**始终在来自目标领域的留出开发集上调值──
- **对未归一化嵌入使用余弦。**اول انجام L2 归结,否则幅值会主导结果──

## 交付成果(باده اش)

保存为 `outputs/skill-speaker-verifier.md` انتخاب مدل٬ ثبت نام قرارداد٬ ارزش اصلاح برنامه و اقدامات ضد تقلب٬

## تمرینات

1. **简单。**运行 `code/main.py`                                                                                                                                                                                                                                                              
2. **中等。**در 30 条 VoxCeleb1 语句上使用SpeechBrain ECAPA(5 名说话人,每人 6 条),分别用余弦与 PLDA 计算 EER。
3. **困难。**استفاده کن`pyannote.audio`构建完整注册 → 说话人分离 → 验证流水线,在 AMI 开发集上评估说话人分离错误率──

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [Snyder 等（2018）：X-Vectors，用于说话人识别的稳健深度神经网络嵌入](https://www.danielpovey.com/files/2018_icassp_xvectors.pdf):: کلاسیکی عمیق
- [Desplanques 等（2020）：ECAPA-TDNN 论文](https://arxiv.org/abs/2005.07143):20202026 سال مرکزی ساختار
- [Chen 等（2022）：WavLM，面向全栈语音处理的大规模自监督预训练](https://arxiv.org/abs/2110.13900): برای استفاده از گفتار و گفتار
- [Bredin 等（2023）：pyannote.audio 3.1 项目](https://github.com/pyannote/pyannote-audio): تولید درجه گفتگوی ︎
- [VoxCeleb 排行榜（2026 年更新）](https://www.robots.ox.ac.uk/~vgg/data/voxceleb/):各模型的当前 EER 排名──
