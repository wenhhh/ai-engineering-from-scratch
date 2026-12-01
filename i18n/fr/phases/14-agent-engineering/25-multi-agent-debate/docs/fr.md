# 多智能体辩论与协作(Débat et collaboration multi-agents)

> Du 等(ICML 2024,心智社会,Société des esprits) fonctionne N 个模型实例, chacun proposant indépendamment des réponses, de nouveau en R 轮中相互批评并收──

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 12（工作流模式），第 14 阶段 · 05（自我改进（Self-Refine）与 CRITIC）
**Time:** 约 60 分钟

## Objectifs d'apprentissage)

- 解释辩论协议:N 个提议者、R 轮,收到共同答案──
- Décrire pourquoi le débat améliore la réalité, les règles de suivi et de raisonnement.
- 解释稀疏拓:并非每个辩论者都需要看到所有其他辩论者──
- L'utilisation de la bibliothèque standard pour réaliser un lien complet avec les deux types de débats, la mesure du coût et de la précision.

## 问题(Le problème)

L'auto-réfiguraison (article 5) est une méthode de débat qui consiste à se référer à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de personnes, à un groupe de groupe de personnes, à un groupe de groupe de groupe de groupe de groupe.

## 概念(Le concept)

### 心の智社会 (Société des esprits, du etc, ICML 2024)

- N 个模型实例独立回答同一个问题――
- Dans le R, chaque modèle lit et critique les propositions des autres modèles.
- 模型根据批评更新答案──
- R 轮后回收 答案──

Les expériences originales ont été réalisées en tenant compte du coût de l'utilisation de N=3、R=2── sur les problèmes difficiles, plus de smartbody et plus de chances d'améliorer le taux de précision, y compris MMLU、GSM8K、

跨模型组合优于单模型辩论:ChatGPT + Bard 共同使用 > 单独使用任一模型。

### 稀疏拓(Topologie de la sparsité)

通过稀疏通信拓改进多智能体辩论(L'amélioration du débat multi-agents avec la topologie de la communication Sparse,arXiv:2406.11776,20242025) montre que le débat complet n'est pas toujours le meilleur;;

Ça veut dire:

- N=5、R=3:5 × 3 = 15 fois de proposition, par lecture de 4 de ses compagnons de proposition, total de 60 fois de critique.
- 星形 N=5、R=3 ((1 个中心 + 4 个辐射节点)

### 辩论何时有帮助 (Quand le débat aide)

- **事实性（Factuality）。**N'est pas un problème de la part des autorités.
- **规则遵循（Rule-following）。**Dans le jeu de chess, un modèle échoue à la règle, d'autres peuvent être trouvés.
- **开放式推理（Open-ended reasoning）。**Analyser les questions de plusieurs angles, approcher progressivement la réponse exacte.

### 辩论何时有害 (Quand le débat fait mal)

- **延迟敏感的用户体验（Latency-sensitive UX）。**Le retard de la ronde peut dépasser le budget.
- **成本敏感的规模化场景（Cost-sensitive scale）。**Chaque problème nécessite la consommation de mots de N × R.
- **简单事实查询（Simple factual lookups）。**Une enquête est moins coûteuse que cinq débats.

### 2026 années d'application concrète (exemple pratique 2026)

- **Anthropic 编排器与工作者（Orchestrator-workers）**(第 12 课): Avec des débats en phase de développement.
- **LangGraph 监督者（Supervisor）**(第 13 课): Le débat entre le central routeur et le spécialiste intelligent peut être réalisé en un seul point.
- **OpenAI Agents SDK**(第 16 课): Le corps intelligent passe par la communication pour faire des critiques à la génération suivante.
- **多智能体评估（Multi-agent evals）**Le débat sera combiné avec les évaluateurs, obtenir des signaux d'évaluation.

### 模式的失效点(Là où ce modèle va mal)

- **收敛塌缩（Convergence collapse）。**Tous les êtres intelligents ont reçu la première réponse à l'erreur.
- **中心故障（Hub failure）。**Dans les étoiles, les centres d'erreur affectent tous les points.
- **提示词同质化（Prompt homogenization）。**Tous les êtres intelligents utilisent le même mot de passe, produisent la même réponse.

```figure
debate-converge
```

## 动手实现(Cachez-le)

`code/main.py`Utilisation des critères de mise en œuvre

- `Debater`类: Écriture LLM, chaque débatteur a son propre point de vue漂移──
- `FullMeshDebate`Avec `SparseDebate`Le transporteur.
- Il y a trois questions: faits, règles, propositions.
- Indications: nombre total d'opérations de critique

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: taux de précision et de coût de chaque accord; rarement étendu à des coûts inférieurs à 2/3 pour atteindre le niveau de connexion total.

## 实际应用(Utilisez-le)

- **Anthropic 编排器与工作者（Orchestrator-workers）**: adapté à 23 个工作者的简单辩论──
- **LangGraph**: adapté à des points de contrôle
- **自定义实现（Custom）**: adapté à la recherche ou à une assurance de justesse spéciale.

## 交付成果(Envoyez-le)

`outputs/skill-debate.md` Construire un cadre de débat multi-intelligents, pouvant être configuré 、N、R 和收规则──

## 练习(Les exercices)

1.                                                                                                                                                                                                                                                               
2. 添加置信度加权汇总:辩论者返回(答案、置信度),汇总器按置信度加权──有助吗?
3. Le programme de formation en sciences de l'information et de l'information est-il en cours de préparation ?
4. Dans trois questions, mesurer la relation entre le coût total et le coût des mots rarement développés, le coût de dessin et le rapport de précision.
5. Le processus expérimental s'étendra à N=5 R=3...

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 辩论（Debate） | “多智能体批评” | N 个提议者，R 轮交叉批评，最终收敛 |
| 全连接网状拓扑（Full mesh） | “人人阅读所有人” | 每轮每个辩论者阅读所有同伴 |
| 稀疏拓扑（Sparse topology） | “有限同伴视野” | 辩论者只阅读部分同伴 |
| 中心辐射式（Hub-and-spoke） | “星形拓扑” | 一个中心辩论者，N-1 个辐射节点只阅读中心 |
| 收敛（Convergence） | “达成一致” | 辩论者收敛到共同答案 |
| 心智社会（Society of Minds） | “Du 等的辩论论文” | ICML 2024 多智能体辩论方法 |

## 延伸阅读(Profondir la lecture)

- [Du 等，通过多智能体辩论改善语言模型的事实性与推理（Improving Factuality and Reasoning in Language Models through Multiagent Debate，arXiv:2305.14325）](https://arxiv.org/abs/2305.14325): Débat de la classe moyenne
- [稀疏通信拓扑（Sparse Communication Topology，arXiv:2406.11776）](https://arxiv.org/abs/2406.11776)Rarement développé
- [Anthropic《构建有效的智能体》（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents): en tant qu'organisateur et travailleur des changements de débat
- [Madaan 等，Self-Refine（arXiv:2303.17651）](https://arxiv.org/abs/2303.17651): un seul modèle de critique de soi à l'égard du programme
