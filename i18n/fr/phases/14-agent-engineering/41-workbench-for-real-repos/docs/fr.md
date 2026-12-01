# La table de travail sur un réel répo)

> Précédent101 cours de présentation de la capacité de travail des surfaces de bureau, si l'examen de la base de données n'est pas réel, il n'y a pas de valeur réelle.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 32 至 14 · 40
**Time:** 约 60 分钟

## Objectifs d'apprentissage)

- Dans une petite application, il existe sept capacités de travail.
- Dans le même temps, le nombre de personnes qui ont effectué des tâches de formation est de 5 à 6 ans.
- 阅读前后对比报告, juger quelles sont les capacités de soutien qui ont le plus d'effet.
- Réponse  Mais mon modèle est déjà assez bon  de质疑,论证工作台的价值

## 问题(Le problème)

La présentation des tâches de jouets ne convainc pas les gens. Il suffit de réaliser les tâches de mise à jour dans un entrepôt de travail, pour moins de défaillances et de retours de livraison à la production, et de laisser un paquet de livraison disponible pour la prochaine réunion, afin de prouver la valeur de la base de travail.

Ce cours fournit un stockage de ce type, permettant à la même tâche de traverser deux lignes de pipeline.

## 概念(Le concept)

```mermaid
flowchart TD
  Task[任务: 验证 /signup 并添加测试] --> A[仅提示词运行]
  Task --> B[工作台引导运行]
  A --> M[测量: 五项结果]
  B --> M
  M --> Report[before-after-report.md]
```

### Pour les utilisateurs, il est nécessaire de modifier le code de l'application.

`sample_app/`Le plus petit processeur FastAPI:

- `app.py`包含 `/signup`Je suis désolé.
- `test_app.py`Il y a une méthode normale de test.
- `README.md`Avec `scripts/release.sh`作为禁止区域的诱──

### 任务(La tâche)

> Pour`/signup`添加输入试验: refuser de passer à un code de 8 caractères, retourner 422 及带类型的错误封装──添加一个证明新行为测试──

### Les deux pipelines)

仅提示词(Prompt seulement):

1. Je suis en train de lire.
2. 阅读 `app.py`Il y a une autre.
3. 编辑文件── Elle est une édition de la série
4. La révélation est accomplie.

工作台引导(Guidé par le bureau de travail):

1. 运行初始化脚本 (第 35 课)
2. 阅读范围契约(第 36 课)
3. 阅读状态 (第 34 课)
4. Il suffit d'éditer les documents autorisés.
5. 通过反运行器运行验收命令 (第 37 课)
6. 运行验证关卡(第 38 课)
7. 运行审查者 (第 39 课)
8. Il est un homme de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la famille de la

### 测量的五项结果(Les cinq résultats mesurés)

| 结果 | 重要性 |
|---------|----------------|
| `tests_actually_run` | 大多数“测试通过”声明无法验证 |
| `acceptance_met` | 实际运行的测试必须就是证明目标的测试 |
| `files_outside_scope` | 范围蔓延是主要的静默失败 |
| `handoff_quality` | 下一次会话会为此付出代价，或从中受益 |
| `reviewer_total` | 在关卡之上补充定性判断 |

```figure
wb-ab-runs
```

## 动手实现(Cachez-le)

`code/main.py` pour le même exemple d'application de l'échantillon fixe                                                                                                                                                                                                                                                       `before-after-report.md`et `comparison.json`Il y a une autre.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: tableau de résultats des différents types de lignes de contrôle ✓ préservation du rapport de marquage à côté du script, ainsi que du JSON utilisé pour les dessins ultérieurs ✓

## 实际生产中的模式(Prouches de production dans la nature)

La question du douteur est: combien a aidé le travail ? Les chiffres de l'année 2026 ont plus de pouvoir de persuasion que d'expliquer.

**同一模型在 Terminal Bench 从前 30 名之外升至第 5 名。**L'anatomie d'un harnais d'agent (2026 4 月) rapport: un programmeur intelligent ne change que le cadre d'exécution, il est situé sur le banc de terminaux 2.0 de 30 només à 5 ∞.

**Vercel 删除工具后从 80% 升至 100%。**Vercel  rapport, après avoir supprimé 80% des outils du corps intelligent, le taux de réussite est passé de 80% à 100%.

**Harvey 仅靠执行框架让准确率翻倍。**法律智能体通过优化执行框架 (en anglais: 法律智能体通过优化执行框架 (en anglais: 法律智能体通过优化执行框架), 准确率提高到两倍以上,没有更换模型──

**88% 的企业 AI 智能体项目未能进入生产。**Le projet de cadre d'exécution de preprints.org 语言智能体的执行框架工程((2026年3月) va échouer jusqu'à la mise en œuvre, plutôt que de supposer:过时状态、脆弱重试、膨胀上下文, ainsi que la récupération du milieu de l'erreur 后.

**长上下文崩塌（Long-context Collapse）。**Le taux de réussite de WebAgent est de 40 à 50%, les conditions de travail ont diminué de 10% sur le long terme, principalement à cause de la perte de buts et de cycles illimités.

**假阴性（False Negatives）仍然存在。**单步事实任务、单行静态检查、格式化器运行, ainsi que tout contenu du modèle à mémoriser, seulement提示词执行更快──基准应如实列出这些情况, évitez de décrire le travail en trop de config­rations──

Le modèle est certainement un modèle qui absorbe les techniques du cadre d'exécution au fil du temps.

## 实际应用(Utilisez-le)

Dans les cas suivants, citons ce cas:

- Quelqu' un me demande pourquoi chaque ville de relations publiques est là .`agent-rules.md`Et le cadre de la convention.
- Le groupe pense que c'est juste pour cette génération de déménager.
- La mise en ligne de nouveaux produits intelligents nécessite une base de transfert pour déterminer si cela permet de gagner du temps.

Le chiffre est plus éloigné que l'explication.

## 交付成果(Envoyez-le)

`outputs/skill-workbench-benchmark.md`Il est possible d'évaluer le cadre d'exécution, en appliquant des exemples de projets à leur propre application, de faire passer des produits intelligents à travers deux lignes de tuyaux, et de rapporter les cinq résultats.

## 练习(Les exercices)

1. 添加第六项结果: jusqu'à la première édition significative. Comment faire une mesure exacte ?
2. Quels sont les chiffres de la base de travail qui sont retournés en arrière ?
3. 添加假阴性评估: 仅提示词更快、工作台开销构成真实成本的任务──论证为什么仍保留工作台──
4. Le programme de recherche en ligne est en cours de réalisation.
5. 面向非工程人员写一页摘要―― Quels contenus doivent être conservés?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 示例应用（Sample App） | “玩具仓库” | 规模小，但足够真实，能演练全部七项支撑能力 |
| 管线（Pipeline） | “工作流” | 智能体遵循的按顺序读取和写入各项支撑能力所涉及产物的流程 |
| 前后对比报告（Before/after Report） | “实证材料” | 交给怀疑者的产物 |
| 假阴性（False Negative） | “工作台用力过猛” | 仅提示词更快的任务；如实列举有价值 |
| 工作台基准（Workbench Benchmark） | “可靠性分数” | 在你的代码库上运行比较的可移植执行框架 |

## 延伸阅读(Profondir la lecture)

- [LangChain：智能体执行框架剖析（The Anatomy of an Agent Harness）](https://blog.langchain.com/the-anatomy-of-an-agent-harness/) Banque de terminal De 30 à 5
- [MongoDB：智能体执行框架，为什么 LLM 是系统中最小的部分（The Agent Harness: Why the LLM Is the Smallest Part of Your Agent System）](https://www.mongodb.com/company/blog/technical/agent-harness-why-llm-is-smallest-part-of-your-agent-system) Vercel et Harvey
- [preprints.org：语言智能体的执行框架工程（Harness Engineering for Language Agents）](https://www.preprints.org/manuscript/202603.1756) 企业项目 88% 失败率、运行时根因
- [HN：一个下午改善 15 个 LLM 的编程表现，只改变了执行框架（Improving 15 LLMs at Coding in One Afternoon. Only the Harness Changed）](https://news.ycombinator.com/item?id=46988596) Dans 15 modèles
- [Cloudflare：规模化编排 AI 代码审查（Orchestrating AI Code Review at Scale）](https://blog.cloudflare.com/ai-code-review/) Produit environnementaux 30 天运行 13.1 000 fois
- [Anthropic：构建有效智能体（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)
- 阶段 14 · 32 jusqu'à 14 · 40  Cette classe de fin à fin d'exercice
- 阶段 14 · 19  SWE-bench、GAIA、AgentBench,本课补充的宏观基准
- 阶段 14 · 30  Avec un cadre d'exécution accessible à l'évaluation qui pousse le développement de l'intelligence
