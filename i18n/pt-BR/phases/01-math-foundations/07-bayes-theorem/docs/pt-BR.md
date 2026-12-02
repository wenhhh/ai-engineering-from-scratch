# 贝叶斯定理(Teorema de Bayes)

> 概率 descreve a sua expectativa; teorema de Beilles descreve como você aprende a partir de novas informações.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 06 课（概率基础）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

-  aplicação da teoria da base, da probabilidade de cálculo de antecedentes e de evidências
- Desde zero construção simples Bayes (Naive Bayes) (textbook)
- Comparar a maior estimativa de probabilidade (MLE) com a maior estimativa de experiência (MAP), explicar o MAP  como se deve a L2
- Utilize Beta-Binomial) 共先验实现序贯贝叶斯更新, usada em A/B 测试

## 问题(O problema)

A taxa de precisão de um exame médico é de 99%... o seu resultado é positivo... qual é a probabilidade de você realmente estar doente?

A maioria das pessoas dirá que 99%... a resposta real depende da prevalência dessa doença... se apenas 1 em cada 10.000 pessoas tiverem doença, a probabilidade de resultado positivo para a resposta é de apenas 1%... o restante 99% dos resultados positivos são de um erro de saúde.

Não é um processo de mudança mental, mas sim uma teoria de Bayes. Todos os filtros de lixo, sistemas de diagnóstico médico e modelos de aprendizagem de máquina de quantificação de incerteza usam essa teoria: de uma crença surgir, observar a prova, e depois renovar a crença.

Não compreender isso em termos de construção de sistemas de aprendizagem de máquina, levará a uma interpretação errada do modelo de saída, configuração de valores impróprios, e entrega previsões de confiança excessiva.

## 概念(O conceito)

### De probabilidade conjunta para Bayes)

第 06 课已经介绍, condições概率为:

```math
P(A \mid B) = \frac{P(A \text{ and } B)}{P(B)}
```

Para a sua definição:

```math
P(B \mid A) = \frac{P(A \text{ and } B)}{P(A)}
```

Dois expressões têm moléculas idênticas:$P(A \text{ and } B)$❖ para os fazer, reorganizar:

```math
\begin{aligned}
P(A \text{ and } B) &= P(A \mid B) \cdot P(B) = P(B \mid A) \cdot P(A) \\[4pt]
&\text{Therefore:} \\[4pt]
P(A \mid B) &= \frac{P(B \mid A) \cdot P(A)}{P(B)}
\end{aligned}
```

É o teorema de Bayes: quatro quantidades, um equação.

### Quatro partes (quatro partes)

| 部分 | 名称 | 含义 |
|------|------|---------------|
| $P(A \mid B)$ | 后验（Posterior） | 观察证据 $B$ 后，对 $A$ 更新后的信念 |
| $P(B \mid A)$ | 似然（Likelihood） | 如果 $A$ 为真，证据 $B$ 出现的可能性 |
| $P(A)$ | 先验（Prior） | 观察任何证据之前，对 $A$ 的信念 |
| $P(B)$ | 证据（Evidence） | 在所有可能情况下观察到 $B$ 的总概率 |

证项 $P(B)$起归一化作用── pode ser usado para desenvolver a fórmula da probabilidade:

```math
P(B) = P(B \mid A) \cdot P(A) + P(B \mid \text{not } A) \cdot P(\text{not } A)
```

### 医学检测示例 (exemplo de teste médico)

 1 pessoa em cada 10.000 pessoas é afetada por uma doença.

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

Não é de 1%. Quando a doença é rara, mesmo que o teste seja preciso, os resultados positivos são também falsos.

### 垃垃圾邮件过示例(Filtro de spam exemplo)

Você recebeu um e-mail com a palavra "loteria"?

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

Uma palavra sobre a probabilidade de 30%   levou a 95,5% ⋅ real lixo de correio filtrado simultaneamente para centenas de palavras aplicadas ⋅ método.

### 朴素贝叶斯: independência假设 (Naive Bayes: pressuposição de independência)

O método é amplamente utilizado para definir a sua função de um grupo de características.

```math
P(\text{class} \mid \text{feature}_1, \text{feature}_2, \ldots, \text{feature}_n) = \frac{P(\text{class}) \cdot P(\text{feature}_1 \mid \text{class}) \cdot P(\text{feature}_2 \mid \text{class}) \cdots P(\text{feature}_n \mid \text{class})}{P(\text{feature}_1, \text{feature}_2, \ldots, \text{feature}_n)}
```

朴素指的就是独立性假设──文本中词语的出现并不独立("New"与"York" 相关)── mas esta hipótese resulta de forma extraordinária na prática, pois a classificação só precisa de classificação, sem necessariamente produzir probabilidades de classificação posterior──

Como todas as classes de divisões são iguais, pode-se ignorar a divisão, apenas comparar moléculas:

```math
\text{score}(\text{class}) = P(\text{class}) \cdot \prod_i P(\text{feature}_i \mid \text{class})
```

选择得分最高的类别──

### Maximum似然估计 (estimação máxima de probabilidade, MLE)

Como obter dados de treinamento$P(\text{feature} \mid \text{class})$O número é de...

```math
P(\text{"free"} \mid \text{spam}) = \frac{\text{number of spam emails containing "free"}}{\text{total spam emails}}
```

É o MLE: selecionar para fazer os parâmetros de dados de observação mais possíveis.

 problema é: se uma palavra nunca aparecer no treinamento lixo, MLE vai dar-lhe probabilidade zero.

```math
P(\text{word} \mid \text{class}) = \frac{\text{count}(\text{word}, \text{class}) + 1}{\text{total\_words\_in\_class} + \text{vocabulary\_size}}
```

∆a cada número mais 1, assegura-te de que não há probabilidade de zero.

Em todas as instruções, todas as palavras que não apareceram não estão em todas as instruções.`predict`Vou saltar por cima dele, porque não dá nenhuma prova de duas categorias.

### Maximum a posteriori, MAP)

MLE 问: quais são os parametros que podem ser maximizados ?$P(\text{data} \mid \text{parameters})$- Não .

MAP 问: quais são os elementos que podem ser maximizados $P(\text{parameters} \mid \text{data})$- Não .

De acordo com a teoria de Bayes:

```math
P(\text{parameters} \mid \text{data}) \propto P(\text{data} \mid \text{parameters}) \cdot P(\text{parameters})
```

MAP para os parâmetros em si se inscrever em prejuízo. Se você acha que os parâmetros devem ser menores, use a pena para expressar a prejuízo de um valor numérico maior.

| 估计方法 | 优化目标 | 机器学习中的对应方法 |
|------------|-----------|---------------|
| MLE | $P(\text{data} \mid \text{params})$ | 不带正则化的训练 |
| MAP | $P(\text{data} \mid \text{params}) \cdot P(\text{params})$ | L2 / L1 正则化 |

### 贝叶斯学派与频率学派:实践差异 (Baiês vs. frequentista: a diferença prática)

频率学派(Frequentist)将参数视为固定的未知量──他们问: Se repetir esta experiência muitas vezes, o que acontecerá?

贝叶斯学派 (Bayesian) Usar para representar os parâmetros distribuídos.

Quando se construem sistemas de aprendizagem de máquina, as diferenças reais entre os dois são as seguintes:

| 方面 | 频率学派 | 贝叶斯学派 |
|--------|-------------|----------|
| 输出 | 点估计 | 数值上的分布 |
| 不确定性 | 置信区间（Confidence Interval，针对过程） | 可信区间（Credible Interval，针对参数） |
| 小样本数据 | 可能过拟合 | 先验起正则化作用 |
| 计算 | 通常更快 | 常需要采样（马尔可夫链蒙特卡洛，Markov Chain Monte Carlo，MCMC） |

A maioria dos meios de aprendizagem em ambiente de produção adota métodos de aprendizagem de frequência (SGD, ponto estimativa) e quando você precisa de uma incerteza de classificação (medicina), segurança e sistemas de segurança (sistema de segurança), ou falta de dados (uma pequena quantidade de aprendizagem, iniciação a frio), o método de aprendizagem pode ter mais vantagens.

### 贝叶斯思维为何对机器学习重要 (Por que o pensamento bayesiano é importante para o ML)

Esta ligação não é apenas um tipo:

**先验就是正则化。**O peso do peso é elevado para o valor L2 normalizado, o peso do peso é elevado para o valor L1 simplificado.

**后验表示不确定性。**A probabilidade de uma única previsão não pode dizer-lhe o modelo tem uma grande clareza sobre essa estimativa.$P(\text{spam})$Entre 0,8 a 0,95 

**贝叶斯更新就是在线学习。**O que acontece hoje torna-se o que acontece amanhã. Quando o modelo vê novos dados, aumenta a sua crença, sem ter de se re-entrenar a partir de zero.

**模型比较也是贝叶斯式的。**贝叶斯信息准则 (BIC) 边缘似然 (Marginal Probabilidade) 和贝叶斯因子 (Bays Factor) são usados para fazer escolha entre modelos, evitando também o over-adaptation.

```figure
bayes-update
```

## 动手实现(Construir)

### 第 1 步:贝叶斯定理函数(Passo 1: Função do teorema de Bayes)

```python
def bayes(prior, likelihood, false_positive_rate):
    evidence = likelihood * prior + false_positive_rate * (1 - prior)
    posterior = likelihood * prior / evidence
    return posterior

result = bayes(prior=0.0001, likelihood=0.99, false_positive_rate=0.01)
print(f"P(sick|positive) = {result:.4f}")
```

### 第 2 步:朴素贝叶斯分类器(Passo 2: Naive Bayes classifier)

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

Para evitar a probabilidade numérica de cair. Muitas probabilidades pequenas multiplicadas, o resultado será pequeno até que o número de pontos de sobreposição não seja expresso.

### 第 3 步:用垃圾邮件数据训练(Passo 3: Treinar dados de spam)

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

### 第 4 步:检查学得的概率(Passo 4: Inspecionar as probabilidades aprendidas)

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

## 实际应用(Use It)

O aprendizado de aprendizagem pode ser utilizado para a realização de simples conceitos:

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

算法相同──CountVectorizer 负责分词和构建词表──MultinomialNB 内部处理平滑和对数概率──你从零编写的版本用40 行实现了同样的功能──

## 交付成果(Enviá-lo)

A classe NaiveBayes construída aqui mostra um processo completo:分词、带拉普拉斯平滑的概率估算, bem como a previsão numérica do espaço.`code/bayes.py`O código do meio depende apenas do Python standards库, pode ser executado até o fim.`code/bayes.ts`, igualmente apenas usar Node 标准库──

### 共先验(Conjugate Prior)

Quando o primeiro e o segundo pertencem ao mesmo grupo distribuído, esse primeiro é chamado de 共先验── o que torna o bágio muito simples em um número: não é necessário um número de valores, é possível obter um segundo resultado.

| 似然 | 共轭先验 | 后验 | 示例 |
|-----------|----------------|-----------|---------|
| 伯努利分布（Bernoulli） | $\text{Beta}(a, b)$ | $\text{Beta}(a + \text{successes}, b + \text{failures})$ | 估计硬币正面概率的偏差 |
| 正态分布（Normal，方差已知） | $\text{Normal}(\mu_0, \sigma_0)$ | Normal(weighted mean, smaller variance) | 传感器校准 |
| 泊松分布（Poisson） | $\text{Gamma}(a, b)$ | $\text{Gamma}(a + \text{sum of counts}, b + n)$ | 到达率建模 |
| 多项分布（Multinomial） | $\text{Dirichlet}(\alpha)$ | $\text{Dirichlet}(\alpha + \text{counts})$ | 主题建模、语言模型 |

É importante: não há experiência anterior, você precisa de um modelo de Monte Carlo) ou de uma inferência variável) para uma experiência posterior próxima.

贝塔分布 (Beta Distribuição) é a mais comum de todos os tipos de experiências em prática.$\text{Beta}(a, b)$Expressa sua crença no parâmetro da probabilidade, o valor médio é $a/(a+b)$- Não.$a+b$越大, distribuição, concentração

贝塔先验的特殊情况:
- $\text{Beta}(1, 1)$= 均分布──你对该参数没有偏见──
- $\text{Beta}(10, 10)$= 峰值位于 0.5──你坚信参数接近0.5──
- $\text{Beta}(1, 10)$= 偏向0──你认为参数较小──

更新规则非常简单:

```math
\begin{aligned}
\text{Prior:} \quad & \text{Beta}(a, b) \\
\text{Data:} \quad & s \text{ successes}, f \text{ failures} \\
\text{Posterior:} \quad & \text{Beta}(a + s, b + f)
\end{aligned}
```

Não precisa de dinheiro, não precisa de amostra, só precisa de adição.

### 序贯贝叶斯更新(Sequenciais atualizações bayesianas)

O sistema real é o processo de aprendizagem em crescimento, sem necessidade de re-processar todos os dados históricos.

具体例:估计一枚硬币是否公平──

**第 1 天：尚无数据。**
                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\text{Beta}(1, 1)$Não tens preferências.
- Preço de avaliação: 0,5
- Precedência em [0, 1] 上平坦

**第 2 天：观察到 7 次正面、3 次反面。**
$\text{Posterior} = \text{Beta}(1 + 7, 1 + 3) = \text{Beta}(8, 4)$
- 后验平均值:$8/12 = 0.667$
- Evidências mostram que a moeda está em direcção à direita

**第 3 天：又观察到 5 次正面、5 次反面。**
Terá o passado de ontem como o passado de hoje.
$\text{Posterior} = \text{Beta}(8 + 5, 4 + 5) = \text{Beta}(13, 9)$
- 后验平均值:$13/22 = 0.591$
- Os novos dados de contrabalanço serão estimados para voltar mais perto de 0,5 posição .

```mermaid
graph LR
    A["先验<br/>Beta(1,1)<br/>均值 = 0.50"] -->|"7 次正面，3 次反面"| B["后验 1<br/>Beta(8,4)<br/>均值 = 0.67"]
    B -->|"成为先验"| C["先验 2<br/>Beta(8,4)"]
    C -->|"5 次正面，5 次反面"| D["后验 2<br/>Beta(13,9)<br/>均值 = 0.59"]
```

观测顺序 não é importante.$\text{Beta}(1,1)$E depois, uma vez, todas as 12 vezes, e 8 vezes, e eu vou ter o mesmo.$\text{Beta}(13, 9)$ A atualização de massa e de massa são equivalentes em termos matemáticos, mas a atualização de massa não requer o armazenamento de dados originais, e pode ser tomada em cada etapa.

É a base da produção de sistemas de aprendizagem em linha.

### Com A/B 测试的联系(Conecção ao A/B Testing)

A/B 测试 é uma outra forma de expressão do teorema de Bayes.

场景: você está em teste em duas cores, versão A (B) e versão B (B) e verão verde (B).

贝叶斯 A/B 测试:

1. **先验。**Duas versões estão disponíveis .$\text{Beta}(1, 1)$Não há preferências.
2. **数据。** Edição A:1000 vezes mostra 50 vezes clique.
3. **后验。**
   - A: $\text{Beta}(1 + 50, 1 + 950) = \text{Beta}(51, 951)$ Valor médio = 0,051
   - B: $\text{Beta}(1 + 65, 1 + 935) = \text{Beta}(66, 936)$△ valor médio = 0,066
4. **决策。**计算 $P(B > A)$, ou seja, a taxa de conversão real de B é maior que a probabilidade de A.

解析计算 $P(B > A)$É muito difícil, mas o método de Monte Carlo torna-se simples:

```
1. 从 Beta(51, 951) 抽取 100,000 个样本 -> samples_A
2. 从 Beta(66, 936) 抽取 100,000 个样本 -> samples_B
3. P(B > A) = 样本中 B > A 的比例
```

Se $P(B > A) > 0.95$, em versão B. Se entre 0,05 e 0,95, continuemos a coletar dados.$P(B > A) < 0.05$, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,

Comparado com a frequência de A/B 测试:
-  get direct probability 陈述: B melhor probabilidade é de 97% 
- Não há diferenças de valor, nem é necessário contornar o impossível de rejeitar as hipóteses originais para se expressar
- Pode ver o resultado a qualquer momento, sem aumentar a taxa de falsidade.
- Pode-se inserir conhecimento anterior (por exemplo, os testes anteriores mostram que a taxa de conversão geralmente está em 38%)

| 方面 | 频率学派 A/B | 贝叶斯 A/B |
|--------|----------------|--------------|
| 输出 | p 值 | $P(B > A)$ |
| 解释 | “如果 A=B，这些数据有多出乎意料？” | “B 优于 A 的可能性有多大？” |
| 提前停止 | 增加假阳性 | 可随时安全停止（前提是先验选择恰当且模型设定正确） |
| 先验知识 | 不使用 | 编码为贝塔先验 |
| 决策规则 | $p < 0.05$ | $P(B > A) > \text{threshold}$ |

## 练习(Exercícios)

1. **多次检测。** um paciente em dois exames independentes apresentou positivo  duas vezes a taxa de confirmação foi de 99%, a taxa de doença foi de mil por cento)  duas vezes a taxa de confirmação foi de mil por cento.$P(\text{sick})$É o que? será a primeira análise posterior como a segunda análise anterior.

2. **平滑的影响。**Como é que a probabilidade de palavras mais alta muda? Quando suavizando = 0, e uma palavra só aparece no correio normal, o que acontece?

3. **添加特征。**扩展 NaiveBayes 类,除词频外,也将消息长度(短/长) como característica.$P(\text{short} \mid \text{spam})$和 $P(\text{short} \mid \text{ham})$, e os incorporará em resultados de previsão.

4. **手算 MAP。**给定观测数据 ((10 vezes抛硬币中的 7 vezes正面),使用 $\text{Beta}(2,2)$Prevé验计算正面概率的MAP 估计,并与MLE 估计$7/10$) Comparar

### 提示(Pensas)

**练习 1。**调用 `bayes`Uma vez obtida a probabilidade de teste posterior após o primeiro exame, a probabilidade de teste posterior é utilizada novamente como primeira probabilidade.`sequential_bayes(prior, likelihood, false_positive_rate, 2)`∞ deve dar o mesmo valor, próximo a 0,5.

**练习 2。**Para cada valor, criar um.`NaiveBayes(smoothing=s)`, em formação sobre os mesmos dados, e imprimir os respectivos `top_words`◊ Quando o valor de cálculo é 0 ⋅, a probabilidade de palavras nunca aparecerem em lixo é 0, portanto, o seu número não é definido ⋅

**练习 3。**统计垃圾邮件和正常邮件中各有多少条短消息,分为各自类别的消息总数,分为每类信息总数,分为每类信息总数,分为每类信息总数,分为每类信息总数,分为每类信息总数,分为每类信息总数,分为每类信息总数,分为每类信息总数,分为每类信息总数,分为每类信息总数,分为每类信息总数,分为每类信息总数,分为每类信息总数,分为每类信息总数,分为每类信息总数,分为`predict`Adicionando a proporção a par número, verifique se as duas probabilidades de cada categoria são 1 ou não.

**练习 4。**Para o$\text{Beta}(\alpha, \beta)$Prevé, MAP  estimativa $\frac{h + \alpha - 1}{n + \alpha + \beta - 2}$- Não.$h = 7$- Não.$n = 10$, o resultado deve ser entre MLE ((0.7) e número de experiências ((0.5) entre¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [3Blue1Brown：贝叶斯定理](https://www.youtube.com/watch?v=HZGCoVF3YvM)- Usar o exame médico para fazer uma explicação visual
- [Stanford CS229：生成式学习算法](https://cs229.stanford.edu/main_notes.pdf)- a simplicidade da base e a sua ligação ao modelo de determinação
- [Think Bayes（贝叶斯思维）](https://greenteapress.com/wp/think-bayes/)- Com Python código de dados
- [scikit-learn 朴素贝叶斯](https://scikit-learn.org/stable/modules/naive_bayes.html)- realização da produção e cenário de aplicação de diferentes variantes
