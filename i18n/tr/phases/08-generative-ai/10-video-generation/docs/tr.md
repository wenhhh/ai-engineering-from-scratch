# Video Genreasyon

> 图像是二维张量,视频是三维张量──理论相同,计算却难 10 至 100 倍──OpenAI 的 Sora(2024年 2 月) bunu kanıtlamak mümkün──2026年,Veo 2、Kling 1.5、Runway Gen-3、Pika 2.0 和 WAN 2.2 已从文本交付 1080p 生产视频;开放权重技术(CogVideoX、HunyuanVideo、Mochi-1、WAN 2.2)则落后 12 个月──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 07（潜空间扩散），阶段 7 · 09（视觉 Transformer），阶段 8 · 06（DDPM）
**Time:** ~45 分钟

## 问题(Problem)

Bir bölüm 10 saniye,1080p、24fps  video içerir 240  1920×1080×3 像素, her bölüm yaklaşık 1.5 GB 原始データ──像素空間拡大不可行──你需要:

1. **时空压缩（Spatiotemporal Compression）。**Video'yu tek bir video olarak değil, zaman boşlukları için kodlamayı başlatmak için
2. **时间连贯性（Temporal Coherence）。**Birkaç saniye içinde  paylaşmak zorunda ∞ ışın ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞
3. **计算预算。**Aynı modelin büyüklüğü, video eğitimi görüntüden 10 ila 100 kat daha pahalı.
4. **条件控制（Conditioning）。**文本、图像(首)、音频或另一段视频──多数生产模型四者都接收──

 problem çözme yapı zaman boşluklarının**扩散 Transformer（Diffusion Transformer，DiT）**,大型(提示词、描述、视频) DATAKATET ÜN TRENING── 扩散损失 第06 课与相同──

## 概念(Konsep)

![视频扩散：切分图块、DiT、解码](../assets/video-generation.svg)

### Çekmek için.

3D VAE 编码视频,学习时空压缩──潜变量形为 `[T_latent, H_latent, W_latent, C_latent]`△ 切成大小为 △`[t_p, h_p, w_p]`图块──Sora 类模型使用 `t_p = 1`(逐图块) veya `t_p = 2`(每两) ⋅10秒 1080p video sıkıştırılması yaklaşık 20.000 ila 100.000 个图块──

### 时空 DiT(Spatiotemporal DiT)

Transformer 处理展平的图块序列──每个块有三维位置嵌入(时间 + y + x)──注意力通常分解为:

- **空间注意力（Spatial Attention）**: Her içi bir parça arasında
- **时间注意力（Temporal Attention）**: Aynı uzay konumunun arasına geçmek
- **完整三维注意力（Full 3D Attention）**: 16 ila 100 kat pahalı, sadece düşük çözünürlük veya araştırma için kullanılır.

### 文本条件(Messin koşullandırması)

通过大型文本编码器做交叉注意力(Sora T5-XXL,CogVideoX-5B da T5-XXL ile kullanılır)。长提示词很重要:Sora 训练集由 GPT 生成密集重描述,平均每片段 200 词元(Token)。

### 训练(Eğitim)

Zaman içinde değişkenlerde standart yayılma kaybı kullanmak.

## 2026 yıl üretim planı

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

Opening Power Weight Reduce                                                                                                                                                                                                                                                           

```figure
video-diffusion-denoise
```

## 动手实现(Build It)

`code/main.py`模拟核心时空 DiT 思路:切分小型合成视频的图块,添加逐图块位置嵌入,用图块间的变压器 式注意对整个序列进行噪音――无需 numpy,纯 Python――我们展示,即使一维中,只要相邻图块共享进行噪音机和位置嵌入,也会出现时间连贯性――

### 第 1 步:切分合成一维视频(Adım 1: sentetik 1D "video" yapıştır)

```python
def make_video(T_frames=8, rng=None):
    # a "video" is a sequence of 1-D values following a smooth trajectory
    base = rng.gauss(0, 1)
    return [base + 0.3 * t + rng.gauss(0, 0.1) for t in range(T_frames)]
```

### 第 2 步:逐位置嵌入(Adım 2: çerçeve başına konum yerleştirme)

```python
def pos_embed(t, dim):
    return sinusoidal(t, dim)
```

### 第 3 步:去噪器看完整序列(Adım 3: denoiser tüm dizini görür)

微型网络不独立去噪,而是拼音全部值和位置嵌入,联合预测所有的噪

### 第 4 步:时间连贯性测试(Adım 4: Zamanlı tutarlılık testi)

訓練後采样一段视频,测量间差值──若模型学到时间结构,差值应比独立采样每更小──

## 常见陷(Şeytanlar)

- **独立逐帧采样导致闪烁（Flicker）。**Her görüntü, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses, ses
- **朴素三维注意力导致内存不足（Out of Memory，OOM）。**10 saniye 1080p  potansiyel değişkenliğin tam üç boyutunda dikkat, binlerce milyar kez çalıştırılmalıdır.
- **数据描述比规模更重要。**Sora göre önceki yazı için en önemli yükseltme, yaklaşık 10 katın ayrıntılı bir açıklama eğitimi kullanmaktır.
- **首帧条件（First-frame Conditioning）。**Çoğu üretim modeli de ilk olarak resim alıyor, yani bu değişimi içerir.
- **物理漂移（Physics Drift）。**长片段(>10s) 会积累细微不一致──滑动窗口生成加关键定有帮助──

## 实际应用(Use It)

| 用途 | 2026 年选择 |
|----------|-----------|
| 最高质量托管文生视频 | Veo 3 或 Sora |
| 镜头可控的电影效果 | Runway Gen-3 配运动画笔 |
| 跨片段角色一致性 | Pika 2.0 或 Kling 2.1 |
| 开放权重，快速微调 | WAN 2.2 + LoRA |
| 图生视频（Image-to-Video，I2V） | WAN 2.2-I2V、Kling 2.1 I2V 或 Runway |
| 音频驱动视频口型同步 | Veo 3（原生音频）或专用口型同步模型 |
| 视频编辑 | Runway Act-Two、Kling Motion Brush、Flux-Kontext（静帧） |

Aynı kalite altında, 2024'ten 2026'ya kadar video maliyetleri 20 kat daha az düşecek.

## 交付成果(Gemiş Yap)

保存 `outputs/skill-video-brief.md`◊技能接收视频需求简报(时长、宽高比、风格、镜头规划、主体一致性、音频),输出:模型与托管、提示词结构(镜头语言、主体描述、运动描述) 、种子与复现方案、逐质检查清单──

## 练习(Eğitimler)

1. **简单。**- Evet .`code/main.py`Ortalama değer: (a) 独立逐采样、(b) 联合序列采样间差值──报告差值均值与方差──
2. **中等。**加入首条件:将第 0 固定为给定值,采样其余──测定值如何传播──
3. **困难。**HuggingFace difüserleri kullanılarak yerel GPU'da CogVideoX-2B kullanılıyor.

## 关键术语(Key Terms)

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

## 生产说明:视频潜变量受内存带宽限制(Prodüksiyon notu: video latenti hafıza bant genişliği sorunu)

10 saniye 1080p、24 fps 片段为 240  × 1920 × 1080 × 3 ≈ 1.5 GB 原始像素──经过 4 倍视频 VAE 压缩(`2 × spatial × 2 × temporal`), her istek potansiyel değişim yaklaşık 100 MB¬,批大小 1、运行时空 DiT 30 步,每步通过高带宽内存(High Bandwidth Memory,HBM) taşıma yaklaşık 3 GB,瓶是内存带宽而非浮点运算量。

Üç üretim düzenlemesi programı doğrudan üretim önerisi literatürünün önerisi bölümlerinden gelir:

- **DiT 张量并行（Tensor Parallelism，TP）。**文生视频模型通常 ≥10B 参数──4 张 H100 上 TP=4 很常见;405B 级模型使用流水线并行──PP) =2 × TP=2──在触及全规约──All-reduce)瓶前,每步延迟随 TP 大致线性下降──
- **帧批处理即连续批处理（Continuous Batching）。**Çıkışlı pencereler oluşturulmasına izin verirken, yapılabilir çalışma modülü: return`t-1`时开始染`t+1`- Evet.
- **片段级预填充缓存（Prefill Cache）。**图生视频的首条件类似LLM 提示词预填充,计算一次,跨时间解码过程重复使用,本质是视频的关键值缓存(KV-cache) ⋅

## 延伸阅读(Daha Fazla Okumak)

- [Brooks 等（2024）：作为世界模拟器的视频生成模型（Video generation models as world simulators）](https://openai.com/index/video-generation-models-as-world-simulators/)Sorayla ilgili teknik rapor:
- [Yang 等（2024）：CogVideoX：采用专家 Transformer 的文生视频扩散模型（CogVideoX: Text-to-Video Diffusion Models with An Expert Transformer）](https://arxiv.org/abs/2408.06072)- Evet.
- [Kong 等（2024）：HunyuanVideo：大型视频生成模型的系统框架（HunyuanVideo: A Systematic Framework for Large Video Generative Models）](https://arxiv.org/abs/2412.03603)- Hunyuan Video.
- [Genmo（2024）：Mochi 1 预览版模型卡（Mochi 1 preview model card）](https://huggingface.co/genmo/mochi-1-preview)Mochi-1:
- [Alibaba（2025）：WAN 2.2](https://wanvideo.io/):2025 yılının en gelişmiş açık modeli
- [Ho、Salimans、Gritsenko 等（2022）：视频扩散模型（Video Diffusion Models）](https://arxiv.org/abs/2204.03458)Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıklama: Açıkça: Açık
- [Blattmann 等（2023）：对齐你的潜变量（Align your Latents，Video LDM）](https://arxiv.org/abs/2304.08818):Stable Video Diffusion'ın Önceki İçeriği
