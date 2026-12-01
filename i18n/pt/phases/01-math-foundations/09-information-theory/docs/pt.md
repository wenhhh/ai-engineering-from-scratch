# 信息论(Teoria da Informação)

> 信息论 mede a incapacidade, a perda função baseada nisso.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 06 课（概率）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- Desde zero cálculo(Entropia) 交叉(Cross-entropia) e KL 散度(KullbackLeibler Divergence,KL), explicar a relação entre eles
- 推导为什么最小化交叉损失等价于最大化对数似然
- 计算特征与目标之间的互信息(Mutual Information), de acordo com a ordem de importância das características
- 将困惑度(Perplexity) explicar para um modelo de linguagem escolha

## 问题(O problema)

Você treina cada classe de modelos quando estiverem a usar.`CrossEntropyLoss()`, em linguagem modelo de trabalho vai ver 困惑度, em transformação em codificadores (Variational Autoencoder, VAE) 蒸和基于人类反的强化学习 (Reflection Learning from Human Feedback, RLHF)

O teorema da informação forneceu uma linguagem de discussão sobre incerteza, compressão e previsão. Claude Shannon fundou o teorema da informação em 1948, com o objetivo de resolver problemas de comunicação.

Esta aula construiu cada fórmula a partir de zero, para que você entenda a sua origem e por que é eficaz.

## 概念(O conceito)

### 信息量:意外程度(Contenido de informação (surpresa))

Quando algo muito improvável acontece, carrega mais informações.

概率为 $p$的事件,其信息量(Contenido de informação)

```math
I(x) = -\log(p(x))
```

Em 2 por baixo do número obtiveram bit, natural para o número obtiveram net.

```
事件               概率           意外程度（比特）
公平硬币正面       0.5            1.0
掷出 6 点          0.167          2.58
千分之一的事件     0.001          9.97
必然事件           1.0            0.0
```

A quantidade de informações sobre eventos inevitavelmente é zero, porque já sabes que eles acontecerão.

### : média inesperada (Entropia)

 é uma expectativa de incidental de distribuição de todos os resultados possíveis.

```math
H(P) = -\sum_{x} p(x) \log(p(x))
```

O valor máximo de uma variação de 2 divisões é de 1 bits. Há um previo de moeda.

```math
\begin{aligned}
\text{Fair coin:} \quad & H = -(0.5 \log_2(0.5) + 0.5 \log_2(0.5)) = 1.0 \text{ bit} \\
\text{Biased coin:} \quad & H = -(0.99 \log_2(0.99) + 0.01 \log_2(0.01)) = 0.08 \text{ bits}
\end{aligned}
```

 Não é possível eliminar a incerteza na distribuição de medidas.

### 交叉: 你每日使用的损失函数(Cross-Entropy (A função de perda que você usa todos os dias))

交叉衡量用分布 $Q$编码实际来自己布 $P$Na média, há muitos acidentes.

```math
H(P, Q) = -\sum_{x} p(x) \log(q(x))
```

$P$É verdade distribuição (标签),$Q$É a previsão do modelo.$Q$Com$P$完全一致,交叉就等于──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────

- Em classe,$P$É um vector de um só calor, real classe de probabilidade é 1, restante é 0.

```math
H(P, Q) = -\log(q(\text{true\_class}))
```

É a fórmula completa da perda: maximizar a probabilidade de previsão da classe correta.

### KL 散度: Distância entre distribuições

KL 散度衡用 $Q$ substituir $P$O número de acidentes aumentou muito.

```math
\begin{aligned}
D_{KL}(P \,\|\, Q) &= \sum_{x} p(x) \log(p(x) / q(x)) \\
&= H(P, Q) - H(P)
\end{aligned}
```

交叉等于加 KL 散度── 恒定的真实分布在训练期间,因此最小化交叉等于最小化 KL 散度── 你在推动模型分布接近真实分布──

KL 散度不对称:$D_{KL}(P \Vert Q) \ne D_{KL}(Q \Vert P)$Não é uma medida de distância real.

### 互信息(Informação mútua)

互信息衡知道一个变量之后,能获得多少关于另一个变量的信息──

```math
\begin{aligned}
I(X; Y) &= H(X) - H(X \mid Y) \\
&= H(X) + H(Y) - H(X, Y)
\end{aligned}
```

Se $X$Com$Y$独立,互信息为零, saber que uma variação não pode fornecer informação de outra variação.

Características selecionadas, características e objetivos de informação em conjunto são altos, ilustrando que a informação em conjunto é útil; informações em conjunto são baixas, ilustrando que é ruído.

### 条件(Entropia condicional)

$H(Y \mid X)$衡量观察 $X$后,$Y$Ainda há muita incerteza.

```math
H(Y \mid X) = H(X,Y) - H(X)
```

两种极端情况:
- Se $X$完全决定 $Y$, , ,$H(Y \mid X) = 0$- Não sei.$X$E isso acabou .$Y$de total incerteza:$X$= temperatura de temperatura,$Y$= 华氏温度──
- Se $X$Não dá nada sobre$Y$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $H(Y \mid X) = H(Y)$- Não sei.$X$完全不会减少不确定性── por exemplo:$X$= resultado da moeda,$Y$= O clima de amanhã...

Condições 始终非负,且不超过 $H(Y)$- Não .

```math
0 \le H(Y \mid X) \le H(Y)
```

Em aprendizado de máquina, o árvore de decisão utiliza as condições──.$H(Y \mid X)$Os menores sintomas$X$, ou seja , eliminar os rótulos$Y$As características mais incertas:

### 联合(Entropia conjunta)

$H(X,Y)$Sim $X$Com$Y$联合分布的──

```math
H(X,Y) = -\sum_{x} \sum_{y} p(x,y) \log(p(x,y))
```

关键性质:

```math
H(X,Y) \le H(X) + H(Y)
```

- Não .$X$Com$Y$Se elas compartilham informações, um grupo é menor que o outro.

```mermaid
graph TD
    subgraph "信息维恩图（Information Venn Diagram）"
        direction LR
        HX["H(X)"]
        HY["H(Y)"]
        MI["I(X;Y)<br/>互信息"]
        HXgY["H(X|Y)<br/>= H(X) - I(X;Y)"]
        HYgX["H(Y|X)<br/>= H(Y) - I(X;Y)"]
        HXY["H(X,Y) = H(X) + H(Y) - I(X;Y)"]
    end

    HXgY --- MI
    MI --- HYgX
    HX -.- HXgY
    HX -.- MI
    HY -.- MI
    HY -.- HYgX
    HXY -.- HXgY
    HXY -.- MI
    HXY -.- HYgX
```

Relações como:
- $H(X,Y) = H(X) + H(Y \mid X) = H(Y) + H(X \mid Y)$
- $I(X;Y) = H(X) - H(X \mid Y) = H(Y) - H(Y \mid X)$
- $H(X,Y) = H(X) + H(Y) - I(X;Y)$

### Profundamente compreendido (deep dive))

互信息  Informações$I(X;Y)$Quantificação sabe que, após uma variação, a incerteza da outra variação diminuiu muito.

```math
\begin{aligned}
I(X;Y) &= H(X) - H(X \mid Y) \\
&= H(Y) - H(Y \mid X) \\
&= H(X) + H(Y) - H(X,Y) \\
&= \sum_{x} \sum_{y} p(x,y) \log\left(\frac{p(x,y)}{p(x) \, p(y)}\right)
\end{aligned}
```

Sexualidade:
- Sempre houve .$I(X;Y) \ge 0$Observar não vai fazer-te perder informação.
- Quando e quando$X$Com$Y$Independência$I(X;Y) = 0$- Não.
- $I(X;Y) = I(Y;X)$                                                                                                                                                                                                                                                              
- $I(X;X) = H(X)$变量与自己共享全部信息──

**用互信息做特征选择。**No aprendizado de máquina, você precisa ser capaz de fornecer características de informação objetiva.

1. Para cada característica$X_i$, calcular $I(X_i; Y)$, entre os $Y$É o objetivo da mudança.
2. 按互信息(MI) 得分对特征排序──
3.  保留前                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          $k$- É um bom sinal.

Isso se aplica a relações arbitrárias entre características e objetivos: linear, não linear, monolítico ou não-linear. Os coeficientes relacionados podem apenas capturar relações lineares.

| 方法 | 可检测关系 | 计算成本 | 能处理类别变量？ |
|--------|---------|-------------------|---------------------|
| 皮尔逊相关（Pearson Correlation） | 线性关系 | $O(n)$ | 否 |
| 斯皮尔曼相关（Spearman Correlation） | 单调关系 | $O(n \log n)$ | 否 |
| 互信息（Mutual Information） | 任意统计依赖 | 使用分箱时 $O(n \log n)$ | 是 |

### 标签平滑与交叉(Líquido de etiqueta e entropia cruzada)

标准分类使用硬目标:[0, 0, 1, 0]──真实类别概率为 1,其余为 0──标签平滑(Label Smoothing) 用软目标替代它们:

```math
\text{soft\_target} = (1 - \epsilon) \cdot \text{hard\_target} + \epsilon / \text{num\_classes}
```

- Não .$\epsilon = 0.1$且有4类别时:
- 硬目标:[0, 0, 1, 0]
- 软目标:[0.025, 0.025, 0.925, 0.025]

Do ponto de vista da informação, o tagginâmica aumentou a distribuição de objetivos ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ──                                                                                                                

Benefícios de fazer isso:
- 防止模型将 logits 推到极端值 (em交叉下, para se adequar completamente ao único objetivo, é necessário logits infinitos)
- 起正则化作用: o modelo não pode atingir 100% de confiança
- 改善校准:预测概率更能反映真实不确定性
-  Reduzir as diferenças entre o exercício e o comportamento de avaliação

Utilizando o seu nome, o seu nome é:

```math
L = (1 - \epsilon) \cdot \text{CE}(\text{hard\_target}, \text{prediction}) + \epsilon \cdot H_{\text{uniform}}(\text{prediction})
```

Segundo, a previsão de distribuição de desvio de uma taxa de desvio é de normalização direta da confiança.

### 交叉为何是标准分类损失 (por que a entropia cruzada é a perda de classificação)

Três perspectivas, conclusão igual.

**信息论视角。**交叉 Meter distribuição com modelo em vez de distribuição real desperdiçou muito bits. Minimizá-lo, fazendo do modelo um codificador mais eficaz da realidade.

**最大似然视角。**对于真实类别为 $y_i$de $N$个训练样本:

```math
\begin{aligned}
\text{Likelihood} &= \prod_i q(y_i) \\
\text{Log-likelihood} &= \sum_i \log(q(y_i)) \\
\text{Negative log-likelihood} &= -\sum_i \log(q(y_i))
\end{aligned}
```

A última linha é a de um trânsito.

**梯度视角。**交叉对logits的梯度就是 (previsto - verdadeiro),简洁、稳定、计算快──因此, é muito parecido com softmax.

### 比特与奈特(Bits vs Nats)

A única diferença é o fundo do número.

```
以 2 为底的对数  -> 比特（bits，信息论传统）
以 e 为底的对数  -> 奈特（nats，机器学习惯例）
以 10 为底的对数 -> 哈特莱（hartleys，很少使用）
```

1 nat = $1/\ln(2)$bits = 1.4427 bits。PyTorch 和 TensorFlow 默认使用自然对数(奈特)。

### 困惑度(Perplexidade)

A confusão é um índice de intersecção, que significa que o modelo não pode determinar a escolha, equivalente a enfrentar quantas e outras opções possíveis.

```math
\begin{aligned}
\text{Perplexity} &= 2^{H(P,Q)} \quad \text{(if using bits)} \\
\text{Perplexity} &= e^{H(P,Q)} \quad \text{(if using nats)}
\end{aligned}
```

困惑度为 50 的语言模型,平均而言,相当于必须从 50 个可能的下一个词元中均选择──越低越好──

GPT-2 em geral, a confusão sobre o básico é de cerca de 30%.

```figure
entropy-kl
```

## 动手实现(Construir)

### 第 1 步:信息量与(Passo 1: Conteúdo da informação e entropia)

```python
import math

def information_content(p, base=2):
    if p <= 0 or p > 1:
        return float('inf') if p <= 0 else 0.0
    return -math.log(p) / math.log(base)

def entropy(probs, base=2):
    return sum(
        p * information_content(p, base)
        for p in probs if p > 0
    )

fair_coin = [0.5, 0.5]
biased_coin = [0.99, 0.01]
fair_die = [1/6] * 6

print(f"Fair coin entropy:   {entropy(fair_coin):.4f} bits")
print(f"Biased coin entropy: {entropy(biased_coin):.4f} bits")
print(f"Fair die entropy:    {entropy(fair_die):.4f} bits")
```

### 第 2 步:交叉与 KL 散度(Passo 2: Entropia cruzada e divergência KL)

```python
def cross_entropy(p, q, base=2):
    total = 0.0
    for pi, qi in zip(p, q):
        if pi > 0:
            if qi <= 0:
                return float('inf')
            total += pi * (-math.log(qi) / math.log(base))
    return total

def kl_divergence(p, q, base=2):
    return cross_entropy(p, q, base) - entropy(p, base)

true_dist = [0.7, 0.2, 0.1]
good_model = [0.6, 0.25, 0.15]
bad_model = [0.1, 0.1, 0.8]

print(f"Entropy of true dist:     {entropy(true_dist):.4f} bits")
print(f"CE (good model):          {cross_entropy(true_dist, good_model):.4f} bits")
print(f"CE (bad model):           {cross_entropy(true_dist, bad_model):.4f} bits")
print(f"KL divergence (good):     {kl_divergence(true_dist, good_model):.4f} bits")
print(f"KL divergence (bad):      {kl_divergence(true_dist, bad_model):.4f} bits")
```

### 第 3 步:将交叉用作分类损失(Étap 3: Entropia cruzada como perda de classificação)

```python
def softmax(logits):
    max_logit = max(logits)
    exps = [math.exp(z - max_logit) for z in logits]
    total = sum(exps)
    return [e / total for e in exps]

def cross_entropy_loss(true_class, logits):
    probs = softmax(logits)
    return -math.log(probs[true_class])

logits = [2.0, 1.0, 0.1]
true_class = 0

probs = softmax(logits)
loss = cross_entropy_loss(true_class, logits)

print(f"Logits:      {logits}")
print(f"Softmax:     {[f'{p:.4f}' for p in probs]}")
print(f"True class:  {true_class}")
print(f"Loss:        {loss:.4f} nats")
print(f"Perplexity:  {math.exp(loss):.2f}")
```

### 第 4 步:交叉等于负对数似然(Étap 4: A entropia cruzada é igual à probabilidade de log negativo)

```python
import random

random.seed(42)

n_samples = 1000
n_classes = 3
true_labels = [random.randint(0, n_classes - 1) for _ in range(n_samples)]
model_logits = [[random.gauss(0, 1) for _ in range(n_classes)] for _ in range(n_samples)]

ce_loss = sum(
    cross_entropy_loss(label, logits)
    for label, logits in zip(true_labels, model_logits)
) / n_samples

nll = -sum(
    math.log(softmax(logits)[label])
    for label, logits in zip(true_labels, model_logits)
) / n_samples

print(f"Cross-entropy loss:      {ce_loss:.6f}")
print(f"Negative log-likelihood: {nll:.6f}")
print(f"Difference:              {abs(ce_loss - nll):.2e}")
```

### 第 5 步:互信息(Passo 5: Informação mútua)

```python
def mutual_information(joint_probs, base=2):
    rows = len(joint_probs)
    cols = len(joint_probs[0])

    margin_x = [sum(joint_probs[i][j] for j in range(cols)) for i in range(rows)]
    margin_y = [sum(joint_probs[i][j] for i in range(rows)) for j in range(cols)]

    mi = 0.0
    for i in range(rows):
        for j in range(cols):
            pxy = joint_probs[i][j]
            if pxy > 0:
                mi += pxy * math.log(pxy / (margin_x[i] * margin_y[j])) / math.log(base)
    return mi

independent = [[0.25, 0.25], [0.25, 0.25]]
dependent = [[0.45, 0.05], [0.05, 0.45]]

print(f"MI (independent): {mutual_information(independent):.4f} bits")
print(f"MI (dependent):   {mutual_information(dependent):.4f} bits")
```

## 实际应用(Use It)

Utilize NumPy 实现 the same concept, este é também o uso na prática:

```python
import numpy as np

def np_entropy(p):
    p = np.asarray(p, dtype=float)
    mask = p > 0
    result = np.zeros_like(p)
    result[mask] = p[mask] * np.log(p[mask])
    return -result.sum()

def np_cross_entropy(p, q):
    p, q = np.asarray(p, dtype=float), np.asarray(q, dtype=float)
    mask = p > 0
    return -(p[mask] * np.log(q[mask])).sum()

def np_kl_divergence(p, q):
    return np_cross_entropy(p, q) - np_entropy(p)

true = np.array([0.7, 0.2, 0.1])
pred = np.array([0.6, 0.25, 0.15])
print(f"Entropy:    {np_entropy(true):.4f} nats")
print(f"Cross-ent:  {np_cross_entropy(true, pred):.4f} nats")
print(f"KL div:     {np_kl_divergence(true, pred):.4f} nats")
```

Tu conseguiste isso.`torch.nn.CrossEntropyLoss()`内部计算── agora você sabe por que a perda no treinamento diminuiu: em medida do número de notas de dados de perda, a distribuição de previsão do modelo está se aproximando da distribuição real──

## 练习(Exercícios)

1. 假设英语字母均分布(26 个字母),计算其,再用实际字母频率估计──哪个更高?为什么?

2. 模型对真实类别为 1 的样本输出 logits [5.0, 2.0, 0.5]──手算交叉损失,再用你的 `cross_entropy_loss`Qual é a lógica de um erro?

3. 展示 KL 散度不对称──选择两个分布 $P$和 $Q$, calcular $D_{KL}(P \Vert Q)$Com$D_{KL}(Q \Vert P)$Explica-me por que são diferentes.

4. 构建函数,计算词元预测序列的困惑度──给定 (true_token_index, predicted_logits) 对的列表,返回序列的困惑度──

### 提示(Pensas)

**练习 1。**Utilize 26 个相等的概率调用 `entropy`, o resultado deve ser$\log_2 26 \approx 4.70$比特──真字母频率 não é uniforme, portanto, usar os seus cálculos deve ser mais baixo──

**练习 2。**Para logits                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `softmax`, e depois pegar um índice de probabilidade .$-\ln$,并与 `cross_entropy_loss(1, logits)`Comparar; ambos devem aproximar-se de 3.06¬, apenas quando a lógica da classe 1 é muito maior que a das outras duas categorias, a perda tende a aproximar-se de 0¬.

**练习 3。**Utilize duas formas diferentes de distribuição, por exemplo.$P = [0.9, 0.1]$和 $Q = [0.5, 0.5]$, segundo duas ordens de diferentes tipos de manipulação`kl_divergence` Estes dois valores são necessariamente diferentes, pois cada direcção tem uma distribuição diferente para o valor de contra-indicação.

**练习 4。**Para cada um de nós`cross_entropy_loss(true_token_index, predicted_logits)`,Permita o valor médio, re-transmitir `perplexity`- Não.$V$个词元上的平均 logits 检查:困惑度必须等于 $V$- Não.

## 关键术语(Condimentos-chave)

| 术语 | 通俗说法 | 实际含义 |
|------|----------------|----------------------|
| 信息量（Information Content） | “意外程度” | 编码事件所需的比特数（或奈特数）：$-\log(p)$ |
| 熵（Entropy） | “随机性” | 分布所有结果的平均意外程度，衡量不可消除的不确定性。 |
| 交叉熵（Cross-entropy） | “损失函数” | 用模型分布 $Q$ 编码来自真实分布 $P$ 的事件时，平均的意外程度。 |
| KL 散度（KL Divergence） | “分布间的距离” | 用 $Q$ 代替 $P$ 浪费的额外比特，等于交叉熵减熵，不对称。 |
| 互信息（Mutual Information） | “X 和 Y 有多相关” | 知道 $Y$ 后，$X$ 的不确定性减少的量。零表示独立。 |
| Softmax | “把 logits 转为概率” | 求指数并归一化，将任意实数向量映射为有效概率分布。 |
| 困惑度（Perplexity） | “模型有多困惑” | 交叉熵的指数，模型每一步选择时面对的有效词表大小。 |
| 比特（Bits） | “Shannon 的单位” | 用以 2 为底的对数衡量的信息。1 比特消除一次公平抛硬币的不确定性。 |
| 奈特（Nats） | “机器学习的单位” | 用自然对数衡量的信息，是 PyTorch 和 TensorFlow 的默认单位。 |
| 负对数似然（Negative Log-likelihood，NLL） | “NLL 损失” | 对独热标签而言等同于交叉熵损失。最小化它就是最大化正确预测的概率。 |

## 延伸阅读(Ler mais)

- [Shannon 1948：通信的数学理论](https://people.math.harvard.edu/~ctm/home/text/others/shannon/entropy/entropy.pdf)- Origem do artigo, ainda vale a pena ler
- [可视化信息论（Chris Olah）](https://colah.github.io/posts/2015-09-Visual-Information/)-  Explicação de forma visível da escala de KL
- [PyTorch CrossEntropyLoss 文档](https://pytorch.org/docs/stable/generated/torch.nn.CrossEntropyLoss.html)- framework como implementar o seu novo construção função
