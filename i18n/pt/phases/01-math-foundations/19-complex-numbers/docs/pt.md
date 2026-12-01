# AI 中的复数(Números complexos para AI)

> A raiz quadrada de -1 não é uma ficção. É a chave para a rotação, frequência e meio campo de processamento de sinais.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 01–04 课（线性代数、微积分）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- Em forma de sitã-secto em direita e em forma de sitã-secto em direita, é realizado o número de operações: +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, +, + +, + +, + + + + + +, + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + + +
- 应用欧拉公式, entre entre o índice de reposição e o triângulo
- Utilize repetidas unidades para realizar deslocamentos
- 解释复数旋转如何支 Transformer 中的 RoPE 与正弦位置编码

## 问题背景 (O problema)

Abre um artigo, vai descobrir que estão por toda parte.`i`Veja o código de localização do transformador, verá diferentes frequências.`sin`和 `cos`, são as partes reais e falsas do índice de repetição. Quando você lê o material de cálculo quântico, você também vê que tudo é expresso em espaço de repetição.

O número é um sistema matemático construído em raiz quadrada de -1 e parece ser apenas uma técnica matemática, mas não é uma técnica, mas sim uma linguagem natural de rotação e oscilação.

Não entendo o número de vezes, não entendo o número de vezes, não entendo o número de vezes, não entendo o número de vezes, não entendo o número de vezes, não entendo o número de vezes, não entendo o número de vezes, não entendo o número de vezes, não entendo o número de vezes, não entendo o número de vezes, não entendo o número de vezes, não entendo o número de vezes, não entendo o número de vezes, não entendo o número de vezes, não entendo o número de vezes, não entendo o número de vezes, não entendo o número de vezes, não entendo o número de vezes, não entendo o número de vezes, não entendo o número de vezes, não entendo o número de vezes, não entendo o número de vezes, não entendo o número de vezes, não entendo o número de vezes, não entendo o número de vezes, não entendo o número de vezes, não entendo o número de vezes, não entendo o número de vezes, não entendo o número de vezes, não entendo o número de vezes, não entendo o número de vezes.

Esta aula foi desenvolvida para demonstrar a posição do número em aprendizado de máquina.

## 核心概念 (O conceito)

### 什么是复数(O que é um número complexo?)

Número complexo) There are two parts: parte real) e parte imaginária)

```
z = a + bi

其中：
  a 为实部
  b 为虚部
  i 为虚数单位，定义为 i^2 = -1
```

仅此而已──你把数轴扩展成一个平面: números reais estão num eixo, números虚数 estão num outro eixo, cada número duplo é um ponto da plana──

### 复数运算 (arítmética complexa)

**加法。**- Não, não, não.

```math
\begin{aligned}
(a + bi) + (c + di) &= (a + c) + (b + d)i \\[4pt]
\text{Example: } (3 + 2i) + (1 + 4i) &= 4 + 6i
\end{aligned}
```

**乘法。**Uso de distribuição,并记住 $i^2 = -1$- Não.

```math
\begin{aligned}
(a + bi)(c + di) &= ac + adi + bci + bdi^2 \\
&= ac + adi + bci - bd \\
&= (ac - bd) + (ad + bc)i \\[8pt]
\text{Example: } (3 + 2i)(1 + 4i) &= 3 + 12i + 2i + 8i^2 \\
&= 3 + 14i - 8 \\
&= -5 + 14i
\end{aligned}
```

**共轭（Conjugate）。**Vai fazer o que quiser.

```math
\text{conjugate of } (a + bi) = a - bi
```

复数与其共的乘积始终为实数:

```math
(a + bi)(a - bi) = a^2 + b^2
```

**除法。**分子和分母同时乘以分母的共──

```math
\frac{a + bi}{c + di} = \frac{(a + bi)(c - di)}{c^2 + d^2}
```

Assim, desaparecerá a parte virtual da divisão, obtendo uma forma completa de múltiplo.

### O plano complexo)

复平面(Complex Plane) vai cada dupla número de mapeamento para dois pontos──横轴是实轴,纵轴是虚轴──

```
z = 3 + 2i  对应点 (3, 2)
z = -1 + 0i 对应点 (-1, 0) 位于实轴上
z = 0 + 4i  对应点 (0, 4) 位于虚轴上
```

O número duplo é um ponto, mas também um volume que sai do ponto de origem.

### 极坐标形式 (forma polar)

Qualquer ponto no plano pode ser usado para descrever a distância do ponto de origem, bem como o ângulo de direção correta do eixo real em relação ao eixo real.

```math
\begin{aligned}
z &= r (\cos\theta + i \sin\theta) \\[4pt]
\text{where: } r &= |z| = \sqrt{a^2 + b^2} \quad \text{(magnitude, or modulus)} \\
\theta &= \mathop{\mathrm{atan2}}(b, a) \quad \text{(phase, or argument)}
\end{aligned}
```

Directão de forma$(a + bi)$适合加法,极坐标形式                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    $(r, \theta)$适合乘法.

**极坐标形式下的乘法。**幅值相乘, ángulo相加──

```math
\begin{aligned}
z_1 &= r_1 e^{i\theta_1} \\
z_2 &= r_2 e^{i\theta_2} \\[4pt]
z_1 z_2 &= (r_1 r_2) \, e^{i(\theta_1 + \theta_2)}
\end{aligned}
```

É por isso que o número de vezes é muito adequado para descrever a rotação.

### 欧拉公式(Fórmula de Euler)

欧拉公式(Euler's Formula) 连接复指数与三角函数:

```math
e^{i\theta} = \cos\theta + i \sin\theta
```

É a fórmula mais importante da aula.$\theta = \pi$时:

```math
\begin{aligned}
e^{i\pi} &= \cos\pi + i \sin\pi = -1 + 0i = -1 \\[4pt]
\text{Therefore: } e^{i\pi} + 1 &= 0
\end{aligned}
```

五个基本常数 (quatro vezes mais)$e$- Não.$i$- Não.$\pi$、1、0) foram ligados a um tipo igual.

### 欧拉公式为何对机器学习重要 ((Por que a fórmula de Euler importa para ML)

欧拉公式表示, com $\theta$- mudanças,$e^{i\theta}$沿单位圆运动──$\theta = 0$时位于 $(1, 0)$O artigo 2.o$\theta = \pi/2$时位于 $(0, 1)$O artigo 2.o$\theta = \pi$时位于 $(-1, 0)$O artigo 2.o$\theta = 3\pi/2$时位于 $(0, -1)$完整旋转一周对应 $\theta = 2\pi$- Não.

Isto significa que o índice de repetição é a rotação, enquanto a rotação está presente no processamento de sinais e na aprendizagem de máquina.

### Com o contacto de rotação (conexão com rotações 2D)

                 $(x + yi)$- Não .$e^{i\theta}$, é o equivalente a um ponto .$(x, y)$绕原点旋转 $\theta$- Não.

```math
\begin{aligned}
&\text{Rotation via complex multiplication:} \\
&\quad (x + yi)(\cos\theta + i \sin\theta) = (x \cos\theta - y \sin\theta) + (x \sin\theta + y \cos\theta)i \\[8pt]
&\text{Rotation via matrix multiplication:} \\
&\quad \begin{bmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{bmatrix} \begin{bmatrix} x \\ y \end{bmatrix} = \begin{bmatrix} x \cos\theta - y \sin\theta \\ x \sin\theta + y \cos\theta \end{bmatrix}
\end{aligned}
```

两者结果完全相同──复数乘法就是二维旋转,旋矩阵只是用矩阵记法表达复数乘法──

```mermaid
graph TD
    subgraph "复数乘法 = 二维旋转"
        A["z = x + yi<br/>点 (x, y)"] -->|"乘以 e^(i*theta)"| B["z' = z * e^(i*theta)<br/>点旋转 theta 后"]
    end
    subgraph "等价矩阵形式"
        C["向量 [x, y]"] -->|"乘以旋转矩阵"| D["[x cos theta - y sin theta,<br/> x sin theta + y cos theta]"]
    end
    B -.->|"结果相同"| D
```

### 相量与旋转信号 (Fámeros e sinais rotativos)

复指数 $e^{i\omega t}$Indicar em frequência$\omega$绕单位圆旋的点──随随$t$增大,该点沿周运动──

Este ponto de rotação é uma parte real.$\cos(\omega t)$,虚部为 $\sin(\omega t)$O sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um sinal de um outro.

```math
\begin{aligned}
e^{i\omega t} &= \cos(\omega t) + i \sin(\omega t) \\[4pt]
\text{Real part: } & \cos(\omega t) \quad \text{-- a cosine wave} \\
\text{Imaginary part: } & \sin(\omega t) \quad \text{-- a sine wave}
\end{aligned}
```

É o que o fator faz: não é preciso seguir a onda de cordas de um movimento, mas sim seguir a arco de uma rotação plana.

### 单位根(Redes da unidade)

$N$Segundo unidade de raízes) é uma unidade de círculo e igual distância distribuída.$N$- Não .

```math
w_k = e^{2\pi i k/N} \quad \text{for } k = 0, 1, 2, \ldots, N-1
```

$N = 4$时,单位根为 $1, i, -1, -i$, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,
$N = 8$时, em quatro direções correctas, adicionam-se quatro direções contras.

A unidade-raiz é a base para a separação de mudanças.$N$个等间隔频率上的分量──

### Com o DFT (contacto com o DFT)

 sinal $x[0], x[1], \ldots, x[N-1]$O que é que se passa?

```math
X[k] = \sum_{n=0}^{N-1} x[n] \, e^{-2\pi i k n/N}
```

Cada um .$X[k]$∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆$k$个单位根,即频率 $k$处复正弦波的相关程度──DFT 将信号拆成 $N$个旋转相量,并给出每个相量的幅值和相位──

### Por que não estou fictício?

虚数一词是历史偶然──Descartes inicialmente usou-o para expressar suavemente──$i$Não é que as pessoas inicialmente rejeitassem aceitar o número negativo mais fictício.

Mais útil é entender:$i$É um 90° de rotação.$i$, , roteia 90° para o real;$i$(即 $i^2$), novamente girando 90°, agora em direcção ao eixo negativo.$i^2 = -1$Não é misterioso, apenas duas quartas partes do círculo giram para formar uma meia-circulação.

Isso explica por que o número múltiplo se espalha pela área de engenharia. Qualquer objeto de rotação, como ondas eletromagnéticas, estado quântico, oscilação de sinais e codificação de posição, pode ser descrito por números múltiplos.

### 复指数与三角函数(Exponenciais complexos versus funções trigonômétricas)

Antes da formalidade de emergência, o engenheiro escreveu um sinal.$A \cos(\omega t + \phi)$, entre os $A$Para a amplitude,$\omega$Por frequência,$\phi$Por esta razão, o termo é válido, mas há problemas de cálculo.

Usado para indicar o mesmo sinal$A e^{i(\omega t + \phi)}$◊ dois sinais de aumento é dois números de aumento; ◊ multiplicidade ◊ regulação) é um modo de aumento ◊ angle de aumento; ◊ move transformar em um ângulo de aumento; ◊ frequência de transformação em um volume de aumento ◊

Todo o campo de processamento de sinais se tornou a um processo de expressão matemática mais simples.

### Com Transformer (contacto com transformer)

**正弦位置编码（Sinusoidal Positional Encodings）**, originário Transformer 论文:

```math
\begin{aligned}
PE(pos, 2i) &= \sin\left(pos / 10000^{2i/d}\right) \\
PE(pos, 2i+1) &= \cos\left(pos / 10000^{2i/d}\right)
\end{aligned}
```

Sin e cos são os diferentes tipos de frequências de códigos de localização. Cada frequência é codificada com uma diferença de resolução.

**旋转位置嵌入（RoPE）**Mais adiante: é claramente a procura de um torque de rotação (Query) e um torque de rotação (Key) multiplicado por um número de torques de rotação (Token) em dois termos.

| 运算 | 代数形式 | 几何意义 |
|-----------|---------------|-------------------|
| 加法 | $(a+c) + (b+d)i$ | 平面内的向量相加 |
| 乘法 | $(ac-bd) + (ad+bc)i$ | 旋转与缩放 |
| 共轭 | $a - bi$ | 关于实轴反射 |
| 模 | $\sqrt{a^2 + b^2}$ | 到原点的距离 |
| 相位 | $\mathop{\mathrm{atan2}}(b, a)$ | 相对实轴正方向的角度 |
| 除法 | 乘以共轭 | 反向旋转并重新缩放 |
| 幂 | $r^n e^{in\theta}$ | 旋转 $n$ 次，缩放 $r^n$ 倍 |

```mermaid
graph LR
    subgraph "单位圆"
        direction TB
        U1["e^(i*0) = 1"] -.-> U2["e^(i*pi/2) = i"]
        U2 -.-> U3["e^(i*pi) = -1"]
        U3 -.-> U4["e^(i*3pi/2) = -i"]
        U4 -.-> U1
    end
    subgraph "应用"
        A1["欧拉公式：<br/>e^(i*theta) = cos + i*sin"]
        A2["DFT 使用单位根：<br/>e^(2*pi*i*k/N)"]
        A3["RoPE 使用旋转：<br/>q * e^(i*m*theta)"]
    end
    U1 --> A1
    U1 --> A2
    U1 --> A3
```

```figure
roots-of-unity
```

## 动手实现(Construir)

### 第 1 步:Complex 类(Passo 1: Classe complexa)

构建 Complex 复数类,支持算术运算、模、相位,以及直角坐标形式与极坐标形式之间的转换――

```python
import math

class Complex:
    def __init__(self, real, imag=0.0):
        self.real = real
        self.imag = imag

    def __add__(self, other):
        return Complex(self.real + other.real, self.imag + other.imag)

    def __mul__(self, other):
        r = self.real * other.real - self.imag * other.imag
        i = self.real * other.imag + self.imag * other.real
        return Complex(r, i)

    def __truediv__(self, other):
        denom = other.real ** 2 + other.imag ** 2
        r = (self.real * other.real + self.imag * other.imag) / denom
        i = (self.imag * other.real - self.real * other.imag) / denom
        return Complex(r, i)

    def magnitude(self):
        return math.sqrt(self.real ** 2 + self.imag ** 2)

    def phase(self):
        return math.atan2(self.imag, self.real)

    def conjugate(self):
        return Complex(self.real, -self.imag)
```

### 第 2 步:极坐标转换与欧拉公式(Passo 2: conversão polar e fórmula de Euler)

```python
def to_polar(z):
    return z.magnitude(), z.phase()

def from_polar(r, theta):
    return Complex(r * math.cos(theta), r * math.sin(theta))

def euler(theta):
    return Complex(math.cos(theta), math.sin(theta))
```

验证:`euler(theta).magnitude()`应始终为 1.0;`euler(0)`应得到 (1, 0);`euler(pi)`应得到 (-1, 0)

### 第 3 步:旋转(Passo 3: rotação)

- Não .$(x, y)$旋转 $\theta$角, apenas preciso de uma vez repetido:

```python
point = Complex(3, 4)
rotated = point * euler(math.pi / 4)
```

模保持不变, apenas a perspectiva muda.

### 第 4 步:用复数运算实现 DFT(Passo 4: DFT da aritmética complexa)

```python
def dft(signal):
    N = len(signal)
    result = []
    for k in range(N):
        total = Complex(0, 0)
        for n in range(N):
            angle = -2 * math.pi * k * n / N
            total = total + Complex(signal[n], 0) * euler(angle)
        result.append(total)
    return result
```

É isso .$O(N^2)$De DFT.$X[k]$São amostras de sinal multiplicadas pelo total das unidades de base.

### 第 5 步:逆 DFT(Passo 5: DFT inverso)

Em relação ao DFT, apenas é necessário alterar o símbolo do índice, e é necessário remover para$N$- Não.

```python
def idft(spectrum):
    N = len(spectrum)
    result = []
    for n in range(N):
        total = Complex(0, 0)
        for k in range(N):
            angle = 2 * math.pi * k * n / N
            total = total + spectrum[k] * euler(angle)
        result.append(Complex(total.real / N, total.imag / N))
    return result
```

Isto realizou uma reconstrução perfeita. Primeiro aplicou DFT, reaplicou o contrário à diferença, em transformação, e depois conseguiu recuperar o sinal original no âmbito da precisão do aparelho, sem perder qualquer informação.

### 第 6 步:单位根(Passo 6: Raízes da unidade)

```python
def roots_of_unity(N):
    return [euler(2 * math.pi * k / N) for k in range(N)]
```

验证 duas características:
- Cada raiz é de um.
- Todos os$N$个根的和为零, porque elas se desvinculaem em relação à sua homogeneidade.

É por essas características que a DFT é contrária.

## 实际应用(Use It)

Python 内置复数支持,字面量 `j`Expressão de números de unidades.

```python
z = 3 + 2j
w = 1 + 4j

print(z + w)
print(z * w)
print(abs(z))

import cmath
print(cmath.phase(z))
print(cmath.exp(1j * cmath.pi))
```

Para o número, não há número original:

```python
import numpy as np

z = np.array([1+2j, 3+4j, 5+6j])
print(np.abs(z))
print(np.angle(z))
print(np.conj(z))
print(np.real(z))
print(np.imag(z))

signal = np.sin(2 * np.pi * 5 * np.linspace(0, 1, 128))
spectrum = np.fft.fft(signal)
freqs = np.fft.fftfreq(128, d=1/128)
```

## 交付成果(Enviá-lo)

运行 `code/complex_numbers.py`Ou `npx tsx code/complex_numbers.ts`, gerado `outputs/skill-complex-arithmetic.md`- Não.

## 练习(Exercícios)

1. **手算复数。**计算 $(2 + 3i)(4 - i)$,并用代码验证──然后计算 $(5 + 2i) / (1 - 3i)$ Em um plano de repetição, desenhar dois resultados, verificando se o método multiplicador foi rotativo e diminuído para o primeiro número

2. **旋转序列。**Desde o ponto$(1, 0)$Começa, continua a subir.$e^{i\pi/6}$12 vezes. O que é que eu faço?$(1, 0)$Imprimir os sitágios de cada passo, confirmando que eles constituem uma forma de 12 margens.

3. **已知信号的 DFT。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\sin(2\pi \cdot 3t)$Com$0.5 \sin(2\pi \cdot 7t)$之和的信号,在32个点采样――运行你的DFT,验证幅度谱在频率 3 和 7 处有峰,且频率 7 处的峰高为频率 3 处的一半――

4. **单位根可视化。**計算 8 次单位根,验证它们的和为零.$e^{2\pi i/8}$Tudo está a correr bem.

5. **与旋转矩阵等价。**Para 10 ângulos e 10 pontos, a prova de multiplicidade de números é igual ao resultado de multiplicidade de torção de torção de 2x2 ⋅ rotância.

### 提示(Pensas)

**练习 1。**Utilização $i^2 = -1$- E depois, através da molécula.$1 + 3i$計算除法──用 `Complex(2, 3) * Complex(4, -1)`检查乘积:其 `magnitude()` deve ser igual a multiplicidade de dois modelos, e `phase()`必須等於二相位之和──

**练习 2。**Utilização `euler(math.pi / 6)`构建步进旋转并连乘 12次──每一步都检查模模保持为 1 且角增加 30 度──最终点必须落在距离 (1, 0) 约1e-12的范围内──

**练习 3。**- Não .$t = n/32$构建时间点并调用 `dft`❖ Observe apenas a caixa de frequência de 0 a 15, pois a parte superior é um reflexo em relação à escala.$A$A onda de direção é a primeira.$k$号频率箱的幅值为 $AN/2$, portanto, a 3a frequência é de 16, a 7a é de 8.

**练习 4。**调用 `roots_of_unity(8)`Não se deve aproximar de 0 para todas as raízes e modelos.`euler(2 * math.pi / 8)`- Não.

**练习 5。**旋转矩阵为 [cos t, -sin t], [sin t, cos t]]──对每个角度和点计算 `euler(t) * Complex(x, y)`E assim, a massa multiplicada, e depois registado o maior diferencial absoluto.$10^{-15}$- Não.

## 关键术语(Condimentos-chave)

| 术语 | 含义 |
|------|---------------|
| 复数（Complex Number） | 形如 $a + bi$ 的数，$a$ 为实部，$b$ 为虚部，$i^2 = -1$ |
| 虚数单位（Imaginary Unit） | 由 $i^2 = -1$ 定义的数 $i$。并非哲学意义上的虚构，它是旋转算子 |
| 复平面（Complex Plane） | x 轴为实轴、y 轴为虚轴的二维平面，也称 Argand 平面 |
| 幅值/模（Magnitude/Modulus） | 到原点的距离：$\sqrt{a^2 + b^2}$，记为 $\lvert z \rvert$ |
| 相位/辐角（Phase/Argument） | 相对实轴正方向的角度：$\mathop{\mathrm{atan2}}(b, a)$，记为 $\arg(z)$ |
| 共轭（Conjugate） | 关于实轴的镜像：$a + bi$ 的共轭为 $a - bi$ |
| 极坐标形式（Polar Form） | 将 $z$ 表示为 $r e^{i\theta}$，而非 $a + bi$，使乘法更容易 |
| 欧拉公式（Euler's Formula） | $e^{i\theta} = \cos\theta + i \sin\theta$，连接指数函数与三角函数 |
| 相量（Phasor） | 表示正弦信号的旋转复数 $e^{i\omega t}$ |
| 单位根（Roots of Unity） | 从 $k = 0$ 到 $N-1$ 时的 $N$ 个复数 $e^{2\pi i k/N}$，即单位圆上等距分布的 $N$ 个点 |
| 离散傅里叶变换（DFT） | 使用单位根，将信号分解为复正弦分量 |
| 旋转位置嵌入（RoPE） | 使用复数乘法在 Transformer 注意力中编码相对位置 |

## 延伸阅读(Ler mais)

- [欧拉公式的直观介绍（Visual Introduction to Euler's Formula）](https://betterexplained.com/articles/intuitive-understanding-of-eulers-formula/)Não é necessário um símbolo pesado para criar um sentido geográfico.
- [Su 等：RoFormer（2021）](https://arxiv.org/abs/2104.09864): propõe o uso de múltiplas rotas de posição embutida
- [Vaswani 等：注意力就是你所需要的一切（Attention Is All You Need，2017）](https://arxiv.org/abs/1706.03762): contendo posição de um transformador original
- [3Blue1Brown：用入门群论理解欧拉公式（Euler's formula with introductory group theory）](https://www.youtube.com/watch?v=mvmuCPvRoWQ):直观解释 $e^{i\pi} = -1$Causas
- [Needham：复分析的可视化方法（Visual Complex Analysis）](https://global.oup.com/academic/product/visual-complex-analysis-9780198534464)O número de melhores apresentações, contendo um rico número de visões
- [Strang：线性代数导论第 10 章（Introduction to Linear Algebra, Ch. 10）](https://math.mit.edu/~gs/linearalgebra/): em linha de números e características valor background
