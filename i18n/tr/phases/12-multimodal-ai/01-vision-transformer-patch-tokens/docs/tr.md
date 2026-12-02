# 视觉变换器与图像块词元原语(Vision Transformers ve Patch-Token Primitive)

> Her türlü modem işleminden önce, önce görüntüyi değişim değiştiricisine dönüştürmek gerekir. Transformer) kabul edilebilir bir kelime sırasıdır. 2020 yılındaki ViT dergisinde verilen çözüm: 16x16 像素in görüntü blokları, 線性投影, konum yerleşimleri.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，图像块分词器 + 几何计算器）
**Prerequisites:** 阶段 7（变换器，Transformers）、阶段 4（计算机视觉，Computer Vision）
**Time:** ~120 分钟

## 学习目标(Eğitim hedefleri)

- HxWx3 图像转换为具有正确位置编码 (正确位置编码) 图像块词元序列 (Positional encoding) 图像块词元序列 (Positional encoding) 图像块词元序列 (POSION) 图像块词元序列 (POSION) 图像块词元序列 (POSION) 图像块词元序列 (POSION) 图像块词元序列 (POSION) 图像块词元序列 (POSION) 图像块词元序列 (POSION) 图像块词元序列) 图像块块词元序列 (POSION) 图像块块词元序列) 图像块块块块
- △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                                                                         
- Özgürlük ve eğitim için hazırlık yapılması için, bir süre önce, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir sürece bir sürece, bir sürecececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececece
- 针对下游任务,在 CLS 池化 (CLS 池化) 、平均值池化 (Middle pooling) 和寄存器词元之间做出选择──

## 问题(Problem)

变换器处理是向量序列──文本本身就是序列──字节或词元──图像则是具有三色通道的二维像素网格,而不是序列──如果把每个像素都展平,一张224x224 的 RGB 图像就会变成150,528 词元;在这样的长度上,自注意(自注意)根本不可行,因为它的开销随序列长度呈二次增长──

2020 yılından önce kullanılan yöntem, CNN'nin önüne geçerek, 2048'den oluşan 7×7 özellik çizgisinden oluşan ResNet'in, bu 49 kelimenin değişim değiştiricisine gönderilmesini yeniden başlatmıştır. Bu yöntem etkili ancak CNN'in yönlendirilmesini devralmıştır.

Dosovitskiy 等人(2020) bir doğrudan soru ortaya koydu: CNN'den atlamak nasıl olur? resmini sabit büyüklükteki resim bloklarına ayırmak (örneğin 16x16 resim), her blokun bir vektor olarak doğrusal projeksini yaparak, konum içine yerleştirerek, dizini normal değişim makinesine gönderir.

2026 yılına kadar, ViT orijinal dili kabul edilen bir temel haline geldi. Her bir açıklama için görme kulesi (Vision Language Model, VLM) bir sonraki sürümdür.

## 概念(Konsep)

### 将图像块作为词元(Token olarak yamalar)

给定形为 `(H, W, 3)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `x`&lt; resimler &gt;`P`, resimleri birbirinden üst üste olmayan resim parçalarından oluşan olarak kesmek .`(H/P) x (W/P)`网格──每块都是一个 `P x P x 3`Bu, bir çubuğun bir parçasıdır.`3 P^2`Görelim, yeniden uygulanma biçimi`(3 P^2, D)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `W_E`, her parçayı modelin gizli boyutlarına yerleştir .`D`- Evet.

对于 ViT-B/16 的典型配置:
- Çözüm oranı 224, resim blokları büyüklük 16 → 网格 14x14 → 196 个图像块词元。
- Her bir parçası içerir.`16 x 16 x 3 = 768`个像素值,投影到 `D = 768`- Evet.
- Bir tane daha öğrenmek için.`[CLS]`词元 → 序列长度为 197。

Resim blok projeksiyonu matematikte bir çekirdek büyüklüğüne eşit.`P`、 步幅为`P`、 Dışarı çıkış yol sayısı için `D`Bu, bir üretim kodunun gerçek anlamda gerçekleşmesidir.`nn.Conv2d(3, D, kernel_size=P, stride=P)`线性投影易于理解概念,卷积核形式则易于高效实现

### 位置嵌入 (Pozisyonal yerleşimler)

图像块没有内在顺序,变换器把它们看作无序集合――早期 ViT 加入可学习的一维位置嵌入――每个位置一个768维向量,共 197 个) ⋅ Bu uygulama uygundur, ancak modeli eğitime bağlayın:

Modern Visual Bone干网络 (Backbone) 2D-RoPE, Qwen2-VL'nin M-RoPE、SigLIP 2'nin varsayılan programını kullanmak veya parçalanmış 2 boyutlu konumlandırmak.

### CLS 词元、池化输出与寄存器词元(CLS token, toplanmış çıkış ve kayıt tokenleri)

图像级表示 nasıl elde edilir?

1. `[CLS]`词元──在图像块序列前添加可学习向量──经过全部变换器块后,CLS 词元的隐藏状态就是图像表示──这种方法继承了BERT,由原始ViT和CLIP使用──
2. 均值池化──对图像块词元的输出隐藏状态取平均值──SigLIP、DINOv2以及大多数现代VLM使用这种方法──
3. 寄存器词元。Darcet 等人(2023) gözlemlenirken, görsel bir汇聚词元(Sink token) 的ViT 在训练中会产生高范数的伪影图像块,劫持自注意力──加入 416 个可学习的寄存器词元可以吸收这个部分负载,改善密集预测(密度预测) 的质量(分割、深度)──DINOv2 和 SigLIP 2 均提供寄存器──

Bu seçim aşağıdaki görevleri etkiler. CLS  适合分类. LLM'nin VLM'sinde, her bir görüntü parçası LLM'nin giriş kelimesi haline gelmesi için tamamen hücum edilmelidir.

### 预训练:监督、对比、掩码与自蒸(Pretraining: denetim altında, kontrastlı, maskeli, kendi kendine distillendirilen)

2020 yılında JFT-300M'de Yönetim Kurulu tarafından yapılan ön eğitimler, hemen aşağıdaki yöntemlerle değiştirildi:

- CLIP(2021): 400M üzerinde resim üzerinde karşılaştırma öğrenmesi için
- MAE(2021,He 等人): %75'i örtüyor, yeniden inşa ediliyor.
- DINO(2021)/ DINOv2(2023): kullanmak öğrenci öğretmen yapısı kendiliğinden distillasyon), hiç etiket veya açıklama gerekmez.
- SigLIP / SigLIP 2(2023、2025): Sigmoid 损失的 CLIP,并通过 NaFlex 支持原生宽高比──它是2026年开放 VLM(Qwen、Idefics2、LLaVA-OneVision) 中占主导地位的视觉塔──

预训练的选择决定骨干网络擅长什么:CLIP/SigLIP 适合文本进行语义匹配,DINOv2 适合密集视觉特征,MAE 适合作为下游微调(Fine-tuning) 起点──

### 缩放定律 (Skalanslama yasaları)

ViT 缩放研究(Zhai 等人,2022) kanıt,ViT'in kalitesi model boyutu, veri boyutu ve hesaplama miktarı ile birlikte tahmin edilebilir kurallara uymaktadır.
- Daha büyük model + daha fazla veri → daha iyi kalite..
- 图像块大小 (图像块大小) bir dizi uzunluğu ve doğruluğunu ölçmek için düzenleme aracıdır. 图像块大小为 14 图像块 (DINOv2/SigLIP SO400m) 图像块大小为 16 图像块 (图像块大小为 16 图像) 图像块 (图像块大小为每张图片) 图像块 (图像块大小为 14 图像块) 图像块大小为 14 图像块 (图像块大小为 14 图像块) 图像块大小为 16 图像块 (图像块大小为每张图片产生更多词元) 图像块大小为 16 图像块; 光学字符识别 (光学字符识别) 图像块大小为 14 图像块大小为 14 图像块大小为 14 图像块大小为 14 图像块大小为 14 图像块大小为 14 图像块大小为 14 图像块大小为 14 图像块大小为 14 图像图像图像图像的图像图像块大小为 14 图像图像的图像图像大小为 14 图像的图像图像的图像图像大小为 14 图像的图像图像的图像大小为 14 图像的图像的图像的图像图像大小为 14 图像的图像的图像的图像的图像的图像大小图像的图像的图像大小图像的图像大小图为为为为为 14 图像的图像的图像的图像的图像的图像的图像的图像的图像的图像为图像的图像的图像为图像的图像为图像的图像为图像的图像为图像的图像的图像的图像为图像的图像为图像的图像的图像的图像为图为图像的图像的图像为图像的图为图为图像的图像的图像为图为图为图为
- Çözüm oranı, 224'ten 384'e yükseltilmesi ve 512'e yükseltilmesi için kullanılan diğer bir düzenleme aracıdır.

ViT-g/14(1B 参数,图像块 14,分辨率 224 → 256 个词元) ve SigLIP SO400m/14(400M 参数,图像块 14) 2026 yılında açık VLM'nin iki büyük güç kodlayıcılarıdır.

### ViT 参数量(ViT için parametre sayısı)

完整计算见 `code/main.py`❖ 224'lik bir çözünürlük için ViT-B/16:

```
patch_embed = 3 * 16 * 16 * 768 + 768  =  591k
cls + pos    = 768 + 197 * 768          =  152k
block        = 4 * 768^2 (QKVO) + 2 * 4 * 768^2 (MLP) + 2 * 2*768 (LN)
             = 12 * 768^2 + 3k          =  7.1M
12 blocks    = 85M
final LN    = 1.5k
total       ≈ 86M
```

Üstelik, bu yöntemle ilk olarak her bir VT'yi hesaplamak ve bu yöntemle VLM'nin belirgin kaydı belirlenir.

### 2026 yıl üretim konfigürasyonu

2026 yılında çoğu açık VLM 配备 编码器, is with original生分辨率 (NaFlex) işletim SigLIP 2 SO400m/14;;
- 400M 参数。
- 图像块大小 14,默认分辨率 384 → 每张图像 729 个图像块词元──
- 图像级任务采用平均值池化;视觉问答(VQA)时,全部729 图像块流入 LLM──
- 4 个寄存器词元,在交给 LLM 前丢弃──
- ), orijinal yaşam genişliği için 2D-RoPE'yi kullanmak

Bu konumda yapılan her karar, okuyabileceğiniz makalelerden kaynaklanır.

```figure
image-patch-tokens
```

## 实际应用(Use It)

`code/main.py`Bu, bir görüntü bölümü olarak belirtilmiştir.

- Bölümlerin arkasındaki ağ şekli ve dizilerin uzunluğu:
- 合成的8x8 像素玩具图像的词元序列(逐步走过展平 + 投影路径) ⋅
- 画像ブロック嵌入、位置嵌入、变换器ブロックおよび输出头分断の参数量〜
- 目標分辨率下/seçeceği yönde yayılan 浮点运算量──
- ViT-B/16 @ 224、ViT-L/14 @ 336、DINOv2 ViT-g/14 @ 224、SigLIP SO400m/14 @ 384

运行它,将参数与公布的数据对照――调整图像块大小和分辨率,体会词元数带来的开销――

## 交付成果(Gemiş Yap)

本课交付 `outputs/skill-patch-geometry-reader.md` Verilmiş ViT 配置(image block size、 resolution、 hidden dimension、 depth), sözcük sayısını üretir, parametre ve kaydedilen kaydedilen tahminleri, ve açıklamaları, ve bunun üzerine.

## 练习(Eğitimler)

1. 計算 Qwen2.5 VL 在原生 1280x720 输入、图像块大小为 14 时的图像块词元序列长度──与仅使用 CLS 的表示相比如何?

2. Bir 1080p (1920x1080) bir görüntü blokunun büyüklüğünde 14 时产生的词元多少?

3. DINOv2 ışığa verilen 196 ı sözcük için %2 değerini, %2 değerini ve %2 değerini kullanmak için %2 değerini kullanmak için %2 değerini kullanmak için %2 değerini kullanmak için %2 değerini kullanmak için %2 değerini kullanmak için %2 değerini kullanmak için %2 değerini kullanmak için %2 değerini kullanmak için %2 değerini kullanmak için %2 değerini kullanmak için %2 değerini kullanmak için %2 değerini kullanmak için %2 değerini kullanmak için %2 değerini kullanmak için %2 değerini kullanmak için %2 değerini kullanmak için %2 değerini kullanmak için %2 değerini kullanmak için %2 değerini kullanmak için %2 değerini kullanmak için %2 değerini kullanmak için %2 değerini kullanmak için %2 değerini kullanmak için %2 değerini kullanmak için %2 değerini kullanmak için %2 değerini kullanmak için %2 değer`forward`返回結果一致。

4. 阅读视觉变换器需要寄存器(Vision Transformers Need Registers) (arXiv:2309.16588) 第 3 节──用两句说明寄存器吸收了什么伪影,以及为什么这会影响下游密集预测──

5. 修改 `code/main.py`Etkinlik: (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölümleme) (Bölüm)) (Bölüm)) (Bölüm)) (Bölüm)) (Bölüm)) (Bölüm)) (Bölüm))

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 准确含义 |
|------|----------------|------------------------|
| 图像块（Patch） | “16x16 像素的正方形” | 输入图像中固定大小、互不重叠的区域，转换为一个词元 |
| 图像块嵌入（Patch embedding） | “线性投影” | 将展平后的图像块像素映射到 D 维向量的共享可学习矩阵（或 stride=P 的 Conv2d） |
| CLS 词元（CLS token） | “分类词元” | 前置的可学习向量，其最终隐藏状态表示整张图像；2026 年已非必选 |
| 寄存器词元（Register token） | “汇聚词元” | 额外的可学习词元，吸收 ViT 在预训练中产生的高范数注意力伪影 |
| 位置嵌入（Position embedding） | “位置信息” | 通过逐位置向量或旋转让模型感知序列顺序；2D-RoPE 是现代默认方案 |
| 网格（Grid） | “图像块网格” | 给定分辨率和图像块大小时，图像块构成的 (H/P) x (W/P) 二维数组 |
| NaFlex | “原生灵活分辨率” | SigLIP 2 的特性：单个模型无需重新训练，就能服务多种宽高比和分辨率 |
| 骨干网络（Backbone） | “视觉塔” | 预训练图像编码器，其图像块词元输出会送入 VLM 中的 LLM |
| 池化（Pooling） | “图像级摘要” | 将图像块词元转换为一个向量的策略：CLS、均值、注意力池化或基于寄存器的方式 |
| 图像块 14 与 16（Patch 14 vs 16） | “更细与更粗的网格” | 图像块 14 为每张图像生成更多词元，OCR 保真度更好但更慢；图像块 16 是经典默认值 |

## 延伸阅读(Daha Fazla Okumak)

- [Dosovitskiy 等人：《一张图像值 16x16 个词（An Image is Worth 16x16 Words）》（arXiv:2010.11929）](https://arxiv.org/abs/2010.11929)原始 ViT──
- [He 等人：《掩码自编码器是可扩展的视觉学习器（Masked Autoencoders Are Scalable Vision Learners）》（arXiv:2111.06377）](https://arxiv.org/abs/2111.06377)MAE、自监督预训──
- [Oquab 等人：DINOv2（arXiv:2304.07193）](https://arxiv.org/abs/2304.07193) Büyük boyutlu                                                                                                                                                                                                                                                            
- [Darcet 等人：《视觉变换器需要寄存器（Vision Transformers Need Registers）》（arXiv:2309.16588）](https://arxiv.org/abs/2309.16588)寄存器词元和伪影分析──
- [Tschannen 等人：SigLIP 2（arXiv:2502.14786）](https://arxiv.org/abs/2502.14786)2026 yılının anlaşılan görme kulesi
- [Zhai 等人：《扩展视觉变换器（Scaling Vision Transformers）》（arXiv:2106.04560）](https://arxiv.org/abs/2106.04560)                                                                                                                                                                                                                                                              
