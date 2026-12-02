# 视频语言模型:时间词元与定位(Video-Language Models: Zamanlı Token ve Yerleşim)

> Video-LLaMA, Zhang 等人,2023 yılının Haziran ayında) ilk video-Laudio büyük dil modeli ile video-Laudio birleştirildi. VideoChat ve Video-LLaVA bu modeli genişletti. 2025 yılına kadar, Qwen2.5 VL'nin zamanları ZZ-RoPE Zamanı ile uzlaştırıldı.

**Type:** Build
**Languages:** Python（标准库，帧采样器 + 时间定位评估器）, TypeScript
**Prerequisites:** 阶段 12 · 08（LLaVA-OneVision）
**Time:** ~180 分钟

## 学习目标(Eğitim hedefleri)

- 解释为什么时间位置编码视觉编码器视频视觉语言模型 (VLM) performansını etkilemesine bağımsız olarak kodlanabilir.
- Saniye başına kelime sayısı ve konum doğruluğu oranı açısından, ortalama ≠ hareket ≠ oran ve olay                                                                                                                                                                                                                                                  
- 描述每片段 Q-former(Video-LLaMA) 逐池化(Video-LLaVA) 和逐词元时间对齐 M-RoPE(Qwen2.5-VL) 的设计──
- 列出四个视频基准:VideoMME、TempCompass、EgoSchema、Video-MMMU。

## 问题(Problem)

30 FPS'nin 1 dakikalık videolarında 1800 ── hesaplanan 196 个视觉词元按每;; 224 分辨率 ViT-B), toplam 352k 词元, 2024 yılında herhangi bir LLM'nin üst aşağı yazılı uzunluğu üzerinde.

Üç tane kısaltma stratejisi var:

1. Ürünler için 1-8 FPS seçeneğine göre
2. Her bir görüntü blok sözcüğü için güçlü bir kümeleme yapılır.
3. 通过 Q-former 压缩,将16 片段作为输入,输出64 个词元──

Her türlü ağırlık farklıdır. Zaman kaybı, boşluk kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zaman kaybı, zamanı, zaman kaybı, zamanı, zaman kaybı, zamanı, zaman kaybı, zamanı, zaman kaybı, zamanı, zamanı, zaman kaybı, zamanı, zamanı, zamanı, zamanı, zamanı, zamanı, zamanı, zamanı, zamanı var.

时间位置编码是另一个维度:模型如何知道第5 在第6 之前?选项包括简单一维时间旋转位置编码(RoPE,Video-LLaMA) 、学习式时间嵌入(Video-LLaVA) 和时间对齐 M-RoPE(Qwen2.5-VL,完整三维) 👇

## 概念(Konsep)

### Video-LLaMA: 每片段 Q-former + 音频分支(Video-LLaMA: Video-LLaMA: Q-former per clip + audio branch)

Video-LLaMA(2023) ilk açılış videosu LLM.

- E2 FPS 采样 16 片段 ((即 8 秒) ⋅
- 逐 ViT 特征 -> 在全部 16 上执行交叉注意力视频 Q-former -> 32 个可学习查询 -> LLM。
- Ve sonra da bir video yayınladık.

优势:视听联合推理──弱点:片段长度固定,不支持任意时间定位──

### VideoChat & Video-LLaVA(VideoChat & Video-LLaVA)

VideoChat Video-LLaMA'nın düşüncelerini korudu, ancak ses seslerini kaldırdı ve yapılandırmayı basitleştirdi.

两者都无法处理长视频, hepsi 8-16 系统──

### Qwen2.5-VL & time对齐 M-RoPE(Qwen2.5-VL ve zaman uyumlu M-RoPE)

Qwen2.5-VL, Qwen2-VL'nin M-RoPE'sini korudu, çok modoldur döner pozisyonu yerleştirildi, çok modoldur döner pozisyonu yerleştirildi),并将其时间轴与绝对时间对齐齐.

Basit zamanlı yerleşimden önemli farklar:

- İstifadesi: Absolute Time, Not Index.
- 按词元旋转,而非按片段──每个视觉词元根据自己的时间独立旋转──
- 兼容动态率──如果这里按2 FPS、那里按4 FPS 采样,时间对齐 M-RoPE 原生支持这种不均间隔──

时间对齐 M-RoPE 支持猫在几秒跳起? Bu tür sorular模型可以输出在 4.2秒──视频-LLaMA sadece 片段开头──

### 采样策略(Kadre örnekleme stratejileri)

均采样: ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎ ︎

动态率(Dynamic FPS): 动态率: 动态率: 动态率: 动态率: 动态率: 动态率: 动态率: 动态率: 动态率: 动态率: 动态率: 动态率: 动态率: 动态率: 动态率: 动态率: 动态率: 动态率: 动态率: 动态率: 动态率: 动态率: 动态率: 动态率: 动态率: 动态率: 动态率: 动态率: 动态率: 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态 动态

事件驱动:运行轻量检测器, 动作发生处增加采样──VideoAgent 使用该方式──

关键 + 上下文: 在镜头边界及其相邻的若干采样──用于电影类内容──

### 逐池化 (Ram başına yüzme)

1 FPS ⋅ 576 ⋅ sözcük hesaplama,5 分片段 ⋅ 172.800 ⋅ sözcük ⋅ Bu, Qwen2.5-VL-72B'nin 128k ⋅ 下文inden fazlasını yapar, bu nedenle önce  率 azaltmak veya  ⋅ sözcük için birikim yapmak gerekir.

3x3 双线性池化 her  词元'a kadar azalır -> 5 分共 19,200 词元── bu çoğu görevin uygun kesintisi noktaları──

空间细节较不重要智能体工作流,可使用更强的池化(6x6 -> 每 16个词元) ⋅

### dört video standartı)

- VideoMME:全面的视频理解,覆盖短、中、长视频──
- TempCompass:细粒度时间推理, 之前 / 后问题──
- EgoSchema:长时域第一人称视频──
- Video-MMMU:多模态、多学科视频问题──

完整的视频 VLM 评估应覆盖四者──它们强调不同维度:TempCompass 专注顺序,EgoSchema 专注 3+ 分钟推理,VideoMME 跨越多种时长──

### 定位输出格式(Düzeltme çıkış biçimleri)

时间定位的输出格式:

- Özgürlük: 猫大約4秒跳起──易解,但不精确──
-  Yapılandırılmış JSON:`{"event": "jump", "start": 4.1, "end": 4.3}`Bu tür eğitim için 2,5 VL
- 基于词元:特殊的 `<time>4.1</time>`词元与答案交错──部分视频模型采用这种方式;而 Qwen2.5 VL ise M-RoPE 位置 ID'de zaman kodunu kullanır ve metin veya JSON 形式作答──

基于词元的格式对下游使用最准确──Qwen2.5-VL'nin JSON 输出格式可以直接解析──

### 2026 yılın en iyi uygulamaları

2026 yılının videoları için:

- 编码器:SigLIP 2 或原生分辨率 ViT, ve LLM 中配合时间对齐 M-RoPE(Qwen2.5-VL) ⋅
- 采样:动态率(根据运动选择 1-4), set up maksimum 数上限──
- 逐池化:3x3 双线性──
- 输出:包含时间和事件字段的结构化 JSON。
- 基准: VideoMME + TempCompass ile genel görev;长时域用 EgoSchema。

```figure
video-temporal-patches
```

## 动手使用(Yap)

`code/main.py`包含:

- 均与动态 率采采器──
-  simplification time position assessment:  real mark  events and model output,                                                                                                                                                                                                                                                      
- Video-LLaMA ((16 ,Q-eski) 、Video-LLaVA ((8 ,MLP) 、Qwen2.5-VL(动态率 + 时间对齐 M-RoPE) ⋅

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-video-vlm-frame-planner.md`△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                                                                

## 练习(Eğitimler)

1. 对于 3 分钟演示,选择均还是动态率采样──用词元数论证──

2. Zamanla M-RoPE'ye göre hangi basit zamanlı yerleşim şeması yeteneklerini artırıyor?

3. 编写 VLM 可以学习输出时间定位 JSON 模式──包含错误情况──

4. Video-LLaVA bölüm 3. Projection Pre Pre对齐── Neden görüntü kodlayıcı ve video kodlayıcıları ayırmak için daha iyi bir eğitim?

5. VideoMME'ye göre, 2026 yılına kadar, en güçlü açık model ile en güçlü özel model arasındaki fark nedir? Bunlardan ne kadarı temel LLM ölçeğine değil, zaman kodlamaya bağlıdır?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 时间定位（Temporal grounding） | “带时间定位的答案” | VLM 输出事件发生的具体时间戳范围 |
| 时间对齐 M-RoPE（Time-aligned M-RoPE） | “TMRoPE” | 时间轴跟随绝对时间戳的三维旋转位置编码；Qwen2.5-VL 将其用于视频，Qwen2.5-Omni 将其音视频形式命名为 TMRoPE |
| 动态帧率（Dynamic FPS） | “运动感知采样” | 高运动片段采更多帧，静态片段采更少帧 |
| 帧池化（Frame pooling） | “逐帧空间压缩” | 在进入 LLM 前，通过双线性插值减少每帧图像块 |
| 视频 Q-former（Video Q-former） | “片段压缩器” | 将 N 帧映射为 K 个可学习查询的交叉注意力瓶颈 |
| VideoMME | “视频基准” | 全面的短、中、长视频基准，包含 2500+ 个样本 |

## 延伸阅读(Daha Fazla Okumak)

- [Zhang 等人：Video-LLaMA（arXiv:2306.02858）](https://arxiv.org/abs/2306.02858)
- [Li 等人：VideoChat（arXiv:2305.06355）](https://arxiv.org/abs/2305.06355)
- [Lin 等人：Video-LLaVA（arXiv:2311.10122）](https://arxiv.org/abs/2311.10122)
- [Qwen 团队：Qwen2.5-VL（arXiv:2502.13923）](https://arxiv.org/abs/2502.13923)
- [Lin 等人：VILA-1.5（arXiv:2312.07533）](https://arxiv.org/abs/2312.07533)
