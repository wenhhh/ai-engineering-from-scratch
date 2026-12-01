# 集成方法 (Métodos de Ensemble)

> Uma equipa de aprendizagem fraca (deficientes) pode tornar-se uma equipa de aprendizagem forte (forte).

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 10 课：偏差–方差权衡（Bias-Variance Tradeoff）
**Time:** 约 120 分钟

## Objectivos de aprendizagem)

- A partir de zero, a AdaBoost e a gradiente de aumento (Gradient Boosting) são implementadas, explicando como melhorar a taxa de variação
- 构建装袋集成(Bagging Ensemble), demonstrar como reduzir a diferença de tamanho em uma situação de não aumentar a diferença de tamanho
- Comparar em sacos (sacos) 提升 (reforços)  堆叠 (estocagem)                                                                                                                                                                                                                                                 
- 评估集成多样性 (Ensemble Diversity), explicar aumentar a independência de aprendizagem porquê aumentar a precisão da maioria dos votos

## 问题(O problema)

单棵决策树 (单棵决策树) 训练快、易解释,但过合――单线性模型在复杂边界上又过合―― você pode passar alguns dias a conceber uma estrutura de modelo perfeita, ou pode juntar um conjunto de modelos imperfeitos, obtendo melhores resultados do que qualquer um deles―

O método de integração fez exatamente isso. Eles ganharam a competição de dados de forma mais confiável, apoiando a maioria dos sistemas de aprendizagem de máquina em ambientes de produção, também mostraram o efeito real da medição de diferença de diferença de peso.

## 核心概念 (O conceito)

### 集成为何有效 (Por que os grupos trabalham)

假设有                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          $N$个独立分类器(Clasificadores), cada um dos quais tem uma taxa de precisão de$p > 0.5$                                                                                                                                                                                                                                                              

```math
P(\text{majority correct}) = \sum_{k > N/2} \binom{N}{k} p^k (1-p)^{N-k}
```

Se houver 21 taxas de precisão, em média, de 60% das categorias, a maioria dos votos terá uma taxa de precisão de cerca de 74%; aumentando para 101 vezes, a taxa de precisão aumentará para 84%;; quando os erros do modelo são diferentes, os erros se mutuamente suportam;;

关键要求是**多样性（Diversity）**Se todos os modelos cometem os mesmos erros, a sua combinação não ajuda.

- Use different training子集 (em inglês)
- Use diferentes características (随机森林)
- É um erro muito grande.
- Use diferentes modelos familiares (en:R)

### 装袋:自助聚合(Sacoagem / Bootstrap Agregado)

O ensaio permite que cada modelo seja treinado em diferentes tipos de dados de treinamento para criar diversidade.

```mermaid
flowchart TD
    D[训练数据] --> B1[自助样本 1]
    D --> B2[自助样本 2]
    D --> B3[自助样本 3]
    D --> BN[自助样本 N]

    B1 --> M1[模型 1]
    B2 --> M2[模型 2]
    B3 --> M3[模型 3]
    BN --> MN[模型 N]

    M1 --> V[平均或多数投票]
    M2 --> V
    M3 --> V
    MN --> V

    V --> P[最终预测]
```

A amostra de autoajuda é feita através de uma extração de amostras de dados originais, de tamanho igual ao original.

O arbusto é um arbusto de grande porte, com um volume de cerca de 20 toneladas.

**随机森林（Random Forests）**A cada divisão, apenas se considera o conjunto de características selecionadas. Isto aumenta ainda mais a diversidade entre as árvores.`sqrt(n_features)`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,`n_features / 3`- Não.

### 提升:顺序纠错(Boosting / Correção de erro seqüencial)

提升按顺序训练模型,每个新模型都重点处理之前模型预测错误的样本──

```mermaid
flowchart LR
    D[带权重的数据] --> M1[模型 1]
    M1 --> E1[找出错误]
    E1 --> W1[增加错误样本的权重]
    W1 --> M2[模型 2]
    M2 --> E2[找出错误]
    E2 --> W2[增加错误样本的权重]
    W2 --> M3[模型 3]
    M3 --> F[所有模型的加权和]
```

提升降偏差──每一个新模型纠正正正正正前集成的系统性错误──最终预测是所有模型的加权和,表现更好的模型获得更高权重──

代价是: quando o número de voltas é muito grande, o aumento pode ser muito adequado, pois ele continua a ser adequado a modelos mais difíceis, enquanto alguns deles podem ser apenas ruído.

### Autodidactação

O AdaBoost é o primeiro algoritmo de aumento prático. É aplicável a qualquer tipo de aprendizagem.

算法如下:

```
1. 初始化样本权重：对所有 i，w_i = 1/N

2. 对 t = 1 到 T：
   a. 在加权数据上训练弱学习器 h_t
   b. 计算加权误差：
      err_t = sum(w_i * I(h_t(x_i) != y_i)) / sum(w_i)
   c. 计算模型权重：
      alpha_t = 0.5 * ln((1 - err_t) / err_t)
   d. 更新样本权重：
      w_i = w_i * exp(-alpha_t * y_i * h_t(x_i))
   e. 归一化权重，使其总和为 1

3. 最终预测：H(x) = sign(sum(alpha_t * h_t(x)))
```

误差较低的模型获得更大的 alpha――误分类样本获得更高权重,让下一个模型重点关注它们――

### 梯度提升 (Aumento do grau)

梯度提升将提升方法推广到任意损失函数──它不对样本重新加权,而是让每个新模型适应当前集成的残差 (Restaurials),即损失的负梯度──

```
1. 初始化：F_0(x) = argmin_c sum(L(y_i, c))

2. 对 t = 1 到 T：
   a. 计算伪残差（Pseudo-Residuals）：
      r_i = -dL(y_i, F_{t-1}(x_i)) / dF_{t-1}(x_i)
   b. 用树 h_t 拟合残差 r_i
   c. 寻找最优步长：
      gamma_t = argmin_gamma sum(L(y_i, F_{t-1}(x_i) + gamma * h_t(x_i)))
   d. 更新：
      F_t(x) = F_{t-1}(x) + learning_rate * gamma_t * h_t(x)

3. 最终预测：F_T(x)
```

Para o erro quadrado, o falso residuo é o residuo real:$r_i = y_i - F_{t-1}(x_i)$                                                                                                                                                                                                                                                              

Taxa de aprendizagem (também chamada de taxa de contração), controle da contribuição de cada árvore grande, menor, taxa de aprendizagem precisa de mais árvores, mas o efeito generalizado é melhor.

### XGBoost: 为何主导表格数据任务(Por que domina os dados tabuleiros)

XGBoost (extreme Gradient Boosting) através de engenharia optimization, fazendo a gradiência aumentar o funcionamento mais rápido, prevê-lo mais pronto,并能抵抗过拟合:

- **正则化目标（Regularized Objective）：**A aplicação de um regime de controlo de um árbol em cada planta é um dos principais objectivos da política de controlo de um árbol em cada planta.
- **二阶近似（Second-Order Approximation）：**Ao mesmo tempo, usar perdas de primeira e segunda fase, fazer uma melhor decisão de divisão
- **稀疏感知分裂（Sparsity-Aware Splits）：**Cada divisão é aprendida a melhor direção de falta de dados, tratamento de falta de valor
- **列子采样（Column Subsampling）：**Como a floresta, cada divisão tem características para aumentar a diversidade.
- **加权分位数摘要（Weighted Quantile Sketch）：**高效地为分布式数据中连续特征寻找分点
- **缓存感知块结构（Cache-Aware Block Structure）：** para CPU  cache                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         

Para o gráfico de dados, XGBoost (e o seu sucessor LightGBM) continuam a ser melhores que as redes neuronais, esta situação não mudará em breve.

### 堆叠:元学习(Stacking / Meta-Learning)

堆叠将多基模型的预测作为元学习器的特征 (Meta-Learner) 堆叠将多基模型的预测作为元学习器的特征 (Meta-Learner) 堆叠将多基模型的预测作为元学习器的特征――

```mermaid
flowchart TD
    D[训练数据] --> M1[模型 1：随机森林]
    D --> M2[模型 2：支持向量机]
    D --> M3[模型 3：逻辑回归]

    M1 --> P1[预测 1]
    M2 --> P2[预测 2]
    M3 --> P3[预测 3]

    P1 --> META[元学习器]
    P2 --> META
    P3 --> META

    META --> F[最终预测]
```

Se o uso de um sistema de aprendizagem em outras regiões for melhor, o sistema de aprendizagem em outras regiões será melhor.

Para evitar vazamentos de dados, é necessário passar por um training set de testes de gerenciamento de dados.

### 投票(Voto)

É a mais simples de todas as combinações, a mais simples de todas.

- **硬投票（Hard Voting）：**A maioria dos votos para os classificados.
- **软投票（Soft Voting）：**Para a probabilidade de previsão buscar a média, escolher a categoria com a probabilidade média mais alta.

```figure
f3-ensemble-average
```

## 动手实现(Construir)

### 第 1 步: decisão 树,基学习器 (Decision Stump / Base Learner)

`code/ensembles.py`O código do meio começa a zero para realizar tudo. Primeiro começamos com a árvore de decisão.

```python
class DecisionStump:
    def __init__(self):
        self.feature_idx = None
        self.threshold = None
        self.polarity = 1
        self.alpha = None

    def fit(self, X, y, weights):
        n_samples, n_features = X.shape
        best_error = float("inf")

        for f in range(n_features):
            thresholds = np.unique(X[:, f])
            for thresh in thresholds:
                for polarity in [1, -1]:
                    pred = np.ones(n_samples)
                    pred[polarity * X[:, f] < polarity * thresh] = -1
                    error = np.sum(weights[pred != y])
                    if error < best_error:
                        best_error = error
                        self.feature_idx = f
                        self.threshold = thresh
                        self.polarity = polarity

    def predict(self, X):
        n = X.shape[0]
        pred = np.ones(n)
        idx = self.polarity * X[:, self.feature_idx] < self.polarity * self.threshold
        pred[idx] = -1
        return pred
```

### 第 2 步: desde zero implementar AdaBoost(AdaBoost do zero)

```python
class AdaBoostScratch:
    def __init__(self, n_estimators=50):
        self.n_estimators = n_estimators
        self.stumps = []
        self.alphas = []

    def fit(self, X, y):
        n = X.shape[0]
        weights = np.full(n, 1 / n)

        for _ in range(self.n_estimators):
            stump = DecisionStump()
            stump.fit(X, y, weights)
            pred = stump.predict(X)

            err = np.sum(weights[pred != y])
            err = np.clip(err, 1e-10, 1 - 1e-10)

            alpha = 0.5 * np.log((1 - err) / err)
            weights *= np.exp(-alpha * y * pred)
            weights /= weights.sum()

            stump.alpha = alpha
            self.stumps.append(stump)
            self.alphas.append(alpha)

    def predict(self, X):
        total = sum(a * s.predict(X) for a, s in zip(self.alphas, self.stumps))
        return np.sign(total)
```

### 第 3 步: desde zero realizar梯度提升 (aumento do grau a partir do zero)

```python
class GradientBoostingScratch:
    def __init__(self, n_estimators=100, learning_rate=0.1, max_depth=3):
        self.n_estimators = n_estimators
        self.lr = learning_rate
        self.max_depth = max_depth
        self.trees = []
        self.initial_pred = None

    def fit(self, X, y):
        self.initial_pred = np.mean(y)
        current_pred = np.full(len(y), self.initial_pred)

        for _ in range(self.n_estimators):
            residuals = y - current_pred
            tree = SimpleRegressionTree(max_depth=self.max_depth)
            tree.fit(X, residuals)
            update = tree.predict(X)
            current_pred += self.lr * update
            self.trees.append(tree)

    def predict(self, X):
        pred = np.full(X.shape[0], self.initial_pred)
        for tree in self.trees:
            pred += self.lr * tree.predict(X)
        return pred
```

### 第 4 步:与 sklearn (comparar com sklearn)

O código de verificação de nosso desde o zero realizações com o sklearn de `AdaBoostClassifier`和 `GradientBoostingClassifier`具有相近准确率,并对所有方法进行并列比较──

## 实际应用(Use It)

### Diferentes métodos de utilização

| 方法 | 降低的误差 | 最适合 | 注意事项 |
|--------|---------|----------|---------------|
| 装袋 / 随机森林（Bagging / Random Forest） | 方差 | 噪声数据、特征较多 | 无法改善偏差 |
| AdaBoost | 偏差 | 干净数据、简单基学习器 | 对离群点和噪声敏感 |
| 梯度提升（Gradient Boosting） | 偏差 | 表格数据、竞赛 | 训练慢，不调参容易过拟合 |
| XGBoost / LightGBM | 两者 | 生产环境中的表格机器学习 | 超参数较多 |
| 堆叠（Stacking） | 两者 | 争取最后 1–2% 的准确率提升 | 复杂，元学习器可能过拟合 |
| 投票（Voting） | 方差 | 快速组合多样化模型 | 只有模型具有多样性时才有效 |

### 表格数据的生产技术组合(A Estaca de Produção para Dados Tabulares)

Para a maioria dos problemas de previsão, em seguida, em seguida,

1. Utilize paramétricos de**LightGBM 或 XGBoost**
2. 调整 n_estimators、learning_rate、max_depth、min_child_weight
3. Se precisar de recobrar a última subida de 0,5%, use 35 modelos diversificados para construir acumulações
4. Todo o uso de um serviço de verificação

Apesar das tentativas de pesquisa contínuas, as redes neuronais em dados de forma geral são quase sempre inferiores à escala de melhoria.

## 交付成果(Enviá-lo)

本课产 出 `outputs/prompt-ensemble-selector.md`, entre os quais as palavras-chave de sugestões ajudam a escolher um método de integração adequado para um determinado conjunto de dados. Descrever os seus dados (dimensional, tipo de características, nível de ruído, nível de equilíbrio de classes) e resolver os problemas.`outputs/skill-ensemble-builder.md`- Não.

## 练习(Exercícios)

1. Modificar AdaBoost  Implementar, registar a taxa de precisão de treinamento após cada rodada.

2. Para regressar ao arbusto, a partir de zero, a criação de um arbusto.`max_features=sqrt(n_features)`訓練 100 樹,并对预测求平均──与单树相比差降程度──

3. Em escala de aumento no desenvolvimento, a redução inicial da taxa de parada é de 10 a 10 vezes mais elevada.

4. Utilize três modelos básicos: o logístico regresso, o processo de decisão, o processo de aproximação e o método de construção de um módulo de aprendizagem de regresso lógico.

5. Em um mesmo conjunto de dados, usando o parâmetro padrão para executar XGBoost, será a taxa de precisão comparada com a sua escala de realização a partir de zero.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 装袋（Bagging） | “在随机子集上训练” | 自助聚合：在自助样本上训练模型，通过预测平均降低方差 |
| 提升（Boosting） | “关注难样本” | 顺序训练模型，让每个模型纠正当前集成的错误，以降低偏差 |
| 自适应提升（AdaBoost） | “重新加权数据” | 通过更新样本权重进行提升；给误分类点更高权重，供下一个学习器使用 |
| 梯度提升（Gradient Boosting） | “拟合残差” | 让每个新模型拟合损失函数的负梯度，实现提升 |
| XGBoost | “Kaggle 利器” | 结合正则化、二阶优化和系统级加速技巧的梯度提升 |
| 堆叠（Stacking） | “模型之上再放模型” | 将基模型的预测作为元学习器的输入特征 |
| 随机森林（Random Forest） | “许多随机化的树” | 对决策树进行装袋，并在每次分裂时随机采样特征，以增加多样性 |
| 集成多样性（Ensemble Diversity） | “犯不同的错误” | 模型错误之间必须不相关，集成才有可能优于单个模型 |
| 袋外误差（Out-of-Bag Error） | “免费的验证” | 将未被自助采样抽中的样本（约 36.8%）作为验证集，无须另留数据 |

## 延伸阅读(Ler mais)

- [Schapire 与 Freund：提升方法：基础与算法（Boosting: Foundations and Algorithms）](https://mitpress.mit.edu/9780262526036/)AdaBoost 创始人编写的书
- [Friedman：贪心函数逼近：梯度提升机（Greedy Function Approximation: A Gradient Boosting Machine，2001）](https://doi.org/10.1214/aos/1013203451)O primeiro artigo do artigo
- [Chen 与 Guestrin：XGBoost（2016）](https://arxiv.org/abs/1603.02754):XGBoost 论文
- [Wolpert：堆叠泛化（Stacked Generalization，1992）](https://www.sciencedirect.com/science/article/abs/pii/S0893608005800231): composição de original
- [scikit-learn 集成方法（Ensemble Methods）](https://scikit-learn.org/stable/modules/ensemble.html): prática referência
