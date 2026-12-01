# 朴素贝叶斯 (Naive Bayes)

> Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-Pure-P

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 01–07 课：分类、贝叶斯定理（Classification, Bayes' Theorem）
**Time:** 约 75 分钟

## Objectivos de aprendizagem)

- Desde zero realizando带拉普拉斯平滑 (Laplace Smoothing) de multi-jeo式朴素贝叶斯 (Multinomial Naive Bayes), para uso em textos
- Explicar a simples suposição de independência por que não é matematicamente válida, mas pode produzir uma ordem de classes correta na prática
- Comparar vários tipos de variações, para determinar o tipo de variável adequado
- Em alta dimensão rara data comparado simples Bayesian com logical regression (Logistic Regression), explicar entre os parâmetros

## 问题(O problema)

Você precisa de um texto dividido em categorias: classificar o correio em lixo e correio normal, classificar os comentários dos clientes em positivos e negativos, distribuir o trabalho em diferentes categorias. Você tem milhares de características, cada palavra em relação a uma, mas os dados de treinamento são limitados.

A maioria dos classificadores aqui encontrará dificuldades. O regresso lógico precisa de um modelo suficiente para estimar com confiança milhares de pesos.

O simples Bayes pode ser tratado. Ele faz uma suposição matematicamente errada: depois de uma determinada classe, as características são independentes umas das outras, mas ainda pode ser superado por modelos mais inteligentes em textos, especialmente em treinos mais pequenos. Ele só precisa atravessar os dados uma vez que o treinamento pode ser concluído, pode se expandir para milhões de características, também pode produzir estimativas de probabilidade, embora as suposições de independência geralmente tornem as probabilidades mais difíceis.

Compreender as hipóteses erradas por que podem trazer boas previsões, fará você aprender um princípio fundamental da aprendizagem de máquina: o melhor modelo não é o modelo mais correto, mas sim o modelo com a melhor diferença de peso para os seus dados.

## 核心概念 (O conceito)

### 贝叶斯定理速览 ((Teorema de Bayes, Review rápido)

贝叶斯定理将条件概率反转:

```math
P(\text{class} \mid \text{features}) = \frac{P(\text{features} \mid \text{class}) \cdot P(\text{class})}{P(\text{features})}
```

Nós precisamos de`P(class | features)`, isto é, em termos de dados de arquivos, os arquivos pertencem a uma categoria de probabilidade.
- `P(features | class)`: ver estas palavras em este tipo de arquivo parece mesmo (probablemente)
- `P(class)`Categoria:Previous probabilidade (Previous), por exemplo, em geral em lixo
- `P(features)`Evidências), para todas as categorias são iguais, portanto, a comparação pode ser ignorada

`P(class | features)`A melhor classe de vitória.

### 朴素独立性假设 (a suposição ingênua de independência)

精确计算 `P(features | class)`需要估计所有特征共同出现的联合概率──若词表含10,000词,需要估计覆盖$2^{10{,}000}$A distribuição de variedades é impossível.

朴素假设是:给定类别后,每个特征都条件独立 (Conditionally Independent)

```math
P(w_1, w_2, \ldots, w_n \mid \text{class}) = P(w_1 \mid \text{class}) \cdot P(w_2 \mid \text{class}) \cdots P(w_n \mid \text{class})
```

Não se estima mais uma distribuição conjunta de impossível tratamento, mas se estima.$n$个简单单特征分布, cada um só precisa ser contado.

Esta hipótese é obviamente contrária. Em qualquer documento, as máquinas e o aprendizado não são independentes. Mas as categorias não precisam de uma estimativa de probabilidade correta, mas precisam de uma classificação correta: qual é a maior probabilidade de classes.

### Por que ainda funciona?

Há três razões:

1. **排序比校准更重要。**A classificação só precisa de classificação de primeira classe.$P(\text{spam}) = 0.99999$Não precisamos de probabilidade certa, precisamos apenas de vencedores certos.

2. **高偏差、低方差。**A hipótese de independência é uma forte premissa, que impede a complicação do modelo, impedindo a sobreadaptação. Quando o treinamento é limitado, um modelo ligeiramente diferenciado mas estável, vence o modelo de teoria correta mas extremamente instável.

3. **特征冗余会抵消。** Related Features Provide Redundant Evidence,分类器会重复计数, mas para classes certas também irá重复计数. Semachine和learning总是出现, ambos são para classes técnicas科技提供证据──朴素贝叶斯NB) calculado duas vezes, mas também para classes certas calcularam duas vezes.

Há também uma quarta razão prática: simples Bayes é muito rápido. O treino só precisa atravessar uma frequência estatística de dados, a previsão é apenas uma multiplicidade de matrizes, em poucos segundos você pode treinar em um milhão de artigos. Essa velocidade permite que você tente mais características, execute mais experiências.

### 逐步推导数学过程(A Matemática Passo a Passo)

Vamos ver um exemplo específico. Suponhamos que haja duas categorias: spam de lixo e não-spam.

訓練資料:
- 垃垃邮提及免费80次、钱60次、会议10次,共 150 个词
- O que é que é o "comércio de mercadorias"?
- 40% dos correio são lixo, 60% são correio normal.

 Adotar                                                                                                                                                                                                                                                             $\alpha=1$):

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

Novo post contém 2 vezes gratuito, 1 vez dinheiro, 0 vezes reunião.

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

O uso de lixo em grande número de vezes foi um forte sinal de apoio ao lixo.$0 \cdot \log P$ Em muitos projetos simples, as palavras não aparecem sem efeito; a falta de palavras é evidente.

### 三种变体(Três Variantes)

Há três formas, cada uma para a outra.`P(feature | class)`É diferente.

#### 多项式朴素贝叶斯 (Multinomial Naive Bayes)

Classificar cada característica como um modelo, mais adequado para o conteúdo de dados de frequência ou valor TF-IDF para a característica.

```math
P(\text{word}_i \mid \text{class}) = \frac{\text{count of } \text{word}_i \text{ in class} + \alpha}{\text{total words in class} + \alpha \cdot \text{vocab\_size}}
```

`alpha`É um parâmetro de planeamento de labras, que é o principal poder do texto.

#### 高斯朴素贝叶斯 (Gaussian Naive Bayes)

Capacitará cada característica para a distribuição normal, mais adequada para a continuidade das características.

```math
P(x_i \mid \text{class}) = \frac{1}{\sqrt{2 \pi \cdot \text{var}}} \cdot \exp\left(-\frac{(x_i - \text{mean})^2}{2 \cdot \text{var}}\right)
```

Cada categoria tem seu próprio valor médio e diferença. Se os caracteres forem realmente distribuídos em cada categoria, o efeito será bom.

#### 伯努利朴素贝叶斯 (Bernoulli Naive Bayes)

Classificar cada característica em valor de 2o, indicando a existência ou ausência, mais adequada para um texto curto ou um valor de 2o.

```math
P(\text{word}_i \mid \text{class}) = \frac{\text{docs in class containing } \text{word}_i + \alpha}{\text{total docs in class} + 2 \alpha}
```

Diferentemente de variantes multi-políticas, os variantes de Bernuli explicitamente consideram a punição que uma palavra não surge traz. Se o "free" normalmente aparece no spam, mas não aparece neste email, o modelo de Bernuli considerará isso como uma prova de oposição ao spam.

### Diferentes variações de tempo de uso (quando usar cada variante)

| 变体 | 特征类型 | 最适合 | 示例 |
|---------|-------------|----------|---------|
| 多项式（Multinomial） | 计数或频率 | 文本分类、词袋（Bag-of-Words） | 垃圾邮件、主题分类 |
| 高斯（Gaussian） | 连续值 | 特征近似正态的表格数据 | 鸢尾花分类、传感器数据 |
| 伯努利（Bernoulli） | 二元值（0/1） | 短文本、二元特征向量 | 垃圾短信、出现与否特征 |

### 拉普拉斯平滑 (Laplace Smoothing)

Se uma palavra aparecer em dados de teste, mas nunca aparecer em dados de treinamento de uma categoria, o que acontece?

Não é fácil.`P(word | class) = 0/N = 0`◊ multiplicado num zero `P(class | features) = 0`, independentemente de outras evidências terem mais força. Uma única palavra invisível destruirá toda a previsão, mesmo que haja uma grande quantidade de evidências a favor dessa categoria.

Rapra-s e-mail para cada conta de características aumentar um pequeno conta`alpha`, normalmente para 1:

```math
P(\text{word}_i \mid \text{class}) = \frac{\text{count}(\text{word}_i, \text{class}) + \alpha}{\text{total\_words\_in\_class} + \alpha \cdot \text{vocab\_size}}
```

$\alpha=1$时, cada palavra pelo menos tem uma pequena probabilidade. Testing e-mail aparecem discombobulate(使困惑) não deixar de fazer o lixo e-mail probabilidade para zero.

Alfa maior significa mais forte, mais uniforme, mais distribuído; alfa menor indica modelo mais confiante em dados.

Influência do alfa:

| Alpha | 影响 | 适用情况 |
|-------|--------|-------------|
| 0.001 | 几乎不平滑，信任数据 | 训练集很大，预计没有未见特征 |
| 0.1 | 轻度平滑 | 大训练集 |
| 1.0 | 标准拉普拉斯平滑 | 默认起点 |
| 10.0 | 强平滑，使分布平坦 | 训练集很小，预计有很多未见特征 |

### À numeração espacial calculação (Log-Space Computation)

Se se multiplicasse a probabilidade de centenas de pontos menores que 1, isso causará o fluxo de pontos abaixo de 1 (Floating Point Underflow).

), a solução é o trabalho em número de espaços, que irá transformar a probabilidade em número de números adicionados:

```math
\log P(\text{class} \mid x_1, x_2, \ldots, x_n) = \log P(\text{class}) + \sum_i \log P(x_i \mid \text{class})
```

Assim, a previsão se transforma em ponto:

```
log_scores = X @ log_feature_probs.T + log_class_priors
prediction = argmax(log_scores)
```

A matriz multiplicadora é a razão pela qual a previsão de Bayes é tão rápida: ela executa a mesma operação com o modelo linear de uma única camada.

### 朴素贝叶斯与逻辑归归(Naive Bayes vs. Regressão Logística)

Os dois são utilizados como classificadores de texto, a diferença está na construção de objetos.

| 方面 | 朴素贝叶斯（Naive Bayes） | 逻辑回归（Logistic Regression） |
|--------|------------|-------------------|
| 类型 | 生成式，建模 $P(X \mid Y){}$ | 判别式，建模 $P(Y \mid X){}$ |
| 训练 | 统计频率 | 优化损失函数 |
| 小数据 | 更好，强先验有帮助 | 更差，数据不足以估计权重 |
| 大数据 | 更差，错误假设造成损害 | 更好，边界灵活 |
| 特征 | 假设独立 | 处理相关性 |
| 速度 | 单次遍历，很快 | 迭代优化 |
| 校准 | 概率较差 | 概率较好 |

经验法则: From Simple Bayesian Beginning. Se os dados forem suficientes e os desempenhos forem suficientes, o utilizador deve voltar a usar a lógica.

### 分类流水线(Classificação do gasoduto)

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

Na prática, nós calculamos em relação ao espaço numérico para evitar o sub-povo. Não multiplicamos muitas probabilidades pequenas, mas as multiplicamos em relação ao número:

```math
\log P(\text{class} \mid \text{features}) = \log P(\text{class}) + \sum_i \log P(\text{feature}_i \mid \text{class})
```

```figure
naive-bayes
```

## 动手实现(Construir)

`code/naive_bayes.py`中的代码从零实现 MultinomialNB 和 GaussianNB。

### 多项式朴素贝叶斯 (MultinomialNB)

Desde zero realizando os passos:

1. **fit(X, y)**Para cada categoria estatística, adicionar a rapra-spaivagem, calcular a probabilidade de número, conservar a classificação anterior, ou seja, a taxa de frequência da categoria.

2. **predict_log_proba(X)**Para cada amostra, para todas as categorias$\log P(\text{class})$Adição$\log P(\text{feature}_i \mid \text{class})$之和──这是矩阵乘法:X @ log_probs.T + log_priors──

3. **predict(X)**: Retorno à categoria de maior probabilidade numérica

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

O que é importante é que, depois de o planejamento ser feito, o pré-projeto seja apenas um planejamento multiplicado.

### 高斯朴素贝叶斯 (GaussianNB)

Para a continuidade das características, estimar a média e a diferença de cada categoria de características:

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

预测 usando os diferentes caracteres da alta probabilidade densidade função ((Gaussian PDF), re-transcender caracteres de forma multiplicada, em um espaço numérico em um espaço em forma aumentada.

### 演示:文本分类(Demo: Classificação do texto)

代码生成模拟两类文章的合成词袋数据:科技文章与体育文章──cada classe tem diferentes palavras frequência distribuição,MultinomialNB 使用词计数分类──

合成数据的构造如下:创建 200 个词,即特征列──第 039 个词在科技文章中高频、体育文章中低频;第 80119 个词在体育文章中高频、科技文章中低频;第 4079 个词在两类中均为中等频率── assim simula a realidade: alguns termos são fortes类指示, outros são apenas ruídos──

### 演示:连续特征(Demo: Continuos recursos)

Codificação de dados similares a Iris, contendo 3 categorias, 4 características e altos ︎ GaussianNB utiliza cada classe de média e quadrada diferença. Cada classe tem diferentes centros (~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~ ~

代码还演示:
- **平滑比较：**Utilize diferentes alfa trenagem MultinomialNB, demonstrar o impacto da intensidade de planeamento sobre a taxa de precisão.
- **训练规模实验：**Quando os dados de treinamento aumentam de 20 para 1600 amostras, a taxa de precisão da NB pode melhorar.
- **混淆矩阵（Confusion Matrix）：**Por meio de diferentes categorias de precisão, recompração e F1

### 预测速度(Velocidade de previsão)

O que é que é que é?$n$- Não, não.$d$个特征和                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         $k$个类别:
- MultinomialNB: uma vez矩阵乘法 $(n \times d) \mathbin{@} (d \times k) = O(n \cdot d \cdot k)$
- GaussianNB:$n \cdot k$Próximo post PDF 计算, cada vez $d$个特征 = $O(n \cdot d \cdot k)$

Os dois são de complexidade linear em relação a cada dimensão. Em comparação, o KNN precisa calcular até a distância de todos os pontos de treinamento, usando o SVM do núcleo RBF, precisa calcular todas as funções nucleares de força.

## 实际应用(Use It)

Usando o sklearn, duas variantes podem ser criadas:

```python
from sklearn.naive_bayes import GaussianNB, MultinomialNB

gnb = GaussianNB()
gnb.fit(X_train, y_train)
print(f"GaussianNB accuracy: {gnb.score(X_test, y_test):.3f}")

mnb = MultinomialNB(alpha=1.0)
mnb.fit(X_train_counts, y_train)
print(f"MultinomialNB accuracy: {mnb.score(X_test_counts, y_test):.3f}")
```

Utilize shoparn  fazer texto分类:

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

`naive_bayes.py`O código central é comparado a partir de zero em dados iguais com o do sklearn, para verificar a sua veracidade.

### TF-IDF &gt;Poice Bayes&gt;

O número de palavras em cada palavra dá o mesmo peso em cada aparição. Mas as palavras comuns em cada classe são frequentemente apresentadas, não trazendo informações.

```python
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import Pipeline

text_clf = Pipeline([
    ("tfidf", TfidfVectorizer()),
    ("classifier", MultinomialNB(alpha=0.1)),
])
```

TF-IDF valor não negativo, portanto, aplicável a MultinomialNB──TF-IDF + MultinomialNB é uma das linhas-chave mais fortes do texto, em um conjunto de dados com menos de 10.000 modelos de treinamento.

### Utilizado em breve (BernoulliNB para Curto-Texto)

Para o seu texto, o BernouliNB pode ser superior ao MultinomialNB.

```python
from sklearn.naive_bayes import BernoulliNB
from sklearn.feature_extraction.text import CountVectorizer

text_clf = Pipeline([
    ("vectorizer", CountVectorizer(binary=True)),
    ("classifier", BernoulliNB(alpha=1.0)),
])
```

CountVectorizer `binary=True`标志将所有计数转换为0/1──不设置它,BernoulliNB 仍然可运行,但看到的是并非为其设计的计数数据──

### 校准朴素贝叶斯概率(Calibração NB Probabilidades)

NB                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $P(\text{spam}) = 0.95$时, a probabilidade real pode ser de apenas 0,7... Se for necessário uma estimativa de probabilidade confiável, por exemplo, definir valores ou combinar com outros modelos, pode-se usar o Classificador Calibrado CV de sklearn:

```python
from sklearn.calibration import CalibratedClassifierCV

calibrated_nb = CalibratedClassifierCV(MultinomialNB(), cv=5, method="sigmoid")
calibrated_nb.fit(X_train, y_train)
proba = calibrated_nb.predict_proba(X_test)
```

Ele através de um teste de intervalo de logística de regresso a partir da pontuação original do NB, a probabilidade de obter mais perto da frequência de classe real.

### 常见陷(Comum Gotchas)

1. **负特征值。**MultimônimoNB  requer características não negativas. Se existirem valores negativos, por exemplo, TF-IDF ou características padronizadas sob certas configurações, deve ser modificado para usar GaussianNB, ou para usar as características de forma normal.

2. **零方差特征。**GaussianNB deve ser separado de diferença. Se uma característica em um tipo de diferença de diferença de zero, ou seja, todos os valores são iguais, a probabilidade calculada vai falhar.

3. **类别不平衡。**Se 99% dos correio são correio normal, primeiro.$P(\text{not-spam}) = 0.99$会强到压倒似然证证── pode ser manualmente definido classe anterior, ou usar o 参数 de classe_prior do sklearn──

4. **特征缩放。**MultinomialNB  baseado em contabilidade, não precisa de encolhimento; GaussianNB  estimativa de cada característica da estatística, nem precisa de encolhimento.

## 交付成果(Enviá-lo)

本课产出:
- `outputs/skill-naive-bayes-chooser.md`: seleccion合适 NB 变体的决策技能
- `code/naive_bayes.py`Comparar: desde zero a realização do MultinomialNB com o GaussianNB,并与 sklearn

### 朴素贝叶斯何时失效 (Quando o ingênuo Bayes falha)

Quando a hipótese de independência resulta em errores de classificação, não apenas em errores de probabilidade, NB vai falhar.

1. **强特征交互。**Se a classe depender da combinação de dois traços, e não de qualquer traço único, por exemplo, o modelo de anomalia ou XOR, NB vai ficar completamente perdido.

2. **高度相关且证据相反的特征。**Se a característica A indica o lixo, a característica B indica o lixo normal, mas A e B estão totalmente relacionados, na realidade são todos iguais, NB, apenas em locais sem conflito, vêem evidências de conflito.

3. **非常大的训练集。**Quando dados são suficientes, o regresso lógico e o modelo de determinação podem ser aprendidos até as fronteiras da decisão real, superando NB.

Na prática, estes modelos de falha são muito raros em textos de classe. Os erros causados por várias características individuais, fracas, suposições de independência, são muitas vezes mutuamente resgatados.

## 练习(Exercícios)

1. **平滑实验。**Em dados de texto, usar alfa para 0.01、0.1、1.0、10.0 e 100.0  Treinamento MultinomialNB── desenhar a taxa de precisão com a curva de variação do alfa, onde o desempenho atinge o pico?

2. **特征独立性检验。**select a real textbook data collection, escolha duas palavras claramente relacionadas, por exemplo machine和learning──计算 $P(\text{word}_1 \mid \text{class}) \cdot P(\text{word}_2 \mid \text{class})$,$P(\text{word}_1 \text{ AND } \text{word}_2 \mid \text{class})$Comparar: Há grandes erros na hipótese de independência?

3. **伯努利实现。**扩展代码,加入 BernoulliNB 类──将词袋转换为二元形式,表示出现或缺席,在文本数据上与多边数的NB比较准确率──伯努利何时获胜?

4. **NB 与逻辑回归。**Em dados de texto, os dois treinamentos, de 100 modelos de treinamento aumentaram gradualmente para 10.000.

5. **垃圾邮件过滤器。**构建完整分类器:对原始邮件文本分词、构建词表、创建词袋特征、训练 MultinomialNB, usar a avaliação da precisão e da taxa de convocação, e não apenas a precisão.

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [scikit-learn 朴素贝叶斯文档（Naive Bayes Docs）](https://scikit-learn.org/stable/modules/naive_bayes.html): 三种变体及数学细节: três variações e três variações matemáticas
- [McCallum 与 Nigam：朴素贝叶斯文本分类事件模型比较（A Comparison of Event Models for Naive Bayes Text Classification，1998）](https://www.cs.cmu.edu/~knigam/papers/multinomial-aaaiws98.pdf)Comparar: Multicolor com o modelo clássico de texto de Bernuli
- [Rennie 等：应对朴素贝叶斯文本分类器的不良假设（Tackling the Poor Assumptions of Naive Bayes Text Classifiers，2003）](https://people.csail.mit.edu/jrennie/papers/icml03-nb.pdf): para o texto NB 改进
- [Ng 与 Jordan：论判别式与生成式分类器（On Discriminative vs. Generative Classifiers，2001）](https://ai.stanford.edu/~ang/papers/nips01-discriminativegenerative.pdf)Prova: NB em menor dados abaixo do que o logico regresso recebido  mais rápido
