# Janus-Pro:统一多模态模型的解编码器 (Codeurs découplés pour les modèles multimodaux unifiés)

> 统一多模态模型存在不可避免的矛盾――理解需要语义特征,即 SigLIP或 DINOv2 输出、富含概念级信息的向量――生成需要便于重建编码,即能组合重原出清晰像素的向量化(VQ) 词元――单个编码器无法兼顾这两个目标――Janus(DeepSeek,2024年10月) 和 Janus-Pro(DeepSeek,2025年1月) considère que la solution est de stopper强:将两编码器解──变换器.

**Type:** Build
**Languages:** Python, TypeScript（标准库，双编码器路由 + 共享主体信号）
**Prerequisites:** 阶段 12 · 13（Transfusion），阶段 12 · 14（Show-o）
**Time:** ~120 分钟

## Objectifs d'apprentissage)

- Expliquer pourquoi le partage d'un seul codeur va sacrifier la compréhension ou la qualité de production.
- 描述 Janus-Pro 的路由: comprendre les entrées des tâches en utilisant SigLIP Caractéristiques, générer les entrées et sorties des tâches sont utilisés VQ 词元。
-  Suivre les résultats obtenus par Janus-Pro en Janus incapable de réussir 
- Comparer avec le système de gestion de la gestion des ressources humaines et de l'économie de l'environnement

## 问题(Le problème)

统一模型让理解与生成共享变换器主体──此前的尝试(Chameleon、Show-o、Transfusion)均在两方向使用同视觉分词器──这种分词器是一种折中:

- 针对重建(生成)优化:VQ-VAE 能捕获细粒度像素细节, mais les mots qui se produisent sont en termes de séquence inférieurs.
- 针对语义(理解) Optimisation:SigLIP 嵌入会将猫的图像聚集到猫词元附近,但无法实现良好重建──

Le prix de la transfusion a été élevé, l'une des directions ayant subi une perte de qualité. Janus-Pro a suggéré: puisque les besoins des tâches sont différents, pourquoi ne pas utiliser un mot-clé ?

## 概念(Le concept)

### 解视觉编码(Codeur visuel découlé)

L'architecture de Janus-Pro sera divisée en deux éditeurs:

- Comprendre le chemin.
- 生成路径──输入图像(如果以现有图像为条件)→ VQ 分词器 → 词元 ID → 变换器主体──
- 输出生成──变换器预测的图像词元 → VQ 解码器 → 像素──

变换器 主体共享── 主体上游和下游的所有部分都针对各自的任务──

输入通过提示词格式区分:`<understand>`标签路由到 SigLIP;`<generate>`路由到VQ── peut également être déterminé en fonction de l'objet.

### Pourquoi ça marche)

Comprendre la perte de réception SigLIP Traits, CLIP 风格预训已经使这些特征适合表示语义相似性――由于输入特征更适合该任务, la performance du modèle de perception基准 est meilleure que Show-o / Transfusion――

Produit et perte de résistance à la réparation de la structure de l'image.

Il est également possible de faire des changements de données et de paramètres suffisamment nombreux pour que le sujet puisse s'adapter à ces changements.

### Numéro de données: Janus vs Janus-Pro

Janus (original, arXiv 2410.13848) introduit la connaissance, mais la taille est plus petite (1.3B 参数,数据有限) ∼ Janus-Pro (arXiv 2501.17811) a étendu la taille:

- 参数 augmenté à 7B (original: 1,3B)
- 阶段 1 (对齐) 图文对对从72M 增加到90M
- Les données de la phase 2 (统一训练) ont augmenté de 26M à 72M.
- 阶段 3 新增 200k 条 image génération de commandes

Le résultat est: Janus-Pro-7B sur MMMU est égal à LLaVA (environ 60,3 contre environ 58), et sur GenEval est supérieur à DALL-E 3 (environ 0,80 contre 0,67): un modèle ouvert, compétitif dans les deux directions de la capacité unifiée.

### JanusFlow:整流流变体(JanusFlow  la variante de flux rectifiée)

JanusFlow(arXiv 2411.07975) va remplacer le VQ 生成路径 par le整流流(Réctifié flux) générer路径(连续)。 ce décompte est devenu utilisé pour comprendre SigLIP + utilisé pour générer le整流流。 la qualité est encore améliorée。 l'architecture est toujours un sujet de partage de codeur

### 共享主体的职责(Le travail du corps partagé)

Le changement de la structure de l'équipement de traitement est un processus de traitement, mais il est confronté à deux types de distribution de l'entrée.

- Pour comprendre: recevoir SigLIP attributs + 文本词元 → 自回归地输出文本。
- Pour la génération:接收文本词元 +(可选的图像 VQ 词元)→ 自归地输出图像 VQ 词元。

Chaque bloc du principal n'a pas de pouvoir de propriété modélisé.

Il est intéressant de noter que Janus-Pro  les sujets peuvent être initiés à partir de pré-entraînement LLM ∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞∞

### Comparé à InternVL-U

Le programme de formation de l'international (international) est le programme de formation de l'année 2026 et comprend:

- Le groupe de formation de l'international (InternVL3)
- 解编码器路由(SigLIP 输入,VQ + 扩散头输出)
- 统一的理解 + 生成 + 编辑。

InternVL-U a intégré l'architecture de Janus-Pro dans un cadre plus large.

### 局限(Limitations)

Le codeur a augmenté la complexité de l'architecture. Il faut entraîner deux mots, maintenir deux voies d'entrée, faire face à deux groupes de failles. Pour les produits non produits, Janus-Pro appartient à un sur-design, il faut choisir un modèle de compréhension de la série LLaVA.

Pour les produits qui n'ont pas besoin de compréhension, la capacité de Janus-Pro dépasse la demande, il faut choisir Stable Diffusion 3 / Flux 模型。

Pour les deux produits dont nous avons besoin, Janus-Pro est aujourd'hui une référence à l'architecture ouverte.

```figure
l5-janus-decouple
```

## 动手使用(Utilisez-le)

`code/main.py`模拟 Janus-Pro 路由:

- 两个模拟编码器:类 SigLIP 编码器(生成 256 维语义向量) et类 VQ 编码器(生成整数编码)
- Un indicateur de l'étiquette de tâche choisir un codeur.
- Un sujet commun (en revanche), peu importe le codeur du mot, tout le monde peut le traiter.
- Il s'agit d'une série de mesures visant à améliorer la qualité de la vie des personnes.

打印 3 个示例的路由路径:图像问答、文生图(T2I) 图像编辑──

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-decoupled-encoder-picker.md` En donnant une perspective d'obtenir un produit de qualité et de capacité de compréhension de la vie en même temps que celui de la première ligne, il choisit entre Janus-Pro、JanusFlow et InternVL-U et propose des suggestions de taille de données spécifiques.

## 练习(Les exercices)

1. Janus-Pro-7B sur GenEval est supérieur à DALL-E 3 ⋅ expliquer pourquoi un modèle 7B ouvert peut rivaliser avec le modèle spécialisé avant de générer, mais ne peut pas le faire dans la compréhension ⋅

2. 实现路由函数:给定提示词文本,将其分类为 `understand`Ou `generate`Comment faire pour résoudre ce problème ?

3. JanusFlow va remplacer le VQ 路径 par le flux total.

4. Pour Janus-Pro 架构 proposer une quatrième tâche, en ajoutant à nouveau un décodeur pour le traitement.

5. 阅读Janus-Pro 第 4.2 节 关于数据规模扩张的内容── Comparé à Janus, quelle étape de données a contribué le plus à l'amélioration de la qualité des images ?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 解耦编码（Decoupled encoding） | “两个视觉编码器” | 每个方向使用独立的分词器或编码器：理解侧面向语义，生成侧面向重建 |
| 共享主体（Shared body） | “一个变换器” | 单个变换器处理任一编码器的输出；没有模态专属权重 |
| 用于理解的 SigLIP（SigLIP for understanding） | “语义特征” | CLIP 系列视觉塔，提供丰富的概念特征，但重建能力较弱 |
| 用于生成的 VQ（VQ for generation） | “重建编码” | 能清晰解码还原为像素的向量量化词元 |
| JanusFlow | “整流流变体” | 用连续流匹配生成头取代 VQ 的 Janus-Pro |
| 路由标签（Routing tag） | “任务标签” | 选择输入编码器的提示词标记（`<understand>` / `<generate>`） |

## 延伸阅读(Profondir la lecture)

- [Wu 等人：Janus（arXiv:2410.13848）](https://arxiv.org/abs/2410.13848)
- [Chen 等人：Janus-Pro（arXiv:2501.17811）](https://arxiv.org/abs/2501.17811)
- [Ma 等人：JanusFlow（arXiv:2411.07975）](https://arxiv.org/abs/2411.07975)
- [InternVL-U（arXiv:2603.09877）](https://arxiv.org/abs/2603.09877)
- [Dong 等人：DreamLLM（arXiv:2309.11499）](https://arxiv.org/abs/2309.11499)
