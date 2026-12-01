# Régularisation

> Le modèle atteint 99% des données de formation, mais les données de test ne sont que 60%. Il se souvient des données, et non pas des règles.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 03.06 课（优化器，Optimizers）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- De la réalisation à zéro avec l'encombrement inversé de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'accélération de l'
- 测量训练与测试准确率差距, par le biais de l'expérience de diagnostic
-  Explication Transformer pourquoi utiliser LayerNorm plutôt que BatchNorm, ainsi que Moderne LLM pourquoi avoir plus tendance à RMSNorm
- En fonction de la gravité de l'adaptation, l'application correcte de la normalisation technique

## 问题(Le problème)

参数 suffisamment réseau neuronal peut se souvenir de n'importe quel ensemble de données. Ceci n'est pas une hypothèse: Zhang 等人(2017) avec des étiquettes aléatoires ImageNet 训练标准网络, prouve cela. Face à des étiquettes complètement aléatoires, le réseau a encore atteint des pertes d'entraînement presque zéro.

C'est le problème de la suradaptation, le modèle est plus grand, le problème est plus grave. GPT-3 a 1750 milliards de paramètres, le train collecte environ 5 000 milliards de mots.

La différence entre les performances de formation et les performances de test est de réduire cette différence de différents angles. Chaque technique de cette classe réduit cette différence. Le temps d'échec oblige le réseau à ne dépendre de aucun neurone, la perte de poids empêche la perte de poids de surgissement. La réduction de la charge de l'optimisateur permet à l'optimisateur de trouver une valeur minimale plus plate, plus généralisée. La réduction de la charge peut être utilisée dans des situations similaires, mais elle peut être utilisée pour la réduction de la valeur de la masse. La réduction de la charge de la masse est également généralisée.

## 概念(Le concept)

### Le spectre de surcharge)

Chaque modèle est situé sur un schéma de défaut de confort (de défaut de confort, de défaut de confort, de défaut de confort, de défaut de confort, de défaut de confort, de défaut de confort, de défaut de confort, de défaut de confort, de défaut de confort, de défaut de confort, de défaut de confort, de défaut de confort, de défaut de confort, de défaut de confort, de défaut de confort, de défaut de confort, de défaut de confort, de défaut de confort, de défaut de confort, de défaut de confort, de défaut de confort, de défaut de confort, de défaut de confort, de défaut de confort, de défaut de confort, de défaut de confort, de défaut de confort, de défaut de défense, de défaut de sécurité, de défaut de sécurité, de sécurité, de sécurité, de sécurité, de sécurité, de sécurité, de sécurité, de sécurité, de sécurité, de sécurité, de sécurité, de sécurité, de sécurité, de sécurité, de sécurité, de sécurité, de sécurité, de sécurité, de sécurité, etc.).

```mermaid
graph LR
    Under["欠拟合<br/>训练：60%<br/>测试：58%<br/>模型过于简单"] --> Good["拟合良好<br/>训练：95%<br/>测试：92%<br/>泛化良好"]
    Good --> Over["过拟合<br/>训练：99.9%<br/>测试：65%<br/>记住了噪声"]

    Dropout["随机失活（Dropout）"] -->|"向左推动"| Over
    WD["权重衰减（Weight Decay）"] -->|"向左推动"| Over
    BN["批归一化（BatchNorm）"] -->|"向左推动"| Over
    Aug["数据增强（Data Augmentation）"] -->|"向左推动"| Over
```

### Je suis en train de me faire une idée.

La technique de normalisation la plus simple, mais avec une explication élégante, pendant la formation, est la probabilité.$p$La sortie de chaque neurone est définie comme zéro.

```math
\text{output} = \text{activation}(z) \cdot \text{mask} \quad \text{where }\text{mask}[i] \sim \text{Bernoulli}(1 - p)
```

$p = 0.5$Lors de chaque transmission, la moitié des neurones sont placés à zéro. Le réseau ne peut pas prédire quels neurones sont disponibles, il faut donc apprendre à exagérer.

集成(Ensemble) Explication:$N$个神经元并使用随机失活的网络有 $2^N$个可能的子网络, 个可能的子网络, 个可能的子网络, 个可能的子网络, 个可能的子网络, 个可能的子网络, 个可能的子网络, 个可能的子网络, 个可能的子网络, 个可能的子网络, 个可能的子网络, 个可能的子网络, 个可能的子网络, 个可能的子网络, 个可能的子网络, 个可能的子网络, 个可能的子网络, 个可能的子网络, 个可能的子网络, 个可能的子网络, 个可能的子网络, 个可能的子网络, 个可能的子网络, 个可能的子网络, 个可能的子网络, 个可能的子网络, 个可能的子网络, 个可能的子网络, 个可能的网络, 个可能的网络, 个可能的网络, 个可能的网络, 个可能的网络, 个可能的网络, 个可能的网络, 个可能的网络, 个可能的网络, 个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个$2^N$个子网络, chaque utilisant différentes petites quantités.$(1 - p)$, la valeur attendue pendant la formation de correspondance.$2^N$Un modèle est très complexe.

实践中, en train de faire des tests et non en cours de formation, appelé inversé:

```math
\begin{aligned}
\text{During training:} \quad & \text{output} = \text{activation}(z) \cdot \text{mask} / (1 - p) \\
\text{During testing:} \quad & \text{output} = \text{activation}(z) \quad \text{(no change needed)}
\end{aligned}
```

C'est plus simple, car le code de test n'a pas besoin de savoir que le cas échéant existe.

默认比例:Transformer 为 p = 0,1,MLP 为 p = 0,5,CNN 为 p = 0,2-0,3──失活比例越高,正则化越强,欠拟合风险也越高──

### Réduction du poids (L2)

Pour la perte de propriété, le nombre de places de participation est:

```math
\text{total\_loss} = \text{task\_loss} + \frac{\lambda}{2} \sum_i w_i^2
```

Le degré de normalisation est de$\lambda w$ donc chaque étape réduit chaque poids à zéro, en proportion de son poids à sa taille, le modèle est poussé vers une solution sans pouvoir dominant

Cela contribue à la généralisation, car les modèles sur-adaptés utilisent souvent le bruit de la formation avec un poids plus élevé. La diminution du poids permet au poids de rester plus petit, de limiter la capacité de fonctionnement du modèle, de l'obliger à dépendre des caractéristiques de la stabilité et de la généralisation plutôt que de se souvenir des détails particuliers.

超参数 $\lambda$控制强度, valeur typique:

- Transformateur utilisant AdamW 时为 0.01
- CNN Utilisation SGD 时为 1e-4
- 严重过拟合模型为 0.1

Comme le montre le chapitre 6, la diminution du poids par rapport à l'A2 est normalement considérée comme une diminution du poids par rapport à l'A2 et à l'A2 par rapport à l'A2 et à l'A2 par rapport à l'A2 et à l'A2 par rapport à l'A2 et à l'A2 par rapport à l'A2 et à l'A2 par rapport à l'A2 et à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par rapport à l'A2 par le rapport à l'A2 par le rapport à l'A2 par le rapport à l'A

### 批归一化(Normalization du lot)

Régler les sorties de chaque couche en fonction de la taille de la petite quantité, puis les transmettre à la couche suivante.

pour un petit lot activé de niveau:

```math
\begin{aligned}
\mu &= \frac{1}{B} \sum_i x_i && \text{(batch mean)} \\
\sigma^2 &= \frac{1}{B} \sum_i (x_i - \mu)^2 && \text{(batch variance)} \\
\hat{x} &= \frac{x_i - \mu}{\sqrt{\sigma^2 + \epsilon}} && \text{(normalize)} \\
y &= \gamma \hat{x} + \beta && \text{(scale and shift)}
\end{aligned}
```

Gamma et bêta sont des paramètres appréciables, permettant à la réseau de se regrouper lorsqu'elle a besoin de son meilleur programme.

**训练与推理的区别：**訓練時,$\mu$et $\sigma$À partir de la petite quantité actuelle; en supposant, l'utilisation de la moyenne mobile cumulée dans l'entraînement (momentum = 0,1 indice moyenne mobile, soit 90% de la valeur ancienne + 10% de la valeur nouvelle)

Le résultat de cette analyse est que les données de l'analyse de la coefficience de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle de l'échelle

La norme de lot a une limite fondamentale: dépend de la taille des lots à 1 heure, la moyenne et la différence de taille n'ont pas d'importance; la petite quantité de lots à 32 heures, le bruit de statistique nuit aux performances.

### Layer归一化 (Normalisation de la couche)

                                                                                                                                                                                                                                                              

```math
\begin{aligned}
\mu &= \frac{1}{D} \sum_j x_j && \text{(feature mean)} \\
\sigma^2 &= \frac{1}{D} \sum_j (x_j - \mu)^2 && \text{(feature variance)} \\
\hat{x} &= \frac{x_j - \mu}{\sqrt{\sigma^2 + \epsilon}} \\
y &= \gamma \hat{x} + \beta
\end{aligned}
```

$D$C'est la raison pour laquelle le transformateur utilise la LayerNorm et non la BatchNorm. La longueur du séquence change, la masse est souvent très petite (en production ou même en 1), tandis que le calcul de la formation et de la logique est cohérent.

L'équipement de transformateur peut être placé à chaque bloc de l'attention personnelle et à chaque bloc de l'attention personnelle.

### 均方根归一化 (RMSNorm)

Il est également possible de détecter les valeurs moyennes de la norme de couche, proposée par Zhang et Sennrich (en 2019):

```math
\begin{aligned}
\text{rms} &= \sqrt{\frac{1}{D} \sum_j x_j^2} \\
y &= \gamma \cdot \frac{x}{\text{rms}}
\end{aligned}
```

                                                                                                                                                                                                                                                              

L'utilisation de la norme RMS est un moyen de remplacement de la norme.

### 归一化对比 (comparison de normalisation)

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

### Utiliser des données augmentées pour effectuer des régularisations

Non modifier le modèle, mais modifier les données.

- 图像: avec le coup de coupe, le tournage, le tournage, la couleur, le mouvement, le couvercle, le coupe)
- 文本:同义词替换、回译(Retour-traduction)、随机删除
- 音频: temps à longueur d'onde, écoulement à grande échelle, augmentation du bruit

L'effet est le même que la normalisation: augmenter la taille efficace du groupe d'entraînement, rendant le modèle plus difficile à mémoriser un échantillon spécifique.

### Retour rapide

La méthode la plus simple est la suivante: la perte de validation commence à augmenter, le modèle n'est pas encore adapté. En pratique, chaque tour de suivi de la perte de validation, conserve le meilleur modèle, et continue à former une fenêtre de patience.

### 何时使用什么方法(Quand appliquer quoi)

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

## 动手实现(Cachez-le)

### 步骤 1:随机失活,训练与评估模式(Étapes 1: Démissionner (Mode train et Eval))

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

### 步骤 2: L2 权重衰减(Étapes 2: L2 Décomposition du poids)

```python
def l2_regularization(weights, lambda_reg):
    penalty = 0.0
    for w in weights:
        penalty += w * w
    return lambda_reg * 0.5 * penalty

def l2_gradient(weights, lambda_reg):
    return [lambda_reg * w for w in weights]
```

### 步骤 3: Régulation de lot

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

### 步骤 4: Layer归一化(Étapes 4: Normalization de la couche)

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

### 步骤 5:RMSNorm(Étapes 5: RMSNorm)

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

### étape 6: Exercices d'entraînement avec et sans régularisation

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

## 实际应用(Utilisez-le)

PyTorch fournira des méthodes de regroupement et de normalisation pour les modules:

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

`model.train()`- Je suis là .`model.eval()`Il s'ouvre ou se ferme au fur et à mesure que le système est en panne, et il se déplace vers le bas.`model.eval()`L'une des erreurs les plus courantes de l'apprentissage en profondeur est que le temps de l'apprentissage est encore en cours, le batchNorm est toujours utilisé pour la statistique de petite quantité, le taux de précision des tests est toujours en cours.

Modèle de transformateur différent:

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

Utilisez LayerNorm plutôt que BatchNorm, avec le temps de la configuration par défaut de Transformer.

## 交付成果(Envoyez-le)

Le programme de formation
- `outputs/prompt-regularization-advisor.md`: diagnostic sur préparation et recommandation adapté à la régularisation des stratégies

## 练习(Les exercices)

1. Pour réaliser l'espace à la fois, le décalage spatial: ne pas abandonner un seul neurone, mais abandonner l'ensemble des caractéristiques du canal.

2. Pour les étiquettes de la classe 5, les étiquettes sont étalées avec les étiquettes de la classe suivante.

3. Dans le réseau en forme de dataset, les niveaux cachés et les fonctions activées sont ajoutés à BatchNorm ∼ 0.01 ∼ 0.05 ∼ 0.1 par rapport à la formation sans BatchNorm.

4. 实现早停: Perte de test de suivi par tour, conservation du meilleur poids, continuation de 20 perte de test non améliorée sur stop;.

5. Dans le réseau de 4 niveaux et non seulement de 2 niveaux, comparer LayerNorm et RMSNorm, en utilisant le même poids initiale.

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- Srivastava 等,随机失活:防止神经网络过拟合的简单方法(Dropout: Une façon simple d'éviter que les réseaux neuraux ne se rattachent trop)(2014):Dropout 原始论文,包含集成解释和大量实验
- Ioffe et Szegedy, 批归一化:通过减少内部协变量偏移加速深层网络训练(Batch Normalization: Accélérer la formation en réseau profond en réduisant le changement de covariate interne) (2015): propose BatchNorm  et son processus de formation, est citée le plus de Deep Learning论文之一
- Zhang et Sennrich,均方根层归一化(Rot Mean Square Layer Normalization)(2019): indiquant RMSNorm 以更少计算匹配 LayerNorm 准确率, déjà adopté par LLaMA 和 Mistral 采用
- Zhang 等, comprendre la profondeur de l'apprentissage doit repenser la généralisation((((((((((((((((((((2017): montrer que le réseau neural peut se souvenir du parcours de l'étiquette, défiant l'idée de généralisation traditionnelle
