# Le théorème de Bayes)

> 概率 décrire votre prévision; la théorie de Bayes décrire comment vous apprenez à partir de nouvelles informations.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 06 课（概率基础）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- Application de la théorie de la probabilité de l'expérience préalable et de l'expérience après l'expérience
- De la conception simple à la conception simple à la conception simple à la conception simple à la conception simple à la conception simple à la conception simple à la conception simple à la conception simple à la conception simple à la conception simple à la conception simple à la conception simple à la conception simple à la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de la conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception de conception
- Comparer avec le maximum de probabilité (MLE) avec le maximum de probabilité (MAP), expliquer le MAP  Comment faire face à L2
- Utilisation de l'analyse de la base de données

## 问题(Le problème)

Le taux d'exactitude d'un examen médical est de 99%... vos résultats sont positifs... quelle est la probabilité que vous soyez vraiment malade?

La plupart des gens diront que 99%... la réponse réelle dépend de la rareté de cette maladie... si seulement 1 personne sur 10 000 est malade, la probabilité de résultat positif est d'environ 1%... les 99% restants sont dus à des erreurs de santé.

Ce n'est pas un changement de cerveau, mais une théorie de Bayes. Chaque filtre à spam, système de diagnostic médical et modèle d'apprentissage automatique quantifié d'incertitude, utilise cette théorie: de la croyance à la croyance, observez la preuve, puis renouvelez la croyance.

Le fait de ne pas comprendre cela dans la construction d'un système d'apprentissage automatique conduit à une mauvaise interprétation du modèle, à une mise en valeur inappropriée et à une prédiction trop confiante.

## 概念(Le concept)

### De la probabilité commune à Bayes)

第 06 课已介绍, conditionnement概率为:

```math
P(A \mid B) = \frac{P(A \text{ and } B)}{P(B)}
```

Pour la première fois:

```math
P(B \mid A) = \frac{P(A \text{ and } B)}{P(A)}
```

∆ deux expressions ont les mêmes molécules:$P(A \text{ and } B)$❖ les faire reorganiser:

```math
\begin{aligned}
P(A \text{ and } B) &= P(A \mid B) \cdot P(B) = P(B \mid A) \cdot P(A) \\[4pt]
&\text{Therefore:} \\[4pt]
P(A \mid B) &= \frac{P(B \mid A) \cdot P(A)}{P(B)}
\end{aligned}
```

C'est la théorie de Bélaïs: quatre quantités, un égal.

### Les quatre parties)

| 部分 | 名称 | 含义 |
|------|------|---------------|
| $P(A \mid B)$ | 后验（Posterior） | 观察证据 $B$ 后，对 $A$ 更新后的信念 |
| $P(B \mid A)$ | 似然（Likelihood） | 如果 $A$ 为真，证据 $B$ 出现的可能性 |
| $P(A)$ | 先验（Prior） | 观察任何证据之前，对 $A$ 的信念 |
| $P(B)$ | 证据（Evidence） | 在所有可能情况下观察到 $B$ 的总概率 |

证项 $P(B)$起归一化作用── peut être utilisé la formule de probabilité totale pour le déployer:

```math
P(B) = P(B \mid A) \cdot P(A) + P(B \mid \text{not } A) \cdot P(\text{not } A)
```

### 医学检测示例 (exemple de test médical)

 1 personne sur 10 000 est affectée par une maladie  Le taux de dépistage est de 99%  Le taux de dépistage est de 1% 

```math
\begin{aligned}
P(\text{sick}) &= 0.0001 \quad \text{(prior: disease is rare)} \\
P(\text{positive} \mid \text{sick}) &= 0.99 \quad \text{(likelihood: test catches it)} \\
P(\text{positive} \mid \text{healthy}) &= 0.01 \quad \text{(false positive rate)} \\[6pt]
P(\text{positive}) &= P(\text{positive} \mid \text{sick}) \cdot P(\text{sick}) + P(\text{positive} \mid \text{healthy}) \cdot P(\text{healthy}) \\
&= 0.99 \cdot 0.0001 + 0.01 \cdot 0.9999 \\
&= 0.000099 + 0.009999 \\
&= 0.010098 \\[6pt]
P(\text{sick} \mid \text{positive}) &= P(\text{positive} \mid \text{sick}) \cdot P(\text{sick}) / P(\text{positive}) \\
&= 0.99 \cdot 0.0001 / 0.010098 \\
&= 0.0098 \\
&= 0.98\%
\end{aligned}
```

Les résultats positifs sont également plus positifs que les résultats négatifs. C'est la raison pour laquelle les médecins exigent une confirmation de nouveau.

### 垃圾邮件过示例(Exemple de filtre à spam)

Vous avez reçu un courrier contenant le mot "loterie" ?

```math
\begin{aligned}
P(\text{spam}) &= 0.3 \quad \text{(30\% of email is spam)} \\
P(\text{"lottery"} \mid \text{spam}) &= 0.05 \quad \text{(5\% of spam emails contain "lottery")} \\
P(\text{"lottery"} \mid \text{not spam}) &= 0.001 \quad \text{(0.1\% of legitimate emails contain "lottery")} \\[6pt]
P(\text{"lottery"}) &= 0.05 \cdot 0.3 + 0.001 \cdot 0.7 \\
&= 0.015 + 0.0007 \\
&= 0.0157 \\[6pt]
P(\text{spam} \mid \text{"lottery"}) &= 0.05 \cdot 0.3 / 0.0157 \\
&= 0.955 \\
&= 95.5\%
\end{aligned}
```

Un mot a tendance à passer de 30% à 95,5%.

### 朴素贝叶斯: l'indépendance de la société

La simple hypothèse de Bayes est que, après une catégorie donnée, tous les traits sont indépendants, ce qui élargit la méthode à plusieurs traits:

```math
P(\text{class} \mid \text{feature}_1, \text{feature}_2, \ldots, \text{feature}_n) = \frac{P(\text{class}) \cdot P(\text{feature}_1 \mid \text{class}) \cdot P(\text{feature}_2 \mid \text{class}) \cdots P(\text{feature}_n \mid \text{class})}{P(\text{feature}_1, \text{feature}_2, \ldots, \text{feature}_n)}
```

朴素指的就是独立性假设──文本中词语的出现并不独立──"New"与"York"相关)──但这个假设在实践中效果出奇地好,因为分类器只需要对类排序,而不必产生校准后的概率──

Comme toutes les classes de la même molécule, on peut ignorer la même molécule, mais seulement comparer:

```math
\text{score}(\text{class}) = P(\text{class}) \cdot \prod_i P(\text{feature}_i \mid \text{class})
```

选择得分最高的类──

### Maximum estimation de probabilité, MLE)

 Comment obtenir des données de formation $P(\text{feature} \mid \text{class})$Le nombre est de...

```math
P(\text{"free"} \mid \text{spam}) = \frac{\text{number of spam emails containing "free"}}{\text{total spam emails}}
```

C'est MLE: choisir la valeur paramétrique la plus probable de l'observation des données.

 Le problème est: si un mot n'est jamais apparu dans le train de spam, MLE lui donne une probabilité de zéro.

```math
P(\text{word} \mid \text{class}) = \frac{\text{count}(\text{word}, \text{class}) + 1}{\text{total\_words\_in\_class} + \text{vocabulary\_size}}
```

∆ pour chaque chiffre plus 1, assurez-vous qu'il n'y a pas de probabilité de zéro.

Dans toutes les formations, les mots qui n'ont pas été utilisés ne sont pas utilisés.`predict`Je vais le surpasser, car il ne fournit aucune preuve de ces deux catégories.

### Maximum a posteriori,MAP)

MLE 问: quels sont les paramètres qui peuvent être maximisés ?$P(\text{data} \mid \text{parameters})$- Je suis désolé .

Question: quelles sont les variables qui peuvent être maximisées ?$P(\text{parameters} \mid \text{data})$- Je suis désolé .

Selon la théorie de Bayes:

```math
P(\text{parameters} \mid \text{data}) \propto P(\text{data} \mid \text{parameters}) \cdot P(\text{parameters})
```

Si vous pensez que les paramètres devraient être plus petits, utilisez la punition pour exprimer cette conviction.

| 估计方法 | 优化目标 | 机器学习中的对应方法 |
|------------|-----------|---------------|
| MLE | $P(\text{data} \mid \text{params})$ | 不带正则化的训练 |
| MAP | $P(\text{data} \mid \text{params}) \cdot P(\text{params})$ | L2 / L1 正则化 |

### 贝叶斯学派与频率学派:实践差异 (Bayésien contre fréquentiste: la différence pratique)

频率学派(Frequentist)将参数视为固定的未知量──他们问: Si vous répétiez cette expérience plusieurs fois, que se passerait-il?

贝叶斯学派 (Bayésien) utilise la distribution pour indiquer les paramètres. Ils demandent:

Les différences réelles entre les deux sont les suivantes:

| 方面 | 频率学派 | 贝叶斯学派 |
|--------|-------------|----------|
| 输出 | 点估计 | 数值上的分布 |
| 不确定性 | 置信区间（Confidence Interval，针对过程） | 可信区间（Credible Interval，针对参数） |
| 小样本数据 | 可能过拟合 | 先验起正则化作用 |
| 计算 | 通常更快 | 常需要采样（马尔可夫链蒙特卡洛，Markov Chain Monte Carlo，MCMC） |

La plupart des méthodes de formation de machine dans l'environnement de production utilisent des méthodes de fréquence (SGD, point estimation) et lorsque vous avez besoin d'un certain type d'incertitude (médical, système de sécurité ou système clé), ou de la rareté de données (moins de cours), la méthode de base peut mieux jouer.

### Pourquoi la pensée bayésienne est importante pour l'apprentissage automatique)

Ce type de contact n'est pas seulement:

**先验就是正则化。**L'expérience de hauteur de poids à l'égard de la normalisation L2 et de la normalisation de la rapprochement à l'égard de la normalisation L1 sont des éléments de la méthode de l'expression de la valeur des paramètres prévus par l'expérience de la L2.

**后验表示不确定性。**La probabilité d'une seule prédiction ne peut pas vous dire combien le modèle a de chances d'avoir une idée de cette estimation.$P(\text{spam})$Dans les 0,8 à 0,95 之间.

**贝叶斯更新就是在线学习。**Les expériences d'aujourd'hui deviennent les expériences de demain. Quand le modèle voit de nouveaux données, il augmente la confiance, sans avoir à se remettre en forme de zéro.

**模型比较也是贝叶斯式的。**贝叶斯信息准则 (BIC) 边缘似然 (Réponse de la probabilité marginale) 及贝叶斯因子 (Beyes Factor) 均使用贝叶斯推理在模型之间做选择,同时避免过拟合──

```figure
bayes-update
```

## 动手实现(Cachez-le)

### 第 1 步: la fonction de calcul de Bayes

```python
def bayes(prior, likelihood, false_positive_rate):
    evidence = likelihood * prior + false_positive_rate * (1 - prior)
    posterior = likelihood * prior / evidence
    return posterior

result = bayes(prior=0.0001, likelihood=0.99, false_positive_rate=0.01)
print(f"P(sick|positive) = {result:.4f}")
```

### 第 2 步:朴素贝叶斯分类器(Étapes 2: Classifiateur naïf de Bayes)

```python
import math
from collections import defaultdict

class NaiveBayes:
    def __init__(self, smoothing=1.0):
        self.smoothing = smoothing
        self.class_counts = defaultdict(int)
        self.word_counts = defaultdict(lambda: defaultdict(int))
        self.class_word_totals = defaultdict(int)
        self.vocab = set()

    def train(self, documents, labels):
        for doc, label in zip(documents, labels):
            self.class_counts[label] += 1
            words = doc.lower().split()
            for word in words:
                self.word_counts[label][word] += 1
                self.class_word_totals[label] += 1
                self.vocab.add(word)

    def predict(self, document):
        words = [word for word in document.lower().split() if word in self.vocab]
        total_docs = sum(self.class_counts.values())
        vocab_size = len(self.vocab)
        best_class = None
        best_score = float("-inf")
        for cls in self.class_counts:
            score = math.log(self.class_counts[cls] / total_docs)
            for word in words:
                count = self.word_counts[cls].get(word, 0)
                total = self.class_word_totals[cls]
                score += math.log((count + self.smoothing) / (total + self.smoothing * vocab_size))
            if score > best_score:
                best_score = score
                best_class = cls
        return best_class
```

Pour les probabilités de nombre, il est impossible de dire que les probabilités sont inférieures.

### 第 3 步: utiliser le spam dans les données entraînement

```python
train_docs = [
    "win free money now",
    "free lottery ticket winner",
    "claim your prize today free",
    "urgent offer free cash",
    "congratulations you won free",
    "meeting tomorrow at noon",
    "project update attached",
    "can we schedule a call",
    "quarterly report review",
    "lunch on thursday sounds good",
    "team standup notes attached",
    "please review the pull request",
]

train_labels = [
    "spam", "spam", "spam", "spam", "spam",
    "ham", "ham", "ham", "ham", "ham", "ham", "ham",
]

classifier = NaiveBayes()
classifier.train(train_docs, train_labels)

test_messages = [
    "free money waiting for you",
    "meeting rescheduled to friday",
    "you won a free prize",
    "please review the attached report",
]

for msg in test_messages:
    print(f"  '{msg}' -> {classifier.predict(msg)}")
```

### Section 4 步:检查学得的概率(Étapes 4: Inspecter les probabilités apprises)

```python
def show_top_words(classifier, cls, n=5):
    vocab_size = len(classifier.vocab)
    total = classifier.class_word_totals[cls]
    probs = {}
    for word in classifier.vocab:
        count = classifier.word_counts[cls].get(word, 0)
        probs[word] = (count + classifier.smoothing) / (total + classifier.smoothing * vocab_size)
    sorted_words = sorted(probs.items(), key=lambda x: x[1], reverse=True)
    for word, prob in sorted_words[:n]:
        print(f"    {word}: {prob:.4f}")

print("\nTop spam words:")
show_top_words(classifier, "spam")
print("\nTop ham words:")
show_top_words(classifier, "ham")
```

## 实际应用(Utilisez-le)

Le programme de formation de la formation à la formation professionnelle est un outil de formation professionnelle.

```python
from sklearn.feature_extraction.text import CountVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.metrics import classification_report

vectorizer = CountVectorizer()
X_train = vectorizer.fit_transform(train_docs)
clf = MultinomialNB()
clf.fit(X_train, train_labels)

X_test = vectorizer.transform(test_messages)
predictions = clf.predict(X_test)
for msg, pred in zip(test_messages, predictions):
    print(f"  '{msg}' -> {pred}")
```

算法 identique──CountVectorizer  responsable分词和构建词表──MultinomialNB 内部处理平滑和对数概率──你从零编写的版本用40 行实现了同样的功能──

## 交付成果(Envoyez-le)

La catégorie NaiveBayes construite ici présente un processus complet: la probabilité d'estimation des mots, ainsi que la prédiction de l'espace numérique.`code/bayes.py`Le code de base est basé sur Python 标准库,可端到端运行──TypeScript 移植版位于 `code/bayes.ts`, également uniquement en utilisant Node 标准库。

### 共先验(Priors de conjugaison)

Lorsque les premières expériences et les dernières expériences appartiennent au même groupe de distribution, ces premières expériences sont appelées 共先验── ce qui rend les bases de l'actualisation sur les nombres très simples: sans avoir besoin de numérotation, on peut obtenir des résultats finis.

| 似然 | 共轭先验 | 后验 | 示例 |
|-----------|----------------|-----------|---------|
| 伯努利分布（Bernoulli） | $\text{Beta}(a, b)$ | $\text{Beta}(a + \text{successes}, b + \text{failures})$ | 估计硬币正面概率的偏差 |
| 正态分布（Normal，方差已知） | $\text{Normal}(\mu_0, \sigma_0)$ | Normal(weighted mean, smaller variance) | 传感器校准 |
| 泊松分布（Poisson） | $\text{Gamma}(a, b)$ | $\text{Gamma}(a + \text{sum of counts}, b + n)$ | 到达率建模 |
| 多项分布（Multinomial） | $\text{Dirichlet}(\alpha)$ | $\text{Dirichlet}(\alpha + \text{counts})$ | 主题建模、语言模型 |

Ceci est important: il n'y a pas de précédent, vous avez besoin de montage de l'échantillonnage de Monte Carlo) ou de la différence de conclusion de l'inference variationnelle) pour une expérience postérieure approximative.

La distribution de bêta est la plus commune de la pratique.$\text{Beta}(a, b)$Exprimer votre conviction de la probabilité par paramètres, la valeur moyenne est $a/(a+b)$Il y a une autre.$a+b$Je suis un peu plus fort que toi.

                                                                                                                                                                                                                                                              
- $\text{Beta}(1, 1)$= 均分布──你对该参数没有偏见──
- $\text{Beta}(10, 10)$= Le sommet se trouve à 0,5♦
- $\text{Beta}(1, 10)$= 偏向0──你认为参数较小──

更新规则非常简单:

```math
\begin{aligned}
\text{Prior:} \quad & \text{Beta}(a, b) \\
\text{Data:} \quad & s \text{ successes}, f \text{ failures} \\
\text{Posterior:} \quad & \text{Beta}(a + s, b + f)
\end{aligned}
```

Il ne faut pas de poids, pas de prélèvement, il faut juste ajouter.

### 序贯贝叶斯更新(Mettre à jour séquentielle bayésienne)

Le système de l'apprentissage est le système de l'apprentissage en augmentation, sans avoir à refaire toutes les données historiques.

具体例: estimation de l'équité d'une pièce de monnaie

**第 1 天：尚无数据。**
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\text{Beta}(1, 1)$Tu n'as pas de préférence.
- Vérification moyenne: 0,5
- Précédent expérience dans [0, 1]

**第 2 天：观察到 7 次正面、3 次反面。**
$\text{Posterior} = \text{Beta}(1 + 7, 1 + 3) = \text{Beta}(8, 4)$
- 后验平均值:$8/12 = 0.667$
- Les preuves montrent que la monnaie est orientée vers la droite

**第 3 天：又观察到 5 次正面、5 次反面。**
La première est celle d'hier.
$\text{Posterior} = \text{Beta}(8 + 5, 4 + 5) = \text{Beta}(13, 9)$
- 后验平均值:$13/22 = 0.591$
- Les nouvelles données de l'équilibre actuel seront estimées à une position plus proche de 0,5.

```mermaid
graph LR
    A["先验<br/>Beta(1,1)<br/>均值 = 0.50"] -->|"7 次正面，3 次反面"| B["后验 1<br/>Beta(8,4)<br/>均值 = 0.67"]
    B -->|"成为先验"| C["先验 2<br/>Beta(8,4)"]
    C -->|"5 次正面，5 次反面"| D["后验 2<br/>Beta(13,9)<br/>均值 = 0.59"]
```

L'observation de la situation n'est pas importante.$\text{Beta}(1,1)$Encore une fois, 12 fois face à face et 8 fois face à face, et ça va être la même chose.$\text{Beta}(13, 9)$ Les mises à jour et les mises à jour en série sont équivalentes en mathématiques, mais les mises à jour en série ne nécessitent pas de stockage de données originales, et peuvent être prises à chaque étape.

C'est la base de la production de systèmes d'apprentissage en ligne.

### Avec A/B 测试的联系(Connection à A/B Testing)

A/B test est une autre forme d'expression de la théorie de Bayes.

场景: vous êtes en test dans deux versions: A (blue) et B (green),

贝叶斯 A/B 测试:

1. **先验。**Deux versions sont disponibles .$\text{Beta}(1, 1)$Il n'y a pas de préférence.
2. **数据。** version A:1000 fois dans une exposition de 50 fois...  version B:1000 fois dans une exposition de 65 fois...
3. **后验。**
   - A: $\text{Beta}(1 + 50, 1 + 950) = \text{Beta}(51, 951)$ valeur moyenne = 0,051
   - B: $\text{Beta}(1 + 65, 1 + 935) = \text{Beta}(66, 936)$ valeur moyenne = 0,066
4. **决策。**计算 $P(B > A)$, c'est-à-dire que le taux de conversion réel de B est supérieur à la probabilité de A.

解析计算 $P(B > A)$C'est difficile, mais le mode de mont Carlo le rend simple:

```
1. 从 Beta(51, 951) 抽取 100,000 个样本 -> samples_A
2. 从 Beta(66, 936) 抽取 100,000 个样本 -> samples_B
3. P(B > A) = 样本中 B > A 的比例
```

Si $P(B > A) > 0.95$, sur la version B. Si entre 0,05 et 0,95, continuez à collecter les données.$P(B > A) < 0.05$, sur la version A.

Par rapport à la fréquence des cours A/B 测试:
-  obtenir une probabilité directe                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        
-  n'a pas de valeur de différence, ne doit pas nécessairement être contourné  impossible de refuser l'hypothèse originale  pour exprimer
- Vous pouvez toujours voir le résultat sans augmenter le taux de faux positifs.
- Les tests précédents montrent par exemple que le taux de conversion est généralement de 3 à 8%.

| 方面 | 频率学派 A/B | 贝叶斯 A/B |
|--------|----------------|--------------|
| 输出 | p 值 | $P(B > A)$ |
| 解释 | “如果 A=B，这些数据有多出乎意料？” | “B 优于 A 的可能性有多大？” |
| 提前停止 | 增加假阳性 | 可随时安全停止（前提是先验选择恰当且模型设定正确） |
| 先验知识 | 不使用 | 编码为贝塔先验 |
| 决策规则 | $p < 0.05$ | $P(B > A) > \text{threshold}$ |

## 练习(Les exercices)

1. **多次检测。** un patient a été positif à deux tests indépendants  un taux de confirmation à deux tests est de 99%, un taux de maladie à un millier de milliers de personnes  un taux de confirmation à deux tests  un taux de confirmation à deux tests est de 99%.$P(\text{sick})$La première expérience du premier test sera considérée comme la première expérience du second test.

2. **平滑的影响。**Comment le taux de probabilité des mots le plus élevé change-t-il ? Quand un mot apparaît uniquement dans le courrier normal, que se passe-t-il ?

3. **添加特征。**扩展 NaiveBayes 类,除词频外,也将消息长度(短/长) comme caractéristique.$P(\text{short} \mid \text{spam})$et $P(\text{short} \mid \text{ham})$, et les intégrer dans les résultats prévisionnels.

4. **手算 MAP。**给定观测数据 ((10 fois抛硬币中的 7 fois正面), utiliser $\text{Beta}(2,2)$Avant de calculer la probabilité de la carte  estimation,并 avec MLE  estimation$7/10$) Comparer

### 提示(Des conseils)

**练习 1。**调用 `bayes`Une fois obtenue la probabilité de test post-examen de la première fois, la probabilité de test post-examen est réutilisée comme première fois.`sequential_bayes(prior, likelihood, false_positive_rate, 2)`Il faut donner la même valeur, proche de 0,5

**练习 2。**Pour chaque valeur, créer une.`NaiveBayes(smoothing=s)`, sur les mêmes données, et imprimer leurs propres`top_words`◊ Lorsque la valeur de l'écriture est de 0, la probabilité de la présence de mots dans le spam est de 0, donc son nombre n'est pas défini ◊

**练习 3。**Statistique des messages ordinaires et des messages ordinaires, il y a plusieurs articles de courte durée, séparés par le nombre total de messages de chaque catégorie, et`predict`En plus de cette proportion, on examine si les deux probabilités de chaque catégorie sont égales ou non.

**练习 4。**Pour le$\text{Beta}(\alpha, \beta)$La première expérience, la carte  estimation $\frac{h + \alpha - 1}{n + \alpha + \beta - 2}$- Je suis désolé.$h = 7$- Je suis là.$n = 10$, le résultat doit être entre MLE(0.7) et les premières expériences de nombre ((0.5) ⋅

## 关键术语(Conditions clés)

| 术语 | 通俗说法 | 实际含义 |
|------|----------------|----------------------|
| 先验（Prior） | “我的初始猜测” | 观察证据之前的 $P(\text{hypothesis})$。在机器学习中对应正则化项。 |
| 似然（Likelihood） | “数据有多吻合” | $P(\text{evidence} \mid \text{hypothesis})$。在特定假设下，观测数据出现的可能性。 |
| 后验（Posterior） | “我更新后的信念” | $P(\text{hypothesis} \mid \text{evidence})$。先验乘以似然，再归一化。 |
| 证据（Evidence） | “归一化常数” | 所有假设下的 $P(\text{data})$。保证后验之和为 1。 |
| 朴素贝叶斯（Naive Bayes） | “那个简单的文本分类器” | 假设给定类别后特征独立的分类器。即使假设不成立，也能取得良好效果。 |
| 拉普拉斯平滑（Laplace Smoothing） | “加一平滑” | 给每个特征添加一个小计数，防止未见数据导致零概率。 |
| 最大似然估计（MLE） | “直接用频率” | 选择最大化 $P(\text{data} \mid \text{parameters})$ 的参数。没有先验，数据少时可能过拟合。 |
| 最大后验估计（MAP） | “带先验的 MLE” | 选择最大化 $P(\text{data} \mid \text{parameters}) \cdot P(\text{parameters})$ 的参数，等价于正则化 MLE。 |
| 对数概率（Log-probability） | “在对数空间中计算” | 用 $\log(P)$ 代替 $P$，避免许多小数相乘时浮点下溢。 |
| 假阳性（False Positive） | “误报” | 检测为阳性，但真实状态为阴性。它是基础概率谬误的成因。 |

## 延伸阅读(Profondir la lecture)

- [3Blue1Brown：贝叶斯定理](https://www.youtube.com/watch?v=HZGCoVF3YvM)- Expliquer avec des exemples de tests médicaux
- [Stanford CS229：生成式学习算法](https://cs229.stanford.edu/main_notes.pdf)- la relation de la société à la société
- [Think Bayes（贝叶斯思维）](https://greenteapress.com/wp/think-bayes/)- avec Python code de la bibliothèque statistique
- [scikit-learn 朴素贝叶斯](https://scikit-learn.org/stable/modules/naive_bayes.html)- réalisation de la production et des situations d'utilisation de différentes variantes
