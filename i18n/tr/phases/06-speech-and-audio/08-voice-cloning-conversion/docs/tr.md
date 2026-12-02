# 声克隆与声音转换(Sessi Klonlama ve Ses Değişimi)

> 声克隆用别人的声音阅读你的文本;声音转换保留你所说的内容,而将声音变化为别人的声音.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 06（说话人识别），阶段 6 · 07（文本转语音）
**Time:** ~75 分钟

## 问题(Problem)

2026 yılında, tüketim seviyesindeki GPU ve 5 saniye sesli sesli sesler kullanılarak herkesin sesini yüksek kaliteli olarak kullanmak için yeterli olacaktır. ElevenLabs、F5-TTS、OpenVoice v2 ve VoiceBox, kullanıcıya sıfır veya az sayıda sesli sesli sesli sesli sesli sesler sağlayacak. Bu teknoloji kullanıcılara yarar sağlayacaktır.

两项密切相关任务:

- **声音克隆（Voice Cloning，文本转语音侧）：**文本 + 5 秒参考音 → The sound says出的音频──
- **声音转换（Voice Conversion，语音侧）：**源音频(A 说 X) + B 的参考声音 → B 说 X 的音频。

Her ikisi de içerik, konuşma ve insanlık şeklinde parçalanacak ve bir kaynağın içerikini diğer kaynağın konuşmacı olarak yeniden bir araya getirecek.

2026 yılın teslimatında önemli bir kısıtlama:**欧盟（《人工智能法案》，2026 年 8 月开始执行）和加利福尼亚州（AB 2905，2025 年生效）在法律上要求水印与授权门控**❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖                                                                                          

## 概念(Konsep)

![声音克隆与转换：分解、替换说话人、重新组合](../assets/voice-cloning.svg)

**零样本克隆（Zero-Shot Cloning）。**5 saniyelik bir bölümünü binlerce konuşmacıyı eğitmiş bir modelle yerleştirmek için, konuşmacıyı kodlayıcıyı konuşmacıya yerleştirmek için, metin dönüştürmek için, metin dönüştürmek için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin için, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, metin, met

采用者包括 F5-TTS(2024) 、YourTTS(2022) 、XTTS v2(2024) 、OpenVoice v2(2024) 👇

**少样本微调（Few-Shot Fine-Tuning）。**录制目标声音 530 分钟, temel model için bir小时低秩适配 (Low-Rank Adaptation, LoRA) 微调, 质量 from 尚可跃升至难以区分 () ──Coqui 和 ElevenLabs bu modeli destekler, toplum da bu modeli kullanır F5-TTS。

**声音转换（Voice Conversion，VC）。**İki sınıf:

- **识别–合成（Recognition-Synthesis）。**Bu nedenle, bu programın temelinde, bu programın temelinde, programın temelinde, programın temelinde, programın temelinde ve programın temelinde, programın temelinde, programın temelinde, programın temelinde, programın temelinde, programın temelinde ve programın temelinde, programın temelinde, programın temelinde, programın temelinde, programın temelinde, programın temelinde ve programın temelinde, programın temelinde, programın temelinde, programın temelinde, programın temelinde, programın temelinde, programın temelinde, programın temelinde, programın temelinde, programın temelinde ve programın temelinde, programın temelinde, programın temelinde, programın temelinde, programın temelinde, programın temelinde, programın temelinde, programın temelinde ve programın temelinde, programın temelinde, programın temelinde, programın temelinde, programın temelinde, programın temelinde, programın temelinde ve programın temelinde, programın temelinde, programın temel olarak, programın temelinde, programın temel olarak, programın temel olarak, programın temel olarak, programın temel olarak, programın temel olarak, programın temel olarak, programın temel olarak, programın temel olarak, programın temel olarak, programın temel olarak, program ve programın temel olarak, programın temel olarak, programın temel olarak, programın temel olarak, programlar olarak, programlar olarak, programlar ve programlar tarafından geliştirilen programlara yönelik olarak, programlar olarak, programlar olarak, programlar tarafından geliştirilmiştir.
- **解耦（Disentanglement）。**訓練自编码器, 瓶の潜在空間中分离内容、言論者律,推理時替换言論者嵌入──質量低但更快,AutoVC(2019) 和VITS-VC 变体采用它──

**基于神经编解码器的克隆（Neural Codec-Based Cloning，2024 年以后）。**VALL-E、VALL-E 2、NaturalSpeech 3、VoiceBox, ses seslerini SoundStream / EnCodec'in ayrıntılı kelime bileşeni olarak görecek. Bu kelime üzerinde büyük bir özgüven veya akışlı uyum modeli eğitmek için ElevenLabs ile eşit olacaktır.

### 伦理不是附加功能(Etik parça, bir şapka değil)

**水印（Watermarking）。**Perth) ve SilentCipher (Silenç Çip) (Yeni Dünya) 2024 yılında 1632 位 标识嵌入音频,人耳无法察觉──它可经受重编码、流式传输和常见编辑,是可用于生产的开源方案──

**授权门控（Consent Gates）。**Her bir klon çıkışı, onaylanabilir onay kayıtları ile bağlantılı olmalıdır. Örneğin,  本人 Rohit 于 2026-04-22 授权此声音用于 X 用途──存入可检测改的日志──

**检测（Detection）。**AASIST、RawNet2、Wav2Vec2-AASIST 都提供检测器──ASVspoof 2025 挑战赛公布:面对ElevenLabs、VALL-E 2 和 Bark 输出,最先进检测器等误差率 0.82.3%──

### 2026 yıl datos(Nümeri (2026))

| 模型 | 零样本？ | SECS（目标相似度） | WER（可懂度） | 参数量 |
|-------|-----------|--------------------|--------------|--------|
| F5-TTS | 是 | 0.72 | 2.1% | 3.35 亿 |
| XTTS v2 | 是 | 0.65 | 3.5% | 4.7 亿 |
| OpenVoice v2 | 是 | 0.70 | 2.8% | 2.2 亿 |
| VALL-E 2 | 是 | 0.77 | 2.4% | 3.7 亿 |
| VoiceBox | 是 | 0.78 | 2.1% | 3.3 亿 |

Konuşmacı Ekleyici Eşine benzerliği, SECS)>0.70 时, çoğu dinleyici genellikle hedef ayrımcılığı ile çıkış yapamaz.

```figure
sp-voice-factorize
```

## 动手实现(Build It)

### 第 1 步:以识别合成方式分解,main.py 中的纯代码演示(Adım 1: tanıma-sentezi ile parçalanın (main.py'de sadece kodla gösterilen)

```python
def clone_pipeline(ref_audio, text, target_embedder, tts_model):
    speaker_emb = target_embedder.encode(ref_audio)
    mel = tts_model(text, speaker=speaker_emb)
    return vocoder(mel)
```

概念简单,主要实现体量在 `tts_model`Söyleyin, bu bir şey.

### 第 2 步: F5-TTS ile 零样本克隆(Adım 2: F5-TTS ile sıfır atış klonu)

```python
from f5_tts.api import F5TTS
tts = F5TTS()
wav = tts.infer(
    ref_file="rohit_5s.wav",
    ref_text="The quick brown fox jumps over the lazy dog.",
    gen_text="Please add milk and bread to my list.",
)
```

引用转录必须与音频完全一致,不匹配将破坏对齐──

### 第 3 步:用 KNN-VC 转换声音(Adım 3: KNN-VC ile ses dönüşümü)

```python
import torch
from knnvc import KNNVC  # 2023 model, https://github.com/bshall/knn-vc
vc = KNNVC.load("wavlm-base-plus")
out_wav = vc.convert(source="my_voice.wav", target_pool=["alice_1.wav", "alice_2.wav"])
```

KNN-VC ile WavLM 提取源音频与目标池的逐嵌入,再用目标池中近邻替换每个源──这是非参数方法,一分钟目标语音即可使用──

### 第 4 步:嵌入水印(Adım 4: Su işaretini yerleştir)

```python
from silentcipher import SilentCipher
sc = SilentCipher(model="2024-06-01")
payload = b"consent_id:abc123;ts:1745353200"
watermarked = sc.embed(wav, sr=24000, message=payload)
detected = sc.detect(watermarked, sr=24000)   # returns payload bytes
```

载荷约 32位,经 MP3 重编码并加入轻微噪声后仍可检测──

### 第 5 步:授权门控(Adım 5: İznin kapısı)

```python
def cloned_inference(text, ref_audio, consent_record):
    assert verify_signature(consent_record), "Signed consent required"
    assert consent_record["speaker_id"] == hash_speaker(ref_audio)
    wav = tts.infer(ref_file=ref_audio, gen_text=text)
    wav = watermark(wav, payload=consent_record["id"])
    return wav
```

## 实际应用(Use It)

2026 yılının teknolojisi:

| 情况 | 选择 |
|-----------|------|
| 5 秒零样本克隆、开源 | F5-TTS 或 OpenVoice v2 |
| 商业生产克隆 | ElevenLabs Instant Voice Clone v2.5 |
| 声音转换（改写声音） | KNN-VC 或 Diff-HierVC |
| 多说话人微调 | StyleTTS 2 加说话人适配器 |
| 跨语言克隆 | XTTS v2 或 VALL-E X |
| 深度伪造检测 | Wav2Vec2-AASIST |

## 常见陷(Şeytanlar)

- **参考转录不对齐。**F5-TTS ve diğer modeller, referans metni ile referans ses ses seslerini tamamıyla uyumlu hale getirmeyi gerektirir.
- **参考音频有混响。**Bu da bir şey.
- **情绪不匹配。**Bu yüzden, bu durumun bir sonucu olarak, tüm bu kaynakların çıkışını, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir sonucu olarak, bir şekilde, bir sonucu olarak, bir şekilde, bir şekilde, bir sonucu olarak, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde, bir şekilde,
- **语言泄漏。**克隆英语说话人后要求说法语,常仍带有原口音;跨语言模型的使用XTTS、VALL-E X) ⋅
- **没有水印。**2026 yılının Ağustos ayından itibaren AB'de yasal olarak teslimat mümkün değil.

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-voice-cloner.md`❖ tasarım, yetkili kontrol, su imleri ve kalite hedeflerinin oluşturulması veya su akımını dönüştürülmesi içerir.

## 练习(Eğitimler)

1. **简单。**运行  İşlem`code/main.py`◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊  ◊ ◊ ◊ ◊ ◊   ◊ ◊ ◊                    ◊                                                                                                      
2. **中等。**Use OpenVoice v2 克隆自己的声音,测量参考与克隆之间的SECS,并通过 Whisper 测量字符错误率(Character Error Rate,CER) ⋅
3. **困难。**SilentCipher Su baskı için 20 adet adet çıkış, 128 kbps MP3 yazısı yaptırmak, kontrol yükü, raporlama oranı,

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 零样本克隆（Zero-Shot Clone） | 5 秒足够 | 预训练模型加说话人嵌入，不需训练。 |
| 音素后验概率图（Phonetic Posteriorgram，PPG） | 音素后验图 | 逐帧 ASR 后验概率，用作语言无关内容表示。 |
| KNN-VC | 最近邻转换 | 用最近的目标池帧替换每个源帧。 |
| 神经编解码 TTS（Neural Codec TTS） | VALL-E 风格 | 对 EnCodec/SoundStream 词元建模的自回归模型。 |
| 水印（Watermark） | 不可听签名 | 嵌入音频、经重编码仍保留的比特。 |
| 说话人嵌入余弦相似度（SECS） | 克隆保真度 | 目标与克隆说话人嵌入的余弦相似度。 |
| AASIST | 深度伪造检测器 | 检测合成语音的防伪模型。 |

## 延伸阅读(Daha Fazla Okumak)

- [Chen 等（2024）：F5-TTS 论文](https://arxiv.org/abs/2410.06885): Açık kaynak en ileri gelen sıçrıntılı klon
- [Baevski 等 / Microsoft（2023）：VALL-E 论文](https://arxiv.org/abs/2301.02111)和 [VALL-E 2 论文（2024）](https://arxiv.org/abs/2406.05370)TTS:
- [Qian 等（2019）：AutoVC 论文](https://arxiv.org/abs/1905.05879):Basezledir                                                                                                                                                                                                                                                            
- [Baas、Waubert de Puiseau、Kamper（2023）：KNN-VC 论文](https://arxiv.org/abs/2305.18975): Based检索的声音转换──
- [SilentCipher（2024）：音频水印](https://github.com/sony/silentcipher): kullanılabilir üretilen 32 位音频水印
- [ASVspoof 2025 结果](https://www.asvspoof.org/): Testör ve Sinteşörler'in Karşılıklı Yarışması,2026 yıl yenilemesi
