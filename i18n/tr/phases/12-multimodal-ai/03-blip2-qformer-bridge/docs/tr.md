# CLIP'den BLIP-2'ye:作为模态桥接器的 Q-Former(CLIP'den BLIP-2'ye  Modality Bridge olarak Q-Former)

> CLIP, resim ve metinle karşı karşıya kalır, ancak açıklama, cevap veya sohbet üretemez. BLIP-2(Salesforce,2023) küçük bir eğitimli köprü bağlantısı ile bu sorunu çözdü:32 个学习可问向量通过交叉注意力(Cross-attention)关注结 ViT'in özelliklerine,再直接接结 LLM'nin giriş akışına.188M 参数式桥接器将 ViT-g/14与高达11B Flan-T5-XXL等结 LLM相连.

**Type:** Build
**Languages:** Python, TypeScript（标准库，交叉注意力 + 可学习查询演示）
**Prerequisites:** 阶段 12 · 02（CLIP）、阶段 7（变换器，Transformers）
**Time:** ~180 分钟

## 学习目标(Eğitim hedefleri)

- 结视觉编码器与结 LLM 结 之间的可训练瓶(Trainable bottleneck), maliyet ve sabitlik açısından en iyi sonucu en iyi 调──
-  bir değişken dikkat bloğu gerçekleştirmek, sabit bir miktarda öğrenilebilir sorguların dış görüntü özelliklerine odaklanmasına izin vermek.
- 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理 BLIP-2 理B 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 理 
- Q-Former ile LLaVA kullanımı ile daha basit MLP 投影器 karşılaştırmak, hangi koşullarda üstünlük kazanıyor.

## 问题(Problem)

Bir birim var, her bir resim 256  1408 维图像块词元 üretir; ayrıca bir 结 7B LLM, 4096 维词元嵌入所要求──直观的桥接器是从1408到4096 的线性层──有效,但将全部 256 图像块词元送进 LLM 上下文,每张图像会额外消耗 256 词元──一批32张图像中,仅视觉模态就占 8192 词元──

BLIP-2 sorusu şu: 256 kelimelik bir görüntüden daha az kelime için sıkıştırılabilir mi (örneğin 32 kelime) ?), aynı zamanda yeterli bilgiyi saklayabilir mi, LLM'nin bir resim hakkında düşünmesini sağlar mı?

答案是 Q-Former──32 个可学习查询向量对 ViT 图像块词元进行交叉注意,生成为 LLM使用的32 词元视觉摘要──总数 188M 参数,接触 LLM 之前就用对比、匹配和生成目标训练──

## 概念(Konsep)

### 可学习查询(Öğrenilme sorular)

Q-Former'in temel teknikleri şu: LLM'nin metin kelimelerini doğrudan görüntü bloklarına odaklanmaktan vazgeçmek, yeni 32 öğrenilebilir soru yöntemi oluşturmak.`Q`, let* them* focus on image blocks;; sorgular model parametreleridir, eğitim sırasında öğrenir; her resim aynı 32 sorguyu kullanır.

交叉注意后, her sorguda resmin sıkıştırılmış özetleri vardır, örneğin, temel nesneyi tanımlamak, arka planı tanımlamak, sayısal nesneyi tanımlamak, ve s. Sorgular aslında bir işareti olarak değil, herhangi bir kayıpın azaltılabilmesi için kodlama yapmayı öğrenmek için.

### 架构(Mimarlık)

Q-Former is with two ways小型变换器 (iki yollu küçük değişim makinesi) (12 kat, yaklaşık 100M 参数):

1. 查询路径:32 个查询量先经过彼此的自注意,再对结 ViT'in görüntü parçaları 交叉注意,最后经过前网络(FFN)。
2. 文本路径:类 BERT 文本编码器与查询路径 文本编码器与查询路径 文本路径禁用交叉注意力──

訓練時兩条路都運行──查詢和文本通過共享自注意交互,因此,文本的任务需要的 ITM、ITG için, soru sorguları metin koşulları altında yapılabilir──推理時向VLM 交接, yalnızca soru sorgularını yürütmek, 32 视觉词元生成──

### 两阶段训练 (İki aşamalı eğitim)

BLIP-2 分两个阶段预训:

阶段 1:表示学习(不使用LLM)──三种损失:
- 图文对比(Image-text contrastative,ITC): in池化查询词元与文本 CLS 词元之间应用 CLIP 式对比──
- 图文匹配(Bild-text matching,ITM): 图文对是否匹配的判断,采用难负样本挖掘──
- 图像的文本生成 (图像基的文本生成,ITG): sorgu koşulları altında, metinde neden oluşan dil modelinin çıktısı kullanılarak, sorgu kodunu metin içeriğini oluşturmak için kullanılabilir hale getirmek.

Sadece eğitim Q-Former。ViT 结,不涉及LLM。

阶段 2:生成学习──接入结 LLM(OPT-2.7B veya Flan-T5-XL等) ・・・ Küçük 线性层通过将 32 个查询输出投影到LLM'ın嵌入维度,放在文本提示词之前──在拼接的提示词 + 图像 + 描述序列上使用语言模型(LM) 损失,只训练线性投影和Q-Former──

阶段 2 后,Q-Former + 投影构成完整视觉适配器──推理路径为:图像 → ViT → Q-Former → 线性投影 → 前置于文本 → 结 LLM 输出结果──

### 参数经济性 (parametre ekonomisi)

BLIP-2  ViT-g/14 结) + OPT-6.7B 结) + Q-Former 188M, training) = 总计 8B,仅训 188M──Q-Former 仅训 188M──Q-Former 仅占完整系统参数约2.4%──训练成本反映这一点:少量A100 训练几天,而端到端训练需要几周──

质量方面,BLIP-2 在零样本视觉问答(VQA) 上达到或超过 Flamingo-80B,同时小 50倍──桥接器确实有效──

### InstructBLIP 与感知指令的 Q-Former(InstructBLIP ve talimat bilincili Q-Former)

instructBLIP(2023) için Q-Former 额外输入: instruction text itself──交叉注意时,查询现在能访问图像块和 instruction──查询可以针对不同命令专门处理──数汽车描述情绪), learning a single fixed abstract──它在留出任务上取得基准提升──

### MiniGPT-4 ile sadece projector kullanımı ile birlikte

MiniGPT-4 Q-Former'i koruyor, ama tüm diğer bölümleri, sadece tren çıkışlı projeler.

### Neden LLaVA 选择更简单的方案(LLaVA neden daha basit oldu)

LLaVA(2023,第 12.05 课) sıradan iki katlı çok katlı algılama makinesi ile Q-Former'i değiştirir. Her ViT 图像块词元をLLM 空间に投影する.

2026 yılına kadar, bu alan iki yolla ayrılmıştır: 词元预算重要时长视频、多图像)

### 门控交叉注意力:先驱 Flamingo(Gated cross-attention: Flamingo, ata)

Flamingo (第 12.04 课) BLIP-2'den önce aynı geçiş dikkat düşüncesi kullanılmıştı, ancak LLM'nin her katmanını, tek bir köprü cihazı değil, birleştirmek için uygulanmıştır. BLIP-2 gösterir ki, sadece giriş katmanına kadar sıkıştırılabilir ve hala geçerlidir.

### 2026 yılının son soyu)

- S: Eski:BLIP-2、InstructBLIP、MiniGPT-4,以及多数出于词元预算考虑的视频语言模型──
- Farkçı 重采样器(Farkçı resampler):Flamingo 的变体(第 12.04 课);Idefics 家族、Eagle、OmniMAE。
- MLP 投影器(MLP projeksiyoncu):LLaVA、LLaVA-NeXT、LLaVA-OneVision、Cambrian-1。
- Dikkat Havuzu: VİLA、PaliGemma。

Çerçeve programı geçerlidir. Kararlılık sorusu, senin kısıtlamanın, sözcük bütçesinden veya sözcük kalitesinden kaynaklanmasıdır.

```figure
modality-projection
```

## 实际应用(Use It)

`code/main.py`Standart K-Former 式交叉注意力:

1. 模拟 256 个图像块词元(128 维) 』
2. 实例化 32 个可学习查询 (bkz: 32 个可学习查询)
3. 执行缩放点积交叉注意力(Q'dan gelen sorgu,K/V'den gelen resim blok)
4. 通过线性层投影到 LLM 维度 (L.L.M.)
5. 输出 32 个可直接交给LLM 的视觉词元──

Tüm matematik hesaplamaları saf Python'u kullanır. Bu oyuncak örneği olsa da, şekli doğru.

## 交付成果(Gemiş Yap)

本课交付 `outputs/skill-modality-bridge-picker.md` VLM 配置 (Visual Codecording Machine) ⇒ VLM 配置 (Visual Codecording Machine) ⇒ VLM 配置 (VLM 配置) ⇒ VLM 配置 (Visual Codecording Machine) ⇒ VLM 配置 (VLM 配置) ⇒ VLM 配置 (VLM 配置) ⇒ VLM 配置 (VLM 配置) ⇒ VLM 配置 (VLM 配置) ⇒ VLM 配置 (VLM 配置) ⇒ VLM 配置 (VLM 配置) ⇒ VLM 配置 (VLM 配置) ⇒ VLM 配置 (VLM 配置) ⇒ VLM 配置 (VLM 配置) ⇒ VLM 配置 (VLM 配置) ⇒ VLM 配置 (VLM 配置) ⇒ VLM 配置 (VLM 配置) ⇒ VLM 配置 (VLM 配置) ⇒ VLM 配置 (VLM 配置) ⇒ VLM ⇒ VLM ⇒ VLM ⇒ VLM ⇒ VLM ⇒ VLM ⇒ VLM ⇒ VLM ⇒ VLM ⇒ VLM ⇒ VLM ⇒ VLM ⇒ VLM ⇒ VLM ⇒ VLM ⇒ VLM ⇒ VLM ⇒ VLM ⇒ VLM ⇒ VLM ⇒ VLM ⇒ VLM ⇒ VLM ⇒ V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V. V.

## 练习(Eğitimler)

1. PyTorch ile                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         

2. BLIP-2 阶段 1 中,Q-Former 同时运行 ITC、ITM、ITG 三种损失──偽代码 kullanarak kendi ön yönlü işlevi imzasını yazmak── hangi tür bir gereklilik ?

3. Benzümen: Q-Former (Q-Former) (12 katlı, gizli boyut 768) ile iki katlı MLP (MLP) 投影器 (MLP) (MLP) (MLP) (MLP) 投影器) (MLP) (MLP) (MLP) (MLP) (MLP) (MLP) (MLP) (MLP) (MLP) (MLP) (MLP) (MLP) (MLP) (MLP) (MLP) (MLP) (MLP) (MLP) (MLP) (MLP) (MLP) (MLP) (MLP) (MLP) (MLP) (MLP) (MLP) (MLP) (MLP) (MLP) (MLP) (Multiplex) (Multiplex) (Multiplex) (Multiplex) (Multiplex) (Multiplex) (Multiplex) (Multiplex) (Multiplex) (Multiplex) (Multiplex) (Multix) (Multix) (Multix) (Multix) (Multix) (Multix) (Multix) (Multix) (Multix) (Multix) (Multix) (Multix) (Multix) (Multix) (Multix) (Multix) (Multix) (Multix) (Multix) (Multix) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M) (M)) (M) (M)) (M) (M))) (M) (M) (M)) (M)) (M)) (M) (M))) (M) (M)) (M) (M)) (M))) (M) (M)) (M

4. 阅读 BLIP-2 论文(arXiv:2301.12597) 第 3.2 节, Q-Former 如何初始化──解释为什么从BERT-base初始化(而非随机初始化)能加快收──

5. Bir bölüm için 1 FPS 采样为 60 的 10 分钟视频,计算 Q-Former(每 32 词元) ve MLP 投影器(每 576 词元) 的逐词元开销──在为提示词文文留出任何空间之前,每种桥接器最多能将多少放入128k 词元的LLM 上下文窗口?

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 准确含义 |
|------|----------------|------------------------|
| Q-Former | “查询变换器（Querying transformer）” | 带 32 个可学习查询向量的小型变换器，通过交叉注意力关注冻结 ViT 特征 |
| 可学习查询（Learnable queries） | “视觉软提示词” | 固定的一组参数，作为交叉注意力的查询端；按模型学习，由所有输入共享 |
| 交叉注意力（Cross-attention） | “Q 来自这里，K/V 来自那里” | 查询、键和值来自不同来源的注意力；查询借此从 ViT 图像块中提取信息 |
| ITC | “图文对比（Image-text contrastive）” | 应用于 Q-Former 池化查询与文本 CLS 之间的 CLIP 式损失 |
| ITM | “图文匹配（Image-text matching）” | 对经难负样本挖掘的样本对进行二分类，迫使查询辨别细粒度不匹配 |
| ITG | “基于图像的文本生成（Image-grounded text generation）” | 以查询为条件生成文本的因果 LM 损失，迫使查询编码可解码为文本的内容 |
| 两阶段预训练（Two-stage pretraining） | “先表示，后生成” | 阶段 1 单独训练 Q-Former（ITC/ITM/ITG）；阶段 2 接入冻结 LLM，只训练投影 + Q-Former |
| 冻结骨干网络（Frozen backbone） | “不微调” | 视觉编码器和 LLM 权重固定，只训练桥接器 |
| 投影头（Projection head） | “线性映射到 LLM 维度” | 将 Q-Former 输出映射到 LLM 嵌入维度的最终线性层 |
| Perceiver 重采样器（Perceiver resampler） | “Flamingo 的版本” | 类似的可学习查询交叉注意力；Flamingo 对每张图像运行一次以生成固定潜在表示，然后在每个 LLM 层通过门控交叉注意力读取它们 |

## 延伸阅读(Daha Fazla Okumak)

- [Li 等人：BLIP-2（arXiv:2301.12597）](https://arxiv.org/abs/2301.12597):core论文。
- [Li 等人：BLIP（arXiv:2201.12086）](https://arxiv.org/abs/2201.12086): ITC/ITM/ITG kullanımı 三目標的前身──
- [Li 等人：ALBEF（arXiv:2107.07651）](https://arxiv.org/abs/2107.07651)İlk olarak, aşama 1'de eğitim kavramının öncüdür.
- [Dai 等人：InstructBLIP（arXiv:2305.06500）](https://arxiv.org/abs/2305.06500)Bu yüzden, bu bir şey değil.
- [Zhu 等人：MiniGPT-4（arXiv:2304.10592）](https://arxiv.org/abs/2304.10592)Sadece projecörlerin yöntemlerini eğitmek için kullanılır.
- [Jaegle 等人：Perceiver IO（arXiv:2107.14795）](https://arxiv.org/abs/2107.14795)Öğrenilme için kullanılabilir sorguların genel yapısı
