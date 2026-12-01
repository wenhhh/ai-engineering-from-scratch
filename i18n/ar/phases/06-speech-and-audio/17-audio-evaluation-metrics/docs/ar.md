# 音频评估:WER、MOS、UTMOS、MMAU、FAD 与开放排行榜(تقييم الصوت  WER، MOS، UTMOS، MMAU، FAD، واللدرات المفتوحة)

> 无法衡量,就无法交付. ⇒本课列出 2026年各音频任务的指标:自动语音识别(WER、CER、RTFx) 文本转语音(MOS、UTMOS、SECS、ASR 往返词错误率) ⇒音频语言(MMAU、LongAudioBench) 、音乐(FAD、CLAP) 、说话人(EER),以及可用于比较排行列──

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 04、06、07、09、10；阶段 2 · 09（模型评估）
**Time:** ~60 分钟

## مشكلة (المشكلة)

كل مهمة صوتية لها العديد من المؤشرات، لقياس مختلف الدرجات.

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

## مفهوم (المفهوم)

![音频评估矩阵：指标、任务与 2026 年排行榜](../assets/eval-landscape.svg)

### خودى语音识别指标(مقاييس ASR)

**词错误率（Word Error Rate，WER）。** `(S + D + I) / N`◊评分前转小写、去标点、归结数字──使用 `jiwer`أو OpenAI `whisper_normalizer`◊&lt;5% يظهرون أن الدرجة الأولى من الكلام تصل إلى مستوى الإنسان

**字符错误率（Character Error Rate，CER）。**相同公式,按字符计算──用于普通话、语等分词边界不明的声调语言──

**实时因子倒数（Inverse Real-Time Factor，RTFx）。**كل ثانية في الوقت الحقيقي معالجة الصوت الثانية، كلما ارتفعت كانت جيدة.

**首词元延迟（First-Token Latency）。**من النقل الصوتي إلى التحولات الفعلية للمصطلحات، فان التدفقات مهمة للغاية.

### 文本转语音指标(متريكات TTS)

**平均意见分（Mean Opinion Score，MOS）。**人工 15 分评分,黄金标准但慢──每样本至少20名听者,每模型至少100样本──

**UTMOS（2022–2026）。**علمي MOS  توقعات، في المقاييس المحددة على أساسية مع MOS الاصطناعي  ارتباط حوالي 0.9♦ F5-TTS 3.95, True录音 4.08♦

**说话人编码器余弦相似度（Speaker Encoder Cosine Similarity，SECS）。**يستخدم الصوت كلون، حساب مرجع مع كلون إصدار ECAPA 嵌入余弦──&gt; 0.75 表示可辨识的克隆──

**ASR 往返词错误率（WER-on-ASR-Round-Trip）。**استخدام فسّر 识别 TTS 输出,对照输入文本计算 WER,捕获可理解度退化──2026 年最先进水平为英语测试集上的 WER &lt; 2%(普通话测试集改为报告 CER) ⋅

**首音频时间（Time-to-First-Audio，TTFA）。**实际墙钟延迟,كوكورو-82M 约100 ms,F5-TTS 约1秒──

### 声音克隆专用指标(محدد لتخصيص الصوت)

استخدام **SECS、MOS、CER**三件套──SECS 高而MOS 低 يعني صوت على غير الطبيعي؛反之则声音自然但说话人不对──

### 说话人验证 ((تحقق المتحدث)

**等错误率（Equal Error Rate，EER）。** خطأ قبول معدل يساوي خطأ رفض معدل التي تكون في حالة خطأ التي تكون في حالة خطأ التي تكون في حالة خطأ التي تكون في حالة خطأ التي تكون في حالة خطأ التي تكون في حالة خطأ التي تكون في حالة خطأ التي تكون في حالة خطأ التي تكون في حالة خطأ التي تكون في حالة خطأ التي تكون في حالة خطأ التي تكون في حالة خطأ التي تكون في حالة خطأ التي تكون في حالة خطأ التي تكون في حالة خطأ التي تكون في حالة خطأ التي تكون في حالة خطأ التي تكون في حالة خطأ التي تكون في حالة خطأ التي تكون في حالة خطأ التي تكون في حالة خطأ التي تكون في 0.87% 

**最小检测成本（Minimum Detection Cost，minDCF）。**تكلفة الميزانية المزودة للعمل المحدد (معدل FAR=0.01) ، مقارنة مع الإقليم الاقتصادي

### 说话人分离(إغلاق السن)

**说话人分离错误率（Diarization Error Rate，DER）。** `(FA + Miss + Confusion) / total_speaker_time` التفتيشات الصوتية  التنبؤات الصوتية  التحدثات  التداولات  التداولات  التداولات  التداولات  التداولات  التداولات  التداولات  التداولات  التداولات  التداولات  التداولات  التداولات  التداولات  التداولات  التداولات  التداولات  التداولات  التداولات  التداولات  التداولات  التداولات  التداولات  التداولات  التداولات  التداولات  التداولات  التداولات  التداولات  التداولات  التداولات  التداولات  التداولات  التداولات  التداولات  التداولات  التداولات 

**Jaccard 错误率（Jaccard Error Rate，JER）。**مؤشر بديل لـ DER، على قصير المقطع

### 音频分类(صنف الصوتي)

多标签使用所有类别的**平均精度均值（Mean Average Precision，mAP）**✿ BEATs-iter3 在 AudioSet 上为 0.548✿

استخدام بعضها البعض**top-1、top-5 准确率**✿ صوت-MAE فى أوامر الكلام v2 上 1 为 99.0%‬

غير متوازن استخدام المهام**宏平均 F1**和**逐类召回率** تقرير الفئة، والمعدل المحدد لتحقيق الفشل

### 音乐生成(جيل الموسيقى)

**弗雷歇音频距离（Fréchet Audio Distance，FAD）。**حقيقة مع إنتاج الصوت المتردد VGGish 嵌入分布距离,越低越好──MusicGen-small 在 MusicCaps 上为4.5,MusicLM 为4.0──

**CLAP 分数（CLAP Score）。**استخدام مقابل لغة音频预训练(CLAP)嵌入衡量文本音频对齐,&gt; 0.3 表示合理对齐──

**听评小组 MOS（Listening Panel MOS）。**仍是消费级音乐的最终判断. Suno v5 حصل على ELO 1293 في اختبار Suno الخاص على الاختيارات المفضلة.

### 音频语言基准(المعايير الصوتية للغة)

**大规模多音频理解（Massive Multi-Audio Understanding，MMAU）。**10،000 على الصوت

**MMAU-Pro。**1800 个难例,分语音、声音、音乐、多音频四类──四选一随机概率 25%──Gemini 2.5 Pro 总体约60%,所有模型多音频约22%.──

**LongAudioBench。**ربما钟音频搭配语义查询──Audio Flamingo Next 超越 جيمين 2.5 پرو──

**AudioCaps / Clotho。**音频描述基准, استخدام SPICE、CIDER、FENSE 指标──

### 流式语音到语音(الاهتمام بالخطاب إلى الخطاب)

**延迟 P50 / P95 / P99。**من المستخدم الكامل إلى أول مرة يمكن سماعها في الوقت الحقيقي.

 الخروج على **WER / MOS**.

**插话响应性（Barge-In Responsiveness）。**من المستخدم إلى المساعد في الصوت، الهدف هو 150 ميس.

### 2026 年排行榜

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

## 动手实现(بنيها)

### 第 1 步:带归一化的 WER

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

### 第2 步:TTS 往返 WER(خطوة 2: TTS رحلة ذهاب وإياب WER)

```python
def ttr_wer(tts_model, asr_model, texts):
    errors = []
    for txt in texts:
        audio = tts_model.synthesize(txt)
        recog = asr_model.transcribe(audio)
        errors.append(wer(truth=txt, hypothesis=recog))
    return sum(errors) / len(errors)
```

### 第 3 步: صوت كلون SECS(خطوة 3: SECS للتنسخ الصوتي)

```python
from speechbrain.inference.speaker import EncoderClassifier
sv = EncoderClassifier.from_hparams("speechbrain/spkrec-ecapa-voxceleb")

emb_ref = sv.encode_batch(load_wav("reference.wav"))
emb_clone = sv.encode_batch(load_wav("cloned.wav"))
secs = torch.nn.functional.cosine_similarity(emb_ref, emb_clone, dim=-1).item()
```

### 第 4 步:音乐生成 FAD(خطوة 4: FAD لجيل الموسيقى)

```python
from frechet_audio_distance import FrechetAudioDistance
fad = FrechetAudioDistance()
score = fad.get_fad_score("generated_folder/", "reference_folder/")
```

### 第5 步:说话人验证 EER,与第6 课同代码(خطوة 5: EER للتحقق من المتحدث (الرمز نفسه مع الدروس 6))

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

## 实际应用(استعمل ذلك)

كل نشر يضع أداة تقييم ثابتة، كل نموذج يجدد عملية التشغيل.

1. **评分前归一化。**转小写、去标点、展开数字,报告归化规则──
2. **报告分布而非均值。**延迟报告 P50/P95/P99,分类报告逐类召回率,MMAU 按类报告──
3. **运行一个标准公共基准。**حتى لو كانت بيانات الإنتاج مختلفة، تقرير Open ASR / TTS Arena / MMAU  نتائج، أيضا يمكن أن يجعل المراجعين على نفس الشروط مقارنة.

## عادةً ما تكون في حيل

- **UTMOS 外推。**في VCTK 风格干净语音上训练,对噪音、克隆、情绪音频评分不佳──
- **MOS 听评偏差。**20 名 أمازون ميكانيكل ترك 工人不等于 20 名目标用户──影响重大时付费组织领域听评组──
- **FAD 依赖参考集。**مختلفة النموذج يجب أن تتعامل مع نفس التوزيع المرجعي
- **汇总 WER。**%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%%
- **公共基准饱和。**النموذج المتقدم في عدد القيود القياسية يقترب من الحد الأقصى، يحتاج إلى أن يعكس التدفق الحقيقي داخل الناتج.

## 交付成果(شحن ذلك)

保存为 `outputs/skill-audio-evaluator.md`◊ إصدار مؤشر اختيار للتصوير على أي طرق صوتية

## 练习(تمارين)

1. **简单。**运行 `code/main.py`، في تدريس النقل على حساب WER、CER、EER、SECS、 تقارب FAD و تقارب MMAU‬
2. **中等。**构建 TTS 往返 WER 评估工具,将 Kokoro 或 F5-TTS 输出送进 ,对 50 条提示词计算 WER,标记 &gt; 10% 的提示词――
3. **困难。**في MMAU-Pro 语音与多音频子集 ((50 项) على تقييم 第10 课选LALM, تقرير على حدة, 类准确率,与公布数据比较──

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [jiwer 项目](https://github.com/jitsi/jiwer):带归一化工具的WER/CER 库
- [UTMOS 论文，Saeki 等（2022）](https://arxiv.org/abs/2204.02152):علمت من MOS 预测器。
- [弗雷歇音频距离论文，Kilgour 等（2019）](https://arxiv.org/abs/1812.08466)الموسيقى تولد المعايير
- [Open ASR 排行榜](https://huggingface.co/spaces/hf-audio/open_asr_leaderboard):2026 年动态排名──
- [TTS Arena 排行榜](https://huggingface.co/spaces/TTS-AGI/TTS-Arena): التصويت الإصطناعي TTS 排名。
- [MMAU-Pro 基准](https://sonalkum.github.io/mmau-pro/):大型音频语言模型推理排行榜
- [HEAR 基准](https://hearbenchmark.com/):音频自监督学习基准。
