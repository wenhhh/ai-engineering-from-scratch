# 评估:FID、CLIP 分数与人类偏好(Évaluation  FID, CLIP Score, préférence humaine)

> Chaque génération de modèles de classement cite FID, CLIP, et les taux de réussite des préférences humaines. Chaque chiffre a des modèles de défaillance qui peuvent être utilisés délibérément.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 01（分类），阶段 2 · 04（评估指标）
**Time:** ~45 分钟

## 问题(Le problème)

Il faut aussi croire que ces chiffres peuvent traverser les classes de modèles, la résolution, la structure et la comparaison.

- **弗雷歇起始距离（Fréchet Inception Distance，FID）。**Inception 网络特征空间中真实与生成分布间的距离,越低越好──
- **CLIP 分数（CLIP Score）。**Clip de l'image en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en forme de texte en langue en langue en langue en langue.
- **人类偏好（Human Preference）。**两个模型在同一提示词上对决,由人类 (或 GPT-4级模型) 选更好,再汇总为 Elo 分数――

Vous rencontrerez également: 起始分数(Inception Score,IS;基本退役) 核起始距离(Kernel Inception Distance,KID) 、CMMD、ImageReward、PickScore、HPSv2、MJHQ-30k──

## 概念(Le concept)

![FID、CLIP 与偏好：三个维度，不同失效模式](../assets/evaluation.svg)

### FID:样本质量(FID  qualité de l'échantillon)

Il est également un des principaux acteurs de la société.

1. 提取 N 张真实图像与 N 张生成图像的 Inception-v3 特征(2048 维) 』
2. Pour chaque groupe de hauteur de distribution, valeur moyenne calculée $\mu_r, \mu_g$Avec la différence$\Sigma_r, \Sigma_g$Il y a une autre.
3. $\text{FID} = \lVert \mu_r - \mu_g \rVert^2 + \mathop{\mathrm{Tr}}\left(\Sigma_r + \Sigma_g - 2 \cdot (\Sigma_r \cdot \Sigma_g)^{0.5}\right)$Il y a une autre.

Expliquer: caractéristique de la répartition de deux plusieurs niveaux entre la distance de freisance.

失效模式:
- **小 N 时有偏。**FID est calculé en moyenne sur la distribution des caractéristiques, en minuscule N 低估协方差, en donnant une FID − toujours utilisée $N \ge 10{,}000$Il y a une autre.
- **依赖 Inception。**La conception de l'image en ligne est un processus de création d'images en ligne.
- **刷分。**过拟合 Inception 先验可降低 FID,但不提升视觉质量──用下文 CMMD 应对──

### CLIP 分数:提示词遵循(Clip score  rapidement adhérer)

Radford 等(2021)。对生成图像与提示词:

```text
clip_score = cos_sim( CLIP_image(x_gen), CLIP_text(prompt) )
```

En moyenne, 30 000 images sont produites, obtenant une taille comparable entre les modèles.

失效模式:
- **CLIP 自身盲点。**Le modèle peut être CLIP, mais ne suit pas les instructions complexes.
- **短提示词偏差。**现实数据中短提示词有更多 CLIP 图像匹配──长提示词在机器上分数较低──
- **提示词刷分。**提示词加入高质量、4k、杰作会升高 CLIP 分数,但没有改善图文绑定──

CMMD(Jayasumana 等,2024)修复部分问题: Utiliser CLIP特征替换Inception, Utiliser le maximum de moyenne différence(Maximum Mean Discrepancy,MMD) pour remplacer la distance de réparation,更能检测细微质量差别──

### Les préférences humaines sont la vérité fondamentale.

提示选择词集合, using模型 A、B 生成,将配对展示给人类或强大语言模型 (LLM) arbitre,把胜负汇总为 Elo 或Bradley-Terry 分数――基准包括:

- **PartiPrompts（Google）**1 600 个多样提示词, 12 类.
- **HPSv2**:107k 人类标注, largement utilisé comme un indicateur d'agent automatique.
- **ImageReward**Le projet de loi de la Commission européenne sur les droits de l'homme est un projet de loi de la Commission européenne sur les droits de l'homme.
- **PickScore**Le choix de la formation est de 2,6M.
- **Chatbot Arena 式图像竞技场**- Le numéro de la liste:https://imagearena.ai/Ça va.

失效模式:
- **裁判差异。**Les préférences des non-experts et des spécialistes sont différentes, les deux sont utilisées.
- **提示词分布。**精选提示词可能偏某类模型, doit enregistrer la distribution.
- **LLM 裁判奖励投机（Reward Hacking）。**Le GPT-4 sera un arbitre délicat mais trompeur de sortie, pour faire face à la guerre nucléaire.

## 组合使用(Utilisation conjointe)

Le rapport d'évaluation de la production devrait contenir:

1. Sur 10 000 à 30 000 échantillons, la quantité de FID est réellement répartie par rapport à la quantité de échantillons.
2. Comme une série de exemples par rapport à la formule CLIP 分数/CMMD
3. Par rapport au modèle précédent, le taux de victoire de l'aveugle est de 0,5% (environ 0,5%).
4. 失效模式分析:随机抽取 50 输出,标记已知问题(手部解剖、文字染、物体数量一致性)

单一指标都不可信――三个相互证证的指标加定性评审,才支结论――

```figure
gx-fid-distributions
```

## 动手实现(Cachez-le)

`code/main.py`Dans la synthèse, les caractéristiques de l'échelle sont réalisées en utilisant les caractéristiques de la conception de la four-dimension.

- FID  calcul et ses déviations 
- Caractéristiques du groupe de séparations
- 合成偏好流驱动的 Elo 更新规则──

### 第 1 步:四行实现 FID(Étapes 1: FID en quatre lignes)

```python
def fid(real_features, gen_features):
    mu_r, cov_r = mean_and_cov(real_features)
    mu_g, cov_g = mean_and_cov(gen_features)
    mean_diff = sum((a - b) ** 2 for a, b in zip(mu_r, mu_g))
    trace_term = trace(cov_r) + trace(cov_g) - 2 * sqrt_cov_product(cov_r, cov_g)
    return mean_diff + trace_term
```

### 第 2 步:CLIP 式余弦相似度(Étapes 2: similitude cosine-style CLIP)

```python
def clip_like(image_feat, text_feat):
    dot = sum(a * b for a, b in zip(image_feat, text_feat))
    norm = math.sqrt(dot_self(image_feat) * dot_self(text_feat))
    return dot / max(norm, 1e-8)
```

### 第 3 步:Elo 汇总(Étapes 3: Aggrégation d'Elo)

```python
def elo_update(r_a, r_b, winner, k=32):
    expected_a = 1 / (1 + 10 ** ((r_b - r_a) / 400))
    actual_a = 1.0 if winner == "a" else 0.0
    r_a_new = r_a + k * (actual_a - expected_a)
    r_b_new = r_b - k * (actual_a - expected_a)
    return r_a_new, r_b_new
```

## - Je suis en train de vous dire.

- **N=1000 的 FID。**N 低于 10k 时这种 initiation est indéfectible.
- **跨分辨率比较 FID。**Le nombre de variations de la distribution des caractéristiques est réduit de 299×299 à 299×299 en fonction de la résolution de la comparaison.
- **仅报告一个种子。**Au moins trois graines, selon les normes.
- **负向提示词抬高 CLIP 分数。**Certains flux d'eau passent par des suggestions de propositions pour améliorer le CLIP, le contrôle de la vision et le contrôle.
- **提示词重叠造成 Elo 偏差。**两模型若训练时都见过基准提示词,Elo 就无意义──使用留出提示词集──
- **付费众包人评偏差。**Prolific、MTurk 标注者偏年轻、偏技术友好──混合招募美术/设计专家──

## 实际应用(Utilisez-le)

Programme d'évaluation de la production pour l'année 2026:

| 支柱 | 最低要求 | 推荐 |
|--------|---------|-------------|
| 样本质量 | 10k 样本对留出真实集的 FID | 加 5k CMMD 与逐类子集 FID |
| 提示词遵循 | 30k CLIP 分数 | 加 HPSv2、ImageReward、视觉问答（Visual Question Answering，VQA）式问答 |
| 偏好 | 相对基线的 200 对盲测 | 加 2000 对人评、LLM 裁判、Chatbot Arena |
| 失效分析 | 人工标记 50 个 | 人工标记 500 个，加自动安全分类器 |

Les quatre piliers sont placés dans un rapport pour constituer des conclusions.

## 交付成果(Envoyez-le)

保存 `outputs/skill-eval-report.md` compétences de réception de nouveaux modèles de contrôle et de base, élaboration d'un plan d'évaluation complet: échantillonnage, indicateur, défaillance des modèles, critères de base,

## 练习(Les exercices)

1. **简单。**运行  référencement`code/main.py` Rapport sur la différence de grandeur de la distribution de la même composition par rapport à la FID de N=100 et de N=1000
2. **中等。**Il est également possible de réaliser des tests de qualité en utilisant des caractéristiques CLIP synthétiques pour réaliser la CMMD (formula See Jayasumana et autres, 2024) en comparant avec la sensibilité de la FID aux différences de qualité.
3. **困难。**复现 HPSv2 设置: de Pick-a-Pic 子集取 1000 个图像与提示词对, selon les préférences de la petite taille de l'équipe de classement, la mesure et la cohérence de l'équipe de sortie.

## 关键术语(Conditions clés)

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

## 生产说明: evaluação também推理负载(Note de production: l'évaluation est aussi une charge de travail d'inférence)

Pour 10k de l'échantillon calculé FID, signifie générer 10k 张图像──单张 L4 上,10242、50 步 SDXL base de la seule demande de calcul nécessite environ 11 heures── évaluer le budget réel existent, appartient entièrement à l'off-line.

- **增大批次，忽略延迟。**L'évaluation en ligne est l'adoption de la plus grande quantité de stockage statique de stockage.`pipe(...).images`et `num_images_per_prompt=8`Le temps de réception est de 4 à 6 fois plus élevé que le temps de réception.
- **缓存真实特征。**En effet, les données de référence sont disponibles pour les utilisateurs de la même technologie.`.npz`Ne réévaluez pas chaque fois.

持续集成 (Continuous Integration,CI) /回归门禁: chaque PR en 500 样本子集上运行 FID与CLIP 分数(约30分钟); chaque nuit de fonctionnement complet 10k FID、HPSv2 和 Elo。

## 延伸阅读(Profondir la lecture)

- [Heusel 等（2017）：双时间尺度更新规则训练的 GAN 收敛到局部纳什均衡（GANs Trained by a Two Time-Scale Update Rule Converge to a Local Nash Equilibrium，FID）](https://arxiv.org/abs/1706.08500)Le projet de loi de la FID
- [Jayasumana 等（2024）：重新思考 FID：迈向更好的图像生成评估指标（Rethinking FID: Towards a Better Evaluation Metric for Image Generation，CMMD）](https://arxiv.org/abs/2401.09603)Le code de conduite
- [Radford 等（2021）：从自然语言监督学习可迁移视觉模型（Learning Transferable Visual Models from Natural Language Supervision，CLIP）](https://arxiv.org/abs/2103.00020)Je suis désolé.
- [Wu 等（2023）：HPSv2：全面的人类偏好分数（HPSv2: A Comprehensive Human Preference Score）](https://arxiv.org/abs/2306.09341)Le groupe de travail a été chargé de la préparation des travaux.
- [Xu 等（2023）：ImageReward：学习和评估文生图的人类偏好（ImageReward: Learning and Evaluating Human Preferences for Text-to-Image Generation）](https://arxiv.org/abs/2304.05977):ImageReward:
- [Yu 等（2023）：扩展自回归模型以生成内容丰富的文生图（Scaling Autoregressive Models for Content-Rich Text-to-Image Generation，Parti + PartiPrompts）](https://arxiv.org/abs/2206.10789)Les invités:
- [Stein 等（2023）：揭示生成模型评估指标的缺陷（Exposing flaws of generative model evaluation metrics）](https://arxiv.org/abs/2306.04675)Le système de gestion des ressources humaines est un système de gestion des ressources humaines.
