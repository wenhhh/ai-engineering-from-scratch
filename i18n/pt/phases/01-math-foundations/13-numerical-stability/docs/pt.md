# Número de dados (N)

> O número de pontos é um abstracto de detalhes de fundo que podem ser exibidos.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 01-04 课
**Time:** ~120 分钟

## Objectivos de aprendizagem)

- Utilize técnicas de redução de valor máximo, para alcançar o valor constante de suavemax 和对数和指数 (Log-Sum-Exp)
- 识别浮点运算中的上溢(Overflow)、下溢(Underflow) 和灾难性消减(Cancelamento catastrófico)
- Utilizando o centro de diferença limitada (Centered Finite Differences)
- 解释训练为何更倾向于bfloat16而不是float16,以及损失缩放 (Loss Scaling) como prevenir a gradiência

## 问题(O problema)

O modelo treinou três horas, a perda se transformou em NaN... você adicionou uma imprensa.`inf`Até o 9.002, todos os níveis foram completos.`nan`O treinamento falhou completamente.

Outra situação: o modelo completou o treinamento, mas a taxa de precisão é baixa em relação à afirmação do trabalho de 2%;. Você verificou tudo: estrutura, superparâmetros, dados são concordantes;. O problema está no trabalho de usar float32, enquanto você usa float16, mas não é corretamente reduzido;.

O valor lógico é de mais de 100 dólares.`inf`Porque é que é?`exp(100)`超越 float32的表示范围,softmax 上溢了──每个机器学习(机器学习,ML) 框架都用一个两行代码的技巧处理这个问题,而你此前不知道它的存在──

A estabilidade numérica não é uma preocupação teórica, ela decide se um treino é bem sucedido ou falha silenciosamente.

## 核心概念 (O conceito)

### IEEE 754: Computer how to store实数 ((IEEE 754: Como os computadores armazenam números reais)

计算机遵循 IEEE 754 标准,将实数存储为浮点值──浮点数由三部分组成:符号位(Sign Bit)、指数(Exponent) 和尾数(Mantissa,也称 Significand)。

```text
Float32 布局（共 32 位）：
[1 位符号] [8 位指数] [23 位尾数]

Value = (-1)^sign * 2^(exponent - 127) * 1.mantissa
```

尾数决定精度 (também válido) 尾数决定精度 (também válido) 尾数决定精度 (também válido) 尾数决定精度 (também válido) 尾数决定精度 (também válido) 尾数决定精度 (também válido) 尾数决定精度 (também válido) 尾数决定精度 (também válido) 尾数决定精度 (também válido) 尾数决定精度 (também há mais ou menos números que podem ser maiores ou menores) △

```text
格式       位数   指数位    尾数位    十进制有效位数   范围（近似）
float64    64     11        52        ~15-16          +/- 1.8e308
float32    32     8         23        ~7-8            +/- 3.4e38
float16    16     5         10        ~3-4            +/- 65,504
bfloat16   16     8         7         ~2-3            +/- 3.4e38
```

O float32 tem uma precisão de 7 bits em todo o sistema. Isto significa que pode distinguir entre 1.0000001 e 1.0000002, mas não pode distinguir entre 1.00000001 e 1.00000002 e 7.

float16 ≈ 3 bits de precisão, o máximo de expressão de capacidades é de 65.504 ⋅ para o aprendizado de máquina que normalmente ultrapassa este valor de lógica, gradiente e atividade, este limite é preocupante.

bfloat16 é um esquema apresentado pelo Google para os problemas de alcance do float16 ⋅ é similar ao float32 e tem um índice de 8 pontos.

### Por que 0,1 + 0,2 != 0,3 ?Porque 0,1 + 0,2 != 0,3)

Número 0.1  não pode ser usado para expressar o número de pontos de derivação de forma precisa.

```text
0.1 的二进制形式 = 0.0001100110011001100110011...（无限循环）
```

Float32 vai cortar em 23 pontos finais, o valor de armazenamento é de cerca de 0,100000001490116― semelhante a 0,2 de armazenamento é de cerca de 0,200000002980232― ambos são de 0,300000004470348, em vez de 0,3―

```text
在 Python 中：
>>> 0.1 + 0.2
0.30000000000000004

>>> 0.1 + 0.2 == 0.3
False
```

Isto é importante para a aprendizagem de máquina, porque:

1.  similar `if loss < threshold`Os resultados de perda podem ser errados.
2. 累加大量小数值 (000 步梯度更新) 会偏离真实总和 (000 步梯度更新) 累加大量小数值 (000 步梯度更新) 累加大量小数值 (000 步梯度更新) 累加大量小数值) 累加大量小数值 (000 步梯度更新) 累加大量小数值 (000 步梯度更新) 累加大量小数值) 累加大量小数值 (000 步梯度更新) 累加大量小数值 (000 步梯度更新) 累加大量小数值) 累加大量小数值 (000 步梯度更新) 累加数量 (000 步梯度更新) 累加量 (000 步梯度更新) 累加量) 累量 (000 步梯度更新) 累积量) 累量 (000 步步步步步) 累积) 累量 (total 累计) 累计) 累计
3. Se usá-lo`==`Comparar os resultados dos testes de pontuação, de avaliação e de repetição

Não usem .`==`Comparar os valores de valor.`abs(a - b) < epsilon`Ou `math.isclose()`- Não.

### 灾难性消减 (Cânculo catastrófico)

Quando dois números de flows quase iguais são reduzidos, os números válidos se resistem uns aos outros, o restante de chuva se torna um elevado número de resultado.

```text
a = 1.0000001    （在 float32 中存储为 1.00000011920929）
b = 1.0000000    （在 float32 中存储为 1.00000000000000）

真实差值：        0.0000001
计算结果：        0.00000011920929

相对误差：19.2%
```

Uma redução de aplicação produz 19% de erro relativo.

- - Não .$\mathbb{E}[x^2] - \mathbb{E}[x]^2$ calcular a média de grande quantidade de dados,$\mathbb{E}[x]$Muito grande .
-  2 probabilidades de comparação
- Utilize o epsilon  calcular limitado diferença

修复方法: Modify writing formula, avoid two very large and almost similar numbers by decrease. 修复方法: evitar dois números muito grandes e quase semelhantes.

### (Overflow e Underflow)

结果大到无法表示时发生上溢;结果过小,即比最小可表示正数还接近零时,发生下溢.

```text
Float32 边界：
  最大值：  3.4028235e+38
  最小正数（正规数）：1.175e-38
  最小正数（非正规数）：1.401e-45
  上溢：任何 > 3.4e38 的数变成 inf
  下溢：任何 < 1.4e-45 的数变成 0.0
```

`exp()`Função é a principal fonte de aprendizagem de máquina:

```text
exp(88.7)  = 3.40e+38   （勉强在 float32 范围内）
exp(89.0)  = inf         （上溢）
exp(-87.3) = 1.18e-38   （仅略高于下溢边界）
exp(-104)  = 0.0         （下溢为零）
```

`log()`Função é em outro sentido:

```text
log(0.0)   = -inf
log(-1.0)  = nan
log(1e-45) = -103.3      （正常）
log(1e-46) = -inf        （输入下溢为 0，然后 log(0) = -inf）
```

Em aprendizagem de máquina,`exp()`Aparece no cálculo de softmax, sigmoide e probabilidade;`log()`Aparece em um momento em que a diferença entre o tipo de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença de diferença.`log(exp(x))`- É possível que haja um erro.

### Para números e técnicas de índice (o truque de log-sum-exp)

直接计算 `log(sum(exp(x_i)))` existência                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `x_i`Muito bem.`exp(x_i)`Se tudo estiver bem.`x_i`São muito pequenos números negativos, cada um.`exp(x_i)`"Todos os homens estão a fazer o que eles querem".`log(0)`Sim `-inf`- Não.

技巧是: 取指数前先减去最大值──

```math
\log\left(\sum_i \exp(x_i)\right) = \max(x) + \log\left(\sum_i \exp(x_i - \max(x))\right)
```

- Não .`max(x)`后, o máximo de função de índice é o valor de função `exp(0) = 1`, impossível superior superior.`log(1) = 0`Não é possível por causa do desemprego.`-inf`- Não.

prova:

```math
\begin{aligned}
& \log\left(\sum_i \exp(x_i)\right) \\
&= \log\left(\sum_i \exp(x_i - c + c)\right) && \text{(add and subtract } c\text{)} \\
&= \log\left(\sum_i \exp(x_i - c) \cdot \exp(c)\right) && (\exp(a+b) = \exp(a) \cdot \exp(b)) \\
&= \log\left(\exp(c) \cdot \sum_i \exp(x_i - c)\right) && \text{(factor out } \exp(c)\text{)} \\
&= c + \log\left(\sum_i \exp(x_i - c)\right) && (\log(a \cdot b) = \log(a) + \log(b))
\end{aligned}
```

设 `c = max(x)`- Eliminável.

Esta técnica é visível em todos os lugares no aprendizado de máquina:
- Softmax 归一化
- 交叉损失计算
- Probabilidade de probabilidade de um número em um modelo de sequência
- 高斯混合(Mixura de Gaussianos)
- 变分推断(Inferência variável)

### Por que Softmax  precisa reduzir o máximo de valor ((Por que Softmax precisa do truque de subtração máxima))

Softmax vai converter o valor lógico para a probabilidade:

```math
\mathop{\mathrm{softmax}}(x_i) = \frac{\exp(x_i)}{\sum_j \exp(x_j)}
```

Não usar este método, o valor lógico [100, 101, 102] irá resultar em:

```text
exp(100) = 2.69e43
exp(101) = 7.31e43
exp(102) = 1.99e44
sum      = 2.99e44

2.69e43 > 3.4e38，即 float32 的最大值，因此每一项都会上溢。
exp(88.7) 已经达到 float32 的极限。
在 float32 中，exp(100) = inf。
```

Utilize este método, reduzir o máximo ((x) = 102:

```text
exp(100 - 102) = exp(-2) = 0.135
exp(101 - 102) = exp(-1) = 0.368
exp(102 - 102) = exp(0)  = 1.000
sum = 1.503

softmax = [0.090, 0.245, 0.665]
```

A probabilidade é a mesma, mas a calculação é segura.

### NaN 与 Inf:检测和预防(NaN e Inf: Detecção e Prevenção)

`nan`(非数, Não um Número)`inf`(无穷大,Infinity) 会在计算中不断传播――梯度更新中一个 `nan`E assim, o poder de fazer o que é mais importante.`nan`Depois de tudo , cada saída é diferente .`nan`O treino só precisa de um passo para que falhe.

`inf`A forma de se produzir:
- Para um grande número de correções`exp()`
- Além de zero:`1.0 / 0.0`
- 累加中                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `float32`- Não .

`nan`A forma de se produzir:
- `0.0 / 0.0`
- `inf - inf`
- `inf * 0`
- Para o número negativo`sqrt()`
- Para o número negativo`log()`
- Qualquer coisa envolvida`nan`É um método de cálculo

检测:

```python
import math

math.isnan(x)       # x 为 nan 时返回 True
math.isinf(x)       # x 为 +inf 或 -inf 时返回 True
math.isfinite(x)    # x 既不是 nan 也不是 inf 时返回 True
```

prevenção estratégica:

1.  limitação `exp()`O que é o seu nome?`exp(clamp(x, -80, 80))`
2. Em分母中加入 epsilon:`x / (y + 1e-8)`
3. Em`log()`Involucrar-se em um epsilon:`log(x + 1e-8)`
4. Utilize estabilização real ((para números e índices 、 estabilização softmax)
5. Use gradiente corte (Gradiente Clipping) para evitar a explosão
6. 调试时在每次前向传播后检查 `nan`- Não .`inf`

### Número de valores de escala de verificação

A escala de resolução de contra-direção de propagação pode existir para realizar falhas.

O que é que é isso ?

```math
\frac{df}{dx} \approx \frac{f(x + h) - f(x - h)}{2h}
```

É um erro.$O(h^2)$, muito melhor do que apenas .$O(h)$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $(f(x+h) - f(x)) / h$- Não.

选择 $h$Quando, por ocasião da conferência, ocorre uma aproximação, por ocasião de uma pequena conferência, o resultado é reduzido.`h = 1e-5`Até`1e-7`- Não.

检查方法: diferença relativa entre a escala de cálculo e a escala de valores numéricos.

```math
\text{relative\_error} = \frac{\lvert \text{grad}_{\text{analytical}} - \text{grad}_{\text{numerical}} \rvert}{\max(\lvert \text{grad}_{\text{analytical}} \rvert, \lvert \text{grad}_{\text{numerical}} \rvert, 10^{-8})}
```

经验规则:
- Relativo_error < 1e-7: ideal, gradiente correcto
- Relativo_error < 1e-5:
- Relativo_error > 1e-3: existproblem
- relative_error > 1: gradiente totalmente erro

Para realizar novas funções de nível ou perda, sempre verifique a escala.`torch.autograd.gradcheck()`- Não.

### 混合精度训练(Trenagem de precisão misturada)

现代图形处理器 (GPU) 配有专用硬件 Tensor Cores,计算 float16 矩阵乘法比 float32 快 2-8 倍──混合精度训练利用了这一点:

```text
1. 维护 float32 权重主副本
2. 使用 float16 前向传播（速度快）
3. 使用 float32 计算损失（防止上溢）
4. 使用 float16 反向传播（速度快）
5. 将梯度缩放至 float32
6. 更新 float32 主权重
```

Pure float16 Training problem lies in, gradiente is usually very small ((1e-8 ou ainda menor) ⋅ Float16 会 will be lower than about ~6e-8 ⋅s value below溢为零── todas as gradientes actualizar são para zero, o modelo便停止学习──

O método de reparação é o perdão reduzido:

```text
1. 将损失乘以较大的缩放因子（如 1024）
2. 反向传播计算 (loss * 1024) 的梯度
3. 所有梯度增大为 1024 倍（推到 float16 下溢边界之上）
4. 更新权重前，将梯度除以 1024
5. 最终效果：更新相同，但不再下溢
```

动态损失缩放 (Dynamic Loss Scaling) auto-ajuste do aumento dos fatores.`inf`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,$N$Não há nada que se torne, há mais de duas vezes.

### bfloat16 vs float16: Why bfloat16 Wins for Training)

```text
float16:   [1 位符号] [5 位指数]  [10 位尾数]
bfloat16:  [1 位符号] [8 位指数]  [7 位尾数]
```

float16 精度更高(尾数 10 位,而不是 7 位),但范围有限(最大值 ~65,504)。bfloat16 精度更低,范围却与 float32 相同(最大值 ~3.4e38)。

对于神经网络训练:

-  quando o treino ocorre em um pico, o valor de atividade e o valor lógico são frequentemente superiores a 65.504―float16 会上溢,bfloat16 则能处理―
- float16 需要损失缩放,bfloat16 normalmente não é necessário, pois sua abrangência abrange o tamanho do tamanho do tamanho do tamanho do tamanho.
- bfloat16 é o simples corte do float32: perder o número de baixos 16 bits.

推理(Inferência) em números têm limites, a precisão é mais importante, portanto, mais tendência a usar float16; treinamento mais重视范围, portanto, mais tendência a usar bfloat16;.

### 梯度裁剪(Clipping gradiente)

梯度经过多层时指数增长,就会出现梯度爆炸 (Explosion Gradients), que ocorre em rede renovável circular, rede neural recorrente, rede renovável, rede profunda e transformador.

两种剪剪方式:

**按值裁剪（Clip by Value）：**Independentemente, restringir a extensão de cada elemento.

```text
grad = clamp(grad, -max_val, max_val)
```

Este método é simples, mas pode mudar a direção do gradiente.

**按范数裁剪（Clip by Norm）：** reduzir toda a escala de tensão, fazendo com que o seu número de tensões não exceda o valor

```text
if ||grad|| > max_norm:
    grad = grad * (max_norm / ||grad||)
```

Isso vai manter a direção de um lado.`torch.nn.utils.clip_grad_norm_()`É o que se faz, é também uma escolha.

典型值:Transformer 使用 `max_norm=1.0`,强化学习(Reforço de aprendizagem,RL) uso `max_norm=0.5`, em comparação com o uso simples da rede `max_norm=5.0`- Não.

O corte de gradiente não é um complemento temporário, mas um mecanismo de segurança. Sem ele, uma série incomum de vezes pode produzir uma gradiência suficiente para destruir os resultados de treinamento de várias semanas.

### 作为数值稳定器的归一化层(Normalização camadas como estabilizadores numéricos)

批量归归一化 (Bate Normalização) 层归归一化 (Layer Normalization) 和均方根归归一化 (Root Mean Square Normalization, RMS Normalization) são normalmente introduzidas como meios de normalização para ajudar a treinar a obtenção de valores.

 sem regeneração, valor ativo atravessou várias camadas e o índice pode aumentar ou diminuir:

```text
第 1 层：数值范围 [0, 1]
第 5 层：数值范围 [0, 100]
第 10 层：数值范围 [0, 10,000]
第 50 层：数值范围 [0, inf]
```

 归结在每层重新对激活值进行集中化和缩缩:

```math
\mathop{\mathrm{LayerNorm}}(x) = \frac{x - \mathop{\mathrm{mean}}(x)}{\mathop{\mathrm{std}}(x) + \epsilon} \cdot \gamma + \beta
```

`epsilon`(normalmente para 1e-5) evitar que todos os valores ativados apareçam simultaneamente`gamma`和 `beta`让网络恢复它需要的任意尺度──

Isso permite que o valor numérico de toda a rede permaneça em um limite de segurança, evitando simultaneamente a explosão de gradientes de propagação de pré-direção e de contra-direção.

### 常见机器学习数值缺陷(Comum ML Numerical Bugs)

**缺陷：几个训练轮次后，损失变成 NaN。**
原因: o valor lógico se torna muito grande, suavemax acima; ou a taxa de aprendizagem é muito alta, o poder de pesquisa é muito alto.
修复: usar estabilização softmax (redução do valor máximo), redução da taxa de aprendizagem,

**缺陷：损失停留在 log(num_classes)。**
原因: modelo output approximate homogeneous probability── isto geralmente significa que a gradiência desaparece, ou modelo não tem nenhuma aprendizagem──
修复: check data tag is correct, verificação de perda de função, check失活的 ReLU──

**缺陷：验证准确率比预期低 1-3%。**
原因:混合精度未配合正确的损失缩放──梯度下溢将小更新置零──
修复: activar o modo de perda de volume, ou mudar para bfloat16。

**缺陷：某些层的梯度范数为 0.0。**
原因:ReLU 神经元失活 ((所有输入都为负), ou flutuar16 下溢。
修复: usar LeakyReLU ou GELU, usar gradiente reduzido, check权重初始化

**缺陷：模型在一个 GPU 上正常，在另一个上得到不同结果。**
原因:浮点累加序不确定── GPU em diferentes hardware não se rege em diferentes ordens de procura e, enquanto浮点加法 não se satisfaz ao longo da regra.
修复: aceitar小差异(1e-6), ou definir `torch.use_deterministic_algorithms(True)`Não aceita a perda de velocidade.

**缺陷：损失计算中的 `exp()` 返回 `inf`。**
原因:未经减减最大值处理,就将原始逻辑值传给 `exp()`- Não.
修复: utilizando internamente realizou técnicas de parâmetros e índices `torch.nn.functional.log_softmax()`- Não.

**缺陷：从 float32 切换到 float16 后训练发散。**
原因:float16 无法表示低于 6e-8 的梯度幅值,或高于 65,504 的激活值──
修复: utilizar带损失缩放的自动混合精度(Automatic Mixed Precision,AMP), ou modificar bfloat16──

```figure
logsumexp-stability
```

## 动手实现(Construir)

### 第 1 步:演示浮点精度限制(Passo 1: Demonstrar limites de precisão de ponto flutuante)

```python
print("=== Floating Point Precision ===")
print(f"0.1 + 0.2 = {0.1 + 0.2}")
print(f"0.1 + 0.2 == 0.3? {0.1 + 0.2 == 0.3}")
print(f"Difference: {(0.1 + 0.2) - 0.3:.2e}")
```

### 第 2 步: realçar朴素与稳定软max(Passo 2: Implementar naívo vs. softmax estável)

```python
import math

def softmax_naive(logits):
    exps = [math.exp(z) for z in logits]
    total = sum(exps)
    return [e / total for e in exps]

def softmax_stable(logits):
    max_logit = max(logits)
    exps = [math.exp(z - max_logit) for z in logits]
    total = sum(exps)
    return [e / total for e in exps]

safe_logits = [2.0, 1.0, 0.1]
print(f"Naive:  {softmax_naive(safe_logits)}")
print(f"Stable: {softmax_stable(safe_logits)}")

dangerous_logits = [100.0, 101.0, 102.0]
print(f"Stable: {softmax_stable(dangerous_logits)}")
# softmax_naive(dangerous_logits) 会返回 [nan, nan, nan]
```

### 第 3 步: realçar um número e índice estáveis

```python
def logsumexp_naive(values):
    return math.log(sum(math.exp(v) for v in values))

def logsumexp_stable(values):
    c = max(values)
    return c + math.log(sum(math.exp(v - c) for v in values))

safe = [1.0, 2.0, 3.0]
print(f"Naive:  {logsumexp_naive(safe):.6f}")
print(f"Stable: {logsumexp_stable(safe):.6f}")

large = [500.0, 501.0, 502.0]
print(f"Stable: {logsumexp_stable(large):.6f}")
# logsumexp_naive(large) 返回 inf
```

### 第 4 步:实现稳定的交叉(Passo 4: Implementar a entropia cruzada estável)

```python
def cross_entropy_naive(true_class, logits):
    probs = softmax_naive(logits)
    return -math.log(probs[true_class])

def cross_entropy_stable(true_class, logits):
    max_logit = max(logits)
    shifted = [z - max_logit for z in logits]
    log_sum_exp = math.log(sum(math.exp(s) for s in shifted))
    log_prob = shifted[true_class] - log_sum_exp
    return -log_prob

logits = [2.0, 5.0, 1.0]
true_class = 1
print(f"Naive:  {cross_entropy_naive(true_class, logits):.6f}")
print(f"Stable: {cross_entropy_stable(true_class, logits):.6f}")
```

### 第 5 步:梯度检查(Passo 5: Verificação de graduação)

```python
def numerical_gradient(f, x, h=1e-5):
    grad = []
    for i in range(len(x)):
        x_plus = x[:]
        x_minus = x[:]
        x_plus[i] += h
        x_minus[i] -= h
        grad.append((f(x_plus) - f(x_minus)) / (2 * h))
    return grad

def check_gradient(analytical, numerical, tolerance=1e-5):
    for i, (a, n) in enumerate(zip(analytical, numerical)):
        denom = max(abs(a), abs(n), 1e-8)
        rel_error = abs(a - n) / denom
        status = "OK" if rel_error < tolerance else "FAIL"
        print(f"  param {i}: analytical={a:.8f} numerical={n:.8f} "
              f"rel_error={rel_error:.2e} [{status}]")

def f(params):
    x, y = params
    return x**2 + 3*x*y + y**3

def f_grad(params):
    x, y = params
    return [2*x + 3*y, 3*x + 3*y**2]

point = [2.0, 1.0]
analytical = f_grad(point)
numerical = numerical_gradient(f, point)
check_gradient(analytical, numerical)
```

## 实际应用(Use It)

### 混合精度模拟 (simulação de precisão misturada)

```python
import struct

def float32_to_float16_round(x):
    packed = struct.pack('f', x)
    f32 = struct.unpack('f', packed)[0]
    packed16 = struct.pack('e', f32)
    return struct.unpack('e', packed16)[0]

def simulate_bfloat16(x):
    packed = struct.pack('f', x)
    as_int = int.from_bytes(packed, 'little')
    truncated = as_int & 0xFFFF0000
    repacked = truncated.to_bytes(4, 'little')
    return struct.unpack('f', repacked)[0]
```

### 梯度裁剪(Clipping gradiente)

```python
def clip_by_norm(gradients, max_norm):
    total_norm = math.sqrt(sum(g**2 for g in gradients))
    if total_norm > max_norm:
        scale = max_norm / total_norm
        return [g * scale for g in gradients]
    return gradients

grads = [10.0, 20.0, 30.0]
clipped = clip_by_norm(grads, max_norm=5.0)
print(f"Original norm: {math.sqrt(sum(g**2 for g in grads)):.2f}")
print(f"Clipped norm:  {math.sqrt(sum(g**2 for g in clipped)):.2f}")
print(f"Direction preserved: {[c/clipped[0] for c in clipped]} == {[g/grads[0] for g in grads]}")
```

### NaN/Inf 检测(Detecção NaN/Inf)

```python
def check_tensor(name, values):
    has_nan = any(math.isnan(v) for v in values)
    has_inf = any(math.isinf(v) for v in values)
    if has_nan or has_inf:
        print(f"WARNING {name}: nan={has_nan} inf={has_inf}")
        return False
    return True

check_tensor("good", [1.0, 2.0, 3.0])
check_tensor("bad",  [1.0, float('nan'), 3.0])
check_tensor("ugly", [1.0, float('inf'), 3.0])
```

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `code/numerical.py`文件 `code/numerical.ts`É a mesma versão de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de tipo de

## 交付成果(Enviá-lo)

本课产出:
- `code/numerical.py`Conta com: estabilização de softmax, parâmetros e índices, intervalo, exame de gradiente e simulação de precisão misturada
- `outputs/prompt-numerical-debugger.md`Para uso na formação de diagnóstico: NaN/Inf 和数值问题

Estes mecanismos de atenção serão utilizados novamente na fase 3 do ciclo de formação.

## 练习(Exercícios)

1. **灾难性消减。**Utilize float32 和朴素公式 $\mathbb{E}[x^2] - \mathbb{E}[x]^2$計算 [1000000.0, 1000001.0, 1000002.0] 的方差,再用 Welford 在线算法计算──将误差与真实方差(0.6667) 对比──

2. **寻找精度边界。**Em Python encontrar o mínimo de valor de float32 `x`,使 `1.0 + x == 1.0`成立──这就是机器精度── Máquina Epsilon (Epsilon)──验证它与`numpy.finfo(numpy.float32).eps`Uma vez.

3. **对数和指数的边界情况。**Use:                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            `logsumexp_stable`Função: a) O valor de propriedade é muito maior do que o valor restante; b) Um valor muito maior do que o valor restante; c) O valor de propriedade é muito pequeno do número negativo; c) O valor de propriedade é muito menor do que o valor restante.

4. **检查神经网络层的梯度。**Realizar uma linha sexual`y = Wx + b` e seu resolução contrarrestação ⋅ para uma 3x2 权重矩阵,使用 `numerical_gradient`验证正确性──

5. **损失缩放实验。**模拟 float16 训练:创建范围为 [1e-9, 1e-3] 的随机梯度,转换为 float16,测量变为零的比例──然后应用损失缩放(乘以 1024),转换为 float16,缩放回来,再次测量零值比例──

### 提示(Pensas)

**练习 1。**Em primeiro lugar`np.float32`Transformar estes três valores, então调用`variance_naive`和 `welford_variance`❖ float32 中接近 $10^{12}$O interval de valores é maior que 1, portanto, o resultado esperado é muito mais distante de 0,6667, enquanto o resultado de Welford é muito próximo.

**练习 2。**De`x = np.float32(1.0)`Começa, em satisfação.`np.float32(1.0) + x != np.float32(1.0)`时不断减半──始终保持所有数值为 float32,然后将最后一个仍然能改变总和的值与 `numpy.finfo(numpy.float32).eps`(即 $2^{-23}$) em relação à

**练习 3。**Previo antecedente para cada resultado.$n$个相等的值                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        $c$, resultado para$c + \ln n$◊ Para uma situação de grande valor, o resultado é próximo desse valor.$-1000 + \ln n$, e`logsumexp_naive`- Vai voltar .`-inf`, porque cada índice está abaixo de 0:

**练习 4。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $L$de $y = Wx + b$,权重 $W$A escala é a escala superior com a escala superior.$x$O resultado da perda foi o resultado da queda.$W$Of função,调用 `numerical_gradient`E vai transmitir os dois resultados.`check_gradient`- Não.

**练习 5。**Utilização `10 ** np.random.uniform(-9, -3, n)`Em comparação com a quantidade de medidas, não usam`np.float16`转换──Float16 无法保留低于约 $6 \times 10^{-8}$O valor, portanto, é esperado que cerca de um quarto do valor seja transformado em zero antes da contração, enquanto que, multiplicado por 1024, quase nenhum valor será transformado em zero.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| IEEE 754 | “浮点标准” | 定义二进制浮点格式、舍入规则和特殊值（inf、nan）的国际标准。所有现代中央处理器（Central Processing Unit，CPU）与 GPU 都实现了它。 |
| 机器精度（Machine Epsilon） | “精度极限” | 给定浮点格式中，使 $1.0 + e \ne 1.0$ 成立的最小值 $e$。对 float32 约为 1.19e-7。 |
| 灾难性消减（Catastrophic Cancellation） | “减法导致精度损失” | 两个几乎相等的浮点数相减时，有效数字抵消，舍入噪声主导结果。 |
| 上溢（Overflow） | “数字太大” | 结果超出最大可表示值，变成 inf。exp(89) 会使 float32 上溢。 |
| 下溢（Underflow） | “数字太小” | 结果比最小可表示正数更接近零，变成 0.0。exp(-104) 会使 float32 下溢。 |
| 对数和指数技巧（Log-Sum-Exp Trick） | “先减去最大值” | 计算 $\log(\sum \exp(x))$ 时提出 $\exp(\max(x))$，防止上溢和下溢。用于 softmax、交叉熵与对数概率运算。 |
| 稳定 softmax（Stable Softmax） | “不会爆炸的 softmax” | 取指数前减去 $\max(\text{logits})$。结果在数值上相同，且不可能上溢。 |
| 梯度检查（Gradient Checking） | “验证反向传播” | 对比反向传播得到的解析梯度与有限差分得到的数值梯度，发现实现缺陷。 |
| 混合精度（Mixed Precision） | “Float16 前向，float32 反向” | 对速度关键运算使用低精度浮点数，对数值敏感运算使用高精度浮点数。典型加速比为 2-3 倍。 |
| 损失缩放（Loss Scaling） | “防止梯度下溢” | 反向传播前将损失乘以大常数，使梯度落在 float16 可表示范围内；更新权重前再除以同一常数。 |
| bfloat16 | “Brain 浮点格式（Brain Floating Point）” | Google 的 16 位格式，包含 8 位指数（与 float32 范围相同）和 7 位尾数（精度低于 float16）。训练时优先使用。 |
| 梯度裁剪（Gradient Clipping） | “限制梯度范数” | 缩放梯度向量，使其范数不超过阈值，防止梯度爆炸破坏权重。 |
| 非数（Not a Number，NaN） | “不是一个数” | 未定义运算（0/0、inf-inf、sqrt(-1)）产生的特殊浮点值，会传播到所有后续算术运算中。 |
| 无穷大（Infinity，Inf） | “无穷大” | 上溢或除零产生的特殊浮点值，组合运算可能产生 NaN（inf - inf、inf * 0）。 |
| 数值梯度（Numerical Gradient） | “暴力求导” | 计算 $f(x+h)$ 与 $f(x-h)$，将差值除以 $2h$ 来近似导数。速度慢，但用于验证可靠。 |

## 延伸阅读(Ler mais)

- [每个计算机科学家都应了解的浮点运算知识（Goldberg，1991）](https://docs.oracle.com/cd/E19957-01/806-3568/ncg_goldberg.html)Referência, conteúdo intenso mas completo
- [混合精度训练（Micikevicius 等，2018）](https://arxiv.org/abs/1710.03740)NVIDIA  propôs float16  treinamento perda emagrecida 论文
- [AMP：自动混合精度（PyTorch 文档）](https://pytorch.org/docs/stable/amp.html):PyTorch 混合精度实用指南
- [bfloat16 格式（Google Cloud TPU 文档）](https://cloud.google.com/tpu/docs/bfloat16)Google porquê escolher este formato
- [Kahan 求和（维基百科）](https://en.wikipedia.org/wiki/Kahan_summation_algorithm)A redução de pontos de procura e de erro de inserção
