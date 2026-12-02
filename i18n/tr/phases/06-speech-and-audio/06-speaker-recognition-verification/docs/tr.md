# Konuşmacı Tanıması ve Doğrulama

> Automatic语音识别问说了什么,说话人识别问谁说的──数学 biçimi aynı görünüyor, hepsi ekstrenlere gömülü, ancak üretimdeki her karar, bir eşit hata oranı rakamlı bir şekilde ortaya çıkarmaktadır──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（频谱图与梅尔特征），阶段 5 · 22（嵌入模型）
**Time:** ~45 分钟

## 问题(Problem)

Kullanıcı: Çıkış emri, sen bilmek ister misin: bu kişi onun iddia edilen kimliği mi?

2018 yılından önce yüksek karıştırma modeli genel arka plan modeliGMM-UBM) ek i-vektorlar, örneğin hata oranı hala mevcut, ancak kolayca yol değişimlerine yol açan  telefon ve not defterleri) ve duygusal etkilenmektedir。20182022 yılından sonra x-vektorları kullanmak için 

Bu işaret...**等错误率（Equal Error Rate，EER）**Bu nedenle, bu konuda yapılan bir araştırmaya göre, bu konuda yapılan bir araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu araştırmaya göre, bu konuda daha fazla bilgi verilmesi gerekiyor.

## 概念(Konsep)

![通过嵌入、余弦与等错误率实现注册及验证的流水线](../assets/speaker-verification.svg)

**流水线（Pipeline）。**Kayıtlama hedef konuşma kişi 530 秒音频,计算定维嵌入(ECAPA-TDNN 为 192 维,WavLM-large 为 256 维) 验证时提取测试语句嵌入,计算余弦相似度,与值比较──

**ECAPA-TDNN（2020，2026 年仍占主导）。**强化通道注意力、传播与聚聚合的时延神经网络(Demekleyici Kanal Dikkat, Yayın ve Toplantı - Zaman Gecikmesi Sinir Ağ)                                                                                                                                                                                                                                         

**WavLM-SV（2022 年以后）。**AAM 损失微调已预训练的 WavLM-large 自监督学习(Self-Supervised Learning,SSL)骨干──质量更高但更慢,大小超过300 MB,相比之下另一方案为15 MB──

**x-vector（基线）。**Zaman Gecikmesi Sinir Ağı, TDNN) 加统计池化──经典方案, CPU 和边端上仍有价值──

**AAM-softmax。**Standart softmax'ın açısından uzay araları`m`,正确类别 使用 `cos(θ + m)`, zorunlu farklı sınıflar açılarda ayrılır.`m=0.2`、 kısaltma `s=30`- Evet.

### 打分(Skorlama)

- Kayıt ve test yerleşimi arasında**余弦相似度（Cosine）**,  değer kararlarına göre¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬
- **概率线性判别分析（Probabilistic Linear Discriminant Analysis，PLDA）。**Bu projeyi, aynı konuşmacı ile farklı konuşmacı arasında hesaplanabilecek bir potansiyel alan içine yerleştirecektir.
- **分数归一化（Score Normalization）。** `S-norm`Ya da`AS-norm`Bir grup başvurucu oranının ortalama değerine göre, her bir oranın standart farklılıklarına göre, alanlar arası değerlendirme eksik değildir.

### 应了解的 2026年数据(Bilmeniz gereken sayılar (2026))

| 模型 | VoxCeleb1-O 等错误率 | 参数量 | 吞吐量（A100） |
|-------|-----------------|--------|-------------------|
| x-vector（经典） | 3.10% | 500 万 | 400× 实时 |
| ECAPA-TDNN | 0.87% | 1500 万 | 200× 实时 |
| WavLM-SV large | 0.42% | 3.16 亿 | 20× 实时 |
| Pyannote 3.1 分段与嵌入 | 0.65% | 600 万 | 100× 实时 |
| ReDimNet（2024） | 0.39% | 2400 万 | 100× 实时 |

### Konuşmak için bir şey yapma.

确定多人音频中谁在何时说话──流水线为:语音活动检测(Sessiyon Aktivitesi Algılama,VAD)→ 分段 → 每段提取嵌入 → 聚类(凝聚式或谱聚类)→ 平滑边界。现代技术 `pyannote.audio`3.1 Konuşmacılık bölümünü, yerleştirmeyi ve bir kez kullanımı için bir grup kaplama yapmayı.

```figure
sp-eer-crossover
```

## 动手实现(Build It)

### 第 1 步: MFCC 统计量构造教学嵌入(Adım 1: MFCC istatistiklerinden oyuncak yerleştirme)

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

En gelişmiş yöntem değil, sadece öğretim için kullanılır.`code/main.py`Bu, bir insan verisi üzerinde bir kavramı test etmek için kullanılır.

### 第 2 步:余弦相似度与值(Adım 2: kozine benzerliği + eşiği)

```python
def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(x * x for x in b))
    return dot / (na * nb) if na and nb else 0.0

def verify(enroll, test, threshold=0.75):
    return cosine(enroll, test) >= threshold
```

### 第 3 步: 成对相似度计算 EER (EER)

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

返回等错误率及对应值 (RETURN等错误率及对应值)                                                                                                                                                                                                                                                  

### 第 4 步:用SpeechBrain 实现生产方案(Adım 4: SpeechBrain ile üretim)

```python
from speechbrain.pretrained import EncoderClassifier

clf = EncoderClassifier.from_hparams(source="speechbrain/spkrec-ecapa-voxceleb")

# enroll: average the embeddings of 3-5 clean samples
enroll = torch.stack([clf.encode_batch(load(x)) for x in enrollment_clips]).mean(0)
# verify
score = clf.similarity(enroll, clf.encode_batch(load("test.wav"))).item()
verdict = score > 0.25   # ECAPA typical threshold; tune on your data
```

### 第5 步: Using pyannote Making a speech 的人分离(Adım 5: Pyannote ile günlük yapın)

```python
from pyannote.audio import Pipeline

pipe = Pipeline.from_pretrained("pyannote/speaker-diarization-3.1")
diarization = pipe("meeting.wav", num_speakers=None)
for turn, _, speaker in diarization.itertracks(yield_label=True):
    print(f"{turn.start:.1f}–{turn.end:.1f}  {speaker}")
```

## 实际应用(Use It)

2026 yılının teknolojisi:

| 情况 | 选择 |
|-----------|------|
| 封闭集 1:1 验证、边缘端 | ECAPA-TDNN 加余弦阈值 |
| 开放集验证、云端 | WavLM-SV 加 AS-norm |
| 说话人分离（会议、播客） | `pyannote/speaker-diarization-3.1` |
| 防伪（重放 / 深度伪造检测） | AASIST 或 RawNet2 |
| 微型嵌入式设备（关键词检测加注册） | Titanet-Small（NeMo） |

## 常见陷(Şeytanlar)

- **通道不匹配。**VoxCeleb (en) 网络视频) eğitim modeli telefon sesli modeli ile eşit değildir, daima hedef yolu üzerinde değerlendirilmektedir.
- **语句过短。**测试音频短于3秒时,EER 急剧恶化──
- **带噪注册。**Bir 条杂注册音频就会污染参考点──至少使用3 条干净样本并取平均──
- **跨条件固定阈值。**始终来自目标领域的留出开发集上调值──
- **对未归一化嵌入使用余弦。**Önceden yapılması L2 归一化,否则幅值会主导结果──

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-speaker-verifier.md` Seçim modeli, kayıt anlaşması, değerlendirme planı ve sahtekarlık önleme önlemleri

## 练习(Eğitimler)

1. **简单。**运行  İşlem`code/main.py`                                                                                                                                                                                                                                                              
2. **中等。**Bu nedenle, bu konularda konuşma beyinleri için kullanılır.
3. **困难。**Kullan .`pyannote.audio`构建完整的注册 → 说话人分离 → 验证流水线, AMI 开发集上评估说话人分离错误率──

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [Snyder 等（2018）：X-Vectors，用于说话人识别的稳健深度神经网络嵌入](https://www.danielpovey.com/files/2018_icassp_xvectors.pdf)Klasik derinlemesine yerleştirilmiş makaleler
- [Desplanques 等（2020）：ECAPA-TDNN 论文](https://arxiv.org/abs/2005.07143):20202026 yıl的主导架构──
- [Chen 等（2022）：WavLM，面向全栈语音处理的大规模自监督预训练](https://arxiv.org/abs/2110.13900)Bu nedenle, bu durumun bir parçası olarak, bir diğerinin de bir parçası olarak, bir diğerinin de bir parçası olarak, bir diğerinin de bir parçası olarak kullanılması gerekir.
- [Bredin 等（2023）：pyannote.audio 3.1 项目](https://github.com/pyannote/pyannote-audio)Production Classe: ︎
- [VoxCeleb 排行榜（2026 年更新）](https://www.robots.ox.ac.uk/~vgg/data/voxceleb/):各模型的当前 EER 排名──
