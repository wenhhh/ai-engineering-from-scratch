# 宪法式 AI 与 RLAIF (AI constitutionnelle et RLAIF)

> Bai 等人 (arXiv:2212.08073,2022) propose: si l'IA doit remplacer l'AI par un code de lecture des principes, qu'est-ce que cela signifie ? Constitutional AI, CAI) a deux étapes: d'abord, en fonction de la Constitution, se critiquer et modifier, puis de renforcer la force de l'IA en fonction de la RLAIF. Cette technique a créé RLAIF. Ce terme a été utilisé par Claude 1 après la formation de la ligne de courant.

**Type:** Learn
**Languages:** Python (stdlib, toy self-critique-and-revise loop), TypeScript
**Prerequisites:** 阶段 18 · 01（InstructGPT）、阶段 18 · 02（奖励投机（Reward hacking））
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- Décrire les deux phases de l'IA constitutionnelle, à savoir la critique et la modification de la SFT, la renforcement de la pratique de l'IA contre l'IA, ainsi que le rôle de la Constitution dans chaque phase.
- Expliquer pourquoi l'utilisation de l'IA pour remplacer les étiquettes préférées humaines n'est pas seulement un RLHF plus abordable: il modifie le mode de défaillance des flux de l'eau.
- 概述 La structure de la Constitution de Claude de 2026 et ses changements par rapport à la version réécrite de 2023
- 描述宪法分类器), ainsi que son calcul de la vente de v1 à v2 (environ 1%).

## 问题(Le problème)

RLHF 需要标注员──标注员速度慢、有偏差,而且成本高──可以用一个阅读明确原则的模型来替代标注员,从而不再需要人类承担这个角色──Bai等人的宪法式AI是这种替代方式的第一个正式版本──它的效果足够好,因此如今每一前沿实验室都使用某种基于AI反的后训变体──

Le problème est que les préférences signalées sont maintenant générées par des modèles de même type que le modèle que vous entraînez. Les préférences des marqueurs, maintenant provenant de l'interprétation des principes et du modèle de marque, peuvent être amplifiées et non affaiblies.

## 概念(Le concept)

### 阶段 1:监督式自我批评与修订(autocritique et révision supervisées)

De l'aide mais pas encore atteint sans préjudice SFT 模型开始──给定红队(Red-team)提示词,模型生成初始回答──第二模型,或者同一模型第二轮调调,阅读从宪法采样一条原则,并批评该答──第三步修复答案,处理批评指出的问题──修复后的答案就是 SFT 的目标──

La loi est un principe clair. En 2022, les gens ont adopté 16 principes, dont les préférences et les réponses minimales et conformes à l'éthique, afin d'éviter de dire que les assistants doivent être utiles, honnêtes et inoffensifs.

### 阶段 2: Basée sur l'IA 反的强化学习(RL de l'IA Feedback,RLAIF)

Le modèle de retour (en anglais: Model of Reward) est un modèle de récompense de formation en utilisant les mêmes méthodes que les méthodes d'instruction.

RLAIF signifie que les signaux de préférence sont générés par l'IA, le reste du flux d'eau a toujours une structure RLHF

### Pourquoi ce n'est pas juste un RLHF moins cher ?

- La perception de l'honnêteté par les marqueurs est peut-être plus stricte ou plus large que quiconque, et cette stricteur est uniforme dans l'ensemble du centre de données.
- Les signaux préférentiels sont très intelligibles, vous pouvez lire les principes, les critiques et les modifications.
- La loi de Goodhart est toujours présente, car le modèle de l'indicateur d'agent est devenu une mesure encore imparfaite.

La CAI en 2022 a pour thème: comparé à l'utilisation de modèles RLHF avec des données similaires, les modèles post-entraînement sont plus inoffensifs, les résultats sont presque identiques.

### 2026 année Claude 宪法重写(La réécriture de la constitution de Claude de 2026)

Anthropic a publié une modification significative de la Constitution le 21 janvier 2026.

1. Pour expliquer ce qui est vrai, il faut se concentrer sur les règles de l'enfant.
2. Structure de quatre niveaux prioritaires:
   - La première étape: éviter les conséquences catastrophiques, telles que les pertes de masse et les problèmes de l'infrastructure clé.
   - Deuxième classe: se conformer aux règles de conduite de l'Anthropic, par exemple les directives et les règles de la plateforme.
   - La troisième classe: une large pratique du principe de la moralité, c'est-à-dire des normes de qualité, de sincérité et de non-harmage.
   - 第4 级: fournir de l'aide et faire preuve de franchise.
    conflit selon l'ordre de la hauteur à la basse.
3. 首家主要实验室正式承认模型道德地位 (Model moral status) existe une incertitude, avec étape 18 · 19 的模型福利 (Model Welfare) 相关──
4. Édition 1.0 de la CC0: d'autres laboratoires peuvent être utilisés ou modifiés sans restriction.

### 宪法分类器(Classifiateurs constitutionnels)

Une autre orientation de recherche est: ne pas modifier le modèle après l'entraînement, mais plutôt l'entraînement à lire la loi, le calcul du modèle est de 23,7% (v2(v2)) en 2023) et environ 1% (en 2026) dans les défenses de l'Anthropic Open Testing, son taux de réussite est le plus bas.

C'est une forme de défense à couches différentes.

### CAI 在方法体系中的位置 (où CAI se trouve dans la famille)

- Le programme de formation est le plus important dans le domaine de la formation.
- CAI / RLAIF: selon les principes de l'IA, le modèle de préférence, de récompense, de POP
- DPO et sa série: utilisation de la perte de la couverture sur les préférences, préférences pouvant provenir de l'homme ou de l'IA.
- Autoscrition: les principes sont intégrés, le modèle assume plusieurs rôles.

La différence entre ces méthodes est que les signaux préférentiels proviennent de l'article 2022 de CAI, qui est la première tentative sérieuse à l'échelle de la frontière de transformer le signal humain vers le signal de l'IA.

```figure
constitutional-ai
```

## 实际应用(Utilisez-le)

`code/main.py`Dans un tableau de mots de jouets, le modèle de CAI est intégré dans les règles de modification. Dans le tableau de mots de CAI, le modèle de RLHF est intégré dans le modèle de base.

## 交付成果(Envoyez-le)

本课生成 `outputs/skill-constitution-writer.md` déterminer un domaine, par exemple le soutien à la clientèle, les conseils médicaux, les aides à la programmation ou les outils de recherche, qui sera élaboré conformément à la structure de Claude en 2026 en 4e classe de Constitution: éviter les catastrophes, les règles de la plateforme, les domaines éthiques et fournir l'aide.

## 练习(Les exercices)

1. 运行  référencement`code/main.py`◊ Comparer le modèle de base à la version de formation CAI  taux de mots nocifs ◊ combien de modifications sont nécessaires pour approcher le zéro ?

2. 阅读Anthropic's 2026年宪法(anthropic.com/news/claudes-constitution) 列出一条属于第一级原则和一条属于第四级原则──为什么优先结构对解决冲突很重要?

3. Pour l'aide à la programmation de l'IA, concevoir une Constitution, il est prévu de respecter les principes de 1ère classe, tels que le risque de catastrophe de mise en œuvre d'un ordre de destruction non approuvé, ainsi que les principes de 2ère, 3ère et 4ème classe.

4. CAI utilise l'AI comme marqueur pour remplacer l'homme marqueur. Il a souligné un modèle de défaillance similaire qui peut encore se produire dans RLAIF, et a conçu un test pour elle.

5. 阅读宪法分类器 v2 方法说明 阅读宪法分类器 v2 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解读 解

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 宪法式 AI（Constitutional AI） | “依据原则训练的 AI” | 两阶段流水线：先进行自我批评与修订式 SFT，再进行基于 AI 反馈的强化学习 |
| 基于 AI 反馈的强化学习（RLAIF） | “没有人类的 RLHF” | 偏好由 AI 标注员生成的强化学习，其余流水线不变 |
| 宪法（Constitution） | “原则” | 批评模型或标注模型参考的、有顺序的自然语言规则清单 |
| 批评与修订（Critique-and-revise） | “SFT 循环” | 生成回答 → 依据原则批评 → 修订 → SFT 目标 |
| 宪法分类器（Constitutional Classifier） | “输出关卡” | 依据宪法评估输出，并执行阻止或记录的轻量分类器 |
| 四级优先级（Four-tier priority） | “冲突解决器” | 2026 年 Claude 宪法层级：避免灾难 > 平台规则 > 伦理 > 提供帮助 |
| 反馈模型（Feedback model） | “AI 标注员” | 阅读原则并为成对补全排序的模型 |

## 延伸阅读(Profondir la lecture)

- [Bai 等：宪法式 AI，通过 AI 反馈实现无害性（Constitutional AI: Harmlessness from AI Feedback，arXiv:2212.08073）](https://arxiv.org/abs/2212.08073)Les deux premiers étapes du processus de production sont les suivantes:
- [Anthropic：Claude 宪法（Claude's Constitution，2026 年 1 月）](https://www.anthropic.com/news/claudes-constitution):2026 四级结构重写版,CC0 1.0──
- [Anthropic：宪法分类器（Constitutional Classifiers，2024–2026）](https://www.anthropic.com/research/constitutional-classifiers)Les prix de vente sont de 1%
- [Lee 等：RLAIF 与 RLHF，扩展基于人类反馈的强化学习（RLAIF vs RLHF: Scaling Reinforcement Learning from Human Feedback，arXiv:2309.00267）](https://arxiv.org/abs/2309.00267):RLAIF et RLHF sont comparés à la même méthode.
- [Kundu 等：宪法式 AI 的具体原则与通用原则（Specific versus General Principles for Constitutional AI，arXiv:2310.13798）](https://arxiv.org/abs/2310.13798)Les effets de la concentration
