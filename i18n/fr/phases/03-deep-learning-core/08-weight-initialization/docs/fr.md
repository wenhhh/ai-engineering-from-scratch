# 权重初始化与训练稳定性 (Pétence initiale et stabilité de l'entraînement)

> 50 niveaux peuvent aussi être comme 3 niveaux comme un entraînement simple.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 03.04 课（激活函数，Activation Functions），第 03.07 课（正则化，Regularization）
**Time:** ~90 分钟

## Objectifs d'apprentissage)

- 实现零初始化、随机初始化、Xavier/Glorot 和 Kaiming/He stratégies de démarrage, mesurer leur impact sur la taille de la valeur activée du réseau à 50 niveaux
- 推导 Xavier 初始化为何使用 Var(w) = 2/(fan_in + fan_out),Kaiming 为何使用 Var(w) = 2/fan_in
- 演示零初始化对称性问题, expliquer pourquoi il n'y a que des dimensions aléatoires qui ne suffisent pas
- Pour le démarrage, la fonction activation est correctement:

## 问题(Le problème)

Pour que la propriété soit redémarrée à zéro, le réseau ne sera pas aussi instruit. Chaque neurone calculera la même fonction, recevra la même échelle, effectuera la même mise à jour.

La première est trop grande, la valeur active est en train d'exploser dans le réseau.

De la répartition standard à la démarrage, à la mise en œuvre de la 3e couche de réseau, à la mise en œuvre à 50 couches, les signaux se dérouleront à zéro ou exploser à l'infini, en fonction de la taille de la mesure.

L'initialisation du poids est la décision la plus sous-estimée de l'apprentissage profond. L'initialisation n'est que d'une seule note.

## 概念(Le concept)

### Pour la symétrie (Problème de symétrie)

Chaque structure de chaque neurone de la même couche est la même: input multiplication de poids, ajout de poids, appliquer la fonction activation. Si la valeur initiale de tout pouvoir est la même, chaque neurone sort la même, reverse propagation reçoit la même échelle, modifie la même valeur dans les étapes de mise à jour.

Vous êtes pris au piège. Le réseau a des centaines de paramètres, mais ils se déplacent tous simultanément. On appelle cela la symétrie de l'équation.

Mais le nombre de cas décide de la capacité de formation.

### 方差的跨层传播(Propagation de variance à travers les couches)

考虑一个有风扇_in 个输入的单层:

```math
z = w_1 x_1 + w_2 x_2 + \cdots + w_n x_n
```

Si chaque pouvoir est lourd$w_i$取自方差为 $\mathrm{Var}(w)$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $x_i$La différence entre les deux$\mathrm{Var}(x)$,则输出差为:

```math
\mathrm{Var}(z) = \text{fan}_{\text{in}} \cdot \mathrm{Var}(w) \cdot \mathrm{Var}(x)
```

Je suis$\mathrm{Var}(w) = 1$且 $\text{fan}_{\text{in}} = 512$, différence de sortie pour différence de sortie pour 512x.$512^{10} = 1.2 \times 10^{27}$Le signal est explosé.

Je suis$\mathrm{Var}(w) = 0.001$, la différence de sortie est réduite à l'origine .$0.001 \cdot 512 = 0.512$Il a passé 10 étages:$0.512^{10} = 0.00013$Le signal est parti.

 objectif est de choisir $\mathrm{Var}(w)$,使 $\mathrm{Var}(z) = \mathrm{Var}(x)$, la portée du signal à travers les couches reste constante.

### Xavier/Glorot initiale

Glorot 和 Bengio(2010) pour Sigmoid 和 tanh 激活推导了解法──

```math
\mathrm{Var}(w) = \frac{2}{\text{fan}_{\text{in}} + \text{fan}_{\text{out}}}
```

实践中,权重采样自:

```math
w \sim \text{Uniform}(-\text{limit}, \text{limit}) \quad \text{where } \text{limit} = \sqrt{\frac{6}{\text{fan}_{\text{in}} + \text{fan}_{\text{out}}}}
```

Ou bien:

```math
w \sim \text{Normal}\left(0, \sqrt{\frac{2}{\text{fan}_{\text{in}} + \text{fan}_{\text{out}}}}\right)
```

Ceci est donc efficace, car la valeur activée de l'initialisation exacte se situe près de zéro, tandis que le sigmoïde et le tanh sont ici de nature proche.

### Il commence à se faire démarrer.

La ReLU va abandonner la moitié de la sortie, toutes les valeurs négatives deviennent zéro. La moyenne de la moitié de la sortie est mise zéro, en effet, elle est réduite en moitié.

Il 等人(2015)调整了公式:

```math
\mathrm{Var}(w) = \frac{2}{\text{fan}_{\text{in}}}
```

权重采样自:

```math
w \sim \text{Normal}\left(0, \sqrt{\frac{2}{\text{fan}_{\text{in}}}}\right)
```

Le nombre 2  compense ReLU va être à moitié activé et à zéro impact ⋅ sans elle, le signal de chaque couche se réduit à environ 0,5 x ⋅ par 50 couches:$0.5^{50} = 8.8 \times 10^{-16}$❖ Le Kaiming initiale peut prévenir cette situation.

### Transformer initiale

GPT-2 introduit une autre sorte de mode:

```math
x = x + \text{sublayer}(x)
```

Chaque fois que la différence augmente,$N$个残差层使方差按 $N$Le taux de croissance du PIB en Europe est de 2,0%.$1/\sqrt{2N}$, parmi lesquels $N$Pour maintenir la stabilité de la amplitude du signal accumulé, le nombre de niveaux est de 1.

Llama 3(405B 参数,126 层) utilise un schéma similaire.

```mermaid
flowchart TD
    subgraph "零初始化（Zero Init）"
        Z1["第 1 层<br/>所有权重 = 0"] --> Z2["第 2 层<br/>所有神经元相同"]
        Z2 --> Z3["第 3 层<br/>仍然相同"]
        Z3 --> ZR["结果：无论宽度如何<br/>只有 1 个有效神经元"]
    end

    subgraph "Xavier 初始化（Xavier Init）"
        X1["第 1 层<br/>Var = 2/(fan_in+fan_out)"] --> X2["第 2 层<br/>信号稳定"]
        X2 --> X3["第 50 层<br/>信号稳定"]
        X3 --> XR["结果：Sigmoid/tanh<br/>可以训练"]
    end

    subgraph "Kaiming 初始化（Kaiming Init）"
        K1["第 1 层<br/>Var = 2/fan_in"] --> K2["第 2 层<br/>信号稳定"]
        K2 --> K3["第 50 层<br/>信号稳定"]
        K3 --> KR["结果：ReLU/GELU<br/>可以训练"]
    end
```

### 50 层网络中的激活值幅度(Magnitude d'activation à travers 50 couches)

```mermaid
graph LR
    subgraph "平均激活值幅度"
        direction LR
        L1["第 1 层"] --> L10["第 10 层"] --> L25["第 25 层"] --> L50["第 50 层"]
    end

    subgraph "结果"
        R1["随机 N(0,1)：到第 5 层爆炸"]
        R2["随机 N(0,0.01)：到第 10 层消失"]
        R3["Xavier + Sigmoid：第 50 层约为 1.0"]
        R4["Kaiming + ReLU：第 50 层约为 1.0"]
    end
```

### 选择正确的初始化(Choisir le bon initiateur)

```mermaid
flowchart TD
    Start["使用什么激活函数？"] --> Act{"激活类型？"}

    Act -->|"S 形函数（Sigmoid）/ 双曲正切（Tanh）"| Xavier["Xavier/Glorot<br/>Var = 2/(fan_in + fan_out)"]
    Act -->|"修正线性单元（ReLU）/ 泄漏 ReLU"| Kaiming["Kaiming/He<br/>Var = 2/fan_in"]
    Act -->|"高斯误差线性单元（GELU）/ Swish"| Kaiming2["Kaiming/He<br/>（与 ReLU 相同）"]
    Act -->|"Transformer 残差"| GPT["乘以 1/sqrt(2N)<br/>N = 层数"]

    Xavier --> Check["验证：所有层的激活值幅度<br/>始终保持在<br/>0.5 到 2.0 之间"]
    Kaiming --> Check
    Kaiming2 --> Check
    GPT --> Check
```

```figure
weight-init-variance
```

## 动手实现(Cachez-le)

### 步骤 1: initialisation stratégies

4 méthodes de démarrage de la matrice de poids.

```python
import math
import random


def zero_init(fan_in, fan_out):
    return [[0.0 for _ in range(fan_in)] for _ in range(fan_out)]


def random_init(fan_in, fan_out, scale=1.0):
    return [[random.gauss(0, scale) for _ in range(fan_in)] for _ in range(fan_out)]


def xavier_init(fan_in, fan_out):
    std = math.sqrt(2.0 / (fan_in + fan_out))
    return [[random.gauss(0, std) for _ in range(fan_in)] for _ in range(fan_out)]


def kaiming_init(fan_in, fan_out):
    std = math.sqrt(2.0 / fan_in)
    return [[random.gauss(0, std) for _ in range(fan_in)] for _ in range(fan_out)]
```

### 步骤 2: activation de la fonction

Il faut Sigmoid、tanh 和 ReLU, pour tester chaque composition de la fonction initiale et de la fonction de réaction.

```python
def sigmoid(x):
    x = max(-500, min(500, x))
    return 1.0 / (1.0 + math.exp(-x))


def tanh_act(x):
    return math.tanh(x)


def relu(x):
    return max(0.0, x)
```

### 步骤 3:前向通过50层(Étapes 3: Passer à l'avant à travers 50 couches)

Transférer des données au niveau du réseau profond, mesurer la largeur moyenne de la valeur active de chaque niveau.

```python
def forward_deep(init_fn, activation_fn, n_layers=50, width=64, n_samples=100):
    random.seed(42)
    layer_magnitudes = []

    inputs = [[random.gauss(0, 1) for _ in range(width)] for _ in range(n_samples)]

    for layer_idx in range(n_layers):
        weights = init_fn(width, width)
        biases = [0.0] * width

        new_inputs = []
        for sample in inputs:
            output = []
            for neuron_idx in range(width):
                z = sum(weights[neuron_idx][j] * sample[j] for j in range(width)) + biases[neuron_idx]
                output.append(activation_fn(z))
            new_inputs.append(output)
        inputs = new_inputs

        magnitudes = []
        for sample in inputs:
            magnitudes.append(sum(abs(v) for v in sample) / width)
        mean_mag = sum(magnitudes) / len(magnitudes)
        layer_magnitudes.append(mean_mag)

    return layer_magnitudes
```

### 步骤 4: expérience: l'expérience

运行全部组合:零初始化、随机 N(0,1)、随机 N(0,0.01)、Xavier 配Sigmoid、Xavier 配 tanh、Kaiming 配 ReLU──打印关键层的幅度──

```python
def run_experiment():
    configs = [
        ("Zero init + Sigmoid", lambda fi, fo: zero_init(fi, fo), sigmoid),
        ("Random N(0,1) + ReLU", lambda fi, fo: random_init(fi, fo, 1.0), relu),
        ("Random N(0,0.01) + ReLU", lambda fi, fo: random_init(fi, fo, 0.01), relu),
        ("Xavier + Sigmoid", xavier_init, sigmoid),
        ("Xavier + Tanh", xavier_init, tanh_act),
        ("Kaiming + ReLU", kaiming_init, relu),
    ]

    print(f"{'Strategy':<30} {'L1':>10} {'L5':>10} {'L10':>10} {'L25':>10} {'L50':>10}")
    print("-" * 80)

    for name, init_fn, act_fn in configs:
        mags = forward_deep(init_fn, act_fn)
        row = f"{name:<30}"
        for idx in [0, 4, 9, 24, 49]:
            val = mags[idx]
            if val > 1e6:
                row += f" {'EXPLODED':>10}"
            elif val < 1e-6:
                row += f" {'VANISHED':>10}"
            else:
                row += f" {val:>10.4f}"
        print(row)
```

### 步骤 5:对称性演示(Étapes 5: démonstration de la symétrie)

展示零初始化 comment se produire exactement le même neurone.

```python
def symmetry_demo():
    random.seed(42)
    weights = zero_init(2, 4)
    biases = [0.0] * 4

    inputs = [0.5, -0.3]
    outputs = []
    for neuron_idx in range(4):
        z = sum(weights[neuron_idx][j] * inputs[j] for j in range(2)) + biases[neuron_idx]
        outputs.append(sigmoid(z))

    print("\nSymmetry Demo (4 neurons, zero init):")
    for i, out in enumerate(outputs):
        print(f"  Neuron {i}: output = {out:.6f}")
    all_same = all(abs(outputs[i] - outputs[0]) < 1e-10 for i in range(len(outputs)))
    print(f"  All identical: {all_same}")
    print(f"  Effective parameters: 1 (not {len(weights) * len(weights[0])})")
```

### 步骤 6: Rapport de grandeur de niveau par niveau

印可视化条形图, afficher la valeur activée à travers 50 niveaux de temps

```python
def magnitude_report(name, magnitudes):
    print(f"\n{name}:")
    for i, mag in enumerate(magnitudes):
        if i % 5 == 0 or i == len(magnitudes) - 1:
            if mag > 1e6:
                bar = "X" * 50 + " EXPLODED"
            elif mag < 1e-6:
                bar = "." + " VANISHED"
            else:
                bar_len = min(50, max(1, int(mag * 10)))
                bar = "#" * bar_len
            print(f"  Layer {i+1:3d}: {bar} ({mag:.6f})")
```

## 实际应用(Utilisez-le)

PyTorch 提供以下内置函数:

```python
import torch
import torch.nn as nn

layer = nn.Linear(512, 256)

nn.init.xavier_uniform_(layer.weight)
nn.init.xavier_normal_(layer.weight)

nn.init.kaiming_uniform_(layer.weight, nonlinearity='relu')
nn.init.kaiming_normal_(layer.weight, nonlinearity='relu')

nn.init.zeros_(layer.bias)
```

调用 `nn.Linear(512, 256)`时,PyTorch 默认使用Kaiming 均初始化──因此大多数简单网络能直接工作,PyTorch 已替你做出正确选择──但构建自定义架构或深度超过20层时,你需要理解具体过程,并可能覆盖默认值──

Pour le Transformer, le visage en accouche est généralement`_init_weights`方法中处理初始化── GPT-2 réalisation des déficits de projection multipliée $1/\sqrt{N}$Si vous construisez un transformateur à partir de zéro, vous devez vous-même ajouter cette étape.

## 交付成果(Envoyez-le)

Le programme de formation
- `outputs/prompt-init-strategy.md`: le diagnostic du pouvoir de réinitialisation problème et de recommander correctement les stratégies de conseils

## 练习(Les exercices)

1. 添加 LeCun 初始化$\mathrm{Var} = 1/\text{fan}_{\text{in}}$, pour SELU 激活设计) ―― Utiliser LeCun 初始化 + tanh 运行 50 层实验, avec Xavier + tanh 比较──

2. ¢ réalisation du GPT-2 ¢ resté de réduction: pour chaque niveau de production$1/\sqrt{2N}$, rejoindre le flux de déficit.

3. Créer une fonction de contrôle de santé initiale, des types de dimension et d'activation de réseau de réception, recommander une initiale correcte et émettre des avertissements lorsque des problèmes surviennent à l'initialisation actuelle.

4. Je suis en train de me séparer .$\text{fan} _{\text{in}} = 16$et $\text{fan} _{\text{in}} = 1024$运行实验──Xavier 和 Kaiming 会适应 fan_in,随机初始化不会──展示层变大后,有效与失效之间的差距如何扩大──

5. 实现正交初始化(Orthogonal Initialization): générer avec une matrice, calculer une valeur différente de la résolution de la valeur de la matrice de calcul (SVD), utiliser une matrice de calcul (U)).

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 权重初始化（Weight Initialization） | “随机设置起始权重” | 选择初始权重值的策略，决定网络能否训练 |
| 对称性破缺（Symmetry Breaking） | “让神经元不同” | 通过随机初始化确保神经元学习不同特征，而非计算相同函数 |
| 扇入（Fan-in） | “神经元的输入数量” | 传入连接数，决定输入方差如何在加权和中累积 |
| 扇出（Fan-out） | “神经元的输出数量” | 传出连接数，与反向传播中保持梯度方差有关 |
| Xavier/Glorot 初始化（Xavier/Glorot Init） | “Sigmoid 的初始化” | $\mathrm{Var}(w) = 2/(\text{fan} _{\text{in}} + \text{fan} _{\text{out}})$，旨在使方差经过 Sigmoid 和 tanh 后保持不变 |
| Kaiming/He 初始化（Kaiming/He Init） | “ReLU 的初始化” | $\mathrm{Var}(w) = 2/\text{fan}_{\text{in}}$，考虑 ReLU 将一半激活置零的影响 |
| 方差传播（Variance Propagation） | “信号逐层如何增大或缩小” | 根据权重尺度分析激活方差如何逐层变化的数学方法 |
| 残差缩放（Residual Scaling） | “GPT-2 的初始化技巧” | 将残差连接权重乘以 $1/\sqrt{2N}$，防止方差经过 $N$ 个 Transformer 层时增长 |
| 死亡网络（Dead Network） | “完全训练不动” | 初始化不当导致全部梯度为零或全部激活饱和的网络 |
| 激活爆炸（Exploding Activations） | “数值趋向无穷大” | 权重方差过高，使激活值幅度逐层指数级增长 |

## 延伸阅读(Profondir la lecture)

- Glorot et Bengio, comprendre profondément  Neural Network 訓練困难
- Il é, profondément dans la recherche de l'ensemble des appareils de réparation (Réctifiers) (2015):
- Radford 等,语言模型是无监督多任务学习者(Les modèles de langue sont des apprenants multitâches non supervisés)(2019):包含残差缩放初始化的 GPT-2 论文
- Mishkin et Matas,你只需要一个好的初始化(All You Need is a Good Init)(2016): étape par étape
