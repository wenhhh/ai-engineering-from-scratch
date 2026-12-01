# 失效模式:智能体为什么出错(Fail Mode: Pourquoi les agents se cassent)

> MASFT(Berkeley, 2025) classifiera 14 types de modes de défaillance multi-intelligents en 3 catégories. Microsoft's classification système enregistre les défaillances d'IA existantes dans le scénario de l'intelligence intelligente.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 05（自我改进（Self-Refine）与 CRITIC），第 14 阶段 · 24（可观测性）
**Time:** 约 60 分钟

## Objectifs d'apprentissage)

- 列出 MASFT's three types of failure categories, et en énumérer au moins quatre types spécifiques de chaque classe.
- Expliquer pourquoi l'échec de l'intelligence intelligente augmente les modes de défaillance de l'IA existants, tels que les préjugés et les fantasmes.
- Décrire les cinq modes de réapparition et les mesures de réduction de la crise.
- Utilisation de la norme de mise en œuvre de l'analyseur, pour le suivi des corps intelligents.

## 问题(Le problème)

D'un point de vue de la traçabilité des opérations, les équipes de délivrance de l'intelligence peuvent avoir 90% de fonctionnement normal. Les 10% restants de défaillance ne sont pas des bruits aléatoires, mais se trouvent dans une minorité de catégories récurrentes.

## 概念(Le concept)

### Il est également un des principaux acteurs de la société.

Les différents types de défaillances sont classés en trois catégories:

L'échec est dû à la défaillance fondamentale du système multi-intelligente, et non aux limites de la solution de la meilleure base de modèle LLM.

### Microsoft 智能体 AI 系统失效模式分类(Taxonomie de Microsoft du mode de défaillance dans les systèmes d'IA agencés)

-  Les défaillances d'IA existantes, telles que les préjugés, les illusions et les fuites de données, sont amplifiées dans le scénario des organismes intelligents
- Autonomie entraîne de nouveaux échecs: action à grande échelle non prévue, utilisation erronée des outils, déménagement de tâches.
- Le livre blanc est un registre des produits intelligents.

### 智能体 AI 故障特征(Characterizing Faults in Agentic AI,arXiv:2603.06847)

- 失败 provient de la planification, de l'évolution de l'état interne et de l'interaction environnementale.
- Ce n'est pas juste un mauvais code ou un mauvais modèle.

### LLM 智能体幻觉综述(LLM Enquête sur les hallucinations des agents,arXiv:2509.18970)

两种主要表现:

1. **指令遵循偏离（Instruction-following Deviation）**Le corps intelligent ne suit pas le système de suggestions.
2. **长距离上下文误用（Long-range Contextual Misuse）**: L'oubli ou l'erreur d'utilisation des rares premières séries de l'intelligence

意图错误: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏: 遗漏

### L'industrie réapparaît dans cinq modes:

Arize, Galileo, NimbleBrain, dans l'analyse des résultats de la période 2024-2026, souligne:

1. **幻觉动作（Hallucinated actions）。**智能体调用不存在的工具或捏造参数──
2. **范围蔓延（Scope creep）。**智能体将任务扩展到用户要求之外,如创建额外PR、发送额外邮件──
3. **级联错误（Cascading errors）。**Une erreur de configuration provoque des effets négatifs.
4. **上下文丢失（Context loss）。**长周期任务忘记早期轮次的约束──
5. **工具误用（Tool misuse）。**Utiliser des paramètres erronés pour utiliser des outils corrects ou utiliser des outils erronés complètement.

                                                                                                                                                                                                                                                              

### 缓解措施:每步设置门禁: portes à chaque étape

Dans la chaîne de recommandation, chaque étape de la mise en place de l'autodétection est interdite, en fonction des faits de contrôle de l'état de l'environnement.

- 逐步步安全分类器 (第 21 课)
- 工具调用参数校验 (第 06 课)
- La révision des données et les informations relatives aux données de l'entreprise
- 重新探测状态,检测成功幻觉,例如文件是否真的创建了──

### 失败监控的误区 (où le contrôle des défaillances ne fonctionne pas correctement)

- **只标注崩溃（Tagging only crashes）。**La plupart des appareils intelligents ne réussissent pas à produire des résultats efficaces, nécessitant des contrôles de niveau de contenu.
- **没有基线（No baseline）。**漂移检测 nécessite une dernière version normale connue; sinon on ne peut pas juger  la situation est en train de changer──
- **过度告警（Over-alerting）。**Chaque défaite est un appel à la classe.

```figure
failure-cascade
```

## 动手实现(Cachez-le)

`code/main.py`Utiliser le marqueur de mode standard:

- 覆盖五种模式的合成追踪数据集──
- Les caractéristiques correspondantes de chaque mode de fonction de test, dans les outils de réutilisation, de sortie et de répétition sont:
- Pour chaque article de suivi des marqueurs et de rapport des marqueurs de mode de distribution.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: suivi des étiquettes et la distribution globale, à faible coût réétablissement Phoenix  suivi des révélations de la classe de révélations 

## 实际应用(Utilisez-le)

- **Phoenix**: pour la production de mouvement de masse
- **Langfuse**: pour les réunions et les rencontres
- **自定义实现（Custom）**: les caractéristiques spécifiques du domaine de la plateforme incapable de reconnaître

## 交付成果(Envoyez-le)

`outputs/skill-failure-detector.md`Il a été développé pour tester les défaillances de mode dans son domaine, et connecté à la réserve de suivi.

## 练习(Les exercices)

1. 添加成功幻觉检测器: le corps intelligent retourne au succès, mais l'état de l'objectif n'a pas changé.
2. 标注自开发产品的100条真实追踪―― quel modèle est dominant?
3.                                                                                                                                                                                                                                                               
4. 阅读 MASFT's 14 types de défaillances, choisir trois types de défaillances pour votre produit, rédiger un testeur.
5. Connecter un détecteur à l'IC: si >=5% du suivi marque un certain type de modèle, la construction échoue.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| MASFT | “多智能体失败分类体系” | Berkeley 的 14 模式分类 |
| 级联错误（Cascading error） | “连锁失败” | 一个早期错误传播到 N 个步骤 |
| 上下文丢失（Context loss） | “忘了约束” | 长周期轮次丢失早期事实 |
| 工具误用（Tool misuse） | “工具错 / 参数错” | 调用形式有效，实际使用错误 |
| 成功幻觉（Success hallucination） | “伪造完成” | 收到 400 时声称成功，但状态未变 |
| 范围蔓延（Scope creep） | “越界” | 智能体做得比要求更多 |
| 指令遵循偏离（Instruction-following deviation） | “不服从” | 忽略系统提示词或用户约束 |
| 子意图错误（Sub-intention errors） | “计划缺陷” | 执行计划时遗漏、冗余或乱序 |

## 延伸阅读(Profondir la lecture)

- [Cemri 等，MASFT（arXiv:2503.13657）](https://arxiv.org/abs/2503.13657)14 种模式, 3 个类别
- [Microsoft《智能体 AI 系统失效模式分类》（Taxonomy of Failure Mode in Agentic AI Systems）](https://cdn-dynmedia-1.microsoft.com/is/content/microsoftcorp/microsoft/final/en-us/microsoft-brand/documents/Taxonomy-of-Failure-Mode-in-Agentic-AI-Systems-Whitepaper.pdf): le référencement
- [Arize Phoenix](https://docs.arize.com/phoenix): déménagement
- [Anthropic《构建有效的智能体》（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents): quand est-ce que le mode plus simple est possible de l'utiliser complètement éviter le mode défaillant
