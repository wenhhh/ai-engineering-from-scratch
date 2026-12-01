# 什么是机器学习 (que é Machine Learning)

> 机器学习 (机器学习,ML) permite que o computador descubra um modelo de dados, em vez de regras de redação de manufatura humana.

**Type:** Learn
**Languages:** Python
**Prerequisites:** 阶段 1：数学基础（Math Foundations）
**Time:** ~45 分钟

## Objectivos de aprendizagem)

- 解释监督学习、无监督学习与强化学习的区别,并判断给定问题适合哪种学习方式的学习
- Desde zero realizou o mais recente质心分类器(Nearest Centroid Classifier),并与随机基线比较评估结果
- 区分分类与归归任务, para cada tarefa escolher a função de perda apropriada
- judge a adequação de um problema de negócio ao aprendizado de máquina, ou resolve-o com regras de determinação

## 问题(O problema)

Você quer construir um filtro de lixo. A prática tradicional é sentar-se e escrever centenas de regras. Se o email contém dinheiro livre, marque-o como lixo. Se o número de suspensões for superior a três, marque-o também como lixo. Você passou algumas semanas a escrever regras, mas o emissor de lixo mudou a frase. As regras foram aplicadas, você só precisa reescrever mais regras, assim, ciclo, infinito.

O aprendizado de máquina retrata esse processo. Você não escreve regras, mas dá milhares de e-mails com marcadores a um computador, deixando-o encontrar regras.

De  regras de redação  para  de dados , é o núcleo do aprendizado de máquinas . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .

## 概念(O conceito)

### From dados而非规则中学习(Aprender dos dados, não das regras)

A tradição de programação e de aprendizagem de máquina são opostas à solução de problemas.

```mermaid
flowchart LR
    subgraph Traditional["传统编程（Traditional Programming）"]
        direction LR
        R[规则] --> P1[程序]
        D1[数据] --> P1
        P1 --> O1[输出]
    end

    subgraph ML["机器学习（Machine Learning）"]
        direction LR
        D2[数据] --> P2[学习算法]
        O2[预期输出] --> P2
        P2 --> M[模型 / 规则]
    end
```

傳統編程:你编寫規則,程序将规则应用于数据,产生输出──

机器学习:你提供数据和预期输出, algoritmo descoberta regras.

O modelo treinado é uma regra em si mesmo, mas é codificado como um número (o modelo é um modelo que se rege a regra de dados que nunca foram vistos, e isso é generalização).

### 机器学习的三种类型(Os Três Tipos de Aprendizagem Automática)

```mermaid
flowchart TD
    ML[机器学习] --> SL[监督学习]
    ML --> UL[无监督学习]
    ML --> RL[强化学习]

    SL --> C[分类]
    SL --> R[回归]

    UL --> CL[聚类]
    UL --> DR[降维]

    RL --> PO[策略优化]
    RL --> VL[价值学习]
```

**监督学习（Supervised Learning）**O modelo de aprendizagem é de entrada e saída de dados em conjunto.
- Há aqui 10.000 páginas marcadas para fotos de gatos ou cães, que podem ser identificadas.
-  Aqui há características e preços de habitação, 

**无监督学习（Unsupervised Learning）**Você só tem entrada, não há etiqueta, o modelo encontra a estrutura.
-  Aqui há 10.000 pontos de compras de clientes, encontrem a forma natural de formar o grupo.
-  Aqui há 1000 pontos de dados de dimensão, ao mesmo tempo que a estrutura é mantida, eles serão reduzidos para 2 dimensões.

**强化学习（Reinforcement Learning，RL）**O agente adota um incentivo ou punição no ambiente.
- Jogar este jogo, ganhar +1, perder -1, pensar em estratégias.
- Controlar o braço mecânico, agarrar o objeto +1, por desperdício de um segundo -0.01―

实际工作中,你构建的大部分系统使用监督学习──无监督学习常用于预处理和探索──强化学习则用于游戏 AI、机器人,以及语言模型基于人类反的强化学习──Reinforcement Learning from Human Feedback,RLHF) ⋅

### Além dos três grandes)

Os três tipos de limites acima são bem definidos, mas na realidade o aprendizado de máquina sempre se mistura com várias formas de pensar.

**半监督学习（Semi-supervised Learning）**Usar uma pequena quantidade de dados marcados e uma grande quantidade de dados sem marcação. Por exemplo, você pode ter 100 imagens médicas marcadas, bem como 100.000 imagens sem marcação.

- **标签传播（Label Propagation）：**Construir uma ligação semelhante a um ponto de dados.
- **伪标签（Pseudo-labeling）：**Primeiro, um modelo de treinamento de dados com etiqueta, depois, um modelo de treinamento de dados sem etiqueta, e depois, um modelo de treinamento com todos os dados, para expandir seu próprio conjunto de treinamentos.
- **一致性正则化（Consistency Regularization）：**O modelo deve dar a mesma previsão para a mesma entrada e sua versão de perturbação leve. Mesmo sem etiqueta, esse método também pode funcionar.

**自监督学习（Self-supervised Learning）**A partir do próprio dados, a construção de um sinal de supervisão, não precisa de etiquetas artificiais.

- **掩码语言建模（Masked Language Modeling，BERT）：**藏句中 15% 的词,训练模型预测缺失词──标签 来源原始文本──
- **对比学习（Contrastive Learning，SimCLR）：**Para uma imagem gerar duas versões de reforço, o modelo treinado reconhece-as a partir da mesma imagem, ao mesmo tempo que as distingue das outras versões de reforço da imagem.
- **下一词元预测（Next-token Prediction，GPT）：**Segundo o pré-aventura, todos os textos podem ser treinados.

Estes não são independentes de três grandes tipos de novas categorias, mas combinam estratégias de supervisão e não-supervisão.

### 分类与归归 (Classificação vs Regressão)

É uma das duas principais tarefas do monitoramento do aprendizado.

| 维度 | 分类（Classification） | 回归（Regression） |
|--------|---------------|------------|
| 输出 | 离散类别 | 连续数值 |
| 示例 | “这封邮件是垃圾邮件吗？” | “这套房子的价格会是多少？” |
| 输出空间 | {猫, 狗, 鸟} | 任意实数 |
| 损失函数 | 交叉熵（Cross-entropy）、准确率（Accuracy） | 均方误差（Mean Squared Error，MSE）、平均绝对误差（Mean Absolute Error，MAE） |
| 决策 | 类别之间的边界 | 拟合数据的曲线 |

                                                                                                                                                                                                                                                              

Algumas questões podem ser resolvidas de um ponto de vista diferente.

### 机器学习工作流(O fluxo de trabalho do ML)

Independentemente do que tipo de algoritmo seja utilizado, cada projeto de aprendizagem de máquina segue o mesmo fluxo de água (pipelina)

```mermaid
flowchart LR
    A[收集数据] --> B[清洗与探索]
    B --> C[特征工程]
    C --> D[划分数据]
    D --> E[训练模型]
    E --> F[评估]
    F -->|尚未达标| C
    F -->|达到要求| G[部署]
    G --> H[监控]
    H -->|性能下降| A
```

**收集数据（Collect Data）**Recolher dados originais. Mais dados são geralmente melhores, mas a qualidade é mais importante do que a quantidade.

**清洗与探索（Clean & Explore）**O processo de tratamento de falta de valor, de deposição de peso, de visualização e de descoberta de anomalias, geralmente representa 60 a 80% do tempo total do projeto.

**特征工程（Feature Engineering）**O que é mais importante é que o algoritmo de um fenômeno seja um algoritmo de código.

**划分数据（Split Data）**O modelo em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em formação em uma formação em formação em formação em uma formação em uma formação em uma formação em formação em uma formação em uma formação em uma formação em uma formação em uma formação em uma formação em uma formação em uma formação em uma formação em uma formação em uma formação em uma formação em uma formação em uma formação em uma formação em uma em uma formação em uma formação em uma formação em uma formação em uma em uma em uma em uma em uma em uma em uma formação em uma em uma em uma em uma formação em uma em uma em uma em uma em uma em uma em uma em uma em uma.

**训练模型（Train Model）**:将训练数据输入算法,算法调整内部参数,使损失函数 (Loss Function) minimização.

**评估（Evaluate）**Se o desempenho não atender aos requisitos, volte à frente, tente diferentes características, algoritmos ou superparâmetros.

**部署（Deploy）**O modelo será colocado no ambiente de produção, fazendo previsões sobre os novos dados.

**监控（Monitor）**A evolução da distribuição de dados, ou seja, a derivação de dados, também irá diminuir.

### 训练集、验证集与测试集划分(Training, Validation, and Test Splits)

É o conceito mais fácil de entender para os iniciantes, e também o mais importante. É preciso avaliar com um modelo os dados que nunca foram vistos durante a formação, caso contrário, você mede a capacidade de memória, e não a capacidade de aprendizagem.

```mermaid
flowchart LR
    subgraph Dataset["完整数据集（100%）"]
        direction LR
        TR["训练集（70%）"]
        VA["验证集（15%）"]
        TE["测试集（15%）"]
    end

    TR -->|训练模型| M[模型]
    M -->|调整超参数| VA
    VA -->|最终评估| TE
```

| 数据划分 | 用途 | 使用时机 | 常见比例 |
|-------|---------|-----------|-------------|
| 训练集（Training） | 模型从这些数据中学习 | 训练期间 | 60–80% |
| 验证集（Validation） | 调整超参数、比较模型 | 每次训练结束后 | 10–20% |
| 测试集（Test） | 最终的无偏性能估计 | 全部工作结束时，仅一次 | 10–20% |

Os testes devem ser rigorosamente isolados, apenas para a última vez. Se você continuar a se basear no modelo de ajuste de desempenho do teste, na verdade, é treinado no testes, os números relatados também perderam significado.

对于小数据集,可以使用 k 折交叉验证(k-fold Cross-validation):将数据分成 $k$Parte, use$k-1$O que é que é o resultado?

### 过拟合与欠拟合(Overfitting vs Underfitting)

```mermaid
flowchart LR
    subgraph UF["欠拟合（Underfitting）"]
        U1["模型过于简单"]
        U2["高偏差"]
        U3["遗漏模式"]
    end

    subgraph GF["良好拟合（Good Fit）"]
        G1["复杂度合适"]
        G2["达到平衡"]
        G3["泛化良好"]
    end

    subgraph OF["过拟合（Overfitting）"]
        O1["模型过于复杂"]
        O2["高方差"]
        O3["记住噪声"]
    end

    UF -->|提高复杂度| GF
    GF -->|复杂度过高| OF
```

**欠拟合（Underfitting）**Modelo: Modelo muito simples, não pode captar os dados, por exemplo, com relação de linha direta, com erro de treinamento elevado, erro de teste elevado.

**过拟合（Overfitting）**O modelo é muito complexo, lembrando os dados do treinamento, incluindo o ruído. Por exemplo, uma curva de curvatura atravessa cada ponto de treinamento, mas não pode ser adaptada a novos dados.

**良好拟合（Good Fit）**O modelo captura o modelo real, sem se lembrar do ruído.

过拟合的迹象:
-                                                                                                                                                                                                                                                               
- Modelo em dados de treinamento, bem, em novos dados, mal
- 增加训练数据能提升性能 (aumento de treinamento de dados pode melhorar o desempenho do modelo)

 resolver 过拟合的方法:
- Get more training dados
- 降低模型复杂度 (redução de parametros, simplificação de estrutura)
- 正则化(Regularization): para o excesso de poder
- 随机失活(Dropout): treinamento 随机将神经元输出置零
- 早停(Early Stop):验证误差开始上升时停止训练

 resolverem inadaptados métodos:
- Utilize modelos mais complexos
- 增加特征
- 减弱正则化
- 延长训练时间

### 偏差与方差的权衡 (O tradeoff de variação de parcialidade)

É a explicação do quadro matemático entre adequado e inadequado.

**偏差（Bias）**Quando a relação real é não-linear, o modelo linear tem uma grande diferença.

**方差（Variance）**O modelo de alta diferença, após o treinamento em diferentes subconjuntos de dados, dá uma grande diferença de previsão.

| 模型复杂度 | 偏差 | 方差 | 结果 |
|-----------------|------|----------|--------|
| 过低（用线性模型拟合曲线数据） | 高 | 低 | 欠拟合 |
| 恰当 | 中 | 中 | 泛化良好 |
| 过高（用 20 次多项式拟合 10 个点） | 低 | 高 | 过拟合 |

总误差分解为:$\text{Total error} = \text{Bias}^2 + \text{Variance} + \text{Irreducible noise}$

Não é necessário que o ruído seja reduzido.$\text{bias}^2 + \text{variance}$A última posição.

### Não há um almoço livre.

Não existe um único algoritmo que seja o melhor para todos os problemas. Algumas boas performances em um tipo de problema podem ser difíceis em outro.

实际选择取决于:
- Tens muitos dados
- Há muitas características
- Relação é linear ou não linear
- É necessário explicar
- Você pode suportar quanto calcular

### 何时不应使用机器学习 (quando não usar aprendizado de máquina)

O aprendizado de máquina é muito forte, mas não é sempre um instrumento adequado. Antes de escolher um modelo, pergunte-se se realmente precisa dele.

**以下情况不要使用机器学习：**

- **规则简单而明确。**Por exemplo, o cálculo de taxas, o algoritmo de classificação, a unidade de mudança de cálculo, se algumas palavras pudessem ser escritas de forma lógica, a introdução do modelo aumentaria a complexidade, sem benefícios.
- **没有数据或数据极少。**O aprendizado de máquina precisa aprender a partir de amostras. Apenas 10 pontos de dados, não pode treinar um modelo significativo.
- **出错代价灾难性，而且必须保证正确。**Por exemplo, o cálculo da dose de medicamentos, o controle do reator nuclear, o código de verificação, o modelo de aprendizagem de máquina tem probabilidade de ocasionalmente ser errado, se não for aceito, o método de determinação é adotado.
- **查找表或启发式规则就能解决。**Se o simples valor ou a formação tiver coberto 99% da situação, a aprendizagem de máquina adicionada só aumentará os custos de manutenção, não trazendo melhorias significativas.
- **必须解释决策，但模型无法解释。**Na área de crédito, seguro, justiça criminal, etc., às vezes, cada decisão é explicada de forma completa. Alguns modelos podem ser explicados, por exemplo, regresso linear, árvore de decisões pequenas; a maioria dos modelos não possui essa explicabilidade.
- **问题变化速度超过重新训练速度。**Se as regras mudam diariamente, e a reeducação requer uma semana, o modelo está sempre atrasado.

Utilize o seguinte gráfico do processo de decisão:

```mermaid
flowchart TD
    A["有数据吗？"] -->|没有| B["先收集数据或使用规则"]
    A -->|有| C["能明确写出规则吗？"]
    C -->|"能，而且规则简单"| D["使用规则，不用机器学习"]
    C -->|"不能，或规则太复杂"| E["能接受出错的代价吗？"]
    E -->|"不能，必须保证正确"| F["使用确定性方法"]
    E -->|能| G["需要可解释性吗？"]
    G -->|"有严格要求"| H["只使用可解释模型"]
    G -->|"不需要，或只需部分解释"| I["使用机器学习"]
    I --> J["有足够的带标签数据吗？"]
    J -->|有| K["监督学习"]
    J -->|"只有部分标签"| L["半监督学习"]
    J -->|"没有标签"| M["无监督或自监督学习"]
```

```figure
f3-learning-boundary
```

## 动手实现(Construir)

`code/ml_intro.py`Desde o zero realizou o classificador de qualidade mais recente, que é o mais simples algoritmo de aprendizado de máquina. Ele demonstra o pensamento central: aprender a partir de dados, fazer previsões de novos dados.

### 第 1 步: desde zero实现最近质心分类器(Passo 1: Classificador de centróides mais próximo a partir de zero)

Recent Quality Sector Computing Training Data de cada categoria de centro (%) = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = = =

```python
class NearestCentroid:
    def fit(self, X, y):
        self.classes = np.unique(y)
        self.centroids = np.array([
            X[y == c].mean(axis=0) for c in self.classes
        ])

    def predict(self, X):
        distances = np.array([
            np.sqrt(((X - c) ** 2).sum(axis=1))
            for c in self.centroids
        ])
        return self.classes[distances.argmin(axis=0)]
```

É o que se passa com o algoritmo.

### 第 2 步:在合成数据上训练(Passo 2: Treinamento em Dados Sintéticos)

Nós geramos um conjunto de dados de duas dimensões, contendo duas classes superpuestas.

```python
rng = np.random.RandomState(42)
X_class0 = rng.randn(100, 2) + np.array([1.0, 1.0])
X_class1 = rng.randn(100, 2) + np.array([-1.0, -1.0])
X = np.vstack([X_class0, X_class1])
y = np.array([0] * 100 + [1] * 100)
```

### 第 3 步:与基线比较(Passo 3: Comparar com uma linha de base)

Cada modelo de aprendizagem de máquina deve ser comparado com o simples padrão de base. Se o seu modelo de aprendizagem de máquina não pode ser superado, um determinado ciclo pode ser prejudicado.

```python
baseline_preds = rng.choice([0, 1], size=len(y_test))
baseline_acc = np.mean(baseline_preds == y_test)
```

Neste conjunto de dados, a precisão dos classificadores de qualidade deve atingir cerca de 90% ou mais, enquanto a base de dados deve ser de cerca de 50%.

### Por que é importante?

Recent质心分类器 é muito simples, não há superparâmetros, não há 代, nem estádio de descida, mas ele representa o modelo básico de aprendizado de máquina:

1. Do treinamento dados**学习**Uma espécie de qualidade
2. Utilizando essa expressão para fazer novos dados**预测**(distância mais recente)
3. Comparar com a linha de base**评估**(随机猜测)

De regresso lógico para transformador, cada tipo de algoritmo de aprendizado de máquina segue estes três passos.

### 第 4 步:质心分类器做不到什么(Passo 4: O que o Classificador Centroid não pode fazer)

Recent Quality Classification assumes que cada classe forma um conjunto de dados separado, e desenrola uma linha de decisão.

- Uma classe contém vários (por exemplo, o número1 pode ter várias formas diferentes de escrever)
-  decisão fronteira não linear (por exemplo, uma categoria envolve outra categoria)
- Características de diferença de medida muito grande (de distância a maior característica dominada)

Estes limites são os movimentos de outros algoritmos. K-Neighborhood (K-Nearest Neighbors, KNN) Processing multiple, Decision Tree (Decision Tree) Processing nonlinear boundaries, Feature Scaling (Feature Scaling) Solving scale problems (K-Neighborhood)

## 实际应用(Use It)

- Não .`NearestCentroid`E gerador de dados sintéticos:

```python
from sklearn.neighbors import NearestCentroid
from sklearn.datasets import make_classification
from sklearn.model_selection import train_test_split

X, y = make_classification(
    n_samples=500, n_features=2, n_redundant=0,
    n_clusters_per_class=1, random_state=42
)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3)

clf = NearestCentroid()
clf.fit(X_train, y_train)
print(f"Accuracy: {clf.score(X_test, y_test):.3f}")
```

## 交付成果(Enviá-lo)

本课产 出 `outputs/prompt-ml-problem-framer.md`, é um problema de negócio que se transformará em um problema de aprendizagem de máquina específico. Proporciona uma descrição do problema, por exemplo, queremos reduzir a perda de clientes ou prever a necessidade do próximo trimestre.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 模型（Model） | “那个 AI” | 一个带可学习参数的数学函数，将输入映射为输出 |
| 训练（Training） | “教 AI” | 运行优化算法调整模型参数，使预测匹配已知输出 |
| 特征（Feature） | “一个输入列” | 数据中可度量的属性，模型利用它进行预测 |
| 标签（Label） | “答案” | 训练样本的已知输出，用于计算误差信号 |
| 超参数（Hyperparameter） | “你要调整的设置” | 训练前设置、用于控制学习过程的参数，例如学习率、层数 |
| 损失函数（Loss Function） | “模型错得有多离谱” | 衡量预测输出与实际输出差距的函数，训练的目标是将其最小化 |
| 过拟合（Overfitting） | “它把考题背下来了” | 模型学到了训练数据特有的噪声，而不是一般模式，因此在新数据上失效 |
| 欠拟合（Underfitting） | “它什么也没学会” | 模型太简单，无法捕捉数据中的真实模式 |
| 泛化（Generalization） | “它在新数据上也能用” | 模型对未参与训练的数据作出准确预测的能力 |
| 交叉验证（Cross-validation） | “换几块数据测试” | 反复将数据划分为训练折与测试折并对结果取平均，获得更稳健的性能估计 |
| 正则化（Regularization） | “让权重小一些” | 在损失函数中添加惩罚项，抑制过于复杂的模型 |
| 数据漂移（Data Drift） | “世界变了” | 新输入数据的统计分布随时间变化，导致模型性能下降 |

## 练习(Exercícios)

1. 任選一集数据集,例如Iris ou Titanic,按70/15/15 划分为训练集、验证集和测试集──解释为什么不应在测试集上调整超参数──
2. 列出三个现实问题──逐一判断它属于分类、归归还是聚类,以及应采用监督还是无监督学习──
3. Um modelo apresenta 99% de precisão nos dados de treinamento, mas apenas 60% nos dados de teste.

## 延伸阅读(Ler mais)

- [统计学习导论（An Introduction to Statistical Learning）](https://www.statlearning.com/): gratuito material, combinado com exemplos práticos de introdução a todos os tipos de métodos de aprendizagem de máquina clássica
- [Google 机器学习速成课程（Machine Learning Crash Course）](https://developers.google.com/machine-learning/crash-course)Introdução ao conceito de aprendizagem de máquina
- [Scikit-learn 用户指南（User Guide）](https://scikit-learn.org/stable/user_guide.html): referência prática de implementar o aprendizado de máquina em Python
