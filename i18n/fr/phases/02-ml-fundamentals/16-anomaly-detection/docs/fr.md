# 异常检测(Détection de l'anomalie)

> L'abnormal est quelque chose qui ne correspond pas à la normale.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 01–09 课
**Time:** 约 75 分钟

## Objectifs d'apprentissage)

- De la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z à la réalisation de Z.
- 区分点异常、上下文异常和集体异常, pour chaque catégorie choisir la méthode d'examen appropriée
- Expliquer pourquoi les tests d'abnormalité sont définis pour construire des données normales, et non pour les classes d'abnormalité
- Comparer les contrôles et les contrôles de la surveillance, évaluer la portée et le taux de précision des nouvelles formes d'exception

## 问题(Le problème)

Une carte de crédit après-midi 2 heures à New York, 2 heures à Tokyo; un capteur d'usine de 80 à 120 degrés, mais peut lire jusqu'à 150 degrés; un serveur envoie en moyenne 200 demandes par seconde par jour, mais atteint soudainement 50 000 demandes par seconde.

C'est une chose rare. Il est important de les trouver: la fraude entraîne des pertes de milliards de dollars, les pannes d'appareils entraînent des pannes, les cyberinvasions entraînent des pertes de données.

Le défi réside dans le fait que vous possédez très rarement des échantillons anormaux avec des étiquettes. La fraude ne représente que 0,1% des transactions. L'équipement ne fonctionne que quelques fois par an.

Le problème réside dans le fait que les tests d'urgence ne sont pas des tests de l'urgence, mais des tests de l'urgence.

## 核心概念 (Le concept)

### 异常类型(Types d'anomalies)

Les choses ne sont pas les mêmes.

- **点异常（Point Anomalies）。**Quoi qu'il en soit, les points de données individuels ne sont pas habituels.
- **上下文异常（Contextual Anomalies）。**Dans un contexte particulier, des points de données inhabituels sont observés.
- **集体异常（Collective Anomalies）。**En tant que séquence de données inhabituelle, même si chaque point de vue est normal, 5 fois de connexion est raté, 50 fois de suite est une attaque violente.

La plupart des méthodes de détection de points d'origine sont des anomalies.

```mermaid
flowchart TD
    A[异常类型] --> B[点异常]
    A --> C[上下文异常]
    A --> D[集体异常]

    B --> B1["单个异常值<br/>温度：500°F"]
    C --> C1["在上下文中异常<br/>1 月出现 90°F"]
    D --> D1["异常序列<br/>50 次登录失败"]

    style B fill:#fdd,stroke:#333
    style C fill:#ffd,stroke:#333
    style D fill:#fdf,stroke:#333
```

### 无监督问题界定 (Le cadre non supervisé)

Les tests de type standard ont deux catégories d'étiquettes, les tests de type anormal sont généralement confrontés à trois situations:

1. **完全无监督（Fully Unsupervised）。**完全没有标签──在所有数据上适合检测器,寄希望于异常足够少,不至于污染正常模型──
2. **半监督（Semi-Supervised）。**Il y a un seul ensemble de données net contenant uniquement des données normales.
3. **弱监督（Weakly Supervised）。**Il est possible de faire des tests de dépistage de la qualité des étiquettes et de la qualité des étiquettes.

La différence fondamentale entre les tests et les classes est la distribution normale des données, et non la limite de décision entre les deux catégories.

### 监督与无监督的权衡(Surveillance contre non-surveillance: le décalage)

Si il existe vraiment des étiquettes anormales, qui doivent être utilisées pour la formation, c'est-à-dire la surveillance, ou seulement pour l'évaluation, c'est-à-dire la surveillance?

**监督方式，将其视为分类：**
- 捕捉以前见过的确切异常类型
- Un taux de précision plus élevé pour les types d'anomalies connus
- completement raté 
- Une nouvelle forme d'inconnu doit être réapprendue
- Il faut assez d'échantillons, mais généralement trop peu.

**无监督方式，建模正常并标记偏离：**
-  Capture de toute situation déviant de la normale, y compris les nouvelles formes d'abnormalité
- Non exigé avec des étiquettes
- Le taux d'erreur est plus élevé, car il est inhabituel de ne pas être nocif.
- Pour la répartition des variations

实践中, le meilleur système se combine entre les deux: sans surveillance, un contrôle de la large couverture, un contrôle de la gestion de modèles de type d'origine, une situation incertaine, une révision de la situation.

### Z 分数方法(Métode de Z-score)

La méthode la plus simple: calculer la valeur moyenne et la différence standard de chaque caractéristique, la valeur moyenne de déviation dépassant $k$个标准差的点标记为异常──

```text
z_score = (x - mean) / std
若 |z_score| > threshold，则为异常
```

La valeur par défaut est de 3,0... 99,7% des données normales de la distribution de hauteur sont dans 3 critères.

**优点：**简单、快速、可解释, par exemple 该值偏离正常水平 4.5 标准差──

**缺点：**假设数据服从正态分布──对训练数据中的离群点敏感,因为离群点会移动平均值并增加标准差,使其自身更难被检测──在多峰分布上失效──

**适用情况：**Les données de surveillance des caractéristiques uniques de la forme de l'horloge approximative, par exemple, le temps de réponse du serveur, la production de différences, la lecture de l'émetteur de base.

**失效情况：**De nombreuses données, telles que deux sites de travail à température de base différente; données inclinées, telles que 1000 $ de volume de transaction rare mais inhabituel; un ensemble de formation contient des données de points de groupe.

### Quatre points de distance (méthode de RSI)

比 Z 分数更鲁棒, utilisant la distance de quatre positions (Interquartile Range) plutôt que la valeur moyenne et la différence standard.

```
Q1 = 第 25 百分位数
Q3 = 第 75 百分位数
IQR = Q3 - Q1
lower_bound = Q1 - factor * IQR
upper_bound = Q3 + factor * IQR
异常条件：x < lower_bound or x > upper_bound
```

Le nombre de références est de 1,5:

**优点：**Pour les points de départ, le nombre de points de départ n'est pas affecté par la valeur extrême; il est adapté à la distribution de points de départ, sans supposer la régularité.

**缺点：**Il est possible de trouver des points d'extraordinaire uniquement en considérant les caractéristiques uniques: un point est normal sur chaque caractéristique, mais peut être anormal dans l'espace unifié.

**实践说明：**Le facteur de correction de la fréquence de l'IQR est le facteur de correction de la fréquence de l'erreur.

### 孤立森林 (Forêt isolée)

La connaissance clé est: les anomalies sont rares et différentes.

```mermaid
flowchart TD
    A[所有数据点] --> B{随机特征 + 随机分裂}
    B --> C[左分区]
    B --> D[右分区]
    C --> E{随机特征 + 随机分裂}
    E --> F[正常点：位于树深处]
    E --> G[需要更多分裂……]
    D --> H["异常点：很快被隔离（路径短）"]

    style H fill:#fdd,stroke:#333
    style F fill:#dfd,stroke:#333
```

**工作方式：**
1. 构建多棵随机树,组成孤立森林
2. Chaque point choisit une caractéristique, puis choisit une valeur divisée entre la valeur minimale et la valeur maximale de cette caractéristique.
3. continuer à se diviser jusqu'à ce que chaque point soit séparé dans son propre point de feuille
4. Avec une moyenne de longueur de chemin sur tous les arbres

**为何有效：**Le point normal est situé dans une zone densément peuplée, il faut plusieurs fois se séparer de son voisin; le point normal est situé dans une zone rare, une ou deux fois se séparer suffisamment.

 score anormal basé sur la longueur moyenne du chemin de tous les arbres, repressant à chaque fois la longueur de chemin d'attente du chemin de recherche du bois:

```math
\text{score}(x) = 2^{-\text{average\_path\_length}(x) / c(n)}
```

Parmi eux `c(n)`Oui $n$个样本的期望路径长度──得分接近 1 表示异常,接近 0.5 表示正常,接近 0 表示非常正常,位于密集深处──

**优点：**Il est également possible de faire des observations sur les caractéristiques de la structure de l'arbre.

**缺点：**Les effets de masquage sont très fréquents et les effets de la division diminuent.

**关键超参数：**
- `n_estimators`Le nombre d'arbres::: le nombre d'arbres:: 100 arbres suffisamment: plus d'arbres: plus de résultats plus stables, mais le calcul est plus lent:
- `max_samples`Le nombre d'échantillons de chaque arbre est de 256 exemplaires.
- `contamination`Le taux de participation est le plus élevé de la moyenne de la moyenne de la moyenne.

### 局部离群因子 (facteur local de l'extérieur, LOF)

LOF comparer la densité locale entourant un point à la densité entourant son voisin.

**工作方式：**
1. Pour chaque point de recherche $k$个近邻
2. 计算局部可达密度 (Densité de disponibilité locale), c'est-à-dire que le voisinage est plus densément peuplé.
3. Comparer la densité de chaque point à celle de son voisinage
4. Si la densité d'un point est bien inférieure à celle du voisin, c'est le point d'exclusion.

**LOF 得分：**
-  approximativement 1,0: densité par rapport au voisin, normal
- Plus grande que 1,0. La densité est inférieure à celle du voisin, peut être anormale.
- 远大于1.0,例如2.0以上: densité nettement inférieure, très probable

 Localité est très important 设数据集有两个: contenant 1000 点的密度和含有50 点的稀疏──稀疏边缘的点从全局看不出异常,它有50邻居;但如果紧邻点比它更密集,它在局部就就异常──LOF 能捕捉全局方法遗漏的这些细节──

**优点：**检测局部异常, c'est-à-dire des anomalies dans le domaine voisin, même si le point local n'est pas anormal.

**缺点：**Dans le Big Data, la réalisation est lente et simple.$O(n^2)$; pour $k$Les effets de la sélection sont très élevés et les conséquences sont très mauvaises.

### 方法比较(comparaison)

| 方法 | 假设 | 速度 | 处理高维 | 检测局部异常 |
|--------|------------|-------|-------------------|------------------------|
| Z 分数（Z-Score） | 正态分布 | 很快 | 是，逐特征 | 否 |
| 四分位距（IQR） | 无，逐特征 | 很快 | 是，逐特征 | 否 |
| 孤立森林（Isolation Forest） | 无 | 快 | 是 | 部分 |
| 局部离群因子（LOF） | 距离有意义 | 慢 | 较差 | 是 |

### 评估挑战 (en anglais seulement)



- **极端类别不平衡。**En effet, les taux de précision sont généralement de 99,9% et donc ils sont inutiles.
- **AUROC 会误导。**Même si le modèle perd la plupart des anomalies en dessous de la valeur réelle, l'AUROC peut aussi être très bien vu.
- **更好的指标：**Précision@k,前 $k$Le taux de réaction des entreprises est de plus en plus élevé que le taux de réaction des entreprises.

```mermaid
flowchart LR
    A[原始数据] --> B[只用正常数据训练]
    B --> C[对所有测试数据评分]
    C --> D[按异常得分排序]
    D --> E[评估排名前 K 的标记项]
    E --> F[前 K 项精确率 / AUPRC]

    style A fill:#f9f,stroke:#333
    style F fill:#9f9,stroke:#333
```

### 异常检测流水线(Pipeline de détection de l'anomalie)

实践中采用以下流程:

1. **收集基线数据。**Dans le cas idéal, choisir une période connue de rareté ou d'inconvénient.
2. **特征工程。**Les caractéristiques de l'époque sont les caractéristiques de l'époque, comme les statistiques de rotation, les caractéristiques du temps, le taux de croissance.
3. **训练检测器。**Dans les données de base, il est adapté, que le modèle apprenne à être normal.
4. **对新数据评分。**Chaque nouvelle observation a un score unique.
5. **选择阈值。**确定分截断点──这是业务决策:值越高,误报越少,漏掉异常越多──
6. **告警与调查。**Le point de marquage sera livré à la réaction artificielle ou à la réponse automatique.
7. **收集反馈。**Les données de marquage sont réelles ou fausses, en utilisant ces analyses de données, et en continuant à régler la valeur.

Les données sont régulièrement analysées et analysées en fonction de leur valeur.

```figure
f3-anomaly-fence
```

## 动手实现(Cachez-le)

`code/anomaly_detection.py`Le code central est de zéro à zéro à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à Z, à, à, à, à, à, à, à, à, à, à, à, à, à, à, à, à, à, à, à.

### Z 分数检测器(Detecteur de Z-score)

```python
def zscore_detect(X, threshold=3.0):
    mean = X.mean(axis=0)
    std = X.std(axis=0)
    std[std == 0] = 1.0
    z = np.abs((X - mean) / std)
    return z.max(axis=1) > threshold
```

 réaliser une simplicité et une quantification, à condition que la caractéristique dépasse la valeur de la marque.

### 4 points de distance à l'intérieur du détecteur

```python
def iqr_detect(X, factor=1.5):
    q1 = np.percentile(X, 25, axis=0)
    q3 = np.percentile(X, 75, axis=0)
    iqr = q3 - q1
    iqr[iqr == 0] = 1.0
    lower = q1 - factor * iqr
    upper = q3 + factor * iqr
    outside = (X < lower) | (X > upper)
    return outside.any(axis=1)
```

### From零实现孤立森林 (la forêt isolé de zéro)

De zéro à zéro, la construction d'arbres isolés, avec des caractéristiques de l'espace:

```python
def _c_factor(n):
    if n <= 1:
        return 0.0
    if n == 2:
        return 1.0
    return 2.0 * (np.log(n - 1) + 0.5772156649) - 2.0 * (n - 1.0) / n


class IsolationTree:
    def __init__(self, max_depth):
        self.max_depth = max_depth

    def fit(self, X, depth=0):
        n, p = X.shape
        if depth >= self.max_depth or n <= 1:
            self.is_leaf = True
            self.size = n
            return self
        self.is_leaf = False
        self.feature = np.random.randint(p)
        x_min = X[:, self.feature].min()
        x_max = X[:, self.feature].max()
        if x_min == x_max:
            self.is_leaf = True
            self.size = n
            return self
        self.threshold = np.random.uniform(x_min, x_max)
        left_mask = X[:, self.feature] < self.threshold
        self.left = IsolationTree(self.max_depth).fit(X[left_mask], depth + 1)
        self.right = IsolationTree(self.max_depth).fit(X[~left_mask], depth + 1)
        return self

    def path_length(self, x, depth=0):
        if self.is_leaf:
            return depth + _c_factor(self.size)
        if x[self.feature] < self.threshold:
            return self.left.path_length(x, depth + 1)
        return self.right.path_length(x, depth + 1)
```

La longueur du chemin séparé d'un point détermine le score anormal, le chemin plus court plus anormal.

`IsolationForest`类封装多棵树:

```python
class IsolationForest:
    def __init__(self, n_estimators=100, max_samples=256, seed=42):
        self.n_estimators = n_estimators
        self.max_samples = max_samples
        self.seed = seed
        self.trees = []
        self.n_train = 0

    def fit(self, X):
        self.n_train = X.shape[0]
        rng = np.random.RandomState(self.seed)
        self.trees = []
        sample_size = min(self.max_samples, X.shape[0])
        max_depth = int(np.ceil(np.log2(sample_size)))
        for _ in range(self.n_estimators):
            idx = rng.choice(X.shape[0], size=sample_size, replace=False)
            tree = IsolationTree(max_depth=max_depth)
            tree.fit(X[idx])
            self.trees.append(tree)
        return self

    def anomaly_score(self, X):
        avg_path = np.zeros(X.shape[0])
        for tree in self.trees:
            for i in range(X.shape[0]):
                avg_path[i] += tree.path_length(X[i])
        avg_path /= self.n_estimators
        c = _c_factor(min(self.max_samples, self.n_train))
        return 2.0 ** (-avg_path / c) if c > 0 else np.zeros(X.shape[0])
```

归一化因子 `c(n)`(代码中 `_c_factor`) est contenu $n$La longueur du chemin d'attente dans un arbre de recherche à deux tranches d'éléments, égale à `2 * H(n-1) - 2*(n-1)/n`, parmi lesquels `H`Il est utilisé comme un code de référence pour la définition de la valeur de la valeur de la valeur.`H(i) ≈ ln(i) + 0.5772`(Euras habituel) ◊ Réalisation pour assurer la comparaison des scores des collections de données de différentes tailles ◊

### 演示场景(Sénarios de démonstration)

代码生成多个测试场景:

1. **带离群点的单簇。**Deuxièmement, il faut que toutes les méthodes soient efficaces.
2. **多峰数据。**Il existe trois types de taille et de densité différentes, les différents types de caractéristiques sont plus larges, les différents types de caractéristiques sont plus larges, les différents types de caractéristiques sont plus larges et les différents types de caractéristiques sont plus larges.
3. **高维数据。**50 caractéristiques, mais les anomalies ne diffèrent que sur 5 d'entre elles.

Chaque présentation utilise le taux de précision, le taux de réaction F1 et le taux de précision.

## 实际应用(Utilisez-le)

Utilisation de la réalisation de la création, et non de la réalisation de zéro:

```python
from sklearn.ensemble import IsolationForest
from sklearn.neighbors import LocalOutlierFactor

iso = IsolationForest(n_estimators=100, contamination=0.05, random_state=42)
iso.fit(X_train)
predictions = iso.predict(X_test)

lof = LocalOutlierFactor(n_neighbors=20, contamination=0.05, novelty=True)
lof.fit(X_train)
predictions = lof.predict(X_test)
```

Attention,`contamination`setting anticipation anormale proportion──setting correct est très important: trop faible va rater les anormalités, trop élevé va produire des erreurs──

`anomaly_detection.py`Le code central est comparé à partir de zéro réalisation sur les mêmes données.

### Les produits de la production de produits de la production de produits de la production de produits de la production de produits de la production de produits de la production de produits de la production de produits de la production de produits de la production de produits de la production de produits de la production de produits de la production de produits de la production de produits de la production de produits de la production de produits de la production de la production de produits de la production de produits de la production de produits de la production de la production de produits de la production de la production de produits de la production de la production de produits de la production de la production de produits de la production de la production de la production de produits de la production de la production de la production de la production de produits de la production de la production de la production de la production de la production de la production de la production de la production de cette dernière

Les produits de la société`contamination`Il décide de transformer le score continual anormal en valeur de prédiction de 2 devises, sans modifier le score de base.

```python
iso_5 = IsolationForest(contamination=0.05)
iso_10 = IsolationForest(contamination=0.10)
```

Les deux ont obtenu le même score, mais`iso_5`标记前 5%,`iso_10`Si vous ne savez pas le taux d'inconvénients réels, c'est généralement le cas, vous définirez la contamination comme "auto", en utilisant directement le score initial.

### 单类支持向量机 (MAS de classe unique)

Il s'agit d'un autre testateur de spécificités non surveillées à connaître.

```python
from sklearn.svm import OneClassSVM

oc_svm = OneClassSVM(kernel="rbf", gamma="auto", nu=0.05)
oc_svm.fit(X_train)
predictions = oc_svm.predict(X_test)
```

`nu`Les paramètres approximatifs représentent une proportion anormale.

### Autodecoder Approche, prévisualisation)

Les autoencoders sont des systèmes de compression et de reconstruction de données. Les erreurs de reconstruction sont plus élevées lorsque l'on utilise des données normales.

La troisième étape de l'étude de profondeur présente le même principe: construire normalement, marquer des déviations.

### 集成异常检测(Rassemblement détection des anomalies)

Comme le système d'intégration du cours 11 améliore la classification, la combinaison de plusieurs détecteurs d'anomalies peut également améliorer la détection.

1. 运行多个检测器, tels que Z 分数、IQR、孤立森林、LOF
2. Les résultats de chaque testeur seront réunis à [0, 1]
3. Pour la moyenne des points de répartition
4. 标记平均分超过值的点

Les différents méthodes ont des modes d'échec différents, ce qui permet de réduire les erreurs.

Les tests sont plus complexes et plus fiables, selon les estimations des différents testeurs.

### Produit et environnement

1. **阈值漂移（Threshold Drift）。**Après une répartition des données, la valeur fixe est passée de temps à temps.
2. **告警疲劳（Alert Fatigue）。**误报太多,操作人员就不再关注──先使用较高值,减少报警并提高可靠性,建立信任后再降低──
3. **集成方案。**Les résultats de la recherche ont été obtenus en raison de la présence de plusieurs détecteurs, mais seulement de plusieurs méthodes consensuelles permettant de réduire considérablement les erreurs de signalement.
4. **特征工程。**Les caractéristiques originales sont assez rares, elles doivent être ajoutées à la statistique royale, au taux, au temps et au domaine des événements suivants.
5. **反馈循环（Feedback Loop）。**Après avoir confirmé ou exclu les données de l'étiquette du personnel de l'exploitant, les résultats seront donnés au système.

## 交付成果(Envoyez-le)

Le programme de formation
- `outputs/skill-anomaly-detector.md`: choix adapté des compétences de décision
- `code/anomaly_detection.py`Les résultats de la recherche ont été obtenus en termes de résultats de recherche et de recherche.

### 选择值(Choisir un seuil)

Il s'agit d'une décision commerciale, et non technique.

考虑两种场景:
- **欺诈检测。**漏掉欺诈代价高,包括拒付和客户信任损失; 错报只需分析员花5分钟调查;;应降低值,捕获更多欺诈,接受更多错报;;
- **设备维护。**误报引发不必停机, coûts 50 000 美元;漏掉故障 signifie 500 000 美元维修──应设置值平衡两种成本──

Dans les deux cas, la valeur optimale dépend du rapport de coûts entre faux positifs et faux négatifs.

### 扩展到生产(L'échelle à la production)

Environnement de production en cours de répartition

1. **批量训练、在线评分。**定期, par exemple quotidiennement ou hebdomadairement, avec un modèle de formation de données normales de la période récente; chaque nouvelle observation arrive à un moment de réception immédiate.
2. **特征计算必须一致。**Si l'entraînement utilise 30 jours de statistique, il faut aussi 30 jours d'histoire pour les nouvelles observations.
3. **监控得分分布。**Suivant les scores anormaux répartis avec le temps, si le score moyen augmente, il peut y avoir des changements de données, ou peut-être des changements de modèle.
4. **可解释性（Explainability）。**标记异常时说明原因──Z 分数:特征 X 高于正常水平 4.2 个标准差──孤立森林:此点平均经过3.1次分离就被隔离,正常点需要8.5次──

## 练习(Les exercices)

1. **阈值调优。**Pour une durée de 0,5 étapes, de 1.0 à 5,0  fonctionnez avec un testeur de Z, tracez le taux de précision et le taux de réaction de chaque valeur ‒ dans quelle position vos données sont-elles les mieux pesées ?

2. **多变量异常。**La construction de données en deux dimensions rend chaque caractéristique unique, mais la composition est anormale, par exemple, les points éloignés du principal vers le cornelier.

3. **从零实现 LOF。**Utilisation de l'élément local de détachement de l'environnement de proximité, comparer avec le LocalOutlierFactor de sklearn sur les mêmes données.$k=10$et $k=50$- Je suis désolé .$k$Comment le choix affecte-t-il le résultat ?

4. **流式异常检测。**Modifier le détecteur de Z, le rendant adapté à l'environnement courant: nouveau point d'arrivée, en utilisant l'algorithme Welford en ligne pour mettre à jour la moyenne de fonctionnement et la différence de la partition.

5. **真实评估。**选择有已知异常的数据集,如 Kaggle 信用卡欺诈数据──使用精度@100、精度@500 和 AUPRC 评估四种方法──哪种最好?为什么?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 异常（Anomaly） | “离群点、不寻常点” | 显著偏离正常数据预期模式的数据点 |
| 点异常（Point Anomaly） | “单个奇怪的值” | 无论上下文如何都不寻常的单个观测 |
| 上下文异常（Contextual Anomaly） | “正常值，错误上下文” | 在时间、地点等给定上下文中不寻常，但在其他上下文可能正常的观测 |
| 孤立森林（Isolation Forest） | “随机分裂找离群点” | 通过比正常点更少的分裂隔离异常的随机树集成 |
| 局部离群因子（Local Outlier Factor） | “与邻居比较密度” | 标记局部密度远低于邻居密度的点的方法 |
| Z 分数（Z-Score） | “离均值多少个标准差” | $(x - \text{mean}) / \text{std}$，以标准差为单位衡量点偏离中心的距离 |
| 四分位距（IQR） | “四分位间距” | $Q3 - Q1$，衡量中间 50% 数据的离散程度，用于鲁棒离群检测 |
| 污染比例（Contamination） | “预期异常比例” | 告诉检测器应将多少比例数据标为异常的超参数 |
| 前 k 项精确率（Precision@k） | “前 k 个标记中多少是真的” | 仅对最可疑的 $k$ 个点计算精确率，适用于不平衡异常检测 |
| 精确率–召回率曲线下面积（AUPRC） | “PR 曲线下的面积” | 汇总所有阈值下精确率与召回率表现的指标，对不平衡数据优于 AUROC |

## 延伸阅读(Profondir la lecture)

- [Liu 等：孤立森林（Isolation Forest，2008）](https://cs.nju.edu.cn/zhouzh/zhouzh.files/publication/icdm08b.pdf): isolamento森林原始论文
- [Breunig 等：LOF：识别基于密度的局部离群点（Identifying Density-Based Local Outliers，2000）](https://dl.acm.org/doi/10.1145/342009.335388)Le livre de l'amour
- [scikit-learn 离群检测文档（Outlier Detection Docs）](https://scikit-learn.org/stable/modules/outlier_detection.html):apprendre tous les tests de l'étranger
- [Chandola 等：异常检测综述（Anomaly Detection: A Survey，2009）](https://dl.acm.org/doi/10.1145/1541880.1541882): une description complète des méthodes d'examen
- [Goldstein 与 Uchida：无监督异常检测算法的比较评估（A Comparative Evaluation of Unsupervised Anomaly Detection Algorithms，2016）](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0152173): comparer les données à 10 méthodes dans un ensemble de données réelles
