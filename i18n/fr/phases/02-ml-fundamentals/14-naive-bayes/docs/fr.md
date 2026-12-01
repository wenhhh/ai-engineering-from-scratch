# Je suis un homme de la famille de Naïve Bayes.

> Paule  supposition est fausse, mais la méthode est toujours efficace.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 01–07 课：分类、贝叶斯定理（Classification, Bayes' Theorem）
**Time:** 约 75 分钟

## Objectifs d'apprentissage)

- De la réalisation à partir de zéro avec la mise en place de la plateforme (Laplace Smoothing) de la mise en place de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme de la plateforme
- Expliquer pourquoi l'hypothèse de l'indépendance simple n'est pas fondée sur les mathématiques, mais peut produire une classification correcte dans la pratique
- Pour les variantes de type type, le type de variation est déterminé.
- Dans la comparaison de la faible densité de données avec la régression logique, expliquer les différences entre les différences

## 问题(Le problème)

Vous devez répartir le courrier en ordinaire et le spam, les commentaires des clients en positifs et négatifs, les travaux seront répartis en différentes catégories.

La plupart des classificateurs rencontrent des difficultés. Le retour logique nécessite suffisamment de modèles pour pouvoir évaluer de manière fiable des milliers de poids.

Il peut être traité avec une hypothèse mathématique erronée: après une catégorie donnée, les caractéristiques sont indépendantes les unes des autres, mais peuvent encore surmonter des modèles plus intelligents dans les catégories de textes, en particulier dans les formations plus petites. Il ne faut que traverser les données une fois que la formation est terminée, peut s'étendre à des millions de caractéristiques, et peut également produire des estimations de probabilité, bien que les hypothèses indépendantes rendent les probabilités souvent plus étroites.

Comprendre les erreurs hypothétiques qui peuvent conduire à de bonnes prédictions vous apprendra un principe fondamental de l'apprentissage automatique: le meilleur modèle n'est pas le modèle le plus exact, mais le modèle qui a le meilleur rapport de poids avec vos données.

## 核心概念 (Le concept)

### 贝叶斯定理速览 ((Théorème de Bayes, Révision rapide)

La situation de la région de la Réunion est en train de changer.

```math
P(\text{class} \mid \text{features}) = \frac{P(\text{features} \mid \text{class}) \cdot P(\text{class})}{P(\text{features})}
```

Nous avons besoin de vous .`P(class | features)`, c'est-à-dire après un mot dans un document, le document appartient à une catégorie de probabilités.
- `P(features | class)`: voir ces mots dans ce classement du document similairement
- `P(class)`:Classes de pré-expérimentation: Pré-expérimentation:
- `P(features)`: Evidence) est la même pour toutes les catégories, de sorte que la comparaison peut être négligée.

`P(class | features)`La meilleure classe à gagner.

### 朴素独立性假设 (la supposition naïve de l'indépendance)

精确计算 `P(features | class)`需要估计所有特征共同出现的联合概率──若词表含有10,000词,需要估计覆盖$2^{10{,}000}$La distribution de la composition est impossible.

朴素假设是: given determin类别后, chaque caractéristique est condition indépendante (Conditionnellement indépendante)

```math
P(w_1, w_2, \ldots, w_n \mid \text{class}) = P(w_1 \mid \text{class}) \cdot P(w_2 \mid \text{class}) \cdots P(w_n \mid \text{class})
```

Vous ne pouvez plus estimer une distribution commune non traitée, mais estimer.$n$个简单单单特征分布, chacun ne nécessite que le nombre

Cette hypothèse n'est évidemment pas correcte. Dans tous les documents, les machines et l'apprentissage ne sont pas indépendantes. Mais les classes ne nécessitent pas d'estimation de probabilité exacte, mais d'ordre correct: quelle classe a la probabilité la plus élevée.

### Pourquoi ça marche encore ?

Il y a trois raisons:

1. **排序比校准更重要。**Les classes ne doivent être classées que par ordre de classe correctement.$P(\text{spam}) = 0.99999$Nous n'avons pas besoin de vrais probabilités, nous avons besoin de vrais gagnants.

2. **高偏差、低方差。**L'hypothèse d'indépendance est une forte préoccupation, qui consiste à renforcer les contraintes du modèle, à empêcher le sur-adaptation.

3. **特征冗余会抵消。**相关特征提供冗余证据,分类器会重复计数,但对正确类别也会重复计数.

Il y a aussi une quatrième raison pratique: simple Bayes est très rapide. L'entraînement ne nécessite qu'une seule fréquence statistique de données, la prédiction est une simple multiplication de la matrice, quelques secondes pour que l'entraînement soit terminé sur un million de documents.

### 逐步推导数学过程(Le mathématique étape par étape)

Pour voir un exemple spécifique, supposons qu'il y ait deux catégories: spam de spam et non-spam de spam.

訓練資料:
- 垃圾邮件提及免费80次、钱60次、会议10次,共 150 个词
- Une réunion de 100 personnes, 115 mots
- 40% de la messagerie est de la poubelle, 60% est de la normale.

 adoption de la loi$\alpha=1$):

```math
\begin{aligned}
P(\text{free} \mid \text{spam}) &= (80 + 1) / (150 + 3) = 81/153 = 0.529 \\
P(\text{money} \mid \text{spam}) &= (60 + 1) / (150 + 3) = 61/153 = 0.399 \\
P(\text{meeting} \mid \text{spam}) &= (10 + 1) / (150 + 3) = 11/153 = 0.072 \\[6pt]
P(\text{free} \mid \text{not-spam}) &= (5 + 1) / (115 + 3) = 6/118 = 0.051 \\
P(\text{money} \mid \text{not-spam}) &= (10 + 1) / (115 + 3) = 11/118 = 0.093 \\
P(\text{meeting} \mid \text{not-spam}) &= (100 + 1) / (115 + 3) = 101/118 = 0.856
\end{aligned}
```

Le nouveau message contient 2 fois gratuitement, 1 fois de l'argent, 0 fois de la réunion.

```math
\begin{aligned}
\log P(\text{spam} \mid \text{email}) &= \log(0.4) + 2 \log(0.529) + 1 \log(0.399) + 0 \log(0.072) \\
&= -0.916 + 2(-0.637) + (-0.919) + 0 \\
&= -3.109 \\[6pt]
\log P(\text{not-spam} \mid \text{email}) &= \log(0.6) + 2 \log(0.051) + 1 \log(0.093) + 0 \log(0.856) \\
&= -0.511 + 2(-2.976) + (-2.375) + 0 \\
&= -8.838
\end{aligned}
```

Le dépôt de la police a été considérablement supprimé. Deux fois, la libération de la police a été une preuve de la libération de la police.$0 \cdot \log P$ Dans les nombreux langages simples, les mots non apparus n'ont pas d'effet; apparemment, les langages simples sont absents.

### 3 variantes)

Il y a trois formes, chacune à l'égard de l'autre.`P(feature | class)`La construction est différente.

#### Beaucoup de simples Bayes (Multinomial Naive Bayes)

Pour chaque caractéristique, il est préférable de calculer les données textuelles correspondant à la valeur de la caractéristique de la fréquence ou de la valeur TF-IDF.

```math
P(\text{word}_i \mid \text{class}) = \frac{\text{count of } \text{word}_i \text{ in class} + \alpha}{\text{total words in class} + \alpha \cdot \text{vocab\_size}}
```

`alpha`C'est le principe de la variation de la classe de textes.

#### 高斯朴素贝叶斯 (Gaussie naïve Bayes)

Chaque caractéristique doit être répartie correctement, le mieux adapté aux caractéristiques de continuité.

```math
P(x_i \mid \text{class}) = \frac{1}{\sqrt{2 \pi \cdot \text{var}}} \cdot \exp\left(-\frac{(x_i - \text{mean})^2}{2 \cdot \text{var}}\right)
```

Chaque catégorie a sa propre valeur moyenne et sa propre différence.

#### Il est aussi le père de la famille de Bernoulli.

Pour chaque caractéristique, la valeur est de 2 devises, indiquant l'apparition ou l'absence, le mieux adapté à la valeur du caractère de 2 devises.

```math
P(\text{word}_i \mid \text{class}) = \frac{\text{docs in class containing } \text{word}_i + \alpha}{\text{total docs in class} + 2 \alpha}
```

Contrairement aux variantes multi-étiquettes, les variantes de Bernuli considèrent clairement le châtiment qui est dû à un mot qui n'est pas apparu. Si le "free" apparaît généralement dans le spam, mais ne figure pas dans ce mail, le modèle de Bernuli le considère comme une preuve de l'opposition au spam.

### Différents variants de temps d'utilisation

| 变体 | 特征类型 | 最适合 | 示例 |
|---------|-------------|----------|---------|
| 多项式（Multinomial） | 计数或频率 | 文本分类、词袋（Bag-of-Words） | 垃圾邮件、主题分类 |
| 高斯（Gaussian） | 连续值 | 特征近似正态的表格数据 | 鸢尾花分类、传感器数据 |
| 伯努利（Bernoulli） | 二元值（0/1） | 短文本、二元特征向量 | 垃圾短信、出现与否特征 |

### La place est douce.

Si un mot apparaît dans les données de test, mais ne apparaît jamais dans les données d'entraînement de certaines catégories, que se passe-t-il ?

Il est temps de faire des choses.`P(word | class) = 0/N = 0`◊ Un zéro dans le nombre de fois.`P(class | features) = 0`, quelles que soient les autres preuves, un seul mot inédit détruirait toute la prédiction, même si de nombreuses preuves appuyaient cette catégorie.

L' équivaillement pour chaque compte de caractéristiques augmente un petit compte`alpha`, habituellement pour 1:

```math
P(\text{word}_i \mid \text{class}) = \frac{\text{count}(\text{word}_i, \text{class}) + \alpha}{\text{total\_words\_in\_class} + \alpha \cdot \text{vocab\_size}}
```

$\alpha=1$时, chaque mot au moins a une très petite probabilité. 测试邮件中出现discombobulate(使困惑)不再让垃圾邮件概率归零.

Les alphas plus grands signifient plus fort, plus uniformes; les alphas plus petits signifient plus confiance dans les données.

L'influence de l'alpha:

| Alpha | 影响 | 适用情况 |
|-------|--------|-------------|
| 0.001 | 几乎不平滑，信任数据 | 训练集很大，预计没有未见特征 |
| 0.1 | 轻度平滑 | 大训练集 |
| 1.0 | 标准拉普拉斯平滑 | 默认起点 |
| 10.0 | 强平滑，使分布平坦 | 训练集很小，预计有很多未见特征 |

### Pour le calcul de l'espace (Log Space Computation)

En multipliant les probabilités de 100 points inférieurs à 1, il se produit un flot de points inférieurs.

La solution est de travailler sur le nombre de sphères, la probabilité sera multipliée par le nombre de sphères:

```math
\log P(\text{class} \mid x_1, x_2, \ldots, x_n) = \log P(\text{class}) + \sum_i \log P(x_i \mid \text{class})
```

C'est comme ça que la prédiction devient un point de départ.

```
log_scores = X @ log_feature_probs.T + log_class_priors
prediction = argmax(log_scores)
```

La fréquence multiplicative est la raison pour laquelle la prédiction de Bayes est si rapide: elle effectue la même opération que le modèle linéaire à un seul niveau.

### 朴素贝叶斯与逻辑归归(Naive Bayes vs. Régrésion logistique)

Les deux sont utilisés dans le texte comme classifiants de lignes, la différence réside dans la construction d'objets.

| 方面 | 朴素贝叶斯（Naive Bayes） | 逻辑回归（Logistic Regression） |
|--------|------------|-------------------|
| 类型 | 生成式，建模 $P(X \mid Y){}$ | 判别式，建模 $P(Y \mid X){}$ |
| 训练 | 统计频率 | 优化损失函数 |
| 小数据 | 更好，强先验有帮助 | 更差，数据不足以估计权重 |
| 大数据 | 更差，错误假设造成损害 | 更好，边界灵活 |
| 特征 | 假设独立 | 处理相关性 |
| 速度 | 单次遍历，很快 | 迭代优化 |
| 校准 | 概率较差 | 概率较好 |

经验法则: From Simple Bayesian Beginning. Si les données sont suffisantes et que les performances entrent dans la période de mise en place, on peut les recycler.

### 分类流水线(Péduction de la classification)

```mermaid
flowchart LR
    A[原始文本] --> B[分词]
    B --> C[构建词表]
    C --> D[统计词频]
    D --> E[应用平滑]
    E --> F[计算对数概率]
    F --> G[预测：给定词语后取类别概率最大值]

    style A fill:#f9f,stroke:#333
    style G fill:#9f9,stroke:#333
```

En pratique, nous calculons les nombres dans l'espace pour éviter de déborder.

```math
\log P(\text{class} \mid \text{features}) = \log P(\text{class}) + \sum_i \log P(\text{feature}_i \mid \text{class})
```

```figure
naive-bayes
```

## 动手实现(Cachez-le)

`code/naive_bayes.py`Le code de la base est le code de la base.

### (Multi-nominal NB)

Des étapes de réalisation:

1. **fit(X, y)**: pour chaque catégorie statistique, ajouter des caractéristiques de fréquence, calculer la probabilité des nombres, conserver les précursions de la catégorie, c'est-à-dire le nombre de fréquences de la catégorie.

2. **predict_log_proba(X)**: pour chaque échantillon, pour toutes les catégories calculées $\log P(\text{class})$Les différents aspects$\log P(\text{feature}_i \mid \text{class})$之和──这是矩阵乘法:X @ log_probs.T + log_priors──

3. **predict(X)**: retour à la catégorie la plus élevée de probabilité numérique

```python
class MultinomialNB:
    def __init__(self, alpha=1.0):
        self.alpha = alpha

    def fit(self, X, y):
        classes = np.unique(y)
        n_classes = len(classes)
        n_features = X.shape[1]

        self.classes_ = classes
        self.class_log_prior_ = np.zeros(n_classes)
        self.feature_log_prob_ = np.zeros((n_classes, n_features))

        for i, c in enumerate(classes):
            X_c = X[y == c]
            self.class_log_prior_[i] = np.log(X_c.shape[0] / X.shape[0])
            counts = X_c.sum(axis=0) + self.alpha
            self.feature_log_prob_[i] = np.log(counts / counts.sum())

        return self
```

Le principal élément de la connaissance est que, après la réalisation du projet, le pré-projet est simplement une réaction de multiplication.

### 高斯朴素贝叶斯 (NB Gaussie)

Pour les caractéristiques de continuité, estimation de la valeur moyenne et de la différence de chaque catégorie de caractéristiques:

```python
class GaussianNB:
    def __init__(self):
        pass

    def fit(self, X, y):
        classes = np.unique(y)
        self.classes_ = classes
        self.means_ = np.zeros((len(classes), X.shape[1]))
        self.vars_ = np.zeros((len(classes), X.shape[1]))
        self.priors_ = np.zeros(len(classes))

        for i, c in enumerate(classes):
            X_c = X[y == c]
            self.means_[i] = X_c.mean(axis=0)
            self.vars_[i] = X_c.var(axis=0) + 1e-9
            self.priors_[i] = X_c.shape[0] / X.shape[0]

        return self
```

预测 utiliser la fonction de densité de haute probabilité de chaque caractéristique (Gaussian PDF), re-transcendant les caractéristiques par multiplication, en augmentant le nombre de la fréquence dans l'espace.

### 演示:文本分类(Demo: Classification du texte)

代码生成模拟两类文章的合成词袋数据:科技文章与体育文章──每类都有不同的词频分布,多数字 NB 使用词计数分类──

La composition de données synthétiques est la suivante: créer 200 个词,即特征列──第 039 个词在科技文章中高频、体育文章中低频;第 80119 个词在体育文章中高频、科技文章中低频;第 4079 个词在两类中均为中等频率──

### 演示:连续特征(Demo: Caractéristiques continues)

Les codes génèrent des données similaires à Iris, comprenant 3 catégories, 4 caractéristiques et hauteur.

代码还演示:
- **平滑比较：**Utilisation de différents alphabets trainage Multimédia NB, démontrant l'impact de la force de l'équivoque sur le taux de précision
- **训练规模实验：**Lorsque les données de formation passent de 20 à 1600 échantillons, le taux de précision de la NB s'améliore.
- **混淆矩阵（Confusion Matrix）：**Œuvres de la classe de la rédaction et de la rédaction de la F1

### 预测速度(Vite de prédiction)

La prédiction est une règle de multiplication.$n$Je suis un peu dégoûté.$d$个特征和 $k$个类别:
- MultimonomialNB: une fois une fois$(n \times d) \mathbin{@} (d \times k) = O(n \cdot d \cdot k)$
- GaussianNB:$n \cdot k$PDF 计算, chaque fois$d$个特征 = $O(n \cdot d \cdot k)$

Les deux dimensions sont de la complexité de la ligne. En comparaison, le KNN doit calculer la distance de tous les points d'entraînement, en utilisant le SVM du noyau RBF, il faut calculer toutes les fonctions nucléaires.

## 实际应用(Utilisez-le)

Utilisez le magasin, deux variétés peuvent être créées en une seule ligne:

```python
from sklearn.naive_bayes import GaussianNB, MultinomialNB

gnb = GaussianNB()
gnb.fit(X_train, y_train)
print(f"GaussianNB accuracy: {gnb.score(X_test, y_test):.3f}")

mnb = MultinomialNB(alpha=1.0)
mnb.fit(X_train_counts, y_train)
print(f"MultinomialNB accuracy: {mnb.score(X_test_counts, y_test):.3f}")
```

Utilisation de l'apprentissage

```python
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline

text_clf = Pipeline([
    ("vectorizer", CountVectorizer()),
    ("classifier", MultinomialNB(alpha=1.0)),
])

text_clf.fit(train_texts, train_labels)
accuracy = text_clf.score(test_texts, test_labels)
```

`naive_bayes.py`Le code central est comparé à partir de zéro réalisation sur les mêmes données, pour vérifier l'exactitude.

### TF-IDF avec le père de la jeune fille (Tf-IDF avec Naive Bayes)

Le nombre de mots donnent le même poids à chaque émergence de chaque mot. Mais les mots communs apparaissent fréquemment dans chaque catégorie.

```python
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline

text_clf = Pipeline([
    ("tfidf", TfidfVectorizer()),
    ("classifier", MultinomialNB(alpha=0.1)),
])
```

TF-IDF  valeurs non négatives, donc applicable à MultinomialNB──TF-IDF + MultinomialNB est l'une des lignes de base les plus fortes du texte, en train de tester des échantillons de moins de 10.000 données en ensemble.

### Utilisé pour le texte court de Bernouli

Pour le tweet, le message et le chat, le message est plus simple que le texte, le message est plus simple.

```python
from sklearn.naive_bayes import BernoulliNB
from sklearn.feature_extraction.text import CountVectorizer

text_clf = Pipeline([
    ("vectorizer", CountVectorizer(binary=True)),
    ("classifier", BernoulliNB(alpha=1.0)),
])
```

Le compte Vectorizer `binary=True`标志将所有计数转换为0/1──不设置它,BernoulliNB 仍然可运行,但看到的是并非为其设计的计数数据──

### 校准朴素贝叶斯概率(Calibration des probabilités NB)

NB                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $P(\text{spam}) = 0.95$Si vous avez besoin d'une estimation fiable de la probabilité, par exemple en définissant une valeur ou en combinant avec d'autres modèles, vous pouvez utiliser le CalibratedClassifierCV de sklearn:

```python
from sklearn.calibration import CalibratedClassifierCV

calibrated_nb = CalibratedClassifierCV(MultinomialNB(), cv=5, method="sigmoid")
calibrated_nb.fit(X_train, y_train)
proba = calibrated_nb.predict_proba(X_test)
```

Il est par le biais de la vérification de la correspondance logique de retour sur le score original de NB, la probabilité d'obtenir est plus proche de la fréquence de classe réelle.

### 常见陷(Common Gotchas)

1. **负特征值。**Si une valeur négative existe, par exemple TF-IDF ou une caractéristique standardisée dans certaines configurations, il faut la modifier en utilisant GaussianNB ou en utilisant des caractéristiques de même nature.

2. **零方差特征。**GaussianNB doit être déduit de la différence. Si une caractéristique dans un certain type de différence est de zéro, c'est-à-dire que toutes les valeurs sont les mêmes, la probabilité de calcul ne fonctionnera pas.

3. **类别不平衡。**Si 99% des messages sont normaux, ils sont envoyés.$P(\text{not-spam}) = 0.99$L'établissement de classe de préférence peut être effectué manuellement ou en utilisant les paramètres de classe_prior de sklearn.

4. **特征缩放。**La valeur de la valeur de l'analyse de la valeur de l'analyse de la valeur de l'analyse de la valeur de l'analyse de la valeur de l'analyse de la valeur de l'analyse de la valeur de l'analyse de la valeur de l'analyse de la valeur de l'analyse de la valeur de l'analyse de la valeur de l'analyse de la valeur de l'analyse de la valeur de l'analyse de la valeur de l'analyse de la valeur de l'analyse de la valeur de l'analyse de la valeur de l'analyse de la valeur de l'analyse de la valeur de l'analyse de la valeur de l'analyse de la valeur de l'analyse de la valeur de l'analyse de la valeur de l'analyse de la valeur de l'analyse de la valeur de l'analyse de la valeur de l'analyse de la valeur de l'analyse de l'analyse de la valeur de l'analyse de la valeur de l'analyse de l'analyse de la valeur de l'analyse de l'analyse de l'analyse de la valeur de l'analyse de l'analyse de l'analyse de l'analyse de la valeur de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de la valeur de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de l'analyse de

## 交付成果(Envoyez-le)

Le programme de formation
- `outputs/skill-naive-bayes-chooser.md`: choix adapté NB 变体的决策技能
- `code/naive_bayes.py`Comparer à partir de zéro la NB multinomial avec la NB gaussienne

### 朴素贝叶斯何时失效 (Quand le naïf Bayes échoue)

Lorsque l'indépendance suppose une erreur de classement, et non seulement une erreur de probabilité, NB peut être défaillant.

1. **强特征交互。**Si la catégorie dépend de la combinaison de deux caractéristiques, et non de n'importe quelle caractéristique, par exemple le modèle de l'extérieur ou de l'extérieur, NB va complètement manquer.

2. **高度相关且证据相反的特征。**Si les caractéristiques A indiquent le spam, les caractéristiques B indiquent le spam normal, mais A et B sont totalement liés, la réalité est toujours la même, NB, on voit des preuves de conflit dans des lieux sans conflit.

3. **非常大的训练集。**Les données suffisamment, le retour logique et les modèles de jugement peuvent apprendre à atteindre les limites de la décision réelle, surpassant les NB.

En pratique, ces défaillances sont très rares dans les catégories de texte. Les erreurs causées par les hypothèses d'indépendance, les caractéristiques de texte multiples et les caractéristiques individuelles faibles, s'opposent souvent les unes aux autres.

## 练习(Les exercices)

1. **平滑实验。**Dans les données de texte, utiliser alpha pour 0.01、0.1、1.0、10.0 et 100.0  entraînement MultinomialNB── tracer le taux de précision avec la courbe de changement alpha, où la performance atteint le sommet ? Pourquoi un grand alpha a-t-il des effets ?

2. **特征独立性检验。** Choisir un véritable texte , choisir deux mots apparemment liés, par exemple machine et apprentissage── calcul $P(\text{word}_1 \mid \text{class}) \cdot P(\text{word}_2 \mid \text{class})$, avec $P(\text{word}_1 \text{ AND } \text{word}_2 \mid \text{class})$Comparer: les hypothèses d'indépendance sont-elles très grandes ?

3. **伯努利实现。**扩展代码,加入 BernoulliNB 类──将词袋转换为二元形式,表示出现或缺席,在文本数据上与多边数NB比较准确率──伯努利何时胜?

4. **NB 与逻辑回归。**Dans les données de texte, les deux entraînements, passant de 100 échantillons d'entraînement progressivement à 10 000...

5. **垃圾邮件过滤器。**构建完整分类器:对原始邮件文本分词、构建词表、创建词袋特征、训练 MultinomialNB, utiliser le taux de précision et l'évaluation du taux de convocation, et non seulement le taux de précision―pourquoi?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 朴素贝叶斯（Naive Bayes） | “简单概率分类器” | 在给定类别后特征条件独立的假设下，应用贝叶斯定理的分类器 |
| 条件独立（Conditional Independence） | “特征互不影响” | $P(A, B \mid C) = P(A \mid C) \cdot P(B \mid C)$：已知 $C$ 后，知道 $B$ 不会提供关于 $A$ 的新信息 |
| 拉普拉斯平滑（Laplace Smoothing） | “加一平滑” | 给每个特征添加小计数，防止零概率主导预测 |
| 先验（Prior） | “看到数据前的信念” | $P(\text{class})$：观测任何特征之前各类别的概率 |
| 似然（Likelihood） | “数据有多吻合” | $P(\text{features} \mid \text{class})$：已知类别时观测到这些特征的概率 |
| 后验（Posterior） | “看到数据后的信念” | $P(\text{class} \mid \text{features})$：观测特征后更新的类别概率 |
| 生成模型（Generative Model） | “建模数据如何生成” | 学习 $P(X \mid Y)$ 和 $P(Y)$，再用贝叶斯定理得到 $P(Y \mid X)$ 的模型 |
| 判别模型（Discriminative Model） | “建模决策边界” | 直接学习 $P(Y \mid X)$，不建模 $X$ 如何生成的模型 |
| 对数概率（Log Probability） | “避免下溢” | 使用 $\log P$ 而非 $P$，防止许多小数乘积在浮点表示中变为零 |

## 延伸阅读(Profondir la lecture)

- [scikit-learn 朴素贝叶斯文档（Naive Bayes Docs）](https://scikit-learn.org/stable/modules/naive_bayes.html): trois variantes et détails mathématiques
- [McCallum 与 Nigam：朴素贝叶斯文本分类事件模型比较（A Comparison of Event Models for Naive Bayes Text Classification，1998）](https://www.cs.cmu.edu/~knigam/papers/multinomial-aaaiws98.pdf)Comparison classique de plusieurs modèles avec les modèles de textes de Bernoulli
- [Rennie 等：应对朴素贝叶斯文本分类器的不良假设（Tackling the Poor Assumptions of Naive Bayes Text Classifiers，2003）](https://people.csail.mit.edu/jrennie/papers/icml03-nb.pdf): pour le texte de la note 改进
- [Ng 与 Jordan：论判别式与生成式分类器（On Discriminative vs. Generative Classifiers，2001）](https://ai.stanford.edu/~ang/papers/nips01-discriminativegenerative.pdf): preuve NB en moins de données sous plus de reprise logique
