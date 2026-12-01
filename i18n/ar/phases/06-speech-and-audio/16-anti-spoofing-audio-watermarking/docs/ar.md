# 语音防伪与音频水印:ASVspoof 5、AudioSeal、WaveVerify(صوت مكافحة السخرية والتصوير بالماء  ASVspoof 5, AudioSeal, WaveVerify)

> السرعة التسليم للصوت الكلون تجاوزت الحماية. في عام 2026، تحتاج النظام الصوتي إلى شيئين: تمييز بين الصوت الحقيقي والزائف الصوتية المزيفة.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 06（说话人识别），阶段 6 · 08（声音克隆）
**Time:** ~75 分钟

## مشكلة (المشكلة)

ثلاثة أشكال:

1. **防伪 / 深度伪造检测（Anti-Spoofing / Deepfake Detection）。**给定音频,判断是合成还是真实──ASVspoof 基准(2019 → 2021 → 5)
2. **音频水印（Audio Watermarking）。**في إنتاج الصوتات تم إدخال إشارات غير مرئية، بعد أن تم إدخالها.
3. **可信来源证明（Authenticated Provenance）。**على الصوت الملفات والبيانات والمعيارات، مثل C2PA / 内容真实性倡议 (مبادرة مصداقية المحتوى) 👇

检测应对不配合的攻击者,水印处理合规:AI 生成音频应被识别为AI 生成──2026年两者都需要──

## مفهوم (المفهوم)

![防伪、水印与来源证明：三层防护](../assets/spoofing-watermark.svg)

### (ASVspoof 5:20242025 年基准(ASVspoof 5  مقياس 2024-2025)

أكبر تغييرات مقارنةً بالنسخة السابقة:

- **众包数据**, لم تعد غرف التصوير , أكثر قرباً للظروف الحقيقية
- **约 2000 名说话人**, قبل حوالي 100 نجمة
- **32 种攻击算法。**文本转语音、 صوت تحول و ضد التضايق
- **两条赛道。**معالجة للمكافحة (م) التحقق المستقل، وكذلك مواجهة نظام التعرف الحيوي ضد التزوير

أسفوف 5 أحدث التقدم والإطالة ارتفاعاً في نسبة خطأ حوالي 7.23%؛ أسفوف القديم 2019 لا 0.42%♦ في عمليات التنفيذ الحقيقية، معدل خطأ في المواصفات الطبيعية 510%♦

### AASIST 与 RawNet2:检测模型家族(AASIST و RawNet2  أفراد نموذج الكشف)

**AASIST**(2021، مستمرة تحديثها حتى 2026) ، والتركيز على الوصف المتكرر هو المخطط الرائد لمهمة الولايات المتحدة الأمريكية المتمثلة في 5 معالجة الاعتراضات.

**RawNet2。**الموجات المزودة في التسجيلات المباشرة للشبكة العصبية

**NeXt-TDNN 加自监督学习（SSL）特征。**2025 变体:ECAPA 风格、WavLM خصائص وتركيز فقدان، في ASVspoof 2019 LA ارتفاع 0.42% 等 خطأ معدلات.

### أوديوسيل: 2024 年默认水印

الميتا **AudioSeal**(2024 年 1 月,v0.2 于 2024 年 12 月发布) ⋅ 关键设计:

- **局部定位。**في 16 كيلوهرتز 采样分辨率 ((1/16000 ثانية) 下次次检测水印──
- **生成器与检测器联合训练。**تعلمات الجهاز التأثيرات المضطربة
- **稳健。**经 MP3 / AAC 压缩、均衡、±10% 变速、混入 +10 dB 信噪比噪声 后仍可保留──
- **快速。**检测器运行速度为实时485倍,比WavMark 快1000倍
- **容量。**كل كلمة يمكن أن تكون مدخولة في 16 محركات تحميل، وتصميم نموذج تعريف

### (وافمارك)

AudioSeal 之前的开放基线,可逆神经网络,32 位/秒──

- معركة العنف البحث بطيئة
- يمكن إزالة ضجيج عال أو MP3
- غير مناسبة للتعامل مع الوقت الحقيقي

### ويفيفريفي,2025 年 7 月( ويفريفي (يوليو 2025))

针对 AudioSeal's weaknesses,特别是时间变换(反转、变速)  استخدام بناء على خصائص درجة 线性调制(Feature-Wise Linear Modulation,FiLM) من المولدات والمتبادلة متخصصة(Mixure-of-Experts,MoE) اختبارات‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

### 攻击者利用的缺口(الخصوم الفجوة يستغلون)

أوديومارك بينش يلاحظ: 音高偏移下, جميع المياه تم تحويلها إلى معدل أقل من 0.6, مما يظهر أن المياه تم تحويلها بالكامل تقريبا.**音高偏移是通用攻击。**2026 سنة لا يوجد مياه يمكن أن يقاوم تماماً ارتفاع الصوت، لذلك تحتاج أيضاً إلى AASIST 检测.

### C2PA ومبادرة واقعية المحتوى ((C2PA / مبادرة مصداقية المحتوى)

انها ليست تقنية تعلم الآلة، بل هي في شكلٍ بسيطٍ. الصور الملفية تحمل عن أدوات إنشاء، والموّل، والمدّة.

```figure
v4-audio-watermark
```

## 动手实现(بنيها)

### 第 1 步:简单频谱特征检测器,教学示例(خطوة 1: كاشف ميزة الطيف البسيطة (لعبة))

```python
def spectral_rolloff(spec, percentile=0.85):
    cum = 0
    total = sum(spec)
    if total == 0:
        return 0
    threshold = total * percentile
    for k, v in enumerate(spec):
        cum += v
        if cum >= threshold:
            return k
    return len(spec) - 1

def is_suspicious(audio):
    spec = magnitude_spectrum(audio)
    rolloff = spectral_rolloff(spec)
    return rolloff / len(spec) > 0.92
```

合成语音常具有异常平坦的高频能量──生产检测使用AASIST,而不是此段代码,但直觉成立──

### 第 2 步:آوديوسيل 嵌入与检测(خطوة 2: أوديوسيل إدمج + اكتشاف)

```python
from audioseal import AudioSeal
import torch

generator = AudioSeal.load_generator("audioseal_wm_16bits")
detector = AudioSeal.load_detector("audioseal_detector_16bits")

audio = load_wav("generated.wav", sr=16000)[None, None, :]
payload = torch.tensor([[1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0]])
watermark = generator.get_watermark(audio, sample_rate=16000, message=payload)
watermarked = audio + watermark

result, decoded_payload = detector.detect_watermark(watermarked, sample_rate=16000)
# result: float in [0, 1] — probability of watermark presence
# decoded_payload: 16 bits; match against embedded payload
```

### 第3 步:等错误率评估(الخطوة 3: التقييم  EER)

```python
def eer(real_scores, fake_scores):
    thresholds = sorted(set(real_scores + fake_scores))
    best = (1.0, 0.0)
    for t in thresholds:
        far = sum(1 for s in fake_scores if s >= t) / len(fake_scores)
        frr = sum(1 for s in real_scores if s < t) / len(real_scores)
        if abs(far - frr) < best[0]:
            best = (abs(far - frr), (far + frr) / 2)
    return best[1]
```

### 第4 步:生产集成: الخطوة الرابعة: تكامل الإنتاج

```python
def safe_tts(text, voice, clone_reference=None):
    if clone_reference is not None:
        verify_consent(user_id, clone_reference)
    audio = tts_model.synthesize(text, voice)
    audio_with_wm = audioseal_embed(audio, payload=build_payload(user_id, model_id))
    manifest = c2pa_sign(audio_with_wm, user_id, timestamp=now())
    return audio_with_wm, manifest
```

كل مرة يتم إنتاجها مع: 1) 水印, 2) 签名清单, 3) 符合保留策略的审计日志。

## 实际应用(استعمل ذلك)

| 用例 | 防护 |
|----------|---------|
| 交付 TTS / 声音克隆 | 每份输出嵌入 AudioSeal，不可省略 |
| 声纹解锁 | AASIST 与 ECAPA 集成，加活体挑战 |
| 呼叫中心欺诈检测 | 对 20% 来电样本运行 AASIST |
| 播客真实性 | 上传时 C2PA 签名；AI 生成时加 AudioSeal |
| 研究 / 训练检测器 | ASVspoof 5 训练、开发、评估集 |

## عادةً ما تكون في حيل

- **加水印却从不运行检测器。**لا معنى لها. سوف يضع جهاز الاختبار في عملية استمرارية.
- **检测未经校准。**في الولايات المتحدة، أعلى تدريبات AASIST سوف تكون أكثر ملاءمة، حقّة التّأكّد من المعدلات تنخفض، ينبغي أن تكون في مجالها.
- **音高偏移缺口。**强烈变调移除多数水印,需要检测回退.
- **剥离元数据后重新托管。**يسهل التدوين على نحو سهل من خلال C2PA، و دائماً في نفس الوقت يشارك في كشفيات و إدراك الطبقة.
- **把活体挑战当检测。**要求用户说随机短语可防重放,不能防实时克隆──

## 交付成果(شحن ذلك)

保存为 `outputs/skill-spoof-defender.md`◊ للصوت توليد الوزارة اختيار الاختبار نموذج、水印、来源清单和运营操作手册。

## 练习(تمارين)

1. **简单。**运行 `code/main.py`, استخدام اختبار التعليم على الصوت المكون و اختبار المياه التعليمية
2. **中等。**إعداد`audioseal`, في TTS 输出嵌入 16 位载荷并重新解码──用噪音破坏音频,测量比特恢复准确率──
3. **困难。**في ASVspoof 2019 LA 上微调 RawNet2 أو AASIST, قياسات وسرعة الأخطاء.

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| ASVspoof | 那个基准 | 两年一届挑战赛，2024 年为 ASVspoof 5。 |
| 对抗措施（Countermeasure，CM） | 检测器 | 区分真实语音与合成 / 转换语音的分类器。 |
| 抗伪造自动说话人验证（SASV） | 说话人验证加 CM | 集成生物识别与伪造检测。 |
| AudioSeal | Meta 水印 | 可局部定位、16 位载荷，比 WavMark 快 485 倍。 |
| 比特恢复准确率（Bit Recovery Accuracy） | 水印存活率 | 攻击后恢复的载荷比特比例。 |
| 内容来源与真实性联盟标准（C2PA） | 来源清单 | 关于创建与作者身份的密码学元数据。 |
| AASIST | 检测器家族 | 基于图注意力的最先进防伪方案。 |

## 延伸阅读(تعالي القراءة)

- [Todisco 等（2024）：ASVspoof 5 论文](https://dl.acm.org/doi/10.1016/j.csl.2025.101825):当前基准──
- [Defossez 等（2024）：AudioSeal 论文](https://arxiv.org/abs/2401.17264)::默认水印方案
- [Chen 等（2025）：WaveVerify 论文](https://arxiv.org/abs/2507.21150)تـجـاهـل هـجوم الزمن
- [Jung 等（2022）：AASIST 论文](https://arxiv.org/abs/2110.01200):最先进检测骨干──
- [AudioMarkBench 基准（2024）](https://proceedings.neurips.cc/paper_files/paper/2024/file/5d9b7775296a641a1913ab6b4425d5e8-Paper-Datasets_and_Benchmarks_Track.pdf): استقرارية التقييم
- [C2PA 规范](https://spec.c2pa.org/specifications/specifications/2.4/index.html): مصدر:
