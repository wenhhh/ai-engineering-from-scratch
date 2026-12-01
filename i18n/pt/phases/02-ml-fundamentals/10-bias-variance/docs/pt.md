# 偏差与方差的权衡 (Parecida de diferença de diferença)

> O modelo de erro vem de três fontes: diferença, diferença ou ruído.

**Type:** Learn
**Language:**Python
**Prerequisites:** 阶段 2 第 01–09 课（机器学习基础、回归、分类、评估）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- 推导期望预测 erro de desvio de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um erro de um outro
- De acordo com o modelo de erro de treinamento e teste, o modelo de diagnóstico é de alto prejuízo ou de alto grau de diferença.
- 解释正则化技术(L1、L2、随机失活、早停) Como usar o diferencial de troca de diferencial de redução
-  realçar experiências, visualização de complexidade gradualmente aumentando o modelo de diferença de diferença de peso

## 问题(O problema)

Você treinou um modelo, ele tem um erro no teste de dados. Onde é que o erro veio?

Quando o modelo é muito simples, por exemplo, para a curva de dados de uso de regresso linear, vai continuar errando sobre o modelo real, é o diferencial. Quando o modelo é muito complexo, por exemplo, para 15 pontos de adaptação 20 vezes mais conjuntos, vai ser perfeitamente adaptado para o treinamento de dados, mas para os novos dados dará previsão de mudanças dramáticas, é o diferencial.

 Quando a capacidade do modelo está fixa, não pode minimizar simultaneamente os dois.  Reduzir a diferença, a diferença aumenta; reduzir a diferença, a diferença aumenta.  Entender que o peso é a habilidade de diagnóstico mais útil no aprendizado de máquina: diz-lhe que deve aumentar ou reduzir a complexidade do modelo, aumentar os dados ou melhorar as características, aumentar ou diminuir a normalização.

## 概念(O conceito)

### 偏差:系统性误差 (Bias: Erro sistemático)

偏差(Bias) Messa o modelo média de previsão com relação ao valor real.

Alto diferença significa que o modelo é muito duro, não consegue capturar o modelo real.

```
高偏差（欠拟合）：
  模型总是给出大致相同的错误预测。
  训练误差：高
  测试误差：高
  两者差距：小
```

### 方差: sensitividade aos dados de treinamento (Variância: Sensitividade aos dados de treinamento)

方差(Variância) Medir quando se exercita em diferentes dados, previsão variação quantidad¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

O alto diferencial significa que o modelo se adapta ao ruído dos dados do treinamento, e não ao sinal de nível inferior.

```
高方差（过拟合）：
  模型完美拟合训练数据，却无法适用于新数据。
  训练误差：低
  测试误差：高
  两者差距：大
```

### - A decomposição.

Para qualquer ponto$x$, o erro de previsão de expectativa por perda quadrada pode ser precisamente dividido em:

```math
\begin{aligned}
& \text{Expected Error} = \text{Bias}^2 + \text{Variance} + \text{Irreducible Noise} \\[6pt]
& \text{where:} \\
& \quad \text{Bias}^2 = (\mathbb{E}[\hat{f}(x)] - f(x))^2 \\
& \quad \text{Variance} = \mathbb{E}[(\hat{f}(x) - \mathbb{E}[\hat{f}(x)])^2] \\
& \quad \text{Noise} = \mathbb{E}[(y - f(x))^2] \quad (\sigma^2)
\end{aligned}
```

- $f(x)$É verdade
- $\hat{f}(x)$É modelo prévio
- $\mathbb{E}[\ldots]$É um esforço de formação
- $y$É um sinal de observação, é um sinal de observação.

No conteúdo de dados, qualquer modelo não pode ser melhor.$\sigma^2$A tua missão é...$\text{bias}^2$Com a variação entre encontrar um equilíbrio adequado.

### 模型复杂度与误差 (Modelo de complexidade vs erro)

```mermaid
graph LR
    A[简单模型] -->|增加复杂度| B[最佳平衡点]
    B -->|增加复杂度| C[复杂模型]

    style A fill:#f9f,stroke:#333
    style B fill:#9f9,stroke:#333
    style C fill:#f99,stroke:#333
```

经典的U 形曲线:

| 复杂度 | 偏差 | 方差 | 总误差 |
|-----------|------|----------|-------------|
| 过低 | 高 | 低 | 高，欠拟合 |
| 合适 | 中等 | 中等 | 最低 |
| 过高 | 低 | 高 | 高，过拟合 |

### Utilizando o controle de variação e de variação (Regulamentação como controle de variação de parcialidade)

Normal (regular) - A regularização (regular) - A regularização (regular) - A regularização (regular) - A regularização (regular) - A regularização (regular) - A regularização (regular) - A regularização (regular) - A regularização (regular) - A regularização (regular) - A regularização (regular) - A regularização (regular) - A regularização (regular) - A regularização (regular) - A regularização (regular) - A regularização (regular) - A regularização (regular) - A regularização (regular) - A regularização (regular) - A regularização (regular) - A regularização (regular) - A regularização (regular) - A regularização (regular) - A regularização (regular) - A regularização (regular) - A regularização (regular) - A regularização (regular) - A) - A) - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A - A -

- **L2（岭回归，Ridge）：**A redução da propriedade para zero, conservando todas as características, mas diminuindo o impacto.
- **L1（Lasso）：**A partir de agora, o número de unidades de carga será reduzido a 0,00 e a taxa de carga será reduzida a 0,00 e a taxa de carga será reduzida a 0,00 e a taxa de carga será reduzida a 0,00 e a taxa de carga será reduzida a 0,00 e a taxa de carga será reduzida a 0,00 e a taxa de carga será reduzida a 0,00 e a taxa de carga será reduzida a 0,00 e a taxa de carga será reduzida a 0,00 e a taxa de carga será reduzida a 0,00 e a taxa de carga será reduzida a 0,00 e a média de carga será reduzida a 0,00 e a média de carga será reduzida a 0,00 e a média de carga será reduzida a 0,00 e a média de carga será reduzida.
- **随机失活（Dropout）：**                                                                                                                                                                                                                                                              
- **早停（Early Stopping）：**Em modelo totalmente adequado treinamento dados antes de parar treinamento.

Normalmente, a intensidade de movimento é de aproximadamente 0,00 mm de altura.

### 双下降:现代视角 (Doblo descendência: a perspectiva moderna)

经典理论认为:越越越最佳平衡点后,增加复杂度总会有害──但自2019年以来的研究发现意外现象:如果继续增加模型容量,远超插值值(Interpolação Threshold,即参数已经足够完美适合训练数据的位置),测试差可能再次下降──

```mermaid
graph LR
    A[欠拟合区域] --> B[经典最佳平衡点]
    B --> C[插值阈值]
    C --> D[双下降：误差再次下降]

    style A fill:#fdd,stroke:#333
    style B fill:#dfd,stroke:#333
    style C fill:#fdd,stroke:#333
    style D fill:#dfd,stroke:#333
```

Esse tipo de "doble descida" explica por que a rede neuronal, ou seja, a parâmetro muito maior do que o modelo de treinamento, ainda pode ser bem generalizada.

Sobre o que é o "double down"
- Em modelos online, árvores de decisão e redes neuronais ocorrem
- 插值区域中,更多数据反而可能有害,即样本维度双下降(Sample-wise Double Descent)
- 更多训练轮次也可能引发,即轮次维度双下降(Epoca-sabio Duplo Descenso)
- Normalmente, o valor máximo pode ser planeado, mas não pode ser eliminado.

Por que isso acontece? Em situações de inserção de valores, o modelo de capacidade está apenas suficientemente adequado para se adequar a todos os pontos de treinamento, sendo forçado a escolher uma solução específica através de cada ponto.

| 区域 | 参数数与样本数 | 行为 |
|--------|----------------------|----------|
| 欠参数化（Underparameterized） | $p \ll n$ | 经典权衡适用 |
| 插值阈值 | $p \sim n$ | 方差达峰，测试误差突增 |
| 过参数化（Overparameterized） | $p \gg n$ | 隐式正则化起作用，测试误差下降 |

Na prática, quando se usa uma rede neuronal ou uma grande aglomeração de árvores, não se detém em colocar valor ¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

### 诊断模型 (diagnóstico do seu modelo)

```mermaid
flowchart TD
    A[比较训练误差与测试误差] --> B{差距大？}
    B -->|是| C[高方差：过拟合]
    B -->|否| D{两个误差都高？}
    D -->|是| E[高偏差：欠拟合]
    D -->|否| F[拟合良好]

    C --> G[更多数据 / 正则化 / 更简单模型]
    E --> H[更多特征 / 复杂模型 / 减弱正则化]
    F --> I[部署]
```

| 症状 | 诊断 | 修复 |
|---------|-----------|-----|
| 训练误差高，测试误差高 | 偏差 | 更多特征、复杂模型、减弱正则化 |
| 训练误差低，测试误差高 | 方差 | 更多数据、正则化、更简单模型、随机失活 |
| 训练误差低，测试误差低 | 拟合良好 | 交付 |
| 训练误差下降，测试误差上升 | 正在过拟合 | 早停 |

### 实用策略(Estratégias práticas)

**问题是偏差时：**
- Adicionar vários elementos ou características de intercâmbio
- Utilize modelos mais flexíveis, como o modelo linear alternativo com árvores integradas
- Reduzir a intensidade de regularização
- 尚未收时延长训练 ainda não recebeu

**问题是方差时：**
- Get more training dados
- Utilize auto-ajuda em bolsas, como随机森林
- 增强正则化,提高 lambda 增加随时失活
- Características de seleção, eliminação de ruído
- Us交叉验证及早发现问题 Us交叉验证及早发现问题 用交叉验证及早发现问题 用交叉验证及早发现问题 用交叉验证及早发现问题及早发现问题 用交叉验证及早发现问题及早发现问题 用交叉验证及早发现问题及早发现问题 用交叉验证及早发现问题 用交叉验证及早发现问题 用交叉验证及早发现问题 用交叉验证及早发现问题 用交叉验证及早发现问题 用交叉验证及早发现问题 用交叉验证及早发现问题 用交叉验证及早发现问题 用交叉验证及早发现问题 用交叉验证及早发现问题及早发现问题 用交叉验证及早发现问题

### 集成方法与方差降低 (Métodos de montagem e redução de variação)

集成方法 (Métodos de Ensemble) é o instrumento mais prático para combater a diferença.

**自助聚合（Bootstrap Aggregating，Bagging）**Em diferentes amostras de autoajuda de treinamento, os modelos são treinados em diferentes modelos, e a previsão é de uma média.

Matemática é a razão:$N$个方差均为 $\sigma^2$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\sigma^2 / N$ Os modelos não são verdadeiramente independentes, pois eles são observados em dados semelhantes, de modo que a redução não chega a uma situação independente $1/N$É muito bom, mas ainda é importante.

**提升（Boosting）**通过顺序构建模型降低偏差, cada novo modelo se concentra no erro de integração atual. 梯度提升 (gradiente aumento) e AdaBoost são exemplos principais.

| 方法 | 主要效果 | 偏差变化 | 方差变化 |
|--------|---------------|-------------|-----------------|
| 自助聚合（Bagging） | 降低方差 | 不变 | 降低 |
| 提升（Boosting） | 降低偏差 | 降低 | 可能增加 |
| 堆叠（Stacking） | 二者都降低 | 取决于元学习器 | 取决于基模型 |
| 随机失活（Dropout） | 隐式自助聚合 | 略增 | 降低 |

**实用规则：**基模型差高时,如深树、高次多项式,用自助聚合;基模型差高时,如浅树、简单线性模型,用提升──

### 学习曲线(Curvas de aprendizagem)

O aprendizado de curvatura desenho de treinamento ≠ verificação de erros com a variação do training set, é a ferramenta de diagnóstico mais prática. Diferente de um treinamento/teste de comparação, a tendência de mudança do modelo de curvatura de aprendizado mostra, diz-lhe mais dados se são úteis.

```mermaid
flowchart TD
    subgraph HB["高偏差学习曲线"]
        direction LR
        HB1["N 小：两个误差都高"]
        HB2["N 大：两个误差都收敛到高值"]
        HB1 --> HB2
    end

    subgraph HV["高方差学习曲线"]
        direction LR
        HV1["N 小：训练低、测试高，差距大"]
        HV2["N 大：差距缩小，但缓慢"]
        HV1 --> HV2
    end

    subgraph GF["良好拟合学习曲线"]
        direction LR
        GF1["N 小：有一定差距"]
        GF2["N 大：两个误差都收敛到低值"]
        GF1 --> GF2
    end
```

Como é que eu sei?

| 场景 | 训练误差 | 验证误差 | 差距 | 含义 | 行动 |
|----------|---------------|-----------------|-----|---------------|------------|
| 高偏差 | 高 | 高 | 小 | 模型无法捕捉模式 | 更多特征、复杂模型、减弱正则化 |
| 高方差 | 低 | 高 | 大 | 模型记住训练数据 | 更多数据、正则化、更简单模型 |
| 拟合良好 | 中等 | 中等 | 小 | 泛化良好 | 交付 |
| 高方差，正在改善 | 低 | 随数据增加而降低 | 缩小 | 数据能解决的方差问题 | 收集更多数据 |
| 高偏差，曲线平坦 | 高 | 高且平坦 | 小且不变 | 更多数据无助 | 改变模型架构 |

O que é importante é que as duas curvas já tenham sido planejadas, a diferença é pequena, mas os erros são altos, mais dados não são necessários, é necessário um melhor modelo.

### 如何生成学习曲线(Como gerar curvas de aprendizagem)

Há duas formas:

**方法 1：固定模型，改变训练集大小。**保持模型和超参数不变, 保持模型和超参数不变, 保持模型和超参数不变, 保持模型和超参数不变, 保持模型和超参数不变, 保持模型和超参数不变, 保持模型和超参数不变, 保持模型和超参数不变, 保持模型和超参数不变, 保持模型和超参数不变, 保持模型和超参数不变, 保持模型和超参数不变, 保持模型和超参数不变, 保持模型和超参数不变, 保持模型和超参数不变, 保持模型和验证不变, 测量各大小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小小

**方法 2：固定数据，改变模型复杂度。**保持数据不变,遍历复杂度参数,如多项式次数、树深、层数,测量各复杂度下训练和验证差异──这是验证曲线(Validation Curve), diretamente mostrar o preconceito 方差权衡──

两种方法互补―― primeira diz-te mais dados se são úteis, segunda diz-te se um modelo de mudança é útil― decidir o próximo passo antes de, deveria ser executado novamente―

```mermaid
flowchart TD
    A[模型表现不佳] --> B[生成学习曲线]
    B --> C{训练与验证的差距？}
    C -->|差距大，验证误差仍下降| D[更多数据有帮助]
    C -->|差距小，两者都高| E[更多数据无助]
    C -->|差距大，验证曲线平坦| F[正则化或简化]
    E --> G[生成验证曲线]
    G --> H[尝试更复杂模型]
```

```figure
bias-variance
```

## 动手实现(Construir)

`code/bias_variance.py`运行完整的偏差方差分解实验──下面逐步说明方法──

### 第 1 步: de uma função já conhecida (已知函数生成合成数据)

Utilização `f(x) = sin(1.5x) + 0.5x`Há uma função real conhecida, que pode calcular com precisão o diferencial e o diferencial.

```python
def true_function(x):
    return np.sin(1.5 * x) + 0.5 * x

def generate_data(n_samples=30, noise_std=0.5, x_range=(-3, 3), seed=None):
    rng = np.random.RandomState(seed)
    x = rng.uniform(x_range[0], x_range[1], n_samples)
    y = true_function(x) + rng.normal(0, noise_std, n_samples)
    return x, y
```

### 第 2 步:自助采样与多项式拟合 (Propagação de amostras de bandeja de lançamento e montagem de polinômios)

Para cada número de testes, extrair muitos conjuntos de treinamento autônomo, adaptar vários testes, e registrar as previsões na rede de testes fixa, para obter a distribuição de previsões de cada testes.

```python
def fit_polynomial(x_train, y_train, degree, lam=0.0):
    X = np.column_stack([x_train ** d for d in range(degree + 1)])
    if lam > 0:
        penalty = lam * np.eye(X.shape[1])
        penalty[0, 0] = 0
        w = np.linalg.solve(X.T @ X + penalty, X.T @ y_train)
    else:
        w = np.linalg.lstsq(X, y_train, rcond=None)[0]
    return w
```

Em 200 diferentes amostras de autoajuda, cada uma delas é de uma mesma distribuição de nível inferior, mas contém pontos diferentes.

### 第 3 步: calcular偏差平方与方差分解 (Computing Bias^2, Variance Decomposition)

Cada teste tem 200 grupos de previsão, que podem ser calculados diretamente:

```python
mean_pred = predictions.mean(axis=0)
bias_sq = np.mean((mean_pred - y_true) ** 2)
variance = np.mean(predictions.var(axis=0))
total_error = np.mean(np.mean((predictions - y_true) ** 2, axis=1))
```

- `mean_pred`É de auto-ajuda de avaliação de$\mathbb{E}[\hat{f}(x)]$
- `bias_sq`é a média de previsão e o quadrado da diferença de valor real
- `variance`É através de auto-ajuda sample pré-estimado grau de separação de valor médio
- `total_error`应近似等于 $\text{bias}^2 + \text{variance} + \text{noise}$

### 第 4 步:学习曲线 (Curvas de aprendizagem)

O estudo de curvatura fixa de complexidade do modelo, através de um conjunto de treinamentos, mostra o modelo limitado em quantidade de dados ou em capacidade limitada.

```python
def demo_learning_curves():
    sizes = [10, 15, 20, 30, 50, 75, 100, 150, 200, 300]
    degree = 5

    for n in sizes:
        train_errors = []
        test_errors = []
        for seed in range(50):
            x_train, y_train = generate_data(n_samples=n, seed=seed * 100)
            w = fit_polynomial(x_train, y_train, degree)
            train_pred = predict_polynomial(x_train, w)
            train_mse = np.mean((train_pred - y_train) ** 2)
            test_pred = predict_polynomial(x_test, w)
            test_mse = np.mean((test_pred - y_test) ** 2)
            train_errors.append(train_mse)
            test_errors.append(test_mse)
        # Average over runs gives the learning curve point
```

Para um modelo de alta diferença, por exemplo, 5 vezes mais em dados pequenos, pode-se ver:
- O erro de treinamento inicialmente baixo, com o aumento dos dados, a memória aumenta e aumenta.
- 测试差起初高, com o modelo obter mais sinais e descer
- Data increment time diferença diminuída

Para o modelo de alta diferença (1,2,2,2,2,3,3,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,4,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,6,

### 第 5 步: através de um regime de força

代码 também contém `demo_regularization_sweep()`, fixa usando alta frequência de vários números (± 15 vezes), vai Ridge regularizar a intensidade de 0,001 遍历到100── isto mostra de outro ângulo a diferença de peso: alterar a intensidade do grupo, em vez da complexidade do modelo──

```python
def demo_regularization_sweep():
    alphas = [0.001, 0.005, 0.01, 0.05, 0.1, 0.5, 1.0, 5.0, 10.0, 50.0, 100.0]
    for alpha in alphas:
        results = bias_variance_decomposition([15], lam=alpha)
        r = results[15]
        print(f"alpha={alpha:.3f}  bias={r['bias_sq']:.4f}  var={r['variance']:.4f}")
```

Alfa 小時,15 次多項式 quase não é restrito. O modelo persegue o ruído em cada um dos seus auxiliares, o diferencial de dominar.

O número de vezes de variação multi-jogo é obtido pela mesma curva U, mas o controle varia de separação para continuidade. Na prática, a prioridade é o controle de normalização, pois não é necessário mudar o conjunto de características, para que possa realizar uma regulação de porção.

## 实际应用(Use It)

SHOP  fornecer `learning_curve`和 `validation_curve`Não é necessário elaborar um ciclo de amostragem autônoma para realizar estes diagnósticos.

### 验证曲线:遍历模型复杂度(Curva de validação: Complicidade do modelo de varredura)

```python
from sklearn.model_selection import validation_curve
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures
from sklearn.linear_model import Ridge

degrees = list(range(1, 16))
train_scores_all = []
val_scores_all = []

for d in degrees:
    pipe = make_pipeline(PolynomialFeatures(d), Ridge(alpha=0.01))
    train_scores, val_scores = validation_curve(
        pipe, X, y, param_name="polynomialfeatures__degree",
        param_range=[d], cv=5, scoring="neg_mean_squared_error"
    )
    train_scores_all.append(-train_scores.mean())
    val_scores_all.append(-val_scores.mean())
```

Isto dá diretamente uma curva de diferença de peso em relação ao número de pontos de treinamento, onde a diferença é dominante; ambos são diferentes, onde a diferença é dominante.

### 學习曲线:遍历训练集大小(Curva de aprendizagem: Tamanho do conjunto de treinamento)

```python
from sklearn.model_selection import learning_curve

pipe = make_pipeline(PolynomialFeatures(5), Ridge(alpha=0.01))
train_sizes, train_scores, val_scores = learning_curve(
    pipe, X, y, train_sizes=np.linspace(0.1, 1.0, 10),
    cv=5, scoring="neg_mean_squared_error"
)
train_mse = -train_scores.mean(axis=1)
val_mse = -val_scores.mean(axis=1)
```

 desenho `train_mse`- Não.`val_mse`- Não .`train_sizes`                                                                                                                                                                                                                                                              

### 结合正则化遍历的交叉验证(Cross-Validation com Regularization Sweep)

```python
from sklearn.model_selection import cross_val_score

alphas = [0.001, 0.01, 0.1, 1.0, 10.0, 100.0]
for alpha in alphas:
    pipe = make_pipeline(PolynomialFeatures(10), Ridge(alpha=alpha))
    scores = cross_val_score(pipe, X, y, cv=5, scoring="neg_mean_squared_error")
    print(f"alpha={alpha:>7.3f}  MSE={-scores.mean():.4f} +/- {scores.std():.4f}")
```

Este modelo fixo é de complexidade, através da intensidade regular. Você verá a mesma diferença de diferença de peso: alfa 低 significa diferença de altura, alfa 高 significa diferença de altura.

### 综合应用:完整诊断工作流(Putting It All Together: A Complete Diagnostic Workflow)

实践中,按顺序运行这些诊断:

1. 訓練模型,計算訓練誤差和測試誤差──
2. 两者都高: existem problemas de diferença, salta até o 4o passo.
3. 训练低、测试高: existem problemas de diferença.
4.  atravessar a principal complexidade de parâmetros gerando a melhor curva de equilíbrio
5. Em este ponto de geração de curvatura de aprendizagem. Se a diferença ainda for grande, será necessário mais dados ou regularização.
6. Utilização `cross_val_score`尝试不同 alpha 的 Ridge/Lasso,选择交叉验证误差最低的 alpha──

Para a maioria dos conjuntos de dados, isso requer 1015 minutos de cálculo, mas pode ser economizado para algumas horas de adivinhação.

## 交付成果(Enviá-lo)

本课产出:`outputs/prompt-model-diagnostics.md`

## 练习(Exercícios)

1. - Não .`noise_std=0`(sem ruído) Operar a descomposição.

2. O que é o melhor número de vezes de formação?

3. Em experiência, adquira L2 正则化 (→ regressão) ・・・ fixa alta次多项式 (→ 15 vezes), vai lambda de 0 遍历到100, desenho $\text{bias}^2$和 variância 随 lambda 变化的曲线──

4. A função real será transformada em`sin(x)`◊ Diferença  Diferença de divisão como mudar?

5. Realizar um simples envasador de aglutinação autônoma: treinar 10 modelos e fazer uma previsão média em um modelo autônomo, demonstrando como reduzir a diferença de parâmetros e não aumentar significativamente a diferença.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 偏差（Bias） | “模型太简单” | 错误假设产生的系统性误差，即模型平均预测与真值之差。 |
| 方差（Variance） | “模型过拟合” | 对训练数据敏感而产生的误差，即不同训练集之间预测的变化程度。 |
| 不可约误差（Irreducible Error） | “数据中的噪声” | 真实数据生成过程的随机性所带来的误差，任何模型都无法消除。 |
| 欠拟合（Underfitting） | “学得不够” | 模型偏差高，甚至在训练数据上也错过真实模式。 |
| 过拟合（Overfitting） | “记住数据” | 模型方差高，拟合训练数据中不能泛化的噪声。 |
| 正则化（Regularization） | “约束模型” | 加入惩罚降低模型复杂度，用增加偏差换取降低方差。 |
| 双下降（Double Descent） | “更多参数可能有用” | 模型容量远超插值阈值后，测试误差再次下降。 |
| 模型复杂度（Model Complexity） | “模型有多灵活” | 模型拟合任意模式的容量，由架构、特征或正则化控制。 |

## 延伸阅读(Ler mais)

- [Hastie、Tibshirani、Friedman：统计学习基础（Elements of Statistical Learning）第 7 章](https://hastie.su.domains/ElemStatLearn/)O autor de um artigo é:
- [Belkin 等：调和现代机器学习实践与偏差–方差权衡（Reconciling modern machine learning practice and the bias-variance trade-off，2019）](https://arxiv.org/abs/1812.11118):双下降论文
- [Nakkiran 等：深度双下降（Deep Double Descent，2019）](https://arxiv.org/abs/1912.02292): rotase dimensional e dimensional de amostra dupla descida
- [Scott Fortmann-Roe：理解偏差–方差权衡（Understanding the Bias-Variance Tradeoff）](http://scott.fortmann-roe.com/docs/BiasVariance.html)Explicação:
