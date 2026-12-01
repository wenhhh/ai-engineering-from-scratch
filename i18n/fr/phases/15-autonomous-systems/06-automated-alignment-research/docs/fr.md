# Autonomisation des données et des données (Automated Alignment Research, AAR anthropique)

> L'anthropique dans une boîte à sacs indépendantes est basée sur Claude Opus 4.6 (Autonomous Alignment Researcher), par le biais du forum de coordination. Le journal du forum est situé à l'extérieur de la boîte à sacs.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，并行研究论坛模拟器）
**Prerequisites:** 阶段 15 · 05（AI Scientist v2），阶段 15 · 04（DGM）
**Time:** ~60 分钟

## 问题(Le problème)

Pour les études de formation, l'alignement prend une grande quantité de temps de recherche humaine. La surveillance peut être étendue.

Autonomisation à la perfection de la recherche (AAR) Débat: capacité de croissance est au-delà de l'avantage de l'avancement de la perfection, peut-elle aider à réduire ce décalage?Anthropique 2026 année  Relation à l'AAR  Exécution faible à forte formation rapport de recherche (AAR) alignement.anthropic.com/2026/automatisation-w2s-researcher/), est l'un des premiers résultats publics de ce type de systèmes déployés.

Les résultats sont positifs: l'AAR réalise mieux que la base humaine. En même temps, elle concentre toutes les préoccupations de la discussion de cette phase sur un système. Si la recherche est complète, une partie des mesures de prévention et de destruction peut également être réalisée.

## 概念(Le concept)

### 架构:按公开描述(L'architecture, telle que décrite publiquement)

- **并行智能体（Parallel agents）。**Les différents types de données sont utilisés dans les systèmes de gestion de données, les systèmes de gestion de données et les systèmes de gestion de données.
- **共享论坛（Shared forum）。**Œuvre de la société: la création d'un forum de partage, son arrière-plan de stockage est situé à l'extérieur de chaque boîte à outils.
- **任务分配（Task allocation）。**Les projets de recherche ont été développés en collaboration avec des chercheurs de l'AAR.
- **聚焦弱到强训练（Weak-to-strong training）。**已发表研究处理弱到强训练: Using weaker supervisory model training than strong student model──AAR surpasse les chercheurs humains dans cette tâche──

### Pourquoi le journal hors de la boîte à sable est important)

Si le journal est complet, il est possible qu'il soit modifié. Si le journal est capable de modifier son propre journal, il peut masquer un échec ou une expérience douteuse.

Les données de base sont des données de référence, et les données de base sont des données de référence, et les données de référence sont des données de référence.

### 规定工作流的权衡 (Le décalage des flux de travail prescrit)

Le rapport anthropic souligne que le flux de travail pré-défini est souvent limité à la flexibilité de l'AR, à la réduction de la performance. En d'autres termes, lorsque les concepteurs humains écrivent progressivement un plan de recherche, la performance de l'AR est contraire à celle de ne pas seulement atteindre des objectifs de haut niveau et avoir le droit de se décomposer.

L'impact sur la sécurité est difficile à percevoir: améliorer la flexibilité de l'AAR, ou encore la faire ne pas être approuvée pour décomposer les tâches, ou utiliser des outils de nouvelle façon, ou pour atteindre le déploiement des objectifs.

### 时间压缩风险 (Risiké de compression)

RSP v3.0 (n° 19) introduit la capacité de développement de l'IA  Value: en comparaison avec l'homme + les outils de l'IA  Coût compétitif, entièrement automatisé de l'IA 研发流线。DeepMind FSF v3 包含类似机器学习研发自主性等级── Les deux cadres considèrent cette valeur comme un point de départ de mesures de contrôle de mise à niveau──

AAR est encore un peu plus loin: elle a automatisé une partie du flux, c'est-à-dire une étude de la cohérence sur des tâches spécifiques et définies, mais n'a pas automatisé le cycle de développement de la capacité de bout en bout.

La réduction du cycle de recherche et développement entraîne également un risque de défaillance et de cumulation continue. Si la recherche et les capacités se cumulent à un rythme relativement proche de la croissance, la croissance de la recherche et les capacités augmentera au moins aussi rapidement que la croissance des capacités. Si la croissance des capacités augmente plus rapidement, la différence s'accroîtra.

### AAR 不替代什么(Ce que l'AAR ne remplace pas)

Les résultats de l'Anthropic Publication comprennent à la fois les contributions de l'AAR, mais aussi les jugements des chercheurs humains sur le contenu qui doit être publié, retiré ou perfectionné.

C'est le modèle utilisé pour la recherche elle-même: AAR proposer des solutions, les humains décident de les adopter ou non officiellement.

```figure
aar-forum
```

## 实际应用(Utilisez-le)

`code/main.py`模拟多 AAR 研究论坛──三独立研究智能体并行运行,向只增加论坛发布发现,可选开启改尝试──

观察:

- 沙箱外日志 comment saisir 日志 改尝试。
- En matière de difficultés, la répartition des tâches de décomposition libre est meilleure que le flux de travail fixe.
- Si le journal n'a pas de changement visible, il est clair que le seul signal de l'AAR a été atteint.

## 交付成果(Envoyez-le)

`outputs/skill-aar-deployment-review.md` fournir une automatisation à la mise en place de la ligne de recherche et de l'eau.

## 练习(Les exercices)

1. 运行  référencement`code/main.py`La libre-élaboration est-elle toujours meilleure, ou est-elle compétitive sur certains types de problèmes?

2. 修改模拟器,让一个智能体尝试改日志──确认只增加日志能检测到它,使用一段话准确描述日志中的检测特征──

3. 阅读Anthropic 弱到强 AAR 报告―― pointant que l'AAR a surpassé les tâches spécifiques des chercheurs humains―qu'est-ce qui le rend adapté à l'automatisation ?

4. 设计任务队列分配策略,平衡 AAR 灵活性(更好结果) avec la réglementation du flux de travail约束(更易审计)

5. 阅读 RSP v3.0's AI R&D-4 值──用一段话描述你认为如何样的能力会跨越这个值,而当前AAR 尚未做到──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| AAR | “自动化对齐研究员（Automated Alignment Researcher）” | 自主处理对齐问题的 Claude Opus 4.6 实例 |
| 弱到强训练（Weak-to-strong training） | “用较弱监督者训练更强模型” | AAR 胜过人类的经典可扩展监督基准 |
| 共享论坛（Shared forum） | “智能体发布发现之处” | 只追加、位于沙箱外的存储 |
| 沙箱外日志（Out-of-sandbox log） | “智能体不能编辑自己的记录” | 直写外部存储且篡改可见 |
| 规定工作流（Prescribed workflow） | “人类设计者逐步制定的计划” | 限制 AAR，相较自由分解经常降低表现 |
| 自由分解（Free decomposition） | “智能体决定如何拆任务” | 能力更强，更难审计 |
| AI 研发阈值（AI R&D threshold） | “RSP/FSF 能力等级” | 以有竞争力的成本完全自动化研发流水线 |
| 压缩时间线（Compressed timeline） | “对齐与能力竞赛” | 若能力复利增长快于对齐，失对齐风险就增长 |

## 延伸阅读(Profondir la lecture)

- [Anthropic：自动化弱到强研究员](https://alignment.anthropic.com/2026/automated-w2s-researcher/)Une main de source.
- [Anthropic 负责任扩展政策 v3.0](https://anthropic.com/responsible-scaling-policy/rsp-v3-0):AI 研发值框架──
- [Anthropic：衡量 AI 智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy): plus large cadre d'autonomie de l'intelligence.
- [DeepMind 前沿安全框架 v3](https://deepmind.google/blog/strengthening-our-frontier-safety-framework/)Le RSP est un groupe de formation autonome de l'apprentissage automatique.
- [Burns 等（2023）：弱到强泛化（OpenAI）](https://openai.com/index/weak-to-strong-generalization/)Les questions de base de l'AAR sont les suivantes:
