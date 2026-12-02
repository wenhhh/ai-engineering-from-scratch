# Qwen-VL 家族与动态率视频(Qwen-VL Aile ve Dinamik-FPS Video)

> Qwen-VL ailesi Qwen-VL'yi içerir.2023) ✓Qwen2-VL ✓2024) ✓Qwen2.5-VL ✓2025) ✓Qwen3-VL ✓2025, 2026 yılının en etkili açık görsel dil modelleri dizisi. Her nesil kararlı bir yapı seçimi yapmıştır.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，M-RoPE 编码器 + 动态 FPS 采样器）
**Prerequisites:** 阶段 12 · 06（分块打包，Patch-n'-pack）
**Time:** ~120 分钟

## 学习目标(Eğitim hedefleri)

- 計算 M-RoPE'nin üç aksanı döner, zamanı, yüksekliği, genişliği, neden bu üç aksanın eksikliği gerektiğini açıklıyor.
- Video Seçim Hızlılık  Rate (Dynamic FPS)
- 順序表示 Qwen-VL'nin dört nesil yükseltmeleri ve kendi kendine getiren yetenekleri
- 接入 Qwen2.5 VL 式 JSON 智能体输出格式, VLM 回答中解析结构化工具调用──

## 问题(Problem)

Qwen-VL, 2023 yılının Ağustos ayında yayımlandı, doğrudan LLaVA-1.5 ve BLIP-2 olarak yayınlandı.

Çözüm:LLaVA-1.5  336x336'da çalışmaktadır, fotoğraflara uygun, ancak Çin'de gönderilen veya yoğun elektronik tablo kesimleri üzerinde başarısızdır.

Video-LLaMA 堆叠逐编码器,再送入LLM──短片适合,但不适合时间轴本身就是信号的多钟视频──Qwen 团队希望单个编码器理解时间──

Strukturel output:LLaVA 输出自由文本,而智能体需要 JSON──Qwen-VL 显式 JSON 输出格式训练,包括作为文本的边界框坐标──

Qwen-VL Her nesil bu üç yönden biriyle genişliyor.

## 概念(Konsep)

### Qwen-VL(2023年 8月)(Qwen-VL (Avgust 2023))

İlk generasyon OpenCLIP ViT-bigG/14 编码器(2.5B 参数) 兼容 LLama'nın Q-Former(1 步、256 查询) ve Qwen-7B 基座──贡献包括:

- 448x448 çözünürlük, VLM'de en gelişmiş seviyede.
- 猫位于 <box>(112, 204), (280, 344)</box>──
- Baştan beri Çin + İngilizce çok dilli eğitimler kullanılıyor.

O zamanlar temel performans:英语可与 GPT-4V 竞争,中文领先──依据关联监督是真正亮点──

### Qwen2-VL(2024 yıl 9 月):M-RoPE 与原生分辨率(Qwen2-VL (Eylül 2024)  M-RoPE ve yerli çözünürlük)

Qwen2-VL UZ原生動态分辨率 ViT 编码器取代固定分辨率 + Q-Former 系统── Ana değişim:

- H、W ı kabul edebilirsiniz 28 整除的任意图像(图像块 14,空间合并 2 倍) ・1120x672 图像(40x24 合并图像块) üretmek 960 个视觉词元──无需缩放、分块或缩略图──
- M-RoPE(多模态 RoPE) ・・・ her sözcüğ taşıta üç维位置 (t, h, w),而非一维──图像 t=0,视频 t = frame_index──RoPE 按每轴频旋转查询/键向量,无需位置嵌入表──
- MLP 投影器──去掉 Q-Former,对合并后的图像块词元使用两层 MLP──
- 动态 FPS 视频──默认按1-2 FPS 采样,但模型接受任意数──

Sonuç:Qwen2-VL-7B birkaç modoldaki temel seviyede GPT-4o 水平'e ulaştı ve DOCVQA'nın üzerinde onu aştı.

### Qwen2.5-VL(2025年 2月):动态 FPS + 绝对时间(Qwen2.5-VL (Şubat 2025)  dinamik FPS + mutlak zaman)

Qwen2.5 VL                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         

- 位置 ID 中的绝对时间 (Position ID'lerde mutlak zaman)   0、1、2......),M-RoPE'nin zaman akışı doğrudan gerçek zamanla karşı karşıya, bu nedenle iki  ID arasındaki间隔即对应它们的相隔秒数── 0:04'te,猫跳起来──  无需额外文本词元承载时间, bu nedenle bu kodla dizi uzunluğu artmaz──
- 动态 FPS──缓慢画面使用 1 FPS,动作使用 4+ FPS──由用户或训练者选择,M-RoPE 随之适配──
- ViT  pencerede dikkat (Vitro) ◊ Space attention limit in window (Vitro) ◊ Block (Bitro) ◊ Window (Bitro) ◊ Window (Bitro) ◊ Window (Bitro) ◊ Window (Bitro) ◊ Window (Bitro) ◊ Window (Bitro) ◊ Window (Bitro) ◊ Window (Bitro) ◊ Window (Bitro) ◊ Window (Bitro) ◊ Window (Bitro) ◊ Window (Bitro) ◊ Window (Bitro) ◊ Window (Bitro) ◊ Window (Bitro) ◊ Window (Bitro) ◊ Window (Bitro) ◊ Window (Bitro) ◊ Window (Bitro) ◊ Window (Bitro) ◊ Window (Bitro) ◊ Window (Bitro) ◊ Window (Bitro) ◊ Window (Bitro) ◊) ◊
- 显式 JSON 输出格式──使用工具调用数据训练:{\"üçüm\": \"klik\", \"harakter\": [380, 220]}──开箱即可用于智能体──
- MRoPE-v2  küçültülmüştür.

基准方面:Qwen2.5-VL-72B on the majority video 基准上超过GPT-4o, dosyada Gemini 2.0 水平,并创下开放模型 GUI 根据关联最佳水平(ScreenSpot 准确率 84%,GPT-4o 为 38%)

### Qwen3-VL(2025年 11月)(Qwen3-VL (Nüyevar 2025))

Qwen3-VL, yeniden yapılandırılmak yerine, daha büyük LLM 骨干网络 (Qwen3-72B) ̊ genişletilmiş eğitim verileri, daha iyi OCR'ler, ve Qwen3 düşünce modeli getiren daha güçlü düşünceleridir.

Bu tarayın sonucu şu: 2025 yılına kadar, Qwen-VL yapıları sabitleştirilmiştir.

### M-RoPE 的数学形式(M-RoPE matematik olarak)

经典 RoPE 使用成对坐标,按位置 `m`旋转维度为 `d`Soru sormak`q`- ...

```math
\begin{aligned}
q_{\text{rot}}[2i] &= q[2i] \cos(m \theta_i) - q[2i+1] \sin(m \theta_i) \\
q_{\text{rot}}[2i+1] &= q[2i] \sin(m \theta_i) + q[2i+1] \cos(m \theta_i) \\
\theta_i &= 10000^{-2i/d}
\end{aligned}
```

M-RoPE'nin gizli boyutları üç bölüme ayrılmış olacak.`d = 96`, zaman, yükseklik, genişlik, 32 boyutları bölgeye ayırmak, her bölge kendi aksanının konumuna göre dönmek, konum (t=5, h=10, w=20)`R_t(5)`- Evet.`R_h(10)`- Evet.`R_w(20)`Dönüşüm.

文本词元使用 `t = text_index, h = 0, w = 0`(或某种归一化选择)保持兼容; 视频使用 `t = frame_time, h = row, w = col`;单张图像使用 `t = 0`- Evet.

优势是相同的位置编码无需分支代码或不同位置表,就能处理文本、图像和视频──

### 动态 FPS 采样逻辑(Dynamic-FPS örnekleme mantığı)

给定时长为 `T`秒的视频,以及目标词元预算 `B`- ...

1. 计算可承担最大 FPS:`fps_max = B / (T * tokens_per_frame)`- Evet.
2. - Evet .`{1, 2, 4, 8}`选择满足  Seçim`fps <= fps_max`Hedef FPS:
3. Eğer hareket daha fazla ise, daha yüksek FPS seçin.
4. Seçilen FPS 均采样, her 以秒单位时间设置其M-RoPE 时间 ID──

Qwen2.5 VL                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `fps`参数控制──60 秒动作片段,4 FPS, her  81 词元 = 19440 词元,32k 上下文可以容纳──

### 结构化智能体输出(Strukturlandırılmış ajan çıkışı)

Qwen2.5 VL'nin akıllı vücut eğitimi yapılandırma araçları için kullanımı:

```
{
  "tool": "mouse_click",
  "coords": [1024, 512],
  "button": "left",
  "modifier": null
}
```

解析是确定性的:对模型输出执行 JSON.parse。相比之下,自由文本点击 (1024, 512)需要正则表达式和歧义处理。该转变使Qwen2.5-VL'nin ScreenSpot 分数从Qwen2-VL'nin 55% 跳跃至 84%。

```figure
mm-mrope-axes
```

## 实际应用(Use It)

`code/main.py`实现:

- M-RoPE  pozisyonu hesaplamak için karışık metin, resim blokları ve video                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         
- 动态 FPS 采样器:给定 (durum, bütçe, hareket_ seviyesi), select FPS 并输出时间──
- 玩具 Qwen2.5-VL JSON 输出解析器,处理带坐标字段的工具调用答──

运行它,再把 5 分视频的固定 FPS 换成动态 FPS,体会差异──

## 交付成果(Gemiş Yap)

本课交付 `outputs/skill-qwen-vl-pipeline-designer.md`△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                                                

## 练习(Eğitimler)

1. Konum (t=3, h=5, w=7) için bir görüntü bloku kullanın.

2. 10 dakika güvenlik kamera kayıtları 1 FPS'de ne kadar ?384 çözünürlük  3 倍 池化, toplam kaç sözcük var?Qwen2.5 VL 默认 32k 上下文能容容量吗?

3. 30 saniye için                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

4. Qwen2.5 VL  tamamen Q-Former'i ortadan kaldırır.

5. Üç kısımlı Qwen2.5 - VL JSON 工具调用输出解析为 Python 字典──JSON 格式错误时会在哪里失败?Qwen 实践指南推什么恢复策略?

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| M-RoPE | “多模态 RoPE” | 三维旋转位置嵌入，在隐藏维度中划分时间、高度、宽度区段 |
| 动态 FPS（Dynamic FPS） | “智能采样” | 根据运动、时长和词元预算逐视频选择帧采样率 |
| 绝对时间编码（Absolute time encoding） | “时间对齐的 M-RoPE” | 根据每帧的时间戳设置时间位置 ID，让模型看到实际秒数而非帧索引，且不增加额外词元 |
| 窗口注意力（Window attention） | “局部注意力” | 将空间自注意力限制在小窗口以提速，定期加入全局注意力 |
| 结构化智能体输出（Structured agent output） | “JSON 模式” | 通过训练数据监督，让 VLM 输出包含坐标和工具名的可解析 JSON |
| min_pixels / max_pixels | “分辨率边界” | Qwen2.5-VL 逐请求控制参数，限制总像素数，从而限制词元数 |
| 依据关联（Grounding） | “指出它” | 将边界框坐标作为文本词元输出，从 Qwen-VL v1 起使用 |

## 延伸阅读(Daha Fazla Okumak)

- [Bai 等人：Qwen-VL（arXiv:2308.12966）](https://arxiv.org/abs/2308.12966)
- [Wang 等人：Qwen2-VL（arXiv:2409.12191）](https://arxiv.org/abs/2409.12191)
- [Qwen 团队：《Qwen2.5-VL 技术报告（Technical Report）》（arXiv:2502.13923）](https://arxiv.org/abs/2502.13923)
- [Qwen 团队：Qwen3-VL（arXiv:2511.21631）](https://arxiv.org/abs/2511.21631)
- [Zhu 等人：InternVL3（arXiv:2504.10479）](https://arxiv.org/abs/2504.10479)
