# - Não, não.

> O modelo alcança 99% dos dados de treinamento, mas os dados de teste são apenas 60%.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 03.06 课（优化器，Optimizers）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- Desde o zero de realização com a contração de direção de contração de cada vez que a perda de vida (Dropout)  L2  Peso declínio  Batas de redução  Layer de redução  RMSNorm
- ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆
-  Explicar Transformer por que usar LayerNorm e não BatchNorm, bem como moderno LLM por que mais propensos a RMSNorm
- De acordo com a gravidade da adaptação, aplicam-se as técnicas de normalização correta

## 问题(O problema)

参数足够多 神经网络可以记得任何数据集──这不是假设:Zhang 等人(2017) Usando 随机标签带随机标签的 ImageNet 训练标准网络, provou isso──面对完全随机分配标签,网络仍达到了接近零的训练损失──它们记得一百万对没有任何可学规律的随机输入输出──训练损失完美,测试准确率为零──

É o problema de adaptação, o modelo é maior, o problema é mais grave. GPT-3 tem 1750 bilhões de parâmetros, o treinamento é de cerca de 5 bilhões de palavras.

A diferença entre o desempenho de treinamento e o desempenho de teste é a diferença de desajuste de forma adequada. Todas as técnicas da aula reduzem essa diferença de diferentes ângulos. O desacato de tempo impõe que a rede não dependa de nenhum neurônio individual, a perda de peso impede a perda de peso individual de se tornar grande. A redução de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de massa de

## 概念(O conceito)

### O Espectro de Overfitting)

Cada modelo está localizado em um esquema de desajustamento (de modo simples e incompreensível) a desajustamento (de forma complexa a um ruído e assim por diante).

```mermaid
graph LR
    Under["欠拟合<br/>训练：60%<br/>测试：58%<br/>模型过于简单"] --> Good["拟合良好<br/>训练：95%<br/>测试：92%<br/>泛化良好"]
    Good --> Over["过拟合<br/>训练：99.9%<br/>测试：65%<br/>记住了噪声"]

    Dropout["随机失活（Dropout）"] -->|"向左推动"| Over
    WD["权重衰减（Weight Decay）"] -->|"向左推动"| Over
    BN["批归一化（BatchNorm）"] -->|"向左推动"| Over
    Aug["数据增强（Data Augmentation）"] -->|"向左推动"| Over
```

### 随机失活 (Dropout)

A técnica de normalização mais simples, mas com uma explicação mais elegante, durante o treino, é a probabilidade de$p$As vezes, cada neurônio tem uma saída de zero.

```math
\text{output} = \text{activation}(z) \cdot \text{mask} \quad \text{where }\text{mask}[i] \sim \text{Bernoulli}(1 - p)
```

$p = 0.5$Quando, a cada fase de propagação, metade dos neurônios é colocada em zero. A rede não pode prever quais neurônios são disponíveis, portanto, é necessário aprender a expressão redundante. Isto impede a co-adaptação.

集成(Assemble) Explicação:$N$Os neurônios e as redes estão perdidas.$2^N$个可能的子网络, 应神经的每种组合开关或关闭. 带随机失活的训练近似于同时训练全部. 带随机失活的训练近似于同时训练全部. 带随机失活的训练近似于同时训练全部. 带随机失活的训练近似于同时训练全部. 带随机失活的训练近似于同时训练全部. 带随机失活的训练近似于同时训练全部.$2^N$个子网络, cada um usando diferentes batches.$(1 - p)$, Valor esperado durante a formação de correspondência.$2^N$Previsão de uma rede, com um modelo obtém uma enorme integração.

实践中, durante o treinamento e não durante o teste, é chamado de "reverso de desvio":

```math
\begin{aligned}
\text{During training:} \quad & \text{output} = \text{activation}(z) \cdot \text{mask} / (1 - p) \\
\text{During testing:} \quad & \text{output} = \text{activation}(z) \quad \text{(no change needed)}
\end{aligned}
```

É mais simples, porque o código de teste não precisa saber a existência de um "desaparecido".

默认比例:Transformer 为 p = 0,1,MLP 为 p = 0,5,CNN 为 p = 0,2-0,3──失活比例越高,正则化越强,欠拟合风险也越高──

### 权重衰减,L2 正则化(Peso decadência (L2 Regularization))

Para perda de participação em quadrado de peso da propriedade:

```math
\text{total\_loss} = \text{task\_loss} + \frac{\lambda}{2} \sum_i w_i^2
```

O nível de regularização é de$\lambda w$ Por isso, cada passo vai reduzir cada peso a zero, a contração proporcional à sua amplitude

Isso ajuda a generalizar, porque os modelos super-adaptados costumam usar o grande peso para aumentar o ruído nos dados de treinamento. A perda de peso permite que o peso seja menor, limita a capacidade de funcionamento do modelo, obrigando-o a depender das características de estabilidade e generalização, em vez de lembrar os detalhes especiais.

超参数 $\lambda$控制强度, típico valor为:

- Transformador utiliza AdamW 时为 0.01
- CNN utiliza SGD 时为 1e-4
- 严重过拟合模型为0.1

Como se descreve no capítulo 6, a redução do peso em relação ao L2 está em comparação com a taxa de redução do peso em relação ao L2, em comparação com a taxa de redução do peso em relação ao L2, em comparação com a taxa de redução do peso em relação ao L2, em comparação com a taxa de redução do peso em relação ao L2, em comparação com a taxa de redução do peso em relação ao L2, em comparação com a taxa de redução do peso em relação ao L2, em comparação com a taxa de redução do peso em relação ao L2, em comparação com a taxa de redução do peso em relação ao L2, em comparação com a taxa de redução do peso em relação ao L2, em comparação com a taxa de redução do peso em relação ao L2, em comparação com a taxa de redução do peso em relação ao L2, em comparação com a taxa de redução do peso em relação ao L2, em comparação com a taxa de redução do peso em relação ao L2, em comparação com a taxa de redução do peso em relação ao L2, em relação ao L2, em comparação com a taxa de redução do peso em relação ao L2, em relação ao L2, em relação ao L2, em comparação com a taxa de 3.

### 批归一化(Normalização de lote)

Para que a produção de cada camada seja reintegrada em uma pequena quantidade de volume, re-transmitida para a camada seguinte.

Para um nível de um pequeno lote de valor activado:

```math
\begin{aligned}
\mu &= \frac{1}{B} \sum_i x_i && \text{(batch mean)} \\
\sigma^2 &= \frac{1}{B} \sum_i (x_i - \mu)^2 && \text{(batch variance)} \\
\hat{x} &= \frac{x_i - \mu}{\sqrt{\sigma^2 + \epsilon}} && \text{(normalize)} \\
y &= \gamma \hat{x} + \beta && \text{(scale and shift)}
\end{aligned}
```

Gamma e beta são parâmetros que podem ser aprendidos, permitindo que a rede seja eliminada quando o melhor programa é necessário. Sem eles, é como se forçasse o valor médio de cada camada de saída a ser zero, e isso não necessariamente atenda às necessidades da rede.

**训练与推理的区别：**訓練時,$\mu$和 $\sigma$A partir do actual pequeno lote; quando se pensa, o uso de treino em acumulação de movimentos média (momento = 0,1 de índice de movimentos média, ou seja, 90% old value + 10% novo valor)

BatchNorm por que é válido ainda há discussão. O artigo original afirma que reduz o fluxo de variação interna (internal covariate shift) , ou seja, mudanças na distribuição de entrada de níveis iniciais em tempos de atualização.

BatchNorm tem uma limitação fundamental: depende da grandeza do lote de dados. A grandeza do lote é de 1 时, o valor médio e o diferencial não significam; o pequeno lote de dados.

### 层归一化 (Normalisation de camadas)

                                                                                                                                                                                                                                                              

```math
\begin{aligned}
\mu &= \frac{1}{D} \sum_j x_j && \text{(feature mean)} \\
\sigma^2 &= \frac{1}{D} \sum_j (x_j - \mu)^2 && \text{(feature variance)} \\
\hat{x} &= \frac{x_j - \mu}{\sqrt{\sigma^2 + \epsilon}} \\
y &= \gamma \hat{x} + \beta
\end{aligned}
```

$D$É característico de dimensão. Cada amostra se integra de forma independente, não depende da grandeza do lote. É por isso que o transformador usa LayerNorm e não BatchNorm.

LayerNorm pode ser colocado em cada um de seus próprios esforços (auto-atenção) blocos e pré- (feed-forward) blocos depois (post-LN), também pode ser colocado antes (pre-LN, treinamento mais estável)

### 均方根归一化 (RMSNorm)

Não reduzir o valor médio da norma de camada, proposta por Zhang & Sennrich(2019).

```math
\begin{aligned}
\text{rms} &= \sqrt{\frac{1}{D} \sum_j x_j^2} \\
y &= \gamma \cdot \frac{x}{\text{rms}}
\end{aligned}
```

                                                                                                                                                                                                                                                              

LLAMA、LLAMA 2、LLAMA 3、Mistral 和多数现代 LLM Utilise RMSNorm 替代 LayerNorm── em escala de bilhões de参数、 vários bilhões de palavras, economia 10% 意义重大──

### 归一化对比 (Comparação de normalização)

```mermaid
graph TD
    subgraph "批归一化（Batch Normalization）"
        BN_D["对每个特征<br/>沿批量维度归一化"]
        BN_S["批次：[x1, x2, x3, x4]<br/>特征 1：归一化 [x1f1, x2f1, x3f1, x4f1]"]
        BN_P["需要批量 > 32<br/>训练与评估不同<br/>用于 CNN"]
    end
    subgraph "层归一化（Layer Normalization）"
        LN_D["对每个样本<br/>沿特征维度归一化"]
        LN_S["样本 x1：归一化 [f1, f2, f3, f4]"]
        LN_P["不依赖批量<br/>训练与评估相同<br/>用于 Transformer"]
    end
    subgraph "均方根归一化（RMS Normalization）"
        RN_D["类似 LayerNorm<br/>但不减去均值"]
        RN_S["只除以均方根（RMS）<br/>不居中"]
        RN_P["比 LayerNorm 快 10%<br/>准确率相同<br/>用于 LLaMA、Mistral"]
    end
```

### Usar dados aumentados para executar a correlação

Não modificando o modelo, mas modificando os dados.

- 图像:随机剪转转转转转色 动 随机遮 (cutout)
- 文本:同义词替换、回译(Back-Translation)、随机删除
- 音频: tempo拉伸、音高偏移、添加噪音

O efeito é o mesmo que a normalização: aumentar a tamanha eficaz do conjunto de treinamento, fazendo com que o modelo seja mais difícil de lembrar de um padrão específico.

### 早停 (Pára cedo)

O método mais simples de regularização é: a perda de verificação começa a subir quando a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação para a formação de um melhor.

### 何时使用什么方法(Quando aplicar O quê)

```mermaid
flowchart TD
    Gap{"训练与测试<br/>准确率差距？"} -->|"> 10%"| Heavy["强正则化"]
    Gap -->|"5-10%"| Medium["中等正则化"]
    Gap -->|"< 5%"| Light["轻度正则化"]

    Heavy --> D5["随机失活 p=0.3-0.5"]
    Heavy --> WD2["权重衰减 0.01-0.1"]
    Heavy --> Aug["强数据增强"]
    Heavy --> ES["早停"]

    Medium --> D3["随机失活 p=0.1-0.2"]
    Medium --> WD1["权重衰减 0.001-0.01"]
    Medium --> Norm["批归一化或层归一化"]

    Light --> D1["随机失活 p=0.05-0.1"]
    Light --> WD0["权重衰减 1e-4"]
```

```figure
l2-regularization
```

## 动手实现(Construir)

### 步骤 1:随机失活,训练与评估模式(Passo 1: Desistência (Trein e modo Eval))

```python
import random
import math


class Dropout:
    def __init__(self, p=0.5):
        self.p = p
        self.training = True
        self.mask = None

    def forward(self, x):
        if not self.training:
            return list(x)
        self.mask = []
        output = []
        for val in x:
            if random.random() < self.p:
                self.mask.append(0)
                output.append(0.0)
            else:
                self.mask.append(1)
                output.append(val / (1 - self.p))
        return output

    def backward(self, grad_output):
        grads = []
        for g, m in zip(grad_output, self.mask):
            if m == 0:
                grads.append(0.0)
            else:
                grads.append(g / (1 - self.p))
        return grads
```

### 步骤 2: L2 权重衰减(Passo 2: L2 Desintegração de peso)

```python
def l2_regularization(weights, lambda_reg):
    penalty = 0.0
    for w in weights:
        penalty += w * w
    return lambda_reg * 0.5 * penalty

def l2_gradient(weights, lambda_reg):
    return [lambda_reg * w for w in weights]
```

### 步骤 3:批归一化(Step 3: Normalzação de lote)

```python
class BatchNorm:
    def __init__(self, num_features, momentum=0.1, eps=1e-5):
        self.gamma = [1.0] * num_features
        self.beta = [0.0] * num_features
        self.eps = eps
        self.momentum = momentum
        self.running_mean = [0.0] * num_features
        self.running_var = [1.0] * num_features
        self.training = True
        self.num_features = num_features

    def forward(self, batch):
        batch_size = len(batch)
        if self.training:
            mean = [0.0] * self.num_features
            for sample in batch:
                for j in range(self.num_features):
                    mean[j] += sample[j]
            mean = [m / batch_size for m in mean]

            var = [0.0] * self.num_features
            for sample in batch:
                for j in range(self.num_features):
                    var[j] += (sample[j] - mean[j]) ** 2
            var = [v / batch_size for v in var]

            for j in range(self.num_features):
                self.running_mean[j] = (1 - self.momentum) * self.running_mean[j] + self.momentum * mean[j]
                self.running_var[j] = (1 - self.momentum) * self.running_var[j] + self.momentum * var[j]
        else:
            mean = list(self.running_mean)
            var = list(self.running_var)

        self.x_hat = []
        output = []
        for sample in batch:
            normalized = []
            out_sample = []
            for j in range(self.num_features):
                x_h = (sample[j] - mean[j]) / math.sqrt(var[j] + self.eps)
                normalized.append(x_h)
                out_sample.append(self.gamma[j] * x_h + self.beta[j])
            self.x_hat.append(normalized)
            output.append(out_sample)
        return output
```

### 步骤 4: Layer归一化(Step 4: Normalização de camadas)

```python
class LayerNorm:
    def __init__(self, num_features, eps=1e-5):
        self.gamma = [1.0] * num_features
        self.beta = [0.0] * num_features
        self.eps = eps
        self.num_features = num_features

    def forward(self, x):
        mean = sum(x) / len(x)
        var = sum((xi - mean) ** 2 for xi in x) / len(x)

        self.x_hat = []
        output = []
        for j in range(self.num_features):
            x_h = (x[j] - mean) / math.sqrt(var + self.eps)
            self.x_hat.append(x_h)
            output.append(self.gamma[j] * x_h + self.beta[j])
        return output
```

### 步骤 5:RMSNorm(Passo 5: RMSNorm)

```python
class RMSNorm:
    def __init__(self, num_features, eps=1e-6):
        self.gamma = [1.0] * num_features
        self.eps = eps
        self.num_features = num_features

    def forward(self, x):
        rms = math.sqrt(sum(xi * xi for xi in x) / len(x) + self.eps)
        output = []
        for j in range(self.num_features):
            output.append(self.gamma[j] * x[j] / rms)
        return output
```

### 步骤 6: Há treinamento irregular contra o 步骤 6: Treinamento com e sem regularização)

```python
def sigmoid(x):
    x = max(-500, min(500, x))
    return 1.0 / (1.0 + math.exp(-x))


def make_circle_data(n=200, seed=42):
    random.seed(seed)
    data = []
    for _ in range(n):
        x = random.uniform(-2, 2)
        y = random.uniform(-2, 2)
        label = 1.0 if x * x + y * y < 1.5 else 0.0
        data.append(([x, y], label))
    return data


class RegularizedNetwork:
    def __init__(self, hidden_size=16, lr=0.05, dropout_p=0.0, weight_decay=0.0):
        random.seed(0)
        self.hidden_size = hidden_size
        self.lr = lr
        self.dropout_p = dropout_p
        self.weight_decay = weight_decay
        self.dropout = Dropout(p=dropout_p) if dropout_p > 0 else None

        self.w1 = [[random.gauss(0, 0.5) for _ in range(2)] for _ in range(hidden_size)]
        self.b1 = [0.0] * hidden_size
        self.w2 = [random.gauss(0, 0.5) for _ in range(hidden_size)]
        self.b2 = 0.0

    def forward(self, x, training=True):
        self.x = x
        self.z1 = []
        self.h = []
        for i in range(self.hidden_size):
            z = self.w1[i][0] * x[0] + self.w1[i][1] * x[1] + self.b1[i]
            self.z1.append(z)
            self.h.append(max(0.0, z))

        if self.dropout and training:
            self.dropout.training = True
            self.h = self.dropout.forward(self.h)
        elif self.dropout:
            self.dropout.training = False
            self.h = self.dropout.forward(self.h)

        self.z2 = sum(self.w2[i] * self.h[i] for i in range(self.hidden_size)) + self.b2
        self.out = sigmoid(self.z2)
        return self.out

    def backward(self, target):
        eps = 1e-15
        p = max(eps, min(1 - eps, self.out))
        d_loss = -(target / p) + (1 - target) / (1 - p)
        d_sigmoid = self.out * (1 - self.out)
        d_out = d_loss * d_sigmoid

        for i in range(self.hidden_size):
            d_relu = 1.0 if self.z1[i] > 0 else 0.0
            d_h = d_out * self.w2[i] * d_relu
            self.w2[i] -= self.lr * (d_out * self.h[i] + self.weight_decay * self.w2[i])
            for j in range(2):
                self.w1[i][j] -= self.lr * (d_h * self.x[j] + self.weight_decay * self.w1[i][j])
            self.b1[i] -= self.lr * d_h
        self.b2 -= self.lr * d_out

    def evaluate(self, data):
        correct = 0
        total_loss = 0.0
        for x, y in data:
            pred = self.forward(x, training=False)
            eps = 1e-15
            p = max(eps, min(1 - eps, pred))
            total_loss += -(y * math.log(p) + (1 - y) * math.log(1 - p))
            if (pred >= 0.5) == (y >= 0.5):
                correct += 1
        return total_loss / len(data), correct / len(data) * 100

    def train_model(self, train_data, test_data, epochs=300):
        history = []
        for epoch in range(epochs):
            total_loss = 0.0
            correct = 0
            for x, y in train_data:
                pred = self.forward(x, training=True)
                self.backward(y)
                eps = 1e-15
                p = max(eps, min(1 - eps, pred))
                total_loss += -(y * math.log(p) + (1 - y) * math.log(1 - p))
                if (pred >= 0.5) == (y >= 0.5):
                    correct += 1
            train_loss = total_loss / len(train_data)
            train_acc = correct / len(train_data) * 100
            test_loss, test_acc = self.evaluate(test_data)
            history.append((train_loss, train_acc, test_loss, test_acc))
            if epoch % 75 == 0 or epoch == epochs - 1:
                gap = train_acc - test_acc
                print(f"    Epoch {epoch:3d}: train_acc={train_acc:.1f}%, test_acc={test_acc:.1f}%, gap={gap:.1f}%")
        return history
```

## 实际应用(Use It)

PyTorch vai fornecer métodos de integração e regularização para os módulos:

```python
import torch
import torch.nn as nn

model = nn.Sequential(
    nn.Linear(784, 256),
    nn.BatchNorm1d(256),
    nn.ReLU(),
    nn.Dropout(0.3),
    nn.Linear(256, 128),
    nn.BatchNorm1d(128),
    nn.ReLU(),
    nn.Dropout(0.3),
    nn.Linear(128, 10),
)

model.train()
out_train = model(torch.randn(32, 784))

model.eval()
out_test = model(torch.randn(1, 784))
```

`model.train()`- Não .`model.eval()`切换至关重要──It opens or closes as as as as as,并告诉BatchNorm  使用批次统计还是移动统计──推理前忘记 `model.eval()`É um dos erros mais comuns de aprendizagem profunda: As vezes que o aprendizagem é perdida ainda é válido, BatchNorm ainda usa estatísticas de pequenas quantidades, testes de precisão e taxa de aprendizagem são sempre em movimento.

Diferentes modos de transformador:

```python
class TransformerBlock(nn.Module):
    def __init__(self, d_model=512, nhead=8, dropout=0.1):
        super().__init__()
        self.attention = nn.MultiheadAttention(d_model, nhead, dropout=dropout)
        self.norm1 = nn.LayerNorm(d_model)
        self.ff = nn.Sequential(
            nn.Linear(d_model, d_model * 4),
            nn.GELU(),
            nn.Linear(d_model * 4, d_model),
            nn.Dropout(dropout),
        )
        self.norm2 = nn.LayerNorm(d_model)
        self.dropout = nn.Dropout(dropout)

    def forward(self, x):
        attended, _ = self.attention(x, x, x)
        x = self.norm1(x + self.dropout(attended))
        x = self.norm2(x + self.ff(x))
        return x
```

Utilize LayerNorm e não BatchNorm,随机失活为p=0.1而非p=0.5──这些是变压器的默认配置──

## 交付成果(Enviá-lo)

本课产出:
- `outputs/prompt-regularization-advisor.md`O diagnóstico foi preparado e recomendação de um estratégia de regularização adequada.

## 练习(Exercícios)

1. Por outro lado, o sistema de dados espacial não é um sistema de dados de forma a permitir que os dados sejam transferidos para o espaço.

2. A partir da primeira fase, os dois grupos de três grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos

3. Em redondezas de dados, adicione BatchNorm 层 entre a camada oculta e a função activa. Em geral, em redes comuns, BatchNorm deve continuar a ser capaz de se manter em pé.

4. 实现早停: Percurso de perseguição de testes perdidos, conservação de melhor peso, continuidade de 20 percurso de testes perdidos não melhorados em stop.

5. Em 4 níveis e não apenas em 2 níveis de rede, comparar LayerNorm com RMSNorm, usando o mesmo peso inicial. Treinar 200 rotas, comparar a taxa de precisão final, velocidade de treinamento, e a amplitude de gradiente de primeira classe, verificar RMSNorm em precisão mais rápido no mesmo caso.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 过拟合（Overfitting） | “模型记住了数据” | 训练表现明显高于测试表现，表明学到了噪声而非信号 |
| 正则化（Regularization） | “防止过拟合” | 通过限制模型复杂度改善泛化的技术，包括随机失活、权重衰减、归一化和增强 |
| 随机失活（Dropout） | “随机删除神经元” | 训练时以概率 $p$ 随机将神经元置零，迫使网络学习冗余表示，等价于训练集成模型 |
| 权重衰减（Weight Decay） | “L2 惩罚” | 每步减去 $\lambda w$，使所有权重向零收缩，通过权重幅度惩罚复杂度 |
| 批归一化（Batch Normalization） | “按批次归一化” | 沿批量维度归一化层输出，训练用批次统计，推理用移动平均 |
| 层归一化（Layer Normalization） | “按样本归一化” | 在每个样本内沿特征归一化，不依赖批量，用于批量大小可变的 Transformer |
| 均方根归一化（RMSNorm） | “不算均值的 LayerNorm” | 移除 LayerNorm 的减均值步骤，准确率相同且速度提升 10% |
| 早停（Early Stopping） | “过拟合前停止” | 验证损失停止改善时终止训练，是最简单的正则化方法，常与其他方法并用 |
| 数据增强（Data Augmentation） | “少量数据变更多” | 变换训练输入（翻转、裁剪、噪声），增加有效数据集大小并迫使模型学习不变性 |
| 泛化差距（Generalization Gap） | “训练测试分割” | 训练与测试表现之间的差异，正则化旨在最小化这一差距 |

## 延伸阅读(Ler mais)

- Srivastava 等,随机失活:防止神经网络过拟合的简单方法(Dropout: Uma maneira simples de evitar redes neurais de sobremesa)(2014):Dropout 原始论文,包含集成解释和大量实验
- Ioffe e Szegedy, 批归一化:通过减少内部协变量偏移加速深层网络训练(Batch Normalização: Acelerando o treinamento em rede profunda através da redução do covariate interno) (2015): propôs BatchNorm  e seu processo de treinamento, é citado mais deep learning论文之一
- Zhang e Sennrich,均方根层归一化(Rot Mean Square Layer Normalization)(2019): indicou RMSNorm 以更少计算匹配 LayerNorm 准确率, já foi adotado LLaMA 和 Mistral 采用
- Zhang 等, compreender profundidade do aprendizado precisa repensar generalização(Compreender o aprendizado profundo requer repensar generalização)(2017): demonstrar que a rede de aprendizagem pode lembrar-se de um histórico de aprendizagem, desafiando o tradicional conceito de generalização
