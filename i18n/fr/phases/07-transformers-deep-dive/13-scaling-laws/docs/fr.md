# 扩展定律(Légles de l'échelle)

> Le modèle est plus grand, le défaut est plus bas. Le thème du thème du projet de loi de Kaplan 2020 est: Modèle plus grand, le défaut plus faible.

**Type:** Learn
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 7 · 07（GPT）
**Time:** ~45 分钟

## 问题(Le problème)

 posséder des C FLOP  entraîner le budget  et souhaiter obtenir le meilleur modèle, il y a deux paramètres de régulation:

1. **多少参数（N）？**Le modèle est plus grand, la capacité est plus élevée.
2. **多少训练词元（D）？**Les données sont plus nombreuses, la capacité d'utilisation est plus grande.

Les FLOP sont de près en`6 × N × D`On peut augmenter la N, on peut diminuer la D, on peut augmenter la D, on peut diminuer la N.

Avant 2022, la réponse est 大力增加 N── GPT-3(2020) Il y a 175B 参数, dans environ 300B 词元上训练, chaque参数 est d'environ 1,7 词元── Kaplan 扩展定律支持这一做法──

Hoffmann 等(2022) entraînement Chinchilla 小型模型家族当发现不同结论:最优比例更接近**每参数 20 个词元** La quantité d'entraînement de GPT-3 est inférieure à 10 fois.

En 2026, il appartient au monde de la loi Chinchilla, mais il y a un tournant important. Llama 3 8B a entraîné 15 milliards de mots, par paramètre 1,875 mots, atteignant 94 fois la proportion optimale de Chinchilla. Pour les modèles à grande échelle, le raisonnement coûte plus cher que le coût de l'entraînement, donc au-delà de l'excès de formation de Chinchilla, en échange de plus de déploiements, c'est la pratique standard de 2026.

## 概念(Le concept)

![Chinchilla 曲线：不同 N/D 比例下损失与计算量的关系](../assets/scaling-laws.svg)

### La loi Hoffmann)

Le projet de loi de Chinchilla a été publié en juin.

```math
L(N, D) = \frac{A}{N^\alpha} + \frac{B}{D^\beta} + E
```

- $N$= 参数量(不含嵌入)
- $D$= 训练词元数──
- $\alpha \approx 0.34$- Je suis là.$\beta \approx 0.28$Je suis en train de faire une petite fête.
- $E \approx 1.69$, une limite inépuisable.
- $A \approx 406$- Je suis là.$B \approx 411$Il y a une autre.

扩展时,两项相互权衡──固定计算量($C = 6ND$), à$N$求导并求解── adoption de ce qui précède $\alpha$Avec $\beta$时, l'indice de la demande est de$N$- 0,45$D$Le taux de change est de 0,55%, ce qui signifie que le taux de change le plus élevé est le taux de change le plus lent du budget.`code/main.py`通过网格搜索求解──论文中直接测量最优点位置前两种拟合方法将两种指数都定在0.5,由此得到固定比例的经验法则──将$D = 20N$- Je suis là .$C = 6ND$, expérience en pratique

```math
\begin{aligned}
N_{\text{opt}} &\approx 0.22 \times (C/6)^{0.5} \\
D_{\text{opt}} &\approx 4.5 \times (C/6)^{0.5} \\
D_{\text{opt}} / N_{\text{opt}} &\approx 20
\end{aligned}
```

計算最优: chaque paramètre est de 20 mots.

### Pourquoi faire trop d'entraînement ?

La perte de formation de FLOP est minimale, mais le coût de formation ne coûte qu'une seule fois, le coût de la formation continue de coûter.

Pour les services mensuels de 1 milliard de mots, la méthode de Llama est de former un modèle plus petit, de former plus longtemps, et de combiner 15T à la profondeur de l'expression.

- - Je peux mettre en GPU.
- 延迟仅为Chinchilla 最优 70B 模型的一小部分──
- La qualité de la plupart des tâches est suffisamment proche.

DeepMind 2024  Overtraining is the newest best(La surentraînement est le nouveau optimal) a été formalisé.

### 涌现与平滑性 (émergence contre douceur)

Une théorie est que l'algorithme, la méthode de calcul, la capacité de suivre les pensées et autres événements apparaissent soudainement à une certaine échelle.

Schaeffer et autres considèrent que c'est une hypothèse de mesure: l'utilisation de l'indicateur de survenue n'est pas assurée, comme une précision de correspondance, atteindre le taux de précision de la valeur, masquer l'amélioration de la plage de la valeur logique de base.

Le consensus de 2026 est que, sur la base de prévisions fiables de pertes continues, le bas de la prévisions devrait être basé sur des estimations de l'indicateur de perte continue.

### 2026 (la photo de 2026)

扩展定律 encore en vigueur, mais:

| 因素 | 如何变化 |
|--------|-------------|
| 数据质量 | 筛选“好”词元（Phi 式）带来 >2× 有效计算量的曲线位移 |
| MoE | 总参数与激活 FLOPs 解耦，按激活 FLOPs 研究扩展定律 |
| 后训练 | 某些能力（指令遵循、代码）受 SFT+RLHF 影响大于预训练 |
| 多模态 | 图像与文本词元共同扩展，各模态有独立曲线 |
| 合成数据 | 模型生成训练数据，有效计算量可产生复合收益 |

Muon 优化器(Kimi Moonlight,2024) dans les mêmes données sous la même image comparé à AdamW 展示约2× 有效计算量收益──部分 2026年训练默认使用 Muon──它改变扩展定律的绝对常数,而不是形状──

```figure
scaling-laws
```

## 动手实现(Cachez-le)

参见 `code/main.py` Nous avons réalisé l'équation de la perte de Chinchilla, et nous avons cherché à résoudre le calcul optimal pour plusieurs budgets de calcul.$(N, D)$Il y a une autre.

### 第 1 步: Chinchilla 损失(Étapes 1: Perte de la chinchilla)

```python
def chinchilla_loss(N, D, A=406.4, B=410.7, alpha=0.34, beta=0.28, E=1.69):
    return A / N ** alpha + B / D ** beta + E
```

Dans le fixe $C = 6ND$- Je suis en train de dessiner.$L$À propos de$(N, D)$La ligne de référence est la ligne de référence.

### 第 2 步:计算最优前沿 (étape 2: frontière optimale de calcul)

Pour le`1e17`À la`1e25`Les PLOP  budgétaire, recherche de satisfaction $6ND = C$ et réduire les pertes $(N, D)$, % de vérification $D/N \approx 20$Il y a une autre.

### 第3 步: coût de formation excessive

計算訓練小 10 倍模型時付出额外損失,即 N 为最佳值的 1/10  D 为最佳值的 10 倍──同时报告换来的推理 FLOPs 节省量,它与 N 成比例──

### 第 4 步:与真实模型比较(Étapes 4: comparer avec des modèles réels)

代入 GPT-3、Chinchilla、Llama 3 8B、DeepSeek-V3(activ参数) de déjà connu `(N, D)`Pour, comparer les pertes prévisionnelles et les pertes de rapport.

## 实际应用(Utilisez-le)

Tu n'as pas beaucoup de chance de t'entraîner toi-même, mais la loi de l'expansion peut te dire:

1. **微调数据是否足够。**Si les données des tâches sont inférieures à 20 mots par paramètre du modèle de base, les pertes prévisibles se situeront à un certain niveau.
2. **是否选更大基础模型。**Si le budget est entièrement utilisé pour la prise de décision, la priorité est de plus en plus petite, de plus en plus longue formation.
3. **收益何时递减。**Après 1000 fois plus de Chinchilla, les pertes de nombre deviennent bruyantes.

**2026 年研究方向：**

- **数据受限区间（Data-constrained regime）。**Le réseau de haute qualité de la langue anglaise est en train de se rapprocher de cette limite.
- **计算倍增技巧（Compute-multiplier tricks）。**Les données de plus en plus bonnes changent les nombres ordinaires absolus, plutôt que les nombres de plus en plus courts.
- **强化学习扩展定律（Scaling laws for RL）。**尚未解决── les premières preuves indiquent que le modèle de formation en forte chimique est présent, mais l'indice est très différent de celui de formation préalable──

## 交付成果(Envoyez-le)

参见 `outputs/skill-training-budget-estimator.md` Cette compétence est basée sur le budget de calcul, la mise en œuvre des exigences et la perte de but, pour la sélection de nouvelles formations `(N, D, hours, GPU)`Il y a une autre.

## 练习(Les exercices)

1. **简单。**运行  référencement`code/main.py`, imprimer le budget `1e20`- Je suis là.`1e22`- Je suis là.`1e24`La dernière .$(N, D)$, comparer avec le modèle réel
2. **中等。**实现 Hoffmann's loss  calcul de la courbe de la quantité                                                                                                                                                                                                                                                      `log10(C)`关系──找出何时该定律预测再降低 0.1 交叉需要 $>10^{28}$Les éclaboussures
3. **困难。**Dans le même ensemble de données, entraînez 5 modèles micro-modèles (paramètres de 100K à 10M), adaptez-vous à votre propre loi d'expansion, estimation $\alpha$et $E$Dans quelle mesure votre indice correspond-il à la valeur publique ?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 参数（Parameters，N） | “模型大小” | 非嵌入权重数量，决定容量。 |
| 词元（Tokens，D） | “训练数据” | 见过的训练词元数量，决定参数利用程度。 |
| 计算量（Compute，C） | “花掉的 FLOPs” | 标准 Transformer 近似为 `6 × N × D`。 |
| Chinchilla 最优（Chinchilla-optimal） | “D/N ≈ 20” | 使每预训练 FLOP 损失最低的比例。 |
| 过度训练（Over-training） | “超过 Chinchilla” | 花额外训练 FLOPs 节省推理 FLOPs；D/N >> 20。 |
| 不可约损失（Irreducible loss） | “下限” | 扩展定律的 $E$ 项，即数据本身的熵。 |
| 涌现能力（Emergent capability） | “规模增大时突然跳跃” | 常是评分器假象；连续损失是平滑的。 |
| 有效计算量（Effective compute） | “训练效率倍增器” | 更好的数据、优化器或架构，使一次 FLOP 发挥更大作用。 |

## 延伸阅读(Profondir la lecture)

- [Kaplan 等（2020）：神经语言模型扩展定律（Scaling Laws for Neural Language Models）](https://arxiv.org/abs/2001.08361)Le modèle de formation est insuffisant.
- [Hoffmann 等（2022）：训练计算最优的大语言模型（Training Compute-Optimal Large Language Models）](https://arxiv.org/abs/2203.15556)Une petite fille.
- [Schaeffer 等（2023）：大语言模型的涌现能力是海市蜃楼吗？（Are Emergent Abilities of Large Language Models a Mirage?）](https://arxiv.org/abs/2304.15004):将涌现视为测量假象──
- [Sardana、Frankle（2024）：超越 Chinchilla 最优：在语言模型扩展定律中计入推理（Beyond Chinchilla-Optimal: Accounting for Inference in Language Model Scaling Laws）](https://arxiv.org/abs/2401.00448)Le surentraînement de Lama pour s'adapter à sa charge.
- [Jordan 等（2024）：Muon：神经网络隐藏层优化器（Muon: An optimizer for hidden layers in neural networks）](https://kellerjordan.github.io/posts/muon/)2x 计算倍增器
