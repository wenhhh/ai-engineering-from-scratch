# 决策树与随机森林 ( Árvores de decisão e florestas aleatórias)

> O árvore de decisão é um processo de aprendizagem, mas é uma das ferramentas mais poderosas do aprendizagem de máquina.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1（第 09 课信息论，第 06 课概率）
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- 实现基尼不纯度 (Gini Impurity) 、(Entropy) 和信息增益 (Information Gain) 的计算, encontrar a melhor decisão 树划分──
- A partir de zero construção com pré-cortada de ramos (pre-tono) controle (máxima profundidade, menor número de amostras)
- Utilize auto-assistente采样 (Bootstrap Sampling) 和特征随机化 (Feature Randomization) Construir随机森林,并解释为何能降低方差──
- Comparar média não pureza baixa (MEDA)

## 问题(O problema)

Você tem um conjunto de dados de forma: linha é modelo, linha é característica, uma delas é o objetivo que você quer prever. Você pode usar diretamente a rede neural. Mas para o modelo de dados de forma: árvore de decisão, árvore de aumento de gradiente, o desempenho tem sido superior ao aprendizado profundo.

Por que? Árvores sem necessidade de pré-processamento em relação ao tratamento de características mistas tipo de tipos de valores e tipos de tipos), engenharia sem necessidade de características Engenharia de características) em relação ao tratamento de relações não lineares.

Este curso usa a divisão de dados de forma regressiva de zero construção de decisão árvore, re-construir assim como floresta. Você vai realizar a divisão de dados de dados de cálculo matemático atrás de Kini não é pureza, 、 informação aumenta), e compreender por que a integração de aprendizagem fraca (Lerador fraco) (Ensemble) pode se tornar um aprendizagem forte.

## 概念(O conceito)

### 决策树做什么 (o que uma árvore de decisão faz)

决策树通过提出一连串非问题,把特征空间 (Espaço de características) divide em rectangular.

```mermaid
graph TD
    A["年龄 < 30？"] -->|是| B["收入 > 50k？"]
    A -->|否| C["信用评分 > 700？"]
    B -->|是| D["批准"]
    B -->|否| E["拒绝"]
    C -->|是| F["批准"]
    C -->|否| G["拒绝"]
```

Cada ponto interno irá comparar uma característica com o valor, cada ponto de folha dará uma previsão.

树自顶向下构建,在每个节点选择最能区分数据的特征和值──最好由划分准则 (分标准) define──

### 划分准则:衡量不纯度 (Critérios de separação: medição da impureza)

Cada ponto tem um conjunto de amostras. Depois de separá-los, queremos obter o menor ponto possível, o que significa que cada ponto principal contém a mesma categoria.

**基尼不纯度（Gini Impurity）**Measuramento: Se a distribuição de categorias de acordo com esse ponto for atribuída a um modelo escolhido de forma aleatória, a probabilidade de que o modelo seja erroneamente classificado será menor.

```math
\text{Gini}(S) = 1 - \sum_k p_k^2 \quad \text{where } p_k \text{ is the proportion of class } k \text{ in set } S.
```

Para os pontos puros, todos pertencem a uma classe, Gini = 0. Para as classes, cada classe ocupa 50/50 de divisões, Gini = 0,5.

```
示例：6 只猫，4 只狗

Gini = 1 - (0.6^2 + 0.4^2) = 1 - (0.36 + 0.16) = 0.48
```

**熵（Entropy）**衡量节点中的信息量 (message)                                                                                                                                                                                                                                                         

```math
\text{Entropy}(S) = -\sum_k p_k \log_2(p_k)
```

Para os pontos de pureza, entropia = 0;; para os tipos de divisão de 50/50 de divisão, entropia = 1.0;;

```
示例：6 只猫，4 只狗

Entropy = -(0.6 * log2(0.6) + 0.4 * log2(0.4))
        = -(0.6 * -0.737 + 0.4 * -1.322)
        = 0.442 + 0.529
        = 0.971 bits
```

**信息增益（Information Gain）**É o resultado da redução da taxa de desemprego.

```math
\begin{aligned}
& IG(S, \text{feature}, \text{threshold}) = \text{Impurity}(S) - \text{weighted\_avg}(\text{Impurity}(S_{\text{left}}), \text{Impurity}(S_{\text{right}})) \\[4pt]
& \text{where the weights are the proportions of samples in each child.}
\end{aligned}
```

Cada ponto utiliza algoritmo de ganância: tente cada característica e cada possível valor, selecione o maior aumento de informações de cada característica, valor)

### 划分如何进行(Como funciona a divisão)

对于当前节点中具有 $n$- As características$m$个样本的数据集:

1. Para cada característica$j$($j = 1$Até$n$):
   - 按特征 $j$Para o modelo de ordem
   - Cada ponto entre os valores de cada outro será o valor de candidato
   - 计算每个值的信息增益
2. 选择信息增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增益 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增 增
3. 将数据分为左侧(feature <= praze)
4. Para cada ponto de execução

Este método não garante obter a melhor árvore da área.

### 停止条件(Condições de parada)

 Sem condições de parada, o árvore continuará crescendo até que cada ponto da folha seja puro, ou sem divisão capaz de separar entre as amostras, geralmente se agraciará com uma única amostra

**预剪枝（Pre-pruning）**Na árvore completamente crescer antes de parar de crescer:
- Maxima profundidade: árvore atingir uma profundidade definida quando parar de dividir
- Número mínimo de amostras de cada ponto de folha:$k$个时停止
- Último aumento de informações: melhor divisão trazido Improvimento de impureza menor que o valor quando parar
- Número máximo de pontos: limite de pontos

**后剪枝（Post-pruning）**Primeiro, deixe o árvore crescer completamente, depois,
- 代价复杂度剪枝;;Cost-complexity Pruning,slitt-learn Usage of methods): adicionar com o número de pontos de folha em proporção à punição;; aumentar a punição pode ser obtido em árvores menores
- 误差率降低剪枝(Reduced Error Pruning): Se o removimento de um árvore não aumenta o erro de verificação, é necessário removê-lo

预剪枝更简单、更快──后剪枝通常可以得到更好的树,因为它不会过早停止那些可能引发后续有效分分的分分.

### Usar para regresso de árvores de decisão para regressão)

对于回归 (回归),叶节点的预测是该叶节内目标值的平均值──分分准则也将改变:

Usado**方差减少量（Variance Reduction）**替代信息增益:

```math
VR(S, \text{feature}, \text{threshold}) = \text{Var}(S) - \text{weighted\_avg}(\text{Var}(S_{\text{left}}), \text{Var}(S_{\text{right}}))
```

选择使方差降低最多的划分――树将输入空间划分多个区域,并预测每个区域一个常数 (平均值) 

### 随机森林:集成的力量(Forestas aleatórias: o poder dos conjuntos)

As pequenas variações dos dados podem gerar árvores completamente diferentes.

```mermaid
graph TD
    D["训练数据"] --> B1["自助样本 1"]
    D --> B2["自助样本 2"]
    D --> B3["自助样本 3"]
    D --> BN["自助样本 N"]
    B1 --> T1["树 1<br>（随机特征子集）"]
    B2 --> T2["树 2<br>（随机特征子集）"]
    B3 --> T3["树 3<br>（随机特征子集）"]
    BN --> TN["树 N<br>（随机特征子集）"]
    T1 --> V["汇总预测<br>（多数投票或平均）"]
    T2 --> V
    T3 --> V
    TN --> V
```

As duas fontes aleatórias tornam as árvores diversas:

**自助聚合（Bootstrap Aggregating，Bagging）：**Cada árvore é treinada em uma amostra autônoma, isto é, a amostra que é liberada de dados de treinamento. Em cada amostra autônoma, cerca de 63% das amostras originais aparecem.

**特征随机化（Feature Randomization）：**Cada divisão só considera o conjunto de características selecionadas.$\sqrt{n_{\text{features}}}$, voltando a tempo é$n_{\text{features}}/3$ Isto impede que todas as árvores utilizem a mesma característica dominante para se dividir

关键认识是: para muitos árvores que se relacionam, a média pode reduzir a diferença de tamanho sem aumentar a diferença de tamanho.

### 特征重要性 (Importância das características)

随机森林天然可以提供特征重要性分数── os métodos mais comuns são:

**平均不纯度下降（Mean Decrease in Impurity，MDI）：**Para cada característica, será combinado o número de descidas de impureza que todos os árvores usam para todos os elementos dessa característica.

```math
\text{importance}(\text{feature}_j) = \sum_{\text{nodes where feature}_j \text{ is used}} \frac{n_{\text{samples at node}}}{n_{\text{total samples}}} \cdot \text{impurity\_decrease}
```

Este método é muito rápido, mas tem características de alta cardinalidade e com um grande número de pontos de divisão.

O método de substituição é:**排列重要性（Permutation Importance）**O valor de uma característica é menor, mas a velocidade é mais lenta.

### 树何时胜过神经网络 (Quando as árvores batem as redes neurais)

Em dados de forma geral, árvores e florestas são melhores que redes neuronais, por várias razões:

| 因素 | 树 | 神经网络 |
|--------|-------|----------------|
| 混合类型（数值型 + 类别型） | 原生支持 | 需要编码 |
| 小数据集（< 10k 行） | 效果好 | 过拟合 |
| 特征交互 | 通过划分发现 | 需要架构设计 |
| 可解释性 | 完全透明 | 黑箱 |
| 训练时间 | 分钟级 | 小时级 |
| 超参数（Hyperparameter）敏感性 | 低 | 高 |

Quando os dados têm estrutura espacial ou de sequência (imagem, texto, áudio) a rede neuronal ocupa um lugar privilegiado.

```figure
decision-tree-depth
```

## 动手实现(Construir)

### 第 1 步:基尼不纯度与(Étapes 1: Impuridade e entropia de Gini)

A partir do zero, a realização destes dois princípios de divisão, e a verificação de que eles concordam em que divisão é melhor julgar.

```python
import math

def gini_impurity(labels):
    n = len(labels)
    if n == 0:
        return 0.0
    counts = {}
    for label in labels:
        counts[label] = counts.get(label, 0) + 1
    return 1.0 - sum((c / n) ** 2 for c in counts.values())

def entropy(labels):
    n = len(labels)
    if n == 0:
        return 0.0
    counts = {}
    for label in labels:
        counts[label] = counts.get(label, 0) + 1
    return -sum(
        (c / n) * math.log2(c / n) for c in counts.values() if c > 0
    )
```

### 第 2 步: buscar o melhor划分(Passo 2: encontrar a melhor divisão)

尝试每个特征和每个值, retornar informações 尝试每个特征和每个值, retornar informações 尝试每个特征和每个值, retornar informações 尝试每个特征和每个值, retornar informações 尝试

```python
def information_gain(parent_labels, left_labels, right_labels, criterion="gini"):
    measure = gini_impurity if criterion == "gini" else entropy
    n = len(parent_labels)
    n_left = len(left_labels)
    n_right = len(right_labels)
    if n_left == 0 or n_right == 0:
        return 0.0
    parent_impurity = measure(parent_labels)
    child_impurity = (
        (n_left / n) * measure(left_labels) +
        (n_right / n) * measure(right_labels)
    )
    return parent_impurity - child_impurity
```

### 第 3 步: construir DecisionTree 类(Passo 3: Construir a classe DecisionTree)

 Realizar a regressão  Previsão e a importância das características  Seguir o seguimento.`_build`É o núcleo da árvore: quando o ponto é puro ou atinge a limitação pré-cortada quando se interrompe; caso contrário, escolha a melhor divisão, e regressar ao tratamento dos dois pontos.

```python
import random

class DecisionTree:
    def __init__(self, max_depth=None, min_samples_split=2,
                 min_samples_leaf=1, criterion="gini",
                 max_features=None):
        self.max_depth = max_depth
        self.min_samples_split = min_samples_split
        self.min_samples_leaf = min_samples_leaf
        self.criterion = criterion
        self.max_features = max_features
        self.tree = None
        self.feature_importances_ = None

    def fit(self, X, y):
        self.n_features = len(X[0])
        self.feature_importances_ = [0.0] * self.n_features
        self.n_samples = len(X)
        self.tree = self._build(X, y, depth=0)
        total = sum(self.feature_importances_)
        if total > 0:
            self.feature_importances_ = [
                fi / total for fi in self.feature_importances_
            ]

    def predict(self, X):
        return [self._predict_one(x, self.tree) for x in X]

    def _build(self, X, y, depth):
        if len(set(y)) == 1:
            return {"leaf": True, "value": y[0]}

        if self.max_depth is not None and depth >= self.max_depth:
            return self._make_leaf(y)

        if len(y) < self.min_samples_split:
            return self._make_leaf(y)

        best_feature, best_threshold, best_gain = self._best_split(X, y)

        if best_feature is None or best_gain <= 0:
            return self._make_leaf(y)

        left_X, left_y, right_X, right_y = self._split_data(
            X, y, best_feature, best_threshold
        )

        if len(left_y) < self.min_samples_leaf or len(right_y) < self.min_samples_leaf:
            return self._make_leaf(y)

        weight = len(y) / self.n_samples
        self.feature_importances_[best_feature] += weight * best_gain

        return {
            "leaf": False,
            "feature": best_feature,
            "threshold": best_threshold,
            "left": self._build(left_X, left_y, depth + 1),
            "right": self._build(right_X, right_y, depth + 1),
        }

    def _make_leaf(self, y):
        counts = {}
        for label in y:
            counts[label] = counts.get(label, 0) + 1
        return {"leaf": True, "value": max(counts, key=counts.get)}

    def _best_split(self, X, y):
        best_feature = None
        best_threshold = None
        best_gain = -1.0

        if self.max_features == "sqrt":
            k = max(1, int(math.sqrt(self.n_features)))
            feature_indices = random.sample(range(self.n_features), k)
        elif isinstance(self.max_features, int):
            if self.max_features < 1:
                raise ValueError("max_features must be at least 1 when given as an integer")
            k = min(self.max_features, self.n_features)
            feature_indices = random.sample(range(self.n_features), k)
        else:
            feature_indices = list(range(self.n_features))

        for feature_idx in feature_indices:
            values = sorted(set(X[i][feature_idx] for i in range(len(X))))
            if len(values) <= 1:
                continue

            for i in range(len(values) - 1):
                threshold = (values[i] + values[i + 1]) / 2.0
                left_y = [y[j] for j in range(len(X)) if X[j][feature_idx] <= threshold]
                right_y = [y[j] for j in range(len(X)) if X[j][feature_idx] > threshold]

                if len(left_y) < self.min_samples_leaf or len(right_y) < self.min_samples_leaf:
                    continue

                gain = information_gain(y, left_y, right_y, self.criterion)
                if gain > best_gain:
                    best_gain = gain
                    best_feature = feature_idx
                    best_threshold = threshold

        return best_feature, best_threshold, best_gain

    def _split_data(self, X, y, feature, threshold):
        left_X, left_y, right_X, right_y = [], [], [], []
        for i in range(len(X)):
            if X[i][feature] <= threshold:
                left_X.append(X[i])
                left_y.append(y[i])
            else:
                right_X.append(X[i])
                right_y.append(y[i])
        return left_X, left_y, right_X, right_y

    def _predict_one(self, x, node):
        if node["leaf"]:
            return node["value"]
        if x[node["feature"]] <= node["threshold"]:
            return self._predict_one(x, node["left"])
        return self._predict_one(x, node["right"])
```

### 第 4 步: construir RandomForest 类(Passo 4: Construir a classe RandomForest)

实现自助采样、特征随机化和多数投票 (Voto da maioria)

```python
class RandomForest:
    def __init__(self, n_trees=100, max_depth=None,
                 min_samples_split=2, max_features="sqrt",
                 criterion="gini"):
        self.n_trees = n_trees
        self.max_depth = max_depth
        self.min_samples_split = min_samples_split
        self.max_features = max_features
        self.criterion = criterion
        self.trees = []

    def fit(self, X, y):
        n = len(X)
        for _ in range(self.n_trees):
            indices = [random.randint(0, n - 1) for _ in range(n)]
            X_boot = [X[i] for i in indices]
            y_boot = [y[i] for i in indices]
            tree = DecisionTree(
                max_depth=self.max_depth,
                min_samples_split=self.min_samples_split,
                max_features=self.max_features,
                criterion=self.criterion,
            )
            tree.fit(X_boot, y_boot)
            self.trees.append(tree)

    def predict(self, X):
        all_preds = [tree.predict(X) for tree in self.trees]
        predictions = []
        for i in range(len(X)):
            votes = {}
            for preds in all_preds:
                v = preds[i]
                votes[v] = votes.get(v, 0) + 1
            predictions.append(max(votes, key=votes.get))
        return predictions
```

incluindo toda a implementação completa dos métodos de assistência `code/trees.py`- Não.`code/trees.ts`É uma versão portada de TypeScript que contém a mesma função e apresentação, disponível para uso.`npx tsx code/trees.ts`- Não.

## 实际应用(Use It)

Usar um pouco de aprendizagem, treinar como floresta só precisa de três linhas:

```python
from sklearn.ensemble import RandomForestClassifier
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split

X, y = load_iris(return_X_y=True)
X_train, X_test, y_train, y_test = train_test_split(X, y, random_state=42)

rf = RandomForestClassifier(n_estimators=100, random_state=42)
rf.fit(X_train, y_train)
print(f"Accuracy: {rf.score(X_test, y_test):.4f}")
print(f"Feature importances: {rf.feature_importances_}")
```

Na prática, as árvores aumentadas de gradiente (ex.: XGBoost, LightGBM, CatBoost) são geralmente mais fortes do que as florestas, pois elas são construídas em ordem de árvore, cada árvore corrigindo erros de cada árvore.

## 交付成果(Enviá-lo)

本课产 出 `outputs/prompt-tree-interpreter.md`, esta parte da palavra (Prompt) face a negócios relacionado para explicar a decisão tree划分. A ela fornecer uma boa estrutura de árvore treinada (depensão, características, divisão, valor, precisibilidade), ele vai transformar o modelo em regras comuns, a importância de características de categorização, marcando o excesso de adequação ou fuga, e sugerir o próximo passo a ser feito.

## 练习(Exercícios)

1. Em três categorias de dados em dois níveis, o processo de traçação manual, desenho de margens de decisão é dividido em três categorias.

2. Para regressar ao arbusto, a divisão de quantidade baseada na redução da diferença é realizada.$y = \sin(x) + \text{noise}$de pontos,并拟合你的归归树──绘画树的分段常数预测,与真实曲线对比──

3. A construção contém 1⁄5,10⁄50⁄200 árvores de árvores.

4. Em cinco conjuntos de dados diferentes, a comparação entre a inpuridade e os efeitos de um código de divisão, a taxa de precisão e a profundidade de um árvore são quase todos os mesmos.

5.  Realizar a importância da classificação. Em um conjunto de dados de um recurso para alto número de bases de dados, compará-lo com a importância do MDI.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 决策树（Decision Tree） | “用于预测的流程图” | 通过学习一系列 if/else 划分，将特征空间分成矩形区域的模型 |
| 基尼不纯度（Gini Impurity） | “节点有多混杂” | 在节点处将随机样本误分类的概率。0 = 纯净，0.5 = 二分类的最大不纯度 |
| 熵（Entropy） | “节点中的混乱程度” | 节点的信息量。0 = 纯净，1.0 = 二分类的最大不确定性。源自信息论 |
| 信息增益（Information Gain） | “划分有多好” | 划分后不纯度的下降量，是选择划分的贪心准则 |
| 预剪枝（Pre-pruning） | “提前停止树生长” | 设置最大深度、最小样本数或最小增益阈值，让树提前停止生长 |
| 后剪枝（Post-pruning） | “长完再修剪” | 先让树完全长成，再移除不能改善验证表现的子树 |
| 自助聚合（Bootstrap Aggregating，Bagging） | “在随机子集上训练” | 每个模型在不同的有放回随机样本上训练 |
| 随机森林（Random Forest） | “一堆树” | 决策树的集成，每棵树在自助样本上训练，每次划分使用随机特征子集 |
| 特征重要性（Mean Decrease in Impurity，MDI） | “哪些特征重要” | 每个特征贡献的不纯度下降总量，在所有树和节点上求和 |
| 排列重要性（Permutation Importance） | “打乱后检查” | 随机打乱特征值后准确率的下降量。对于噪声特征，比 MDI 更可靠 |
| 方差减少量（Variance Reduction） | “回归版信息增益” | 回归树中与信息增益对应的量。选择使目标方差下降最多的划分 |
| 自助样本（Bootstrap Sample） | “有重复的随机样本” | 从原始数据集中有放回抽取的随机样本。大小相同，但包含重复项 |

## 延伸阅读(Ler mais)

- [Breiman：随机森林（Random Forests，2001）](https://link.springer.com/article/10.1023/A:1010933404324)- 随机森林的原始论文
- [Grinsztajn 等：为什么树模型在表格数据上仍然优于深度学习？（2022）](https://arxiv.org/abs/2207.08815)- Comparar rigorosamente as redes de árvores e neurais em tarefas de formação
- [scikit-learn 决策树文档](https://scikit-learn.org/stable/modules/tree.html)- incluindo orientações práticas de ferramentas visíveis
- [XGBoost：可扩展的树提升系统（Chen 与 Guestrin，2016）](https://arxiv.org/abs/1603.02754)- 主导 Kaggle's gradiente提升论文
