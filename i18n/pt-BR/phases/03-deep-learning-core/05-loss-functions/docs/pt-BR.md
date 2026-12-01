# 损失函数(Loss Funções)

> 网络做出预测,但真实值不认同. 网络做出预测,但真实值不认同. 网络做出预测. 网络做出预测.

**Type:** Build
**Languages:** Python
**Prerequisites:** 第 03.04 课（激活函数，Activation Functions）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- Desde zero realização de uma média de erro (MSE) 、二元交叉、类别交叉和对比损失 (InfoNCE) e sua gradiência
- Demonstração  para tudo pré-anúncio 0.5 de falha padrão, explicar MSE por que não é adequado para a classe
- Por exemplo, a aplicação de um sistema de controle de dados de dados de um sistema de controle de dados de dados de um sistema de controle de dados de dados de um sistema de controle de dados de dados de um sistema de controle de dados de dados de um sistema de controle de dados de dados de um sistema de controle de dados de dados de um sistema de controle de dados de dados de um sistema de controle de dados de dados de dados de um sistema de dados de dados de dados de dados de um sistema de dados de dados de dados de dados de um sistema de dados de dados de dados de dados de um sistema de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados
- Para regressar, dois tipos de classes, talvez classes e inserção de tarefas de aprendizagem escolher a função de perda correta

## 问题(O problema)

Em classificação de problemas, o modelo de MSE minimizado, vai confiar bastante em todas as entradas, prevendo 0,5...

∆o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-

举个具体例──你有一个二元分类任务,两类各占50%──后使用MSE,模型对每个输入都预测0.5,平均MSE为0.25,这是不实实学习任何东西能达到的最小值──模型没有任何区分能力,但技术上最小化了你的损失函数──换成交叉,同一个模型就必须推推预测到0或1,因为 -log(0.5) =0.693是很差的损失,而 -log(0.99) =0.01 会奖励自信和正确的预测──选择什么损失函数,决定在模型学习中,还钻标的空子──

情况还可能更糟──在自监督学习 (SELF-Supervised Learning) 中, você nem sequer tem etiqueta──对比损失完全定义学习信号:什么算相似,什么算不同,模型应多用力将它们分开──对比损失设计不当,嵌入就会塌 (Collapse) into one point, all inputs are mapped to the same vector──技术上损失为零,但完全无用──

## 概念(O conceito)

### 均方误差 (Média de erro quadrado, MSE)

Regressar a missão de escolha padrão.

```math
\text{MSE} = \frac{1}{n} \sum (y_{\text{pred}} - y_{\text{true}})^2
```

平方为何重要: é uma segunda forma de castigar grandes erros. O preço de dois erros é de 4x de 1 erro, o erro de 10 é de 100x.

Usar o valor real: modelo prévio preço, maioria casas erro diferencial $10,000，但一栋豪宅误差为 $200.000  MSE irá priorizar a grande correção desta casa, possivelmente por isso prejudicar a performance de 99  casas.

MSE para a gradiência do valor de previsão:

```math
\frac{\partial \text{MSE}}{\partial y_{\text{pred}}} = \frac{2}{n} (y_{\text{pred}} - y_{\text{true}})
```

梯度与差差呈线性关系──误差越大,梯度越大── isso é o regresso, é o vantagem, é o erro que precisa ser corrigido, é o erro que você quer que seja o resultado.

### 交叉损失(Cross-Entropy Loss)

Utilizando a função de perda de classe, baseada no teorema da informação, a teoria da informação, mede a diferença entre a distribuição de probabilidade de previsão e a distribuição real.

**二元交叉熵（Binary Cross-Entropy，BCE）：**

```math
\text{BCE} = -\left(y \log(p) + (1 - y) \log(1 - p)\right)
```

Entre eles $y$Por exemplo, a taxa de juro é de 0,00%.$p$Por isso, não é preciso.

$-\log(p)$Porquê válido: 真实标签为 1、预测 $p = 0.99$时, perda para $-\log(0.99) = 0.01$;预测 $p = 0.01$时, perda para $-\log(0.01) = 4.6$ Esta diferença de 460x é a razão para a qual é eficaz: é muito rigoroso castigar a previsão errada da confiança, quase não castigar a previsão correta da confiança

A gradiência também exprime a mesma regra:

```math
\frac{\partial \text{BCE}}{\partial p} = -\frac{y}{p} + \frac{1-y}{1-p}
```

- Não .$y = 1$且 $p$接近零时,梯度为 $-1/p$O modelo recebe um sinal muito forte para corrigir o erro.$p$接近 1 时梯度很小,因为已经正确,无需修饰.

**类别交叉熵（Categorical Cross-Entropy，CCE）：**

Usado para o objetivo de adotar um único código de codificação (One-Hot Encoding) de muitas tarefas.

```math
\text{CCE} = -\sum_i y_i \log(p_i)
```

                                                                                                                                                                                                                                                              $y_i$Por isso, não há nenhuma diferença entre os resultados de uma avaliação de risco e um resultado de risco.$-\log(0.1) = 2.3$• correcto, probabilidade de 0,9 时, perda de $-\log(0.9) = 0.105$ O modelo de aprendizagem irá concentrar a probabilidade em respostas corretas.

### MSE 为什么不适合分类(Por que MSE falha na classificação)

```mermaid
graph TD
    subgraph "分类中的 MSE"
        P1["对类别 1 预测 0.5<br/>MSE = 0.25"]
        P2["对类别 1 预测 0.9<br/>MSE = 0.01"]
        P3["对类别 1 预测 0.1<br/>MSE = 0.81"]
    end
    subgraph "分类中的交叉熵"
        C1["对类别 1 预测 0.5<br/>CE = 0.693"]
        C2["对类别 1 预测 0.9<br/>CE = 0.105"]
        C3["对类别 1 预测 0.1<br/>CE = 2.303"]
    end
    P3 -->|"MSE 梯度在<br/>饱和附近<br/>变平"| Slow["修正缓慢"]
    C3 -->|"交叉熵梯度在<br/>错误答案附近<br/>急剧增大"| Fast["修正快速"]
```

预测 aproximação de 0 ou 1 时, a gradiência do MSE irá compensar este efeito por causa do sigmoide 和而变平――交叉梯度能:$-\log$抵消 抵消 Sigmoid's flat zone, em posição de maior necessidade fornecer forte gradiência.

### 标签平滑(Lebel Smoothing)

标准独热标签表示100% 属于类3,其他类别都是 0%──这是一个很强的断言,标签平滑会将其软化:

```math
\text{smooth\_label} = (1 - \alpha) \cdot \text{one\_hot} + \frac{\alpha}{\text{num\_classes}}
```

$\alpha = 0.1$且有10个类别时,目标由 [0, 0, 1, 0, ...] 变为 [0.01, 0.01, 0.91, 0.01, ...], modelo baseado em 0,91 e não em 1,0 como objetivo.

É por isso que é eficaz, porque se o modelo quiser passar por Softmax 精确输出 1.0,就必须将 Logit 推向无穷大──这会导致过度自信、损害泛化,并使模型难以应对分布偏移, Distribution Shift, 标签平滑将目标上限设为0.9$\alpha = 0.1$时), para manter a Logit em um alcance razoável.

### Perda comparável (Contrastive Loss)

Não há etiquetas, não há categorias, apenas um e outro, e uma questão: são semelhantes ou diferentes?

**SimCLR 风格的对比损失（NT-Xent / InfoNCE）：**

取一张图像, create two enhancement视图 (), que são diferentes de cada imagem, que são diferentes de cada imagem, que são diferentes de cada imagem.

```math
L = -\log \frac{\exp(\text{sim}(z_i, z_j) / \tau)}{\sum_k \exp(\text{sim}(z_i, z_k) / \tau)}
```

Entre eles $\text{sim}()$为余弦相似度 ((Cosine Similarity),$z_i$和 $z_j$Para o mesmo, para o mesmo, para todos os outros;$\tau$(temperatura, temperatura) controle distribuição tem muitas pontas. Temperatura cada vez menor, negativo, tipo de temperatura.

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\tau = 0.07$(SimCLR 默认值) ◊ Loss parece executar Softmax em relação à semelhança, espero que a semelhança da amostra verdadeira seja a maior em todas as 256 opções ◊

**三元组损失（Triplet Loss）：**

接收三个输入:点(Anchor) 、正样本(同类) 、负样本(异类) 。

```math
L = \max\left(0, d(\text{anchor}, \text{positive}) - d(\text{anchor}, \text{negative}) + \text{margin}\right)
```

间隔(Margem, geralmente de 0.2-1.0) Forçar a amostra negativa a uma distância de pelo menos uma certa quantidade de valores.

### 焦点损失 (Pérdida focal)

Usado em conjunto de dados desequilibrados.

```math
\text{FL} = -\alpha (1 - p_t)^\gamma \log(p_t)
```

Entre eles $p_t$Para real classe de probabilidade de previsão,$\gamma$Controle concentração.$\gamma = 0$时就是标准交叉──$\gamma = 2$(默认值)时:

- 简单样本$p_t = 0.9$): peso $= (0.1)^2 = 0.01$, na prática foram ignorados.
- 困难样本 (conhecimento)$p_t = 0.1$): peso $= (0.9)^2 = 0.81$- Mantém um sinal de gradiente suficiente.

Lin  et al. propuseram o teste de foco para o objetivo, 99% dos quais são áreas candidatas de contexto. Não há perda de foco, o modelo se inundará em um exemplo de contexto simples, sempre não irá examinar o objeto.

### 损失函数决策树(Loss Function Decision Tree)

```mermaid
flowchart TD
    Start["你的任务是什么？"] --> Reg{"回归？"}
    Start --> Cls{"分类？"}
    Start --> Emb{"学习嵌入？"}

    Reg -->|"是"| Outliers{"对离群值敏感？"}
    Outliers -->|"是，惩罚离群值"| MSE["使用 MSE"]
    Outliers -->|"否，对离群值稳健"| MAE["使用平均绝对误差（MAE）/ Huber"]

    Cls -->|"二元"| BCE["使用二元交叉熵"]
    Cls -->|"多分类"| CCE["使用类别交叉熵"]
    Cls -->|"不平衡"| FL["使用焦点损失"]
    CCE -->|"过度自信？"| LS["添加标签平滑"]

    Emb -->|"成对数据"| CL["使用对比损失"]
    Emb -->|"有三元组"| TL["使用三元组损失"]
    Emb -->|"大批量自监督"| NCE["使用 InfoNCE"]
```

### 损失曲面(Loss Landscape)

```mermaid
graph LR
    subgraph "损失曲面的形状"
        MSE_S["MSE<br/>平滑抛物线<br/>单一最小值<br/>易于优化"]
        CE_S["交叉熵<br/>错误答案附近陡峭<br/>正确答案附近平坦<br/>在需要处提供强梯度"]
        CL_S["对比损失<br/>多个局部最小值<br/>依赖批次组成<br/>温度控制尖锐程度"]
    end
    MSE_S -->|"最适合"| Reg2["回归"]
    CE_S -->|"最适合"| Cls2["分类"]
    CL_S -->|"最适合"| Emb2["表示学习"]
```

```figure
cross-entropy-loss
```

## 动手实现(Construir)

### 步骤 1: MSE 及其梯度(Passo 1: MSE e seu gradiente)

```python
def mse(predictions, targets):
    n = len(predictions)
    total = 0.0
    for p, t in zip(predictions, targets):
        total += (p - t) ** 2
    return total / n

def mse_gradient(predictions, targets):
    n = len(predictions)
    grads = []
    for p, t in zip(predictions, targets):
        grads.append(2.0 * (p - t) / n)
    return grads
```

### 步骤 2: 二元交叉(Passo 2: Cross-Entropy Binária)

log(0) 确实是个问题――如果模型对正品样本的预测恰好为0,$\log(0) = -\infty$O corte pode prevenir esta situação.

```python
import math

def binary_cross_entropy(predictions, targets, eps=1e-15):
    n = len(predictions)
    total = 0.0
    for p, t in zip(predictions, targets):
        p_clipped = max(eps, min(1 - eps, p))
        total += -(t * math.log(p_clipped) + (1 - t) * math.log(1 - p_clipped))
    return total / n

def bce_gradient(predictions, targets, eps=1e-15):
    grads = []
    for p, t in zip(predictions, targets):
        p_clipped = max(eps, min(1 - eps, p))
        grads.append(-(t / p_clipped) + (1 - t) / (1 - p_clipped))
    return grads
```

### 步骤 3:结合 Softmax 的类别交叉(Passo 3: Cross-Entropy Categorical com Softmax)

Softmax vai transformar o Logit original em probabilidade, e depois compararemos o logit com o logit.

```python
def softmax(logits):
    max_val = max(logits)
    exps = [math.exp(x - max_val) for x in logits]
    total = sum(exps)
    return [e / total for e in exps]

def categorical_cross_entropy(logits, target_index, eps=1e-15):
    probs = softmax(logits)
    p = max(eps, probs[target_index])
    return -math.log(p)

def cce_gradient(logits, target_index):
    probs = softmax(logits)
    grads = list(probs)
    grads[target_index] -= 1.0
    return grads
```

Softmax 加交叉的梯度可以漂亮地化简简:真实类别为(预测概率 - 1), 其余类别为(预测概率) ⋅

### 步骤 4:标签平滑(Passo 4: Suavizamento de rótulos)

```python
def label_smoothed_cce(logits, target_index, num_classes, alpha=0.1, eps=1e-15):
    probs = softmax(logits)
    loss = 0.0
    for i in range(num_classes):
        if i == target_index:
            smooth_target = 1.0 - alpha + alpha / num_classes
        else:
            smooth_target = alpha / num_classes
        p = max(eps, probs[i])
        loss += -smooth_target * math.log(p)
    return loss
```

### 步骤 5:对比损失,简化版 InfoNCE(Pase 5: Perda contrasta (InfoNCE simplificado))

```python
def cosine_similarity(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = math.sqrt(sum(x * x for x in a))
    norm_b = math.sqrt(sum(x * x for x in b))
    if norm_a < 1e-10 or norm_b < 1e-10:
        return 0.0
    return dot / (norm_a * norm_b)

def contrastive_loss(anchor, positive, negatives, temperature=0.07):
    sim_pos = cosine_similarity(anchor, positive) / temperature
    sim_negs = [cosine_similarity(anchor, neg) / temperature for neg in negatives]

    max_sim = max(sim_pos, max(sim_negs)) if sim_negs else sim_pos
    exp_pos = math.exp(sim_pos - max_sim)
    exp_negs = [math.exp(s - max_sim) for s in sim_negs]
    total_exp = exp_pos + sum(exp_negs)

    return -math.log(max(1e-15, exp_pos / total_exp))
```

### 步骤 6: MSE 交叉 对比分类中的 MSE 与交叉 对比(Pase 6: MSE vs Cross-Entropy sobre Classificação)

Se você não está usando o mesmo sistema de dados, observe como o sistema de dados pode ser usado.

```python
import random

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


class LossComparisonNetwork:
    def __init__(self, loss_type="bce", hidden_size=8, lr=0.1):
        random.seed(0)
        self.loss_type = loss_type
        self.lr = lr
        self.hidden_size = hidden_size

        self.w1 = [[random.gauss(0, 0.5) for _ in range(2)] for _ in range(hidden_size)]
        self.b1 = [0.0] * hidden_size
        self.w2 = [random.gauss(0, 0.5) for _ in range(hidden_size)]
        self.b2 = 0.0

    def forward(self, x):
        self.x = x
        self.z1 = []
        self.h = []
        for i in range(self.hidden_size):
            z = self.w1[i][0] * x[0] + self.w1[i][1] * x[1] + self.b1[i]
            self.z1.append(z)
            self.h.append(max(0.0, z))

        self.z2 = sum(self.w2[i] * self.h[i] for i in range(self.hidden_size)) + self.b2
        self.out = sigmoid(self.z2)
        return self.out

    def backward(self, target):
        if self.loss_type == "mse":
            d_loss = 2.0 * (self.out - target)
        else:
            eps = 1e-15
            p = max(eps, min(1 - eps, self.out))
            d_loss = -(target / p) + (1 - target) / (1 - p)

        d_sigmoid = self.out * (1 - self.out)
        d_out = d_loss * d_sigmoid

        for i in range(self.hidden_size):
            d_relu = 1.0 if self.z1[i] > 0 else 0.0
            d_h = d_out * self.w2[i] * d_relu
            self.w2[i] -= self.lr * d_out * self.h[i]
            for j in range(2):
                self.w1[i][j] -= self.lr * d_h * self.x[j]
            self.b1[i] -= self.lr * d_h
        self.b2 -= self.lr * d_out

    def compute_loss(self, pred, target):
        if self.loss_type == "mse":
            return (pred - target) ** 2
        else:
            eps = 1e-15
            p = max(eps, min(1 - eps, pred))
            return -(target * math.log(p) + (1 - target) * math.log(1 - p))

    def train(self, data, epochs=200):
        losses = []
        for epoch in range(epochs):
            total_loss = 0.0
            correct = 0
            for x, y in data:
                pred = self.forward(x)
                self.backward(y)
                total_loss += self.compute_loss(pred, y)
                if (pred >= 0.5) == (y >= 0.5):
                    correct += 1
            avg_loss = total_loss / len(data)
            accuracy = correct / len(data) * 100
            losses.append((avg_loss, accuracy))
            if epoch % 50 == 0 or epoch == epochs - 1:
                print(f"    Epoch {epoch:3d}: loss={avg_loss:.4f}, accuracy={accuracy:.1f}%")
        return losses
```

## 实际应用(Use It)

PyTorch  fornece todas as funções de perda padrão, e embutido numérico de estabilidade:

```python
import torch
import torch.nn as nn
import torch.nn.functional as F

predictions = torch.tensor([0.9, 0.1, 0.7], requires_grad=True)
targets = torch.tensor([1.0, 0.0, 1.0])

mse_loss = F.mse_loss(predictions, targets)
bce_loss = F.binary_cross_entropy(predictions, targets)

logits = torch.randn(4, 10)
labels = torch.tensor([3, 7, 1, 9])
ce_loss = F.cross_entropy(logits, labels)
ce_smooth = F.cross_entropy(logits, labels, label_smoothing=0.1)
```

Utilização `F.cross_entropy`- Não .`F.nll_loss`加手动 Softmax── é combinado para uma operação de estabilidade numérica única.

Para comparar o aprendizado, a maioria das equipes usa auto-realização ou`lightly`- Não.`pytorch-metric-learning`É o mesmo ciclo central: calculado em relação à semelhança, construído em relação ao molde negativo Softmax, re-se re-transmitido em direção à propagação.

## 交付成果(Enviá-lo)

本课产出:
- `outputs/prompt-loss-function-selector.md`: seleccion合适损失函数的可复用提示词
- `outputs/prompt-loss-debugger.md`: perda de curva anormal uso de diagnóstico

## 练习(Exercícios)

1. 实现 Huber 损失(平滑 L1 损失,Smooth L1 Loss),小误差时使用MSE,大误差时使用MAE。为5%的训练目标加入随机噪音(离群值),分别使用MSE 和 Huber 训练预测 $y = \sin(x)$de regresso à rede, comparar erro de teste final.

2. Para o ciclo de treinamento de 2o ciclo de formação adicionar perda de foco.$\gamma = 2$) da minoria de grupos de recrutamento (Remember)

3. 实现带带半困难负样本挖掘(Semi-Hard Negative Mining) 三元组损失――生成 5 类别的二维嵌入数据――对每点,找到仍远于正样本最困难负样本(半困难),与随机选择三元组的收收收情况比较──

4. 运行 MSE与交叉对比, e traçar em treino cada nível de gradiente amplitude── desenhar cada rodada média de gradiente范数, validar modelo mais incerto em primeiras rodadas,交叉 produzir maior gradiente──

5. 实现 KL 散度(KL Divergência) perda,验证真实分布为独热分布时,最小化 $\mathrm{KL}(\text{true} \Vert \text{predicted})$Com o交叉 produzir a mesma gradiência──poi tentar softobjectif, como conhecimento蒸,Distilação do Conhecimento),真实分布来自教师模型的软max 输出──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 损失函数（Loss Function） | “模型错得多远” | 将预测与目标映射为标量的可微函数，由优化器最小化 |
| 均方误差（MSE） | “平方误差的平均值” | 预测与目标之差的平方均值，以二次方惩罚大误差 |
| 交叉熵（Cross-Entropy） | “分类损失” | 使用 $-\log(p)$ 衡量预测概率分布与真实分布的差异 |
| 二元交叉熵（Binary Cross-Entropy） | “BCE” | 用于两个类别的交叉熵：$-(y \log(p) + (1-y) \log(1-p))$ |
| 标签平滑（Label Smoothing） | “软化目标” | 将硬 0/1 目标替换为软数值（如 0.1/0.9），防止过度自信并改善泛化 |
| 对比损失（Contrastive Loss） | “拉近、推远” | 让嵌入空间中的相似样本对靠近、不相似样本对远离，以此学习表示的损失 |
| 信息噪声对比估计（InfoNCE） | “CLIP/SimCLR 的损失” | 对相似度分数计算归一化温度缩放交叉熵，将对比学习视为分类 |
| 焦点损失（Focal Loss） | “解决数据不平衡” | 用 $(1-p_t)^\gamma$ 加权交叉熵，降低简单样本权重并聚焦困难样本 |
| 三元组损失（Triplet Loss） | “锚点、正样本、负样本” | 在嵌入空间中，让锚点到正样本的距离至少比到负样本小一个间隔 |
| 温度（Temperature） | “尖锐度旋钮” | Logit/相似度的标量除数，控制所得分布的尖锐程度，越低越尖锐 |

## 延伸阅读(Ler mais)

- Lin 等,密集目标检测的焦点损失(Focal Loss for Dense Object Detection)(2017): apresentou焦点损失,处理目标检测(RetinaNet) 中极端类别不平衡
- Chen 等,视觉表示对比学习的简单框架 (Um quadro simples para aprendizagem contrastiva de representações visuais)
- Szegedy 等, relançar Inception 架构(Relançar a Arquitetura Inception)(2016): propôs o etiquetado de esta normalização técnica, que hoje se tornou o padrão de configuração da maioria dos grandes modelos
- Hinton 等,蒸神经网络中的知识 (Distillating the Knowledge in a Neural Network) (2015): utilizando softgo e KL 散度 para realizar conhecimento
