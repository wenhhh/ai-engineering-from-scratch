# 降维(Reduzir a dimensão)

> Alta dimensão de dados contendo estrutura, observado de um ponto de vista adequado, pode-se descobrir.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉）、第 02 课（向量、矩阵与运算）、第 03 课（特征值与特征向量）、第 06 课（概率与分布）
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- Desde zero realçar análise de componentes principais: análise de componentes principais, PCA: centralização de dados, cálculo de cores diferentes, características, descomposição e projeção
- 使用解释方差比(Ratio de Variância Explicada) vs. Elbow法(Método do Elbo) Selecionar a quantidade de componentes principais
- Comparar PCA, t-SNE e UMAP para números MNIST para realizar efeitos de visualização em segundo grau, e explicar o peso deles
-  aplicativo 带径向基函数核(Radial Base Function,RBF) do núcleo PCA, separada do padrão PCA 无法处理的非线性数据结构

## 问题(O problema)

Em seu datacenter, cada amostra tem 784 características. Podem ser valores de imagem digitais escritos à mão, níveis de expressão genética ou sinais de comportamento do usuário. Você não pode visualizar 784 dimensões, não pode desenhá-las, nem sequer pode imaginar em seu cérebro.

Mas estes 784 caracteres são muito redundantes. A informação real está localizada numa curva muito pequena. Descreve um "7" escrito por uma mão.

降维就是寻找这个更小的曲面──它把784维数据压缩到2、10或50维,同时保留重要结构──

## 概念(O conceito)

### A maldição da dimensão.

O espaço elevado viola a percepção.

**距离失去意义。**Em um espaço elevado, a distância entre dois pontos arbitrários tende a ser a mesma. Se cada ponto estiver distante dos outros, a busca próxima não funcionará.

```
维度         平均距离比（随机点之间的最大值/最小值）
2            ~5.0
10           ~1.8
100          ~1.2
1000         ~1.02
```

**体积集中在角落。** $d$维单位超立方体有 $2^d$个角── Em 100 dimensiones, quase todos os volumos estão localizados em um canto distante do centro── dados de pontos espalhados até a borda, o modelo na região interna não tem dados suficientes──

**数据需求呈指数增长。**Para manter a mesma densidade de amostra, de 2 dimensiones expandindo para 20 dimensiones significa necessidade.$10^{18}$倍的数据――数据永远不够―― Dimensiões reduzidas podem tornar a densidade de dados de volta ao nível disponível――

### PCA: busca importantes direcções

O PCA procura o maior eixo de variação de dados.

算法如下:

```
1. 中心化数据             （每个特征减去其均值）
2. 计算协方差             （特征如何共同变化）
3. 特征分解               （寻找主要方向）
4. 按特征值排序           （方差最大的在前）
5. 投影                   （保留前 k 个特征向量，丢弃其余）
```

Por que usar características de descomposição? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ? ?

```mermaid
graph LR
    A["原始数据（二维）\n数据同时沿\nx 和 y 方向分散"] -->|"PCA 旋转"| B["PCA 之后\nPC1 捕捉伸展方向的分布\nPC2 捕捉狭窄方向的分布\n丢弃 PC2 只损失少量信息"]
```

- **PCA 之前：**Número de pontos de distribuição em direção ao canto, atravessando os dois eixos
- **PCA 之后：**坐标系旋转, fazer PC1 em direção à maior diferença de quadros (extensão), PC2 em direção à menor diferença de quadros (estensão de quadros)
- **降维：** Perder PC2  equivale a projetar dados para PC1, apenas perder pouca quantidade de informação

### 解释方差比(Reição de variância explicada)

Cada componente principal (o componente principal) capta uma parte da diferença geral, a diferença de explicação diz-te que esta parte tem mais grande.

```
主成分       特征值        解释方差比         累积值
PC1          4.73          0.473              0.473
PC2          2.51          0.251              0.724
PC3          1.12          0.112              0.836
PC4          0.89          0.089              0.925
...
```

Quando a diferença de explicação acumulada atinge 0,95, estes componentes principais capturam 95% da informação.

### 选择主成分数量 (escolher o número de componentes)

Três estratégias:

1. **阈值。**Mantém o suficiente de ingredientes essenciais, explica 9095% de diferença.
2. **肘部法。** desenhar as diferenças de interpretação de cada componente principal, procurar a posição de precipitação.
3. **下游性能。**Usar PCA fazer preprocessamento, escavação $k$E não medir a taxa de precisão do modelo.$k$- Não.

### t-SNE: conservar vizinhanças)

t-SNE) especializada em conceção visual. Ele irá manter a proximidade entre os pontos.

直觉是: em espaço primitivo, de acordo com a distribuição de probabilidade de ponto de cálculo em relação à distância. Probabilidade de ponto próximo é alta, probabilidade de ponto distante é baixa.

Os principais elementos do t-SNE:
- Não linear. Pode desenvolver PCA.
- 随机性── diferentes operações ocorrerão diferentes estruturas──
- 困惑度(perplexidade)参数控制考虑多少邻居(典型范围:550)。
- A distância entre o produto e o produto não tem significado, só que o produto tem significado em si mesmo.
- O Big Data é mais lento, por definição, mais complexo.$O(n^2)$- Não.

### UMAP:更快且更好地保留全局结构(UMAP: mais rápida, melhor estrutura global)

统一流形近似与投影 (Uniform Manifold Approximation and Projection, UMAP) é um método de trabalho semelhante ao T-SNE, mas com duas vantagens:
- Mais rapidamente, utiliza um mapa de proximidade aproximada, sem calcular a distância.
- A estrutura global é melhor. A posição relativa de cada saída é geralmente mais significativa do que a de T-SNE.

UMAP em alto espaço construção aumentou o poder de mapa, Representação Topológica Fuzzy), novamente procurando o máximo possível para manter o plano de baixo nível.

关键参数:
- `n_neighbors`O valor é maior, a estrutura total é maior.
- `min_dist`O resultado é o resultado de uma análise de dados.

### 如何选择方法(Quando usar qual)

| 方法 | 使用场景 | 保留内容 | 速度 |
|--------|----------|-----------|-------|
| PCA | 训练前预处理 | 全局方差 | 快（精确），可处理数百万样本 |
| PCA | 快速探索性可视化 | 线性结构 | 快 |
| t-SNE | 可用于发表的二维图 | 局部邻域 | 慢（理想情况为 < 10k 样本） |
| UMAP | 大规模二维可视化 | 局部及部分全局结构 | 中等（可处理数百万样本） |
| PCA | 模型特征降维 | 按方差排序的特征 | 快 |
| t-SNE / UMAP | 理解簇结构 | 簇的分离情况 | 中等到慢 |

experiência: Preprocessamento e compressão de dados usando PCA, necessitam de estrutura em dois dimensões visualizada quando usam t-SNE ou UMAP。

### 核主成分分析 (PCA do núcleo)

標準PCA 尋找线性子空間,旋轉坐标系并丟坐轴── mas se os dados estiverem em forma de fluxo não-linear, não pode ser usado para a separação direta,標準PCA 无法提供帮助──

核PCA em alta dimensão característico induzido pelo núcleo função de espaço aplicado PCA, não calcula claramente o sitão desse espaço.

算法如下:
1. 计算核矩阵 $K$, entre os $K_{ij} = k(x_i, x_j)$
2. Em característico espaço em centro
3. Para a desintegração da matriz nuclear após a centralização
4. Há um grande número de pessoas que estão a fazer isso.$1/\sqrt{\text{eigenvalue}}$缩放) é o lançamento

常见核函数:

| 核 | 公式 | 适用情况 |
|--------|---------|----------|
| 径向基函数（RBF，高斯） | $\exp(-\gamma \lVert x - y \rVert^2)$ | 多数非线性数据、光滑流形 |
| 多项式（Polynomial） | $(x \cdot y + c)^d$ | 多项式关系 |
| Sigmoid | $\tanh(\alpha x \cdot y + c)$ | 类似神经网络的映射 |

核 PCA 与标准 PCA 的选择:

| 标准 | 标准 PCA | 核 PCA |
|-----------|-------------|------------|
| 数据结构 | 线性子空间 | 非线性流形 |
| 速度 | $O(\min(n^2 d, d^2 n))$ | $O(n^2 d + n^3)$ |
| 可解释性 | 主成分是特征的线性组合 | 主成分无法直接从特征角度解释 |
| 可扩展性 | 可处理数百万样本 | 核矩阵为 $n \times n$，受内存限制 |
| 重建 | 直接逆变换 | 需要原像近似（Pre-image Approximation） |

 经典例是二维同心圆:两圈点,一圈位于另一圈内部――标准PCA Colocar-os projetados na mesma linha, para classificação inútil―― usar PCA nuclear de RBF 核将内圈和外圈映射到不同区域,使它们线性可分――

### 重建误差 (Erro de reconstrução)

Como é que se reduz a 784 a 50?

衡量重建差:
1. O que é que é o que é ?$k$维:$X_{\text{reduced}} = X W_k$
2. - Não .$\hat{X} = X_{\text{reduced}} W_k^T$
3. 计算均方误差 (Mediano erro quadrado, MSE):$\text{mean}((X - \hat{X})^2)$

No que diz respeito à PCA, existe uma relação simples entre o erro de reconstrução e o erro de interpretação:

```math
\begin{aligned}
\text{Reconstruction error} &= \text{sum of eigenvalues NOT included} \\
\text{Total variance} &= \text{sum of ALL eigenvalues} \\
\text{Fraction lost} &= \frac{\text{sum of dropped eigenvalues}}{\text{sum of all eigenvalues}}
\end{aligned}
```

Cada componente principal é explicado de forma diferente:

```math
\text{explained\_ratio}_k = \frac{\text{eigenvalue}_k}{\sum \text{all eigenvalues}}
```

Em termos de número de componentes principais para o eixo vertical, a diferença entre os eixos longitudinais e os eixos longitudinais, obtém-se um número de componentes principais para o eixo vertical.
- 曲线趋平处(收益递减)
- 累积方差越过值处(normalmente em 0,90 ou 0,95)
- O desempenho das missões entra na plataforma

O erro de construção não só pode ser usado para escolher$k$, também pode ser usado para exames anormais: um modelo de reconstrução com alto erro de construção não é conforme com o valor de separação do espaço de estudo.

```figure
pca-axes
```

## 动手实现(Construir)

TypeScript 移植版 está localizado em`code/dim_reduction.ts`❖MNIST 演示需要小学学习,因此只运行在Python中──

```bash
python3 code/dim_reduction.py
npx tsx code/dim_reduction.ts
```

### 第 1 步: desde zero implementar PCA(Passo 1: PCA a partir do zero)

```python
import numpy as np

class PCA:
    def __init__(self, n_components):
        self.n_components = n_components
        self.components = None
        self.mean = None
        self.eigenvalues = None
        self.explained_variance_ratio_ = None

    def fit(self, X):
        self.mean = np.mean(X, axis=0)
        X_centered = X - self.mean

        cov_matrix = np.cov(X_centered, rowvar=False)

        eigenvalues, eigenvectors = np.linalg.eigh(cov_matrix)

        sorted_idx = np.argsort(eigenvalues)[::-1]
        eigenvalues = eigenvalues[sorted_idx]
        eigenvectors = eigenvectors[:, sorted_idx]

        self.components = eigenvectors[:, :self.n_components].T
        self.eigenvalues = eigenvalues[:self.n_components]
        total_var = np.sum(eigenvalues)
        self.explained_variance_ratio_ = self.eigenvalues / total_var

        return self

    def transform(self, X):
        X_centered = X - self.mean
        return X_centered @ self.components.T

    def fit_transform(self, X):
        self.fit(X)
        return self.transform(X)
```

### 第 2 步:在合成数据上测试 (fase 2: teste em dados sintéticos)

```python
np.random.seed(42)
n_samples = 500

t = np.random.uniform(0, 2 * np.pi, n_samples)
x1 = 3 * np.cos(t) + np.random.normal(0, 0.2, n_samples)
x2 = 3 * np.sin(t) + np.random.normal(0, 0.2, n_samples)
x3 = 0.5 * x1 + 0.3 * x2 + np.random.normal(0, 0.1, n_samples)

X_synthetic = np.column_stack([x1, x2, x3])

pca = PCA(n_components=2)
X_reduced = pca.fit_transform(X_synthetic)

print(f"Original shape: {X_synthetic.shape}")
print(f"Reduced shape:  {X_reduced.shape}")
print(f"Explained variance ratios: {pca.explained_variance_ratio_}")
print(f"Total variance captured: {sum(pca.explained_variance_ratio_):.4f}")
```

### 第 3 步:二维 MNIST 数字(Passo 3: Números MNIST em 2D)

```python
from sklearn.datasets import fetch_openml

mnist = fetch_openml("mnist_784", version=1, as_frame=False, parser="auto")
X_mnist = mnist.data[:5000].astype(float)
y_mnist = mnist.target[:5000].astype(int)

pca_mnist = PCA(n_components=50)
X_pca50 = pca_mnist.fit_transform(X_mnist)
print(f"50 components capture {sum(pca_mnist.explained_variance_ratio_):.2%} of variance")

pca_2d = PCA(n_components=2)
X_pca2d = pca_2d.fit_transform(X_mnist)
print(f"2 components capture {sum(pca_2d.explained_variance_ratio_):.2%} of variance")
```

### 第 4 步:与 sklearn比较(Passo 4: Comparar com sklearn)

```python
from sklearn.decomposition import PCA as SklearnPCA
from sklearn.manifold import TSNE

sklearn_pca = SklearnPCA(n_components=2)
X_sklearn_pca = sklearn_pca.fit_transform(X_mnist)

print(f"\nOur PCA explained variance:     {pca_2d.explained_variance_ratio_}")
print(f"Sklearn PCA explained variance: {sklearn_pca.explained_variance_ratio_}")

diff = np.abs(np.abs(X_pca2d) - np.abs(X_sklearn_pca))
print(f"Max absolute difference: {diff.max():.10f}")

tsne = TSNE(n_components=2, perplexity=30, random_state=42)
X_tsne = tsne.fit_transform(X_mnist)
print(f"\nt-SNE output shape: {X_tsne.shape}")
```

### 第 5 步:UMAP比较(Passo 5: Comparação UMAP)

```python
try:
    from umap import UMAP

    reducer = UMAP(n_components=2, n_neighbors=15, min_dist=0.1, random_state=42)
    X_umap = reducer.fit_transform(X_mnist)
    print(f"UMAP output shape: {X_umap.shape}")
except ImportError:
    print("Install umap-learn: pip install umap-learn")
```

## 实际应用(Use It)

Usar PCA 作为分类器前的预处理:

```python
from sklearn.decomposition import PCA as SklearnPCA
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score

X_train, X_test, y_train, y_test = train_test_split(
    X_mnist, y_mnist, test_size=0.2, random_state=42
)

results = {}
for k in [10, 30, 50, 100, 200]:
    pca_k = SklearnPCA(n_components=k)
    X_tr = pca_k.fit_transform(X_train)
    X_te = pca_k.transform(X_test)

    clf = LogisticRegression(max_iter=1000, random_state=42)
    clf.fit(X_tr, y_train)
    acc = accuracy_score(y_test, clf.predict(X_te))
    var_captured = sum(pca_k.explained_variance_ratio_)
    results[k] = (acc, var_captured)
    print(f"k={k:>3d}  accuracy={acc:.4f}  variance={var_captured:.4f}")
```

远未达到784维时, performance就进入平台期──该平台期就是适合使用配置点──

## 交付成果(Enviá-lo)

本课交付:
- `outputs/skill-dimensionality-reduction.md`- para a escolha de competências técnicas adequadas para determinadas tarefas

## 练习(Exercícios)

1. 修改 PCA 类,使其支持 `inverse_transform`△ separadamente com 10、50 和 200 个主要成分重建MNIST 数字, imprimir seus próprios erros de reconstrução (%) com o valor médio dos dados originais ().

2. Em um mesmo MNIST, separadamente usando a confusão 5、30 和 100 运行 t-SNE── descrever como a saída muda── Por que a confusão afeta a intensidade?

3. Tome um que contém 50 características, dos quais apenas 5 fornecem dados de dados.`sklearn.datasets.make_classification`O PCA, que é aplicado em todos os tipos de dados, é um sistema de análise de dados de 5 dimensões.

### 提示(Pensas)

**练习 1。**阅读 `PCA`类中 `inverse_transform`, e para cada número de componentes principais se adequam separadamente a um modelo.`reconstruction_error`• Com o aumento do número de componentes principais, o erro deve diminuir.

**练习 2。**Em um mesmo episódio só mudam.`perplexity`Para o`sklearn.manifold.TSNE`拟合三次,并使用相同 `random_state`                                                                                                                                                                                                                                                              

**练习 3。**调用 `make_classification(n_features=50, n_informative=5, n_redundant=45)`,拟合 `PCA`Não imprimiram diferenças de explicação acumuladas. As características redundantes são a combinação de características de informação, por isso a curva em 5 componentes principais chega a quase 1.0 .`n_redundant=0`O resto de 45 caracteres são transformados em ruídos independentes, e a curva não se torna mais suave.

## 关键术语(Condimentos-chave)

| 术语 | 通俗说法 | 实际含义 |
|------|----------------|----------------------|
| 维度灾难（Curse of Dimensionality） | “特征太多” | 随维度增加，距离、体积和数据密度都表现得违背直觉，模型需要指数增长的数据来弥补。 |
| 主成分分析（PCA） | “减少维度” | 旋转坐标系，使轴对齐最大方差方向，然后丢弃低方差轴。 |
| 主成分（Principal Component） | “重要方向” | 协方差矩阵的特征向量，即特征空间中数据变化最多的方向。 |
| 解释方差比（Explained Variance Ratio） | “这个成分有多少信息” | 一个主成分捕捉的总方差比例。将前 $k$ 个比例求和，可知 $k$ 个成分保留了多少信息。 |
| 协方差矩阵（Covariance Matrix） | “特征如何相关” | 对称矩阵，其中 $(i,j)$ 项衡量特征 $i$ 和 $j$ 如何共同变化，对角项为各特征的方差。 |
| t 分布随机邻域嵌入（t-SNE） | “那个聚类图” | 通过保留点对邻域概率将高维数据映射到二维的非线性方法，适合可视化，不适合预处理。 |
| 统一流形近似与投影（UMAP） | “更快的 t-SNE” | 基于拓扑数据分析的非线性方法，保留局部和部分全局结构，比 t-SNE 更易扩展。 |
| 困惑度（Perplexity） | “t-SNE 的调节旋钮” | 控制每个点考虑的有效邻居数量。低困惑度关注很局部的结构，高困惑度捕捉更广泛的模式。 |
| 流形（Manifold） | “数据所在的曲面” | 嵌入高维空间的低维曲面。一张在三维空间中揉皱的纸就是二维流形。 |

## 延伸阅读(Ler mais)

- [主成分分析教程](https://arxiv.org/abs/1404.1100)(Shlens) - Desde a base começaram claramente a promover PCA
- [如何有效使用 t-SNE](https://distill.pub/2016/misread-tsne/)(Wattenberg etc) -                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       
- [UMAP 文档](https://umap-learn.readthedocs.io/)- Orientação teórica e prática fornecida pelos autores da UMAP
