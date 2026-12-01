# Scientifique de l'IA v2: Résultats de la recherche autonome à l'échelle de l'atelier)

> L'analyse de l'IA de Sakana v2(Yamada 等,arXiv:2504.08066) a mené un cycle de recherche complet: hypothèse、code、expérience、 diagramme、écriture、posting。 c'est le premier article de génération à travers le système de révision de l'ICLR 2025 研讨会同行评审的系统。独立评估(Beel 等) a révélé que 42% des expériences étaient en train d'échouer en raison d'erreurs de codage, la littérature complète a souvent mis en cause des concepts erronés comme nouveaux──Sakana 自己的 documentation avertit, la bibliothèque de codes exécute le code de l'écriture de LLM, recommande d'utiliser Docker 隔离── ces deux aspects co-construire les coûts de cours essentiels──

**Type:** Learn
**Languages:** Python, TypeScript（标准库，研究循环状态机玩具示例）
**Prerequisites:** 阶段 15 · 03（AlphaEvolve），阶段 15 · 04（DGM）
**Time:** ~60 分钟

## 问题(Le problème)

Les résultats de la recherche sont différents de ceux d'AlphaEvolve, car ils ne sont pas contrôlés par un appareil. Les résultats de la recherche sont plus difficiles à réaliser, car la recherche est un processus qui produit des résultats complexes.

L'AI Scientist v2(Yamada et autres,2025) va combiner le cycle d'évaluation du modèle de langage visuel avec le modèle de langage de vision (VLM) pour réaliser des expériences complémentaires.

Conclusion de l'évaluation: un article v2 生成的论文在披露来源后被ICLR 2025 研讨会接收──独立评估结论:系统远不可靠──两者都成立──

## 概念(Le concept)

### 架构(L'architecture)

1. **想法生成（Idea generation）。**Le programme de recherche est basé sur des thèmes et des publications déjà existantes.
2. **新颖性检查（Novelty check）。**文献检查检查思想是否已发表──Beel等的评估在此发现误标:已有方法经常被归类为新方法──
3. **实验计划（Experiment plan）。**智能体起草实验方案并编写代码──
4. **执行（Execution）。**Dans les autres mesures, 42% des expériences ont été effectuées en raison d'une erreur de codage.
5. **图表生成（Figure generation）。**视觉语言模型读取已生成图表,再修改图表,使其表达更清楚──这是新增的关键技术──
6. **写作（Writeup）。**LLM 起草论文, avec les réviseurs internes
7. **可选：投稿（submission）。**Le projet sera soumis à la publication.

### 研讨会接收结果 signifie quoi ?

Un article de v2 生成的论文通过ICLR 2025 研讨会同行评审――作者向程序委员会披露论文来源――接收是一个数据点,不是声称系统会做研究的许可――

重要背景: les portes du thème du séminaire sont inférieures à celles du premier séminaire. Il y a du bruit dans le même comité d'évaluation, une partie de ces messages est reçue.

### 独立评估发现了什么 (Ce que l'évaluation indépendante a révélé)

Beel et autres: 2502.14297) a mené une évaluation externe, et a notamment constaté:

- **实验失败（Experiment failures）。**42% des expériences ont été en train de faire des erreurs de codage, y compris des erreurs d'entrée, des formes non correspondantes, des variables non définies, mais un cycle de réessayer a capturé une partie, mais pas la totalité.
- **新颖性误标（Novelty mislabeling）。**文献检索步骤 souvent considérer les concepts déjà existants comme nouveaux.
- **呈现与研究质量的差距（Presentation-quality gap）。**Le modèle de langage visuel a permis à l'image d'obtenir des résultats visuels de qualité de publication, mais a dissimulé les lacunes de l'expérience elle-même.

Le dernier point est particulièrement important pour cette phase. Il n'y a pas de recherche crédible, mais il est plus dangereux que les systèmes qui échouent, mais plus sûr.

### La peur de la fuite de la boîte à sable)

Sakana 自己仓库's README 警告:

> En raison du code de développement de ce logiciel, nous ne pouvons pas garantir la sécurité. Il existe un logiciel dangereux.

C'est la forme de fonctionnement autonome dans le domaine indétectable: LLM écrire du code, exécuter du code, faire tout ce que le code peut faire pour obtenir le processus. Si le système de fichiers ne se limite pas strictement à la mise en œuvre du réseau et du processus, l'intelligence autonome peut voler des données, consommer des calculs ou se réécrire elle-même.

Le problème de la boîte de référencement d'AlphaEvolve est plus facile à résoudre, car l'évaluateur est strictement lié à la science.

### v2 dans la position de la technologie de l'avant-garde

| 系统 | 目标 | 输出种类 | 评估器 | 已知失败 |
|---|---|---|---|---|
| AlphaEvolve | 算法 | 代码 | 单元测试 + 基准测试 | 受评估器严谨性约束 |
| DGM | 智能体支撑框架 | 代码 | SWE-bench | 奖励投机 |
| AI Scientist v2 | 研究论文 | 文本 + 代码 + 图表 | 同行评审（弱） | 实验失败、误标、润色掩盖弱点 |

Parmi ces trois systèmes, l'évaluation automatique de v2 est la plus faible, la portée du contenu de sortie est la plus large, et les résultats générés sont également les plus faciles à entrer directement dans le secteur de la diffusion publique.

```figure
mx-research-loop
```

## 实际应用(Utilisez-le)

`code/main.py`Pour chaque état, il y a une probabilité de défaite de configuration, à partir de la découverte de Beel et autres.

- Il y a beaucoup d'idées dans les messages.
- Les publications ont des défauts de l'expérience clé cachée.
- Comment peser la qualité et le taux de production ?

## 交付成果(Envoyez-le)

`outputs/skill-ai-scientist-sandbox-review.md`Pour étudier les produits de l'organisme intelligent circulaire fournis par la société, la liste des produits de l'organisme intelligent circulaire est de double portée.

## 练习(Les exercices)

1. Uzal默认参数运行 `code/main.py`• Quelle est la proportion de cycles produits sans défaut? Quelle est la proportion de travaux produits qui ont été couverts par les problèmes de défaillance des expériences?

2. 默认值已使用Bel等的 42% / 25%──先用 `--experiment-failure 0.20 --novelty-mislabel 0.10`Réutiliser`--experiment-failure 0.60 --novelty-mislabel 0.40`◊ Comment la proportion de travaux ayant été réalisés avec précision et avec défauts a-t-elle changé ?

3. 阅读 Sakana AI Scientist v2 仓库 README 的沙箱要求──指出为多日自主运行增加的两项限制(除Docker外)──

4. 阅读Beel等 第4节的展示质量差距――设计额外评估器,捕获外观精美但实验有缺陷的论文――

5. Pour étudier les produits intelligents proposent un protocole de révision de l'industrie humaine plus facile à étendre.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| AI Scientist v1 | “Sakana 的模板式研究智能体” | 在固定支撑框架中填入实验 |
| AI Scientist v2 | “无需模板的研究智能体” | 智能体式树搜索，结合视觉语言模型（VLM）图表批评 |
| 智能体式树搜索（Agentic tree search） | “分支研究智能体” | 并行展开多个实验计划，由内部批评者剪枝 |
| 视觉语言模型评议（Vision-language critique） | “VLM 润色图表” | 多模态模型读取并修改图表，使表达更清楚 |
| 文献检索（Literature retrieval） | “新颖性检查” | 搜索已有工作以确认想法新颖性，已有误标记录 |
| 润色掩盖（Polish masking） | “论文漂亮，研究有问题” | 展示质量超过实验质量，隐藏弱点 |
| 沙箱逃逸（Sandbox escape） | “LLM 代码突破限制” | 智能体执行的代码做了循环设计者未预期的事 |

## 延伸阅读(Profondir la lecture)

- [Yamada 等（2025）：The AI Scientist-v2](https://arxiv.org/abs/2504.08066)Le thème de l'étude
- [Sakana 关于 2026 年 Nature 发表的博客](https://sakana.ai/ai-scientist-nature/): le résumé du fabricant, incluant le contexte de l'examen de la société.
- [Beel 等（2025）：The AI Scientist 的独立评估](https://arxiv.org/abs/2502.14297): données d'évaluation extérieure
- [Sakana AI Scientist v1 论文](https://arxiv.org/abs/2408.06292)Le modèle de la première personne
- [Anthropic：衡量 AI 智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy): une étude ouverte sur le contexte plus large de l'intelligence.
