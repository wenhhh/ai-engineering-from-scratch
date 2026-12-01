# 基准测试:WebArena et OSWorld(Préférentiels: WebArena et OSWorld)

> WebArena 通过四个自托管应用测试网页智能体能力──OSWorld 跨 Ubuntu、Windows 和 macOS 测试桌面智能体能力──发布时间(20232024年), tous deux montrent une différence évidente entre les meilleurs organismes intelligents et les humains── la différence se réduit, le mode d'échec ne change pas──

**Type:** Learn
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 19（SWE-bench、GAIA）
**Time:** 约 60 分钟

## Objectifs d'apprentissage)

- Décrire les quatre applications de gestion de WebArena, ainsi que l'importance de l'évaluation basée sur l'exécution.
- Expliquer pourquoi OSWorld utilise des clichés de véritables systèmes d'exploitation plutôt que des API sans obstacle.
- 列出 OSWorld's two main fail-effect modes: 图形界面定位 (GUI) et connaissance opérationnelle (Operational Knowledge)
- 概述 OSWorld-G et OSWorld-Human en base à la base de base

## 问题(Le problème)

Les outils de configuration sont utilisés par les utilisateurs. Mais ils peuvent-ils faire un clic 20 fois, effectuer le compte-rendu ?

## 概念(Le concept)

### Le site WebArena (Zhou et ICLR 2024)

- 812 tâches de longue durée, couvrant quatre applications web: achats de sites Web, forums, outils de développement et système de gestion de contenu d'entreprise similaires à GitLab.
- 其他 outils de cartographie, de calcul et de rédaction de plans de travail.
-                                                                                                                                                                                                                                                               
- 发布时: meilleur taux de réussite GPT-4 智能体 est de 14,41%, humains de 78,24%.

La mise en place de l'auto-administration est importante: la version de l'application cible est fixe et réalisable, de sorte que le fondement ne sera pas instable en raison de changements externes de l'application.

### 扩展(Extensions)

- **VisualWebArena**Le succès dépend de la compréhension de l'image, la couverture est considérée comme un premier niveau de l'observation.
- **TheAgentCompany**(2024 年 12 月): augmenter le terminal et le code, plus proche du véritable milieu de travail à distance.

### OSWorld (Xie et autres, NeurIPS 2024)

- 369 tâches d'ordinateur réelles, à travers Ubuntu、Windows 和 macOS。
- Libre utilisation de la clé et du souris
- É 1920×1080 截图作为观测──
- 发布时: le meilleur modèle est de 12,24%, l'homme de 72,36%.

### Mode de défaillance primaire)

1. **图形界面定位（GUI grounding）。**像素到元素的映射──模型难以在 1920×1080 画面中可靠定位 UI 元素──
2. **操作知识（Operational knowledge）。**设置在哪个菜单,应使用哪个快捷键,哪个偏好设置板――人类通过多年积累获得这种长尾知识――

### 后续工作(Les suivis)

- **OSWorld-G**Il contient 564 échantillons de cadres de positionnement et de formation Jedi.
- **OSWorld-Human**Il montre que les étapes de l'utilisation des meilleurs systèmes intelligents sont nécessaires 1,4 à 2,7 fois plus que les étapes précédentes, soit la différence de rendement de la trajectoire.

### Pourquoi ça compte ?

Claude utilisation de l'ordinateur ∞OpenAI CUA、Gemini 2.5 Utilisation de l'ordinateur ∞21 课) ∞Todo utilisation ∞WebArena 和 OSWorld 塑造工作负载训练──基准是目标,生产模型则是交付的答案──

### 基准测试的误区(Là où le benchmarking va mal)

- **仅截图评估（Screenshot-only evals）。**OSWorld est exploité par des images; il est utilisé pour évaluer les capacités intelligentes d'un API DOM ou sans obstacle, et il perd le défi de positionnement.
- **忽略轨迹长度（Ignoring trajectory length）。**Le taux de réussite est calculé en fonction des résultats de l'OSWorld-Human.
- **陈旧的自托管应用（Stale self-hosted apps）。**L'application de WebArena est fixée à une version spécifique; la mise à niveau ne réorganise pas les tâches, ce qui détruira la compatibilité.

```figure
ae-agent-human-gap
```

## 动手实现(Cachez-le)

`code/main.py` réaliser un cadre d'exécution intelligent de la page Web utilisée pour l'expérience:

- La dernière étape de la liste des articles
- 3 tâches de la route d'or
- 尝试每个任务的脚本化智能体──
- 基于 l'évaluation de l'exécution des contrôles de l'état et des indicateurs d'efficacité des trajets

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: taux de réussite et efficacité de chaque mission, pour répondre à la méthode OSWorld-Human

## 实际应用(Utilisez-le)

- **WebArena Verified**: dans le groupe interne de l'auto-administration, évaluation continue
- **OSWorld**: dans le groupe de machines virtuelles évaluer le tableau intelligent.
- **计算机使用智能体（Computer-use agents）**(第 21 课):Claude、OpenAI CUA、Gemini étaient en train de faire des exercices similaires à la charge de travail。
- **自己的产品流程**Pour les 20 tâches les plus courantes, chaque semaine, le corps intelligent effectue et effectue des analyses.

## 交付成果(Envoyez-le)

`outputs/skill-web-desktop-harness.md`construire un cadre d'exécution de la page en ligne ou de la table en utilisant des données, fournir des indicateurs d'évaluation et d'efficacité de la trajectoire basés sur l'exécution.

## 练习(Les exercices)

1. Pour l'expérimentation de la mise en œuvre du cadre de travail, il faut ajouter une deuxième application:
2. Dans votre expérience, le nombre d'étapes intelligentes est-il 1 fois 2 fois ou 3 fois plus élevé que celui de l'or ?
3.  réaliser un outil d'interférence, ou encore un outil inutilisé  Êtes-vous tenté de faire passer le chemin de l'or ?
4. Comment distinguer le défaut de positionnement et le défaut de planification dans votre évaluation ?
5. Lire l'application de WebArena Lire l'article Lire l'article Lire l'article Lire l'article Lire l'article Lire l'article Lire l'article Lire l'article Lire l'article Lire l'article Lire l'article Lire l'article Lire l'article Lire l'article Lire l'article Lire l'article Lire l'article Lire l'article Lire l'article Lire l'article Lire l'article Lire l'article Lire l'article Lire l'article Lire l'article Lire l'article Lire l'article Lire l'article Lire l'article Lire l'article Lire l'article Lire l'article Lire l'article Lire l'article Lire l'article Lire la suite

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| WebArena | “网页智能体基准” | 跨 4 个自托管应用的 812 个任务，采用 gym 式评估 |
| VisualWebArena | “视觉版 WebArena” | 需要视觉定位的 WebArena，以截图作为观测 |
| OSWorld | “桌面智能体基准” | 在真实 Ubuntu/Windows/macOS 上执行 369 个任务 |
| 图形界面定位（GUI grounding） | “像素到元素的映射” | 模型在 1920x1080 画面中定位 UI 元素 |
| 操作知识（Operational knowledge） | “操作系统使用知识” | 使用哪个菜单、快捷键和偏好设置面板 |
| OSWorld-G | “定位套件” | 564 个仅测定位的样本，加上训练集 |
| OSWorld-Human | “黄金轨迹” | 人工专家动作序列，用于衡量效率 |
| 轨迹效率（Trajectory efficiency） | “相对黄金轨迹的步骤数” | 智能体步骤数除以人类最少步骤数 |

## 延伸阅读(Profondir la lecture)

- [Zhou 等，WebArena（arXiv:2307.13854）](https://arxiv.org/abs/2307.13854): 4 applications
- [Xie 等，OSWorld（arXiv:2404.07972）](https://arxiv.org/abs/2404.07972): trans-système d'exploitation
- [Anthropic《引入计算机使用能力》（Introducing computer use）](https://www.anthropic.com/news/3-5-models-and-computer-use): Création de la capacité de Claude
- [OpenAI，Computer-Using Agent](https://openai.com/index/computer-using-agent/): OSWorld et WebArena
