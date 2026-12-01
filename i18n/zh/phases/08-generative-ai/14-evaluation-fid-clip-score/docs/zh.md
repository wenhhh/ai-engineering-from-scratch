# 评估:FID、CLIP 分数与人类偏好

> 每个生成模型排行榜都引用了FID,CLIP 分数和人类偏好竞技场胜率. 每个数字都有可故意利用的失效模式.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 01（分类），阶段 2 · 04（评估指标）
**Time:** ~45 分钟

## 问题问题问题

生成模型按*样本质量(样本质量) *和*条件遵循(条件遵守) *评判――两者都没有闭式度量――模型要染色10,000张图像,某种方法要给它们数字,你还必须相信这些数字可以跨模型类别、分辨率、结构比较──三种指标经受2014至2026年的考试:

- **弗雷歇起始距离（Fréchet Inception Distance，FID）。**网络特征空间中真实与生成分布之间的距离,越低越好.
- **CLIP 分数（CLIP Score）。**生成图像的Clip 图像嵌入与提示词的Clip 文本嵌入间余弦相似度,越高越好,衡提示词遵循──
- **人类偏好（Human Preference）。**两个模型在同一提示词上对决,由人类 (或GPT-4级模型) 选择更好,再汇总为 Elo 分数――

你还会遇到:起始分数(起始分数,IS;基本退役) 核起始距离(内核起始距离,KID) 、CMMD、图像奖励、选择分数、HPSv2、MJHQ-30k──每种都修改前一种某项不足──

## 概念:概念

![FID、CLIP 与偏好：三个维度，不同失效模式](../assets/evaluation.svg)

### 质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量质量

们在们的们里,

1. 提取 N 张真实图像与 N 张生成图像的开始-v3特征(2048维) ⋅
2. 为每组拟高斯分布,计算平均值$\mu_r, \mu_g$与同差$\Sigma_r, \Sigma_g$,我知道.
3. $\text{FID} = \lVert \mu_r - \mu_g \rVert^2 + \mathop{\mathrm{Tr}}\left(\Sigma_r + \Sigma_g - 2 \cdot (\Sigma_r \cdot \Sigma_g)^{0.5}\right)$,我知道.

解释:特征空间中两个多元高斯分布之间的弗雷歇距离――越低,分布越相似――

失效模式:
- **小 N 时有偏。**微小N 低估协方差,给出虚低FID──始终使用$N \ge 10{,}000$,我知道.
- **依赖 Inception。**开始在 ImageNet 上训练――远离 ImageNet 的领域 (人脸,美术,文字图像) 将得到无意义的 FID――应使用领域专用特征提取器――
- **刷分。**过拟合 开始 先验可降低 FID,却不提升视觉质量――用下文 CMMD 应对――

### 快速遵守的 CLIP 分数:提示词遵循

雷德福德等(2021) 〔对生成图像与提示词:

```text
clip_score = cos_sim( CLIP_image(x_gen), CLIP_text(prompt) )
```

在30k张图像生成的平均值中,得到模型中可比较的标志量.

失效模式:
- **CLIP 自身盲点。**模型可以 CLIP 分数高,但没有遵循复杂提示词――
- **短提示词偏差。**现实数据中短提示词有更多的CLIP图像匹配.
- **提示词刷分。**提示词加入高质量、4k、杰作会升高 CLIP 分数,但没有改善图文绑定──

通过Clip特征替换Inception,使用最大平均值差异 (最大平均差异,MMD)替换弗雷歇距离,更能检测微质量差异.

### 人类偏好:评判依据

提示选择词集合,用模型 A、B 生成,将配对展示给人类或强大语言模型LLM) 裁判,把胜负汇总为 Elo 或布拉德利-特里 分数――基准包括:

- **PartiPrompts（Google）**:1,600 个多样提示词,12 类.
- **HPSv2**                                                                                                                                                                                                                                                              
- **ImageReward**图像偏好对,MIT 许可证.
- **PickScore**选择一个选择的2.6M 偏好上训练.
- **Chatbot Arena 式图像竞技场**其他:https://imagearena.ai/其他

失效模式:
- **裁判差异。**不专家和专家偏好不同,两者都使用.
- **提示词分布。**精选提示词可能偏某类模型,必须记录分布.
- **LLM 裁判奖励投机（Reward Hacking）。**据了解,这次的"GPT-4"审判将被漂亮但错误的输出欺骗,

## 组合使用(一起使用)

生产评估报告应包括:

1. 在10k到30k样本上,相对留出真实分布的FID(样本质量)
2. 根据"中国"的统计数据,
3. 相对前一模型的盲测竞技场胜率 (总体偏好) 👇
4. 失效模式分析:随机抽取50个输出,标记已知问题

单一指标都不可信. 三个相互证证的指标加定性评审,才支结论.

```figure
gx-fid-distributions
```

## 动手实现(建立它)

`code/main.py`在合成特征向量上实现FID、类CLIP 分数与Elo 汇总(使用四维向量替代启动特征) ――你会看到:

- 小 N 与大 N 的 FID 计算及其偏差.
- 特征集合间余弦相似度形式的CLIP 分数──
- 合成偏好流驱动的Elo 更新规则──

### 第1步:四行实现FID(第一步:四行FID)

```python
def fid(real_features, gen_features):
    mu_r, cov_r = mean_and_cov(real_features)
    mu_g, cov_g = mean_and_cov(gen_features)
    mean_diff = sum((a - b) ** 2 for a, b in zip(mu_r, mu_g))
    trace_term = trace(cov_r) + trace(cov_g) - 2 * sqrt_cov_product(cov_r, cov_g)
    return mean_diff + trace_term
```

### 第2步:CLIP式余弦相似度 (第2步:CLIP式共弦相似度)

```python
def clip_like(image_feat, text_feat):
    dot = sum(a * b for a, b in zip(image_feat, text_feat))
    norm = math.sqrt(dot_self(image_feat) * dot_self(text_feat))
    return dot / max(norm, 1e-8)
```

### 第3步:Elo 汇总(第三步:Elo汇总)

```python
def elo_update(r_a, r_b, winner, k=32):
    expected_a = 1 / (1 + 10 ** ((r_b - r_a) / 400))
    actual_a = 1.0 if winner == "a" else 0.0
    r_a_new = r_a + k * (actual_a - expected_a)
    r_b_new = r_b - k * (actual_a - expected_a)
    return r_a_new, r_b_new
```

## 常见陷 (陷)

- **N=1000 的 FID。**报告低 N FID 的论文是刷分.
- **跨分辨率比较 FID。**缩放将改变特征分布,只在匹配分辨率下比较.
- **仅报告一个种子。**至少跑3种种子,报告标准差.
- **负向提示词抬高 CLIP 分数。**通过过拟合提示词提高Clip,检查视觉过和.
- **提示词重叠造成 Elo 偏差。**两模型若训练时都见过基准提示词,Elo就无意义――使用留出提示词集――
- **付费众包人评偏差。**果的MTurk标注者偏年轻、偏技术友好──混合招募美术/设计专家──

## 实际应用 (使用它)

2026年生产评估方案:

| 支柱 | 最低要求 | 推荐 |
|--------|---------|-------------|
| 样本质量 | 10k 样本对留出真实集的 FID | 加 5k CMMD 与逐类子集 FID |
| 提示词遵循 | 30k CLIP 分数 | 加 HPSv2、ImageReward、视觉问答（Visual Question Answering，VQA）式问答 |
| 偏好 | 相对基线的 200 对盲测 | 加 2000 对人评、LLM 裁判、Chatbot Arena |
| 失效分析 | 人工标记 50 个 | 人工标记 500 个，加自动安全分类器 |

只有一个报告,才构成结论.

## 交付成果(发送它)

保存`outputs/skill-eval-report.md`△技能接收新模型检查点与基线,输出完整评估计划:样本量,标志,失效模式探针,核标准.

## 练习(练习)

1. **简单。**运行`code/main.py`△在同一合成分布上比较N=100与N=1000的FID,报告偏差幅度.
2. **中等。**通过合成CIP 式特征实现CMMD (见Jayasumana等,2024),与FID相比,对质量差异的敏感性.
3. **困难。**复现 HPSv2 设置:从 Pick-a-Pic 子集取 1000 个图像与提示词对,根据偏好微调小型 CLIP 评分器,测量与留出集的一致性──

## 关键术语(关键条款)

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

## 生产说明:评估也是推理负载(生产注:评估也是推断工作负载)

对于10k样本计算FID,意味着生成10k张图像――单张 L4 上,10242、50步 SDXL基础的单请求推理需要11小时――评估预算真实存在,完全属于离线推理情形:最大化吞吐量,忽略首词元时间(TTFT) ――

- **增大批次，忽略延迟。**离线评估是采用可容量的最大静态批次.`pipe(...).images`和 `num_images_per_prompt=8`实际的时间比单次请求快4至6倍.
- **缓存真实特征。**实际参考集的开始(FID) 或 CLIP(CLIP 分数、CMMD) 特征提取只运行*一次*,保存为`.npz`不要每次重复评估.

持续集成 (CCI) /回归门禁:每一个PR 在500个样本子集上运行FID与CLIP 分数(约30分钟);每晚运行完整 10kFID、HPSv2和Elo。

## 延伸阅读(进一步阅读)

- [Heusel 等（2017）：双时间尺度更新规则训练的 GAN 收敛到局部纳什均衡（GANs Trained by a Two Time-Scale Update Rule Converge to a Local Nash Equilibrium，FID）](https://arxiv.org/abs/1706.08500)其他国家:
- [Jayasumana 等（2024）：重新思考 FID：迈向更好的图像生成评估指标（Rethinking FID: Towards a Better Evaluation Metric for Image Generation，CMMD）](https://arxiv.org/abs/2401.09603)们都在着.
- [Radford 等（2021）：从自然语言监督学习可迁移视觉模型（Learning Transferable Visual Models from Natural Language Supervision，CLIP）](https://arxiv.org/abs/2103.00020)现在,我们要去做什么?
- [Wu 等（2023）：HPSv2：全面的人类偏好分数（HPSv2: A Comprehensive Human Preference Score）](https://arxiv.org/abs/2306.09341),我很高兴.
- [Xu 等（2023）：ImageReward：学习和评估文生图的人类偏好（ImageReward: Learning and Evaluating Human Preferences for Text-to-Image Generation）](https://arxiv.org/abs/2304.05977)照片: 图片奖励
- [Yu 等（2023）：扩展自回归模型以生成内容丰富的文生图（Scaling Autoregressive Models for Content-Rich Text-to-Image Generation，Parti + PartiPrompts）](https://arxiv.org/abs/2206.10789)参与的提示
- [Stein 等（2023）：揭示生成模型评估指标的缺陷（Exposing flaws of generative model evaluation metrics）](https://arxiv.org/abs/2306.04675)失效模式综述
