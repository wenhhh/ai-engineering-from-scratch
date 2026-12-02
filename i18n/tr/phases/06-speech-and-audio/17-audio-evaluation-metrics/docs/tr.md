# 音频评估:WER、MOS、UTMOS、MMAU、FAD 与开放排行榜(Audio Evaluation  WER, MOS, UTMOS, MMAU, FAD, ve Açık Liderboards)

> 无法衡量,就无法交付;;本课列出 2026年各音频任务的指标:自动语音识别(WER、CER、RTFx)、文本转语音(MOS、UTMOS、SECS、ASR 往返词错误率)、音频语言(MMAU、LongAudioBench)、音乐(FAD、CLAP)、说话人(EER),以及可用于比较排行榜──

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 04、06、07、09、10；阶段 2 · 09（模型评估）
**Time:** ~60 分钟

## 问题(Problem)

Her ses görevinde farklı boyutları ölçmek için birçok gösterge vardır.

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

## 概念(Konsep)

![音频评估矩阵：指标、任务与 2026 年排行榜](../assets/eval-landscape.svg)

### Öz动语音识别标标(ASR metrikleri)

**词错误率（Word Error Rate，WER）。** `(S + D + I) / N`◊评分前转小写、去标点、归一化数字──使用 `jiwer`Ya da OpenAI'nın`whisper_normalizer`%5'i, insan seviyesine ulaştığını ifade ediyor.

**字符错误率（Character Error Rate，CER）。**Aynı formül, harflere göre hesaplanır.

**实时因子倒数（Inverse Real-Time Factor，RTFx）。**Her saniye gerçek zaman işleminin ses sayısı, daha yüksek, daha iyi.

**首词元延迟（First-Token Latency）。**Sonraki kayıtlar için, bu süreci en önemli şekilde değerlendirebiliriz.

### 文本转语音指标(TTS metrikleri)

**平均意见分（Mean Opinion Score，MOS）。**工 15 分评分,黄金标准但慢──每样本至少20名听者,每模型至少100个样本──

**UTMOS（2022–2026）。**Öğrenilen MOS  öngörücü, standart temel üzerinde yapay MOS  ilişkisi yaklaşık 0.9──F5-TTS için 3.95, gerçek kayıt için 4.08──

**说话人编码器余弦相似度（Speaker Encoder Cosine Similarity，SECS）。**Kullanılan sesler için, hesaplama referansı ile klon çıkışı ECAPA 嵌入余弦──&gt; 0.75 表示可辨识的klon──

**ASR 往返词错误率（WER-on-ASR-Round-Trip）。**WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, WER, W.

**首音频时间（Time-to-First-Audio，TTFA）。**实际墙钟延迟,Kokoro-82M 约100 ms,F5-TTS 约1秒──

### 声克隆专用指标(Ses klonlaması-özel)

Kullanım**SECS、MOS、CER**Üç parça Suit. SECS Yüksek ve düşük MOS 低 anlamında ses renk karşı ama doğal değil;

### Konuşmacı doğrulama

**等错误率（Equal Error Rate，EER）。** yanlış kabul oranı  yanlış reddetme oranının  değerinde yanlış oranı  ECAPA  VoxCeleb1-O'da % 0.87% 

**最小检测成本（Minimum Detection Cost，minDCF）。**Toplu iş noktalarının (FAR = 0.01) artı maliyetleri, EER'den daha yakın üretim için daha yakın.

### Konuşmak için bir şey yapma.

**说话人分离错误率（Diarization Error Rate，DER）。** `(FA + Miss + Confusion) / total_speaker_time`❖漏检语音、误报语音、说话人混分别按占比计算──AMI 会议现实范围约1020%──pianonote 3.1 加商业精度-2,在录音良好的音频上 DER &lt;10%──

**Jaccard 错误率（Jaccard Error Rate，JER）。**DER'in alternatif göstergesi, kısa filmlerde daha iyi bir dengedir.

### 音频分类(Audio sınıflandırması)

Çok etiket kullanmak Tüm sınıflar**平均精度均值（Mean Average Precision，mAP）**❖ BEATs-iter3 在 AudioSet 上为 0.548♦

互斥多类使用 **top-1、top-5 准确率**❖ Audio-MAE 在 Speech Commands v2 上 上 top-1 为 99.0%──

Eşsiz görev kullanımı**宏平均 F1**和**逐类召回率**❖ Birbirinden farklı olarak, bir diğerinden farklı olarak, bir diğerinden farklı olarak, bir diğerinden farklı olarak, bir diğerinden farklı olarak, bir diğerinden farklı olarak.

### 音乐生成(Müzik jenerasyonu)

**弗雷歇音频距离（Fréchet Audio Distance，FAD）。**Gerçek ve üretim ses frekansı VGGish 嵌入分布距离,越低越好──MusicGen-small 在 MusicCaps 上为4.5,MusicLM 为4.0──

**CLAP 分数（CLAP Score）。**CLAP) 嵌入衡量文本音频对齐,&gt; 0.3 表示合理对齐──

**听评小组 MOS（Listening Panel MOS）。**Suno'nun kendi seçimleri için bir temel testinde elde edilen ELO 1293'e göre, TTS Arena'nın sıralaması müzik değil, ses olarak yapılmıştır.

### 音频语言基准(Audio-dil referansları)

**大规模多音频理解（Massive Multi-Audio Understanding，MMAU）。**10.000'e kadar.

**MMAU-Pro。**1800 个难例,分语音、声音、音乐、多音频四类──四选一随机概率 25%──Gemini 2.5 Pro 总体约60%,所有模型多音频约22%──

**LongAudioBench。**Belki de ses sesli bir sesle birlikte.

**AudioCaps / Clotho。**音频描述基准, SPICE、CIDER、FENSE 指标── kullanın

### 流式语音到语音(Streaming konuşma konuşma)

**延迟 P50 / P95 / P99。**Kullanıcı konuşması bitince ilk duyulabilir cevaplama gerçek zamanına kadar.

 输出上 **WER / MOS**- Evet.

**插话响应性（Barge-In Responsiveness）。**Kullanıcı kesintisi ile yardımcı sesli sesli zaman arasında hedef &lt;150 ms─

### 2026 yıl排行榜 (2026 liderlik tabloları)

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

## 动手实现(Build It)

### 第 1 步:带归一化的 WER (Dönüşüm 1: Normalleşme ile WER)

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

### 第 2 步:TTS 往返 WER(Adım 2: TTS dönüş yolculuğu WER)

```python
def ttr_wer(tts_model, asr_model, texts):
    errors = []
    for txt in texts:
        audio = tts_model.synthesize(txt)
        recog = asr_model.transcribe(audio)
        errors.append(wer(truth=txt, hypothesis=recog))
    return sum(errors) / len(errors)
```

### 第 3 步:声音克隆 SECS(Adım 3: Ses klonlaması için SECS)

```python
from speechbrain.inference.speaker import EncoderClassifier
sv = EncoderClassifier.from_hparams("speechbrain/spkrec-ecapa-voxceleb")

emb_ref = sv.encode_batch(load_wav("reference.wav"))
emb_clone = sv.encode_batch(load_wav("cloned.wav"))
secs = torch.nn.functional.cosine_similarity(emb_ref, emb_clone, dim=-1).item()
```

### 第 4 步:音乐生成 FAD(Adım 4: Müzik jenerasyonu için FAD)

```python
from frechet_audio_distance import FrechetAudioDistance
fad = FrechetAudioDistance()
score = fad.get_fad_score("generated_folder/", "reference_folder/")
```

### 第 5 步:说话人验证 EER,与第 6 课相同代码(Adım 5: Konuşmacı doğrulama için EER (Disim 6 ile aynı kod))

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

## 实际应用(Use It)

Her bir devreye göre sabit değerlendirme araçları, her bir model yenilemesi ve çalışması vardır.

1. **评分前归一化。**转小写、去标点、展开数字, rapor归化规则──
2. **报告分布而非均值。**延迟报告 P50/P95/P99,分类报告逐类召回率,MMAU 按类报告,MMAU 按类报告,MMAU 按类召回率,MMAU 按类报告,MMAU 按类召回率,MMAU 按类召回率,MMAU 按类报告,MMAU 按类召回率,MMAU 按类召回率,MMAU 按类报告,MMAU 按类召回率,MMAU 按类召回率,MMAU 按类召回率,MMAU 按类召回率,MMAU 按类召回率,MMAU 按类召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召召
3. **运行一个标准公共基准。**Hatta üretim verileri farklı, rapor Açık ASR / TTS Arena / MMAU  sonucu, aynı koşullara göre değerlendirmeyi de sağlar.

## 常见陷(Şeytanlar)

- **UTMOS 外推。**VCTK 风格干净语音上训练,对噪音、克隆、情绪音频评分不佳──
- **MOS 听评偏差。**20 名 Amazon Mechanical Turk 工人不等于 20 名目标用户──影響重大时付费组织领域听评组──
- **FAD 依赖参考集。**Aynı modelde karşılaştırılmalı ve aynı referans dağılımı vardır.
- **汇总 WER。**总体 5% 可能掩盖带口音语音 30% 的 WER, 根据人口特征切片报告.
- **公共基准饱和。**Çoğu önde gelen model standart tabanında yukarı sınırına yaklaşır ve gerçek akışın içindeki çıkışını yansıtmalıdır.

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-audio-evaluator.md`◊ Seçim göstergesi, temel hazırlık ve rapor biçimi için herhangi bir ses frekansı modeli yayınlamak

## 练习(Eğitimler)

1. **简单。**运行  İşlem`code/main.py`, in teaching input on calculate WER、CER、EER、SECS、近似 FAD 和近似 MMAU。
2. **中等。**构建 TTS 往返 WER 评估工具,将 Kokoro 或 F5-TTS 输出送进 Whisper,对 50 条提示词计算 WER,标记 &gt; 10% 的提示词──
3. **困难。**MMAU-Pro 语音与多音频子集 (MMAU-Pro 语音与多音频子集) 各50 项) üzerinde 10 课选LALM, 报告逐类准确率,与公布数据比较──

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

## 延伸阅读(Daha Fazla Okumak)

- [jiwer 项目](https://github.com/jitsi/jiwer):带归一化工具的 WER/CER 库──
- [UTMOS 论文，Saeki 等（2022）](https://arxiv.org/abs/2204.02152)Öğrenmiş MOS 预测器。
- [弗雷歇音频距离论文，Kilgour 等（2019）](https://arxiv.org/abs/1812.08466)Müzik üretimi standartları
- [Open ASR 排行榜](https://huggingface.co/spaces/hf-audio/open_asr_leaderboard):2026 动态排名──
- [TTS Arena 排行榜](https://huggingface.co/spaces/TTS-AGI/TTS-Arena):人工投票 TTS 排名──
- [MMAU-Pro 基准](https://sonalkum.github.io/mmau-pro/):大型音频语言模型推理排行榜──
- [HEAR 基准](https://hearbenchmark.com/):音频自监督学习基准──
