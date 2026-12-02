# 范数与距离 (Normas e distâncias)

> A função distância define o significado de semelhança.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉，Linear Algebra Intuition）、第 02 课（向量、矩阵与运算，Vectors, Matrices & Operations）
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- Desde zero realização de L1、L2、余弦、马氏、杰卡德和编辑距离函数
- Para determinar a máquina de aprendizagem (Machine Learning, ML) tarefa escolher a medida de distância adequada,并 explicar por que outros programas não são adequados
- A L1 、 L2                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       
- Demonstra como um conjunto de dados em diferentes dimensões gerar diferentes proximidades

## 问题(O problema)

Você tem dois vectores, pode ser um word embedding (Word Embedding) ∙ User Image, também pode ser um image array. Você precisa saber: eles estão muito próximos?

A resposta depende completamente da função de distância que você escolher. Em uma medida, dois pontos de dados podem ser próximos, em outra, mas distantes.

Não existe melhor distância de uso geral. L2  Aplica-se para dados espaciais. 余弦相似度. Cossina Similarity.

Esta aula consiste em construir várias funções de distância principais a partir de zero, demonstrar as suas respectivas situações de aplicação e demonstrar como os mesmos dados geram diferentes proximidades completamente diferentes em função da quantidade.

## 核心概念 (O conceito)

### 范数:衡量向量大小(Normas: medição de magnitude de vetor)

范数(Normal) Messa de velocidades 大小── Cada função de distância entre dois velocidades pode ser escrita em seu diferencial de velocidades:$d(a, b) = \lVert a - b \rVert$ Portanto, compreender o número é compreender a distância

### L1 范数与曼哈顿距离(L1 Norma (Manhátan distância))

L1 范数将所有分量的绝对值相加.

```math
\lVert x \rVert_1 = |x_1| + |x_2| + \cdots + |x_n|
```

É chamado de distância de Manhattan, porque é medido em uma rede urbana que só pode percorrer o percurso de um eixo de rotina, não pode percorrer o caminho de um canto.

```text
点 A = (1, 1)
点 B = (4, 5)

L1 距离 = |4-1| + |5-1| = 3 + 4 = 7

在网格上，你向东走 3 个街区，再向北走 4 个街区。
```

Qual é o problema?
- 高维稀疏数据(文本特征、独热编码,One-Hot Encoding)
- 需要对异常值具有鲁棒性时 (                                                                                                                                                                                                                                                         
- Características de seleção (L1 正则化促进稀疏性)

Com L1 正则化 (Lasso) 联系: 在损失函数中加入 $\lVert w \rVert_1$, punição do peso é um valor absoluto e o seu valor é zero. Isso levará o peso a zero, realizando a seleção automática de características.

Com relação à função de perda: média absoluta de erro (MAE) é o valor médio da distância entre o valor previsto e o valor-alvo L1.

### L2 范数与欧氏距离(L2 Norma (distância euclidiana))

L2 范数对应直线距离,即分量平方和的平方根──

```math
\lVert x \rVert_2 = \sqrt{x_1^2 + x_2^2 + \cdots + x_n^2}
```

É a distância entre as aulas de geografia, que é a razão.$n$维空间中的推广──

```text
点 A = (1, 1)
点 B = (4, 5)

L2 距离 = sqrt((4-1)^2 + (5-1)^2) = sqrt(9 + 16) = sqrt(25) = 5.0

沿直线斜穿网格。
```

Qual é o problema?
- 低维到中维的连续数据
- Características de medida
- 物理距离(空间数据、传感器读数)
- 像素级图像相似性 (paralelo)

Relação com L2 (Ridge)$\lVert w \rVert_2^2$, vai castigar o peso do peso, não é diferente do L1, não vai levar o peso para zero, mas em proporção vai reduzir o peso da propriedade para zero. L2  punição formará um círculo de restrição de área, não há um ponto superior no eixo do estábulo.

Relação com a função de perda: média de erro (MSE) é o valor médio de L2 de distância quadrada.

```math
\begin{aligned}
\text{MAE (L1 loss):} \quad & |y - \hat{y}| && \text{Linear penalty. Robust to outliers.} \\
\text{MSE (L2 loss):} \quad & (y - \hat{y})^2 && \text{Quadratic penalty. Sensitive to outliers.}
\end{aligned}
```

### Lp 范数:通用范数族(Lp Normas: a família geral)

L1 e L2 são exemplos de Lp 范数:

```math
\lVert x \rVert_p = (|x_1|^p + |x_2|^p + \cdots + |x_n|^p)^{1/p}
```

Não é igual .$p$值产生不同形的单位球 (单位球) (conjunto de todos os pontos constituídos com um ponto de origem não superior a 1; abaixo figura para sua borda):

```text
p=1:    菱形              （顶点位于坐标轴上）
p=2:    圆/球             （通常的圆球）
p=3:    超椭圆            （圆角正方形）
p=inf:  正方形/超立方体   （平直边沿着坐标轴）
```

### L 无穷范数与切比雪夫距离(L-infinity Norm (distância de Chebyshev))

- Não .$p$趋向无限时,Lp 范数收到最大分量绝对值──

```math
\lVert x \rVert_\infty = \max(|x_1|, |x_2|, \ldots, |x_n|)
```

A distância entre dois pontos é determinada pela maior diferença de dimensões, sendo que as restantes dimensões são ignoradas.

```math
\begin{aligned}
\text{Point } A &= (1, 1) \\
\text{Point } B &= (4, 5) \\[6pt]
L_\infty \text{ distance} &= \max(|4-1|, |5-1|) = \max(3, 4) = 4
\end{aligned}
```

何時使用 L 无穷范数:
- 关心任意单维度上最坏偏差时
- 棋盘游戏(国际象棋的王按 L 无限距离移动:任意方向走一步的价格都是1)
- 制造公差 ((cada dimensão tem de cumprir os requisitos)

### 余弦相似度与余弦距离 (Cosine Similarity and Cosine Distance)

O êxodo de semelhança mede os ângulos entre dois veículos, ignorando-os em grandeza.

```math
\text{cos\_sim}(a, b) = \frac{a \cdot b}{\lVert a \rVert_2 \, \lVert b \rVert_2}
```

Sua gama de -1 ((direção相反) a +1 ((direção mesma) ⋅

余弦距离(Cosine Distance)将其转换为距离:cosine_distance = 1 - cosine_similarity──范围从0(方向相同) 到2(方向相反)──

```math
\begin{aligned}
& a = (1, 0) \qquad b = (1, 1) \\[6pt]
& \text{cos\_sim} = \frac{1 \cdot 1 + 0 \cdot 1}{1 \cdot \sqrt{2}} = \frac{1}{\sqrt{2}} = 0.707 \\
& \text{cos\_dist} = 1 - 0.707 = 0.293
\end{aligned}
```

Por que a semelhança de fios dominou no tratamento e emplacamento de linguagem natural: em relação ao texto, a duração do arquivo não deve afetar a semelhança.

Qual é a sua posição?
- 文本相似性(词频-逆文档频率(Term FrequencyInverse Document Frequency,TF-IDF)向量、词嵌入、句子嵌入)
- Qualquer grandeza é ruído, direção é o campo do sinal.
- 推系统( usuário preferência
- 嵌入搜索(向量数据库 quase sempre é usado余弦或点积)

### 点积相似度与余弦相似度对比 (Ponto de semelhança do produto vs. semelhança do cosino)

两个向量的点积(Dot Produto)为:

```math
\begin{aligned}
a \cdot b &= a_1 b_1 + a_2 b_2 + \cdots + a_n b_n \\
&= \lVert a \rVert \, \lVert b \rVert \cos(\text{angle})
\end{aligned}
```

A semelhança de dois eixos é a de um ponto de grandeza para outro ponto de grandeza.

```math
\text{If } \lVert a \rVert = 1 \text{ and } \lVert b \rVert = 1: \quad a \cdot b = \cos(\text{angle between } a \text{ and } b)
```

两者何时不同: ponto积包含大小信息──向量越大,点积分数越高── isto é importante no sistema de pesquisa de projetos que se esperam mais altos, o volume de informação maior carregando um sinal de qualidade ou importância oculta──

```text
a = (3, 0)    b = (1, 0)    c = (0, 1)

dot(a, b) = 3     dot(a, c) = 0
cos(a, b) = 1.0   cos(a, c) = 0.0

两者对方向的判断一致，但点积还反映大小。
```

实践中:
- Só precisa de direção semelhança quando usar o outro
- Bigó porta informações significativas
- 许多向量数据库 ((Pinecone、Weaviate、Qdrant) permite-lhe escolher entre os dois
- Se o embuxo já foi realizado L2 归一化, escolher qual é o mesmo

### Distância de Mahalanobis

欧氏距离 (Euclidean Distance) é igual a todas as dimensões.

马氏距離考虑数据的协方差 (covariance) estrutura

```math
d_M(x, y) = \sqrt{(x - y)^T S^{-1} (x - y)}
```

Entre eles $S$Para os dados, a coesão é uma questão de tempo.

Em intuito, a distância de Mace é calculada em L2  distancia no espaço após a mudança.$S$É uma unidade de rectangular (tradução não correlacionada e diferença de 1,), a distância de mar é reduzida para a distância de c.

```text
例如：身高与体重相关。
身高 6'2"、体重 180 磅的人并不异常。
身高 5'0"、体重 180 磅的人则异常。

欧氏距离可能认为两者离均值一样远。
马氏距离会正确地将第二个人识别为异常值，
因为它考虑了身高与体重的相关性。
```

Qual é a distância do carro?
- 异常值检测(与平均值的马氏距离很大点就是异常值)
- As características variam e existem questões de categorias relacionadas.
- Há dados suficientes para estimar a relação de diferença
- 制造业质量控制 (Control do processo de transformação)

### 杰卡德相似度:用于集合(Jaccard Similarity (para conjuntos))

杰卡德相似度 (Jaccard Similarity) mede a intensidade de sobreposição de dois conjuntos.

```math
J(A, B) = \frac{|A \cap B|}{|A \cup B|}
```

Seu alcance de 0 ((( não se sobrepõe) a 1 (( conjunto é o mesmo) ▽ 杰卡德距离 = 1 - 杰卡德相似度──

```text
A = {cat, dog, fish}
B = {cat, bird, fish, snake}

交集 = {cat, fish}         大小 = 2
并集 = {cat, dog, fish, bird, snake}  大小 = 5

杰卡德相似度 = 2/5 = 0.4
杰卡德距离 = 0.6
```

Qual é a sua taxa de comparação?
- Comparar etiquetas, categorias ou coleção de características
- Baseado em termos de aparição e não frequência
- Próximo: "Ao menos que você seja um homem, você pode ser um homem".
- Comparar dados de existência/inexistência)
- 评估分割模型 (→ 交并比)                                                                                                                                                                                                                                                          

### 编辑距离与莱文斯坦距离(Editar Distância (Levenshtein Distance))

编辑距离统计将一个字符串变成另一个字符串所需的最小单字符操作次数――操作包括插入,删除或替换――

```text
"kitten" -> "sitting"

kitten -> sitten  （替换 k -> s）
sitten -> sittin  （替换 e -> i）
sittin -> sitting （插入 g）

编辑距离 = 3
```

Utilize动态规划(Dynamic Programming) calcular── preencher uma matriz, entre os quais elementos $(i, j)$É um símbolo de um$i$个字符与字符串 B 的前 $j$个字符之间的编辑距离──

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

Qual é a distância entre os dois?
- 拼写 checagem e correção
- 脱氧核糖核酸 (DNA) (doce de oxigênio, DNA)
- 字符串模糊匹配
- 杂乱文本数据去重

### KL 散度: não distância, mas habitualmente é chamado de distância

KL 散度(Kullback-Leibler Divergence,KL) mede uma probabilidade de distribuição e diferença de outra distribuição.

```math
D_{KL}(P \,\|\, Q) = \sum_x p(x) \log\frac{p(x)}{q(x)}
```

关键性质:KL 散度**不对称**- Não.

```math
D_{KL}(P \,\|\, Q) \ne D_{KL}(Q \,\|\, P)
```

Isto significa que não satisfaz os requisitos básicos da quantidade de distância, nem satisfaz os três esquemas de desigualdade.

Está a caminho de KL$(D_{KL}(P \Vert Q))$É o valor médio de busca$Q$尝试覆盖 $P$Todos os modelos.
Reverso KL $(D_{KL}(Q \Vert P))$É o que eu quero dizer.$Q$ focalização $P$De um único modelo.

Como é que eu vou ver o KL ?
- 变分自编码器(Variation Autoencoder,VAE):证据下界(Evidência Lower Bound,ELBO)
- Conhecimento Distilação: estudantes tentam combinar a distribuição do professor
- 基于人类反的强化学习(Reforço Aprendizagem do Feedback Humano,RLHF):KL 惩罚使微调模型保持接近基础模型
- 策略梯度方法(Política Gradiente Métodos):约束策略更新

### 瓦瑟斯坦距离与推土机距离 ((Distância de Wasserstein (Distância do Mover da Terra))

O que é que é necessário para uma distribuição de probabilidade?

```math
W(P, Q) = \inf_{\gamma} \mathbb{E}[d(x, y)] \quad \text{(over all transport plans } \gamma\text{)}
```

Para uma distribuição de dimensão, simplifica-se para a função de distribuição acumulada (CDF) de diferença de valor absoluto:

```math
W_1(P, Q) = \int |\text{CDF}_P(x) - \text{CDF}_Q(x)| \, dx
```

瓦瑟斯坦 Distância porquê importante:
- É a verdadeira medida (relação, satisfação, não é igual).
- Mesmo que a distribuição não se sobreponha também pode fornecer gradiente (já que a KL 散度 tendencia em infinito)
- Esta natureza faz com que ele se torne o núcleo de Wasserstein GAN, WGAN) que resolveu o problema de formação instável da geradora original

```text
不重叠的分布：

P: [1, 0, 0, 0, 0]    Q: [0, 0, 0, 0, 1]

KL 散度：无穷大（零的对数）
瓦瑟斯坦距离：4（将所有质量移动 4 个箱位）

瓦瑟斯坦距离提供有意义的梯度，KL 则不能。
```

Qual é a distância entre os dois pontos?
- GAN 训练(WGAN、WGAN-GP)
- Comparar distribuição
- 最优传输(Optimo transporte) problema
- 图像检索(比较颜色直方图)

### Por que diferentes tarefas precisam de diferentes distâncias?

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

### Com perdas de funções de ligação

A função de perda é a função de distância entre o valor de previsão e o valor de meta utilizada.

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

### Com o contacto com a regularização

Normal (regularization) em função de perda, incluído no valor de peso.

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

Por que L1  produz rarefacção enquanto L2  não: imaginação de dois dimensões de peso em espaço de área de confinamento, L1 é 形, L2 é 形.

### Recent邻搜索(Buscar vizinho mais próximo)

Cada função de distância corresponde a um problema de pesquisa de vizinho mais próximo:

对于含 $n$个                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            $d$维点的数据集,精确近邻搜索 详细搜索 详细搜索 详细搜索 详细搜索 详细搜索 详细搜索 详细搜索 详细搜索 详细搜索 详细搜索 详细搜索 详细搜索 详细搜索 详细搜索 详细搜索 详细搜索 详细搜索 详细搜索 详细搜索 详细搜索 详细搜索 详细搜索 详细搜索 详细搜索 详细搜索 详细搜索 详细搜索 详细搜索 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细 详细$O(n \cdot d)$Para grandes conjuntos de dados, é muito lento.

Próximo próximo próximo (ANN) algoritmo sacrificar menor quantidade de precisión, em troca de uma grande aceleração:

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

分层可导航小世界 (HNSW) é o principal algoritmo de dados em uma base de dados moderna. Ele constrói vários níveis de gráficos, cada um dos quais se conecta com seu vizinho próximo.

```figure
norm-unit-balls
```

## 动手实现(Construir)

### 第 1 步:所有范数与距离函数(Passo 1: Todas as funções normais e de distância)

完整实现见 `code/distances.py` Cada função é baseada em Python.`code/distances.ts`É a mesma versão de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de

### 第 2 步: mesmos dados, diferentes distâncias, diferentes vizinhos

`distances.py`Entre as apresentações, criar um conjunto de dados, selecionar pontos de consulta, mostrar como o vizinho mais próximo varia com a distância da medida.

### 第 3 步:嵌入相似性搜索(Passo 3: Embedding similarity search)

O código contém uma busca de semelhança embutida em um código, separadamente usando a semelhança de fios com a distância de L2 para encontrar os documentos mais semelhantes à consulta, mostrando que a classificação pode ser diferente.

## 实际应用(Use It)

Utilização real mais comum: procurar projetos semelhantes na base de dados de velocidades.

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

Quando você está a usar`model.encode(text)` Quando o banco de dados de toros de pesquisa posterior ocorre, a base é baseada nessas operações: o modelo embuxado irá mapear o texto em toros, toros de dados de base de dados calcula a semelhança de toros de pesquisa entre toros de armazenamento e toros de armazenamento, usando simultaneamente o algoritmo ANN  evitar um controle de todos os toros

## 练习(Exercícios)

1. 計算 (1, 2, 3) e (4, 0, 6)   L1、L2 和 L 无限距离──验证对任意点对总有 $L_\infty \le L_2 \le L_1$ provar esta ordem porquê necessariamente se estabelecer

2. 构建两个余弦相似度高(> 0.9) ,但 L2 距离大(> 10) de向量,从几何角度解释原因;;

3. 实现 uma função, aceitar o conjunto de dados e ponto de consulta, retornar L1、L2、余弦和马氏距離下近隣── encontrar um conjunto de dados, para que os quatro métodos escolhidos os pontos mais recentes sejam diferentes──

4. Utilize CDF 方法手算 [0,5, 0,5, 0,0] 与 [0, 0, 0,5, 0.5] 之间的瓦瑟斯坦距离,再计算 [0,25, 0.25, 0.25, 0.25] 与 [0, 0, 0.5, 0.5] 之间的距离──哪个更大,为什么?

5. 实现 MinHash 以近似杰卡德相似度──生成 100 随机集合,计算所有集合对精确杰卡德相似度,并与使用 50、100、200 哈希函数的 MinHash近似结果比较──绘制近似误差──

### 提示(Pensas)

**练习 1。**差向量为 (-3, 2, -3), portanto, por favor, use `l1_norm`- Não.`l2_norm`和 `linf_norm`計算该向量的三个范数──证明时,将最大的 $\lvert d_i \rvert$Comparar com o quadrado e comparar com o quadrado e comparar com o valor absoluto e comparar com o quadrado.

**练习 2。**O ressemblança de restroes ignora a longitude, portanto, primeiro toma dois direções de quase o mesmo vector, e faz um deles muito longo. Para a segunda situação, usa dois direções diferentes de vector perto do ponto de origem, e depois usa`cosine_similarity`和 `l2_distance`Verificar estas duas condições:

**练习 3。**- Não .`l1_distance`- Não.`l2_distance`- Não.`cosine_distance`和 `mahalanobis_distance`调用 `find_nearest_neighbor(query, dataset, distance_fn)`- Não.`demo_different_neighbors` mostrou um conjunto de dados que permite que essas medidas produzam diferenças, então leia primeiro, reajuste os pontos de dados até que as quatro respostas sejam diferentes.

**练习 4。**Escrever o acumulado de cada distribuição, re-agrupar os dois acumulados e a diferença absoluta entre os dois.`wasserstein_1d(p, q)`Verifique o resultado de dois cálculos, e depois, através da probabilidade, a massa precisa mover-se para explicar qual valor é maior.

**练习 5。**Para cada função hash, a assinatura MinHash do conjunto é o mínimo hash valor de seus elementos; a proporção de duas funções hash que obtêm o mesmo mínimo valor é a estimativa da similaridade entre elas.`jaccard_similarity`Por$k$个哈希函数, erro差应大致按 $1/\sqrt{k}$Baixa-te.

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [FAISS：高效相似性搜索库](https://github.com/facebookresearch/faiss)O que é que é isso ?
- [瓦瑟斯坦生成对抗网络（Arjovsky 等，2017）](https://arxiv.org/abs/1701.07875):将推土机距离 引进 GAN 的论文
- [局部敏感哈希（Locality-Sensitive Hashing，LSH；Indyk 与 Motwani，1998）](https://dl.acm.org/doi/10.1145/276698.276876):奠基性的 ANN 算法
- [高效估计词表示（Mikolov 等，2013）](https://arxiv.org/abs/1301.3781)O Word2Vec, o Yústros Similarity, tornou-se um recurso padrão
- [sklearn.neighbors 文档](https://scikit-learn.org/stable/modules/neighbors.html):skit-learn Guia prática do algoritmo de medição de distância e de proximidade
