# 音乐生成:MusicGen、Stable Audio、Suno 与许可变局(Music Generation  MusicGen, Stable Audio, Suno, và trận động đất cấp phép)

> 2026 Năm lĩnh vực sản xuất nhạc,Suno v5 và Udio v4 主导 thương mại thị trường,MusicGen、Stable Audio Open 和 ACE-Step 领先开源领域──技术问题大体解决,法律问题(Warner Music 5 tỷ USD和解、UMG 和解) vào năm 20252026 năm tái định hình ngành.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 6 · 02（频谱图），阶段 4 · 10（扩散模型）
**Time:** ~75 分钟

## 问题(Vấn đề)

Từ văn bản tạo ra 30 giây đến 4 phút âm nhạc, chứa các từ, tiếng người và cấu trúc.

1. **器乐生成（Instrumental Generation）。**带温暖键盘音色的低保真哈鼓点之类文本 → 音频──模型包括 MusicGen、Stable Audio、AudioLDM──
2. **歌曲生成（Song Generation，含人声与歌词）。**关于得克萨斯雨夜的乡村歌曲 → 完整歌曲──模型包括Suno、Udio、YuE、ACE-Step──
3. **条件化 / 可控生成（Conditional / Controllable）。**延长已有段段、重新生成桥段、切换流派、分离分轨或局部重绘──Udio's局部重绘加分轨分离是2026 年需要对标的功能──

## 概念(The Concept)

![音乐生成：词元语言模型与扩散，以及 2026 年模型版图](../assets/music-generation.svg)

### 神经编解码词元上的语言模型(Token LM trên mã hóa codec thần kinh)

Meta của **MusicGen**(2023, MIT)及众多衍生模型,以文本或旋律嵌入为条件,自归预测 EnCodec 词元(32 kHz、4 个码本), tái sử dụng EnCodec 解码──参数 3 亿至 33 亿,是强基线,但超过 30 秒便力不从心──

**ACE-Step**(Open Source,40 tỷ số XL 于 2026 4月发布) sẽ mở rộng đến việc tạo ra bài hát hoàn chỉnh theo điều kiện của bài hát, là giải pháp gần nhất của cộng đồng Open Source Suno.

### 梅特征或潜变量上的扩散 (Tổ ra trên các chất tan chảy hoặc ẩn chứa)

**Stable Audio（2023）**Với**Stable Audio Open（2024）**Trong âm thanh nén để thực hiện sự lan rộng tiềm năng.

**AudioLDM / AudioLDM2**: áp dụng văn bản đến hình ảnh để thực hiện sự lan rộng tiềm năng văn bản đến âm thanh, quảng bá đến âm nhạc、音效与语音。

### 混合生产方案:Suno、Udio 与 Lyria(Hybrid (sản xuất)  Suno, Udio, Lyria)

权重不公开──可能采用自归编解码词元语言模型,加基于扩散的声码器,以及专门的人声、鼓点、旋律头──Suno v5(2026) theo ELO 1293 领先质量榜──Udio v4 增加局部重绘和分轨分离,低音、鼓、人声可单独下载──

### 评估(Học xét)

- **弗雷歇音频距离（Fréchet Audio Distance，FAD）。**Sử dụng VGGish hoặc PANN đặc điểm, đo lường tạo âm thanh với âm thanh thực được phân phối ở khoảng cách của tầng nhúng, càng thấp càng tốt.
- **音乐性（主观）。**Nhân loại Ưu tiên: Suno v5 以 ELO 1293 领先:
- **文本–音频对齐。**提示词与输出间的对比语言音频预训练(Công bằng ngôn ngữ-Audio Pretraining,CLAP) 分数──
- **音乐性伪影。**转场不合拍、人声乐句漂移、 hơn 30 giây sau cấu trúc bị mất.

## 2026 年模型版图(2026 mô hình bản đồ)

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

## 法律环境,20252026 年(Tình cảnh pháp lý (2025-2026))

- **Warner Music 与 Suno 和解。**金额 5 亿美元──WMG 现对Suno 上的AI形象模拟、音乐权利和用户生成曲目拥有监督权──UMG và Udio cũng đạt được thỏa thuận tương tự──
- **欧盟《人工智能法案》**Với**加州 SB 942**: phải tiết lộ AI sinh ra của âm nhạc.
- **Riffusion / MusicGen**Sử dụng MIT 许可, không có quy định hợp lý, nhưng cũng không cung cấp tiếng thương nhân.

Mô hình giao hàng an toàn:

1. 仅生成器乐(MusicGen、Stable Audio Open,MIT/CC0 输出)
2. Sử dụng API thương mại (Suno, Audio, ElevenLabs Music), từng lần tạo được giấy phép.
3. Trong việc tự học hoặc được ủy quyền trên các tập thể, hầu hết các doanh nghiệp cuối cùng chọn đường này.
4. Để tạo nội dung thêm nước ấn và dữ liệu.

```figure
sp-codec-tokens
```

## 动手实现(Construit It)

### 第 1 步:用 MusicGen 生成(Bước 1: tạo với MusicGen)

```python
from audiocraft.models import MusicGen
import torchaudio

model = MusicGen.get_pretrained("facebook/musicgen-small")
model.set_generation_params(duration=10)
wav = model.generate(["upbeat synthwave with driving drums, 128 BPM"])
torchaudio.save("out.wav", wav[0].cpu(), 32000)
```

3 loại:`small`(3 tỷ, tốc độ nhanh)`medium`(15 tỷ)`large`(33 tỷ) ❖验证 ý tưởng này có hiệu quả 时 nhỏ 已足够

### 第 2 步:旋律条件化(Bước 2: điều kiện âm thanh)

```python
melody, sr = torchaudio.load("humming.wav")
wav = model.generate_with_chroma(
    ["jazz piano cover"],
    melody.squeeze(),
    sr,
)
```

MusicGen-melody 接收色度图(Chromagram),保留曲调并替换音色,适合把这段旋律改成弦乐四重奏──

### 第 3 步:FAD 评估(Bước 3: Đánh giá FAD)

```python
from frechet_audio_distance import FrechetAudioDistance
fad = FrechetAudioDistance()

fad.get_fad_score("generated_folder/", "reference_folder/")
```

计算 VGGish 嵌入距离,适合流派级回归测试, nhưng không thể thay thế thực人听──

### 第 4 步:加入大语言模型音乐工作流(Bước 4: bổ sung vào dòng công việc LLM- âm nhạc)

结合第 78 课的思路:

```python
prompt = "Write a 30-second jazz loop. Describe the drums, bass, and piano voicing."
description = llm.complete(prompt)
music = musicgen.generate([description], duration=30)
```

## 实际应用( Sử dụng nó)

| 目标 | 技术栈 |
|------|-------|
| 器乐声音设计 | Stable Audio Open |
| 游戏 / 自适应音乐 | Google Lyria RealTime（闭源） |
| 带人声完整歌曲，商业 | 有明确许可的 Suno v5 或 Udio v4 |
| 带人声完整歌曲，开放 | ACE-Step XL 或 YuE |
| 短广告曲 | 以哼唱参考做旋律条件的 MusicGen |
| 音乐视频背景 | MusicGen 加 Stable Video Diffusion |

## 2026 年仍会进入生产问题(Thân thủng vẫn xuất khẩu vào năm 2026)

- **借提示词规避版权。**Taylor Swift 风格的歌曲:商业 Suno/Udio 已过此类请求,开放模型不会──需要自己的过列表──
- **超过 30 秒后的重复与漂移。**tự quay lại mô hình sẽ vòng lặp.
- **速度漂移。**模型会偏离每分钟拍数(Beats Per Minute,BPM) 』在提示词中标注 BPM,再用图书的 `beat_track`后置 选──
- **人声可懂度。**Suno biểu hiện xuất sắc, mở mô hình của từ ngữ thường含糊──歌词重要时,使用商业API或微调──
- **单声道输出。**Open model generate single voiceway or pseudo-quang hình âm thanh. Sử dụng đúng âm thanh quang hình tái xây dựng cải tiến, ví dụ như ezst、Cartesia's quang hình âm thanh mở rộng.

## 交付成果(Ship It)

保存为 `outputs/skill-music-designer.md`◊ cho âm nhạc sản xuất triển khai lựa chọn mô hình, phép chiến lược, thời gian và cấu trúc kế hoạch cũng như thông tin công bố.

## 练习(Các bài tập)

1. **简单。**运行 `code/main.py`Nó được tạo ra theo các biểu tượng ASCII và các dây được thực hiện với mô hình đập điểm, là mô hình đơn giản hóa của việc tạo nhạc.
2. **中等。**                                          `audiocraft`, dùng MusicGen-small 针对 4 种流派提示词生成 10 秒片段,对照参考流派集测量 FAD。
3. **困难。**Sử dụng ACE-Step (hoặc MusicGen-melody), với các âm thanh khác nhau để tạo ra ba biến thể cho cùng một旋律, tính toán và tương tự của các từ CLAP để xác định đối với nhau.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 弗雷歇音频距离（FAD） | 音频版 FID | 真实与生成音频嵌入分布之间的弗雷歇距离。 |
| 色度图（Chromagram） | 用音高表示旋律 | 每帧 12 维向量，是旋律条件输入。 |
| 分轨（Stems） | 乐器轨道 | 分离出的低音、鼓、人声、旋律 WAV。 |
| 局部重绘（Inpainting） | 重新生成某一段 | 遮蔽时间窗，让模型只重生成该处。 |
| 对比语言–音频预训练（CLAP） | 文本–音频版 CLIP | 对比式音频–文本嵌入，评估两者对齐。 |
| EnCodec | 音乐编解码器 | MusicGen 使用的 Meta 神经编解码器，32 kHz、4 个码本。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Copet 等（2023）：MusicGen 论文](https://arxiv.org/abs/2306.05284): mở tự quay lại
- [Evans 等（2024）：Stable Audio Open 论文](https://arxiv.org/abs/2407.14358): âm thanh thiết kế thông tin
- [ACE-Step 项目](https://github.com/ace-step/ACE-Step):2026 年 4 月推出的开放 40 亿参数完整歌曲生成器──
- [Suno v5 平台文档](https://suno.com): thương mại chất lượng hàng đầu.
- [AudioLDM2 论文](https://arxiv.org/abs/2308.05734): dùng cho âm nhạc và hiệu ứng âm thanh tiềm năng
- [WMG 与 Suno 和解报道](https://www.musicbusinessworldwide.com/warner-music-group-settles-with-suno-strikes-first-of-its-kind-deal-with-ai-song-generator/):2025 年 11 月的先例──
