# 音乐生成:MusicGen、Stable Audio、Suno 与许可变局(Music Generation  MusicGen, Stable Audio, Suno, and the Licensing Earthquake)

> 2026 yıl müzik üretim alanı,Suno v5 和 Udio v4 主导商业市场,MusicGen、Stable Audio Open 和 ACE-Step 领先开源领域──技术问题大体解决,法律问题(Warner Music 5 milyar dolar和解、UMG 和解) 2025 2026 yılında sektörünü yeniden şekillendirdi──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（频谱图），阶段 4 · 10（扩散模型）
**Time:** ~75 分钟

## 问题(Problem)

Metin oluşturmak için 30 saniye 4 dakika müzik, içerir şarkı, insan sesi ve yapı.

1. **器乐生成（Instrumental Generation）。**带温暖键盘音色的低保真哈鼓点之类文本 → 音频──模型包括 MusicGen、Stable Audio、AudioLDM──
2. **歌曲生成（Song Generation，含人声与歌词）。**关于得克萨斯雨夜的乡村歌曲 → 完整歌曲──模型包括 Suno、Udio、YuE、ACE-Step──
3. **条件化 / 可控生成（Conditional / Controllable）。**延长已有段段、再生成桥段、切换流派、分离分轨或局部重绘──Udio'nun局部重绘加分轨分离是2026 yılının işaretlenme ihtiyacı olan bir işlev──

## 概念(Konsep)

![音乐生成：词元语言模型与扩散，以及 2026 年模型版图](../assets/music-generation.svg)

### 神经编解码词元上的语言模型(Nöral kodek tokenleri üzerinde LM token)

Meta **MusicGen**(2023, MIT) 及众多衍生模型,以文本或旋律嵌入为条件,自归预测 EnCodec 词元(32 kHz、4 个码本),再用 EnCodec 解码──参数 3 milyar ila 33 milyar,是强基线,但超过30秒便力不从心──

**ACE-Step**(Open Source,40 milyar parameter XL 于 2026年4月发布) Bu yöntem Suno'nun en yakın Open Source topluluğunun önerisi olan sözcük koşulları altında tam şarkı üretimine yayılacak.

### 梅特征或潜变量上扩散 (Düzenme veya gizli)

**Stable Audio（2023）**ile**Stable Audio Open（2024）**Sıfırlatılmış ses frekansı üzerinde potansiyel yayılma yapmayı başarmak, döngü parçaları, ses tasarımları ve ortam ses rengi, yapısal olarak mükemmel şarkı yapmayı başarmak değildir.

**AudioLDM / AudioLDM2**Metin: metin'i görüntü biçiminde potansiyel yayılımı uygulamak metin'i ses sesli, müzik, sesli ve sesli yayılımı

### 混合生产方案:Suno、Udio 与 Lyria(Hibride (önem)  Suno, Udio, Lyria)

权重不公开──可能采用自归编解码词元语言模型,加基于扩散的声码器,以及专门的人声、鼓点、旋律头──Suno v5(2026) ELO 1293 领先质量榜──Udio v4 增加局部重绘和分轨分离,低音、鼓、人声可单独下载──

### 评估(Beyalanma)

- **弗雷歇音频距离（Fréchet Audio Distance，FAD）。**VGGish veya PANN özellikleri ile, yerleşik seviye mesafesinde yayılmış ses ses üretimi ve gerçek ses ses sesini ölçmek, daha düşük ve daha iyi olacaktır.
- **音乐性（主观）。**İnsanların tercihleri.
- **文本–音频对齐。**提示词与输出间的对比语言音频预训练(Til-Audio Pretraining,CLAP) 分数──
- **音乐性伪影。**转场不合拍、人声乐句漂移、30 saniye sonra yapı kaybedildi¬

## 2026 yıl model versiyonu (model haritası)

| 模型 | 参数量 | 时长 | 人声 | 许可 |
|-------|--------|--------|--------|---------|
| MusicGen-large | 33 亿 | 30 秒 | 无 | MIT |
| Stable Audio Open | 12 亿 | 47 秒 | 无 | Stability 非商业 |
| ACE-Step XL（2026 年 4 月） | 40 亿 | &gt; 2 分钟 | 有 | Apache-2.0 |
| YuE | 70 亿 | &gt; 2 分钟 | 有，多语言 | Apache-2.0 |
| Suno v5（闭源） | ? | 4 分钟 | 有，ELO 1293 | 商业 |
| Udio v4（闭源） | ? | 4 分钟 | 有，带分轨 | 商业 |
| Google Lyria 3（闭源） | ? | 实时 | 有 | 商业 |
| MiniMax Music 2.5 | ? | 4 分钟 | 有 | 商业 API |

## 法律环境,20252026 年(Hükümet manzarası (2025-2026))

- **Warner Music 与 Suno 和解。**Kimen 5 milyar dolar. WMG 现对Suno 上的AI形象模拟、音乐权利和用户生成曲目拥有监督权──UMG ve Udio da benzer bir anlaşmaya vardı.
- **欧盟《人工智能法案》**ile**加州 SB 942**Bu yüzden, bu bir şey değil.
- **Riffusion / MusicGen**MIT'in izniyle, hiçbir kural yok, ama işçi birimleri de yok.

Güvenli teslimat modeli:

1. 仅生成器乐(MusicGen、Stable Audio Open,MIT/CC0 输出)
2. İzin almak için kullanılır.
3. Kendiliğinden veya yetkili olarak eğitilen bir grup olarak çoğu işletme bu yolu seçti.
4. İçerik oluşturmak için, içerik eklemek için,

```figure
sp-codec-tokens
```

## 动手实现(Build It)

### 第 1 步:用 MusicGen 生成(Adım 1: MusicGen ile oluştur)

```python
from audiocraft.models import MusicGen
import torchaudio

model = MusicGen.get_pretrained("facebook/musicgen-small")
model.set_generation_params(duration=10)
wav = model.generate(["upbeat synthwave with driving drums, 128 BPM"])
torchaudio.save("out.wav", wav[0].cpu(), 32000)
```

Üç çeşit:`small`- Ne? - Evet.`medium`(15 milyar)`large`Bu fikir geçerli mi? Küçük mi?

### 第 2 步:旋律条件化(Adım 2: Melodi koşullandırması)

```python
melody, sr = torchaudio.load("humming.wav")
wav = model.generate_with_chroma(
    ["jazz piano cover"],
    melody.squeeze(),
    sr,
)
```

MüzikGen-melody 接收色度图(Chromagram),保留曲调并替换音色,适合把这段旋律改成弦乐四重奏──

### 第 3 步:FAD 评估(Adım 3: FAD değerlendirme)

```python
from frechet_audio_distance import FrechetAudioDistance
fad = FrechetAudioDistance()

fad.get_fad_score("generated_folder/", "reference_folder/")
```

計算 VGGish 嵌入距離, 流派級回归測試適, fakat gerçek insanı değiştiremez.

### 第 4 步:加入大语言模型音乐工作流(Adım 4: LLM-müzik iş akışına eklenmek)

结合第 78 课的思路:

```python
prompt = "Write a 30-second jazz loop. Describe the drums, bass, and piano voicing."
description = llm.complete(prompt)
music = musicgen.generate([description], duration=30)
```

## 实际应用(Use It)

| 目标 | 技术栈 |
|------|-------|
| 器乐声音设计 | Stable Audio Open |
| 游戏 / 自适应音乐 | Google Lyria RealTime（闭源） |
| 带人声完整歌曲，商业 | 有明确许可的 Suno v5 或 Udio v4 |
| 带人声完整歌曲，开放 | ACE-Step XL 或 YuE |
| 短广告曲 | 以哼唱参考做旋律条件的 MusicGen |
| 音乐视频背景 | MusicGen 加 Stable Video Diffusion |

## 2026 yılında hâlâ üretim sorunları olacak.

- **借提示词规避版权。**Taylor Swift 风格的歌曲:商业 Suno/Udio 已过此类请求,开放模型不会──需要自己的过列表──
- **超过 30 秒后的重复与漂移。**Kendi kendine dönüşüm modeli döngüsü, bir çok nesneyi oluşturan bir döngü, veya ACE-Step ile yapısal bir bağlantı kurmak için kullanılır.
- **速度漂移。**Model will deviate from per minute拍数(Beats Per Minute, BPM) 』`beat_track`后置选──
- **人声可懂度。**Suno 表现出色,开放模型的词语常含糊──歌词重要时,使用商业API或微调──
- **单声道输出。**Open model generating single voiceway or pseudo-lithic voice── use correct立体声重建改进, örneğin ezst、Cartesia'nın立体声扩散──

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-music-designer.md`◊ müzik üretimi için Deployment Selection Model, lisans stratejisi, zamanlama ve yapısal program ve açıklama verileri.

## 练习(Eğitimler)

1. **简单。**运行  İşlem`code/main.py`◊ ASCII simgesi ile üretilen    弦,                                                                                                                                                                                                                                                      
2. **中等。**- Yapımcılık`audiocraft`, MusicGen-small 针对 4 种流派提示词生成 10 秒片段,对照参考流派集测量 FAD──
3. **困难。**ACE-Step (or MusicGen-melody) kullanılarak, farklı ses renklerde aynı melodi oluşturan üç değişken oluşturulur.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 弗雷歇音频距离（FAD） | 音频版 FID | 真实与生成音频嵌入分布之间的弗雷歇距离。 |
| 色度图（Chromagram） | 用音高表示旋律 | 每帧 12 维向量，是旋律条件输入。 |
| 分轨（Stems） | 乐器轨道 | 分离出的低音、鼓、人声、旋律 WAV。 |
| 局部重绘（Inpainting） | 重新生成某一段 | 遮蔽时间窗，让模型只重生成该处。 |
| 对比语言–音频预训练（CLAP） | 文本–音频版 CLIP | 对比式音频–文本嵌入，评估两者对齐。 |
| EnCodec | 音乐编解码器 | MusicGen 使用的 Meta 神经编解码器，32 kHz、4 个码本。 |

## 延伸阅读(Daha Fazla Okumak)

- [Copet 等（2023）：MusicGen 论文](https://arxiv.org/abs/2306.05284): Özgür Özgürlük
- [Evans 等（2024）：Stable Audio Open 论文](https://arxiv.org/abs/2407.14358)Sıcaklık:
- [ACE-Step 项目](https://github.com/ace-step/ACE-Step):2026 yıl 4 月 推出 開放 40 億参数完整歌曲生成器。
- [Suno v5 平台文档](https://suno.com):商业质量领先者──
- [AudioLDM2 论文](https://arxiv.org/abs/2308.05734): müzik ve ses etkinliğinin potansiyel yayılması için
- [WMG 与 Suno 和解报道](https://www.musicbusinessworldwide.com/warner-music-group-settles-with-suno-strikes-first-of-its-kind-deal-with-ai-song-generator/):2025 yıl 11 月的先例──
