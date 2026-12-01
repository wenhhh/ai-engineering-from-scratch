# La confidentialité différentielle pour les LLM)

> DP-SGD est toujours une méthode standard: injecter du bruit dans les renouvellements de la échelle, fournir une forme (epsilon, delta) garantie. Il est assez important dans le calcul, la mémoire et l'utilisation; les paramètres de différence de confidentialité de haute efficacité, à savoir LoRA + DP-SGD, sont la configuration courante de l'année 2025 (ACM 2025)  Deux types de preuves semblent contradictoires: la conclusion de membres basée sur des échantillons de Kim Kardashian: Inference de membres basée sur les Canaries, Duan, etc.

**Type:** Build
**Languages:** Python, TypeScript (stdlib, DP-SGD noise-injection and ε-δ accountant demonstration)
**Prerequisites:** 阶段 01 · 09（信息论（information theory））、阶段 10 · 01（大模型训练（large-model training））
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- 定义 (epsilon, delta) -差分隐私,并陈述 DP-SGD 的操作步骤──
- 解释 20242025 2025 2025 2025 2025 2025 2025 2025 2025 2025 2025 2025 2025 2025 2025 2025 2025 2025 2025 2025 2025 2025 2025 2025 2025 2025 2025 2025 2025 2025 2025 2025 2025 2025 2025 2025 2025 2025 2025 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20  20   20 20 20    20 20    20 20                                                                                           
- Expliquer pourquoi la prédiction de confidentialité peut être remplacé par la formation de la DP.
- Il s'agit d'un programme de recherche et de développement de l'information.

## 问题(Le problème)

Le programme LLM 会记忆数据──Carlini 等人 a indiqué en 2021 que le modèle de production de langage peut être utilisé selon les demandes de texte de formation par écrit──差分隐私(DP) est un moyen de défense formalisé: par le biais de l'entraînement, la production de l'insensibilité à un seul échantillon d'entraînement est prouvée──20242025 ans ont indiqué que le DP-SGD a une nécessité, mais que la valeur é ̇ utilisée dans le déploiement ne correspond pas au modèle de menace──

## 核心概念 (Le concept)

### (ε, δ) -差分隐私(Privacité différentielle)

Si pour l'événement arbitral il y a seulement une différence entre deux ensembles de données d'un échantillon, ainsi que l'événement arbitral$S$, à la suite de l' algorithme$M$均满足下式,则称其为 $(\varepsilon, \delta)$- Je suis désolé.

```math
P(M(D) \in S) \le e^{\varepsilon} \cdot P(M(D') \in S) + \delta.
```

Son signification est: la distribution de sortie est assez proche, la proximité est étroitement liée à l'épargne, donc en éliminant la probabilité comme exception de δ, on ne peut pas spéculer de manière fiable sur la contribution d'un seul individu.

### Département de la pêche

Abadi et autres ont proposé en 2016 des critères:
1. Je suis un petit groupe.
2. 计算逐样本梯度 (Gradients par exemple)
3. Pour chaque échantillon, la gradience est réduite à la valeur C.
4. Pour les niveaux de demande et de demande après coupure, ajouter des normes de différence.$\sigma \cdot C$Le bruit est élevé.
5. Utilisation de la fréquence bruyante et des paramètres de mise à jour.

Le coût de la vie privée est considéré comme un coût de la vie privée. Il existe des exemples de pratiques de formation en LLM qui utilisent généralement le coût de la vie privée.

### LOR + DP-SGD

Pour l'exécution complète du modèle de première ligne, le coût du DP-SGD est difficile à supporter. LoRA (Hu et d'autres en 2022) réduira la demande de stockage de la taille des petits adaptateurs, ce qui réduira la demande de stockage de chaque échantillon. LoRA + DP-SGD est la disposition habituelle de 2025:

### La tension entre 2024 et 2025

Les deux parties ont été arrêtées.

- **金丝雀 MIA（Canary MIA，Duan 等，2024）。**Pour les données de formation, les participants à la mesure ont pu les identifier ou non.
- **训练数据提取（Training-Data Extraction，Carlini，2021；Nasr 等，2025）。**Utiliser le modèle de pré提示, mesurer si elle peut récupérer par mot le texte de formation.

Explanation du 3 mars 2025 (arXiv:2503.06808) note que les deux mesures sont différentes. MIA                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   

Les modèles d'ombre sont également capables de réaliser des MIA basées sur des pertes, et pour la première fois, le LLM a réalisé un audit de DP inhabituel.

### DP 训练的替代方案 (alternatives à la formation en DP)

- **PMixED（arXiv:2403.15638）。**Il utilise des experts mixtes dans la distribution des données; chaque expert ne voit qu'un seul morceau de données de formation, et s'ajoute au bruit pour réaliser la DP.
- **DP 合成数据生成（DP Synthetic Data Generation，Google Research，2024）。**Il est utilisé pour la première fois par DP-SGD pour effectuer un LoRA, puis pour la dernière fois par un entraînement en données de synthèse.

Les deux ont évité l'utilisation de l'entraînement complet DP, mais ont adopté des modèles de menaces différents.

### 通过LLM 反逆转差分隐私(Réversion différentielle de la vie privée via LLM Feedback)

C'est une nouvelle attaque de 2025: le nombre de points de confiance des modèles de DP trainés sera utilisé comme interfaces de requête, pour identifier les individus.

Le mode de défense est: non exposé à la confiance, ou effectué une coupure ou une quantification avant l'exposition.

### Dans la phase 18, où ça va ?

Article 2021 Discussion sur les préjugés et l'équité, Article 22 Discussion sur la vie privée, Article 23 Discussion sur la gestion des sources de données au niveau de la surveillance, Article 27 Discussion sur la gestion des sources de données au niveau de la surveillance, Article 23 Discussion sur la protection des données à travers l'eau

```figure
an-dp-clip-noise
```

## 动手使用(Utilisez-le)

`code/main.py`Dans le jeu de jeu, vous pouvez analyser le nombre de bruits et le nombre de coups C, suivre (ε, δ) le budget et le taux de précision.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-dp-audit.md` Déclaration du DP du MDL, elle examine (ε, δ) les valeurs de données, l'utilisation de comptabilisateurs, l'évaluation du processus de MIA, ainsi que l'évaluation de la manière d'attaquer l'exposition à la confiance.

## 练习(Les exercices)

1. 运行  référencement`code/main.py`◊ L'analyse$\sigma \in \lbrace 0.5, 1.0, 2.0 \rbrace$, rapport (ε, δ) et le taux de dépôt de l'information, et souligne l'efficacité de l'analyse.

2. 实现金丝雀样本插入和对数损失测试――测量 $\sigma = 1.0$时,DP-SGD 前后的检出率──

3. Pourquoi, au milieu de l'année, le taux de réussite de l'éducation n'a pas chuté?

4. Utilisation de PMixED (arXiv:2403.15638) pour concevoir un déploiement entièrement en cours de fonctionnement.

5. 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概述 概 概 概 概 概 概 概 概

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| DP | “(ε, δ)-差分隐私” | 形式化隐私：相邻数据集发生变化时，输出分布仍接近 |
| DP-SGD | “注入噪声的 SGD” | 梯度裁剪加高斯噪声，是标准 DP 训练方法 |
| LoRA + DP-SGD | “高效隐私微调” | 对低秩适配器执行 DP-SGD，是 2025 年的标准配置 |
| 成员推断攻击（MIA） | “成员推断” | 判断某个样本是否出现在训练数据中的攻击 |
| 金丝雀样本（Canary） | “插入的水印样本” | 用于测量 DP 泄露的独特训练样本 |
| PMixED | “隐私推理混合方案” | 通过下一词元分布上的混合专家实现推理时 DP |
| DP 逆转（DP Reversal） | “置信度泄露攻击” | 将模型置信度作为查询接口进行重新识别的攻击 |

## 延伸阅读(Profondir la lecture)

- [Abadi 等 — DP-SGD（arXiv:1607.00133）](https://arxiv.org/abs/1607.00133) 标准 DP 训练算法
- [Carlini 等 —《提取训练数据》（arXiv:2012.07805）](https://arxiv.org/abs/2012.07805) 经典提取论文
- [Duan 等 — LLM 上的金丝雀 MIA（arXiv:2402.07841，2024）](https://arxiv.org/abs/2402.07841) succès limité de la MIA
- [Kowalczyk 等 — 审计 LLM 的 DP（arXiv:2503.06808，2025 年 3 月）](https://arxiv.org/abs/2503.06808) 解释证据矛盾
- [PMixED（arXiv:2403.15638）](https://arxiv.org/abs/2403.15638) 推理时隐私预测
