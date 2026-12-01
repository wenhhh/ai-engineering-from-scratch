# 角色专门化:规划者,批评者,执行者,验证者 (rôle de spécialisation)

> Le plus courant de 2026: un planning, un execution, un critique ou un test.`Code = SOP(Team)` ChatDev (ArXiv:2307.07924)  Chat Chain  Chat Chain                                                                                                                                                                                                                                                  

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）, Phase 16 · 05 监督者（Supervisor）
**Time:** ~60 分钟

## 问题(Problem)

Les trois éditeurs ont écrit trois versions du même code.

La solution n'est pas plus d'intelligents, mais de différents êtres intelligents.

## 概念(Concept)

### 四种标准角色(Les quatre rôles canoniques)

**规划者（Planner）。**读取目标,产出步骤列表或规范──工具:知识检索、文档──输出: structuration plan──

**执行者（Executor）。**Chaque étape du plan de lecture, produit et produit.

**批评者（Critic）。**Selon le programmeur intitulé "Executive Review and Exercise"

**验证者（Verifier）。**读取交付物,运行确定性检查──工具:测试运行器、类型检查器、模式校验器──输出:通过/失败及证据──

objet de critique 、有立场, généralement basé sur LLM; 验证人客观、确定性, généralement basé sur le code── les deux ne sont pas le même rôle──

### Le modèle de SOP de MetaGPT)

MetaGPT(arXiv:2308.00352)将软件工程 SOP 编码为角色提示词:

- **产品经理（Product Manager）**编写产品需求文档 (en anglais seulement)
- **架构师（Architect）**产出系统设计:
- **项目经理（Project Manager）**Je suis en train de démêler les tâches.
- **工程师（Engineer）** réaliser 
- **质量保证工程师（QA Engineer）**Je suis en train de faire une expérience.

Chaque rôle a un mode d'entrée et de sortie strict.`Code = SOP(Team)`Le terme "SOP" signifie: "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP" signifie "SOP signifie "SOP" signifie "SOP signifie "SOP signifie "S" signifie "SOP signifie "Sop" signifie "S" signifie "Sop" signifie "S" signifie "Sop" signifie "S" signifie "Sop" signifie "Sop" signifie "Sop" signifie "Sop" signifie "S" signifie "Sop" signifie "Sop" signifie "S" signifie "Sop" signifie "Sop" signifie "S" signifie "Sop" signifie "S" signifie "Sop" signifie "Sop" signifie "Sop" signifie "Sop" signifie "Sop" signifie "Sop" signifie "Sop" signifie "Sop" signifie "S" signifie "Sop" signifie "Sop" signifie "Sop" signifie "Sop" signifie "Sop" signifie "Sop" signifie "Sop" signifie "S" signifie "Sop" signifie "Sop" signifie "Sop" signifie "Sop" signifie "Sop" signifie "L" signifie "L" signifie "L" signifie "L" signifie "L" signifie "L" signifie "L" signifie "L" signifie "L" signifie "L" signifie "L" signifie "L

### ChatDev's communication avec le chatDev)

ChatDev 增加一个关键动作: lorsque l'exécuteur a besoin de détails spécifiques non donnés dans le plan, demandez d'abord à l'auteur de la conception de poursuivre.

实现方式: rôle提示词包含需要未提供具体信息时,先按角色名称询问相关角色,再产出结果──

### 验证者为何最重要 (pourquoi le vérificateur est le plus important)

Le système a livré la réponse à la vérification sans personne, mais le reste de 79% est toujours possible de la vérifier, mais le silence ne fonctionne pas ou ne fonctionne pas.

Le rapport de PwC (2025 année CrewAI 部署), augmenter le cycle de vérification structurée, augmenter le taux de précision de 10% 升至70%── un rôle entraîne 7 fois plus de bénéfices──

### 批评者与验证者 (Critique contre vérificateur)

- Les critiques sont des critiques de la qualité de la livraison de la matière LLM.
- Le vérificateur est un processus de détermination qui fonctionne sur les objets livrés.

Les critiques trouvent que les éprouvés ne peuvent pas exprimer les problèmes de goût; les éprouvés trouvent que les défauts ne se présentent que pendant la mise en œuvre.

### 反模式(L'anti-pattern)

Chaque rôle est un LLM, chaque rôle est un émetteur de problèmes. C'est un modèle typique de MAST.

### 框架映射(Mapping du cadre)

- **CrewAI**- Le numéro de la liste:`Agent(role, goal, backstory)`Il est un cours spécialisé en interaction.
- **LangGraph**Le point de référence est le point de référence.
- **AutoGen**:GroupChat 中使用单词名称、面向特定角色的可谈话的代理──
- **OpenAI Agents SDK**: rôle spécialisé  entre agents 

```figure
swarm-roles
```

## 动手实现(Cachez-le)

`code/main.py`实现构建简单 Python 函数的4 角色流水线:

- **规划者（Planner）**- Il y a une autre question.
- **执行者（Executor）**Je suis en train de faire une petite histoire.
- **批评者（Critic）**模拟 LLM, souligne les problèmes évidents:
- **验证者（Verifier）**Dans une boîte`exec`) dans le cadre de la production de code, avec test usage de cas de test.

Deux fois: une fois l'exécuteur génère le code correct, le critique et l'autorisateur sont passés; une autre fois, le code déviant de la norme est généré, le critique en raison du code semble raisonnable et manque de défauts, l'autorisateur en raison de l'échec du test et de la découverte.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

## 实际应用(Utilisez-le)

`outputs/skill-role-designer.md`接收任务,产出角色名单(3-5 个角色) 、 chaque rôle est soumis à des contrôles de mode de sortie et de sortie et de vérification.

## 交付成果(Envoyez-le)

检查清单:

- **至少一个确定性验证者。**绝不全部使用 LLM。
- **每个角色明确输入输出模式。**规划者返回规范而非散文;执行者读取该模式──
- **沟通式去幻觉。**L'exécuteur doit demander au planificateur, absolument pas la fabrication.
- **批评者/验证者顺序。**Il y a aussi des critiques de la même façon.
- **循环预算。** critiqueur et exécuteur maximum modification 2 rounds, réélévation de la classe de l'homme

## 练习(Les exercices)

1. 运行  référencement`code/main.py`, comment les observateurs ont découvert les défauts des critiques.`return`Le test d'analyse statique en tant qu'expérienceur supplémentaire peut-il détecter quelles sont les erreurs de test en cours de fonctionnement ?
2. 增加第五个角色需求分析员,将用户愿望转换为可交付规范── quels sont les problèmes de communication et de détail qui doivent être soumis à celui-ci?
3. 阅读 MetaGPT 第 3 节智能体 (Agent) ,列出其 5 角色的输入输出模式──
4. 阅读 ChatDev 聊天链图(arXiv:2307.07924 图 3), soulignant le processus de communication de l'illusion où briser le cycle original illimité.
5. Le taux de précision de 7 fois plus élevé de PwC est tiré du cycle de vérification.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 角色专门化（Role specialization） | “不同智能体，不同工作” | 为规划者/执行者/批评者/验证者调校不同系统提示词。 |
| SOP 模式（SOP pattern） | “编码的标准操作规程” | MetaGPT 思路：每个角色严格的输入输出模式把团队变成流水线。 |
| 沟通式去幻觉（Communicative dehallucination） | “先问，别编” | ChatDev 模式：缺细节时执行者问规划者，而非编造。 |
| 批评者（Critic） | “LLM 评审员” | 主观、有立场的评审者，发现品味问题，但可能被合理文字蒙蔽。 |
| 验证者（Verifier） | “确定性检查” | 基于代码判定通过/失败，如测试运行器、类型检查器、模式校验器，不会被蒙蔽。 |
| 验证缺口（Verification gap） | “没人检查” | 占 MAST 失败的 21.3%。交付答案时未运行本能发现缺陷的检查。 |
| 修改循环（Revision loop） | “批评者退回” | 批评者拒绝后，执行者根据反馈重跑，需要预算。 |
| 全 LLM 反模式（All-LLM anti-pattern） | “我看没问题” | 每个角色都是 LLM，没有确定性检查，是典型 MAST 故障。 |

## 延伸阅读(Profondir la lecture)

- [Hong 等：MetaGPT，多智能体协作元编程（MetaGPT: Meta Programming for Multi-Agent Collaboration）](https://arxiv.org/abs/2308.00352):SOP 作为角色提示词的参考论文
- [Qian 等：软件开发沟通智能体（Communicative Agents for Software Development，ChatDev）](https://arxiv.org/abs/2307.07924): Chatting链 + 沟通式去幻觉
- [Cemri 等：多智能体 LLM 系统为何失败（Why Do Multi-Agent LLM Systems Fail?）](https://arxiv.org/abs/2503.13657)Les résultats de la recherche ont été obtenus en moyenne en France.
- [CrewAI 文档：智能体角色（Agent roles）](https://docs.crewai.com/en/introduction): production rôle définition de l'accès
