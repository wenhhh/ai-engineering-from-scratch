# Nói话人识别与验证(Tính giả nhận dạng & xác minh)

> tự động语音识别问说了什么,说话人识别问谁说的── hình thức toán học trông giống nhau, đều được nhúng vào các dây gia tăng, nhưng mỗi quyết định trong sản xuất đều xoay quanh một tỷ lệ sai số tương tự.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（频谱图与梅尔特征），阶段 5 · 22（嵌入模型）
**Time:** ~45 分钟

## 问题(Vấn đề)

Người dùng nói lệnh xuất khẩu, bạn muốn biết: Đây là người có được tuyên bố của mình không?

Trước năm 2018 sử dụng mô hình hỗn hợp cao mô hình nền chung (GMM-UBM) + i-vector, ví dụ tỷ lệ sai lầm vẫn có, nhưng dễ bị thay đổi trong đường dẫn (telefon và sổ tay) và ảnh hưởng tình cảm. Năm 2018-2022 sử dụng x-vector (x-vector) (được đào tạo theo góc độ) ⋅ năm 2022 sử dụng ECAPA-TDNN và WavLM-lớn 嵌入.

Chỉ số này là**等错误率（Equal Error Rate，EER）**:调整决策值,使错误接受率,FAR) =错误拒绝率,FAR),交点即 EER──论文、排行榜和采购讨论都会使用它──

## 概念(The Concept)

![通过嵌入、余弦与等错误率实现注册及验证的流水线](../assets/speaker-verification.svg)

**流水线（Pipeline）。**注册时录制目标说话人 530秒音频,计算定维嵌入(ECAPA-TDNN 为 192 维,WavLM-lớn 为 256 维)  验证时提取测试语句嵌入,计算余弦相似度,与值比较──

**ECAPA-TDNN（2020，2026 年仍占主导）。**强化通道注意力、传播与聚聚合的时延神经网络(Tăng cường kênh chú ý, phổ biến và tập hợp - Time-Delay Neural Network)  Sử dụng kích thích với kích thích nén một chiều卷积块、多头注意力池化, tái nối映射 đến 192 维的线性层──在 VoxCeleb 1+2 ((2,700 名说话人、110条万语句) 上用加性角度间隔损失(Additive Angular Margin,AAM-softmax) 训练──

**WavLM-SV（2022 年以后）。**Sử dụng AAM 损失微调 đã được đào tạo trước của WavLM-lớn 自监督学习(Self-Supervised Learning,SSL)骨干──质量更高但更慢,大小超过300 MB,相比之下另方案为15 MB──

**x-vector（基线）。**时延神经网络 (TDNN) 加统计池化――经典方案, ở CPU 和边缘端 vẫn có giá trị――

**AAM-softmax。**Trong tiêu chuẩn softmax của góc không gian gia nhập间隔 `m`,正确类别 sử dụng `cos(θ + m)`, bắt buộc các loại khác nhau phân chia trên góc.`m=0.2`、缩放系数 `s=30`

### 打分(Scoring)

- Registration và test trong**余弦相似度（Cosine）**, theo quyết định giá trị.
- **概率线性判别分析（Probabilistic Linear Discriminant Analysis，PLDA）。**sẽ được nhúng vào các dự án vào không gian tiềm ẩn, trong đó có thể tính toán kết thúc giống như vậy đối với người nói cùng một người nói với người nói khác nhau.
- **分数归一化（Score Normalization）。** `S-norm`Hoặc`AS-norm`Theo một nhóm các nhân viên tham gia, giá trị trung bình và tiêu chuẩn khác nhau của mỗi nhân viên, đánh giá qua lĩnh vực là không thể thiếu.

### 应了解的 2026年数据(Các con số bạn nên biết (2026))

| 模型 | VoxCeleb1-O 等错误率 | 参数量 | 吞吐量（A100） |
|-------|-----------------|--------|-------------------|
| x-vector（经典） | 3.10% | 500 万 | 400× 实时 |
| ECAPA-TDNN | 0.87% | 1500 万 | 200× 实时 |
| WavLM-SV large | 0.42% | 3.16 亿 | 20× 实时 |
| Pyannote 3.1 分段与嵌入 | 0.65% | 600 万 | 100× 实时 |
| ReDimNet（2024） | 0.39% | 2400 万 | 100× 实时 |

### Nói话人分离(Tình lưỡng lự)

确定多人音频中谁在何时说话──流水线为:语音活动检测(Voice Activity Detection,VAD)→ 分段 → 每段提取嵌入 → 聚类(凝聚式或谱聚类)→ 平滑边界──现代技术 `pyannote.audio`3.1 sẽ chia sẻ người nói phân đoạn, nhúng và tập hợp bao bì cho một lần sử dụng.

```figure
sp-eer-crossover
```

## 动手实现(Construit It)

### 第 1 步: Từ MFCC 统计量构造教学嵌入(Bước 1: nhúng đồ chơi từ thống kê MFCC)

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

Nó không phải là phương pháp tiên tiến, chỉ dùng để dạy học.`code/main.py`Trong tổng hợp nói chuyện người dữ liệu sử dụng nó để làm chứng nhận khái niệm.

### 第 2 步:余弦相似度与值(Bước 2: tương tự cosine + ngưỡng)

```python
def cosine(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    na = math.sqrt(sum(x * x for x in a))
    nb = math.sqrt(sum(x * x for x in b))
    return dot / (na * nb) if na and nb else 0.0

def verify(enroll, test, threshold=0.75):
    return cosine(enroll, test) >= threshold
```

### 第 3 步: Từ成对相似度计算 EER(Bước 3: EER từ cặp tương đồng)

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

返回等错误率及对应值 (trả về tỷ lệ lỗi và giá trị       ), cả hai đều phải báo cáo.

### 第 4 步: dùng SpeechBrain 实现生产方案(Stage 4: sản xuất với SpeechBrain)

```python
from speechbrain.pretrained import EncoderClassifier

clf = EncoderClassifier.from_hparams(source="speechbrain/spkrec-ecapa-voxceleb")

# enroll: average the embeddings of 3-5 clean samples
enroll = torch.stack([clf.encode_batch(load(x)) for x in enrollment_clips]).mean(0)
# verify
score = clf.similarity(enroll, clf.encode_batch(load("test.wav"))).item()
verdict = score > 0.25   # ECAPA typical threshold; tune on your data
```

### 第5 步: dùng note piano làm nói chuyện với người khác

```python
from pyannote.audio import Pipeline

pipe = Pipeline.from_pretrained("pyannote/speaker-diarization-3.1")
diarization = pipe("meeting.wav", num_speakers=None)
for turn, _, speaker in diarization.itertracks(yield_label=True):
    print(f"{turn.start:.1f}–{turn.end:.1f}  {speaker}")
```

## 实际应用( Sử dụng nó)

2026 năm của công nghệ:

| 情况 | 选择 |
|-----------|------|
| 封闭集 1:1 验证、边缘端 | ECAPA-TDNN 加余弦阈值 |
| 开放集验证、云端 | WavLM-SV 加 AS-norm |
| 说话人分离（会议、播客） | `pyannote/speaker-diarization-3.1` |
| 防伪（重放 / 深度伪造检测） | AASIST 或 RawNet2 |
| 微型嵌入式设备（关键词检测加注册） | Titanet-Small（NeMo） |

## 常见陷(Thân thủng)

- **通道不匹配。**Mô hình đào tạo không bằng mô hình điện thoại, luôn luôn được đánh giá trên đường tiêu chuẩn.
- **语句过短。**测试音频短于3秒时,EER đột ngột恶化.
- **带噪注册。**Một条杂注册音频就会污染参考点──至少使用3条干净样本并取平均──
- **跨条件固定阈值。**始终在来自目标领域的留出开发集上调值──
- **对未归一化嵌入使用余弦。**Trước làm L2 归一化,否则幅值会主导结果──

## 交付成果(Ship It)

保存为 `outputs/skill-speaker-verifier.md` lựa chọn mô hình, hợp đồng đăng ký, chương trình điều chỉnh giá trị và biện pháp phòng chống gian lận.

## 练习(Các bài tập)

1. **简单。**运行 `code/main.py` Nó tạo ra tổng hợp nói chuyện người(不同音调组合) , đăng ký và tính EER trên 100 danh sách thử nghiệm
2. **中等。**Trong 30 条 VoxCeleb1 语句上使用SpeechBrain ECAPA(5 名说话人,每人 6 条),分别用余弦与PLDA 计算 EER。
3. **困难。**用 `pyannote.audio`构建完整注册 → 说话人分离 → 验证流水线, 在 AMI 开发集上评估说话人分离错误率──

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

## 延伸阅读(Vì tiếp tục đọc)

- [Snyder 等（2018）：X-Vectors，用于说话人识别的稳健深度神经网络嵌入](https://www.danielpovey.com/files/2018_icassp_xvectors.pdf): Classic sâu 嵌入文文
- [Desplanques 等（2020）：ECAPA-TDNN 论文](https://arxiv.org/abs/2005.07143):20202026 năm chủ đạo cấu trúc
- [Chen 等（2022）：WavLM，面向全栈语音处理的大规模自监督预训练](https://arxiv.org/abs/2110.13900): dùng để nói chuyện người chứng nhận và phân tách
- [Bredin 等（2023）：pyannote.audio 3.1 项目](https://github.com/pyannote/pyannote-audio): sản xuất lớp nói chuyện nhân cách với công nghệ nhúng
- [VoxCeleb 排行榜（2026 年更新）](https://www.robots.ox.ac.uk/~vgg/data/voxceleb/):各模型的当前 EER 排名──
