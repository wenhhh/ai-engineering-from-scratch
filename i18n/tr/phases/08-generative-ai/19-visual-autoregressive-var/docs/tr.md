# 视觉自回归建模:下一尺度预测(Visual Autoregressive Modeling (VAR): Next-Scale Prediction)

> 扩散模型沿时间代采样 (代采样) 去噪步骤)  VAR 沿尺度代采样:预测 1x1 词元,再预测 2x2、4x4,直到最终分辨率,各尺度以前一尺为条件──2024 yıl makalesi gösterir ki, VAR, görüntü üretimi sırasında GPT 式缩放定律ine uygun ve aynı hesaplama bütçesi altında üstün geldi DiT──本课构建其核心机制──

**Type:** Build
**Languages:** Python (with PyTorch)
**Prerequisites:** 阶段 7 第 03 课（多头注意力），阶段 8 第 06 课（DDPM）
**Time:** ~90 分钟

## 问题(Problem)

Öz归归(Autoregressive,AR) üreten yönetici dil yapı modeli, çünkü genişlemesi tahmin edilebilir:更多计算、更多参数、更低困惑度、更好输出。2024 yıl前图像生成有两次主要 AR 尝试:PixelRNN/PixelCNN(逐像素),以及 DALL-E 1/Parti/MuseGAN(在VQ-VAE 编码上逐词元) ・・・

两者都受生成顺序困扰──像素和词元排列成二维网格,AR 模型却必须按一维光顺序访问──早期角落像素不知道图像最终会成什么样──生成质量随规模升级的表现不如文本上的GPT,相同的计算量下从未达到扩散质量──

视觉自归 (Visual Autoregressive,VAR) 通过改变生成对象解决顺序问题──它不逐个空间位置预测图像词元,而以增分辨率预测整张图像──第 1 步:预测 1x1 词元(整图摘要);第 2 步:预测 2x2 词元网格(粗特征);第 3 步:预测 4x4 网格;第 K 步:预测最终 (H/8) 网格──

Her bir ölçüde öncekilerin hepsine dikkat etmesi gerekir. Kendi ölçüsünün içi de gider.

## 概念(Konsep)

### VQ-VAE 多尺度分词器(VQ-VAE Çok ölçekli Tokenizer)

VAR 需要**多尺度离散分词器（Multi-scale Discrete Tokenizer）**❖ Görüntüler için$x$, çözünürlüğünü yavaş yavaş yükseltir.

```text
x -> 编码器（encoder） -> 潜变量 f
f -> 在此分辨率分词： 1x1: 词元网格 z_1 形状为 (1, 1)
f -> 在此分辨率分词： 2x2: 词元网格 z_2 形状为 (2, 2)
...
f -> 在此分辨率分词： (H/p)x(W/p): 词元网格 z_K 形状为 (H/p, W/p)
```

Her zaman$z_k$Aynı kod kullanın.$f$- ...

```math
f \approx \mathop{\mathrm{upsample}}(\mathop{\mathrm{embed}}(z_1), \text{target\_size}) + \cdots + \mathop{\mathrm{upsample}}(\mathop{\mathrm{embed}}(z_K), \text{target\_size})
```

Bu bir şey .**残差向量量化（Residual Vector Quantization，Residual VQ）**变体――尺度 $k$捕获尺度 $1 \ldots k-1$遗漏的内容──解码器 tüm boyutları içeriyor ve görüntü üretmektedir──

Çok boyutlu VQ 分词器只训练一次 (VQGAN'a benzer) 结──全部生成工作由上层自归模型完成──

### 下一尺度预测(Bir sonraki ölçek tahmin)

生成模型はTransformer, görüyor tüm ön ölçümlerin kelimelerini, öngörüyor aşağı ölçümlerin kelimelerini.

输入序列结构:
```text
[START, z_1 tokens, z_2 tokens, z_3 tokens, ..., z_K tokens]
```

位置嵌入同时编码尺度索引与尺度内空间位置──注意按尺度顺序因果,在尺度内部则分块交互:尺度$k$Yer$(i, j)$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $1 \ldots k$Tüm kelimeler, ölçüler dahil.$k$Burada ölçüm içi sırası yoktur, ölçüm içi nedensiyet de yoktur, bu nedenle tüm ölçümlerin konumları aynı şekilde tahmin edilir.

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $k$, given given this before tüm ölçüm kelimeleri, tahmin$z_k$◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊    ◊      ◊                                                                                                                                                                    

### 生成(Yeni nesil)

推理时:
```text
生成 z_1 = 从以下分布采样： p(z_1)                    # 1 个词元
生成 z_2 = 从以下分布采样： p(z_2 | z_1)              # 并行生成 4 个词元
生成 z_3 = 从以下分布采样： p(z_3 | z_1, z_2)         # 并行生成 16 个词元
...
解码：f = 对尺度 1..K 嵌入并上采样后求和
image = VAE_decoder(f)
```

$K = 10$个尺时,生成需要10次 Transformer 前向传播──每次并行产生整个尺度,没有尺度内逐词元自归──256x256 图像约需要10次传播,而DiT则需要28至50次──

### 下一尺度为何优于下一词元(Neden Sonraki Ölçek Sonraki Token'i Yararlı Olur)

Üç yapı avantajı:
1. **由粗到细符合自然图像统计。**İnsan görsel algısı ve görüntü verileri bir ölçü ile ilgili kurallar vardır: düşük frekanslı yapı sabit tahmin edilebilir, yüksek frekanslı ayrıntılar düşük frekanslı içeriğe bağlıdır.
2. **尺度内并行生成。**GPT'den farklı olarak, bir adım bir ölçüde oluşur.
3. **没有生成顺序偏差。**尺度 k 词元能看到全部尺度 k-1; 没有左侧或上方偏差迫使早期词元在后续上下文出现前做出决定──

### 缩放定律 (Skaling Law)

Tian 等 kanıt VAR ImageNet'deki FID, GPT'nin karışıklığı gibi 律缩曲线, 律缩曲线, 律缩曲线, 律缩曲线, 律缩曲线, 律缩曲曲线, 律缩曲曲线, 律缩曲曲线, 律缩曲曲线, 律缩曲线, 律缩曲线, 律缩曲线, 律缩曲线, 律缩曲线, 律缩曲线, 律缩曲线, 律缩曲线, 律缩曲线, 律缩曲线, 律缩曲线, 律缩曲线, 律缩曲线, 律缩曲线, 律缩曲线, 律缩曲线, 律缩曲线, 律曲线, 律曲线, 律数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数

### (Difüsiyon ile ilişki)

VAR ve yayılma ile aynı veri sıkıştırma düşüncesine sahiptir: tüm üretimi daha kolay bir sorun dizisine ayırır.

- 扩散: adım adım gürültü, öğrenmek kaldırmak adım adım.
- VAR: adım adım çözünürlük artıyor, öğrenim tahmin ediyor.

它们沿问题不同轴推进,都产生可计算条件分布──实证上 VAR 推理更快(传播次数更少、尺度内全并行),在类别条件上

```figure
gx-var-next-scale
```

## 动手实现(Build It)

- Evet .`code/main.py`İçin:
1. Sintex 图像 数据 二维高斯环) üzerinde oluşturulmuş mikrotip**多尺度 VQ 分词器**- Evet.
2.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              **VAR 式 Transformer**, execution词元的下一尺度预测──
3. 调用 Transformer 四次(四个尺度)并解码完成采样──
4. 验证尺度序训练使生成在尺度内部并行──

Bu oyuncak gerçekleştirmek. Önemli olan, ölçüm yapısı dikkatini gizlemek ve ölçüm içinde gerçek iş üretmek.

## 交付成果(Gemiş Yap)

本课产生 `outputs/skill-var-tokenizer-designer.md`, çok boyutlu bir biçim biçim biçimi için kullanılır: ölçüm sayısı, ölçüm oranı, kod büyüklüğü, ayrıntı paylaşımı, kodlama yapı çözümü

## 练习(Eğitimler)

1. **尺度数消融（Scale Count Ablation）。**4、6、8、10 ölçekli eğitimlerle VAR, yeniden inşa edilme kalitesini kendi kendine dönüştürme ve yayılma süresi ile ilişkiyi ölçmek için kullanılmıştır.

2. **码本大小（Codebook Size）。**訓練码本大小为 512、4096、16384 的分词器──更大码本重建更好,但更难预测──找出收益转折点──

3. **尺度内并行检查（Parallel-within-scale Check）。**İyi bir eğitim için VAR 显式测量注意力模式──尺度 k 内, model ölçüm içinde konum yerine ölçüm içinde konum üzerinde mı odaklanıyor?验证掩码实现──

4. **VAR 与 DiT 缩放（VAR vs DiT Scaling）。**Aynı ImageNet 类别条件任务上, PARTBJET (örneğin 33M、130M、458M) ile VAR eğitimi uygulayarak, FID ile hesaplama miktarı ilişkisini çizmek ve VAR'ın her ölçekte DiT'yi önde tutması gerekir.

5. **文本条件（Text Conditioning）。**扩展 VAR,通过自适应层归归一化(Adaptive Layer Normalization,adaLN)接收文本嵌入(CLIP 池化) sebagai额外条件──这是HART 方案──文本对齐采样 FID 提高多少?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| VAR | “视觉自回归” | 在 VQ 词元网格金字塔上通过下一尺度预测生成图像 |
| 下一尺度预测（Next-scale Prediction） | “先粗后细” | 模型以此前所有尺度为条件，在递增分辨率尺度上预测词元 |
| 多尺度 VQ 分词器（Multi-scale VQ Tokenizer） | “残差 VQ” | 产生 K 个递增分辨率词元网格的 VQ-VAE，解码器对所有尺度求和 |
| 尺度 k（Scale k） | “金字塔第 k 层” | K 个分辨率层之一，从 k=1 的 1x1 到 k=K 的 (H/p)x(W/p) |
| 尺度内并行（Parallel-within-scale） | “每尺度一次前向传播” | 尺度 k 全部词元在一次 Transformer 传播中预测，而非自回归 |
| 跨尺度因果（Causal-across-scales） | “尺度顺序注意力” | 尺度 $k$ 词元可关注尺度 $1 \ldots k$ 的全部内容，不能关注 $k+1 \ldots K$ |
| 残差 VQ（Residual VQ） | “相加式分词” | 每尺度词元编码低尺度遗留残差，解码器对所有尺度嵌入求和 |
| VAR 缩放定律（VAR Scaling Law） | “图像 GPT 缩放” | FID 随计算量遵循可预测幂律，类似语言模型困惑度 |
| HART | “混合 VAR 与文本” | 文本条件 VAR 变体，将 MaskGIT 式迭代解码与 VAR 尺度结构结合 |
| 尺度位置嵌入（Scale Position Embedding） | “(scale, row, col) 三元组” | 位置编码同时携带尺度索引与尺度内空间坐标 |

## 延伸阅读(Daha Fazla Okumak)

- [Tian 等，2024：视觉自回归建模：通过下一尺度预测实现可扩展图像生成（Visual Autoregressive Modeling: Scalable Image Generation via Next-Scale Prediction）](https://arxiv.org/abs/2404.02905):VAR 论文,权威参考
- [Peebles 与 Xie，2022：使用 Transformer 的可扩展扩散模型（Scalable Diffusion Models with Transformers）](https://arxiv.org/abs/2212.09748):DT, yayılma
- [Esser 等，2021：驯服 Transformer 以合成高分辨率图像（Taming Transformers for High-Resolution Image Synthesis）](https://arxiv.org/abs/2012.09841):VQGAN,VAR Çok boyutlu分词器扩展的分词器家族
- [van den Oord 等，2017：神经离散表示学习（Neural Discrete Representation Learning）](https://arxiv.org/abs/1711.00937):VQ-VAE, ayrılığa
- [Tang 等，2024：HART：使用混合自回归 Transformer 高效生成视觉内容（HART: Efficient Visual Generation with Hybrid Autoregressive Transformer）](https://arxiv.org/abs/2410.10812):文本条件 VAR
