# Chameleon ve erken birleşimden önce karmaşıklaşan tam anlamıyla karmaşık olan çok modeldeki modeller)

> Şimdiye kadar her VLM, görüntüyi metinle ayırmıştır. Görsel kelimeyi görsel kodlayıcılardan, projector üzerinden, tekrar LLM'de görsel kelime ile metin ile karşılaşır. Görsel kelimeyi metinle birleştirmek için birleştirir.

**Type:** Build
**Languages:** Python, TypeScript（标准库，VQ-VAE 分词器 + 交错解码器）
**Prerequisites:** 阶段 12 · 05、阶段 8（生成式 AI，Generative AI）
**Time:** ~180 分钟

## 学习目标(Eğitim hedefleri)

- 解释为何共享词表 + 单一损失会改变模型的能力──
- 描述 VQ-VAE 如何将图像分词为兼容变换器下一词元目标的离散序列──
- Çıkış: Çameleon'un eğitim süresi:
- Şameleon ile BLIP-2'nin Q-Former  yöntemi karşılaştırın, kendi uygulama durumlarını açıklayın.

## 问题(Problem)

基于适配器的 VLM(LLaVA、BLIP-2、Qwen-VL)将文本和图像视为不同事物──文本词元经过 文本词元经过`embed(text_token)`, resim geçiyor`visual_encoder(image) → projector → ... pseudo_tokens`❖ Modelle iki giriş yolu vardır, orta yolu birleştirmek için.

Bu üç sonuç getirir:

1. LLM sadece resim alabilir, resim çıkaramaz.
2. 混合模态文档 (örneğin, yazı içinde değişik olarak ortaya çıkan bölüm ve resim) işlenmesi kolay değildir, model dışında bir çok biçim içeriği veya bir çok kez üretilmesi gerekir.
3. Görüş ve metin kelimeleri gizli alanın farklı bölgelerinde yer alır, küçük sorunlar ortaya çıkar.

Chameleon  reddetmiş bu varsayım: resim şöyledir ortak sözcük listesinde ayrılmış sözcükler sırası,.

## 概念(Konsep)

### 作为图像分词器的 VQ-VAE(VQ-VAE olarak görüntü tokenizer)

分词器是向量量化变分自编码器(Vektörlü kuantitasyonlu varyasyonel otoenkoder) 』架构为:

- 编码器:CNN + ViT,将图像映射为空间特征图,例如 32x32 个 256 维特征──
- 码本(Codebook):包含 K 个向量的可学习词表(Chameleon 使用 8192),同样为 256维──
- 量化(quantisation): L2'e göre, her bir uzay özelliği için, tüm sayı göstergesi ile sürekli özelliği değiştirmek için,
- 解码器:将量化特征转换回像素的CNN.

訓練采用 VAE 重建损失 + 承诺损失(Commitment loss) + 码本损失──码本索引构成图像的离散字母表──

Chameleon'da, bir 张图像变为 32*32 = 1024 个词元,取自大小为 8192 的词表――将这些图像 ID 放入与文本 BPE 词元相同的 ID 空间中――Chameleon'ın tek kelime 表包含 65,536 条目, bu toplam sayı 8192 个图像编码以及图像分隔符等特殊词元――变换器见一个序列,使用一种损失――

### 共享词表(Bütündeki kelime birikimi)

Chameleon 词表结合文本词元、图像词元和模态分隔符──每个词元有唯一 ID──输入嵌层将每个 ID 映射到 D 维隐藏向量;输出投影将隐藏向量映射回词表的未归化分数(Logits)──Softmax 选择下一词元,不论模态──

Bölünme çok önemli:`<image>`ile`</image>`标签包围图像词元序列──生成时,如果模型输出 `<image>`, Download Software on the other hand, 1024 个词元是VQ 索引,应发到解码器 染像素──

### 混合模态生成(Komplo modalite jenerasyonu)

推理就是共享词表中的下一词元预测──提示词示例:画一只猫并描述它──Chameleon 输出:

```
<image> 4821 1029 2891 ...（1024 个图像词元）</image>
猫是橘色的，坐在窗台上……
```

Model kendi kendine seçim sırası:可能先图像后文本、先文本后图像,或交错输出──使用同一解码器和同一损失──

Buna karşılık, adapteci VLM sadece metin oluşturabilir.

### 训练稳定性:QK-Norm、随机失活、LayerNorm 顺序(Eğitim istikrarı  QK-Norm, dropout, LayerNorm sipariş)

Büyük ölçekli erken birleşme eğitimleri sabit değil.

- QK-Norma. ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊                                                                                                                                                                                                                                        
- 随机失活位置──每次残差相加后都应用随机失活,而不仅仅关注和MLP 之后──图像词元梯度可能占主导,需要更强正则化──
- LayerNorm 顺序──残差分支采用标准的 Pre-LN,并在最后一块的跳连接上额外增加LN,稳定最终层梯度流──

Bu teknikler olmadan,34B 参数 Chameleon 訓練曾在多检查点发散;加入后才收──訓練方案与架构也是贡献的重要组成──

### 分词器重建上限(Tokenizer'in yeniden yapılandırma tavanı)

VQ-VAE 已损的. 码本 8192 条目、每张 512x512 图像 1024 词元时,重建峰值信噪比 (PSNR) 限约为26-28 dB.

分词器是瓶──更好的分词器(MAGVIT-v2、IBQ、SBER-MoVQGAN) 提高上限──Emu3(第 12.12 课) 仅通过更好的分词器,就达到 SDXL 质量生成──

### Kameleon vs BLIP-2 / LLaVA

Çameleon (早期融合,共享词表):
- Bir kayıp, bir çözücü.
- 生成混合模态输出──
- 分词器决定质量上限──
- 成本高: Tükleme yollarında her görüntü üretilen görüntüde VQ-VAE 解码器が必要だ。

BLIP-2 / LLaVA(晚期融合,独立双塔):
- 输入视觉, sadece输出文本──
- 复用预训练 LLM。
- Anlamak görevlerin sınırlı olmadığı bilinmektedir.
- 成本低:单次前向传播──

按任务选择──需要图像生成时,选择 Chameleon 家族;只需理解时,适配器 VLM 更简单,也复用更多预训计算──

### Fuyu ile AnyGPT(Fuyu ve AnyGPT)

Fuyu(Adept,2023):  Related method: 完全跳过独立视觉编码器,把原始图像块当作词元,通过LLM 输入投影送入,不使用分词器──比 马龙简单,但失去了共享词表的输出成能力──

AnyGPT(Zhan 等人,2024) Chameleon'u dört modola genişletecek:文本、图像、语音、音乐──每种模态使用同样的 VQ-VAE 技巧,共享变换器,实现任意到任意生成──第 12.16 课进一步讨论──

```figure
vq-codebook
```

## 实际应用(Use It)

`code/main.py`构建玩具端到端早期融合模型:

- 微型 VQ-VAE 式量化器,将 8x8 图像块映射为码本索引(K=16)。
- 共享词表:文本 ID 0..31 + 图像 ID 32..47 + 分隔符 48、49。
- 玩具自归归解码器 (玩具自归解码器) ), sintet description + 图像词元序列上训练──
- 采样循环,根据提示词交替输出文本与图像词元──

Kodu çok küçük bir değişim makinesi kullanmak için kullanıyorum.

## 交付成果(Gemiş Yap)

本课交付 `outputs/skill-tokenizer-vs-adapter-picker.md`◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊ ◊                                                                                                                                                                                                                            

## 练习(Eğitimler)

1. Chameleon kullan K=8192 个码本条目,每张 512x512 图像 1024 词元。 tahmin karşılığı 24 bit RGB 图像的压缩率──有损吗?损失多少?

2. 4K 图像(3840x2160) aynı VQ-VAE 密度 altında kaç görüntü sözcüğü oluşturuyor?Chameleon 式 model bir kez düşünce düzenlemesinde 4K 图像 oluşturabilir mi?

3. Temiz Python kullanılarak QK-Norma uygulaması. 64 维查询和键, LayerNorm önüncüsü ve sonunun noktasını gösterir.

4. 阅读Chameleon 第 2.3 节 训练稳定性内容――描述论文 34B 没有QK-Norma 时观察到的具体失败模式――范数爆炸的特征是什么?

5. 扩展玩具解码器,纯文提示词生成混合模态回答──在训练数据中 60% 先文、40% 先图像的分布下,测量模型选择先图像与先文的频率──

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 早期融合（Early fusion） | “统一词元” | 从第一步起，图像转换为与变换器共享词表的离散词元 |
| VQ-VAE | “图像分词器” | CNN + ViT + 码本，将图像映射为变换器可以预测的整数索引 |
| 共享词表（Shared vocabulary） | “一本词典” | 覆盖文本 + 图像 + 模态分隔符的统一词元 ID 空间 |
| QK-Norm | “注意力稳定器” | 在查询和键点积前应用 LayerNorm，防止范数爆炸 |
| 混合模态生成（Mixed-modality generation） | “文本 + 图像输出” | 在一次过程中自主生成交错文本和图像词元的推理 |
| 码本大小（Codebook size） | “K 个条目” | VQ-VAE 可量化到的离散向量数量，权衡压缩与保真度 |
| 分词器上限（Tokenizer ceiling） | “重建极限” | 解码 VQ 词元能达到的最佳 PSNR，限制模型图像质量 |

## 延伸阅读(Daha Fazla Okumak)

- [Chameleon 团队：《Chameleon：混合模态早期融合基础模型（Mixed-Modal Early-Fusion Foundation Models）》（arXiv:2405.09818）](https://arxiv.org/abs/2405.09818)
- [Aghajanyan 等人：CM3（arXiv:2201.07520）](https://arxiv.org/abs/2201.07520)
- [Yu 等人：CM3Leon（arXiv:2309.02591）](https://arxiv.org/abs/2309.02591)
- [Zhan 等人：AnyGPT（arXiv:2402.12226）](https://arxiv.org/abs/2402.12226)
- [Adept：Fuyu-8B 博客（adept.ai）](https://www.adept.ai/blog/fuyu-8b)
