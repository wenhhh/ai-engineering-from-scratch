# 音频评估:WER、MOS、UTMOS、MMAU、FAD 与开放排行榜(آدیو ارزیابی  WER, MOS, UTMOS, MMAU, FAD, و لیست های باز)

> 无法衡量,就无法交付. ⇒本课列列出 2026年各音频任务的指标:自动语音识别(WER、CER、RTFx) 文本转语音(MOS、UTMOS、SECS、ASR 往返词错误率) ✓音频语言(MMAU、LongAudioBench) 、音乐(FAD、CLAP) 、说话人(EER),以及可用于比较排行列──

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 04、06、07、09、10；阶段 2 · 09（模型评估）
**Time:** ~60 分钟

## 问题(مشکل)

هر وظیفه صوتی دارای چندین شاخص است، اندازه گیری ابعاد مختلف است. با استفاده از شاخص های غلط، ما در صفحه نمایش نمایش نمایش خواهیم کرد.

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

## مفهوم

![音频评估矩阵：指标、任务与 2026 年排行榜](../assets/eval-landscape.svg)

### خودآهنگ زبان شناختن شاخص های ASR

**词错误率（Word Error Rate，WER）。** `(S + D + I) / N`✿评分前转小写、去标点、归结数字──使用 ✿`jiwer`یا OpenAI`whisper_normalizer`◊&lt;% 5 اظهار داشتند که خواندن زبان به سطح انسانی رسیده است

**字符错误率（Character Error Rate，CER）。**به عنوان یک مثال، برای استفاده از زبان های معمولی استفاده می شود.

**实时因子倒数（Inverse Real-Time Factor，RTFx）。**هر ثانیه زمان واقعی پردازش از صوتی ثانیه، هر چند که بیشتر باشد.

**首词元延迟（First-Token Latency）。**از زمان وارد کردن صدا به زمان واقعی اولین ترانسمیتر، برای جریان بسیار مهم است.

### 文本转语音指标(متریک TTS)

**平均意见分（Mean Opinion Score，MOS）。**人工 15 分评分,黄金标准但慢──每样本至少20名听者,每模型至少100个样本──

**UTMOS（2022–2026）。**در مورد: MOS  پیش بینی کننده, در استاندارد基准上与人工 MOS 相关性约0.9──F5-TTS为3.95,真录音为4.08──

**说话人编码器余弦相似度（Speaker Encoder Cosine Similarity，SECS）。**استفاده شده برای صوتی کلون, محاسبه مرجع با کلون صادر ECAPA 嵌入余弦──&gt; 0.75 表示可辨识的 کلون──

**ASR 往返词错误率（WER-on-ASR-Round-Trip）。**استفاده از Whisper 识别 TTS 输出,对照输入文本计算 WER,捕获可理解度退化──2026 سال پیشرفته ترین سطح برای آزمون انگلیسی WER &lt;2%(普通话测试集改为报告 CER) ⋅

**首音频时间（Time-to-First-Audio，TTFA）。**实际墙钟延迟,کوکوورو-82M 约100 ms,F5-TTS 约1秒──

### 声音克隆专用指标(خصوصی برای کلون صدا)

استفاده کنید**SECS、MOS、CER**三件套──SECS 高而MOS 低 به معنای صوتی نسبت به اما نه طبیعی؛反之则声音自然但说话人不对──

### گفت گفت:

**等错误率（Equal Error Rate，EER）。** اشتباه پذیرش برابر با اشتباه رد کردن نرخ  ارزش در مورد اشتباهات  نرخ ECAPA در VoxCeleb1-O بالا 0.87% 

**最小检测成本（Minimum Detection Cost，minDCF）。**هزینه های اضافی در محل کار (با توجه به FAR=0.01) ، نسبت به EER بیشتر نزدیک به تولید است.

### گفت گفت:

**说话人分离错误率（Diarization Error Rate，DER）。** `(FA + Miss + Confusion) / total_speaker_time`◊漏检语音、误报语音、说话人混分别按占比计算。AMI 会议现实范围约1020%。piannote 3.1 加商业精度-2,在录音良好的音频上 DER &lt;10%。

**Jaccard 错误率（Jaccard Error Rate，JER）。**DER را جایگزین کنید.

### 音频分类(صنعت صوتی)

多标签使用 تمام دسته بندی ها**平均精度均值（Mean Average Precision，mAP）**✿ BEATs-iter3 在 AudioSet 上为 0.548✿

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             **top-1、top-5 准确率**✿Audio-MAE 在 Speech Commands v2 上 上 上-1 为 99.0%✿

استفاده از وظایف غیر متوازن**宏平均 F1**和**逐类召回率**◊ گزارش های طبقه به طبقه،汇总准确率会掩盖失败类――

### 音乐生成(مدنی نسل)

**弗雷歇音频距离（Fréchet Audio Distance，FAD）。**واقعا و تولید صدا频的 VGGish 嵌入分布距离,越低越好──MusicGen-small 在 MusicCaps 上为4.5,MusicLM 为4.0──

**CLAP 分数（CLAP Score）。**استفاده در مقایسه با زبان音频预训练(CLAP)嵌入衡量文本音频对齐,&gt; 0.3 表示合理对齐──

**听评小组 MOS（Listening Panel MOS）。**仍然是消费级音乐的最终判断. Suno v5 در Suno 自身成绩对偏好基准测试获得 ELO 1293 . این داده های ارائه شده توسط سازنده است.

### 音频语言基准(مقايسه های زبان صوتی)

**大规模多音频理解（Massive Multi-Audio Understanding，MMAU）。**10 هزار تا سوال

**MMAU-Pro。**1800 个难例,分语音、声音、音乐、多音频四类──四选一随机概率 25%──Gemini 2.5 Pro 总体约60%,所有模型多音频约22%.──

**LongAudioBench。**شاید钟音频搭配语义查询──Audio Flamingo Next 超过 جیمنی 2.5 پرو──

**AudioCaps / Clotho。**音频描述基准,使用 SPICE、CIDER、FENSE 指标──

### 流式语音到语音(در حال پخش از حرف به حرف)

**延迟 P50 / P95 / P99。**از زمان کاربری تا زمان واقعی اولین پاسخ قابل شنوایی:

输出上 **WER / MOS**

**插话响应性（Barge-In Responsiveness）。**از زمان استفاده تا زمان توقف، هدف: 150 ms

### سال 2026排行榜 (در فهرست رتبه بندی های سال 2026)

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

## 动手实现(بنیادش کنید)

### 第 1 步:带归一化的 WER (در مرحله 1: WER با عادی سازی)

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

### 第2 步:TTS 往返 WER( مرحله 2: TTS سفر برگشت و بازگشت WER)

```python
def ttr_wer(tts_model, asr_model, texts):
    errors = []
    for txt in texts:
        audio = tts_model.synthesize(txt)
        recog = asr_model.transcribe(audio)
        errors.append(wer(truth=txt, hypothesis=recog))
    return sum(errors) / len(errors)
```

### 第3 步: صدای克隆 SECS( مرحله 3: SECS برای کلون صدا)

```python
from speechbrain.inference.speaker import EncoderClassifier
sv = EncoderClassifier.from_hparams("speechbrain/spkrec-ecapa-voxceleb")

emb_ref = sv.encode_batch(load_wav("reference.wav"))
emb_clone = sv.encode_batch(load_wav("cloned.wav"))
secs = torch.nn.functional.cosine_similarity(emb_ref, emb_clone, dim=-1).item()
```

### 第 4 步:音乐生成 FAD( مرحله 4: FAD برای نسل موسیقی)

```python
from frechet_audio_distance import FrechetAudioDistance
fad = FrechetAudioDistance()
score = fad.get_fad_score("generated_folder/", "reference_folder/")
```

### 第5 步:说话人验证 EER,与第6 课相同代码( مرحله 5: EER برای تایید سخنرانان (همین کد با درس 6))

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

## 实际应用(استفاده کنید)

هر یک از این برنامه ها، ابزار ارزیابی ثابت، هر مدل جدید و عملیاتی را در اختیار دارد.

1. **评分前归一化。**转小写、去标点、展开数字, گزارش归化规则──
2. **报告分布而非均值。**延迟报告 P50/P95/P99,分类报告逐类召回率,MMAU 按类报告──
3. **运行一个标准公共基准。**حتی تولید داده های متفاوت، گزارش باز ASR / TTS Arena / MMAU  نتایج، همچنین می تواند اجازه دهد که منتقدان بر اساس شرایط مشابه مقایسه.

## 常见陷(مصیبات)

- **UTMOS 外推。**در VCTK 风格干净语音上训练,对噪音、克隆、情绪音频评分不佳──
- **MOS 听评偏差。**20 名 آمازون مکانیکی ترک 工人不等于 20 名目标用户──影响重大时付费组织领域听评组──
- **FAD 依赖参考集。**الگوهای مختلف باید با الگوهای مشابه در مقایسه باشند.
- **汇总 WER。**٪ 5 ممکن است پوشش دهد ٪ 30 WER از WER، بر اساس گزارش
- **公共基准饱和。**مدل های متعدد در مقیاس استاندارد نزدیک به حد بالا، نیاز به منعکس کردن جریان واقعی در داخل باقی مانده است.

## 交付成果(باده اش)

保存为 `outputs/skill-audio-evaluator.md`◊ برای هر مدل صوتی انتشار شاخص انتخاب٬基准与报告 شکل

## تمرینات

1. **简单。**运行 `code/main.py`, در آموزش واردات برآورد WER、CER、EER、SECS、 نزدیک به FAD و نزدیک به MMAU
2. **中等。**构建 TTS 往返 WER 评估工具,将 Kokoro 或 F5-TTS 输出送进 Whisper,对 50 条提示词计算 WER,标记 &gt; 10% 的提示词――
3. **困难。**در MMAU-Pro 语音与多音频子集 (※50 项) بر اساس ارزیابی 第10 课选LALM، گزارش درجه به درجه دقت، با داده های عمومی مقایسه

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [jiwer 项目](https://github.com/jitsi/jiwer):带归一化工具的 WER/CER库
- [UTMOS 论文，Saeki 等（2022）](https://arxiv.org/abs/2204.02152):学得的MOS 预测器。
- [弗雷歇音频距离论文，Kilgour 等（2019）](https://arxiv.org/abs/1812.08466):音乐生成标准――
- [Open ASR 排行榜](https://huggingface.co/spaces/hf-audio/open_asr_leaderboard):2026 سال 动态排名
- [TTS Arena 排行榜](https://huggingface.co/spaces/TTS-AGI/TTS-Arena): رای گیری مصنوعی TTS 排名。
- [MMAU-Pro 基准](https://sonalkum.github.io/mmau-pro/)::大型音频语言模型推理排行榜
- [HEAR 基准](https://hearbenchmark.com/):音频自监督学习基准。
