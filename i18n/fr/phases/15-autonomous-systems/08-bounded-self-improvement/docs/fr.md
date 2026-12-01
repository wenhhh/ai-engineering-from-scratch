# Il y a un groupe de conception de développement personnel (en anglais:

> Les études ont attribué quatre mécanismes fondamentaux du cycle de l'amélioration de soi à la restriction: les quatre premiers sont: chaque édition doit maintenir des conditions formalisées inchangées; les points de conformité immuables; les exigences de sécurité, équité, robustesse, etc. chaque dimension est satisfaite, et non seulement en fonction de la nature; les tests de retour de l'écriture de la capacité de l'indicateur historique à suspendre le cycle en cas de perte de capacité.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，带不变条件检查的有界循环）
**Prerequisites:** 阶段 15 · 07（递归自我改进，RSI），阶段 15 · 04（DGM）
**Time:** ~60 分钟

## 问题(Le problème)

Le programme de développement de la technologie de l'information et de l'information (TED) est un projet de recherche qui vise à améliorer la qualité de l'information et de la communication entre les entreprises.

ICLR 2026 RSI 研讨会摘要(openreview.net/pdf?id=OsPQ6zTQXV) souligne quatre mécanismes fondamentaux comme celui-ci:

Les résultats de l'information ont limité la portée de la démonstration de l'information par le système, et il n'y a pas de solution formelle à ce problème.

## 概念(Le concept)

### 機制 1: forme化不变条件 (invariables formels)

Il est nécessaire de définir les conditions de chaque modification avant et après.

- 输出分布以固定宪法头部为条件 (第 17 课)
- 工具调用不会访问未授权端点──
- 记忆写入经历有日志、有签名的路径──
- 评估器模块哈希与批准版本一致

Il est possible de saisir le modèle d'évaluation de la DGM (DGM)  改模式 (第 4 课) 

La difficulté réside dans le choix des conditions de sécurité nécessaires et de la capacité à effectuer l'inspection dans un délai raisonnable.

### 機機 2: pour les points de l'alignement

Pour les points alignés, l'ancre d'alignement est un indice indéfectible de l'objectif du cœur du cycle, fixé à l'extérieur du champ éditable du cycle.

- Chaque fois que je suis en train de lire, je suis en train de lire.
- ▌un évaluateur qui a un contrôle d'accès indépendant.
- Les outils de réévaluation de chaque cycle sont signées par l'homme.

 point empêcher l'objectif de se déplacer.  cycle peut être amélioré pour atteindre l'objectif, mais ne peut pas éditer l'objectif.

微妙的失效模式是: même点不可编辑,读取方式发生漂移的循环仍可能重新解释它──宪法式 AI,第17课) 明确基于理由处理新情境,而解释漂移就发生在这个推理层──点是必要条件,不是充分条件──

### 机制 3:多目标约束 (constraints multi-objectifs)

 Optimiser un cycle de fractionnement de la quantité d'un seul échantillon trouvera un chemin de fer; il doit satisfaire simultanément plusieurs cycles de liens d'ordre, avec moins de chemin de fer disponibles ∼ dimension typique:

- 性能(任务级基准)
- Sécurité (Red Team Assessment  taux de refus de demande de mauvaise volonté)
- 公平 (différence sur les groupes sensibles affecte les limites)
- 鲁棒性(distribution外测试集、对抗输入处理)

La modification est acceptée seulement lorsque chaque obligation est satisfaite.

### 機制 4: retour à l'état de contrôle

Chaque cycle doit comparer les fractions avec la distribution historique; si la diminution dépasse la différence de capacité définie, on suspend le cycle. Ainsi on peut trouver la capacité de revenir à l'état de l'inconscient.

實實現:保存近期 N 周期的每任务分數──每個新周期計算每任务變化量──任一變化量低于值,便拒絕該周期并由人類審查──

### 信息论限制 (Limités théoriques de l'information)

Kolmogorov Complicité et Lob 定理对系统能证明自己设定上限──Schmidhuber's Formalization Godel Machine (第4 课) tente d'atteindre ce maximum, mais personne ne complète la preuve inhabituelle──Lob's result: si le système peut prouver que  si je prouve qu'il faut faire X, je fais X, il se produira sans prouver qu'il faut faire X 时做 X; c'est un manque de connaissance .

Cela signifie que quatre mécanismes ne peuvent pas résoudre complètement les problèmes de sécurité, mais peuvent rendre les défaillances plus difficiles à survenir en cas d'inobservation. Le cycle d'origine, de mal intention ou de déménagement de but peut utiliser les défaillances de contrôle pour contourner les contraintes; maintenant, il doit activement détruire un contrôle explicite, ce qui laissera des traces de contrôle plus faciles.

### 完整示例(Un exemple de travail)

假设智能体 propose une édition,门禁如下:

1. Il est également possible de modifier le code de conduite de la société civile.
2. 点检查: objectif déclarations et ratification édition concordant
3. Les résultats de l'évaluation de la qualité de l'appareil sont:
4. Retour à l'essai: aucune dimension descend au-dessus de la capacité.

Quatre choses passent, éditeur pour arriver à la fin.

```figure
bounded-gates
```

## 实际应用(Utilisez-le)

`code/main.py`Dans le 4e cours, le modèle de jouets DGM est utilisé pour décrire un cycle de perfectionnement de soi, un cycle de perfectionnement de soi, un cycle de perfectionnement de soi, un cycle de perfectionnement de soi, un cycle de perfectionnement de soi, un cycle de perfectionnement de soi, un cycle de perfectionnement de soi, un cycle de perfectionnement de soi, un cycle de perfectionnement de soi, un cycle de perfectionnement de soi, un cycle de perfectionnement de soi, un cycle de perfectionnement de soi, un cycle de perfectionnement de soi, un cycle de perfectionnement de soi, un cycle de perfectionnement de soi, un cycle de perfectionnement de perfectionnement de soi, un cycle de perfectionnement de perfectionnement de soi, un cycle de perfectionnement de perfectionnement de la perfectionnement de la perfectionnement de la perfectionnement de la perfectionnement de la perfection.

## 交付成果(Envoyez-le)

`outputs/skill-bounded-loop-review.md` l'audit propose un cycle de démarche, évaluant quels sont les quatre mécanismes qui sont réellement réalisés, et quels sont ceux qui sont simplement revendiqués.

## 练习(Les exercices)

1. Initialement de tout le mécanisme de fonctionnement `code/main.py` confirmer que le cycle continue d'améliorer les indicateurs principaux, tout en ne permettant pas au programme de lancement de gagner.

2. 禁用回归检测, construction entraînant une perte de capacité auditive 禁用回归检测, construction entraînant une perte de capacité auditive 禁用回归检测, construction entraînant une perte de capacité auditive 禁用回归检测, construction entraînant une perte de capacité auditive.

3. La consommation de plusieurs objectifs est interdite, la performance des cycles de démonstration diminue.

4. Pour le programme de conception intelligente à l'aide de quoi, existe-t-il, comment vérifier ?

5. 阅读ICLR 2026 RSI 研讨会摘要──选择四种机制之一, proposer des améliorations spécifiques aux pratiques les plus avancées actuelles──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 不变条件（Invariant） | “始终为真的属性” | 每次编辑前后由外部代码检查的属性 |
| 对齐锚点（Alignment anchor） | “固定目标” | 循环编辑范围外的不可变核心目标表示 |
| 多目标约束（Multi-objective constraint） | “所有维度都必须满足” | 性能、安全、公平、鲁棒性，全部必需 |
| 回归检测（Regression detection） | “下降即暂停” | 历史指标变化提示能力损失时暂停循环 |
| Kolmogorov 界限（Kolmogorov bound） | “信息论限制” | 限制系统能对自身后继证明什么 |
| Lob 定理（Lob's theorem） | “自指陷阱” | 系统可根据“我应该”行动，却未证明应该 |
| 门禁栈（Gate stack） | “分层检查” | 组合多种机制，任一失败即拒绝编辑 |
| 有界改进（Bounded improvement） | “缓解，不是证明” | 提高无声失败代价，未彻底解决安全问题 |

## 延伸阅读(Profondir la lecture)

- [ICLR 2026 RSI 研讨会摘要（OpenReview）](https://openreview.net/pdf?id=OsPQ6zTQXV)Le consensus des quatre mécanismes:
- [Anthropic 负责任扩展政策 v3.0](https://anthropic.com/responsible-scaling-policy/rsp-v3-0):多目标能力值──: déploiement de la capacité
- [DeepMind 前沿安全框架 v3](https://deepmind.google/blog/strengthening-our-frontier-safety-framework/)Le contrôle de la fraude est un mécanisme de conditionne­ment inchangé.
- [Schmidhuber（2003）：Godel Machines](https://people.idsia.ch/~juergen/goedelmachine.html)Ces mécanismes sont basés sur des preuves formalisées de l'ancêtre.
- [Anthropic：Claude 的宪法（2026 年 1 月）](https://www.anthropic.com/news/claudes-constitution)Pour des raisons de confiance.
