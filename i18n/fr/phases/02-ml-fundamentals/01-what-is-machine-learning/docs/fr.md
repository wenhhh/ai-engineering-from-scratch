# 什么是机器学习(Qu'est-ce que le Machine Learning)

> L'apprentissage automatique permet à l'ordinateur de trouver des modèles dans les données, plutôt que de les utiliser pour les règles de rédaction manuelles.

**Type:** Learn
**Languages:** Python
**Prerequisites:** 阶段 1：数学基础（Math Foundations）
**Time:** ~45 分钟

## Objectifs d'apprentissage)

- 解释监督学习、无监督学习与强化学习的区别,并判断给定问题适合哪种学习方式的学习
- De la réalisation à partir de zéro la dernière qualité de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe de classe
- 区分分类与归归任务, choisir la fonction de perte appropriée pour chaque tâche
- judge si un problème d'entreprise est adapté à l'apprentissage automatique ou mieux résolu par des règles de détermination

## 问题(Le problème)

Vous voulez construire un filtre à ordures. La pratique traditionnelle est de s'asseoir et de rédiger des centaines de règles: Si un message contient gratuitement de l'argent, marquez-le comme un spam; si le nombre de signes dépasse 3, marquez-le comme un spam. Vous avez passé plusieurs semaines à rédiger des règles, mais l'expéditeur de spam a changé de formule. Les règles sont en vigueur, vous devez simplement réécrire plus de règles, donc en cycle, sans fin.

L'apprentissage automatique met en place ce processus. Vous ne rédigez plus de règles, mais donnez à un ordinateur des milliers de messages avec des étiquettes (en plus de spam ou non spam), laissez-le trouver lui-même des règles.

De la règle de rédaction à la règle de l'apprentissage dans les données, c'est le cœur de l'apprentissage automatique.

## 概念(Le concept)

### Du données et non des règles dans l'apprentissage (apprendre des données, pas des règles)

La programmation traditionnelle et l'apprentissage automatique résolvent les problèmes dans le sens inverse.

```mermaid
flowchart LR
    subgraph Traditional["传统编程（Traditional Programming）"]
        direction LR
        R[规则] --> P1[程序]
        D1[数据] --> P1
        P1 --> O1[输出]
    end

    subgraph ML["机器学习（Machine Learning）"]
        direction LR
        D2[数据] --> P2[学习算法]
        O2[预期输出] --> P2
        P2 --> M[模型 / 规则]
    end
```

Traditionnel de programmation: vous écrivez des règles, des procédures, des règles sont appliquées aux données, produisent des sorties.

机器学习: vous fournissez des données et des résultats prévus, des algorithmes de découverte de règles.

Le modèle entraîné est lui-même une règle, mais il est codifié comme numérique (voir l'échantillon vu dans le modèle, puis il fait des prédictions sur les données jamais vues, c'est-à-dire généralisation).

### 机器学习的三种类型(Les trois types d'apprentissage automatique)

```mermaid
flowchart TD
    ML[机器学习] --> SL[监督学习]
    ML --> UL[无监督学习]
    ML --> RL[强化学习]

    SL --> C[分类]
    SL --> R[回归]

    UL --> CL[聚类]
    UL --> DR[降维]

    RL --> PO[策略优化]
    RL --> VL[价值学习]
```

**监督学习（Supervised Learning）**Vous avez des données de type entrée et sortie, le modèle apprend à partir de la mise en page de l'entrée à la sortie.
-  Il y a ici 10 000 张 marqués pour les photos de chats ou de chiens, apprendre à les distinguer.
-  ici il y a des caractéristiques et des prix des maisons, 

**无监督学习（Unsupervised Learning）**Vous n'avez que des entrées, pas de labels, le modèle trouve sa structure.
-  Ici, il y a 10 000 places de clients enregistrés dans les achats, trouvez les éléments naturels.
-  Il y a ici 1000 points de données de dimension, qui seront réduits à 2 dimensions en même temps que la structure conservée.

**强化学习（Reinforcement Learning，RL）**Il apprend une stratégie, une politique, pour maximiser le total des récompenses.
- J'ai gagné +1, perdu -1, je me suis inventé une stratégie.
- - Contrôlez ce bras mécanique, saisissez l'objet +1, par dépense de 1 seconde -0.01―

Dans le travail réel, la plupart des systèmes que vous construisez utilisent le contrôle de l'apprentissage.

### 3 types de "extérieur"

Les trois types de limites ci-dessus sont bien connus, mais l'apprentissage automatique en réalité est souvent lié à plusieurs types de pensées.

**半监督学习（Semi-supervised Learning）**Utilisez une petite quantité de données labellisées et une grande quantité de données non labellisées. Par exemple, vous pouvez avoir 100 images médicales labellisées ainsi que 100 000 images non labellisées.

- **标签传播（Label Propagation）：**Construire un lien similaire à un point de données ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙                                                                                                                                                                                                                                                                                                                                   
- **伪标签（Pseudo-labeling）：**Précédent avec un modèle de formation de données étiquetées, réutiliser la prédiction de données étiquetées sans étiquetage, enfin re-entraîner avec toutes les données.
- **一致性正则化（Consistency Regularization）：**Le modèle doit donner la même prédiction à la même entrée et à sa version légèrement perturbée.

**自监督学习（Self-supervised Learning）**De la structure de données elle-même, il n'est pas nécessaire de créer de labels artificiels.

- **掩码语言建模（Masked Language Modeling，BERT）：**藏句中 15% 的词,训练模型预测缺失词──标签来自原始文本──
- **对比学习（Contrastive Learning，SimCLR）：**Pour une image, deux versions améliorées sont générées, le modèle d'entraînement les reconnaît à partir de la même image, tout en les distinguant des autres versions améliorées de l'image.
- **下一词元预测（Next-token Prediction，GPT）：**Selon le préface de tous les mots prédiction le dernier mot.

Ce n'est pas indépendant des trois grands types de nouvelles catégories, mais combiné avec des stratégies de la surveillance et de l'idée du non-surveillance. Du point de vue technique, l'apprentissage de la surveillance appartient à la surveillance.

### 分类与归归 (Classification contre régression)

C'est le principal objectif de la surveillance des cours.

| 维度 | 分类（Classification） | 回归（Regression） |
|--------|---------------|------------|
| 输出 | 离散类别 | 连续数值 |
| 示例 | “这封邮件是垃圾邮件吗？” | “这套房子的价格会是多少？” |
| 输出空间 | {猫, 狗, 鸟} | 任意实数 |
| 损失函数 | 交叉熵（Cross-entropy）、准确率（Accuracy） | 均方误差（Mean Squared Error，MSE）、平均绝对误差（Mean Absolute Error，MAE） |
| 决策 | 类别之间的边界 | 拟合数据的曲线 |

Réponses de classe à classe, références de classe à classe.

Certains problèmes peuvent être résolus à partir d'un angle.

### 机器学习工作流(Le flux de travail du ML)

Quels que soient les algorithmes utilisés, chaque projet d'apprentissage automatique suit le même flux de production.

```mermaid
flowchart LR
    A[收集数据] --> B[清洗与探索]
    B --> C[特征工程]
    C --> D[划分数据]
    D --> E[训练模型]
    E --> F[评估]
    F -->|尚未达标| C
    F -->|达到要求| G[部署]
    G --> H[监控]
    H -->|性能下降| A
```

**收集数据（Collect Data）**Les données sont généralement meilleures, mais la qualité est plus importante que la quantité.

**清洗与探索（Clean & Explore）**Cette étape représente généralement 60 à 80% du temps total du projet.

**特征工程（Feature Engineering）**: convertir les données originales en caractéristiques pouvant être utilisées par le modèle, par exemple, convertir les dates en semaines, regrouper les rangées numériques, modifier les classes de code, et les bonnes caractéristiques sont plus importantes que les algorithmes de fenêtre.

**划分数据（Split Data）**Les données seront divisées en un ensemble de formation, un ensemble de tests et un ensemble de tests.

**训练模型（Train Model）**: va entraîner les données à l'entrée de l'algorithme, l'algorithme à la régulation interne des paramètres, réduire les pertes de fonction (la perte de fonction)

**评估（Evaluate）**Si les performances ne sont pas à la hauteur des exigences, retournez à la première page, essayez différents traits, algorithmes ou superparamètres.

**部署（Deploy）**Le modèle sera mis en production et il pourra faire des prévisions sur les nouvelles données.

**监控（Monitor）**Les performances du modèle vont également s'affaiblir.

### 训练集、验证集与测试集划分(Training, Validation et Test Splits)

C'est le concept le plus facile à comprendre pour les débutants. Il faut utiliser un modèle pour l'évaluer avec des données jamais vues lors de l'entraînement, sinon on mesure la capacité de mémoire, et non l'apprentissage.

```mermaid
flowchart LR
    subgraph Dataset["完整数据集（100%）"]
        direction LR
        TR["训练集（70%）"]
        VA["验证集（15%）"]
        TE["测试集（15%）"]
    end

    TR -->|训练模型| M[模型]
    M -->|调整超参数| VA
    VA -->|最终评估| TE
```

| 数据划分 | 用途 | 使用时机 | 常见比例 |
|-------|---------|-----------|-------------|
| 训练集（Training） | 模型从这些数据中学习 | 训练期间 | 60–80% |
| 验证集（Validation） | 调整超参数、比较模型 | 每次训练结束后 | 10–20% |
| 测试集（Test） | 最终的无偏性能估计 | 全部工作结束时，仅一次 | 10–20% |

Si vous continuez à vous entraîner sur le modèle de régularisation des performances des tests, en fait, les chiffres rapportés ont perdu leur signification.

Pour les petits ensembles de données, vous pouvez utiliser l'expérience de croisement de K-fold:$k$- Je suis en train de le faire.$k-1$Il reste un test, un changement de rôle, un rapport de résultats.

### 过拟合与欠拟合(surfaçonnage contre sous-adaptation)

```mermaid
flowchart LR
    subgraph UF["欠拟合（Underfitting）"]
        U1["模型过于简单"]
        U2["高偏差"]
        U3["遗漏模式"]
    end

    subgraph GF["良好拟合（Good Fit）"]
        G1["复杂度合适"]
        G2["达到平衡"]
        G3["泛化良好"]
    end

    subgraph OF["过拟合（Overfitting）"]
        O1["模型过于复杂"]
        O2["高方差"]
        O3["记住噪声"]
    end

    UF -->|提高复杂度| GF
    GF -->|复杂度过高| OF
```

**欠拟合（Underfitting）**Le modèle est trop simple, impossible à saisir dans les données, par exemple avec des relations de ligne droite.

**过拟合（Overfitting）**Le modèle est trop complexe, il est facile de se rappeler les données de formation, y compris le bruit.

**良好拟合（Good Fit）**Le modèle capture le mode réel sans se souvenir du bruit.

过拟合的迹象:
- Le taux de formation est bien supérieur à celui de vérification
- Le modèle s'est bien comporté sur les données de formation, il a été différent sur les nouvelles données.
- 增加训练数据能提升性能 (la formation est plus basée sur la mémoire que sur le savoir)

解决过拟合的方法:
- obtenir plus de données de formation
- 降低模型复杂度 (réduction des paramètres, simplification de l'architecture)
- Régularisation: pour le pouvoir trop lourd de punition
- 随机失活(Dropout): entraînement 随机将神经元输出置零
- Réarrêt précoce: vérification d'erreur commence à augmenter

解决不拟合的方法:
- Utiliser un modèle plus complexe
- 增加特征
- 减弱正则化
- 延长训练时间

### 偏差与方差的权衡 (Le déficit de la variance par les biais des différences)

C'est l'explication du cadre mathématique entre adapté et non adapté.

**偏差（Bias）**: erreur de supposition du modèle causée par l'erreur. Lorsque la relation réelle est non-lineaire, le modèle linéaire a un décalage élevé.

**方差（Variance）**Les différences entre les modèles de formation et les données de formation sont les conséquences de la sensibilité des micro-ondes.

| 模型复杂度 | 偏差 | 方差 | 结果 |
|-----------------|------|----------|--------|
| 过低（用线性模型拟合曲线数据） | 高 | 低 | 欠拟合 |
| 恰当 | 中 | 中 | 泛化良好 |
| 过高（用 20 次多项式拟合 10 个点） | 低 | 高 | 过拟合 |

总误差分解为:$\text{Total error} = \text{Bias}^2 + \text{Variance} + \text{Irreducible noise}$

Le bruit irréductible provient du fait que les données sont indépendantes.$\text{bias}^2 + \text{variance}$La plus petite position.

### 没有免费午餐定理(Pas de théorème du déjeuner gratuit)

Il n'existe pas d'algorithme unique optimal pour tous les problèmes.

实际选择取决于:
- Vous avez beaucoup de données
- Il y a beaucoup de caractéristiques
- La relation est liée ou non liée
- Il faut une explication
- Tu peux supporter combien calculer

### 何时不应使用机器学习 (Quand ne pas utiliser l'apprentissage automatique)

L'apprentissage automatique est très puissant, mais ce n'est pas toujours un outil adapté.

**以下情况不要使用机器学习：**

- **规则简单而明确。**Par exemple, le calcul de la quantité de taxes, le calcul de la répartition, le calcul des unités, etc.
- **没有数据或数据极少。**L'apprentissage automatique doit apprendre à partir d'un échantillon. Il n'y a que 10 points de données, on ne peut pas former un modèle significatif.
- **出错代价灾难性，而且必须保证正确。**Par exemple, le calcul de la dose de médicament, le contrôle du réacteur nucléaire, la vérification des codes d'apprentissage, le modèle d'apprentissage automatique est probabiliste et parfois erreur.
- **查找表或启发式规则就能解决。**Si la simple valeur ou la structure est couverte à 99%, l'ajout d'apprentissage automatique ne fera qu'augmenter les coûts de maintenance, et ne fera pas d'améliorations significatives.
- **必须解释决策，但模型无法解释。**Dans les domaines de la réglementation, il est parfois nécessaire d'expliquer pleinement chaque décision. Certains modèles peuvent être expliqués, par exemple, le regression linéaire, le petit arbre de décision; la plupart des modèles ne possèdent pas cette explication.
- **问题变化速度超过重新训练速度。**Si les règles changent chaque jour, et que la rééducation nécessite une semaine, le modèle est toujours en retard.

Utiliser le schéma de processus de décision ci-dessous:

```mermaid
flowchart TD
    A["有数据吗？"] -->|没有| B["先收集数据或使用规则"]
    A -->|有| C["能明确写出规则吗？"]
    C -->|"能，而且规则简单"| D["使用规则，不用机器学习"]
    C -->|"不能，或规则太复杂"| E["能接受出错的代价吗？"]
    E -->|"不能，必须保证正确"| F["使用确定性方法"]
    E -->|能| G["需要可解释性吗？"]
    G -->|"有严格要求"| H["只使用可解释模型"]
    G -->|"不需要，或只需部分解释"| I["使用机器学习"]
    I --> J["有足够的带标签数据吗？"]
    J -->|有| K["监督学习"]
    J -->|"只有部分标签"| L["半监督学习"]
    J -->|"没有标签"| M["无监督或自监督学习"]
```

```figure
f3-learning-boundary
```

## 动手实现(Cachez-le)

`code/ml_intro.py`Depuis la réalisation de la dernière qualité de classement, il s'agit de l'algorithme d'apprentissage automatique le plus simple. Il exprime l'idée centrale: apprendre à partir de données, faire de nouvelles prédictions à partir de données.

### 第 1 步: de la réalité à la réalité à partir de zéro

Les données de chaque classe sont données par rapport à la valeur moyenne de chaque classe.

```python
class NearestCentroid:
    def fit(self, X, y):
        self.classes = np.unique(y)
        self.centroids = np.array([
            X[y == c].mean(axis=0) for c in self.classes
        ])

    def predict(self, X):
        distances = np.array([
            np.sqrt(((X - c) ** 2).sum(axis=1))
            for c in self.centroids
        ])
        return self.classes[distances.argmin(axis=0)]
```

C'est le tout de l'algorithme.

### 第 2 步: dans le synthèse données sur entraînement(Étapes 2: entraînement sur les données synthétiques)

Nous avons créé un ensemble de données de catégories en deux dimensions, contenant deux catégories légèrement superposées.

```python
rng = np.random.RandomState(42)
X_class0 = rng.randn(100, 2) + np.array([1.0, 1.0])
X_class1 = rng.randn(100, 2) + np.array([-1.0, -1.0])
X = np.vstack([X_class0, X_class1])
y = np.array([0] * 100 + [1] * 100)
```

### 第 3 步:与基线比较(Étapes 3: Comparer avec une ligne de base)

Chaque modèle d'apprentissage automatique doit être comparé à un simple modèle de base.

```python
baseline_preds = rng.choice([0, 1], size=len(y_test))
baseline_acc = np.mean(baseline_preds == y_test)
```

Dans ce ensemble de données net, le taux d'exactitude des classifiants de qualité devrait atteindre environ 90% ou plus, tandis que le taux de base devrait être d'environ 50%.

### Pourquoi c' est important ?

Le référencement est très simple, sans superparamètres, sans génération, ni degré de déclin, mais il reflète le mode de base de l'apprentissage automatique:

1. Du train de données**学习**Une sorte de qualité
2. Cette expression est utilisée pour faire des nouvelles données**预测**(à une distance de plus)
3. Comparer avec la ligne de base**评估**(souvent deviner)

De la logique à la transformation, chaque algorithme d'apprentissage automatique suit ces trois étapes.

### 第 4 步:质心分类器做不到什么(Étapes 4: Ce que le Classificateur Centroid ne peut pas faire)

Récemment, le système de classification a créé une classe de données unique, et a défini des limites de décision.

- Un type peut contenir plusieurs types de caractères (par exemple, le numérique peut avoir plusieurs types d'écriture différentes)
-  décision frontière non-lineaire (par exemple, une catégorie entoure une autre catégorie)
- Différence de taille des caractéristiques très grande (à distance de la plus grande caractéristique de la mesure)

Ces limites sont justes pour vous apprendre d'autres algorithmes. K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K. Proximité de K.

## 实际应用(Utilisez-le)

Les produits sont fournis.`NearestCentroid`Et générateur de données synthétiques:

```python
from sklearn.neighbors import NearestCentroid
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split

X, y = make_classification(
    n_samples=500, n_features=2, n_redundant=0,
    n_clusters_per_class=1, random_state=42
)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3)

clf = NearestCentroid()
clf.fit(X_train, y_train)
print(f"Accuracy: {clf.score(X_test, y_test):.3f}")
```

## 交付成果(Envoyez-le)

本课产 出 `outputs/prompt-ml-problem-framer.md`, c'est un problème d'entreprise qui va se transformer en un problème de tâche d'apprentissage automatique spécifique. Il fournit une description de problème, par exemple, nous voulons réduire le flux de clients ou prévoir la demande du trimestre suivant. Il identifie le type d'apprentissage, définit les objectifs de prévision, établit les caractéristiques candidates, sélectionne les indicateurs de succès, établit une base de données, et souligne les risques de fuite de données ou d'inéquilibres de catégories.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 模型（Model） | “那个 AI” | 一个带可学习参数的数学函数，将输入映射为输出 |
| 训练（Training） | “教 AI” | 运行优化算法调整模型参数，使预测匹配已知输出 |
| 特征（Feature） | “一个输入列” | 数据中可度量的属性，模型利用它进行预测 |
| 标签（Label） | “答案” | 训练样本的已知输出，用于计算误差信号 |
| 超参数（Hyperparameter） | “你要调整的设置” | 训练前设置、用于控制学习过程的参数，例如学习率、层数 |
| 损失函数（Loss Function） | “模型错得有多离谱” | 衡量预测输出与实际输出差距的函数，训练的目标是将其最小化 |
| 过拟合（Overfitting） | “它把考题背下来了” | 模型学到了训练数据特有的噪声，而不是一般模式，因此在新数据上失效 |
| 欠拟合（Underfitting） | “它什么也没学会” | 模型太简单，无法捕捉数据中的真实模式 |
| 泛化（Generalization） | “它在新数据上也能用” | 模型对未参与训练的数据作出准确预测的能力 |
| 交叉验证（Cross-validation） | “换几块数据测试” | 反复将数据划分为训练折与测试折并对结果取平均，获得更稳健的性能估计 |
| 正则化（Regularization） | “让权重小一些” | 在损失函数中添加惩罚项，抑制过于复杂的模型 |
| 数据漂移（Data Drift） | “世界变了” | 新输入数据的统计分布随时间变化，导致模型性能下降 |

## 练习(Les exercices)

1. 任选一个数据集,如Iris或Titanic,按70/15/15 划分为训练集、验证集和测试集──解释为什么不应调整超参数在测试集──
2. 列出三个现实问题──逐一判断它属于分类、归归还是聚类,以及应采用监督还是无监督学习──
3. Un modèle a un taux d'exactitude de 99% sur les données de formation, mais seulement 60% sur les données de test.

## 延伸阅读(Profondir la lecture)

- [统计学习导论（An Introduction to Statistical Learning）](https://www.statlearning.com/): gratuit, combiné avec des exemples pratiques
- [Google 机器学习速成课程（Machine Learning Crash Course）](https://developers.google.com/machine-learning/crash-course): une présentation de la conception d'apprentissage automatique
- [Scikit-learn 用户指南（User Guide）](https://scikit-learn.org/stable/user_guide.html): référence pratique à la mise en œuvre de l'apprentissage automatique en Python
