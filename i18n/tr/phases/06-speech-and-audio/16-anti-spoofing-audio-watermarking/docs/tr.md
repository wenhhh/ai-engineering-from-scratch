# 语音防伪与音频水印:ASVspoof 5、AudioSeal、WaveVerify(Voice Anti-Spoofing & Audio Watermarking  ASVspoof 5, AudioSeal, WaveVerify)

> 声克隆'un teslimat hızı koruyucuyu aşmıştır. 2026 yılında üretim ses sistemi iki şeye ihtiyaç duyar: gerçek ve sahte konuşma denetleyicisini ayırmak için AASIST、RawNet2), ve sıkıştırma ve düzenleme hala kalmış su baskılarını oluşturmak için 音克隆'un 音克隆'u üretmek için 音克隆'u üretmek için 音克隆'un 音克隆'u üretmek için 音克隆'un 音克隆'u üretmek için 音克隆'un 音克隆'u üretmek için 音克隆'un 音克隆'u üretmek için 音克隆'un 音克隆'u üretmek için 音克隆'un 音克隆'u üretmek için 音克隆'un 音克隆'u üretmek için 音克隆'un 音克隆'u üretmek için 音克隆'u üretmek için 音克隆'u üretmek için 音克隆'u üretmek için 音克隆'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'ün'

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 06（说话人识别），阶段 6 · 08（声音克隆）
**Time:** ~75 分钟

## 问题(Problem)

Üç çeşit koruma:

1. **防伪 / 深度伪造检测（Anti-Spoofing / Deepfake Detection）。**给定音频,判断是合成还是真实──ASVspoof 基准(2019 → 2021 → 5) 是黄金标准──
2. **音频水印（Audio Watermarking）。**Bu nedenle, bu seçenekler, bir dizi farklı yönlü bir iletişim yoluyla kullanılabilir.
3. **可信来源证明（Authenticated Provenance）。**C2PA / 内容真实性倡议 (Kontent Doğruluk Girişimi) gibi sesli dosyalara ve veriye kimlik imzası yaptırmak.

检测应对不配合的攻击者,水印处理合规:AI 生成音频应被识别为AI 生成──2026年两者都需要──

## 概念(Konsep)

![防伪、水印与来源证明：三层防护](../assets/spoofing-watermark.svg)

### ABD'nin 5'ü, 2024-2025 referans değerini)

Önceki sürümle karşılaştırıldığında en büyük değişiklik:

- **众包数据**, artık kayıt odasından daha yakın gerçek şartlara daha yakın.
- **约 2000 名说话人**, bundan önce yaklaşık 100 kişi.
- **32 种攻击算法。**文文转语音、声音转换和对抗扰动──
- **两条赛道。**Karşılama önlemleri,CM) bağımsız inceleme, ve bioloji tanımlama sistemlerinin karşıtı sahtelik

ABD'nin 5 en gelişmiş ve benzer hata oranı yaklaşık 7.23%; eski ABD'nin 2019 yılındaki ABD'nin 0.42%'i var.

### AASIST 与 RawNet2:检测模型家族(AASIST ve RawNet2  tespit model aileleri)

**AASIST**(2021, devamlı olarak 2026'ya kadar güncellenir) ◊ frekans özelliklerine odaklanmak, mevcut ABD'nin 5 Anti Measure görevinin en gelişmiş programıdır.

**RawNet2。**İlk kez, bu durumun daha da yaygın olduğu bir durumdur.

**NeXt-TDNN 加自监督学习（SSL）特征。**2025 变体:ECAPA 风格、WavLM Özellikleri ve odak kaybı, ABD'de 2019 LA'da %0.42% 等 hata oranı gerçekleştirildi.

### AudioSeal:2024年默认水印(AudioSeal  2024 su işaretinin varsayılan)

Meta **AudioSeal**(Key Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design: KEY Design

- **局部定位。**16 kHz 采样分辨率 ((1/16000 秒) 下一步检测水印──
- **生成器与检测器联合训练。**Çözüm cihazı öğrenme, işitilmez sinyaller içine yerleştirmek, testör öğrenme güçlendirme değişim sonrasında onu bulmak için.
- **稳健。**经 MP3 / AAC 压缩、均衡、±10% 变速、混入 +10 dB 信噪比噪音后仍可保留──
- **快速。**检测器运行速度为实时485倍, WavMark 快 1000倍.
- **容量。**Her cümle 16 bit yükleme, kodlama modeli tanımlama, üretim zamanı, kullanıcı tanımlama,

### WavMark ((WavMark)

AudioSeal 之前的开放基线,可逆神经网络,32 位/秒──问题包括:

- Şiddetli arama çok yavaş.
- Yüksek ses veya MP3 sıkıştırma kaldırılabilir.
- İşleme zamanına uygun değil.

### WaveVerify,2025 年 7 月(WaveVerify ( Temmuz 2025))

针对 AudioSeal'ın zayıf noktaları, özellikle de 时间变换(反转、变速)                                                                                                                                                                                                                                                                   

### 攻击者利用的缺口 (Hattacıların kullanımındaki çatlaklar)

AudioMarkBench 音高偏移下, tüm su imleri oranının geri kazanılması 0.6'dan düşük olduğunu belirtti.**音高偏移是通用攻击。**2026 yılında hiç su basımı tamamen direnmeyecektir. Bu nedenle su basımı dışında AASIST 检测──

### C2PA ve içerik gerçekliği teşebbüsü(C2PA / İçerik Doğruluk Girişimi)

Bu bir makine öğrenme tekniği değil, bir çabuk biçimlendirilmiş bir sistemdir. Bu sistem, bir bilgisayarın oluşturma araçları, bir yazarın oluşturma kodları, bir kullanıcıın oluşturma kodları, bir kullanıcıya veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri veri

```figure
v4-audio-watermark
```

## 动手实现(Build It)

### 第 1 步:简单频谱特征检测器,教学示例(Adım 1: basit bir spektral özellik detektörü (oyun))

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

### 第 2 步:AudioSeal 嵌入与检测(Adım 2: AudioSeal embed + detect)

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

### 第3 步:等错误率评估(Adım 3: değerlendirme  EER)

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

### 第 4 步:生产集成(Düşey 4: üretim entegrasyonu)

```python
def safe_tts(text, voice, clone_reference=None):
    if clone_reference is not None:
        verify_consent(user_id, clone_reference)
    audio = tts_model.synthesize(text, voice)
    audio_with_wm = audioseal_embed(audio, payload=build_payload(user_id, model_id))
    manifest = c2pa_sign(audio_with_wm, user_id, timestamp=now())
    return audio_with_wm, manifest
```

Her zamanki gibi, her zamanki gibi, her zamanki gibi, her zamanki gibi, her zamanki gibi, her zamanki gibi.

## 实际应用(Use It)

| 用例 | 防护 |
|----------|---------|
| 交付 TTS / 声音克隆 | 每份输出嵌入 AudioSeal，不可省略 |
| 声纹解锁 | AASIST 与 ECAPA 集成，加活体挑战 |
| 呼叫中心欺诈检测 | 对 20% 来电样本运行 AASIST |
| 播客真实性 | 上传时 C2PA 签名；AI 生成时加 AudioSeal |
| 研究 / 训练检测器 | ASVspoof 5 训练、开发、评估集 |

## 常见陷(Şeytanlar)

- **加水印却从不运行检测器。**无意义――将检测器放入持续集成(CI)。
- **检测未经校准。**ABD'de eğitim alanında AASIST'in eğitiminin daha fazla olması, gerçek doğruluk oranının düşmesi, kendi alanında doğruluk yapılması gerekir.
- **音高偏移缺口。**强烈变调移除多数水印,需要检测回退──
- **剥离元数据后重新托管。**C2PA'yı kolayca aşmak için, her zaman aynı zamanda şifreleme ve algılama seviyesine katılır.
- **把活体挑战当检测。**要求用户说随机短语可防重放,不能防实时克隆──

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-spoof-defender.md`◊ için语音生成部署选择检测模型、水印、来源清单和运营操作手册。

## 练习(Eğitimler)

1. **简单。**运行  İşlem`code/main.py`, Synthetic Audio üzerinde öğretim testerleri ve öğretim su imleri yerleştirmek, testerlemek
2. **中等。**- Yapımcılık`audioseal`, TTS 输出嵌入 16 位载荷并重新解码──用噪音破坏音频,测量比特恢复准确率──
3. **困难。**ABD'de 2019 LA'da RawNet2 veya AASIST, ölçüm ve diğer hata oranı, yeniden test edilmemiş F5-TTS 生成片段,观察分布外, OOD)检测如何退化,

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| ASVspoof | 那个基准 | 两年一届挑战赛，2024 年为 ASVspoof 5。 |
| 对抗措施（Countermeasure，CM） | 检测器 | 区分真实语音与合成 / 转换语音的分类器。 |
| 抗伪造自动说话人验证（SASV） | 说话人验证加 CM | 集成生物识别与伪造检测。 |
| AudioSeal | Meta 水印 | 可局部定位、16 位载荷，比 WavMark 快 485 倍。 |
| 比特恢复准确率（Bit Recovery Accuracy） | 水印存活率 | 攻击后恢复的载荷比特比例。 |
| 内容来源与真实性联盟标准（C2PA） | 来源清单 | 关于创建与作者身份的密码学元数据。 |
| AASIST | 检测器家族 | 基于图注意力的最先进防伪方案。 |

## 延伸阅读(Daha Fazla Okumak)

- [Todisco 等（2024）：ASVspoof 5 论文](https://dl.acm.org/doi/10.1016/j.csl.2025.101825)Şimdiki KİNİN
- [Defossez 等（2024）：AudioSeal 论文](https://arxiv.org/abs/2401.17264):默认水印方案──
- [Chen 等（2025）：WaveVerify 论文](https://arxiv.org/abs/2507.21150)Zaman saldırılarına karşı mücadele etmek için kullanılan test cihazları
- [Jung 等（2022）：AASIST 论文](https://arxiv.org/abs/2110.01200):最先进检测骨干──
- [AudioMarkBench 基准（2024）](https://proceedings.neurips.cc/paper_files/paper/2024/file/5d9b7775296a641a1913ab6b4425d5e8-Paper-Datasets_and_Benchmarks_Track.pdf)Dolayısıyla, bu durumun bir sonucu olarak ortaya çıkması gerekmez.
- [C2PA 规范](https://spec.c2pa.org/specifications/specifications/2.4/index.html)Çıkışlı bir şekilde.
