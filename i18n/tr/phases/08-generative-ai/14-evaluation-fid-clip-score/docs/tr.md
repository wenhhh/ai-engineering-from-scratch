# 评估:FID、CLIP 分数与人类偏好(Beyalanma  FID, CLIP Score, Human Preference)

> Her bir üretim modeli sıralaması FID, CLIP, insan tercihleri ve kazanç oranını belirtir.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 01（分类），阶段 2 · 04（评估指标）
**Time:** ~45 分钟

## 问题(Problem)

生成模型按*样本质量(Sample Quality) *和*条件遵循(Conditioning Adherence) *评判──都没有闭式度量──模型需要染染10,000张图像,某种方式给它们数字,你还必须相信这些数字能跨模型类别、分辨率、架构比较──三种指标经受 2014至2026年考试:

- **弗雷歇起始距离（Fréchet Inception Distance，FID）。**Başlangıç 网络特征空间中真实与生成分布间的距离,越低越好──
- **CLIP 分数（CLIP Score）。**Çizgi resimlerin CLIP şekil yerleşimi ve ipucu kelimelerinin CLIP 文本嵌入间余弦相似性,越高越好,衡提示词遵循──
- **人类偏好（Human Preference）。**两个模型在同一提示词上对决,由人类 (或 GPT-4 级模型) 选更好,再汇总为 Elo 分数――

☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐ ☐      ☐                                                                                                                                                                                                                 

## 概念(Konsep)

![FID、CLIP 与偏好：三个维度，不同失效模式](../assets/evaluation.svg)

### FID:样本质量(FID  örnek kalitesi)

Heusel 等(2017)。步骤:

1. 提取 N 张真实图像与 N 张生成图像的 Inception-v3 特征(2048 维) 』
2. Hedefler:$\mu_r, \mu_g$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\Sigma_r, \Sigma_g$- Evet.
3. $\text{FID} = \lVert \mu_r - \mu_g \rVert^2 + \mathop{\mathrm{Tr}}\left(\Sigma_r + \Sigma_g - 2 \cdot (\Sigma_r \cdot \Sigma_g)^{0.5}\right)$- Evet.

Açıklama: Özellikler: Uzaydaki iki çoklu yükseklik dağılımları arasındaki                                                                                                                                                                                                                                                     

失效模式:
- **小 N 时有偏。**FID, özellik dağılımında hesaplanan ortalama,小 N 低估协方差, give up虚低 FID──始终使用 $N \ge 10{,}000$- Evet.
- **依赖 Inception。**ImageNet'in alanından uzaklaştırılmış olarak, FID­ı kullanmak için özel özellik çekim makinesi kullanılması gerekir.
- **刷分。**过拟合 Inception 先验可降低 FID,却不提升视觉质量──用下文 CMMD 应对──

### CLIP 分数:提示词遵循(CLIP puanı  hızlı katılım)

Radford 等(2021) ・・・对生成图像与提示词:

```text
clip_score = cos_sim( CLIP_image(x_gen), CLIP_text(prompt) )
```

30k 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张 张                                                                                                                                                                                                                                                                                                                                                            

失效模式:
- **CLIP 自身盲点。**CLIP'in komploları zayıf,  mavi küresel üzerinde kırmızı katman  sürekli başarısızdır.
- **短提示词偏差。**现实数据中短提示词有更多 CLIP 图像匹配──长提示词 在机器上分数较低──
- **提示词刷分。**提示词加入高质量、4k、杰作会升高 CLIP 分数,但不改善图文绑定──

CMMD(Jayasumana 等,2024)修复部分问题: CLIP Özellikleri ile Başlangıç, en büyük ortalama değer farkı ile değiştirmek için, Maksimum Ortalama Ayrılık, MMD) ile değiştirmek için, daha能检测细微质量差别──

### İnsan tercihleri  temel gerçek)

提示选择词集合,用模型 A、B 生成,将配对展示给人类或强大语言模型 (LLM) 裁判,把胜负汇总为 Elo 或 Bradley-Terry 分数――基准包括:

- **PartiPrompts（Google）**:1,600 个多样提示词,12 类──
- **HPSv2**:107k 人类标注, geniş çapta otomatik temsilci gösterge olarak kullanılır.
- **ImageReward**# # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # # #
- **PickScore**Bu yüzden, bu bir şey değil.
- **Chatbot Arena 式图像竞技场**- ...https://imagearena.ai/- Evet.

失效模式:
- **裁判差异。**Bilimsel ve uzman olmayanlar farklı tercihler yaparlar.
- **提示词分布。**精选提示词可能偏某类模型, must record distribution──
- **LLM 裁判奖励投机（Reward Hacking）。**GPT-4 Yargıçları, insanlık arasında bir nizam kurmak için çok güzel ama yanlış bir çıkış ve aldatmaca yapıldı.

## 组合使用(Birlikte kullanın)

生产评估 raporunun içeriği:

1. 10k ila 30k örneklerde, gerçek dağılımlı FID'lerin örnek kalitesi oranında
2. Aynı grup örnek karşı karşısındaki öneriler
3. Öte yandan, bu durumun daha da kötüye gitmesi için bir öncü olarak seçilmiştir.
4. 失效模式分析:随机抽取 50 输出,标记已知问题(手部解剖、文字染、物体数一致性)

单一标标都不可信――三个相互证证的标标加定性评审,才支结论――

```figure
gx-fid-distributions
```

## 动手实现(Build It)

`code/main.py`Sinte                                                                                                                                                                                                                                                              

- 小 N 与大 N 的 FID 计算及其偏差──
- Özellikler Toplama间余弦相似度形式的CLIP 分数──
- 合成偏好流驱动的 Elo 更新规则──

### 第 1 步:四行实现 FID(Adım 1: Dört satırda FID)

```python
def fid(real_features, gen_features):
    mu_r, cov_r = mean_and_cov(real_features)
    mu_g, cov_g = mean_and_cov(gen_features)
    mean_diff = sum((a - b) ** 2 for a, b in zip(mu_r, mu_g))
    trace_term = trace(cov_r) + trace(cov_g) - 2 * sqrt_cov_product(cov_r, cov_g)
    return mean_diff + trace_term
```

### 第 2 步:CLIP 式余弦相似度(Adım 2: CLIP tarzı kozine benzerlik)

```python
def clip_like(image_feat, text_feat):
    dot = sum(a * b for a, b in zip(image_feat, text_feat))
    norm = math.sqrt(dot_self(image_feat) * dot_self(text_feat))
    return dot / max(norm, 1e-8)
```

### 第 3 步:Elo 汇总(Adım 3: Elo toplama)

```python
def elo_update(r_a, r_b, winner, k=32):
    expected_a = 1 / (1 + 10 ** ((r_b - r_a) / 400))
    actual_a = 1.0 if winner == "a" else 0.0
    r_a_new = r_a + k * (actual_a - expected_a)
    r_b_new = r_b - k * (actual_a - expected_a)
    return r_a_new, r_b_new
```

## 常见陷(Şeytanlar)

- **N=1000 的 FID。**N 低于 10k 时这种启发式不可靠――报告低 N FID'in makalesi şafak分――
- **跨分辨率比较 FID。**Başlangıç'ın 299×299 缩放会改变特征分布,只在匹配分辨率下比较──
- **仅报告一个种子。**En azından 3 tane tane tane çalıştır.
- **负向提示词抬高 CLIP 分数。**Bazı su akımları, birleştirilmiş birleştirme yoluyla, birleştirilmiş birleştirme yoluyla, birleştirilmiş birleştirme yoluyla, birleştirilmiş birleştirilmiş birleştirme yoluyla, birleştirilmiş birleştirilmiş birleştirilmiş birleştirme yoluyla, birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiş birleştirilmiştir.
- **提示词重叠造成 Elo 偏差。**两模型若训练时都见过基准提示词,Elo就无意义――使用留出提示词集──
- **付费众包人评偏差。**Prolific、MTurk 标注者偏年轻、偏技术友好──混合招募美术/设计专家──

## 实际应用(Use It)

2026 yıl üretim değerlendirme programı:

| 支柱 | 最低要求 | 推荐 |
|--------|---------|-------------|
| 样本质量 | 10k 样本对留出真实集的 FID | 加 5k CMMD 与逐类子集 FID |
| 提示词遵循 | 30k CLIP 分数 | 加 HPSv2、ImageReward、视觉问答（Visual Question Answering，VQA）式问答 |
| 偏好 | 相对基线的 200 对盲测 | 加 2000 对人评、LLM 裁判、Chatbot Arena |
| 失效分析 | 人工标记 50 个 | 人工标记 500 个，加自动安全分类器 |

Dört temel temel bir raporda bulunur ve sonuçları oluşturur.

## 交付成果(Gemiş Yap)

保存 `outputs/skill-eval-report.md` beceriler yeni model kontrol noktası ve temel çizgi, tam bir değerlendirme planı: örnek miktarı, gösterge, başarısızlık modeli araştırmaları, çekirdek standartları,

## 练习(Eğitimler)

1. **简单。**运行  İşlem`code/main.py`❖ Aynı yapıda dağılımlarda N=100 ile N=1000'in FID'si karşılaştırıldığında, farkın büyüklüğünü rapor etmektedir.
2. **中等。**CMMD'yi gerçekleştirmek için kullanılan CLIP 式 özellikleri kullanmak, FID ile karşılaştırıldığında kalite farkına duyarlılık olarak görülmektedir.
3. **困难。**复现 HPSv2 设置:从 Pick-a-Pic 子集取 1000 个图像与提示词对,偏好微调小型 CLIP 评分器,测量与留出集的一致性之根据偏好微调小型 CLIP 评分器,测量与留出集的一致性──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| FID | “弗雷歇起始距离” | 真实与生成 Inception 特征高斯拟合之间的弗雷歇距离。 |
| CLIP 分数（CLIP Score） | “图文相似度” | CLIP 图像与文本嵌入间余弦相似度。 |
| CMMD | “FID 替代品” | CLIP 特征 MMD，偏差更小，无高斯假设。 |
| IS | “起始分数” | Exp KL(p(y|x) || p(y))；与现代模型质量相关性差，已退役。 |
| HPSv2 / ImageReward / PickScore | “学习得到的偏好代理” | 在人类偏好上训练的小模型，用作自动裁判。 |
| Elo | “国际象棋等级分” | 配对胜负的 Bradley-Terry 汇总。 |
| PartiPrompts | “基准提示词集” | Google 精选的 1,600 个提示词，覆盖 12 类。 |
| FD-DINO | “自监督替代品” | 使用 DINOv2 特征的弗雷歇距离（FD），更适合 ImageNet 之外领域。 |

## 生产说明:评估也是推理负载(İşlem notu: değerlendirme de bir sonucu iş yüküdür)

10k örnek hesaplama FID, 10k 张图像──单张 L4 上,10242、50 步 SDXL tabanının tek istek düşüncesi için yaklaşık 11 saat gerekir──评估预算真存在,完全属于离线推理情形:最大化吞吐量,忽略首词元时间(TTFT)──

- **增大批次，忽略延迟。**离线评估就是采用显存可容量的最大静态批次──80GB H100 上用 `pipe(...).images`和 `num_images_per_prompt=8`, gerçekte sadece bir istekten 4 ila 6 kat daha fazla zaman tüketmektedir.
- **缓存真实特征。**Gerçek referans集的 Inception(FID) veya CLIP(CLIP 分数、CMMD)`.npz`Her değerlendirmeyi tekrar yapma.

持续集成 (CCI) /回归门禁: her PR 在 500 样本子集上运行 FID 与 CLIP 分数 (CCI) 持续集成 (CCI) /回归门禁: her PR 在 500 样本子集上运行 FID 与 CLIP 分数 (CCI) 持续集成 (CCI) /回归门禁:

## 延伸阅读(Daha Fazla Okumak)

- [Heusel 等（2017）：双时间尺度更新规则训练的 GAN 收敛到局部纳什均衡（GANs Trained by a Two Time-Scale Update Rule Converge to a Local Nash Equilibrium，FID）](https://arxiv.org/abs/1706.08500):FID 论文。
- [Jayasumana 等（2024）：重新思考 FID：迈向更好的图像生成评估指标（Rethinking FID: Towards a Better Evaluation Metric for Image Generation，CMMD）](https://arxiv.org/abs/2401.09603)- Evet.
- [Radford 等（2021）：从自然语言监督学习可迁移视觉模型（Learning Transferable Visual Models from Natural Language Supervision，CLIP）](https://arxiv.org/abs/2103.00020)- Evet.
- [Wu 等（2023）：HPSv2：全面的人类偏好分数（HPSv2: A Comprehensive Human Preference Score）](https://arxiv.org/abs/2306.09341)- HPSv2
- [Xu 等（2023）：ImageReward：学习和评估文生图的人类偏好（ImageReward: Learning and Evaluating Human Preferences for Text-to-Image Generation）](https://arxiv.org/abs/2304.05977)Fotoğraf Ödülü:
- [Yu 等（2023）：扩展自回归模型以生成内容丰富的文生图（Scaling Autoregressive Models for Content-Rich Text-to-Image Generation，Parti + PartiPrompts）](https://arxiv.org/abs/2206.10789)PartiPrompts:
- [Stein 等（2023）：揭示生成模型评估指标的缺陷（Exposing flaws of generative model evaluation metrics）](https://arxiv.org/abs/2306.04675)Bu, bir çok farklı yöntemi içerir.
