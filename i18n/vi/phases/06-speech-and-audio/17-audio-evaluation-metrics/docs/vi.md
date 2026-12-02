# 音频评估:WER、MOS、UTMOS、MMAU、FAD 与开放排行榜(Học định âm thanh  WER, MOS, UTMOS, MMAU, FAD, và bảng xếp hạng mở)

> 无法衡量,就无法交付;;本课列出 2026 年各音频任务的指标:自动语音识别(WER、CER、RTFx)、文本转语音(MOS、UTMOS、SECS、ASR 往返词错率)、音频语言(MMAU、LongAudioBench)、音乐(FAD、CLAP)、说话人(EER),以及可用于比较排行榜──

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 04、06、07、09、10；阶段 2 · 09（模型评估）
**Time:** ~60 分钟

## 问题(Vấn đề)

Mỗi nhiệm vụ âm thanh có nhiều chỉ số, đo kích thước khác nhau.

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

## 概念(The Concept)

![音频评估矩阵：指标、任务与 2026 年排行榜](../assets/eval-landscape.svg)

### tự động语音识别指标(ASR metrics)

**词错误率（Word Error Rate，WER）。** `(S + D + I) / N`◊评分前转小写、去标点、归结数字──使用 `jiwer`Hoặc OpenAI của `whisper_normalizer`5% cho thấy tiếng Anh đạt đến mức độ con người.

**字符错误率（Character Error Rate，CER）。**相同公式,按字符计算──用于普通话、语等分词边界不明的声调语言──

**实时因子倒数（Inverse Real-Time Factor，RTFx）。**Mỗi giây thực tế thời gian xử lý của số lượng âm thanh, càng cao càng tốt.

**首词元延迟（First-Token Latency）。**Từ thời gian nhập âm thanh đến thời gian thực tế của chuyển âm đầu tiên, đối với dòng chảy là rất quan trọng.

### 文本转语音指标(TTS métrics)

**平均意见分（Mean Opinion Score，MOS）。**Nhân công 15 分评分, vàng tiêu chuẩn nhưng chậm. Mỗi mẫu ít nhất 20 người nghe, mỗi mô hình ít nhất 100 mẫu.

**UTMOS（2022–2026）。**Học tập của MOS  dự đoán, trên tiêu chuẩn基准 trên với nhân tạo MOS 相关性约 0.9──F5-TTS为 3.95,真录音为 4.08──

**说话人编码器余弦相似度（Speaker Encoder Cosine Similarity，SECS）。**Sử dụng âm thanh Klon, tính toán tham khảo với Klon xuất ECAPA 嵌入余弦──&gt; 0.75 表示可辨识的 Klon──

**ASR 往返词错误率（WER-on-ASR-Round-Trip）。**用 Whisper 识别 TTS 输出,对照输入文本计算 WER,捕获可理解度退化──2026 年最先进水平为英语测试集中的 WER &lt;2%(普通话测试集改为报告 CER) ⋅

**首音频时间（Time-to-First-Audio，TTFA）。**实际墙钟延迟,Kokoro-82M 约100 ms,F5-TTS 约1秒.

### 声音克隆专用指标(Tất dụng cụ thể về nhân tạo giọng nói)

Sử dụng **SECS、MOS、CER**三件套──SECS 高而MOS 低 có nghĩa là âm sắc đối với nhưng không tự nhiên;反之则声音自然但说话人不对──

### Nói话人验证 (Điểm tra người nói)

**等错误率（Equal Error Rate，EER）。** tỷ lệ chấp nhận sai lầm bằng tỷ lệ từ chối sai lầm  giá trị của tỷ lệ sai lầm  ECAPA trên VoxCeleb1-O là 0,87% 

**最小检测成本（Minimum Detection Cost，minDCF）。**Số lượng công việc được lựa chọn (tương đương FAR=0.01)

### Nói话人分离(Tình lưỡng lự)

**说话人分离错误率（Diarization Error Rate，DER）。** `(FA + Miss + Confusion) / total_speaker_time`❖漏检语音、误报语音、说话人混分别按占比计算──AMI 会议现实范围约1020%──pianonote 3.1 加商业精度-2,在录音良好的音频上 DER &lt;10%──

**Jaccard 错误率（Jaccard Error Rate，JER）。**DER là một chỉ số thay thế, đối với đoạn ngắn.

### 音频分类(Tân loại âm thanh)

多标签使用所有类别**平均精度均值（Mean Average Precision，mAP）**✿ BEATs-iter3 在 AudioSet 上为 0.548✿

互斥多类使用 **top-1、top-5 准确率**✿Audio-MAE 在 Speech Commands v2 上 上 top-1 为 99.0%✿

không cân bằng nhiệm vụ sử dụng**宏平均 F1**和**逐类召回率**❖ Báo cáo từng phân loại, tỷ lệ xác định tổng thể sẽ che giấu thất bại phân loại.

### 音乐生成(Tình hình âm nhạc)

**弗雷歇音频距离（Fréchet Audio Distance，FAD）。**Thực tế và tạo âm thanh của VGGish 嵌入分布距离,越低越好──MusicGen-small 在 MusicCaps 上为4.5,MusicLM 为4.0──

**CLAP 分数（CLAP Score）。**Sử dụng đối với ngôn ngữ音频预训练(CLAP)嵌入衡量文本音频对齐,&gt; 0.3 表示合理对齐──

**听评小组 MOS（Listening Panel MOS）。**仍是消费级音乐的最终判断. Suno v5 trong Suno 自己的成绩对偏好基准测试获得ELO 1293──这是厂商提供的数据; TTS Arena 排名是语音,而不是音乐──

### 音频语言基准(Tầm nhìn về ngôn ngữ âm thanh)

**大规模多音频理解（Massive Multi-Audio Understanding，MMAU）。**10.000 đối với các câu hỏi.

**MMAU-Pro。**1800 个难例,分语音、声音、音乐、多音频四类──四选一随机概率 25%──Gemini 2.5 Pro 总体约60%,所有模型多音频约22%.──

**LongAudioBench。**Có lẽ钟音频搭配语义查询──Audio Flamingo Next 超过 Gemini 2.5 Pro──

**AudioCaps / Clotho。**音频描述基准, sử dụng SPICE、CIDER、FENSE 指标──

### 流式语音到语音(Streaming speech-to-speech)

**延迟 P50 / P95 / P99。**Từ người dùng nói xong đến lần đầu tiên có thể nghe được phản ứng thời gian thực.

输出 trên **WER / MOS**

**插话响应性（Barge-In Responsiveness）。**Từ người dùng打断到助手静音的时间,目标&lt;150 ms。

### 2026 年排行榜 (Các bảng xếp hạng năm 2026)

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

## 动手实现(Construit It)

### 第 1 步:带归一化的 WER (Tạm dịch: WER với bình thường hóa)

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

### 第 2 步:TTS 往返 WER(Bước 2: TTS đi lại và đi lại WER)

```python
def ttr_wer(tts_model, asr_model, texts):
    errors = []
    for txt in texts:
        audio = tts_model.synthesize(txt)
        recog = asr_model.transcribe(audio)
        errors.append(wer(truth=txt, hypothesis=recog))
    return sum(errors) / len(errors)
```

### 第 3 步:声音克隆 SECS(Step 3: SECS cho việc nhân bản giọng nói)

```python
from speechbrain.inference.speaker import EncoderClassifier
sv = EncoderClassifier.from_hparams("speechbrain/spkrec-ecapa-voxceleb")

emb_ref = sv.encode_batch(load_wav("reference.wav"))
emb_clone = sv.encode_batch(load_wav("cloned.wav"))
secs = torch.nn.functional.cosine_similarity(emb_ref, emb_clone, dim=-1).item()
```

### 第 4 步:音乐生成 FAD(Step 4: FAD cho thế hệ âm nhạc)

```python
from frechet_audio_distance import FrechetAudioDistance
fad = FrechetAudioDistance()
score = fad.get_fad_score("generated_folder/", "reference_folder/")
```

### 第 5 步:说话人验证 EER,与第 6 课相同代码(Step 5: EER cho xác minh loa (những mã giống như Bài học 6))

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

## 实际应用( Sử dụng nó)

Mỗi bộ triển khai đều phụ tùng các công cụ đánh giá cố định, mỗi mô hình cập nhật hoạt động.

1. **评分前归一化。**转小写、去标点、展开数字, báo cáo归纳化规则──
2. **报告分布而非均值。**延迟报告 P50/P95/P99,分类报告逐类召回率,MMAU 按类报告──
3. **运行一个标准公共基准。**Ngay cả khi sản xuất dữ liệu khác nhau, báo cáo Open ASR / TTS Arena / MMAU kết quả, cũng có thể để các nhà đánh giá theo cùng một điều kiện so sánh.

## 常见陷(Thân thủng)

- **UTMOS 外推。**Trong VCTK 风格干净语音上训练, đối với tiếng ồn, 克隆, 情绪音频评分不佳──
- **MOS 听评偏差。**20 名 Amazon Mechanical Turk 工人不等于 20 名目标用户── ảnh hưởng lớn đến thời gian thanh toán trong lĩnh vực tổ chức
- **FAD 依赖参考集。**Diễn biến nên đối chiếu cùng phân phối tham khảo.
- **汇总 WER。**总体 5% 可能掩盖带口音语音 30% WER, theo báo cáo 部分人口特征.
- **公共基准饱和。**Nhiều mô hình tiền tuyến trên chuẩn chuẩn chuẩn gần giới hạn trên, cần phải phản ánh dòng chảy thực sự trong lưu lượng.

## 交付成果(Ship It)

保存为 `outputs/skill-audio-evaluator.md`◊ cho bất kỳ mô hình âm thanh phát hành chọn chỉ số, chuẩn và hình thức báo cáo.

## 练习(Các bài tập)

1. **简单。**运行 `code/main.py`, trong việc giảng dạy nhập vào tính WER、CER、EER、SECS、 gần giống như FAD 和 gần giống như MMAU。
2. **中等。**构建 TTS 往返 WER 评估工具,将 Kokoro 或 F5-TTS 输出送进 ,对 50 条提示词计算 WER,标记 &gt; 10% 的提示词。
3. **困难。**Trong MMAU-Pro 语音与多音频子集 (各50 项) đánh giá thứ 10 课选LALM, báo cáo tỷ lệ xác thực từng lớp, so sánh với dữ liệu công bố.

## 关键术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [jiwer 项目](https://github.com/jitsi/jiwer):带归一化工具的 WER/CER 库
- [UTMOS 论文，Saeki 等（2022）](https://arxiv.org/abs/2204.02152):学得的MOS 预测器。
- [弗雷歇音频距离论文，Kilgour 等（2019）](https://arxiv.org/abs/1812.08466):音乐生成标准──
- [Open ASR 排行榜](https://huggingface.co/spaces/hf-audio/open_asr_leaderboard):2026 年动态排名──
- [TTS Arena 排行榜](https://huggingface.co/spaces/TTS-AGI/TTS-Arena): TTS 排名──
- [MMAU-Pro 基准](https://sonalkum.github.io/mmau-pro/):大型音频语言模型推理排行榜──
- [HEAR 基准](https://hearbenchmark.com/):音频自监督学习基准。
