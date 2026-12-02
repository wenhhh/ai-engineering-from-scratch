# Flamingo ile kullanılır küçük örnek VLM'lerin giriş kontrolü

> DeepMind'in Flamingo'sı (DepMind'in Flamingo'sı) 2022'de iki şeyi başlattı: tek bir modelin herhangi bir şekilde resim, video ve metin dizisini işleyebileceğini kanıtlamak; VLM'nin yukarıdaki yazıda öğrenmeyi, üç grup içeren üç grup içerebileceğini kanıtlamak.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，门控交叉注意力 + Perceiver 重采样器演示）
**Prerequisites:** 阶段 12 · 03（BLIP-2 Q-Former）
**Time:** ~120 分钟

## 学习目标(Eğitim hedefleri)

- 解释门控交叉注意力如何通过 tanh(gate) = 0,在初始化时保留结 LLM'in文本能力──
- 理 Perceiver 重采样器: 交叉注意力将 N 个图像块转换为固定 K 个潜在查询──
- Flamingo'nun nasıl bir resim konumunu nasıl değerlendirdiğini anlatın.
- 复现少样本多模态提示词结构:3 个图像描述示例,随后是查询图像──

## 问题(Problem)

BLIP-2 32 görsel kelimeyi LLM'nin giriş katmanına gönderecek. Bu, her bir ipucu kelime için geçerlidir. Ancak eğer bir* çok* görüntü ile metin arasında bir giriş yapmak istiyorsanız, örneğin, bu bir A resmi, onu tanımlayın; bu bir B resmi, onu tanımlayın; şimdi de C resmi, onu tanımlayın.

Flamingo'nun cevabı tamamen değişmez LLM                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  

Flamingo  cevaplanan ikinci soru: Her bir ipucu sözcüğünün içinde değişken görüntülerin sayısını nasıl işleyebilirsiniz? Perceiver kullanmak: Küçük bir çapraz dikkat modülü, istedikleri sayısız görüntü bloklarını alır ve her bir görüntü sabit sayıda görsel potansiyel sözcüğü üretir.

## 概念(Konsep)

### Dondurulmuş Dönüştürme Dönüştürme Dönüştürme Dönüştürme Dönüştürme Dönüştürme Dönüştürme Dönüştürme Dönüştürme Dönüştürme Dönüştürme Dönüştürme Dönüştürme Dönüştürme Dönüştürme Dönüştürme Dönüştürme Dönüştürme Dönüştürme Dönüştürme Dönüştürme Dönüşümü

Flamingo 结的Chinchilla 70B LLM 起步──全部 70B 权重保持不动,既有文本自注意力和前网络(FFN) Normal运行──

### Farkçı 重采样器(Farkçı resampler)

对于提示词中的每张图像,ViT 生成 $N$个图像块词元──Perceiver 重采样器具有固定 $K$个可学习潜在向量(Flamingo kullan $K=64$)― Her bir çekim parçası iki adım içerir:

1. 交叉注意力:$K$个潜在向量关注 $N$个图像块词元(Q potansiyel向量,K/V图像块) ⋅
2. 潜在向量内部的自注意力 + FFN──

6 tane ağır örnekleme blokundan sonra, ne kadar görüntü blok ürettiğinize bakarsanız, çıkışınız da çok büyük.$K=64$个 1024 维视觉词元──224x224 图像(196 图像块) ve 480x480 图像(900 图像块)均输出 64 重采样词元──

对于视频,重采采器沿时间应用: 对于视频,重采器沿时间应用: 对于每的图像块产生 64 潜在向量,时间位置编码让模型区分 对于视频,重采器沿时间应用: 对于视频,重采器沿时间应用: 对于时间的图像块产生 64 潜在向量,时间位置编码让模型区分 对于视频,重采器沿时间应用: 对于视频,重采采器沿时间应用: 对于时间编码让模型区分 对于时间编码让模型区分 对于时间区分 对于视频,重采采器沿时间应用: 对于时间的时间区分 对于时间区分 对于时间区分 对于视频,重采采器沿时间区分 对于时间区分 对于时间区分 对于时间区分 对于时间区分 对于时间区分 对于时间区分 对于时间区分 对于时间区分 对于时间区分 对于时间区分 对于时间区分 对于时间区分 时间区分 对于时间区分 时间区分 时间区分 时间区分 时间区分 时间区分 时间区分 时间区分 时间区分 时间区分 时间区分 时间区分 时间区分 时间区分 时间区分 时间 时间 时间区分 时间 时间 时间 时间 时间$t=0$ile$t=N$完整视频变成 $T \cdot 64$个视觉词元──

### 门控交叉注意力 (Gated cross-attention)

LLM'de, her bölümü$M$层(Flamingo 使用 $M=4$) yeni bir giriş kontrolü oluşturmak için dikkat çekme blokuna yerleştirildi:

```
x_after_llm_block = llm_block(x_before)
cross = cross_attn(x_after, resampler_output)
gated = tanh(alpha) * cross + x_after
x_before_next_block = gated
```

- `alpha`Bu, başlangıçta öğrenilme oranının sıfır olmasıdır.
- `tanh(0) = 0`Bu nedenle başlangıç zamanında kontrol bölümü katkı sıfırdır.
- - Evet .`alpha`偏离零,交叉注意力贡献平滑增大──
- Geri kalan bağlantı) kapı tamamen açılsa bile, LLM'nin metnini kapsayacak değil, sadece görüntü bilgileri ekleyecektir.

Bu Flamingo'nun en önemli tasarım seçeneği: görüntü koşulları, ek olarak ekleme ̊ kontrol altına alınma ve başlangıçta sıfır olarak kullanılması.

### Kullanılan girişler için maskeli çapraz dikkat)

Bu tip kelimeler arasında, her metinde sadece dizide bulunan önceki resimleri görebilmektedir.`t`Yazı Sözcükleri, sadece resimlere odaklanın`i_t`Bu yüzden de çok güzel.`i_t`Yerinde`t`之前最近的图像), diğer tüm görüntülerin kelimelerinden oluşan kelimeler örtülü olur.

### 上下文内少样本学习 (Kontextte az atışlı öğrenme)

Flamingo 提示词如下:

```
<image1> 一张猫的照片。 <image2> 一张狗的照片。 <image3> 一张
```

Model görüm tam modelden sonra, output  bird

### 训练数据(Eğitim verileri)

Flamingo Üç tane eğitim kullanıyor:

1. MultiModal MassiveWeb(M3W):43M 个包含交错图文的网页,重建阅读顺序──
2. Resim-Messim Çiftleri: ALIGN(1.8B için)加 LTIP(312M için), toplam sayı yaklaşık 2.1B için。
3. Video-Text Çiftleri(VTP):27M 个短视频片段──

OBELICS(2023) is交错网页语料的开放复现,Idefics、Idefics2以及大多数开放类 Flamingo模型使用它训练──

### OpenFlamingo ile Otter (OpenFlamingo ve Otter)

OpenFlamingo(2023) is open复现──架构相同:结 LLaMA veya MPT 上的 Perceiver 重采样器 + 门控交叉注意力──提供 3B、4B、9B 检查点──由于基础 LLM 更小、数据更少,质量落后于 Flamingo──

Otter(2023) OpenFlamingo'ya dayalı, MIMIC-IT'de bir dizi talimat düzenlemesi yapıldı.

### 后继者(Döyüleri)

- Idefics / Idefics2 / Idefics3: Hugging Face'ın门控交叉注意力谱系,逐步简化(Idefics2 去掉重采样器,改用带自适应池化的直接图像块词元)
- Flamingo'dan Chameleon'a dönüşüm: 2024 yılına kadar, birçok ekip erken birleşmeye yöneldi.
- Gemini'nin 交错输入: kavramda Flamingo 交错格式'ın çevikliğini miras aldı, ancak spesifik mekanizma özel bilgiye aittir.

### BLIP-2 ile karşılaştırıldığında

| | BLIP-2 | Flamingo |
|---|---|---|
| 视觉桥接器 | 输入处使用一次 Q-Former | 每隔 M 层使用门控交叉注意力 |
| 视觉词元 | 每图 32 个 | 每图、每个交叉注意力层 64 个 |
| 冻结 LLM | 是 | 是 |
| 上下文内少样本能力 | 弱 | 强，是论文核心 |
| 交错输入 | 无原生支持 | 支持，是设计目标 |
| 训练数据 | 130M 对 | 约 2.1B 对 + 27M 视频片段 + 43M 交错网页 |
| 参数量 | 训练 188M | 训练约 10B（交叉注意力层） |
| 计算量 | 8 个 A100 上数天 | 数千 TPUv4 上数周 |

预算有限的单图 VQA 选择 BLIP-2──交错输入、少样本或多图像推理选择 Flamingo/Idefics2──

```figure
cross-attention-fusion
```

## 实际应用(Use It)

`code/main.py`演示:

1. 8 tane öğrenilme potansiyel vektör işlemesi 36 tane simülasyonlu görüntü blokları sözcükleri algılayıcı ağırlıklı analiz cihazı
2. 门控交叉注意力步骤:`alpha = 0`→ 输出等于输入(LLM 不变); sonra `alpha = 2.0`→ 混入视觉贡献──
3. 交错掩码构建器,为(图像 1)(文本 1)(图像 2)(文本 2)序列生成二维注意力掩码。

## 交付成果(Gemiş Yap)

本课交付 `outputs/skill-gated-bridge-diagnostic.md` VLM'nin yapılandırmasını belirlemiş, bu da Flamingo soylu unsurlarını tanımlıyor ve sonuç stratejilerini açıklıyor.

## 练习(Eğitimler)

1. 计算 Flamingo-9B'nin görsel parametre sayısı:9B LLM + 1.4B 门控交叉注意力层 + 64M 重采样器── eğitim parametreleri toplam parametrelerin oranını ne kadar kapsar?

2. PyTorch'ı kullanmak için kontrol gerisi`y = tanh(alpha) * cross + x`❖ Deneyim gösterisi yoluyla`alpha=0`时,初始化阶段严格满足 `y==x`- Evet.

3. 阅读OpenFlamingo 第 3.2 节(arXiv:2308.01390), Bilgi sayısı farklı olduğunda, bir katmandaki çoklu resim nasıl işlenir, nasıl doldurma stratejisini anlatın.

4. Neden Flamingo'nun geçiş dikkatini gizlemek için, sadece son* önde konulan resimlere odaklanmak yerine, tüm önde konulan resimlere odaklanmak için kullanılır?

5. 上下文内少样本:为一个新弗拉明戈 变体构建提示词,包含4个图像 → 主体对象颜色的示例──描述当示例数从0变为8 时预期的准确率变化模式──

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 准确含义 |
|------|----------------|------------------------|
| Perceiver 重采样器（Perceiver resampler） | “固定潜在向量交叉注意力” | 从可变数量输入图像块生成固定 K 个词元的模块 |
| 门控交叉注意力（Gated cross-attention） | “Tanh 门控桥接器” | 残差层 `y = tanh(alpha)*cross + x`，alpha 可学习，初始化为 0 |
| 交错输入（Interleaved input） | “混合序列” | 图像和文本按阅读顺序自由混合的提示词格式 |
| 冻结 LLM（Frozen LLM） | “没有 LLM 梯度” | 文本 LLM 的权重不更新，只训练重采样器 + 交叉注意力层 |
| 少样本（Few-shot） | “上下文内示例” | 在提示词中给出少量（图像、答案）对，模型无需微调就能泛化 |
| OBELICS | “交错网页语料” | 包含 141M 个网页的开放数据集，图像和文本按阅读顺序排列 |
| Chinchilla | “70B 冻结基座” | Flamingo 冻结的文本 LLM，来自 DeepMind 的 Chinchilla 论文 |
| 门控调度（Gate schedule） | “alpha 如何变化” | 训练过程中交叉注意力门打开的速率 |
| 交叉注意力频率（Cross-attn frequency） | “每隔 M 层” | 门控交叉注意力块的插入频率，Flamingo 使用 $M=4$ |
| OpenFlamingo | “开放复现” | MosaicML/LAION 的 3-9B 开放检查点，与 Flamingo 架构相同 |

## 延伸阅读(Daha Fazla Okumak)

- [Alayrac 等人：Flamingo（arXiv:2204.14198）](https://arxiv.org/abs/2204.14198):原始论文。
- [Awadalla 等人：OpenFlamingo（arXiv:2308.01390）](https://arxiv.org/abs/2308.01390)Açıklama:
- [Laurençon 等人：OBELICS（arXiv:2306.16527）](https://arxiv.org/abs/2306.16527)Bu da bir şey.
- [Jaegle 等人：Perceiver IO（arXiv:2107.14795）](https://arxiv.org/abs/2107.14795):通用 Perceiver 架构──
- [Li 等人：Otter（arXiv:2305.03726）](https://arxiv.org/abs/2305.03726)Flamingo'nun küçük bir düzenleme emri geçti.
- [Laurençon 等人：Idefics2（arXiv:2405.02246）](https://arxiv.org/abs/2405.02246)Flamingo 方法的现代简化──
