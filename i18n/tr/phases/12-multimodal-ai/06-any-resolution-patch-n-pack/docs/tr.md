# 任意分辨率视觉:分块打包与 NaFlex(Herhangi Bir Kararlılık Görüşü: Patch-n'-Pack ve NaFlex)

> Gerçek görüntü 224x224'ün kare şekli değildir. 1: 3'ten elde edilen tablo 16: 9, tıbbi tarama 4096x4096, cep kesimi 9:19.5'ten elde edilen cevap 2024 yılından önce VLM'in cevabı her şeyi sabit kare şekline küçültmekti. Bu, OCR'nin, dosya anlayışının ve yüksek çözünürlüklü sahne çözümü için gerekli olan sinyalleri kaybetti. Google,2023) blokların köşel örtü ile yapılandırılabileceğini gösterdi. Blok-diyagonal maskeri, değişken çözünürlüklü görüntülerin parçalarını tek bir değişkenleme makinesi birimine paketleyeceğini gösterdi. Qwen2-VL M-RoPE'nin 2024 yılından önceki cevabı, mutlak konumlarını tamamen ortadan kaldırdı.

**Type:** Build
**Languages:** Python, TypeScript（标准库，图像块打包器 + 块对角掩码）
**Prerequisites:** 阶段 12 · 01（ViT 图像块）、阶段 12 · 05（LLaVA）
**Time:** ~120 分钟

## 学习目标(Eğitim hedefleri)

- Değişken çözünürlüklü bir görüntüden bir dizi oluşturmak ve bir köşeden bir blok oluşturmak için dikkat gizleme kapasitesini oluşturmak.
- Görevlerine göre, AnyRes 分块 (LLaVA-NeXT) 、NaFlex (SigLIP 2) ve M-RoPE (Qwen2-VL) arasında seçim yapmak üzere.
- Şekil, OCR, Şekil ve Fotoğraf Şekillerinin Sözleşme Bütçesi
- Şekil biçiminin üç başarısız modunu anlatın: yazılı sıkıştırma, içerik kesim, sözcük harcamaları doldurma üzerinde.

## 问题(Problem)

变换器要求序列──批次是相同长度序列的堆积──如果图像为 224x224,每次都得到 196图像块词元,无需填充,问题就解决──在 224 上训练,在 224 上推理,再也不需要考虑分辨率──

现实不配合──文档是版(8.5x11 英寸,约 2:3);图表截图是横版(16:9);收据又高又窄(1:3);医学影像为2048x2048或更大;移动设备截图是1170x2532(0.46:1)。

2024'te üç seçeneği ve nedenler:

1. 缩放为固定正方形(224x224 或 336x336) ・・・挤压会扭曲文字和人脸,下采样会破坏图表标签与OCR 内容──直到LLaVA-1.5, bu hala standart bir uygulama──
2. 剪切到固定宽高比── çoğu görüntü atıldı, 剪切位置的选择本身就是一个视觉问题──
3. En uzun kenarında doldurulmuş. Yaptığım resimlerin %50'den fazla kelimenin boşluğu ve tüm doldurulmuş kelimelerin ikinci kez dikkat dağıtıcı olması gerektiği belirtilmiştir.

20242025 yılının cevabı: Çözüm cihazını resimde orijinal çözünürlükle görüntü bloklarını alması, bir dizi olarak farklı bir grup oluşturmayı nasıl yeniden incelemesi, harcama hesaplamasını önlemektir.

## 概念(Konsep)

### NaViT 与分块打包(NaViT ve patch-n'-pack)

NaViT ((Dehghani  et al., 2023) bu programın büyük ölçekte geçerli olduğunu kanıtladı.

1. Satırlardan her bir görüntü için, görüntü bloklarının büyüklüğünü belirlemek için, örneğin 14) hesaplayın.
2. Her bir resimden bir resim bloklarını kendi değişimleri sırasına düzeltmek.
3. Tüm resimlerin resim parçalarını bir dizi olarak birleştirmek.
4. Constructing block against corner attention mask, making the image block of image A only focus on image A 内部──
5. 携带每个图像块的位置信息(二维 RoPE 或分数位置嵌入) 』

包含 336x336(576 词元)、224x224(256 词元) 及 448x336(768 词元) 三张图像的批次,变成一个 1600 词元序列,配有 1600x1600 块对角掩码──无需填充,无浪费的计算,变换器可处理任意宽高比──

NaViT ayrıca eğitim sırasında oranla görüntü bloklarını atmaya başladı: tüm birimlerde %50'lik görüntü bloklarını kendiliğinden atarak, aynı zamanda düzeltme ve eğitim hızlandırmasını gerçekleştirdi. SigLIP 2 bu yöntemi sürdürdü.

### AnyRes(LLaVA-NeXT)

LLaVA-NeXT'in AnyRes'i uygulamalı bir alternatif olarak kullanılır.

1. Önceden tanımlanmış bir topluluktan en uygun görüntülere uygun bir net düzeni seçin, örneğin (1x1) ↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓↓
2. Tüm resimleri bir ağ içine kesip, her parça bir tane 336x336 biçimli bir resim haline getirir.
3. 另外生成缩略图:将整张图像缩放为 336x336,作为全局上下文词元──
4. Uzu结的 336 编码器编码每块,拼接各块词元与缩略图词元──

                                                                                                                                                                                                                                                              

编码器结且只支持单一分辨率时,AnyRes ilk seçeneği yöntemidir. Büyük görüntüler kelimelerin sayısını artıracak.

### M-RoPE(Qwen2-VL)

Qwen2-VL  giriş多模态旋转位置嵌入(Multimodal Rotary Position Embedding) ・・・ NaViT'in分数位置 veya AnyRes'in分块加缩略图, her görüntü blokı üç boyutlu konum taşıyor(时间、高度、宽度) ・・・ 查询/键旋转处理任意 H、W 和时间长度。

M-RoPE   无需重新训练就提供原生动态分辨率──推理时输入任意 HxW 图像,图像块嵌入器生成 H/14 x W/14 个词元,每个词元获得 (t=0, r=row, c=col) 位置,RoPE doğru frekanslı dönme dikkatini kullanarak,即可完成──Qwen2.5-VL 和 Qwen3-VL 延续这个方法──InternVL3 的 V2PE 采用相同的思路,为不同模拟使用可变编码──

Herhangi bir resin tersine, M-RoPE orijinal çözünürlükte üretilir.$O(H \times W / P^2)$个词元,没有乘法式分块开销――与 NaViT不同, it still requires per forwardward propagation only processing single张图像――跨分辨率批量处理 still needs to overlay分块打包――

### NaFlex(SigLIP 2)

NaFlex, SigLIP 2 kontrol noktasının orijinal canlı modelidir. Tek bir model, düşünce sırasında çok sayıda dizi uzunluğunu destekler.

语义任务 (语义任务) 语义任务 (语义任务) 语义任务 (语义任务) 语义任务 (语义任务) 语义任务 (语义任务) 语义任务 (语义任务) 语义任务) 语义任务 (语义任务) 语义任务 (语义任务) 语义任务) 语义任务 (语义任务) 语义任务 (语义任务) 语义任务) 语义任务 (语义任务) 语义任务 (语义任务) 语义任务) 语义任务 (语义任务) 语义任务) 语义词 (语义任务) 语义词) 语义词 (语义词) 语义词) 语义词 (语义词) 语义词) 语义词 (语义词) 语义词) 语义词 (语义词) 语义词) 语义词 (语义词) 语音) 语义词) 语音 (语义词) 语音) 语音)

### 打包掩码 (Üzerindeki ambalaj maskesi)

块对角掩码是大多数实现容易出错的地方.`N_total`、 resim kapsamı `i=0..B-1`、 kendi uzunlukları için `n_i`Bu da bir şey.`(N_total, N_total)`- Evet .`M`İki gösterge aynı görüntü blokları bölümü içine düştüğünde 1, yoksa 0 alın.

```
offsets = [0, n_0, n_0+n_1, ..., N_total]
M[i, j] = 1 iff there exists b where offsets[b] <= i < offsets[b+1] and offsets[b] <= j < offsets[b+1]
```

PyTorch 中用 `torch.block_diag`Ya da açıkça toplamak için bir yol.`cu_seqlens`) tamamıyla gizlemeyi atladı, doğrudan dizide toplam uzunlukla 量内計算注意; tipik olarak 密掩码 量上比密掩码快约10倍──

### 词元预算(Token bütçeleri)

按任务选择策略:

- OCR / 文档:1024-4096 词元──使用 1024 词元的 SigLIP 2 NaFlex,或 AnyRes 3x3 + 缩略图──
- 图表和 UI:在原生 384-448 分辨率下使用 729-1024 词元──采用最大像素上限的Qwen2.5-VL 动态分辨率──
- Doğal Fotoğraf: 256-576 词元足够,下游 LLM 已能看到足够信息──在内容密度高的地方付出词元成本──
- 视频:空间池化后每 64-128 词元,2-8 FPS──第 12.17 课讨论此项──

2026 yıl üretim kuralları: göreve göre en büyük görüntü sınırını belirlemek, en büyük görüntü sınırını aşmak, en büyük görüntü sınırını aşmak, en büyük görüntü sınırını belirlemek, en büyük görüntü sınırını belirlemek, en büyük görüntü sınırını belirlemek, en büyük görüntü sınırını belirlemek, en büyük görüntü sınırını belirlemek, en büyük görüntü sınırını belirlemek, en büyük görüntü sınırını belirlemek, en büyük görüntü sınırını belirlemek, en büyük görüntü sınırını belirlemek, en büyük görüntü sınırını belirlemek, en büyük görüntüleme oranını belirlemek, en büyük görüntüleme oranını belirlemek, en büyük görüntüleme oranını artırmak, en büyük miktarda doldurmak, en büyük miktarda doldurmak, en büyük miktarda doldurmak ve en yüksek miktarda doldurmak.`min_pixels`和 `max_pixels`Bu düzenleme aracı.

```figure
mm-patch-n-pack
```

## 实际应用(Use It)

`code/main.py`Bu, bir dizi şekilinin bir parçası olarak, bir dizi şekilinin bir parçası olarak, bir diğer şekilinin bir parçası olarak, bir diğer şekilinin bir parçası olarak, bir diğer şekilinin bir parçası olarak, bir diğer şekilinin bir parçası olarak, bir diğer şekilinin bir parçası olarak, bir diğer şekilinin bir parçası olarak, bir diğer şekilinin bir parçası olarak, bir diğer şekilinin bir parçası olarak, bir diğer şekilinin bir parçası olarak, bir diğer şekilinin bir parçası olarak, bir diğer şekilinin bir parçası olarak, bir diğer şekilinin bir parçası olarak, bir diğer şekilinin bir parçası olarak, bir diğer şekilinin bir parçası olarak, bir diğer şekilinin bir parçası olarak, bir diğer şekilinin bir parçası olarak, bir diğer şekilinin bir parçası olarak, bir diğer şekilinin bir parçası olarak, bir diğer şekilinin bir parçası olarak, bir diğer şekilinin bir parçası olarak, bir diğerine, bir diğerine, bir diğerine, bir diğerine, bir diğerine, bir diğerine, bir diğerine, diğerine, diğerine, diğerine, diğerine, diğerine, diğerine, diğerine, diğerine, diğerine, diğerine, diğerine, diğerine, diğerine, diğerine de, diğerine, diğerine de, diğerine, diğerine de, diğerine de, diğerine de, diğerine de, diğerine, diğerine de, diğerine de de, diğerine de de, diğerine de de de, diğerine de de de de, diğerine, diğerine de de de de de de de de, diğerine, diğerine de de de de de de, diğerine, diğerine de de de de de de de de de de de de, diğerine de de de de de de de, diğerine de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de

- 接收图像尺寸 (H, W) 列表──
- 計算图像块大小为 14 时每张图像的序列长度──
- Toplam boyut için bir paket hazırlayın.`sum(n_i)`Tek bir dizi.
- 构建块对角注意力掩码 (BİRİÇİK)
- Çarşılıklı bir bölge maliyetini karşılaştırın.
- Bu nedenle, bu konuda bir çok şey yapmamalıyız.

Bu rakamlar, 2026 yılında her açık VLM'nin neden bölük paket kullanıldığını açıklıyor.

## 交付成果(Gemiş Yap)

本课交付 `outputs/skill-resolution-budget-planner.md` OCR, tablo, fotoğraf, video) ve toplam sözcük bütçesi, uygun strateji seçer, NaFlex, AnyRes, M-RoPE veya sabit kare biçimi) ve ürün için VLM'yi belirlemek için bu beceriyi kullanır, böylece gerçekleşen 10 kat sözcük büyümesi bütçesi geç kalır.

## 练习(Eğitimler)

1. 收据尺寸为600x1500(1:2.5)──图像块大小为14 时,原生分辨率产生多少词元?正方形缩小到336 后是多少?实践中哪种损失更多 OCR 准确率?

2. Dört çanlı görüntü yapılandırması blok karşı köşeler maskodu, sırası uzunluğu 256,576、729、1024─ verification dikkat etkisi matç 2585x2585 ve non-zero element doğru olarak`256^2 + 576^2 + 729^2 + 1024^2`- Evet.

3. 1792x896 图像、图像块 14,比较:(a) düz kare biçimi 336 yeniden kodlandı;(b) Herhangi bir 2x1 + 缩略图;(c) orijinal M-RoPE── hangi kelimeler en az? hangi tür ayrıntılar en fazla?

4. 实现比例丢弃图像块:给定打包序列,均随机丢弃 50% 词元,并相应更新块对角掩码――测掩码稀疏度变化――

5. 阅读 Qwen2-VL 论文(arXiv:2409.12191) 第 3.2 节──用两句话描述 `min_pixels`和 `max_pixels`Kontrol nedir ve neden alt sınır önemli?

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 分块打包（Patch-n'-pack） | “NaViT 式打包” | 将不同图像的变长图像块序列拼接到一个批次维度 |
| 块对角掩码（Block-diagonal mask） | “打包掩码” | 将每张图像的图像块限制为只关注自身，而不关注打包序列中的相邻图像 |
| AnyRes | “LLaVA-NeXT 分块” | 将高分辨率图像切成固定大小的网格块，加上全局缩略图；用固定编码器编码每块 |
| NaFlex | “SigLIP 2 原生灵活模式” | 单个 SigLIP 2 检查点，无需重新训练就能在推理时服务 256/729/1024 词元预算 |
| M-RoPE | “多模态 RoPE” | 三维旋转位置编码（时间、行、列），无需位置表即可处理任意 H、W、T |
| cu_seqlens | “FlashAttention 打包” | FlashAttention 变长路径用于替代稠密块对角掩码的累积长度张量 |
| min_pixels / max_pixels | “分辨率边界” | Qwen2.5-VL 的逐请求调节参数，约束极小或极大输入的词元数量 |
| 视觉词元预算（Visual token budget） | “每张图像有多少词元” | 每图输出图像块词元的粗略数量，决定 LLM 提示词预算和注意力成本 |

## 延伸阅读(Daha Fazla Okumak)

- [Dehghani 等人：《分块打包（Patch n' Pack）：NaViT》（arXiv:2307.06304）](https://arxiv.org/abs/2307.06304)
- [Wang 等人：Qwen2-VL（arXiv:2409.12191）](https://arxiv.org/abs/2409.12191)
- [Laurençon 等人：《构建视觉语言模型时，什么最重要？（What matters when building vision-language models?）》（Idefics2，arXiv:2405.02246）](https://arxiv.org/abs/2405.02246)
- [Tschannen 等人：SigLIP 2（arXiv:2502.14786）](https://arxiv.org/abs/2502.14786)
- [Qwen 团队：《Qwen2.5-VL 技术报告（Qwen2.5-VL Technical Report）》（arXiv:2502.13923）](https://arxiv.org/abs/2502.13923)
