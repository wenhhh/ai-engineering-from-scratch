# LLaVA 与视觉指令微调(LLaVA ve Görsel Talimat Düzenleme)

> LLaVA(2023 yılının 4 月) küresel olarak en çok kopyalanmış çok modoldaki yapıtıdır. BLIP-2'nin Q-Former'ini iki katlı MLP ile değiştirdi, Flamingo'nun kapı kontrol kesiminin dikkatini basit bir sözcükle değiştirdi ve GPT-4'yi kullanarak, basit metinde üretilen 158k 轮视觉指令数据训练――2023 ile 2026 yılları arasında inşa edilen VLM'in tüm uygulayıcıları, bir çeşit LLaVA 变体――LLaVA-1.5'i kullanarak MLP projektoru ile 336px kodlayıcı, LLaVA-NeXT'i kullanarak yüksek çözünürlükte girilen Res bölükler, LLaVA-OneVision'u aynı programda birleştirdi.

**Type:** Build
**Languages:** Python, TypeScript（标准库，投影器 + 指令模板构建器）
**Prerequisites:** 阶段 12 · 02（CLIP）、阶段 11（LLM 工程，LLM Engineering：指令微调）
**Time:** ~180 分钟

## 学习目标(Eğitim hedefleri)

- 构建两层多层感知机(MLP)投影器,将 ViT 图像块嵌入(1024 维)映射到LLM 嵌入维度(4096 维)。
- LLaVA 两阶段方案:(1) 558k 描述对上对齐投影机;(2) GPT-4 生成的 158k 轮数据上进行视觉指令微调)
- 构建包含图像词元占位符、系统提示词和用户/助手轮次的 LLaVA 形式提示词──
- 解释为何尽管Q-Former 在词元预算上占优,社区仍然从Q-Former 转向MLP──

## 问题(Problem)

BLIP-2'nin Q-Former (BİZİN 12.03 课) resim 32 个词元に圧縮される.

İlk olarak, Q-Former edinilir, ama kaybı son görev değildir.

İkinci olarak, Q-Former   188M 参数 gerektirir; LLaVA'nın 2023 yılındaki ölçek altında, LLM 协同设计──更换 LLM,重新训练 Q-Former;更换视觉编码器,也重新训练── her bir kitle ayrı ayrı bir araştırma projesi vardır──

LLaVA'nın cevabı şaşırtıcı bir şekilde basit: Get ViT'in 576 図像ブロック词元, let each pass through two layers MLP(`1024 → 4096 → 4096`Bu nedenle, bu programın tümü, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir sonraki aşamada, bir aşamada, bir aşamada, bir aşamada, bir aşamada, bir aşamada, bir aşamada, bir aşamada, bir aşamada, bir aşaya geçecek, bir aşaya geçecek, bir aşaya geçecek, bir aşaya geçecek.

LLaVA'nın ikinci açısı ise, resmin COCO tanımlaması ve sınır çerçevesini kullanmak.

Sonuç olarak, 8 A100'in bir gün içinde çalışması, MMMU'nun Flamingo'yu yenmesi ve 2023 yılı sonuna kadar 50+ bölge oluşturması ile birlikte genişletilmiş bir açık kontrol noktası sunuldu.

## 概念(Konsep)

### 架构(Mimarlık)

7B  ölçekli LLaVA-1.5:
- 视觉编码器:CLIP ViT-L/14 @ 336(阶段 1 结,阶段 2 可选解)
- 投影器(Projector): GELU 激活的两层 MLP,`1024 → 4096 → 4096`- Evet.
- LLM:Vicuna-7B v1.5(13B 变体使用Vicuna-13B;后来的分支转向Llama-3.1-8B)

图像 + 文本提示词的前向传播:

```
img -> ViT -> 576 个 1024 维图像块
patches -> MLP -> 576 个 4096 维词元
prompt: system + "<image>" 占位符 + 用户问题
用 576 个投影后的词元替换 <image> 词元
将完整序列输入 LLM
解码响应
```

图像占据 LLM 上下文的 576 个词元──上下文的2048 时,留给文本的1472 个词元; 上下文的32k 时,这个点占用几乎可以忽略──

### 阶段 1:投影器对齐(Stage 1: projektor düzeni)

结 ViT,结 LLM, 结, 训练两层 MLP──数据集是558k 个图像描述对LAION-CC-SBU)──损失在投影后的图像词元条件下,对描述进行语言建模──

Bu süre içinde, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra bir süre sonra, bir süre sonra bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra bir süre sonra, bir süre sonra bir süre sonra, bir süre sonra bir süre sonra bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra bir süre sonra, bir süre sonra bir süre sonra, bir süre sonra bir süre sonra bir süre sonra, bir süre bir süre sonra, bir süre bir süre bir süre sonra, bir süre bir süre bir süre sonra, bir süre bir süre sonra, bir süre bir süre bir süre bir süre bir süre bir süre bir süre bir süre, bir süre, bir süre bir süre bir süre, bir süre bir süre bir süre bir süre, bir süre bir süre bir süre, bir süre bir süre bir süre bir süre bir süre, bir süre, bir süre bir süre bir süre, bir süre bir süre bir süre bir süre, bir süre, bir süre, bir süre, bir süre bir süre, bir süre bir süre bir süre, bir süre, bir süre, bir süre, bir süre bir süre bir süre bir süre bir süre bir süre bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre, bir süre bir süre, bir

### 阶段 2:视觉指令微调(Stage 2: görsel talimat ayarlama)

解投影器 (→ hala eğitimli) 』解 LLM (→ genellikle tüm miktarda, bazen LoRA kullanır) 』 kullanın 158k 轮视觉指令数据训练──

在命令数据――Liu 等人通过以下方式生成:
1. Çekilmiş bir resim.
2. 提取文本描述(5 条人工描述 + 边界框列表) 』
3. Üç ipucu GPT-4'e gönder:
   - Konu: Bu görüntü etrafında kullanıcı ve yardımcıların bir bölümünü oluşturmak.
   - 详细描述:对图像做丰富、详细描述──
   - 复杂推理:  bir soru sormak için bir görüntü üzerinde düşünülmesi gerekir, sonra cevaplamak için 
4. GPT-4 输出解析为(指令、回答)对。

Tüm süreç doğrudan görüntülerle temas etmiyor, sadece metin açıklaması kullanıyor. GPT-4'ün gerçek anlamda mantıklı görünen görüntüler ve içerik görüntüler üretmesi halüsinasyonlu bir süreçtir.

### Neden topluluk bu programı kopyalanmış?

- 无需调节阶段 1 Özel Kayıp, tüm yolla LM 损失──
- 投影機 eğitimi birkaç gün değil birkaç saat sürer.
- Sadece yeniden eğitilmeli projector, on can can substitute LLM(LLaVA-Llama2、LLaVA-Mistral、LLaVA-Llama3)
- GPT-4'i kullanmak için yeni alanlarda veri üretimi maliyeti düşük.

### LLaVA-1.5 ile LLaVA-NeXT(LLaVA-1.5 ve LLaVA-NeXT)

LLaVA-1.5(2023 年 10 月) 新增:
- Yapılan çalışmaların birincil olarak yapılması gereken bir çalışma.
- Daha iyi sistem önerisi kelimesi.
- İki kat MLP 投影器 değiştirdi başlangıç tek liniyel kat, ve 336px'ın CLIP ViT-L/14(576 个词元) değiştirdi 224px(256 个词元)。
- 论文中的一种网格切分高清(HD)变体, sonra LLaVA-NeXT tarafından AnyRes olarak 推出。

LLaVA-NeXT(2024 yıl 1 月)新增:
- AnyRes: yüksek çözünürlüklü görüntüler 336x336'dan kesilmiş 2x2 veya 1x3 ızgaradan oluşan kesilmiş parçalar, tekrar bir 张 tümleşmiş düşük çözünürlüklü kısaltma çizelgesi ekleyerek. Her parça 576 个词元──2x2 网格加缩略图 haline gelir.
- 混合 ShareGPT4V(高质量 GPT-4V 描述) 的更好指令数据──
- Daha güçlü temel LLM ((Mistral-7B、Yi-34B)

### LLaVA-OneVision

Bölüm 12.08  Ders OneVision üzerinde derinlemesine konuşacak. Kısacası, aynı projector kullanır, ancak ders programı eğitimi ile (Kurikulum) tek bir modelin tek bir resim, çok bir resim ve video kapsamına geçmesini sağlar.

### 与 Q-Former 比较(Q-Former ile karşılaştırma)

| | Q-Former（BLIP-2） | MLP（LLaVA） |
|---|---|---|
| 每张图像的视觉词元 | 32 | 576（基础）或约 2880（AnyRes，2x2 网格） |
| 可训练参数 | 188M + LM | ~22M（7B）+ LM |
| 阶段 1 损失 | ITC+ITM+ITG | 仅 LM |
| LLM 替换 | 需要重新训练 | 最少量重新训练即可替换 |
| 多图像 | 不便 | 自然支持（拼接） |
| 视频 | 不便 | 自然支持（逐帧拼接） |
| 词元预算 | 小 | 大 |

MLP 胜在简单和词元灵活性,Q-Former 胜在词元预算──2023 yılının sonuna kadar,词元预算 artık ana bir kısıtlama değil.

### 提示词格式(Könüllü biçim)

```
一个好奇的人类与人工智能助手之间的对话。助手会对人类的问题给出有帮助、详细且礼貌的回答。USER: <image> 详细描述这张图像。ASSISTANT: 图像展示了……
```

`<image>`Bu nedenle, bu yeni girişlerin bir sonraki aşamasında, bu yeni girişlerin bir sonraki aşamasında, bu yeni girişlerin bir sonraki aşamasında, bu yeni girişlerin bir sonraki aşamasında, bu yeni girişlerin bir sonraki aşamasında, bu yeni girişlerin bir sonraki aşamasında, bu yeni girişlerin bir sonraki aşamasında, bu yeni girişlerin bir sonraki aşamasında, bu yeni girişlerin bir sonraki aşamasında, bu yeni girişlerin bir sonraki aşamasında, bu yeni girişlerin bir sonraki aşamasında, bu yeni girişlerin bir sonraki aşamasında, bu yeni girişlerin bir sonraki aşamasında, bu yeni girişlerin bir sonraki aşamasında, bu yeni girişlerin bir sonraki aşamasında, bu yeni girişlerin bir sonraki aşamasında, bu yeni girişlerin bir sonraki aşamasında, bu yeni girişlerin bir sonraki aşamasında, bu yeni girişlerin bir sonraki aşamasında, bu yeni bir aşamasında, bu yeni bir aşamasında, bu yeni bir aşamasında, bu aşamasında, bu aşamasında, bu aşamasında, bu aşamasında, bu aşamasında, bu aşamasında, bu aşamasında, bir aşamasında, bir aşamasında, bir aşamasında, bir aşamasında, bir aşamasında, bir aşamasında, bir aşamasında, bir aşamasında, bir aşamasında, bir aşamasında, bir aşamasında, bir aşamasında, bir aşamasız olarak, bir aşamasız olarak, bir aşamasız olarak, bir aşamasız olarak, bir aşamasız olarak, bir aşamasız olarak, bir aşamasız olarak, bir aşamasız olarak, bir aşamasız olarak, bir aşamasız olarak, bir aşamasız olarak, bir aşamasız olarak, bir aşamasız olarak, bir aşamasız olarak, bir aşamasız olarak, bir aşamasız olarak, bir aşamasız, bir aşamasız olarak, bir aşamasız, bir aşamasız, bir aşamasız, bir aşamasız, bir aşamasız, bir aşamasız, bir aşamasız, bir aşamasız, bir aşamasız, bir aşamasız, bir aşamasız, bir aşamasız, bir aşamasız, bir aşamasız, bir aşaması, bir aşaması, bir aşaması, bir aşaması, bir aşaması

### 参数经济性 (parametre ekonomisi)

LLaVA-1.5-7B 参数明细:
- CLIP ViT-L/14 @ 336:303M(阶段 1 结,阶段 2 常解)
- 投影器(2 个线性层): yaklaşık 22M 可训练参数──
- Llama-7B:7B
- 总计:7.3B 参数──阶段 2 可训练部分:完整 7B + 22M 投影器──

阶段 2 训练成本:8xA100 上约 20 小时──这是关键数字:一天、一个节点、可复现──这是LLaVA 广泛传播的原因──

```figure
mm-llava-projector
```

## 实际应用(Use It)

`code/main.py`实现:

1. 纯 Python 两层 MLP 投影器(玩具规模维度为 16 → 32 → 32)。
2. 提示词构建流水线:系统提示词 + 将 `<image>`替换为 N 个投影词元 + 用户轮次 + 助手生成占位符──
3. 可视化 576 词元视觉块在LLM 上下文中的占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占

## 交付成果(Gemiş Yap)

本课交付 `outputs/skill-llava-vibes-eval.md` LLaVA Family Checkpoint, bu uygulamada 10 条提示词的直观评估 (直观评估) bulunmaktadır.

## 练习(Eğitimler)

1. 计算 `1024 → 4096 → 4096`双层 MLP 投影机的可训练参数──含 GELU 和偏置时,它占 LLaVA-13B 的比例是多少?

2.                                                                                                                                                                                                                                                               

3. LLaVA-NeXT 博客的 AnyRes 部分──计算 1344x672 图像在 AnyRes 下的视觉词元数,与 336x336 时的基础 576 词元比较──

4. LLaVA 阶段 1 投影器使用描述上的 LM 损失训练──如果跳过阶段 1,直接进入阶段 2(视觉指令微调),会怎样?引用Prismatic VLMs 消融实验(arXiv:2402.07865)

5. LLaVA-Instruct-150k GPT-4 ve COCO kullanılarak 生成指示── yeni alanlara yönelik, 医学 X光、卫星图像), 生成領域の指示の四歩データ流水線── her adım hangi sorunun ortaya çıkabileceğini açıklar?

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 准确含义 |
|------|----------------|------------------------|
| 投影器（Projector） | “MLP 桥接器” | 采用 GELU 的两层 MLP，将 ViT 维度映射为 LLM 维度 |
| 图像词元（Image token） | “<image> 占位符” | 推理前被 N 个投影视觉词元替换的提示词标记 |
| 视觉指令微调（Visual instruction tuning） | “LLaVA 阶段 2” | 使用 GPT-4 生成的（图像、指令、回答）三元组训练 |
| 阶段 1 对齐（Stage 1 alignment） | “投影器预训练” | 冻结 ViT 和 LLM，使用描述上的 LM 损失训练投影器 |
| AnyRes | “多裁剪分块” | 将高分辨率图像切成瓦片网格，并拼接每块的视觉词元 |
| LLaVA-Instruct | “GPT-4 生成” | 使用 COCO 描述 + GPT-4 合成的 158k 个指令—回答对 |
| 视觉编码器冻结（Vision encoder freeze） | “锁定骨干网络” | CLIP 权重在阶段 1 不更新，有时阶段 2 也不更新 |
| ShareGPT4V | “更好的描述” | GPT-4V 生成的 1M 条密集描述，用于更高质量对齐 |
| 视觉问答（VQA） | “Visual question answering” | 回答关于图像的自由形式问题的任务 |
| Prismatic VLMs | “设计空间论文” | Karamcheti 2024 年的消融实验，系统测试投影器和数据选择 |

## 延伸阅读(Daha Fazla Okumak)

- [Liu 等人：《视觉指令微调（Visual Instruction Tuning）》（arXiv:2304.08485）](https://arxiv.org/abs/2304.08485)LLaVA 论文。
- [Liu 等人：《通过视觉指令微调改进基线（Improved Baselines with Visual Instruction Tuning）》（arXiv:2310.03744）](https://arxiv.org/abs/2310.03744):LaVA-1.5
- [Chen 等人：ShareGPT4V（arXiv:2311.12793）](https://arxiv.org/abs/2311.12793):密集描述数据集──
- [Karamcheti 等人：Prismatic VLMs（arXiv:2402.07865）](https://arxiv.org/abs/2402.07865): design空间消融──
- [Li 等人：LLaVA-OneVision（arXiv:2408.03326）](https://arxiv.org/abs/2408.03326)Bir resim, bir resim, bir video.
