# Transfüzyon: bir değişim makinesi içinde öz-özgürlük文本与扩散图像(Transfüzyon: Autoregressive Text + Diffusion Image in One Transformer)

> Chameleon 和 Emu3 全面押注离散词元──它们有效,但量化瓶可见: 图像质量在连续空间扩散模型的水平以下以下的连续空间扩散模型的水平进入平台期──Transfusion(Meta,Zhou 等人,2024年8月) karşı karşı seçim yapın: 图像连续保持,完全消除 VQ-VAE, using two kinds of loss training a changer,文本词元采用下一词元预测, 图像块采用流匹配 (流匹配) / 流相匹配 (流相匹配) / 扩散失失――两个目标优化相同重量套──稳定扩散3层架构 MMDiT 是其近亲的. 本课阅读 转变论点, 建玩具失损训练机,并追让同一器执行变量任务的两种隐藏码──

**Type:** Build
**Languages:** Python, TypeScript（标准库，MNIST 规模玩具问题上的双损失训练器）
**Prerequisites:** 阶段 12 · 11（Chameleon）、阶段 8（生成式 AI，Generative AI）
**Time:** ~180 分钟

## 学习目标(Eğitim hedefleri)

- Bir kemik ağında çalışmakta olan iki çeşit kayıp değişicisi: metin kelimesinin NTP'si ve görüntü bloklarının yayılma oranı hataları (MSE)
- 解释为什么图像块之间双向注意、文文词元之间因果注意,是正确的掩码选择──
- Kalkülü­tural 質量 代码 karmaşıklığı Transfusion 式连续图像与散损,以及 Chameleon 式散乱图像与NTP─
- MMDiT'nin katkılarını anlatın: Her blok, belirli bir ağırlık biçiminde kullanılarak, geride kalan akımlarda ortak bir dikkat çekilmelidir.

## 问题(Problem)

离散与连续图像词元的争论比 LLM 更早──连续表示(原始像素、VAE 潜在表示)保留细节;离散词元(VQ 索引)符合变换器原生词表,却在量化时丢失细节──

Chameleon / Emu3 选择离散: bir kaybı, bir yapı, ama görüntü保真度受分词器质量限制──

扩散模型选择连续:图像质量出色, ancak LLM ile bağımsız bir modeldir, karmaşık bir gürültü düzenleme işi gerektirir, ayrıca metin üretimini başarıyla birleştiremez.

Transfusion 问:能否兼得? image连续, still only train one model, will two kinds of loss come together to the same degree step.

## 概念(Konsep)

### 双损失架构 (İki kayıplı mimarisi)

单单单解码器变换器处理的序列包含:

- 文本词元:离散, 来自 BPE 词表──
- 图像块:连续的16x16 像素块,线性嵌入投影到隐藏维度,与ViT 编码器输入相同──
- `<image>`和 `</image>`标签,标记连续图像块所在位置──

Önceki: Bir kez, kaybı sözcüklerine göre seçin iki çıkıştan biri:

- 文本词元:在词表未归归一化分数(Logits)头上计算标准交叉──
- 图像块: 连续图像块上计算扩散损失,预测每块被加入的噪音──

梯度流过共享变换器主体,两种损失同时改进共享权重──

### dikkat maskesi: sebepli metin + iki yönlü görüntü)

文本词元必須保持因果性,不能关注未来文本,否则教师强制 (教师强制) 失效;;图像块则代表一个快照,应在同一图像区域内相互双向关注;;

掩码如下:

```
M[i, j] = 1 if:
  (i is text and j is text and j <= i)   # causal for text
  OR (i is image and j is image and same_image_block(i, j))   # bidirectional within image
  OR (i is text and j is image and j < i)   # text attends to images that closed before it
  OR (i is image and j is text and j < i_image_start)   # image attends to preceding text
```

訓練与推理时实现为块三角掩码 (Block-triangular mask)

### 变换器内部的扩散损失 (transformer içinde dağılım kaybı)

扩散损失是标准做法:给图像块加噪音,要求模型预测噪音(或等价地预测干净图像块) ――Transfusion versiyonu 流匹配,预测带噪到干净的速度场 (geçeğin hız alanı) ―

訓練時:
1. Her bir resim parçası için .$x_0$Zamanın ilerlemiş olması .$t$- Evet.
2. 采样噪音 $\epsilon$,计算 $x_t = (1-t) \cdot x_0 + t \cdot \epsilon$, yani 流匹配的线性插值──
3. 变换器预测   değişim makinesi$v_\theta(x_t, t)$- ...$\text{loss} = \mathop{\mathrm{MSE}}(v_\theta(x_t, t), \epsilon - x_0)$- Evet.
4. Aynı dizi metinleri ile NTP  kaybı birlikte ters yöne yayılmaktadır.

推理时生成方式为:
- 文本词元:标准自归采样──
- 图像块:以前面的文文词元为条件,执行扩散采样循环,典型为10-30 步──

### MMDiT:Stable Diffusion 3 的变体(MMDiT:Stable Diffusion 3'ün variansı)

Stable Diffusion 3 (Esser 等人,2024 yıl 3 月) Transfusion 前后相近地 ile çok modoldeki yayılma değişim değiştiricileri (Multimodal Diffusion Transformer, MMDiT) ⋅ iki tür yapı yakınlıkta bulunmaktadır.

MMDiT'nin ana ayrımı:

- Her blokun biçimi belirli bir ağırlıklılıktir. Her değişimci blok, metin kelimesi ve resim blokları için ayrı olarak ayarlanmıştır.
- 整流流(Tüzeltilmiş akış) 訓練──一种具体流匹配变体,采样方法明确,数学比DDPM 简单──
- △MMDiT SD3'ün kök ağıdır, 2B ve 8B 参数 versiyonu vardır; Transfusion 论文扩展到7B。

两者都向同一核心思想:一个变换器在文本上运行NTP,在连续图像表示上运行扩散──

### Neden bu Camelyon tarzını yendi?

连续扩散与离散 NTP 图像生成上的质量差可测量──Transfusion 论文报告:

- 7B 参数时,FID ile aynı büyüklükte bir kameleon 式模型好 3-5 点──
- 无需训练分词器,图像编码器更简单:线性投影到隐藏维度,与ViT 输入层相同──
- 推理可并行去噪图像块,而自归图像词元不行──

缺点是输血为双损失模型,训练动态更难控制;; 损失权重需要调整; NTP 扩散调度不匹配,可能导致输出头占主导;;

### 后续发展(Ağın aşağısında oturanlar)

Janus-Pro (Biri 12.15 课) Transfusion fikrini geliştirmek için çözünür, anlayışla üretilen görsel kodlayıcı ile birlikte: biri SigLIP kullanır, diğeri VQ kullanır, ortaklık değiştiren cihazın sahibi olacaktır.

能够原生输出图像的闭源生产模型可能采用该家族的某种后续方案,但其架构未公开,因此任何此类说法都只是猜测.

```figure
cfg-guidance-scale
```

## 实际应用(Use It)

`code/main.py`Mikrotip MNIST  sorunu üzerinde yapılandırma oyuncak Transfüzyon:

- 文本描述是描述数字 0-9'ın kısa tam sayı serisi.
- Resim 4×4'dir.
- Bir paylaşım hakkı yüklü bir proje yüklenme değişim cihazı yerine; metin NTP  kaybı, sesli görüntü blokları MSE  kaybı ile değiştirilmiştir.
-                                                                                                                                                                                                                                                               
- Bir gizleme gösterisi metin, görüntü, metin 序列ı olarak basılır.

变换器 is a toy, real delivery objects are a double loss connection mode  dikkatli bir şekilde yapılandırma ve düşünce döngüsü oluşturur.

## 交付成果(Gemiş Yap)

本课交付 `outputs/skill-two-loss-trainer-designer.md`◊ Yeni bir çok biçimli eğitim görevi belirlenmiştir: metin + resim, metin + ses, metin + video, ikili bir kayıp düzen tasarlanmıştır:

## 练习(Eğitimler)

1. Transfusion 式 model eğitim verilerinden %70'i metin kalıbı, %30'unu resim blokları için.

2. Çeviri`[T, T, <image>, P, P, P, P, </image>, T]`实现块三角掩码, her bir işareti 0 veya 1 olarak belirleyecektir.

3. MMDiT 具有模态特定QKV 权重── 完全共享的变换器相比, bu kaç parametreni artırır? 7B 参数下值?

4. 生成时,给定文本提示词,模型先运行 NTP 生成 50 词元,遇到 `<image>`后, 256 图像块运行 20 噪音步骤――总共需要多少次前向传播?

5. 阅读 SD3论文第3节──描述整流,以及它为什么比DDPM 用更少推理步骤收──

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 双损失训练（Two-loss training） | “NTP + 扩散” | 同一变换器在同一梯度步骤中优化文本词元交叉熵和连续图像块 MSE |
| 流匹配（Flow matching） | “整流流” | 预测从噪声到干净数据速度场的扩散变体，数学比 DDPM 简单 |
| MMDiT | “多模态 DiT” | Stable Diffusion 3 架构：联合注意力、模态特定 MLP 与归一化 |
| 块三角掩码（Block-triangular mask） | “因果文本 + 双向图像” | 文本之间保持因果性、图像区域内部双向的注意力掩码 |
| 连续图像表示（Continuous image representation） | “无 VQ” | 图像块表示为实值向量，而非整数码本索引 |
| 速度预测（Velocity prediction） | “v 参数化” | 网络输出噪声与数据之间的速度场，而非噪声本身 |

## 延伸阅读(Daha Fazla Okumak)

- [Zhou 等人：Transfusion（arXiv:2408.11039）](https://arxiv.org/abs/2408.11039)
- [Esser 等人：Stable Diffusion 3 / MMDiT（arXiv:2403.03206）](https://arxiv.org/abs/2403.03206)
- [Peebles 与 Xie：DiT（arXiv:2212.09748）](https://arxiv.org/abs/2212.09748)
- [Zhao 等人：MonoFormer（arXiv:2409.16280）](https://arxiv.org/abs/2409.16280)
- [Xie 等人：Show-o（arXiv:2408.12528）](https://arxiv.org/abs/2408.12528)
