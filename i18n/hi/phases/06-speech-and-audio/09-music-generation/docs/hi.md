# 音乐生成:संगीतGen、Stable Audio、Suno 与许可变局(संगीत पीढ़ी संगीतGen, स्थिर ऑडियो, सुनू, और लाइसेंसिंग भूकंप)

> 2026 साल संगीत उत्पादन क्षेत्र,सुनो v5 और यूडियो v4 主导商业市场,MusicGen、Stable Audio Open 和 ACE-Step 领先开源领域──技术问题大体解决,法律问题(Warner Music के 5 बिलियन डॉलर समझौता、UMG 和解) में 20252026 साल में उद्योग को फिर से आकार दिया गया──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（频谱图），阶段 4 · 10（扩散模型）
**Time:** ~75 分钟

## 问题(प्रश्न)

पाठ से उत्पन्न 30 से 4 मिनट संगीत, जिसमें गीत, मनुष्य आवाज और संरचना शामिल हैंः

1. **器乐生成（Instrumental Generation）。**带温暖键盘音色的低保真哈鼓点之类文本 → 音频──模型包括 MusicGen、Stable Audio、AudioLDM──
2. **歌曲生成（Song Generation，含人声与歌词）。**关于得克萨斯雨夜的乡村歌曲 → 完整歌曲──模型包括苏诺、乌迪奥、尤伊、ACE-Step──
3. **条件化 / 可控生成（Conditional / Controllable）。**延长已有段段、重新生成桥段、切换流派、分离分轨或局部重绘──Udio का局部重绘加分轨分离是2026 साल की आवश्यकता है

## 概念(कन्सेप्ट)

![音乐生成：词元语言模型与扩散，以及 2026 年模型版图](../assets/music-generation.svg)

### 神经编解码词元上的语言模型(निरोग-कोडेक टोकन पर टोकन LM)

मेटा **MusicGen**(2023,MIT)及众多衍生模型,以文本或旋律嵌入为条件,自归预测 EnCodec 词元(32 kHz、4 个码本), पुनः EnCodec 解码──参数 3 亿到 33 亿,是强基线,但超过 30 秒便力不从心──

**ACE-Step**(Open Source,40 बिलियन पैरामीटर XL 于 2026年4月发布) यह तरीका विस्तारित होगा गीत-आधारित पूर्ण गीत उत्पादन के लिए, जो कि ओपन स्रोत समुदाय के सबसे निकटतम सुनो के कार्यक्रम है।

### 梅特征或潜变量上扩散 (जोड़ा या लटेंट पर फैलाव)

**Stable Audio（2023）****Stable Audio Open（2024）**संपीड़ित ध्वनि频 पर संभावित प्रसार करना, अच्छा नहीं है चक्रवर्ती भागों, ध्वनि डिजाइन और वातावरण ध्वनि रंग, अच्छा नहीं है संरचना पूर्ण गीतों

**AudioLDM / AudioLDM2**: पाठ को चित्र के रूप में सम्भावित प्रसार को अपनाने से पाठ को ध्वनि के रूप में प्राप्त होता है, संगीत, ध्वनि और ध्वनि के रूप में प्रचारित होता है।

### 混合生产方案:सुनो、उडियो 与 लिरिया(हाइब्रिड (उत्पादन) सुनो,उडियो, लिरिया)

权重不公开──可能采用自归编解码词元语言模型,加基于扩散的声码器,以及专门的人声、鼓点、旋律头──Suno v5(2026) ELO 1293 领先质量榜──Udio v4 增加局部重绘和分轨分离,低音、鼓、人声可单独下载──

### 评估(मूल्यांकन)

- **弗雷歇音频距离（Fréchet Audio Distance，FAD）。**VGGish या PANN विशेषताओं के साथ, इनपुट ध्वनि के साथ वास्तविक ध्वनि के बीच अंतर को मापें, जितना कम होगा उतना अच्छा होगा।
- **音乐性（主观）。**मनुष्यों की प्राथमिकताएँ
- **文本–音频对齐。**提示词与输出间的对比语言音频预训练(कंट्रास्टिव लैंग्वेज-ऑडियो प्रीट्रेनिंग,CLAP)分数──
- **音乐性伪影。**转场不合拍、人声乐句漂移、 30 सेकंड से अधिक बाद संरचना गायब हो गयी。

## 2026 साल मॉडल संस्करण图(2026 मॉडल नक्शा)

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

## 法律环境,20252026 साल(कानूनी परिदृश्य (2025-2026))

- **Warner Music 与 Suno 和解。**金额 5 亿美元──WMG 现对苏诺上的AI形象模拟、音乐权利和用户生成曲目拥有监督权──UMG 和 Udio也达成类似和解──
- **欧盟《人工智能法案》**साथ**加州 SB 942**: आवश्यक है की जानकारी देना एआई 生成的音乐──
- **Riffusion / MusicGen**MIT के साथ अनुमति नहीं है, लेकिन व्यापारियों की आवाज नहीं है।

सुरक्षित वितरण का तरीकाः

1. 仅生成器乐(MusicGen、Stable Audio Open,MIT/CC0 输出)
2. प्रयोग वाणिज्य एपीआई(सुनो、उडियो、ElevenLabs Music), क्रमशः उत्पन्न प्राप्त अनुमति。
3. इस मार्ग का चयन अधिकांश उद्यमों ने किया है।
4. सामग्री उत्पन्न करने के लिए जल छाप और डेटा जोड़ना

```figure
sp-codec-tokens
```

## 动手实现(यह निर्माण)

### 第 1 步:用 MusicGen 生成(चरण 1: MusicGen के साथ उत्पन्न करें)

```python
from audiocraft.models import MusicGen
import torchaudio

model = MusicGen.get_pretrained("facebook/musicgen-small")
model.set_generation_params(duration=10)
wav = model.generate(["upbeat synthwave with driving drums, 128 BPM"])
torchaudio.save("out.wav", wav[0].cpu(), 32000)
```

तीन प्रकार के:`small`(3 अरब, तेजी से)`medium`(15 अरब)`large`(३३ अरब)  सत्यापन यह विचार क्या प्रभावी                                                                                                                                                                                                                                                        

### 第 2 步:旋律条件化(चरण 2: संगीत की स्थिति)

```python
melody, sr = torchaudio.load("humming.wav")
wav = model.generate_with_chroma(
    ["jazz piano cover"],
    melody.squeeze(),
    sr,
)
```

संगीतGen-melody 接收色度图(Chromagram),保留曲调并替换音色,适合把这段旋律改成弦乐四重奏──

### 第3 步:FAD 评估(चरण 3: FAD मूल्यांकन)

```python
from frechet_audio_distance import FrechetAudioDistance
fad = FrechetAudioDistance()

fad.get_fad_score("generated_folder/", "reference_folder/")
```

计算 VGGish 嵌入距离,适合流派级归归测试,但不能替代真人听──

### 第 4 步:加入大语言模型音乐工作流(चरण 4: एलएलएम-संगीत कार्यप्रवाह में जोड़ना)

结合第78 课的思路:

```python
prompt = "Write a 30-second jazz loop. Describe the drums, bass, and piano voicing."
description = llm.complete(prompt)
music = musicgen.generate([description], duration=30)
```

## 实际应用(इसे उपयोग करें)

| 目标 | 技术栈 |
|------|-------|
| 器乐声音设计 | Stable Audio Open |
| 游戏 / 自适应音乐 | Google Lyria RealTime（闭源） |
| 带人声完整歌曲，商业 | 有明确许可的 Suno v5 或 Udio v4 |
| 带人声完整歌曲，开放 | ACE-Step XL 或 YuE |
| 短广告曲 | 以哼唱参考做旋律条件的 MusicGen |
| 音乐视频背景 | MusicGen 加 Stable Video Diffusion |

## 2026 साल में उत्पादन में समस्याएं आएंगी (जिसमें 2026 में भी समस्याएं आएंगी)

- **借提示词规避版权。**Taylor Swift 风格的歌曲:商业 Suno/Udio 已过此类请求,开放模型不会──需要自己的过列表──
- **超过 30 秒后的重复与漂移。**स्व-प्रतिगमन मॉडल चक्र। बहु-उत्पादन交叉淡化, या एसीई-चरण के साथ 保持结构连贯──
- **速度漂移。**模型会偏离每分钟拍数(Beats Per Minute,BPM) ⋅在提示词中标注 BPM,再用图书馆的 `beat_track`后置选──
- **人声可懂度。**Suno 表现出色,开放模型的词语常含糊──歌词重要时,使用商业API或微调──
- **单声道输出。** खुले मॉडल एकल आवाज या झूठी आवाज उत्पन्न करते हैं।

## 交付成果(जहाज यह)

保存为 `outputs/skill-music-designer.md`                                                                                                                                                                                                                                                              

## 练习(अनुশীলन)

1. **简单。**运行 `code/main.py` यह एएससीआईआई 符号 उत्पन्न करने के लिए 生成式和弦 के साथ प्रदर्शन करता है 鼓点模式, 音乐生成的简化示意──可用任意 MIDI 染器播放──
2. **中等。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `audiocraft`,उद् प्रयोग संगीतGen-छोटे 针对 4 种流派提示词生成 10 秒片段,对照参考流派集测量 FAD──
3. **困难。**उपयोग एसीई-स्टेप (ACE-Step) या म्यूजिक-जेन-मेलोडिस) के साथ, एक ही旋律 के लिए तीन भिन्नताएं उत्पन्न होती हैं, गणना और सुझाव शब्द की CLAP तुलनात्मकता को सत्यापित करने के लिए।

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 弗雷歇音频距离（FAD） | 音频版 FID | 真实与生成音频嵌入分布之间的弗雷歇距离。 |
| 色度图（Chromagram） | 用音高表示旋律 | 每帧 12 维向量，是旋律条件输入。 |
| 分轨（Stems） | 乐器轨道 | 分离出的低音、鼓、人声、旋律 WAV。 |
| 局部重绘（Inpainting） | 重新生成某一段 | 遮蔽时间窗，让模型只重生成该处。 |
| 对比语言–音频预训练（CLAP） | 文本–音频版 CLIP | 对比式音频–文本嵌入，评估两者对齐。 |
| EnCodec | 音乐编解码器 | MusicGen 使用的 Meta 神经编解码器，32 kHz、4 个码本。 |

## 延伸阅读( आगे पढ़ना)

- [Copet 等（2023）：MusicGen 论文](https://arxiv.org/abs/2306.05284): खुल्ला स्व-बहाल किया गया
- [Evans 等（2024）：Stable Audio Open 论文](https://arxiv.org/abs/2407.14358): आवाज डिजाइन मर्मत योजना
- [ACE-Step 项目](https://github.com/ace-step/ACE-Step):2026 साल अप्रैल में लॉन्च किया गया खुलासा 40 अरब से अधिक पूर्ण गीत जनरेटर
- [Suno v5 平台文档](https://suno.com): वाणिज्यिक गुणवत्ता अग्रणी
- [AudioLDM2 论文](https://arxiv.org/abs/2308.05734): संगीत एवं ध्वनि प्रभाव के संभावित प्रसार हेतु
- [WMG 与 Suno 和解报道](https://www.musicbusinessworldwide.com/warner-music-group-settles-with-suno-strikes-first-of-its-kind-deal-with-ai-song-generator/):2025 साल 11 月的先例──
