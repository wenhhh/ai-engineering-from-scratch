# 视频生成(视频生成)

> 图像是二维张量,视频是三维张量.理论相同,计算却难 10 至 100 倍.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 07（潜空间扩散），阶段 7 · 09（视觉 Transformer），阶段 8 · 06（DDPM）
**Time:** ~45 分钟

## 问题问题问题

一段 10秒、1080p、24fps 视频包含 240  1920×1080×3 像素,每段约1.5GB 原始数据──像素空间扩散不可行──你需要:

1. **时空压缩（Spatiotemporal Compression）。**将视频而不是单个编码为时空图块序列的变分自编码器
2. **时间连贯性（Temporal Coherence）。**网络必须建立运动――
3. **计算预算。**相同的模型大小下,视频训练比图像昂贵10至100倍.
4. **条件控制（Conditioning）。**文本、图像(首)、音频或另一段视频──多数生产模型四者都接收────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────

解决问题的架构是对时空图块的作用**扩散 Transformer（Diffusion Transformer，DiT）**广播损失与第06课相同的.

## 概念:概念

![视频扩散：切分图块、DiT、解码](../assets/video-generation.svg)

### 切分图块(补丁)

用3D VAE编码视频,学习时空缩减.潜变量形状为`[T_latent, H_latent, W_latent, C_latent]`切成大小为`[t_p, h_p, w_p]`图块──Sora 类模型使用 `t_p = 1`子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子,子`t_p = 2`视频压缩为约20,000至100,000个图片.

### 时空 空间时间 时间

变压器 处理展平的图块序列──每块有三维位置嵌入在时间+y+x)──注意力通常分解为:

- **空间注意力（Spatial Attention）**它们是每一个内部图块之间.
- **时间注意力（Temporal Attention）**跨之间:同一空间位置的跨之间.
- **完整三维注意力（Full 3D Attention）**价格高于16至100倍,仅用于低分辨率或研究.

### 文本条件(文本条件)

通过大型文本编码器做交叉注意力(Sora 用T5-XXL,CogVideoX-5B 也用T5-XXL) ・・・长提示词很重要:Sora 训练集由GPT 生成密集重描述,平均每片段 200 词元(Token) ・・・

### 训练(训练)

在时空潜变量上使用标准扩散损失 (e 或 v 预测) DATA:网络视频、约100M 精选片段、合成文本描述──计算:小型研究运行也需要10,000以上的GPU 小时;Sora规模超过100,000──

## 2026年生产格局 (生产景观2026年)

| 模型 | 日期 | 最长时长 | 最高分辨率 | 开放权重？ | 特点 |
|-------|------|--------------|---------|---------------|---------|
| Sora（OpenAI） | 2024-02 | 60s | 1080p | 否 | 首个大规模展现世界模拟器特性的模型 |
| Sora Turbo | 2024-12 | 20s | 1080p | 否 | 生产 Sora，推理快 5 倍 |
| Veo 2（Google） | 2024-12 | 8s | 4K | 否 | 2025 年质量与物理效果最佳 |
| Veo 3 | 2025 Q3 | 15s | 4K | 否 | 原生音频，更强镜头控制 |
| Kling 1.5 / 2.1（快手） | 2024-2025 | 10s | 1080p | 否 | 2025 年第一季度人体运动最佳 |
| Runway Gen-3 Alpha | 2024-06 | 10s | 768p | 否 | 上层配备专业视频工具 |
| Pika 2.0 | 2024-10 | 5s | 1080p | 否 | 角色一致性最强 |
| CogVideoX（THUDM） | 2024 | 10s | 720p | 是（2B、5B） | 首个开放 5B 规模视频模型 |
| HunyuanVideo（腾讯） | 2024-12 | 5s | 720p | 是（13B） | 2024 年底最先进开放模型 |
| Mochi-1（Genmo） | 2024-10 | 5.4s | 480p | 是（10B） | 许可证最宽松 |
| WAN 2.2（阿里巴巴） | 2025-07 | 5s | 720p | 是 | 2025 年中最强开放模型 |

开放权重缩小差距的速度比图像领域更快:到2026年中,HunyuanVideo + WAN 2.2 LoRA 已支大多数开源工作流――

```figure
video-diffusion-denoise
```

## 动手实现(建立它)

`code/main.py`模拟核心时空 DiT 思路:切分小型合成视频的图块,添加逐个图块位置嵌入,使用图块间的变压器 式注意整个序列去噪音――无需编号,纯 Python――我们展示,即使在一维中,只要相邻的图块共享去噪音器和位置嵌入,也会出现时间连贯性――

### 第1步:切分合成一维视频(第一步:修补一个合成1D视频)

```python
def make_video(T_frames=8, rng=None):
    # a "video" is a sequence of 1-D values following a smooth trajectory
    base = rng.gauss(0, 1)
    return [base + 0.3 * t + rng.gauss(0, 0.1) for t in range(T_frames)]
```

### 第2步:逐位置嵌入(步骤2:每框的位置嵌入)

```python
def pos_embed(t, dim):
    return sinusoidal(t, dim)
```

### 第3步:去噪器看完整序列(步骤3:指标符看到整个序列)

微型网络不独立去噪音每,而是拼拼全部值和位置嵌入,联合预测所有的噪音.

### 第4步:时间连贯性测试 (步骤4:时间连贯性测试)

训练后采样一段视频,测量间差值──若模型学到时间结构,差值应比独立采样每更小──

## 常见陷 (陷)

- **独立逐帧采样导致闪烁（Flicker）。**视频传播通过注意力或共享噪音合来解决
- **朴素三维注意力导致内存不足（Out of Memory，OOM）。**需要数亿次运算. 分成空间和时间的注意力.
- **数据描述比规模更重要。**对于前作的主要升级是使用大约详细的10倍的描述训练 (GPT-4 重新标注片段) ⋅OpenAI技术报告对此有明确说明──
- **首帧条件（First-frame Conditioning）。**多数生产模型也作为首接收图像,即图生视频模式;训练包含此变体.
- **物理漂移（Physics Drift）。**长片段(>10s) 会积累细微不一致──滑动窗口生成加关键定有帮助──

## 实际应用 (使用它)

| 用途 | 2026 年选择 |
|----------|-----------|
| 最高质量托管文生视频 | Veo 3 或 Sora |
| 镜头可控的电影效果 | Runway Gen-3 配运动画笔 |
| 跨片段角色一致性 | Pika 2.0 或 Kling 2.1 |
| 开放权重，快速微调 | WAN 2.2 + LoRA |
| 图生视频（Image-to-Video，I2V） | WAN 2.2-I2V、Kling 2.1 I2V 或 Runway |
| 音频驱动视频口型同步 | Veo 3（原生音频）或专用口型同步模型 |
| 视频编辑 | Runway Act-Two、Kling Motion Brush、Flux-Kontext（静帧） |

在2024年至2026年间,每秒视频成本下降了20倍.

## 交付成果(发送它)

保存`outputs/skill-video-brief.md`△技能接收视频需求简报(时长、宽高比、风格、镜头规划、主体一致性、音频),输出:模型与托管、提示词结构(镜头语言、主体描述、运动描述) 、种子与复现方案、逐质量检查清单――

## 练习(练习)

1. **简单。**在`code/main.py`中比较 (a) 独立逐采样、(b) 联合序列采样间差值──报告差值均值与差差──
2. **中等。**加入首条件:将第0 固定为给定值,采样其余──测量固定值如何传播──
3. **困难。**用HuggingFace扩散器在本地GPU运行CogVideoX-2B──为6秒 720p片段计时20步推理,剖析时空注意力以找到瓶──

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 视频 VAE（Video VAE） | “三维 VAE” | 将 `(T, H, W, C)` 压缩为时空潜变量的编码器。 |
| 图块（Patches） | “词元” | 潜变量中固定大小的三维块，作为 DiT 输入。 |
| 分解注意力（Factorized Attention） | “空间加时间” | 先在空间做注意力，再在时间做，跳过完整三维注意力。 |
| 图生视频（Image-to-Video，I2V） | “让这张照片动起来” | 模型接收图像和文本，输出从该图像开始的视频。 |
| 关键帧条件（Keyframe Conditioning） | “锚定帧” | 固定特定帧以控制视频变化过程。 |
| 运动画笔（Motion Brush） | “方向提示” | 用户在图像上绘制运动向量的界面输入。 |
| 重描述（Re-captioning） | “密集描述” | 用大语言模型（LLM）为训练片段重新标注详细提示词。 |
| 闪烁（Flicker） | “时间伪影” | 帧间不一致，通过耦合去噪修复。 |

## 生产说明:视频潜变量受内存带宽限制

10秒 1080p、24fps 片段为 240  × 1920 × 1080 × 3 ≈ 1.5 GB 原始像素──经过4倍视频 VAE 压缩(`2 × spatial × 2 × temporal`),每请求潜变量约100MB──批大小1、运行时空DiT 30 步,每步通过高带宽内存(高带宽内存,HBM) 搬运约3GB,瓶是内存带宽而非浮点运算量──

三个生产调节项目直接来自生产推理文献的推理章节:

- **DiT 张量并行（Tensor Parallelism，TP）。**文生视频模型通常≥10B参数──4张H100上TP=4 很常见;405B级模型使用流水线并行──PP=2 ×TP=2──在触及全规约──全减) 瓶前,每步延迟随TP 大致线性下降──
- **帧批处理即连续批处理（Continuous Batching）。**生成时视频概念由注意力连接的一批.`t-1`时开始染`t+1`,我知道.
- **片段级预填充缓存（Prefill Cache）。**图生视频的首条件类似于LLM提示词预填充,计算一次,跨时间解码过程复用,本质是视频的关键值缓存(KV-缓存) ⋅

## 延伸阅读(进一步阅读)

- [Brooks 等（2024）：作为世界模拟器的视频生成模型（Video generation models as world simulators）](https://openai.com/index/video-generation-models-as-world-simulators/)技术报告:
- [Yang 等（2024）：CogVideoX：采用专家 Transformer 的文生视频扩散模型（CogVideoX: Text-to-Video Diffusion Models with An Expert Transformer）](https://arxiv.org/abs/2408.06072)们都在着.
- [Kong 等（2024）：HunyuanVideo：大型视频生成模型的系统框架（HunyuanVideo: A Systematic Framework for Large Video Generative Models）](https://arxiv.org/abs/2412.03603)们都在着.
- [Genmo（2024）：Mochi 1 预览版模型卡（Mochi 1 preview model card）](https://huggingface.co/genmo/mochi-1-preview),我还没有说过.
- [Alibaba（2025）：WAN 2.2](https://wanvideo.io/):2025年中最先进的开放模型.
- [Ho、Salimans、Gritsenko 等（2022）：视频扩散模型（Video Diffusion Models）](https://arxiv.org/abs/2204.03458)开创性视频传播论文
- [Blattmann 等（2023）：对齐你的潜变量（Align your Latents，Video LDM）](https://arxiv.org/abs/2304.08818)视频传播的前身
