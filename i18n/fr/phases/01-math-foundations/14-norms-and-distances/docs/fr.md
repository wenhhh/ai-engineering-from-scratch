# 范数与距离 (normes et distances)

> La distance définit la signification de la fonction de ressemblance.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉，Linear Algebra Intuition）、第 02 课（向量、矩阵与运算，Vectors, Matrices & Operations）
**Time:** ~90 分钟

## Objectifs d'apprentissage)

- De zéro réalisation L1、L2、余弦、马氏、杰卡德和编辑距离函数
- Pour une machine à apprendre spécifique, la tâche de sélection de la distance adaptée est définie, et explique pourquoi les autres programmes ne sont pas adaptés.
- L'analyse des données de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échantillon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de l'échon de la référon de la référ
-  démonstration de la façon dont un ensemble de données produit des différences de proximité dans différentes dimensions

## 问题(Le problème)

Vous avez deux émetteurs, peut-être sont-ils insérés dans le mot ?

La réponse dépend entièrement de la fonction de distance que vous choisissez. Deux points de données peuvent être proches l'un de l'autre, mais très éloignés l'autre.

Il existe une meilleure distance commune. L2 est utilisé pour le traitement de données spatiales.

Ce cours consiste à construire des fonctions de distance principales à partir de zéro, à présenter leurs scénarios de fonctionnalité et à démontrer comment les mêmes données peuvent générer des approximations complètement différentes en fonction de la mesure.

## 核心概念 (Le concept)

### 范数:衡量向量大小(Normes: mesure de la taille du vecteur)

范数(Norme) Mesurer la fréquence 大小── chaque fonction de distance entre deux vecteurs peut être écrite en tant que seules différences de范数:$d(a, b) = \lVert a - b \rVert$ Donc, comprendre le nombre de variables est comprendre la distance

### L1 范数与曼哈顿距离(L1 Norm (distance de Manhattan))

L1 范数将所有分量的绝对值相加.

```math
\lVert x \rVert_1 = |x_1| + |x_2| + \cdots + |x_n|
```

Il est appelé Manhattan Distance (en anglais: Manhattan Distance), car il est mesuré sur le réseau urbain et ne peut être utilisé qu'à travers les coordonnées.

```text
点 A = (1, 1)
点 B = (4, 5)

L1 距离 = |4-1| + |5-1| = 3 + 4 = 7

在网格上，你向东走 3 个街区，再向北走 4 个街区。
```

何時使用 L1:
- 高维稀疏数据(文本特征、独热编码,Enchétement à chaud)
- 需要对异常值具有鲁棒性时 (单巨差异不会主导结果)
- Caractéristiques de la sélection des problèmes (L1 正则化促进稀疏性)

L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 = L1 =$\lVert w \rVert_1$, le châtiment du poids est de valeur absolue et il est de même que le petit poids est de valeur absolue.

La moyenne d'erreur absolue moyenne (MAE) est la valeur moyenne de la distance entre la valeur prévue et la valeur cible L1. Elle est donc correcte à toutes les erreurs.

### L2 范数与欧氏距离(L2 Norme (distance euclidienne))

L2 范数对应直线距离, c'est-à-dire la répartition du volume par rapport à la racine par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par rapport au volume par par par rapport au volume par le volume par rapport au volume par rapport au volume par par par par rapport au volume par par par le volume par le volume par le volume par le volume par le par le volume par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le par le

```math
\lVert x \rVert_2 = \sqrt{x_1^2 + x_2^2 + \cdots + x_n^2}
```

C'est la distance par cours de géologie, c'est la détermination de la distance.$n$维空间中的推广──

```text
点 A = (1, 1)
点 B = (4, 5)

L2 距离 = sqrt((4-1)^2 + (5-1)^2) = sqrt(9 + 16) = sqrt(25) = 5.0

沿直线斜穿网格。
```

何時使用 L2:
- 低维到中维的连续数据
- Caractéristiques de la taille
- 物理距离(空间数据、传感器读数)
- 像素级图像相似性

L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 = L2 L2 = L2 = L2 L2 = L2 = L2 = L2 L2 = L2 = L2 L2 = L2 L2 L2 = L2 L2 L2 = L2 L2 L2 = L2 L2 L2 = L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L2 L$\lVert w \rVert_2^2$, punira le grand poids. Il ne sera pas différent de L1, il ne repoussera pas le poids à zéro, mais il réduira le poids de la propriété à zéro en proportion. L2 punira la région de la circonférence, sans point de sommet sur l'axe de l'arrêt.

L'équivalent de l'erreur moyenne est L2 = la valeur moyenne de la distance carrée.

```math
\begin{aligned}
\text{MAE (L1 loss):} \quad & |y - \hat{y}| && \text{Linear penalty. Robust to outliers.} \\
\text{MSE (L2 loss):} \quad & (y - \hat{y})^2 && \text{Quadratic penalty. Sensitive to outliers.}
\end{aligned}
```

### Lp 范数:通用范数族(Normes de lp: la famille générale)

L1 et L2 sont des exemples de Lp 范数:

```math
\lVert x \rVert_p = (|x_1|^p + |x_2|^p + \cdots + |x_n|^p)^{1/p}
```

Il n' y a pas de différence .$p$值产生不同形状的单位球 (单位球) ( avec un point de départ de distance n'excédant pas 1 de tous les points constituant le groupe; le tableau ci-dessous pour sa limite):

```text
p=1:    菱形              （顶点位于坐标轴上）
p=2:    圆/球             （通常的圆球）
p=3:    超椭圆            （圆角正方形）
p=inf:  正方形/超立方体   （平直边沿着坐标轴）
```

### L 无穷范数与切比雪夫距离(L-norme d'infiniité (distance Tchebyshev))

- Je suis là .$p$趋向无限时,Lp 范数收到最大分量绝对值──

```math
\lVert x \rVert_\infty = \max(|x_1|, |x_2|, \ldots, |x_n|)
```

La distance entre les deux points est déterminée par la plus grande différence de dimension, les autres dimensions étant négligées.

```math
\begin{aligned}
\text{Point } A &= (1, 1) \\
\text{Point } B &= (4, 5) \\[6pt]
L_\infty \text{ distance} &= \max(|4-1|, |5-1|) = \max(3, 4) = 4
\end{aligned}
```

何時使用 L 无穷范数:
- 关心任意单维度上最坏偏差当
- 棋盘游戏(国际象棋的王按 L 无限距离移动:任意方向走一步的价格是 1)
- 制造公差 ((( chaque dimension doit être conforme à la réglementation)

### 余弦相似度与余弦距离 (à savoir: "comparabilité cosine et distance cosine")

Le symbole de l'équation mesure les angles entre deux vecteurs, en les ignorant.

```math
\text{cos\_sim}(a, b) = \frac{a \cdot b}{\lVert a \rVert_2 \, \lVert b \rVert_2}
```

Son champ de dimension est de -1 ((direction相反) à +1 ((direction identique) ⋅ 0

余弦距离 (Cosine Distance)将其转换为距离:cosine_distance = 1 - cosine_similarity──范围从0(方向相同) 到2(方向相反)──

```math
\begin{aligned}
& a = (1, 0) \qquad b = (1, 1) \\[6pt]
& \text{cos\_sim} = \frac{1 \cdot 1 + 0 \cdot 1}{1 \cdot \sqrt{2}} = \frac{1}{\sqrt{2}} = 0.707 \\
& \text{cos\_dist} = 1 - 0.707 = 0.293
\end{aligned}
```

Pourquoi la similitude des cordes prédomine dans le traitement et l'intégration du langage naturel: pour le texte, la longueur du document ne devrait pas affecter la similitude.

Quel est le niveau de comparabilité ?
- 文本相似性(词频-逆文档频率(Term FrequencyInverse Document Frequency,TF-IDF)向量、词嵌入、句子嵌入)
- Tout ce qui est grand est un bruit, une direction est le domaine du signal.
- 推系统( préférence utilisateur
- 嵌入搜索(向量数据库 est presque toujours utilisé

### Point de similitude avec le reste du symbole

两个向量的点积(Dot Produit) pour:

```math
\begin{aligned}
a \cdot b &= a_1 b_1 + a_2 b_2 + \cdots + a_n b_n \\
&= \lVert a \rVert \, \lVert b \rVert \cos(\text{angle})
\end{aligned}
```

La similitude des deux vecteurs est de la même taille que la similitude des deux vecteurs.

```math
\text{If } \lVert a \rVert = 1 \text{ and } \lVert b \rVert = 1: \quad a \cdot b = \cos(\text{angle between } a \text{ and } b)
```

两者何时不同:点积含大小信息──向量越来越大,点积分数越来越高── ceci est important dans le système de recherche qui veut que les projets soient classés plus haut, le volume de données étant un signal de qualité ou d'importance dissimulée──

```text
a = (3, 0)    b = (1, 0)    c = (0, 1)

dot(a, b) = 3     dot(a, c) = 0
cos(a, b) = 1.0   cos(a, c) = 0.0

两者对方向的判断一致，但点积还反映大小。
```

实践中:
- Il suffit d'utiliser des ressemblances
- Points d'utilisation lors de la prise de vue
- 许多向量数据库 ((Pinecone、Weaviate、Qdrant) vous permet de choisir entre les deux
- Si l'intégration a été effectuée L2 归一化, choisir lequel de tous les deux

### Distance de Mahalalanobis

欧氏距离 (Euclidean Distance) est égal à toutes les dimensions.

马氏距離考虑数据的协方差 (covariance) structure

```math
d_M(x, y) = \sqrt{(x - y)^T S^{-1} (x - y)}
```

Parmi eux $S$Pour les données, la répartition des données est la même.

En termes directe, la distance de Mace est d'abord associée aux données et est assimilée, c'est-à-dire blanchiment, puis calculée L2 dans l'espace après changement.$S$La distance de l'unité est de 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00° à 0,00

```text
例如：身高与体重相关。
身高 6'2"、体重 180 磅的人并不异常。
身高 5'0"、体重 180 磅的人则异常。

欧氏距离可能认为两者离均值一样远。
马氏距离会正确地将第二个人识别为异常值，
因为它考虑了身高与体重的相关性。
```

Quel est le nombre de personnes qui ont été arrêtées ?
- 异常值检测(与平均值的马氏距离很大点就是异常值)
- Les caractéristiques sont différentes et il existe des problèmes de catégories de relations.
- Il y a suffisamment de données pour estimer la différence de coté
-  contrôle de la qualité de la fabrication 

### 杰卡德相似度:用于集合(Jaccard Similation (pour les ensembles))

杰卡德相似度 (Jaccard Similarity) mesure la taille de deux ensembles.

```math
J(A, B) = \frac{|A \cap B|}{|A \cup B|}
```

Son champ de champ est de 0 ((( pas de superposition) à 1 ((ensemble identique) ▽ √√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√

```text
A = {cat, dog, fish}
B = {cat, bird, fish, snake}

交集 = {cat, fish}         大小 = 2
并集 = {cat, dog, fish, bird, snake}  大小 = 5

杰卡德相似度 = 2/5 = 0.4
杰卡德距离 = 0.6
```

Quelques années plus tard, il a été publié dans le magazine.
- Comparaison des étiquettes, des catégories ou des ensembles de caractéristiques
-  Basé sur l'apparition et non- fréquence de la mesure de la similitude des documents
- Il est aussi un peu comme le mien.
- Comparer les données existantes/non existantes)
- 评估分割模型 (→ points de vue de l'Union, point de vue de l'Union)

### 编辑距离与莱文斯坦距离(Éditer la distance (Levenshtein Distance))

编辑距离统计将一个字符串变成另一个字符串所需的最小单字符操作次数――操作包括插入、删除或替换――

```text
"kitten" -> "sitting"

kitten -> sitten  （替换 k -> s）
sitten -> sittin  （替换 e -> i）
sittin -> sitting （插入 g）

编辑距离 = 3
```

Utilisation de la programmation dynamique$(i, j)$Oui, c'est vrai.$i$个字符与字符串 B 的前$j$个字符之间的编辑距离──

```text
        ""  s  i  t  t  i  n  g
    ""   0  1  2  3  4  5  6  7
    k    1  1  2  3  4  5  6  7
    i    2  2  1  2  3  4  5  6
    t    3  3  2  1  2  3  4  5
    t    4  4  3  2  1  2  3  4
    e    5  5  4  3  2  2  3  4
    n    6  6  5  4  3  3  2  3
```

Quelques minutes plus tard
- 拼写 vérification et réparation
- 脱氧核糖核酸 (acide désoxyribonucléaire, ADN)
- 字符串模糊匹配
- 杂乱文本数据去重

### KL 散度: pas de distance, mais souvent utilisé comme distance ((KL Divergence (pas une distance, mais utilisée comme une))

KL 散度(Kullback-Leibler Divergence,KL) mesure une probabilité de distribution par rapport à une autre différence de distribution.

```math
D_{KL}(P \,\|\, Q) = \sum_x p(x) \log\frac{p(x)}{q(x)}
```

关键性质:KL 散度**不对称**Il y a une autre.

```math
D_{KL}(P \,\|\, Q) \ne D_{KL}(Q \,\|\, P)
```

Cela signifie qu'il ne répond pas aux exigences fondamentales de la distance, ni ne répond à la dimension du triangle.

Je vais à KL$(D_{KL}(P \Vert Q))$C'est la même chose pour les autres pays.$Q$尝试覆盖 $P$Toutes les formes.
Réciproquement$(D_{KL}(Q \Vert P))$C'est le cas de la recherche de mode.$Q$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $P$Il y a une seule façon.

Je vais voir le K.L.
- 变分自编码器(Variation Autoencoder,VAE):证据下界(Evidence Lower Bound,ELBO) dans le KL 项 项 will potentiellement distribuer
- Il s'agit d'un programme de formation de formation en sciences et de formation.
- 基于人类反的强化学习(Réforcement Learning from Human Feedback,RLHF):KL 惩罚使微调模型保持接近基础模型
- 策略梯度方法(Politique Méthodes de gradation):约束策略更新

### 瓦瑟斯坦距离与推土机距离 ((à distance de Wasserstein (à distance du déménageur de la Terre))

La distance de mesure de Walterstein consiste à transformer une distribution de probabilité en une autre distribution en fonction minimale nécessaire. On peut comprendre ainsi: une distribution est un tas de terre, l'autre est un cratère, il faut déplacer combien de terre, et il faut déplacer combien de distance ?

```math
W(P, Q) = \inf_{\gamma} \mathbb{E}[d(x, y)] \quad \text{(over all transport plans } \gamma\text{)}
```

Pour une dimension de distribution, il est simplifié en fonction de distribution cumulée (CDF) différence de la valeur absolue de la fonction de distribution cumulée:

```math
W_1(P, Q) = \int |\text{CDF}_P(x) - \text{CDF}_Q(x)| \, dx
```

La distance entre les deux pays est importante:
- C'est une vraie mesure (à savoir:
- Même si la distribution ne se compose pas, elle peut aussi fournir une échelle.
- Cette nature en fait le cœur de la formation de la génération de l'adversité contre le réseau (Wasserstein GAN, WGAN) et résolve le problème de l'incertitude de la formation de la génération de l'adversité contre le réseau (GAN).

```text
不重叠的分布：

P: [1, 0, 0, 0, 0]    Q: [0, 0, 0, 0, 1]

KL 散度：无穷大（零的对数）
瓦瑟斯坦距离：4（将所有质量移动 4 个箱位）

瓦瑟斯坦距离提供有意义的梯度，KL 则不能。
```

Quel est le nombre de personnes qui ont été tuées ?
- GAN 训练(WGAN、WGAN-GP)
- Comparer la répartition possible
- La meilleure façon de faire
- 图像检索(parler avec une image droite)

### Pourquoi différentes tâches ont besoin de différentes distances)

| 任务 | 最佳距离 | 原因 |
|------|--------------|-----|
| 文本相似性 | 余弦 | 大小是噪声，方向是含义 |
| 图像像素比较 | L2 | 空间关系重要，特征尺度可比 |
| 稀疏高维特征 | L1 | 鲁棒，不会放大少见的大差异 |
| 集合重叠（标签、类别） | 杰卡德 | 数据天然是集合，而不是向量 |
| 字符串匹配 | 编辑距离 | 操作符合人的编辑直觉 |
| 异常值检测 | 马氏距离 | 考虑特征相关性和尺度 |
| 比较分布 | KL 散度 | 衡量以 $Q$ 代替 $P$ 造成的信息损失 |
| GAN 训练 | 瓦瑟斯坦距离 | 即使分布不重叠也能提供梯度 |
| 嵌入（向量数据库） | 余弦或点积 | 嵌入经训练后用方向编码含义 |
| 推荐 | 点积 | 大小可以编码热度或置信度 |
| DNA 序列 | 加权编辑距离 | 替换代价随核苷酸对而变化 |
| 制造业质量控制（Quality Control，QC） | L 无穷距离 | 关心任意维度上的最坏偏差 |

### Avec la fonction de perte de connexion

La fonction de perte est une fonction de distance entre la valeur prévue et la valeur cible.

```text
损失函数             使用的距离             行为
MSE                  L2 的平方              重罚大误差
MAE                  L1                     平等惩罚所有误差
Huber 损失           大误差用 L1，           兼具两者优点：对异常值鲁棒，
                     小误差用 L2            零附近梯度平滑
交叉熵               KL 散度                衡量分布不匹配
合页损失             max(0, margin - d)     只惩罚低于间隔的情况
三元组损失           L2（通常）              拉近正样本，
                                            推远负样本
对比损失             L2                     拉近相似对，将不相似对
                                            推到间隔之外
```

### Connexion avec la réglementation)

L'équation est la régulation de la charge de charge.

```text
L1 正则化（Lasso）:   loss + lambda * ||w||_1
  -> 稀疏权重。某些权重变为恰好零。
  -> 自动特征选择。
  -> 解有尖角（零处不可微）。

L2 正则化（Ridge）:   loss + lambda * ||w||_2^2
  -> 小权重。所有权重向零收缩。
  -> 不进行特征选择（没有权重变为恰好零）。
  -> 解处处平滑。

弹性网络（Elastic Net）: loss + lambda_1 * ||w||_1 + lambda_2 * ||w||_2^2
  -> 结合 L1 的稀疏性与 L2 的稳定性。
  -> 相关特征组一起保留或丢弃。
```

Pourquoi L1  produit rarogérance alors que L2 ne se produit pas: imagine la zone de contrainte de l'espace, L1 est form, L2 est 圆.

### Recent邻搜索(Cercher le voisin le plus proche)

Chaque fonction de distance répond à un problème de recherche de voisinage le plus proche:

对于含 $n$个                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            $d$维点的数据集,精确近邻搜索每次查询的复杂性为$O(n \cdot d)$Pour les grands ensembles de données, c'est trop lent.

Approximate Neighbor,ANN) algorithme sacrifiant un taux de précision plus faible, en échange d'une accélération significative:

```text
算法              方法                          使用方
KD 树             轴对齐空间划分                scikit-learn（低维）
球树              嵌套超球面                    scikit-learn（中维）
局部敏感哈希 LSH  随机哈希投影                  近重复检测
HNSW              分层可导航                    FAISS、Qdrant、Weaviate
                  小世界图
倒排文件 IVF      倒排文件索引，                FAISS（十亿级）
                  基于聚类搜索
乘积量化          压缩向量，                    FAISS（内存受限）
                  在压缩空间中搜索
```

Le système de navigation de petite planète (HNSW) est un algorithme de navigation de grande envergure dans la base de données de masse moderne. Il construit des diagrammes de plusieurs niveaux, chaque point connectant son voisin proche.

```figure
norm-unit-balls
```

## 动手实现(Cachez-le)

### 第 1 步: toutes les fonctions de la fréquence et de la distance

完整实现见 `code/distances.py`◊ chaque fonction est basée sur Python et utilise des calculs de calcul de la construction à zéro.`code/distances.ts`est une version portée de typeScript de la même fonction et de l'expression.

### 第2 步: les mêmes données, différentes distances, différents voisins

`distances.py`Exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'exposition de l'

### 第 3 步:嵌入相似性搜索(Étapes 3: Embedding similarity search)

Le code contient une recherche de similitude intégrée, séparément en utilisant la similitude des lignes avec L2.

## 实际应用(Utilisez-le)

Utilisation réelle la plus courante: recherche de projets similaires dans la base de données de volumes.

```python
import numpy as np

def cosine_similarity_matrix(X):
    norms = np.linalg.norm(X, axis=1, keepdims=True)
    norms = np.where(norms == 0, 1, norms)
    X_normalized = X / norms
    return X_normalized @ X_normalized.T

embeddings = np.random.randn(1000, 768)

sim_matrix = cosine_similarity_matrix(embeddings)

query_idx = 0
similarities = sim_matrix[query_idx]
top_k = np.argsort(similarities)[::-1][1:6]
print(f"Top 5 most similar to item 0: {top_k}")
print(f"Similarities: {similarities[top_k]}")
```

Quand tu t' en fais`model.encode(text)`Lors de la recherche de données de flux, les opérations qui se produisent au fond sont les suivantes: le modèle de mise en page de texte sera cartographié en flux, le flux de données calculera la similitude des flux de requête avec les flux de stockage, tout en utilisant l'algorithme ANN pour éviter de vérifier chaque flux.

## 练习(Les exercices)

1. 計算 (1, 2, 3) et entre (4, 0, 6)  L1、L2 和 L 无限距离──验证对任意点对总有 $L_\infty \le L_2 \le L_1$ prouver que ce processus est nécessaire.

2. 构建两个余弦相似度高(> 0.9) 但 L2 距离大(> 10) 的向量,从几何角度解释原因──然后构建两个余弦相似度低(< 0.3) 但 L2 距离小(< 0.5) 的向量──

3. 实现 une fonction, accepter le data set et le point de requête, retourner L1、L2、余弦和马氏距离下最近邻, trouver un data set, faire quatre méthodes choisies pour que les points les plus proches soient différents.

4. Utilisation de la méthode de calcul de la distance entre [0, 0, 0, 5, 0, 5] et [0, 0, 0, 5, 0, 5]

5. 实现 MinHash以近似杰卡德相似度── générer 100 随机集合, calculer tous les ensemble par rapport à la précision de la similarité de la carte,并与使用 50、100、200 哈希函数的 MinHash近似结果比较──绘制近似误差──

### 提示(Des conseils)

**练习 1。**差向量为 (-3, 2, -3), donc veuillez utiliser `l1_norm`- Je suis là.`l2_norm`et `linf_norm`計算该向量的三个范数──证明时,将最大的 $\lvert d_i \rvert$Comparé à la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur

**练习 2。**La similitude des deux cordes néglige la longueur, donc d'abord prendre deux directions de même émetteur, et de faire émettre beaucoup de longueur sur l'une d'elles.`cosine_similarity`et `l2_distance`验证 ces deux conditions:

**练习 3。**Pour les autres .`l1_distance`- Je suis là.`l2_distance`- Je suis là.`cosine_distance`et `mahalanobis_distance`调用 `find_nearest_neighbor(query, dataset, distance_fn)`Il y a une autre.`demo_different_neighbors` présentant un ensemble de données qui a permis de produire des différences dans ces mesures, alors lisez-le d'abord, modifiez-le à nouveau jusqu'à ce que les quatre réponses soient différentes.

**练习 4。** écrivez la somme de chaque distribution, puis ajoutez la différence absolue entre les deux`wasserstein_1d(p, q)`验证两手算结果, puis par le biais de la probabilité de la quantité nécessaire à la distance de déplacement pour expliquer quelle valeur est plus grande.

**练习 5。**Pour chaque fonction hash, la signature MinHash du groupe est la valeur hash minimale de son élément; les deux groupes obtiennent la même valeur minimale en fonction de la proportion de la fonction hash correspondant à l'estimation de leur similitude avec Jackard.`jaccard_similarity`Pour le$k$个哈希函数, erreur devrait être grossière selon $1/\sqrt{k}$Je suis en train de tomber.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 范数（Norm） | “向量的大小” | 将向量映射为非负标量的函数，满足三角不等式、绝对齐次性，且仅零向量的范数为零 |
| L1 范数（L1 Norm） | “曼哈顿距离” | 分量绝对值之和，在优化中产生稀疏性，对异常值鲁棒 |
| L2 范数（L2 Norm） | “欧氏距离” | 分量平方和的平方根，即欧氏空间中的直线距离 |
| Lp 范数（Lp Norm） | “广义范数” | 分量绝对值的 $p$ 次幂之和再取 $p$ 次方根，L1 和 L2 是其特例 |
| L 无穷范数（L-infinity Norm） | “最大范数”或“切比雪夫距离（Chebyshev Distance）” | 最大的分量绝对值，是 $p$ 趋向无穷时 Lp 的极限 |
| 余弦相似度（Cosine Similarity） | “向量之间的夹角” | 用两个向量大小归一化的点积，范围为 -1 到 +1，忽略向量长度 |
| 余弦距离（Cosine Distance） | “1 减去余弦相似度” | 将余弦相似度转换为距离，范围为 0 到 2 |
| 点积（Dot Product） | “未归一化的余弦” | 逐分量乘积之和，等于余弦相似度乘以两个向量的大小 |
| 马氏距离（Mahalanobis Distance） | “考虑相关性的距离” | 在利用数据协方差矩阵白化（去相关并归一化）后的空间中计算的 L2 距离 |
| 杰卡德相似度（Jaccard Similarity） | “集合重叠” | 交集大小除以并集大小，用于集合而非向量 |
| 编辑距离（Edit Distance） | “莱文斯坦距离（Levenshtein Distance）” | 将一个字符串变成另一个所需的最少插入、删除和替换次数 |
| KL 散度（KL Divergence） | “分布之间的距离” | 不是真正的距离（不对称），衡量用 $Q$ 编码 $P$ 所需的额外比特数 |
| 瓦瑟斯坦距离（Wasserstein Distance） | “推土机距离（Earth Mover's Distance）” | 将质量从一个分布搬运到另一个分布所需的最小功，是真正的度量 |
| 近似最近邻（Approximate Nearest Neighbor，ANN） | “ANN 搜索” | 比精确搜索快得多地寻找近似最近点的算法（HNSW、LSH、IVF） |
| 分层可导航小世界（Hierarchical Navigable Small World，HNSW） | “向量数据库算法” | 用于快速近似最近邻搜索的多层图 |
| L1 正则化（L1 Regularization） | “Lasso” | 将权重的 L1 范数加到损失中，使权重趋于零（稀疏性） |
| L2 正则化（L2 Regularization） | “岭回归（Ridge）”或“权重衰减（Weight Decay）” | 将权重的 L2 范数平方加到损失中，使权重向零收缩，但不产生稀疏性 |
| 弹性网络（Elastic Net） | “L1 + L2” | 结合 L1 与 L2 正则化，对相关特征组的处理优于单独使用其中任何一种 |

## 延伸阅读(Profondir la lecture)

- [FAISS：高效相似性搜索库](https://github.com/facebookresearch/faiss):Meta's Milliards of ANN
- [瓦瑟斯坦生成对抗网络（Arjovsky 等，2017）](https://arxiv.org/abs/1701.07875): sera lancé à distance introduit GAN
- [局部敏感哈希（Locality-Sensitive Hashing，LSH；Indyk 与 Motwani，1998）](https://dl.acm.org/doi/10.1145/276698.276876): lancement de l'ANN 算法
- [高效估计词表示（Mikolov 等，2013）](https://arxiv.org/abs/1301.3781)Le mot 2Vec, est devenu par conséquent un choix par défaut.
- [sklearn.neighbors 文档](https://scikit-learn.org/stable/modules/neighbors.html): guide pratique des algorithmes de mesure de distance et de proximité
