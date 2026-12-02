# CLIP ile karşılaştırmalı görsel dil öncesi eğitim (CLIP ve kontrast görüş dili öncesi eğitim)

> OpenAI'nin CLIP(2021) sonraki beş yıllık gelişimi için yeterli bir fikir olduğunu kanıtladı: Sadece gürültülü bir web sayfa görüntüsünü kullanmak ve karşılaştırma kaybını tanımlamak için kontrastlı bir kaybı), aynı vektor alanında bir resim kodlayıcıyı ve metin kodlayıcıyı bir araya getirmek için yeterli olduğunu kanıtladı.

**Type:** Build
**Languages:** Python, TypeScript（标准库，InfoNCE + sigmoid 损失实现）
**Prerequisites:** 阶段 12 · 01（ViT 图像块）、阶段 7（变换器，Transformers）
**Time:** ~180 分钟

## 学习目标(Eğitim hedefleri)

- İnfoNCE 损失,实现数值稳定的向量化版本──
- Sigmoid 成对损失 (SigLIP) neden 32768+'ün büyüklüğüne genişletebildiği açıklanıyor.
- 通過构造文本模板(`a photo of a {class}`)并对余弦相似度取 argmax,执行 ImageNet 零样本分类──
- CLIP / SigLIP 预训练 tarafından sağlanan dört düzenleme aracı:

## 问题(Problem)

CLIP 之前的视觉采用监督学习──收集带标签的数据集(ImageNet:1.2M 张图像、1000 个类别), CNN eğitimi, sonra teslimat──标签成本高,偏向标志者能够达成一致的内容,而且未经微调就无法迁移到新任务──

网络图像描述数据免费提供了超过10亿的宽松标签的样本──一张金毛寻回狗的图片,替代文字是我的狗 Max 在公园里,就带着监督信号:文本描述图像──问题是,能否将这变成有用的训练?

CLIP'in cevabı, görüntülerin birbiriyle uyumlu bir göreve tanımlanmasıdır. N 张图像和 N 条 条 条 条 条 条 条 条 条 条 条 条                                                                                                                                                                                                                                                                                                                                                                                                                                                                         

得到的嵌入空间能完成超越 CLIP 训练目标的事情──ImageNet 零样本分类之所以有效,因为一张猫的照片的嵌入靠近那些从未明确标记为猫的猫的图像──这个设想产生了2026年每一个VLM──

## 概念(Konsep)

### 双编码器 (ikili kodlayıcı)

İki tane kule var.

- 图像编码器 `f`:ViT veya ResNet, için her görüntü için bir D 维向量
- 文本编码器 `g`:小型变换器,为每条描述输出一个 D 维向量──

两座塔都将输出归结为单位长度──由于两座塔都范数均为1,相似度为`cos(f(x), g(y)) = f(x)^T g(y)`- Evet.

İçeriği için$N$个(图像、描述) 对于的批次,构建形为`(N, N)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `S`- ...

```math
S[i, j] = \cos(f(x_i), g(y_j)) / \tau
```

İçlerinden `tau`Yapılacak çalışma sıcaklığı:

### InfoNCE 损失(InfoNCE kaybı)

CLIP için行和列使用对称交叉(Kruç entropy):

```
loss_i2t = CE(S, labels=identity)     # each image's positive is its own caption
loss_t2i = CE(S^T, labels=identity)   # each caption's positive is its own image
loss = (loss_i2t + loss_t2i) / 2
```

Bu, InfoNCE'de bulunan 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交叉 交交交交交交交交交交交交交交交交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交 交

### 温度(Hava)

`tau`控制 softmax 的尖程度──低 $\tau$→ 分布尖,产生难负样本挖掘(Koru negatif madencilik) 效果──高$\tau$→ 分布平缓,所有样本都贡献信号――CLIP 学习 $\log(1/\tau)$,并进行截断以防塌──SigLIP 2 固定初始 $\tau$, dönüştürmek ve kullanmak için kullanılabilir.

### Neden sigmoid 扩展得更好? Sigmoid neden daha iyi ölçekler, SigLIP)

Softmax  needs to synchronize complete of similarity matrix── Distributed training, must be each embedded fully collected to each copy, then calculate softmax── iletişim hacmi süreç toplamına göre dünya boyutuna göre ikinci bir büyümeye göre──

SigLIP                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `(i, j)`, Kayıplar karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı

```math
L = -\frac{1}{N} \sum_{(i, j)} \Big[ y_{ij} \log \mathop{\mathrm{sigmoid}}(S[i,j]) + (1-y_{ij}) \log \mathop{\mathrm{sigmoid}}(-S[i,j]) \Big]
```

Eğer`i == j`,则 `y_ij = 1`, yoksa 0 ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ % ⋅ %                                                                                                                                                                                                                                                                     

### 零样本分类(Zero-shot sınıflandırması)

给定 N 个类名称,为每类构建一个文本模板:

```
"一张{class}的照片"
```

Her modelle metin kodlayıcıla, resim kodlayıcıla resim yerleştirilmiştir.

提示词模板 çok önemlidir. CLIP, her sınıf için 80 模板 kullanır.

### 线性探测与微调 (Linear probes ve ince ayarlama)

零样本是基线──线性探测(Linear probe, yani 结的 CLIP özelliklerinin üstündeki hedef sınıfı eğitimi bir 线性层)

### SigLIP 2: NaFlex 与密集特征(SigLIP 2: NaFlex ve yoğun özellikler)

SigLIP 2(2025) 新增:
- NaFlex: Single model handling可变宽高比和分辨率──
- Daha iyi bölünme ve derinlik tahmin yoğunluk özellikleri, VLM'de 结骨干网络的用途面向──
- 多语言: 100+ 种语言训练, CLIP ise sadece İngilizce kullanıyor.
- 参数 ölçeği 1B'ye ulaşırken CLIP maksimum 400M'dir.

2026 yılında açılan VLM'de, SigLIP 2 SO400m/14 bir öntanımlı görme kulesi olarak kullanılmıştır.

### 模型家族:ALIGN、BASIC、OpenCLIP、EVA-CLIP(ALIGN, BASIC, OpenCLIP, EVA-CLIP)

ALIGN(Google,2021): CLIP ile aynı düşünce, ölçüsü 1.8B'dir, veriye,% 90'ı gürültü ile, gürültü verilerini kanıtlayabilir.OpenCLIP(LAION): LAION-400M / 2B'de açıktır.

### 零样本上限 (Zero çekim tavanı)

CLIP 类 modelinin ImageNet 零 sample performans sınırı yaklaşık %76'dır.

```figure
multimodal-fusion
```

## 实际应用(Use It)

`code/main.py`实现:

1. 玩具双编码器(哈希'in resim özelliklerini,文本字符特征lerini temel alıyor),让你不用numpy 就能观察InfoNCE'nin形状──
2. 純 Python InfoNCE 损失(通過日記-合計-exp保证数值稳定)
3. Karşılıklı Sigmoid, Karşılıklı Kayıp.
4. 零样本分类流程:计算与一组文本提示词的余弦相似度,通过 argmax 得到预测──

运行它并观察损失曲线──绝对数值来自玩具示例,但曲线形态与真实CLIP 训练机的输出一致──

## 交付成果(Gemiş Yap)

本课交付 `outputs/skill-clip-zero-shot.md`△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                                                                               `openai/clip-vit-large-patch14`) iki tarafına gömülür,并返回带相似度分数的 top-1 / top-5 预测── bu beceri, öneriler listesi dışında sınıflara karar vermekten kaçınır.

## 练习(Eğitimler)

1. Örnekler için 4 adet InfoNCE oluşturmak, 4×4 benzerlik matçları oluşturmak, softmax hesaplamak, köşelerden çıkmak, hesaplama yapmak, hesaplama yapmak, Python'u gerçekleştirmek için kullanmak

2. SigLIP temperature dışında de kullanılır `b`- ...`S'[i,j] = S[i,j]/tau + b`◊ sınıflar ağır dengesizlik halinde`b`起什么作用?阅读 SigLIP 第3节(arXiv:2303.15343)

3. 构建猫狗零样本分类器──尝试两个提示词模板:`a photo of a {class}`和 `a picture of a {class}`◊ 100 张测试图像上测准确率──模板集成单模板ten daha iyi midir?

4. 計算 512  GPU 量 32k 时软max InfoNCE ve sigmoid 成对损失的通信成本──哪种按 $O(N)$扩展,哪种按 $O(N^2)$扩展?引用 SigLIP 第4 节──

5. 阅读 OpenCLIP 缩放定律论文(arXiv:2212.07143,Cherti 等人) ◦ Şekilye göre, restore edilmiş model boyutunda, ImageNet 零样本准确率 ile eğitim verileri boyutu arasında ne kadar linear ilişki vardır?

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 准确含义 |
|------|----------------|------------------------|
| InfoNCE | “对比损失” | 对批次相似度矩阵计算交叉熵；每项的正样本是其配对项，其余全部是负样本 |
| Sigmoid 损失（Sigmoid loss） | “SigLIP 损失” | 逐对二元交叉熵；无需 softmax 或全收集，在分布式训练中可低成本扩展 |
| 温度（Temperature） | “tau” | 在 softmax/sigmoid 前缩放未归一化分数（Logits）的标量；控制分布的尖锐程度 |
| 零样本（Zero-shot） | “无需微调的分类” | 使用文本提示词构建类别嵌入，按余弦相似度分类；不对目标类别训练 |
| 提示词模板（Prompt template） | “一张……的照片” | 包围类别名称的文本框架；影响零样本准确率 1-5 个百分点 |
| 双编码器（Dual encoder） | “双塔” | 一个图像编码器 + 一个文本编码器，输出位于共享 D 维空间 |
| 难负样本（Hard negative） | “难以区分的干扰项” | 与正样本足够相似、模型必须努力才能分开的负样本 |
| 线性探测（Linear probe） | “冻结 + 一层” | 只在冻结特征之上训练线性分类器；衡量特征质量 |
| NaFlex | “原生灵活分辨率” | SigLIP 2 不经缩放就接收任意宽高比和分辨率图像的能力 |
| 温度缩放（Temperature scaling） | “对数参数化的 tau” | CLIP 将 `log(1/tau)` 参数化以改善梯度行为；通过截断防止坍塌到接近零的 tau |

## 延伸阅读(Daha Fazla Okumak)

- [Radford 等人：《从自然语言监督中学习可迁移的视觉模型（Learning Transferable Visual Models From Natural Language Supervision）》（arXiv:2103.00020）](https://arxiv.org/abs/2103.00020):CLIP 论文。
- [Zhai 等人：《语言图像预训练的 Sigmoid 损失（Sigmoid Loss for Language Image Pre-Training）》（arXiv:2303.15343）](https://arxiv.org/abs/2303.15343)- Evet.
- [Tschannen 等人：SigLIP 2（arXiv:2502.14786）](https://arxiv.org/abs/2502.14786):多语言 + NaFlex。
- [Jia 等人：ALIGN（arXiv:2102.05918）](https://arxiv.org/abs/2102.05918): Use带噪音的网络数据扩展──
- [Cherti 等人：《对比式语言图像学习的可复现缩放定律（Reproducible scaling laws for contrastive language-image learning）》（arXiv:2212.07143）](https://arxiv.org/abs/2212.07143)AçıkLIP 缩放定律──
