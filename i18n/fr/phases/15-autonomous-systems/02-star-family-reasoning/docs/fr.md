# STAR、V-STAR、Quiet-STAR:自学推理(Réasonnement autodidacte)

> Le dernier cycle de réforme de soi se situe sur la base de la raison (Rationale) interne: le modèle génère une chaîne de réflexion, conserve la chaîne de réponse correcte, et se déplace à nouveau sur ces chaînes. C'est STaR.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，自举循环模拟器）
**Prerequisites:** 阶段 13 · 01-03（推理与思维链，Reasoning and CoT），阶段 15 · 01（长时程智能体的背景，long-horizon framing）
**Time:** ~60 分钟

## 问题(Le problème)

Le modèle de réflexion est une méthode directe de collecte des traces de réflexion écrites par l'homme.

STaR(Self-School Suggestion, Self-Teached Reasoner, Zelikman etc., 2022) pose une question:

1. 采样一条推理轨迹及答案──
2. La réponse est correcte, alors conservez votre trajectoire.
3. Dans le cadre de la révision du code de conduite,
4. Je vous en prie.

Il est vrai que la performance de GSM8K et de CommonsenseQA a été améliorée. Mais le cycle existe en interne: tant que l'on obtient la réponse correcte, la théorie est conservée, peu importe si la théorie est elle-même raisonnable.

## 概念(Le concept)

### STaR: de有效结果自举(bootstrap sur ce qui a fonctionné)

À partir de modèles de base ayant une capacité de raisonnement plus faible, pour chaque question de formation, on prend des bases de raisonnement et des réponses.

Un changement est important: si le modèle ne répond jamais à un problème, le cycle ne peut pas apprendre de là.**事后合理化（Rationalization）**Pour les questions de défaillance, il faut insérer la réponse correcte comme indication, réinformer le modèle généré par la réponse.

Le résultat de l'étude de Zelikman et autres (2022): par le biais de plusieurs cycles de rationalisation du STaR, le modèle de base GPT-J a augmenté de 5,8% à 10,7% et a certainement augmenté d'environ 5 个百分点.

### V-STaR: avec un DPO 训练验证器 (trainer un vérificateur avec un DPO)

STaR 丢弃错误的推理依据──Hosseini 等(2024) note, ces sont aussi des données:

报告的增益:相比较前自我改进基线,GSM8K 和 MATH 提高 +4至 +17个百分点; la plupart des bénéfices proviennent des tests effectués par des sélectionneurs, plutôt que des générateurs de micro-régimes ultérieurs.

### Quiet-STaR:逐词元内部推理依据(par-token des rationales internes)

Zelikman et autres) 2024 question: si le modèle ne se trouve pas seulement entre les questions et les réponses, mais dans chaque position de l'apprentissage génère une courte base de raisonnement interne, comment ? Quiet-STaR entraînement modèle émet une idée cachée avant chaque prédiction de mots, puis par le biais de l'apprentissage du pouvoir obtenu, sera considéré la prédiction de la pensée et la base de prédiction mélange.

结果: No need for specific task micro-modulation,Mistral 7B's零 sample) Zero-shot) résultats dans GSM8K augmenté de 5,9%  augmenté à 10,9%, dans CommonsenseQA augmenté de 36,3%  augmenté à 47,2% 😇 .

### 三者为何有共同安全隐患 (pourquoi les trois ont un problème de sécurité commun)

Trois méthodes sont utilisées pour la réponse finale comme un signal de degré. En utilisant une erreur de raisonnement pour obtenir une réponse correcte, par exemple en utilisant des méthodes de détail, des spéculations ou des modèles non généralisés, les méthodes sont régulièrement renforcées.

Le testateur de V-STaR utilise le même ensemble de formation de marque, mais il utilise le même ensemble de formation de marque, qui peut être utilisé pour élaborer des erreurs de raisonnement plutôt que d'incertitude.

### Pour comparer

| 方法 | 训练信号 | 推理成本 | 数据浪费 | 已知失效模式 |
|---|---|---|---|---|
| STaR | 正确则保留（推理依据、答案） | 1x | 丢弃所有错误推理依据 | 捷径推理依据 |
| STaR + 合理化 | 上述机制 + 提示正确答案后重试 | 1x | 较少 | 合理化依据可能不可信 |
| V-STaR | STaR + 用两类数据训练的 DPO 验证器 | Nx（best-of-N） | 很少 | 验证器可能强化自信的错误 |
| Quiet-STaR | 逐词元推理依据 + 混合权重 | 1.5-3x | 很少 | 仍是以答案为条件的梯度 |

### Dans la position de 2026 (où cela se trouve dans la pile 2026)

Le STaR  n'est pas nouveau, mais son modèle apparaît de nouveau en 2025 à 2026  dans les problèmes mathématiques à vérifier  RL, comme DeepSeek-R1、Kimi-k1.5、o1), est le modèle de récompense de processus STaR  Lightman et autres en 2023; OpenAI  Let us  experiment ) est le processus de surveillance de l'alternative.

Pour comprendre le STaR, ces méthodes peuvent être utilisées.

```figure
reflection-loop
```

## 实际应用(Utilisez-le)

`code/main.py`Dans le jeu de calcul, vous pouvez observer:

- 准确率 comment avec le changement de la rotation
- 捷径如何混入:模拟器包含偷推理依类,40% des temps peuvent répondre à, mais la généralisation est très différente.
- 验证器 (V-STaR 风格) comment aider à la formation, mais ne peut pas complètement éliminer les méthodes introduites dans l'entraînement.

## 交付成果(Envoyez-le)

`outputs/skill-star-loop-reviewer.md` vous aider à vérifier la proposition de formation avant l'entrée en formation 

## 练习(Les exercices)

1. 运行模拟器,将捷径频率先设为零,再设为0.4―― les deux opérations ont atteint > 90% de la distribution de formation, mais le taux de précision final est différent.

2. 给模拟器增加留下的OOD 测试――, en évaluant les modèles postérieurs à la même manière, en tirant des questions de différences de distribution, en évaluant les différences de distribution et de OOD 集合――

3. 阅读 Quiet-STaR 论文(arXiv:2403.09629) 第 3 节──分别用三句话解释思考结束词元与混合权重头──

4. Pour chaque étape de la procédure de surveillance de la réception et de la récompense indépendantes, le programme de surveillance du processus de réception et de réception des filtres est un indicateur de la différence de coût et de la différence de qualité possible.

5. Œuvre d'évaluation de la déploiement de modèles de déploiement ⋅ pas nécessairement parfait, mais doit être capable de briser le plus simple des déploiements de cycle ⋅

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| STaR | “自学推理器（Self-Taught Reasoner）” | 在模型生成且得到正确答案的推理依据上微调，反复进行 |
| 事后合理化（Rationalization） | “提示后重试” | 对基础模型失败的问题注入正确答案，重新提示生成推理依据 |
| V-STaR | “验证器 STaR” | 在正确和错误推理依据上用 DPO 训练验证器，用于推理时选择 |
| Quiet-STaR | “逐词元推理依据” | 在每个词元位置生成隐藏想法，与基线预测混合 |
| 答案条件梯度（Answer-conditioned gradient） | “基于结果的信号” | 训练循环奖励最终答案，而非推理步骤 |
| 过程奖励模型（Process reward model） | “步骤级验证器” | 按每步正确性而非最终结果训练的奖励模型，与 STaR 相对 |
| 捷径推理依据（Shortcut rationale） | “答案对，推理错” | 通过不可泛化的模式得到标签的推理依据；STaR 会保留它们 |

## 延伸阅读(Profondir la lecture)

- [Zelikman 等（2022）：STaR，用推理自举推理](https://arxiv.org/abs/2203.14465): original论文──
- [Hosseini 等（2024）：V-STaR，为自学推理器训练验证器](https://arxiv.org/abs/2402.06457): augmenter le DPO 验证器 pour effectuer la sélection
- [Zelikman 等（2024）：Quiet-STaR，语言模型能教自己先想后说](https://arxiv.org/abs/2403.09629):逐词元内部推理依据──
- [Lightman 等（2023）：让我们逐步验证](https://arxiv.org/abs/2305.20050)Le processus de récompense est un autre signe de degré.
- [DeepSeek-R1 论文（arXiv:2501.12948）](https://arxiv.org/abs/2501.12948): faire des séances de renforcement sur des tâches de vérification, étendre le STaR à l'entraînement de modèle de première ligne
