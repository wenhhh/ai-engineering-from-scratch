# ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇                                                                                                                                                                    

> Minsky a proposé en 1986: l'intelligence est une société composée de membres spécialisés. Cette prémisse est redécouverte chaque décennie. En 2023, Du et d'autres le transformeront en un algorithme spécifique: plusieurs exemples de LLM proposent des réponses, lisent les réponses, critiquent et se mettent à jour.**多个智能体**和**多轮交互**Les différents contributions indépendantes sont bénéfiques.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~60 分钟

## 问题(Problem)

Autodiscipline (autodiscipline), c'est-à-dire qu'une approche de plusieurs fois et de la plupart des réponses à un modèle est la meilleure approche de modification.

辩论(Débattement) 打破和── ne pas obtenir N 个独立样本从同一模型, mais permettre à N 个智能体阅读彼此推理并修改答案──相对关系降低(它们不再独立同分布,i.i.d.);独立同分布投票自信地答错时,收点却常正确──

## 概念(Concept)

### Du 等人 2023 年算法 (l'algorithme du du et al. 2023)

Le rapport de l'ICML de 2024 est le suivant:

1. N'importe quel être intelligent peut donner une réponse initiale à une question.
2. Dans r = 2..R: à chaque organe intelligent présenter le résidu de l'intelligence dans la r-1 ronde de réponse, demander à considérer ces réponses, donner des réponses ultérieures ──
3. R 轮后, la majorité des votes sera faite pour la réponse finale.

Le débat se poursuit sur la réflexion et la réflexion personnelle.

### 两个独立调节维度 (Deux boutons indépendants)

Comme dans un article de la section "Expérience de désintégration":

- **只增加智能体数量**(1 tour, pour la majorité des votes) sur la majorité des tâches, il a vaincu un seul intelligent, mais est entré dans la période de plateforme.
- **只增加轮数**(1 个智能体查看自己的先前推理) est presque inutile, c'est une faiblesse connue de l'esprit.
- **两者结合**La communication entre plusieurs organismes intelligents entraîne des gains significatifs.

### Pourquoi ça marche ?

Œuvre de la Commission

1. **接触分歧。**Le cerveau intelligent voit une autre article et tire des conclusions différentes, il doit expliquer sa propre réponse ou la mettre à jour.
2. **降低相关错误（Correlated error）。**Les différents modèles ou les semences de l'accident diminuent la corrélation; les différents * points de vue de débat* diminuent encore la corrélation。

### 异构辩论 (débat hétérogène)

A-HMAD 及相关后续工作为不同智能体使用*不同基础模型*──Llama + Claude + GPT 辩论可减少单一模型生态塌(Monoculture collapse,第 26 课),因为某一模型族的相关错误不会被其他模型共享──

缺点: participer au débat est un modèle faible qui peut entraîner le consensus à sa propre erreur.

### NLSOM:129 智能体扩展 (l'extension de l'agent 129)

Zhuge 等人, 自然语言心智社会中的思维风暴,arXiv:2305.17066) étendra cette idée à 129 membres de la société.

### Mode de défaillance

- **迎合级联（Sycophancy cascade）。**Tout le monde est soumis à la voix du plus confiant. Le débat se déplace pour le plus grand.
- **话题漂移（Topic drift）。**Débat de plusieurs rounds sur la question originale.
- **计算量激增。**N 个智能体 × R 轮 = N·R 次 LLM 调用,每次上下文也会增长──5 个智能体、5 轮辩论就是上下文不断增长的25 次调用──每题成本可能超过单次CoT 调用的10倍──

```figure
multi-agent-debate
```

## 动手实现(Cachez-le)

`code/main.py`针对一数学题运行 3 智能体 × 3 轮辩论,每个智能体从不同的、可能错误的答案开始──智能体是脚本化的:更新方式是根据脚本设定的信任,对邻答案加权平均──逐轮日志中可见收过程──

演示展示 Deux effets clés:

- L'interaction en un seul tour fait que le corps intelligent est plus proche de la vraie réponse.
-  Après la deuxième ronde, les bénéfices des rentes supplémentaires sont réduits  avec les autres personnes

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

## 实际应用(Utilisez-le)

`outputs/skill-debate-configurator.md`Pour le nouveau débat de configure des tâches: nombre de corps intelligents, nombre de tours, différence de structure, répartition des rôles, répartition des rôles, répartition des rôles, répartition des rôles, répartition des rôles, répartition des rôles, répartition des rôles, répartition des rôles, répartition des rôles, répartition des rôles, répartition des rôles, répartition des rôles, répartition des rôles, répartition des rôles, répartition des rôles, répartition des rôles, répartition des rôles, répartition des rôles, répartition des rôles, répartition des rôles, répartition des rôles, répartition des rôles, répartition des rôles, répartition des rôles, répartition des rôles, répartition des rôles, répartition des rôles, répartition des rôles, répartition des coûts.

## 交付成果(Envoyez-le)

交付辩论系统时:

- **轮数上限设为 3。**Les trois autres ont indiqué que les trois routes ont obtenu la majeure partie des bénéfices.
- **智能体上限设为 5。** Plus de 5 ,  inflation et coût dominent
- **默认异构。**Il existe au moins deux modèles de base différents.
- **对抗席位。**通过提示词要求一个智能体无论如何都持异议,以打破迎合──
- **记录每轮。**Le système de débat caché au milieu des séries ne peut être vérifié ou vérifié.

## 练习(Les exercices)

1. 运行  référencement`code/main.py`Le nombre de tournées sera de 5, observez les bénéfices diminuer.
2.  augmenter le quatrième contre-rôle de l'intelligence, toujours contre la majorité actuelle.
3. 绘制(打印) La cohérence par tour, c'est-à-dire la proportion de l'intelligence de la plupart des réponses.
4. 阅读 Du 等人 第4 节消融实验, using this code reproduce 仅智能体数 仅轮数 两者结合 结合 结果──
5. 阅读 Should we adopt MAD ?(arXiv:2311.17371), list out two kinds of debate variants, such as arbiter dominant、 debate chain、对抗式──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 心智社会（Society of Mind） | “Minsky 的思想” | 智能来自交互的专职成员；1986 年框架如今通过 LLM 辩论实现。 |
| 多智能体辩论（Multi-agent debate） | “智能体争论” | N 个智能体提案、互相批评、经 R 轮修改，最后多数投票。 |
| 共识（Consensus） | “它们同意了” | 不是认识论上的真，只是采用多数答案的比例，可能自信地错误。 |
| 轮次（Rounds） | “交流步骤” | 一轮即每个智能体阅读其他答案并更新一次。 |
| 异构辩论（Heterogeneous debate） | “混合模型族” | 使用不同基础模型降低错误相关性。 |
| 迎合级联（Sycophancy cascade） | “都同意声音最大的” | 智能体不顾正确性，顺从最自信智能体的辩论故障。 |
| 自然语言心智社会（Natural-language society of mind，NLSOM） | “129 智能体社会” | Zhuge 等人的规模化版本。 |
| 相关错误（Correlated error） | “同模型，同缺陷” | 自一致性饱和的原因；跨视角辩论可降低相关性。 |

## 延伸阅读(Profondir la lecture)

- [Du 等：通过多智能体辩论改善语言模型的事实性与推理（Improving Factuality and Reasoning in Language Models through Multiagent Debate）](https://arxiv.org/abs/2305.14325): référence à l'ICML 2024
- [Zhuge 等：自然语言心智社会中的思维风暴（Mindstorms in Natural Language-Based Societies of Mind）](https://arxiv.org/abs/2305.17066):129 智能体 NLSOM
- [我们应该采用 MAD 吗？LLM 多智能体辩论策略考察（Should we be going MAD? A Look at Multi-Agent Debate Strategies for LLMs）](https://arxiv.org/abs/2311.17371): Débat变体基准测试
- [辩论项目页面（Debate project page）](https://composable-models.github.io/llm_debate/)Le code de l'homme, l'exposition et le découpage
