# 音乐生成:音乐Gen、稳定音频、苏诺与许可变局(音乐代 音乐Gen,稳定音频,苏诺和许可地震)

> 2026年音乐产业,Suno v5 和 Udio v4 主导商业市场,MusicGen、Stable Audio Open 和 ACE-Step 领先开源领域――技术问题大体解决,法律问题(Warner Music 的5亿美元和解、UMG 和解) 在2025年2026年重塑行业――

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（频谱图），阶段 4 · 10（扩散模型）
**Time:** ~75 分钟

## 问题问题问题

从文本生成30秒到4分钟音乐,包含歌词、人声和结构──可分为三个子问题:

1. **器乐生成（Instrumental Generation）。**带温暖键盘音色的低保真哈鼓点之类文本 → 音频――模型包括音乐Gen、稳定音频、AudioLDM──
2. **歌曲生成（Song Generation，含人声与歌词）。**关于得克萨斯雨夜的乡村歌曲 → 完整歌曲──模型包括苏诺、乌迪奥、尤伊、ACE-Step──
3. **条件化 / 可控生成（Conditional / Controllable）。**延长已有段段"",重新生成桥段"",切换流派"",分离分轨或局部重绘"",Udio的局部重绘加分轨分离是2026年需要对标的功能"",

## 概念:概念

![音乐生成：词元语言模型与扩散，以及 2026 年模型版图](../assets/music-generation.svg)

### 神经编解码词元上的语言模型 (Token LM 超越神经代码代码代码)

标签:**MusicGen**(2023,MIT)及众多衍生模型,以文本或旋律嵌入为条件,自归预测EnCodec词元(32 kHz、4个码本),再使用EnCodec解码──参数数3亿至33亿,是强基线,但超过30秒便力不从心中──

**ACE-Step**开源,40亿参数XL于2026年4月发布) 将扩展到以歌词为条件的完整歌曲生成,是开源社区最接近苏诺的方案.

### 梅特征或潜变量上的扩散 (化或潜变量上的分散)

**Stable Audio（2023）**与**Stable Audio Open（2024）**在压缩音频进行潜在扩散.

**AudioLDM / AudioLDM2**文本到音频的潜在扩散实现文本到音频,推广到音乐、音效与语音──

### 混合生产方案:苏诺、音频与丽亚 (混合产品) 苏诺,乌迪奥,丽亚)

权重不公开――可能采用自归编解码词元语言模型,加基于扩散的声码器,以及专门的人声、鼓点、旋律头――Suno v5(2026) 以ELO 1293 领先质量榜单――Udio v4 增加局部重绘和分轨分离,低音、鼓、人声可单独下载――

### 评估

- **弗雷歇音频距离（Fréchet Audio Distance，FAD）。**用VGGish或PANN特征,衡量产音频与真音频分布在嵌入层面的距离,越低越好.
- **音乐性（主观）。**人类偏好――苏诺V5 以ELO1293 领先――
- **文本–音频对齐。**提示词与输出间的对比语言音频预训练(对比语言-音频预训,CLAP) 分数――
- **音乐性伪影。**转场不合拍、人声乐句漂移、超过30秒后结构丢失──

## 2026 年模型版图 (图)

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

## 法律环境,20252026年(法律环境 (2025-2026))

- **Warner Music 与 Suno 和解。**金额 5 亿美元──WMG 现对苏诺上 AI 形象模拟、音乐权利和用户生成曲目拥有监督权──UMG 与Udio也达成类似和解──
- **欧盟《人工智能法案》**与**加州 SB 942**必须披露人工智能生成的音乐.
- **Riffusion / MusicGen**没有合规包,但也没有提供商业人士的声音.

可安全交付模式:

1. 仅生成器乐(音乐Gen、稳定音频开放,MIT/CC0 输出)
2. 应用程序使用商业API(Suno、Udio、ElevenLabs Music),逐次生成获得许可──
3. 在自有或已授权曲库上训练,大多数企业最终选择了这条路.
4. 为生成内容添加水印和元数据.

```figure
sp-codec-tokens
```

## 动手实现(建立它)

### 第1步:用音乐Gen 生成(第一步:用音乐Gen生成)

```python
from audiocraft.models import MusicGen
import torchaudio

model = MusicGen.get_pretrained("facebook/musicgen-small")
model.set_generation_params(duration=10)
wav = model.generate(["upbeat synthwave with driving drums, 128 BPM"])
torchaudio.save("out.wav", wav[0].cpu(), 32000)
```

三种大小:`small`快速的速度`medium`美国`large`现在,我们已经知道这个想法是否有效.

### 第2步:旋律条件化 (第二步:旋律条件化)

```python
melody, sr = torchaudio.load("humming.wav")
wav = model.generate_with_chroma(
    ["jazz piano cover"],
    melody.squeeze(),
    sr,
)
```

音乐Gen-melody 接收色度图(Chromagram),保留曲调并替换音色,适合把这段旋律改成弦乐四重奏──

### 第3步:FAD 评估(第三步:FAD评估)

```python
from frechet_audio_distance import FrechetAudioDistance
fad = FrechetAudioDistance()

fad.get_fad_score("generated_folder/", "reference_folder/")
```

计算VGGish 嵌入距离,适合流派级回归测试,但不能替代真人听──

### 第4步:加入大语言模型音乐工作流(第4步:加入LLM音乐工作流程)

结合第78课的思路:

```python
prompt = "Write a 30-second jazz loop. Describe the drums, bass, and piano voicing."
description = llm.complete(prompt)
music = musicgen.generate([description], duration=30)
```

## 实际应用 (使用它)

| 目标 | 技术栈 |
|------|-------|
| 器乐声音设计 | Stable Audio Open |
| 游戏 / 自适应音乐 | Google Lyria RealTime（闭源） |
| 带人声完整歌曲，商业 | 有明确许可的 Suno v5 或 Udio v4 |
| 带人声完整歌曲，开放 | ACE-Step XL 或 YuE |
| 短广告曲 | 以哼唱参考做旋律条件的 MusicGen |
| 音乐视频背景 | MusicGen 加 Stable Video Diffusion |

## 2026年仍将进入生产问题 (陷在2026年仍将出现)

- **借提示词规避版权。**泰勒·斯威夫特 风格的歌曲:商业Suno/Udio 已过此类请求,开放模型不会――需要自己的过列表――
- **超过 30 秒后的重复与漂移。**转换模型的循环. 转换的过程,或使用ACE-Step 保持结构连贯.
- **速度漂移。**模型会偏离每分钟拍数(Beats Per Minute,BPM) 』在提示词中标注 BPM,再使用图书的 `beat_track`后置 选.
- **人声可懂度。**苏诺表现出色,开放模型的词语常含糊──歌词重要时,使用商业API或微调──
- **单声道输出。**开放模型生成单声道或伪立体声――使用正确的立体声重建改进,例如,

## 交付成果(发送它)

保存为`outputs/skill-music-designer.md`◎为音乐制作部署选择模型"",许可策略"",时间长与结构方案以及披露数据.

## 练习(练习)

1. **简单。**运行`code/main.py`△它使用ASCII符号产生生成式和弦进行与鼓点模式,是音乐生成的简化示意.
2. **中等。**装备`audiocraft`针对4种流派提示词生成10秒片段,对照参考流派集测量 FAD──
3. **困难。**使用ACE-Step (或音乐Gen-旋律),以不同音色提示词为同一旋律生成三个变体,计算与提示词的CLAP相似度来验证对齐.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 弗雷歇音频距离（FAD） | 音频版 FID | 真实与生成音频嵌入分布之间的弗雷歇距离。 |
| 色度图（Chromagram） | 用音高表示旋律 | 每帧 12 维向量，是旋律条件输入。 |
| 分轨（Stems） | 乐器轨道 | 分离出的低音、鼓、人声、旋律 WAV。 |
| 局部重绘（Inpainting） | 重新生成某一段 | 遮蔽时间窗，让模型只重生成该处。 |
| 对比语言–音频预训练（CLAP） | 文本–音频版 CLIP | 对比式音频–文本嵌入，评估两者对齐。 |
| EnCodec | 音乐编解码器 | MusicGen 使用的 Meta 神经编解码器，32 kHz、4 个码本。 |

## 延伸阅读(进一步阅读)

- [Copet 等（2023）：MusicGen 论文](https://arxiv.org/abs/2306.05284)开放自归基准――
- [Evans 等（2024）：Stable Audio Open 论文](https://arxiv.org/abs/2407.14358)设计的方案:
- [ACE-Step 项目](https://github.com/ace-step/ACE-Step):2026 年 4 月推出的开放 40 亿参数完整歌曲生成器──
- [Suno v5 平台文档](https://suno.com)商业质量领先者
- [AudioLDM2 论文](https://arxiv.org/abs/2308.05734)音乐与音效的潜在扩散.
- [WMG 与 Suno 和解报道](https://www.musicbusinessworldwide.com/warner-music-group-settles-with-suno-strikes-first-of-its-kind-deal-with-ai-song-generator/):2025 年 11 月的先例.
