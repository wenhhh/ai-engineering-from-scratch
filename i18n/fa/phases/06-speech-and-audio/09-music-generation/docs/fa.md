# 音乐生成:MusicGen、Stable Audio、Suno 与许可变局(Music Generation  MusicGen, Stable Audio, Suno, و زلزله مجوز)

> 2026 سال حوزه تولید موسیقی,Suno v5 و Udio v4 主导商业市场,MusicGen、Stable Audio Open 和 ACE-Step 领先开源领域──技术问题大体解决,法律问题(Warner Music 5 ملیارد دلار和解、UMG 和解) در سال 20252026 سال دوباره صنعت را شکل داد──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（频谱图），阶段 4 · 10（扩散模型）
**Time:** ~75 分钟

## 问题(مشکل)

از متن تولید 30 ثانیه تا 4 دقیقه موسیقی، شامل歌词、人声和结构──可分为三个子问题:

1. **器乐生成（Instrumental Generation）。**带温暖键盘音色的低保真哈鼓点之类文本 → 音频──模型包括 MusicGen、Stable Audio、AudioLDM──
2. **歌曲生成（Song Generation，含人声与歌词）。**关于得克萨斯雨夜的乡村歌曲 → 完整歌曲──模型包括苏诺、乌迪奥、尤伊、ACE-Step──
3. **条件化 / 可控生成（Conditional / Controllable）。**延长已有段段、重新生成桥段、切换流派、分离分轨或局部重绘──Udio's局部重绘加分轨分离是2026 سال نیاز به عملکرد مشخصی٬٬

## مفهوم

![音乐生成：词元语言模型与扩散，以及 2026 年模型版图](../assets/music-generation.svg)

### 神经编解码词元上的语言模型(Token LM بر روی نماد های کدک عصبی)

Meta **MusicGen**(2023,MIT) و بسیاری از مدل های مشتق شده، با متن یا旋律嵌入为条件، خود بازگشت پیش بینی EnCodec 词元(32 kHz、4 个码本), دوباره با استفاده از EnCodec 解码──参数 3 ملیارد تا 33 ملیارد، است强基线, اما بیش از 30 ثانیه便力不从心──

**ACE-Step**(Open Source،40 میلیارد پدیدار XL در آوریل 2026 منتشر شد) این روش به تولید کامل آهنگ های با شرایط موسیقی گسترش می یابد، که نزدیک ترین راه حل جامعه Open Source به Suno است.

### 梅特征或潜变量上的扩散 (تفرق در ذوب یا غائب)

**Stable Audio（2023）**با**Stable Audio Open（2024）**در پخش های فشرده شده، گسترش بالقوه انجام می شود.

**AudioLDM / AudioLDM2**: استفاده از متن به شکل تصویر به صورت گسترش بالقوه برای تحقق متن به صوتی، تبلیغ به موسیقی、صوتی و语音。

### 混合生产方案:Suno、Udio 与 Lyria(هائبرید (پروژکتور)  Suno, Udio, Lyria)

权重不公开──可能采用自归编解码词元语言模型,加基于扩散的声码器,以及专门的人声、鼓点、旋律头──Suno v5(2026) با ELO 1293 领先质量榜──Udio v4 增加局部重绘和分轨分离,低音、鼓、人声可单独下载──

### 评估(مقدره)

- **弗雷歇音频距离（Fréchet Audio Distance，FAD）。**با استفاده از VGGish یا PANN ویژگی ها، اندازه گیری تولید صوتی و واقعی صوتی در فاصله در سطح ورودی، کمتر بهتر است.
- **音乐性（主观）。**مردم ترجیح می دهند.
- **文本–音频对齐。**提示词与输出间的对比语言音频预训练(CLAP) 分数――
- **音乐性伪影。**转场不合拍、人声乐句漂移、 بیش از 30 ثانیه بعد ساختار گم شده¬

## نقشه مدل مدل 2026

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

## 法律环境,20252026 年(منظر قانونی (2025-2026))

- **Warner Music 与 Suno 和解。**金额 5 亿美元──WMG 现对Suno 上的AI图像模拟、音乐权利和用户生成曲目拥有监督权──UMG و Udio نیز به توافق رسیده است٬
- **欧盟《人工智能法案》**با**加州 SB 942**باید به مردم بگم که موسیقی رو که میخوایم بسازیم
- **Riffusion / MusicGen**استفاده از MIT  مجوز، هیچ بسته بندی قانونی نیست، اما به عنوان یک شرکت تجاری نیز ارائه نمی دهد.

روش تحویل ایمن:

1. 仅生成器乐(MusicGen、Stable Audio Open,MIT/CC0 输出)
2. استفاده از API تجاری ((Suno、Udio、ElevenLabs Music) ، از هر دو طریق مجوز دریافت می شود.
3. در آموزش خود یا مجاز در کتابخانه، اکثر شرکت ها به طور نهایی این راه را انتخاب می کنند.
4. برای تولید محتوا اضافه کردن آب و داده ها

```figure
sp-codec-tokens
```

## 动手实现(بنیادش کنید)

### 第 1 步:用 MusicGen 生成( مرحله 1: با MusicGen تولید کنید)

```python
from audiocraft.models import MusicGen
import torchaudio

model = MusicGen.get_pretrained("facebook/musicgen-small")
model.set_generation_params(duration=10)
wav = model.generate(["upbeat synthwave with driving drums, 128 BPM"])
torchaudio.save("out.wav", wav[0].cpu(), 32000)
```

سه نوع بزرگ:`small`(3ملیارد، سرعت)`medium`(15 میلیارد)`large`آیا این ایده موثر است؟

### 第2 步:旋律条件化( مرحله 2: حالت سازي)

```python
melody, sr = torchaudio.load("humming.wav")
wav = model.generate_with_chroma(
    ["jazz piano cover"],
    melody.squeeze(),
    sr,
)
```

موسیقیGen-melody 接收色度图(Chromagram),保留曲调并替换音色,适合把这段旋律改成弦乐四重奏──

### 第3 步:FAD 评估( مرحله 3: ارزیابی FAD)

```python
from frechet_audio_distance import FrechetAudioDistance
fad = FrechetAudioDistance()

fad.get_fad_score("generated_folder/", "reference_folder/")
```

计算 VGGish 嵌入距离,适合流派级回归测试,但不能替代真人听──

### 第 4 步:加入大语言模型音乐工作流( مرحله 4: اضافه کردن به جریان کار LLM-موزیک)

结合第78 课的思路:

```python
prompt = "Write a 30-second jazz loop. Describe the drums, bass, and piano voicing."
description = llm.complete(prompt)
music = musicgen.generate([description], duration=30)
```

## 实际应用(استفاده کنید)

| 目标 | 技术栈 |
|------|-------|
| 器乐声音设计 | Stable Audio Open |
| 游戏 / 自适应音乐 | Google Lyria RealTime（闭源） |
| 带人声完整歌曲，商业 | 有明确许可的 Suno v5 或 Udio v4 |
| 带人声完整歌曲，开放 | ACE-Step XL 或 YuE |
| 短广告曲 | 以哼唱参考做旋律条件的 MusicGen |
| 音乐视频背景 | MusicGen 加 Stable Video Diffusion |

## سال 2026 هنوز به تولید وارد می شود مشکلات (در سال 2026)

- **借提示词规避版权。**تایلور سوئیفت 风格的歌曲:商业 Suno/Udio 已过此类请求,开放模型不会──需要自己的过列表──
- **超过 30 秒后的重复与漂移。**خود بازگشت مدل می شود چرخه. برای تولید چند بار交叉淡化, یا با استفاده از ACE-Step 保持结构连贯.
- **速度漂移。**模型会偏离每分钟拍数(Beats Per Minute,BPM) 』在提示词中标注 BPM,再使用图书馆的 `beat_track`后置 选──
- **人声可懂度。**Suno 表现出色,开放模型的词语常含糊──歌词重要时, 使用商业API或微调──
- **单声道输出。**open model generate single voiceway or pseudo-立体声―― با استفاده از اصلاحات درست برای بازسازی صدای立体، به عنوان مثال ezst、Cartesia's立体声扩散――

## 交付成果(باده اش)

保存为 `outputs/skill-music-designer.md`◊ برای تولید موسیقی، استفاده از مدل انتخاب، استراتژی مجوز، زمان و ساختار برنامه و همچنین اعلام داده ها

## تمرینات

1. **简单。**运行 `code/main.py`️ به شکل ASCII 符号 تولید می شود  تولید式和弦 با حالت دکمه انجام می شود، ️ به شکل ساده سازی تولید موسیقی ️ به صورت ساده می شود ️ به صورت ساده می تواند در هر دستگاه MIDI پخش شود.
2. **中等。**نصب کردن`audiocraft`, using MusicGen-small 针对 4 种流派提示词生成 10 秒片段,对照参考流派集测量 FAD。
3. **困难。**استفاده از ACE-Step (یا MusicGen-melody) ، با استفاده از کلمات مختلف در یک旋律 سه متغیر تولید می کند، محاسبه و CLAP مشابهی از کلمات در یک آهنگ را برای آزمایش برای مشاهده.

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 弗雷歇音频距离（FAD） | 音频版 FID | 真实与生成音频嵌入分布之间的弗雷歇距离。 |
| 色度图（Chromagram） | 用音高表示旋律 | 每帧 12 维向量，是旋律条件输入。 |
| 分轨（Stems） | 乐器轨道 | 分离出的低音、鼓、人声、旋律 WAV。 |
| 局部重绘（Inpainting） | 重新生成某一段 | 遮蔽时间窗，让模型只重生成该处。 |
| 对比语言–音频预训练（CLAP） | 文本–音频版 CLIP | 对比式音频–文本嵌入，评估两者对齐。 |
| EnCodec | 音乐编解码器 | MusicGen 使用的 Meta 神经编解码器，32 kHz、4 个码本。 |

## 延伸阅读( ادامه مطلب)

- [Copet 等（2023）：MusicGen 论文](https://arxiv.org/abs/2306.05284): باز کردن از باز گشت
- [Evans 等（2024）：Stable Audio Open 论文](https://arxiv.org/abs/2407.14358): صوتی طراحی طرح
- [ACE-Step 项目](https://github.com/ace-step/ACE-Step):2026 سال 4 ماه عرضه شده 开放 40 ملیارد参数完整歌曲生成器──
- [Suno v5 平台文档](https://suno.com): پیشرو کیفیت تجاری
- [AudioLDM2 论文](https://arxiv.org/abs/2308.05734): برای گسترش بالقوه موسیقی و صوتی
- [WMG 与 Suno 和解报道](https://www.musicbusinessworldwide.com/warner-music-group-settles-with-suno-strikes-first-of-its-kind-deal-with-ai-song-generator/):2025 سال 11 月的先例──
