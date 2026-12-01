# Le paysage de l'agent de codage autonome (2026)

> SWE-bench Verified est la plateforme de licence MIT la plus active, dont le CodeAct cycle se déroule directement dans la boîte pour exécuter des mouvements Python, et non avec des outils JSON.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，CodeAct 与 JSON 工具调用对比）
**Prerequisites:** 阶段 14 · 07（工具使用，Tool use），阶段 15 · 01（长时程智能体，Long-horizon agents）
**Time:** ~45 分钟

## 问题(Le problème)

 Quel programme intelligent est le meilleur                                                                                                                                                                                                                                                           

En 2022, à 2026 ans, l'industrie reconnaît que le support est essentiel, y compris le processus de révision, le planificateur, la boîte à outils, le cycle de révision et de révision.

Un autre problème est que le résultat de base est proche de la limite et peut occuper la capacité réelle de la limite. Le banc SWE vérifié est proche de la limite et la difficulté de la distribution est très simple.

## 概念(Le concept)

### Un paragraphe pour comprendre le SWE-bench

SWE-bench, JIMENES et autres) adoption avec des modifications réelles de GitHub  problèmes, nécessitent un système intelligent générer des modifications de test suite passée.

### 2022 → 2026 曲线实际展示了什么(Ce que la courbe 2022 → 2026 montre réellement)

- **2022**:研究模型在原始 SWE-bench 上约 ~4%──
- **2024**:GPT-4 + Devin 式框架 environ ~14%;SWE-agent environ ~12%。
- **2025**Aider et agent SWE Le milieu de Claude 3.5/3.7 Sonnet
- **2026**:Claude Sonnet 4.5 及前沿竞争者在SWE-bench Verified 达到 7080%+──Epoch AI 排行榜实时跟踪──

Le taux d'inclinaison provient de trois sources accumulées entre elles: meilleur modèle de base, meilleur cadre, meilleur cycle de code-acte, de réflexion, de vérification, meilleur niveau de base, meilleur résultat, meilleur résultat, meilleur résultat, meilleur résultat, meilleur résultat, meilleur résultat, meilleur résultat, meilleur résultat, meilleur résultat, meilleur résultat, meilleur résultat, meilleur résultat, meilleur résultat, meilleur résultat, meilleur résultat, meilleur résultat, meilleur résultat, meilleur résultat, meilleur résultat, meilleur résultat, meilleur résultat, meilleur résultat, meilleur résultat, meilleur résultat, meilleur résultat, meilleur résultat, meilleur résultat, meilleur résultat, meilleur résultat, meilleur résultat, plus de résultat.

### CodeAct et JSON 工具调用(CodeAct par rapport aux appels à l'outil JSON)

OpenHands(All-Hands-AI,arXiv:2407.16741,original OpenDevin) adopte une structure spécifique: modèle ne sort pas de JSON 工具调用, mais de Python 代码, produit par Jupiter 风格内核在沙箱运行──智能体能在一个动作中遍历文件、串联工具、捕获自身异常──

权衡如下:

- **JSON 工具调用（JSON tool calls）**Chaque séance de formation est une phase de formation, facile à vérifier, limitée à la capacité de mise en place, sûre par défaut, car chaque séance de formation est effectuée par un éprouveur explicite.
- **CodeAct**Un mouvement peut être un processus complet; peut être assemblé; doit être renforcé avec Docker; le mode de défaillance contient tout ce qui est permis lorsque le boîtier fonctionne.

Les deux types d'architectures sont déjà en production.

### Les étagères dans le paysage de 2026)

| 框架 | 许可证 | 执行模型 | 显著特点 |
|---|---|---|---|
| OpenHands（OpenDevin） | MIT | Docker 中的 CodeAct | 最活跃开放平台；事件流可重放 |
| SWE-agent | MIT | 智能体计算机接口（Agent-Computer Interface，ACI） | 首个端到端 SWE-bench 框架 |
| Aider | Apache-2 | 通过差异补丁编辑本地仓库 | 框架精简，较少出现能力退步 |
| Cline | Apache-2 | 带工具策略的 VS Code 智能体 | Sonnet 4.5 上得分最高的开放框架 |
| Devin（Cognition） | 专有 | 托管虚拟机 + 规划器 | 首个“AI 软件工程师”产品类别 |
| Claude Code | 专有 | 权限模式 + 例行任务 | 第 10 课详述其智能体循环 |

### Pourquoi l'échafaudage domine)

编程运行是长时程轨迹 (第 1 课), fiabilité transétape accumulation.

1. **检索（Retrieval）**Le problème est résolu par le projet de rédaction de l'Aideur.
2. **验证器循环（Verifier loop）**Le test de la mise en place de la base de données est un test de la mise en place de la base de données.
3. **故障遏制（Failure containment）**Le même modèle a un cycle sans vérificateur, il ressemble à deux produits.

### 基准和与真实分布(Saturation des points de référence et réelle distribution)

Les auteurs OpenHands et Epoch AI ont noté que le SWE-bench Verified a une tâche simple: 500 sujets sur 161 sujets nécessitent seulement 12 行修改──高分部分由此驱动──SWE-bench Pro 限定 10 行以上修改, même si le système de bord de la route ne reçoit que 2359%── votre distribution de production est presque certainement plus proche du Pro, plutôt que Verified──

En choisissant un corps intelligent, il faut choisir une série de difficultés similaires à celles de Pro pour effectuer des tests.

```figure
a5-scaffold-delta
```

## 实际应用(Utilisez-le)

`code/main.py`Dans la distribution de tâches de type micro fixe, les deux types de jouets sont comparés:

1. Chaque tour d'exécution d'un mouvement **JSON 工具调用**Le cadre
2. Chaque mouvement peut produire un petit morceau de Python.**CodeAct**Le cadre

两者都使用模型(确定性规则),从而将框架差异与模型质量分离──输出展示,CodeAct Using Less Rour times Solve More Tasks,代价是单动作影响范围(Blast radius) 更多──

## 交付成果(Envoyez-le)

`outputs/skill-scaffold-audit.md` aider à adopter un cadre préaudit: la qualité des demandes, la disponibilité de vérificateurs, l'isolement des coffres, la base de données et la correspondance des distributions.

## 练习(Les exercices)

1. 运行  référencement`code/main.py`Dans le même ensemble de tâches, combien de roues de chaque cadre sont nécessaires?

2. 阅读OpenHands 论文(arXiv:2407.16741)。论文认为 CodeAct在复杂任务上优于JSON 工具调用。指出论文承认一种失效模式,用一句话说明它何时会主导生产故障──

3. De la défaillance de la sélection d'un besoin à travers deux fichiers de modification de 10 行以上的任务──估计前沿模型采用(a) JSON 工具调用、(b)

4. SWE-bench Verified Il y a 161 个单文件,12 行任务──构建排除它们分数,排行榜如何重排?

5. 阅读 OpenAI介绍 SWE-bench Verified, expliquer les méthodes spécifiques de déménagement de tâches,并指出选会遗漏的一类任务──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| SWE-bench | “编程基准” | 带真实补丁和测试套件的真实 GitHub 问题 |
| SWE-bench Verified | “清洗后的子集” | 500 个人工筛选任务，仍含简单任务尾部 |
| SWE-bench Pro | “更难子集” | 10 行以上修改；前沿模型为 23–59% |
| CodeAct | “代码即动作（Code-as-action）” | 智能体输出 Python，Jupyter 风格内核在沙箱执行 |
| JSON 工具调用（JSON tool call） | “函数调用（Function calling）” | 每个动作是执行前校验的结构化 JSON 载荷 |
| 支撑框架（Scaffold） | “智能体框架” | 基础模型周围的检索 + 规划器 + 执行器 + 验证器循环 |
| 智能体计算机接口（ACI，Agent-Computer Interface） | “SWE-agent 的格式” | 为 LLM 易用性而非人类 shell 设计的命令集 |
| 验证器循环（Verifier loop） | “测试并重试” | 运行测试、读输出、修订补丁；模型之外最大的可靠性增益 |

## 延伸阅读(Profondir la lecture)

- [Jimenez 等：SWE-bench](https://www.swebench.com/): original基准与方法──
- [OpenAI：介绍 SWE-bench Verified](https://openai.com/index/introducing-swe-bench-verified/)Comment construire un ensemble ?
- [Wang 等：OpenHands，面向 AI 软件开发者的开放平台](https://arxiv.org/abs/2407.16741):CodeAct 架构与事件流设计──
- [Epoch AI：SWE-bench 排行榜](https://epoch.ai/benchmarks)Il y a beaucoup de choses à faire.
- [Anthropic：衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)Le programme de programmation est un cadre de fiabilité.
