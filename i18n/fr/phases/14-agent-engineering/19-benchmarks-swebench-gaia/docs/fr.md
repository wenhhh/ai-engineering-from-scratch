# 基准测试:SWE-bench、GAIA、AgentBench(Benchmarks: SWE-bench, GAIA, AgentBench)

> Trois bases de la construction de 2026 ans de l'évaluation des êtres intelligents. Le banc de test de l'ASE modifie le code, le GAIA teste l'utilisation des outils généraux, l'Agent Bench teste les hypothèses multi-environnementales.

**Type:** Learn
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 06（工具使用）
**Time:** 约 60 分钟

## Objectifs d'apprentissage)

- Pour les tests de test de la banque SWE, le mécanisme de mise en œuvre de l'essai est le FAIL_TO_PASS.
- 解释 SWE-bench Verified ((OpenAI,500 个任务) 什么是什么,以及它除了什么──
- 描述 GAIA's design: pour l'homme simple, pour l'IA difficile; divisé en trois niveaux de difficulté:
- 列出 AgentBench's八个环境及开源 LLM 面临的主要障碍──
- 概述 SWE-bench+  关于发现数据污染及其影响

## 问题(Le problème)

Le classement vous dit quel modèle gagne sur un certain niveau, mais ne vous dit pas:

- 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基准 基
- 基准 est-il une mesure de la capacité de votre intérêt, par exemple la capacité de code, de navigation ou de consommation générale ?
-  évaluateur est stable, par exemple si l'on utilise des techniques de résumé 

Avant de citer le chiffre, il faut d'abord comprendre ces trois bases fondamentales et leur mode de défaillance.

## 概念(Le concept)

### Le rapport de la Commission sur les mesures de sécurité et de sécurité des personnes concernées (voir paragraphe 1.

- Les données de base de l'application sont fournies par le site Web de la société.
- 智能体获得:修复前提交对应的代码库,以及自然语言问题描述──
- 智能体产出:补丁。
- 评估器:应用补丁,运行仓库测试套件──补丁必须让 FAIL_TO_PASS 测试从此前失败变为通过,且不能破坏 PASS_TO_PASS 测试──

SWE-agent ((Yang et d'autres, 2024) atteint 12,5% au moment de la publication, mettant l'accent sur l'optimisation de l'interface entre les organes intelligents et les ordinateurs, y compris les commandes d'édition de fichiers et les méthodes de recherche intelligentes.

### Le montant de la demande de règlement (UE) 2015/2446 est calculé en fonction de la valeur de la demande.

OpenAI a été lancé en août 2024 en un ensemble de 500 tâches, qui élimine les problèmes de compréhension, les tests indéfectibles et les tâches non précises.

### Numéro de contamination

-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- **SWE-bench+**Le nombre de réussites de la réparation de problèmes de réparation est de 32,67% et les résultats de la réparation sont de 31,08% car la couverture des tests est faible et douteuse.
- Il a été vérifié, mais n'a pas été totalement contaminé.

实际影响:在SWE-bench 上得分 50% 的模型,在SWE-bench+ 上可能只有 35%──如果宣称SWE-bench 性能,应始终同时报告二者──

### GAIA(Mialon 等,2023 年 11 月)

- Il y a 466 questions; 300 d'entre elles sont réservées à huggingface.co/gaia-benchmark
- 设计理念: 概念上对人类简单(92%), mais pour l'IA 困难(带插件的 GPT-4:15%) 
- 测试推理、多模态、网页和工具使用──
- Trois niveaux de difficulté; troisième niveaux nécessitent des chaînes de longue durée.

GAIA est utilisé pour mesurer la capacité générale, ne pas la confondre avec les bases de référence de code spécifiquement orienté.

### L'agent Bench (Lui et CICLR 2024)

- 8 个环境,覆盖代码(Bash、DB、KG)、游戏(Alfworld、LTP)、网页(WebShop、Mind2Web) 和开放式生成──
- Plusieurs roues, chaque division de données est d'environ 4 000 à 13 000 roues.
- Les résultats de la recherche ont été très positifs et ont été très positifs.

### Ces基准不衡量什么(Ce que ceux-ci ne mesurent pas)

- 现实运行成本, par exemple les coûts de production et de production réelles.
- À la sécurité dans des conditions résistantes.
- Vous devez utiliser votre propre évaluation des performances de votre domaine.
- 尾部失败:基准关注平均值, while production运维人员关心最差的1%──

### 基准测试的误区(Là où le benchmarking va mal)

- **执着于单个数字（Single-number fixation）。**Les données fournies ne sont pas les mêmes que celles fournies par P50/P75/P95 成本加步数分布──
- **受污染的性能宣称（Contaminated claims）。**报告 SWE-bench 却不提 Verifié ou SWE-bench+, produira une erreur.
- **把基准当作开发目标（Benchmark-as-development-target）。** la production de produits à base de données

```figure
ae-swebench-gate
```

## 动手实现(Cachez-le)

`code/main.py` réaliser un cadre d'évaluation de l'exécution similaire à celui du banc SWE:

- 合成的缺陷修复任务,共 3 个
-  proposer des correctifs  脚本化智能体 ──
- 检查 FAIL_TO_PASS(缺陷已修复) avec PASS_TO_PASS(没有破坏其他功能) du test运行器──
- 根据问题分解深度分类的 GAIA 式难度分类器──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

 exprimer le taux de résolution de chaque tâche et de chaque niveau de difficulté, afin de rendre les règles d'évaluation concrètes.

## 实际应用(Utilisez-le)

- **SWE-bench Verified**Le rapport de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de l'équipe de l'équipe de recherche de recherche de recherche de l'équipe de l'équipe de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de recherche de l'équipe de recherche de recherche de l'équipe de recherche de l'équipe de recherche de l'équipe de recherche de recherche de l'équipe de recherche de recherche de recherche de recherche de l'équipe de recherche de l'équipe de recherche de recherche de recherche de recherche de l'équipe de l'équipe de recherche de recherche de l'équipe de recherche de recherche de recherche de l'équipe de recherche de recherche de recherche de recherche de recherche de l'équipe de recherche de recherche de recherche de recherche de recherche de recherche de recherche de l'équipe
- **GAIA**: Face vers le monde de l'intelligence.
- **AgentBench**: pour une comparaison en milieu
- **自定义评估（Custom evals）**(第 30 课): la forme réelle du produit.

## 交付成果(Envoyez-le)

`outputs/skill-benchmark-harness.md`Pour créer un ensemble de code et de tâches, utilisez FAIL_TO_PASS / PASS_TO_PASS 门禁──

## 练习(Les exercices)

1. 选择一个自己的真实仓库,将实验性评估执行框架(Harness)移植过去──为已知缺陷编写3个 FAIL_TO_PASS 测试──
2. En plus de ces trois tâches, combien de mesures intelligentes sont nécessaires pour résoudre chaque problème ?
3. 阅读 SWE-bench+ 论文──实现解答泄漏检查,将问题文本与差异内容做模式匹配──
4. Le GPT-4 est un système intelligent de gestion de données.
5. 阅读 AgentBench 根据环境划分的结果──哪个环境与您的产品使用场景相近?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| SWE-bench | “代码智能体基准” | 2,294 个 GitHub 问题；补丁必须使 FAIL_TO_PASS 测试转为通过 |
| SWE-bench Verified | “干净的 SWE-bench” | OpenAI 人工筛选的 500 个任务 |
| FAIL_TO_PASS | “修复门禁” | 此前失败、补丁后必须通过的测试 |
| PASS_TO_PASS | “无回归门禁” | 此前通过、之后必须继续通过的测试 |
| GAIA | “通用能力基准” | 466 个对人类简单、对 AI 困难的多工具问题 |
| AgentBench | “多环境基准” | 8 个环境，长周期多轮交互 |
| 数据污染（Contamination） | “训练集泄漏” | 基准任务出现在模型训练中 |
| SWE-bench+ | “污染审计” | 在成功的 SWE-bench 补丁中发现 32.67% 存在解答泄漏 |

## 延伸阅读(Profondir la lecture)

- [Jimenez 等，SWE-bench（arXiv:2310.06770）](https://arxiv.org/abs/2310.06770): original基准
- [OpenAI，SWE-bench Verified](https://openai.com/index/introducing-swe-bench-verified/): collection de sélection
- [Mialon 等，GAIA（arXiv:2311.12983）](https://arxiv.org/abs/2311.12983): base de compétences générales
- [Liu 等，AgentBench（arXiv:2308.03688）](https://arxiv.org/abs/2308.03688): plusieurs équipements
