# 异常检测(Detecção de anomalia)

> Normalmente, é fácil definir que as coisas não estão em conformidade com o padrão normal.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 2 阶段，第 01–09 课
**Time:** 约 75 分钟

## Objectivos de aprendizagem)

- Desde zero realizando Z 分数(Z-Score)、四分位距 (IQR)和孤立森林 (Isolation Forest)
- 区分点异常、上下文异常和集体异常, para cada classe escolher métodos de exame apropriados
- Explicação de por que a definição de exames anormais é definida para construir dados normais, em vez de para classes anormais
- Comparar entre a inspeção de anomalias sem supervisão e a classificação de supervisão, avaliar a cobertura de novas anomalias e a taxa de precisão

## 问题(O problema)

Uma tarjeta de crédito no meio-dia 2 horas em Nova York, 2 horas em Tóquio, 5 horas em Tóquio; o sensor de fábrica tem uma gama normal de 80120°, mas lê até 150°; o servidor envia 200 solicitações por segundo por dia em média, mas chega de repente a 50.000 por segundo.

Estas são coisas incomuns. Encontrá-las é importante: fraude causa perda de bilhões de dólares, falhas de equipamento levam a parada, invasão de redes leva a perda de dados.

O desafio é que você raramente possui um tipo de anomalia com um rótulo. A fraude ocupa apenas 0,1% das transações. O equipamento só falha algumas vezes por ano.

O problema da análise de anomalias é: não aprender o que é anormal, mas aprender o que é normal.

## 核心概念 (O conceito)

### 异常类型(Típos de Anomalias)

Não é o mesmo.

- **点异常（Point Anomalies）。**Independentemente do que se passa acima, um único ponto de dados não é comum. Por exemplo, a temperatura de leitura é de 500 °C, ou normalmente, apenas custam 50 dólares para uma transação de 50.000 dólares.
- **上下文异常（Contextual Anomalies）。**Em determinado, no subtítulo não são comuns dados pontos. Por exemplo, 90 graus em verão normal, inverno anormal; valor igual, no subtítulo diferente.
- **集体异常（Collective Anomalies）。**Como uma série de dados incomum, mesmo que cada ponto seja normal, 5 vezes o registro é falhado, 50 vezes é violento.

A maioria dos métodos de exame de pontos de anomalia.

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

### 无监督问题界定 (O enquadramento não supervisionado)

Os padrões classificados têm duas categorias de etiquetas, os exames anormais geralmente enfrentam uma das três situações:

1. **完全无监督（Fully Unsupervised）。**Não há nenhuma etiqueta. Em todos os dados, um testeiro adequado, espera que haja alguma anomalia, não há nada que possa contaminar o modelo normal.
2. **半监督（Semi-Supervised）。**Há apenas um conjunto de dados limpos que contém dados normais. Quando se encaixa nele, as condições permitem que o restante dos dados seja avaliado, é a configuração mais forte.
3. **弱监督（Weakly Supervised）。**Há pouca quantidade de marcas de identificação. É utilizada para avaliação, não para formação.

O conhecimento fundamental é: as análises anormais são fundamentalmente diferentes das categorias.

### 监督与无监督的权衡(Supervisados vs. Não Supervisados: O Comércio)

Se houver realmente uma anomalia de etiqueta, que deve ser utilizada para treinar, ou seja, para avaliar, ou seja, para verificar?

**监督方式，将其视为分类：**
- Captura tipos de anomalias definidas antes
- Tem maior precisão para os tipos de anomalias conhecidos
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- Quando surgem novos tipos de anomalia, é necessário re-treinar
- necessita de amostra bastante extraordinária, mas normalmente amostra muito pequena

**无监督方式，建模正常并标记偏离：**
- Captar qualquer situação de desvio do normal, incluindo novidades
- Não exige que haja marcas
- 误报率更高,因为不寻常不一定有害
- Para a variação da distribuição

Na prática, o melhor sistema combina dois: não supervisionar o teste amplo, supervisionar o modelo de tratamento de tipos de anomalias de alta prioridade, não ter certeza sobre a situação entregue ao controle artificial.

### Z 分数方法(Método de pontuação Z)

O método mais simples: calcular o valor médio e o diferencial padrão de cada característica, o valor médio de desvio será superior a $k$个标准差的点标记为异常──

```text
z_score = (x - mean) / std
若 |z_score| > threshold，则为异常
```

O valor padrão é de 3,0―% da distribuição de 99,7% dos dados normais caem dentro de 3 padrões de diferença―

**优点：**简单、快速、可解释, por exemplo, 该值偏离正常水平 4.5 标准差──

**缺点：**Suponha que os dados se adaptem à distribuição normal.

**适用情况：**Data proximidade de um sistema de controle de características, por exemplo, tempo de resposta do servidor, construção de um sistema de controle de dados,

**失效情况：**Dois locais de trabalho diferentes, como a temperatura de base; dados inclinados, como 1000 dólares, quantidade de transações rara mas não anormal; um training cluster contém dados de pontos separados.

### Quatro pontos de distância método (IQR método)

比 Z 分数更鲁棒, usando quatro divisões de distância (Interquartile Range) e não média e diferença padrão.

```
Q1 = 第 25 百分位数
Q3 = 第 75 百分位数
IQR = Q3 - Q1
lower_bound = Q1 - factor * IQR
upper_bound = Q3 + factor * IQR
异常条件：x < lower_bound or x > upper_bound
```

默认系数为1.5──

**优点：**Para o isolamento de pontos, o percentual não é influenciado pelo valor extremo; é adequado para a distribuição inclinada, não se supõe a correção.

**缺点：**Não se pode encontrar apenas pontos de anomalia em conjunto quando se consideram características: um ponto em cada característica é normal, mas pode ser anormal em espaço conjunto.

**实践说明：**O IQR de 1,5 fator de correlação é um ponto de separação potencial. A mudança de 3.0 fará com que o testeiro seja mais conservado, marque menos, informe menos.

### 孤立森林 (Foresta isolada)

O conhecimento fundamental é: as anomalias raras e diferentes. Quando os dados são divididos de forma regular, as anomalias são mais facilmente separadas, e é necessário que haja menos separação de forma regular para poderem ser separadas de outros dados.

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
2. Cada ponto escolhe o seu valor, dividindo-se entre o valor mínimo e o valor máximo do seu valor.
3. Continuar dividido até que cada ponto seja separado em seu próprio ponto de ligação
4. Ao longo de todo o caminho em todos os árvores

**为何有效：**O ponto normal está localizado em uma zona densa, e requer várias divisões de tempo para se separar dos vizinhos; o ponto normal está localizado em uma zona rara, e duas divisões de tempo são suficientes para se separar.

Notação anormal baseada na comprimento médio de caminho de todas as árvores, re-púsqueda Notação de longo caminho de espera de árvore de busca binária:

```math
\text{score}(x) = 2^{-\text{average\_path\_length}(x) / c(n)}
```

Entre eles `c(n)`Sim $n$个样本的期望路径长度──得分接近 1 表示异常,接近 0.5 表示正常,接近 0 表示非常正常,位于密集深处──

**优点：**Não se supõe distribuição, adequada para alta altura, extensão e boa utilização.

**缺点：** Dificuldade de lidar com as anomalias de uma área densamente ocupada, isto é, efeito de ocultação                                                                                                                                                                                                                                                 

**关键超参数：**
- `n_estimators`A quantidade de árvores::
- `max_samples`O número de amostras de cada árvore é de 256 unidades.
- `contamination`O resultado é o resultado da avaliação.

### 局部离群因子 (Fator de Outlier Local, LOF)

LOF compara a densidade local em torno de um ponto com a densidade do seu vizinho em torno de um ponto.

**工作方式：**
1. Para cada um procurar.$k$个近邻
2. 计算局部可达密度 (Densidade de Accessibilidade Local), ou seja, o vizinho tem vários densidades
3. Comparar a densidade de cada ponto com a densidade de seus vizinhos
4. Se a densidade de um ponto é muito menor que a do outro, é o ponto de separação.

**LOF 得分：**
-  aproximando 1.0: densidade em relação ao vizinho, normal
- Grande de 1.0: densidade inferior ao vizinho, pode ser anormal.
- 远大于1.0,例如2.0以上: densidade significativamente menor, muito possivelmente anormal

 Localização é muito importante: um conjunto de dados tem duas partes: contém 1000 pontos de densidade e contém 50 pontos de raridade.

**优点：**检测局部异常, isto é, em áreas vizinhas, mesmo que o local inteiro não seja anormal.

**缺点：**Em grande data collection lento, simples e realista$O(n^2)$;对 $k$O resultado é ruim, a dimensão do desastre afetará a distância de cálculo.

### 方法比较(Comparação)

| 方法 | 假设 | 速度 | 处理高维 | 检测局部异常 |
|--------|------------|-------|-------------------|------------------------|
| Z 分数（Z-Score） | 正态分布 | 很快 | 是，逐特征 | 否 |
| 四分位距（IQR） | 无，逐特征 | 很快 | 是，逐特征 | 否 |
| 孤立森林（Isolation Forest） | 无 | 快 | 是 | 部分 |
| 局部离群因子（LOF） | 距离有意义 | 慢 | 较差 | 是 |

### 评估挑战 (Desafios de avaliação)

异常检测器比分类器更难评估:

- **极端类别不平衡。**O número de pontos de previsão é de 0,1% e a taxa de precisão é de 99,9%.
- **AUROC 会误导。** gravemente desequilibrado, mesmo que o modelo em valor real  baixe a maior parte das anomalias, AUROC também pode ser muito bom olhar
- **更好的指标：**Precision@k,前  $k$个标记项中多少是真异常) 精确率召回率曲线下面积 (AUPRC), bem como a taxa de convocação abaixo de uma taxa fixa de falsos positivos──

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

### 异常检测流水线(Paipe de detecção de anomalia)

实践中采用以下流程:

1. **收集基线数据。**Idealmente, a seleção já conhece-se como abnormal ou abnormal em poucos momentos.
2. **特征工程。**As características primitivas são as características de um período de tempo, como a taxa de rotatividade, a taxa de tempo, a taxa de variação.
3. **训练检测器。**Em base em dados, permita que o modelo aprenda de forma normal.
4. **对新数据评分。**Cada nova observação recebe uma pontuação diferente.
5. **选择阈值。**Determine o ponto de partida. É uma decisão de negócio: valor cada vez maior, erro menor, falta de norma mais.
6. **告警与调查。**O ponto de marcas será entregue a reação artificial ou a resposta automática.
7. **收集反馈。**Os registos de marcas são verdadeiros ou errados, usando estes dados avaliar testadores, e continuam a ajustar o valor.

流水线永远不会一劳永逸──数据分布会改变, novos tipos de anomalias aparecerão, 值需要调整──把异常检测当作持续运行的系统,而不是一次性模型──

```figure
f3-anomaly-fence
```

## 动手实现(Construir)

`code/anomaly_detection.py`O código do meio é implementado a partir de zero, Z, divisão de números, RQI e floresta isolada.

### Z 分数检测器(Z-Score Detector)

```python
def zscore_detect(X, threshold=3.0):
    mean = X.mean(axis=0)
    std = X.std(axis=0)
    std[std == 0] = 1.0
    z = np.abs((X - mean) / std)
    return z.max(axis=1) > threshold
```

                                                                                                                                                                                                                                                              

### Quatro minutos de distância (IQR Detector)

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

### Desde零实现孤立森林 (Isolation Forest from Scratch)

Desde o zero, através da construção de árvores isoladas, as características do espaço são:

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

 Distância de um ponto de longo caminho determina a pontuação anormal, caminho mais curto mais anormal

`IsolationForest`类封装多树树:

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

归一化因子 `c(n)`(代码中                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `_c_factor`) é incluído $n$O elemento de busca binária na árvore de busca falha em encontrar a expectativa de longo caminho, igual a `2 * H(n-1) - 2*(n-1)/n`, entre os `H`É o número e o número (Harmonic Number) ⋅ assim como o original isolamento forestal, o código usa o padrão de aproximação `H(i) ≈ ln(i) + 0.5772`(Eurasuma) ⋅ A redução assegura a comparação de resultados de diferentes conjuntos de dados.

### 演示场景(Scenários de demonstração)

代码生成多个测试场景:

1. **带离群点的单簇。**O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é.
2. **多峰数据。**Três dimensões e densidade diferentes, por vezes diferentes.
3. **高维数据。**50 características, mas as anomalias só diferem entre as cinco.

Cada apresentação usa a precisão, a recitação, a F1 e a precisão, comparando todos os métodos.

## 实际应用(Use It)

Utilize sklearn ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓ ̓  ̓                                                                                                                                                                                                        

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

Atenção,`contamination`setting anticipation abnormal proportion──setting correct is important: too low will miss out abnormal, too high will generate error report──setting correct is important: too low will miss out abnormal, too high will generate error report──setting correct is important: too low will miss out abnormal, too high will generate error reporting──setting correct is important: too low will miss out abnormal, too high will generate error reporting──setting correct is important: too low will miss out abnormal, too high will generate error reporting──setting correct is important: too low will miss out abnormal, too high will generate error reporting──setting wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong wrong

`anomaly_detection.py`O código central é comparado com o do zero realizado em dados similares.

### Skelarn 的污染比例参数(sklearn Parâmetro de Contaminação)

Sklern 中的 `contamination`Decidirá transformar o resultado de uma variação de valores em valores de previsão de dois valores, sem alterar o resultado de nível inferior.

```python
iso_5 = IsolationForest(contamination=0.05)
iso_10 = IsolationForest(contamination=0.10)
```

Os dois têm a mesma diferença, mas...`iso_5`标记前 5%`iso_10`Se não sabermos a taxa de anomalia real, normalmente é assim, a contaminação será definida como "auto", usando diretamente o resultado original.

### 单类支持向量机 (VM de uma classe)

Este é outro teste de anomalia sem supervisão que vale a pena entender.

```python
from sklearn.svm import OneClassSVM

oc_svm = OneClassSVM(kernel="rbf", gamma="auto", nu=0.05)
oc_svm.fit(X_train)
predictions = oc_svm.predict(X_test)
```

`nu`Os parâmetros de aproximação representam proporções anormais.

### Autoencoder abordagem, Preview)

Autoencoders são uma rede de aprendizado de compressão e reconstrução de dados. Com treinamento de dados normais, os testes normalmente têm maior erro de construção, pois a rede só consegue reconstruir o modo normal.

A terceira fase da pesquisa é a seguinte:

### 集成异常检测(Assemble Detecção de Anomalia)

Assim como o método de integração do 11o curso para melhorar a classificação, a combinação de vários exames anormais também pode melhorar a verificação.

1. 运行多个检测器, tais como Z 分数、IQR、孤立森林、LOF
2. A classificação de cada testeiro é de [0, 1]
3. Por um lado, a média de resultados
4. 标记平均分超过值的点

Os diferentes métodos têm diferentes padrões de falha, por isso pode reduzir os erros de comunicação.

A integração mais complexa será feita de acordo com a estimativa de confiabilidade de cada testeiro.

### 生产环境注意事项 (considerar a produção)

1. **阈值漂移（Threshold Drift）。**Após a alteração da distribuição de dados, o valor fixo é passado de tempo.
2. **告警疲劳（Alert Fatigue）。**误报太多,操作人员就不再关注──先用较高值,减少报警并提高可靠性,建立信任后再降低──
3. **集成方案。**O produto é composto por vários testadores, apenas vários métodos concordam com o sinal de talentos anormais, reduzindo significativamente os erros de comunicação.
4. **特征工程。**As características iniciais são muito poucas, devem ser incluídas na estatística de rolamento, taxa, tempo e área de eventos anteriores.
5. **反馈循环（Feedback Loop）。**O operador de pesquisa de marcas confirma ou elimina, e depois disso, os resultados serão dados ao sistema.

## 交付成果(Enviá-lo)

本课产出:
- `outputs/skill-anomaly-detector.md`: seleccion合适检测器's decisão habilidades
- `code/anomaly_detection.py`A partir de zero: realização de Z, número de divisões, RQI, isolamento de florestas, e comparação com a

### 选择值(Escolher um limiar)



考虑两种场景:
- **欺诈检测。**漏掉欺诈代价高,包括拒付和客户信任损失; 误报只需分析员花5分钟调查;;应降低值,捕获更多欺诈,接受更多误报;;
- **设备维护。**误报引发不必停机, custo 50.000 美元;漏掉故障 significa 500.000 美元维修──应设置值平衡两种成本──

Em ambos os casos, o melhor valor depende da relação de custos falsos e negativos.

### 扩展到生产(Escalação para produção)

O que é o problema?

1. **批量训练、在线评分。**定期, por exemplo, diariamente ou semanalmente, com modelo de treinamento de dados normais de recentes períodos; cada nova observação chega a um momento de avaliação imediata.
2. **特征计算必须一致。**Se o treinamento usa 30 dias de dados, para novos dados também é necessário 30 dias de história,
3. **监控得分分布。**Se o índice médio aumenta, pode ser uma variação de dados, também pode ser um modelo de tempo.
4. **可解释性（Explainability）。**标记异常时说明原因──Z 分数:特征 X 高于正常水平 4.2 个标准差──孤立森林:此点平均经过3.1次分裂就被隔离,正常点需要8.5次──

## 练习(Exercícios)

1. **阈值调优。**Em 0,5 por passo, de 1.0 a 5.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    

2. **多变量异常。**Construir dados em duas dimensões, fazendo com que cada característica seja normal, mas a composição é anormal, por exemplo, distante do principal e de pontos de linha de angular.

3. **从零实现 LOF。**Utilize k proximidade para realizar o isolamento local, em comparação com o LocalOutlierFactor de sklearn, em dados similares.$k=10$和 $k=50$- Não .$k$Como a escolha afeta o resultado?

4. **流式异常检测。**Modificar o Z-partilha de teste, tornando-o adequado para ambiente fluido: novo ponto de chegada, usando o algoritmo online Welford atualizar a execução de média e diferença de partilha.

5. **真实评估。**选择有已知异常的数据集,例如 Kaggle 信用卡欺诈数据──使用精度@100、精度@500 和 AUPRC 评估四种方法──哪种最好?为什么?

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [Liu 等：孤立森林（Isolation Forest，2008）](https://cs.nju.edu.cn/zhouzh/zhouzh.files/publication/icdm08b.pdf): isolação de florestas
- [Breunig 等：LOF：识别基于密度的局部离群点（Identifying Density-Based Local Outliers，2000）](https://dl.acm.org/doi/10.1145/342009.335388)O amor
- [scikit-learn 离群检测文档（Outlier Detection Docs）](https://scikit-learn.org/stable/modules/outlier_detection.html)Aprenda todas as peças de teste
- [Chandola 等：异常检测综述（Anomaly Detection: A Survey，2009）](https://dl.acm.org/doi/10.1145/1541880.1541882): Análise completa do método de inspecção anormal
- [Goldstein 与 Uchida：无监督异常检测算法的比较评估（A Comparative Evaluation of Unsupervised Anomaly Detection Algorithms，2016）](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0152173)A comparação de 10 métodos em um conjunto de dados real
