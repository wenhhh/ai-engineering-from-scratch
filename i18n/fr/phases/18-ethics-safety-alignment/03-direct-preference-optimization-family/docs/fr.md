# 直接偏好优化系列(La famille d'optimisation des préférences directes)

> Raphaïlov et d'autres) prouvent que la meilleure solution de la RLHF peut être utilisée pour exprimer des données préférentielles sous forme fermée, de sorte que l'on peut sauter sur un modèle de récompense évidente, une stratégie d'optimisation directe. Cette solution a dérivé d'une série de méthodes comme l'IPO, KTO, SimPO, ORPO et BPO, chaque méthode réparant un modèle de défaillance du DPO.

**Type:** Learn
**Languages:** Python (stdlib, six-variant preference-loss comparator), TypeScript
**Prerequisites:** 阶段 18 · 01（InstructGPT）、阶段 18 · 02（奖励投机（Reward hacking））、阶段 10 · 08（直接偏好优化基础（DPO basics））
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- Le RLHF de la KL est le plus utilisé dans la formation de DPO.
- Expliquer les modifications apportées à la mise en œuvre de la politique de l'emploi et de la gestion des risques
- 区分隐式奖励差距 (Impliqué récompense gap) 与偏好强度 (Preference strength) ,并解释 IPO's恒等映射 (Important pour quoi le mapping de l'identité)
- 解释 Rafailov 等人(NeurIPS 2024) Pourquoi prouver que même sans modèle de récompense manifeste, la DAA 仍会过度优化──

## 问题(Le problème)

 Objectif du RLHF:

```math
\max_{\pi} \; \mathbb{E}_{x, y \sim \pi} \big[ r(x, y) \big] - \beta \, \mathrm{KL}(\pi \,\|\, \pi_{\text{ref}})
```

具有已知的最优解:

```math
\pi^*(y \mid x) = \frac{1}{Z(x)} \, \pi_{\text{ref}}(y \mid x) \exp\!\left(\frac{r(x, y)}{\beta}\right)
```

Ainsi, les récompenses peuvent être définies par les stratégies de référence et les stratégies de référence:

```math
r(x, y) = \beta \log \frac{\pi^*(y \mid x)}{\pi_{\text{ref}}(y \mid x)} + \beta \log Z(x)
```

Pour le remplacer par Bradley-Terry, alors, la fonction de partition`Z(x)`Ça va disparaître, parce que ça dépend seulement de toi.`x`Il reste une seule fonction de perte qui concerne uniquement les paramètres stratégiques, plus besoin de modèle de récompense.

Le problème est que cette hypothèse de préférence se trouve dans la distribution, et que la stratégie de référence est un modèle réel. Ces hypothèses ne peuvent pas être entièrement valides.

## 概念(Le concept)

### Il y a aussi des gens qui ont des problèmes avec la police.

```math
L_{\text{DPO}} = -\log \sigma\!\left(
  \beta \log \frac{\pi(y_w \mid x)}{\pi_{\text{ref}}(y_w \mid x)}
  - \beta \log \frac{\pi(y_l \mid x)}{\pi_{\text{ref}}(y_l \mid x)}
\right)
```

Il peut survenir des problèmes:

- Différence de prix`beta * (log(pi/pi_ref)_w - log(pi/pi_ref)_l)`没有上界──微小的偏好也可能产生任意大的差距──
- La perte de résultats favorise la variation de la probabilité de réponse à la sélection et de réponse à la négation. Si la probabilité de réponse à la négation diminue plus rapidement, la probabilité de réponse à la négation peut également être réduite.
- Les deux réponses sont très rares dans le cadre de la stratégie de référence.

### 恒等偏好优化(IPO,Azar et ainsi de suite, 2024)

恒等 préférence optimisation (Identity Preference Optimization) avec des préférences de préférence sur la probabilité de l'effet de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de la réaction de

```math
L_{\text{IPO}} = \left( \log \frac{\pi(y_w \mid x)}{\pi_{\text{ref}}(y_w \mid x)} - \log \frac{\pi(y_l \mid x)}{\pi_{\text{ref}}(y_l \mid x)} - \frac{1}{2\beta} \right)^2
```

间隔受 `1/(2 beta)` limitation, la différence entre la force de préférence et la récompense cachée ne s'élargit pas à tout prix.

### Le projet de loi de la Commission européenne sur les droits de l'homme (CEDEAO) est en cours de réalisation.

L'optimisation de Kahneman-Tversky) complètement abandonnée à la structure, à la production de signaux de seconde dimension, ainsi qu'à la production de signaux de seconde dimension, elle sera mise en avant dans la théorie de la perspective.

```math
v(x, y) = \sigma\!\left(\beta \log \frac{\pi(y \mid x)}{\pi_{\text{ref}}(y \mid x)} - z_{\text{ref}}\right)
```

Profit/Loss: l'utilisation de données non associées à des fins de production est très avantageuse.

### 简单偏好优化(SimPO,Meng et ainsi de suite,2024)

简单偏好优化(Simple Preference Optimization) rend le signal de formation cohérent avec le processus de génération.

```math
L_{\text{SimPO}} = -\log \sigma\!\left(
  \frac{\beta}{|y_w|} \log \pi(y_w \mid x)
  - \frac{\beta}{|y_l|} \log \pi(y_l \mid x)
  - \gamma
\right)
```

Parmi eux, l'utilisation de`gamma`保持稳定── longitude regroupement a éliminé l'utilisation de DPO  longitude parité défaillance mode de l'action; selon la construction, la longueur `y_w`Il y aura une plus grande différence de probabilité de l'équation.

### 优势比偏好优化(ORPO,Hong et ainsi de suite, 2024)

优势比偏好优化 (Odds-Ratio Preference Optimisation) dans le standard SFT 负对数似然 (Negative log-probability)

```math
\begin{aligned}
L_{\text{ORPO}} &= L_{\text{NLL}}(y_w) + \lambda L_{\text{OR}} \\
L_{\text{OR}} &= -\log \sigma\!\left(\log \frac{\text{odds}(y_w)}{\text{odds}(y_l)}\right)
\end{aligned}
```

Il n'utilise pas de stratégie de référence, mais de SFT 项充当正规化项── entraînement nécessite seulement une phase, pour pouvoir obtenir un modèle de base, sans avoir besoin de SFT 检查点 (checkpoint) 

### 行为保持优化(BPO,ICLR 2026 投稿,OpenReview id=b97EwMUWu7)

Cette méthode indique la réponse choisie à la question de la réintégration:`y_w > y_l`Mais ...`y_w`Le taux de probabilité de la quantité absolue de réponses à la question de probabilité de la quantité de réponses à la question de probabilité de la quantité de réponses à la question de probabilité de la quantité de réponses à la question de probabilité de la quantité de réponses à la question de probabilité de la quantité de réponses à la question de probabilité de la quantité de réponses à la question de probabilité de la quantité de réponses à la question de probabilité de la quantité de réponses à la question de probabilité de la quantité de réponses à la question de la question de la quantité de réponses à la question de probabilité de la quantité de réponses à la question de probabilité de la quantité de réponses à la question de probabilité de la quantité de réponses à la question de probabilité de la quantité de réponses à la question de probabilité de la quantité de réponses à la question de probabilité de probabilité de la quantité de réponses à la quantité de réponses à la quantité de réponses à la quantité de réponses à la quantité de réponses à la quantité de réponses à la quantité de réponses à la quantité de réponses à la quantité de réponses à la quantité de données à la quantité de données à la quantité de données à la quantité de données à la quantité de données à la quantité de données à la quantité de données à la quantité de données à la quantité de données à la quantité de données à la quantité de données à la quantité de données a augmenté +10.1% à la quantité de 10,1% à la quantité de la quantité de la quantité de la quantité de la quantité de la quantité de la quantité de la quantité de la quantité de la quantité de données à la quantité de données à la quantité de données à la quantité de données à la quantité de données à la quantité de données.

### 普遍结论:DAA 仍会过度优化(Le résultat universel: les DAA continuent à suroptimiser)

Raphaïlov et autres personnes  direct à l'alignement  dans le modèle de récompense                                                                                                                                                                                                                                                   

Les DAA ne peuvent pas se débarrasser de l'ancien phénomène de Hard-Hart. Ils vont simplement changer de position où le problème se produit, de la position où le modèle de récompense est suroptimisé à la position où le modèle de référence est suroptimisé.

### 如何选择(Choisir parmi eux,2026)

- Si il y a une grande quantité de données de préférence, utilisez le DPO conservé de la bêta; si la différence de longueur est évidente, utilisez le SimPO.
- Si il y a un défaut de couverture, utilisez KTO.
- Si vous souhaitez commencer à utiliser un système de traitement de l'eau à un seul stade, utilisez ORPO.
- Si le DPO apparaît dans le journal, le taux de probabilité de réponse au nombre de répondants sélectionnés est de retour, utilisez le BPO.
- Si la différence de puissance de préférence est grande, et que le DPO est tendant à utiliser l'IPO,

Chaque laboratoire effectuera une série de tests sur les cinq méthodes, et choisira de nouveau la meilleure méthode pour chaque tâche. Il n'y a aucune raison de penser que la meilleure option des hypothèses mathématiques et des tâches de sécurité est nécessairement la même.

```figure
dpo-margin
```

## 实际应用(Utilisez-le)

`code/main.py`Dans un ensemble de données sur les préférences de jouets, on compare six types de perte: DPO, IPO, KTO, SimPO, ORPO et BPO, dont la vraie intensité des préférences varie avec le couplage. Chaque type de perte utilise une petite stratégie de softmax, optimisant le même 500 pour les échantillons.

## 交付成果(Envoyez-le)

本课生成 `outputs/skill-preference-loss-selector.md` Donner des données statistiques sur les données de base (parallèle ou non parallèle, intensité de préférence variable ou cohérente, longueur de distribution) et les objectifs de formation (parallèle ou parallèle), recommander une perte de préférence et signaler un mode de prévention de l'échec de celle-ci.

## 练习(Les exercices)

1. 运行  référencement`code/main.py`Les résultats de la recherche ont été évalués par le rapport DPO et BPO, les résultats des dernières sélections ont été évalués par le rapport à la diminution des probabilités de nombre.

2.  Modifier les données de préférence, afin que tous les couples aient la même intensité ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙    ∙ ∙   ∙ ∙     ∙                                                                                                                                                                                                                                                                                                                                    

3. 让被拒绝回答的平均长度达到被选中回答的2倍――, en ne modifiant pas les autres paramètres, en utilisant des valeurs numériques pour démontrer l'utilisation de la longueur par le DPO, ainsi que la correction de la question par le SimPO.

4. Raphaïlov et d'autres ont estimé que la DAA aurait fait une sur-optimisation.

5. 阅读 BPO 论文摘要(OpenReview b97EwMUWu7)。写出 BPO 在 DPO 上添加那一行修正,并与 `code/main.py`Le nucléaire est un nucléaire nucléaire.

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 直接偏好优化（DPO） | “没有奖励模型的 RLHF” | 从 RLHF 闭式最优解推导的损失，只涉及策略参数 |
| 隐式奖励（Implicit reward） | “对数比” | `beta * log(pi(y\|x) / pi_ref(y\|x))`，即 DPO 隐含的奖励 |
| 恒等偏好优化（IPO） | “有界 DPO” | 用恒等映射替代对数 sigmoid；隐式奖励差距以 `1/(2 beta)` 为上限 |
| 卡尼曼–特沃斯基优化（KTO） | “非配对 DPO” | 在单个标签上使用带损失厌恶的前景理论效用 |
| 简单偏好优化（SimPO） | “无参考策略的 DPO” | 长度归一化对数似然加间隔，不使用参考策略 |
| 优势比偏好优化（ORPO） | “单阶段 DPO” | 负对数似然加优势比偏好项，从基础模型开始一次完成训练 |
| 行为保持优化（BPO） | “保持被选中回答的 DPO” | 在 DPO 上增加惩罚项，惩罚被选中回答绝对对数概率的下降 |
| 被选中回答退化（Degraded Chosen） | “被选中的也下降了” | 只要被拒绝回答下降得更快，DPO 就会降低被选中回答的对数概率 |
| 直接对齐算法（DAA） | “直接对齐算法” | 任何跳过显式奖励模型的偏好损失方法 |

## 延伸阅读(Profondir la lecture)

- [Rafailov 等：直接偏好优化（Direct Preference Optimization，NeurIPS 2023，arXiv:2305.18290）](https://arxiv.org/abs/2305.18290)
- [Azar 等：理解从人类偏好中学习的通用理论范式（A General Theoretical Paradigm to Understand Learning from Human Preferences，AISTATS 2024，arXiv:2310.12036）](https://arxiv.org/abs/2310.12036)Le projet de loi
- [Ethayarajh 等：KTO，将模型对齐视为前景理论优化（KTO: Model Alignment as Prospect Theoretic Optimization，arXiv:2402.01306）](https://arxiv.org/abs/2402.01306)
- [Meng、Xia、Chen：简单偏好优化（SimPO，NeurIPS 2024，arXiv:2405.14734）](https://arxiv.org/abs/2405.14734)
- [Hong、Lee、Thorne：优势比偏好优化（ORPO，EMNLP 2024，arXiv:2403.07691）](https://arxiv.org/abs/2403.07691)
- [BPO：行为保持优化（Behavior Preservation Optimization，ICLR 2026，OpenReview b97EwMUWu7）](https://openreview.net/forum?id=b97EwMUWu7)
- [Rafailov 等：直接对齐算法中奖励模型过度优化的缩放定律（Scaling Laws for RM Overoptimization in DAAs，NeurIPS 2024，arXiv:2406.02900）](https://arxiv.org/abs/2406.02900)
