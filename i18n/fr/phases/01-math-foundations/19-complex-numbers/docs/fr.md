# Numéros complexes pour l'IA)

> La racine carrée de -1 n'est pas fictive. Elle est la clé du domaine de la rotation, de la fréquence et de la moitié du traitement des signaux.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 01–04 课（线性代数、微积分）
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- Dans le même ordre d'idée, le nombre de transactions est multiplié par le nombre de transactions:
- 应用欧拉公式, dans le référencement entre la fonction de référencement et la fonction de triangle
- Utilisation de la réaction
- 解释复数旋转如何支 Transformer 中的 RoPE 与正弦位置编码

## 问题背景 (le problème)

Tu vas voir que tout est en train de changer.`i`Regardez le code de la position du transformateur, vous verrez les différentes fréquences.`sin`et `cos`En lisant les données de calcul quantique, vous découvrirez que tout est exprimé par l'espace quantique.

Le nombre de fois semble abstrait. Établie sur la racine carrée de -1 , elle semble être une simple technique mathématique. Mais ce n'est pas une technique, mais le langage naturel de la rotation et de la vibration.

Je ne comprends pas le nombre de fois, je ne comprends pas le nombre de fois, je ne comprends pas le nombre de fois, je ne comprends pas le nombre de fois, je ne comprends pas le nombre de fois, je ne comprends pas le nombre de fois, je ne comprends pas le nombre de fois, je ne comprends pas le nombre de fois, je ne comprends pas le nombre de fois, je ne comprends pas le nombre de fois, je ne comprends pas le nombre de fois, je ne comprends pas le nombre de fois, je ne comprends pas le nombre de fois, je ne comprends pas le nombre de fois, je ne comprends pas le nombre de fois, je ne comprends pas le nombre de fois, je ne comprends pas le nombre de fois, je ne comprends pas le nombre de fois, je ne comprends pas le nombre de fois, je ne comprends pas le nombre de fois, je ne comprends pas le nombre de fois, je ne comprends pas le nombre de fois, je ne comprends pas le nombre de fois, je ne comprends pas le nombre de fois, je ne comprends pas le nombre de fois, je ne comprends pas le nombre de fois, je sais pas le nombre de fois, je sais le nombre de fois, je sais le nombre de fois, je sais le nombre de fois, je sais le nombre de fois, je sais le nombre de fois, je sais le nombre de fois, je sais le nombre de fois, je sais le nombre de fois, je sais le nombre de fois, je sais le nombre de fois, je sais le nombre de fois, je sais le nombre de fois, je sais le nombre de fois, je sais le nombre de fois, je sais le nombre de fois, je sais le nombre de fois, je sais le nombre de fois où je sais, le nombre de fois où je sais, le nombre de fois où je sais, le nombre de fois où je suis le nombre de fois où je suis le plus.

Ce cours est basé sur le calcul de complexité, en le reliant à la géographie, et il montre clairement la position de complexité dans l'apprentissage automatique.

## 核心概念 (Le concept)

### Qu'est-ce qu'un nombre complexe ?

Numéro complexe) ont deux parties: partie réelle) et partie imaginaire)

```
z = a + bi

其中：
  a 为实部
  b 为虚部
  i 为虚数单位，定义为 i^2 = -1
```

                                                                                                                                                                                                                                                              

### 复数运算 (arithmétique complexe)

**加法。**Il y a aussi le fait de faire des choses.

```math
\begin{aligned}
(a + bi) + (c + di) &= (a + c) + (b + d)i \\[4pt]
\text{Example: } (3 + 2i) + (1 + 4i) &= 4 + 6i
\end{aligned}
```

**乘法。**Utilisation de la loi de distribution,并记住 $i^2 = -1$Il y a une autre.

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

**共轭（Conjugate）。**Pour le faire.

```math
\text{conjugate of } (a + bi) = a - bi
```

Le nombre de fois et le nombre de fois est toujours un nombre réel:

```math
(a + bi)(a - bi) = a^2 + b^2
```

**除法。**分子和分母同时乘以分母的共──

```math
\frac{a + bi}{c + di} = \frac{(a + bi)(c - di)}{c^2 + d^2}
```

Ainsi, la partie vicieuse de la partition disparaît, obtenant une forme complète de multiples.

### Le plan complexe)

Le plan complexe (plan complexe) sera chaque plan de projection en deux dimensions.

```
z = 3 + 2i  对应点 (3, 2)
z = -1 + 0i 对应点 (-1, 0) 位于实轴上
z = 0 + 4i  对应点 (0, 4) 位于虚轴上
```

Le nombre de complexes est un point, mais aussi un volume issu du point d'origine.

### 极坐标形式 (forme polaire)

On peut utiliser n'importe quel point de la planche pour décrire la distance du point d'origine, ainsi que l'angle de direction droite de l'axe réel par rapport à lui.

```math
\begin{aligned}
z &= r (\cos\theta + i \sin\theta) \\[4pt]
\text{where: } r &= |z| = \sqrt{a^2 + b^2} \quad \text{(magnitude, or modulus)} \\
\theta &= \mathop{\mathrm{atan2}}(b, a) \quad \text{(phase, or argument)}
\end{aligned}
```

Directement$(a + bi)$适合加法,极坐标形式 $(r, \theta)$Il est un peu plus facile de le faire.

**极坐标形式下的乘法。**幅值相乘, angle相加──

```math
\begin{aligned}
z_1 &= r_1 e^{i\theta_1} \\
z_2 &= r_2 e^{i\theta_2} \\[4pt]
z_1 z_2 &= (r_1 r_2) \, e^{i(\theta_1 + \theta_2)}
\end{aligned}
```

C'est pourquoi le nombre de fois est très approprié pour décrire le rotation.

### 欧拉公式(La formule d'Euler)

欧拉公式(La formule d'Euler) 连接复指数与三角函数:

```math
e^{i\theta} = \cos\theta + i \sin\theta
```

C'est la formule la plus importante de la classe.$\theta = \pi$时:

```math
\begin{aligned}
e^{i\pi} &= \cos\pi + i \sin\pi = -1 + 0i = -1 \\[4pt]
\text{Therefore: } e^{i\pi} + 1 &= 0
\end{aligned}
```

五个基本常数 (en anglais seulement)$e$- Je suis là.$i$- Je suis là.$\pi$、1、0) sont connectés à un égal

### 欧拉公式为何对机器学习重要(Pourquoi la formule d'Euler est importante pour le ML)

欧拉公式表示, avec $\theta$- Les changements$e^{i\theta}$Dans le même temps,$\theta = 0$时位于 $(1, 0)$Le dépôt de la commission$\theta = \pi/2$时位于 $(0, 1)$Le dépôt de la commission$\theta = \pi$时位于 $(-1, 0)$Le dépôt de la commission$\theta = 3\pi/2$时位于 $(0, -1)$完整旋转一周对应 $\theta = 2\pi$Il y a une autre.

Cela signifie que le référentiel est rotatif, tandis que le rotatif est omniprésent dans le traitement des signaux et l'apprentissage automatique.

### Avec un lien avec le 2D)

Le nombre de fois$(x + yi)$- Je suis là .$e^{i\theta}$, équivaut à la mise en scène .$(x, y)$绕原点旋转 $\theta$- Je suis là.

```math
\begin{aligned}
&\text{Rotation via complex multiplication:} \\
&\quad (x + yi)(\cos\theta + i \sin\theta) = (x \cos\theta - y \sin\theta) + (x \sin\theta + y \cos\theta)i \\[8pt]
&\text{Rotation via matrix multiplication:} \\
&\quad \begin{bmatrix} \cos\theta & -\sin\theta \\ \sin\theta & \cos\theta \end{bmatrix} \begin{bmatrix} x \\ y \end{bmatrix} = \begin{bmatrix} x \cos\theta - y \sin\theta \\ x \sin\theta + y \cos\theta \end{bmatrix}
\end{aligned}
```

Le résultat est le même. Le nombre de fois est le même.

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

### 相量与旋转信号(Phasors et signaux tournants)

复指数  référencement$e^{i\omega t}$Indiquer à la fréquence$\omega$绕单位圆旋的点──随随$t$Il y a une grande différence entre les deux.

Ce tour de point est en fait une partie de la$\cos(\omega t)$,虚部为 $\sin(\omega t)$正弦信号就是 la projection du nombre de rotations.

```math
\begin{aligned}
e^{i\omega t} &= \cos(\omega t) + i \sin(\omega t) \\[4pt]
\text{Real part: } & \cos(\omega t) \quad \text{-- a cosine wave} \\
\text{Imaginary part: } & \sin(\omega t) \quad \text{-- a sine wave}
\end{aligned}
```

C'est la phase de l'échelle de l'échelle. Vous n'avez pas besoin de suivre les ondes de l'échelle de l'échelle de l'échelle de l'échelle.

### 单位根(Récines de l'unité)

$N$La racine de l'unité est l'unité de la distribution.$N$个点:

```math
w_k = e^{2\pi i k/N} \quad \text{for } k = 0, 1, 2, \ldots, N-1
```

$N = 4$时,单位根为 $1, i, -1, -i$, à la suite de quatre directions droites.
$N = 8$时, en dehors des quatre directions droites, il y a aussi quatre directions droites.

L'unité de base est la base de la dispersion.$N$个等间隔频率分量.

### Avec DFT (contact avec le DFT)

 signal $x[0], x[1], \ldots, x[N-1]$Les échanges de données sont:

```math
X[k] = \sum_{n=0}^{N-1} x[n] \, e^{-2\pi i k n/N}
```

Chaque .$X[k]$衡量信号与第 $k$个单位根,即频率 $k$La fréquence de la réaction de la bande est de 5 à 10 degrés.$N$个旋转相量,并给出每个相量的幅值和相位──

### Pourquoi je ne suis pas fictionnelle ?

虚数一词是历史偶然──Descartes l'utilisait à l'origine pour exprimer une vision légère──mais $i$Il n'y a pas de différence entre les personnes qui ont refusé d'accepter le nombre négatif plus fictif.

Il est plus utile de comprendre:$i$C'est un calcul à 90 degrés.$i$, on tourne 90° à l' axe; encore une fois$i$(即 $i^2$), tourne à nouveau à 90°, alors qu'il se dirige vers le côté négatif.$i^2 = -1$La raison... ce n'est pas mystérieux, il y a seulement deux quarts de rotation qui se compose d'une demi-rotation.

Il explique pourquoi le nombre de fois est répandu dans le domaine de l'ingénierie. Tout objet rotatif, tel que les ondes électromagnétiques, les états quantiques, les ondes de signal et le code de position, peut être décrit en nombre de fois.

### 复指数与三角函数(Exponentiels complexes contre fonctions trigonométriques)

Avant l'émergence de l'Europe, les ingénieurs ont écrit des signaux.$A \cos(\omega t + \phi)$, parmi lesquels $A$Pour la promotion,$\omega$Pour la fréquence,$\phi$Pour les deux phases différentes, il faut utiliser un équivalent de trois angles.

Utilisation de l'indice de réaction$A e^{i(\omega t + \phi)}$◊ Deux signaux de plus sont deux nombres de plus; ◊ multiplication ◊ modulation) est un mode de plus ◊ angle de plus; ◊ déplacement en plus d'un angle de plus; ◊ déplacement en plus de la quantité de plus ◊

Le processus de traitement de signaux est devenu plus simple en raison de l'expression mathématique.

### Avec Transformer (connexion à des transformateurs)

**正弦位置编码（Sinusoidal Positional Encodings）**, du premier Transformer 论文:

```math
\begin{aligned}
PE(pos, 2i) &= \sin\left(pos / 10000^{2i/d}\right) \\
PE(pos, 2i+1) &= \cos\left(pos / 10000^{2i/d}\right)
\end{aligned}
```

Chaque fréquence est codée pour un emplacement à une résolution différente. La variation de basse fréquence est lente, indiquant une position de grosseur; la variation de haute fréquence est rapide, indiquant une position de petitseur.

**旋转位置嵌入（RoPE）**En outre, il est évident que la position relative du torsion est transformée en angle de rotation.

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

## 动手实现(Cachez-le)

### 第 1 步: classe complexe 类(Étapes 1: classe complexe)

构建 Complex 复数类, supporting算术运算、模、相位, ainsi que la transformation entre forme de positionnement direct et forme de positionnement polar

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

### 第 2 步:极坐标转换与欧拉公式(Étapes 2: Conversion polaire et formule d'Euler)

```python
def to_polar(z):
    return z.magnitude(), z.phase()

def from_polar(r, theta):
    return Complex(r * math.cos(theta), r * math.sin(theta))

def euler(theta):
    return Complex(math.cos(theta), math.sin(theta))
```

验证:`euler(theta).magnitude()`应始终为 1.0;`euler(0)`应得到 (1, 0);`euler(pi)`应得到 (-1, 0)

### 第 3 步:旋转(Étapes 3: Rotation)

Je vais le faire .$(x, y)$旋转 $\theta$角, il suffit d'une fois de plus:

```python
point = Complex(3, 4)
rotated = point * euler(math.pi / 4)
```

模保持不变, seulement l'angle change.

### 第 4 步: avec le nombre de opérations pour réaliser la DFT (étape 4: DFT en arithmétique complexe)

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

C' est ça .$O(N^2)$Pour chaque sortie.$X[k]$C'est le signal de l'échantillon multiplié par le total de l'unité de base.

### 第 5 步:逆 DFT(Étapes 5: DFT inverse)

En revanche, le DFT doit être modifié en fonction du spectre de fréquence pour reconstruire le signal original.$N$Il y a une autre.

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

Ceci a permis de réaliser une reconstruction parfaite.

### 第 6 步:单位根(Étapes 6: Racines de l'unité)

```python
def roots_of_unity(N):
    return [euler(2 * math.pi * k / N) for k in range(N)]
```

验证 Deux qualités:
- Chaque racine est bien pour 1.
- Tout le monde$N$个根的和为零, car elles se résistent mutuellement par leur homogénéité.

C'est ce qui rend le DFT réel.

## 实际应用(Utilisez-le)

Python                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `j`Indiquer le nombre d'unités.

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

Pour le nombre, numpy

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

## 交付成果(Envoyez-le)

运行  référencement`code/complex_numbers.py`Ou `npx tsx code/complex_numbers.ts`, générée`outputs/skill-complex-arithmetic.md`Il y a une autre.

## 练习(Les exercices)

1. **手算复数。**计算 $(2 + 3i)(4 - i)$,并用代码验证──然后计算 $(5 + 2i) / (1 - 3i)$ Dans le tableau de réaction, on peut voir si le processus de multiplication a fait le tour et l'agrandissement du premier nombre

2. **旋转序列。**À partir de l' étage$(1, 0)$開始,连续乘以 $e^{i\pi/6}$12 fois. Après 12 fois, je reviens.$(1, 0)$ Imprimer les coordonnées de chaque étape, confirmant qu'elles sont en forme de 12 côtés 

3. **已知信号的 DFT。** Création $\sin(2\pi \cdot 3t)$Avec $0.5 \sin(2\pi \cdot 7t)$之和的信号,在32个点采样――运行你的DFT,验证幅度谱在频率3和7处有峰,且频率7处的峰高为频率3处的一半――

4. **单位根可视化。**計算 8 fois unité root, validation de leurs et pour zéro.$e^{2\pi i/8}$Tu as une racine.

5. **与旋转矩阵等价。**Pour 10 angles et 10 points de rotation, le résultat est le même que pour les deux fois de rotation de la matrice.

### 提示(Des conseils)

**练习 1。**Utilisation $i^2 = -1$展开乘积, puis par le biais de molécules$1 + 3i$计算除法。用 `Complex(2, 3) * Complex(4, -1)`检查乘积:其 `magnitude()`Il faut égaler le multiplicateur de deux modèles, et`phase()`Il faut égaler deux phases et y'a deux phases.

**练习 2。**Utilisation `euler(math.pi / 6)`构建步进旋转并连乘 12次──每步都检查模模保持为 1 且角增加 30 度──最终点必须落在距离 (1, 0) 约1e-12的范围内──

**练习 3。**- Je veux le faire .$t = n/32$构建时间点并调用 `dft`◊ seulement observer la boîte de fréquence de 0 à 15, car la moitié supérieure est l'image de l'image.$A$La première est la première.$k$号频率箱的幅值为 $AN/2$, donc la fréquence du 3ème numéro est d'environ 16, le 7ème numéro est d'environ 8.

**练习 4。**调用 `roots_of_unity(8)`Il faut approcher 0 pour chaque racine, chaque racine étant supprimée avant une racine, chaque résultat est égal à`euler(2 * math.pi / 8)`Il y a une autre.

**练习 5。**旋转矩阵为 [cos t, -sin t], [sin t, cos t]]──对每个角度和点计算 `euler(t) * Complex(x, y)`Et le nombre de fois, puis enregistrer le plus grand décalage absolu.$10^{-15}$Il y a une autre.

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [欧拉公式的直观介绍（Visual Introduction to Euler's Formula）](https://betterexplained.com/articles/intuitive-understanding-of-eulers-formula/): sans avoir besoin de symboles lourds
- [Su 等：RoFormer（2021）](https://arxiv.org/abs/2104.09864): proposer des travaux intégrés à l'aide de plusieurs rotations
- [Vaswani 等：注意力就是你所需要的一切（Attention Is All You Need，2017）](https://arxiv.org/abs/1706.03762): contenant une position de transformer original
- [3Blue1Brown：用入门群论理解欧拉公式（Euler's formula with introductory group theory）](https://www.youtube.com/watch?v=mvmuCPvRoWQ): direct$e^{i\pi} = -1$Les causes
- [Needham：复分析的可视化方法（Visual Complex Analysis）](https://global.oup.com/academic/product/visual-complex-analysis-9780198534464)Le nombre de plus beaux exposés, contenant de riches exposés
- [Strang：线性代数导论第 10 章（Introduction to Linear Algebra, Ch. 10）](https://math.mit.edu/~gs/linearalgebra/): dans le contexte du nombre et des caractéristiques
