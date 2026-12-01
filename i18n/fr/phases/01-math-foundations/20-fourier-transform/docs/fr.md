# La transformation de Fourier)

> Chaque signal est une variation de la fréquence.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 01–04 课、第 19 课（复数，Complex Numbers）
**Time:** ~90 分钟

## Objectifs d'apprentissage)

- De la réalisation de la FFT,并与 $O(N \log N)$Le FFT Cooley-Tukey
- 解读频率系数, du signal à la puissance
-  appliquer le calcul de la masse, par FFT
- Générer des décompositions de la fréquence avec Transformer  position de code CNN 卷积层

## 问题背景 (le problème)

L'enregistrement est une série de valeurs de pression mesurées par l'enregistrement du temps, le prix de la bourse est une série de valeurs numériques par rapport au jour, l'image est une série de valeurs de la force de la pixel dans l'espace.

Mais de nombreux modèles sont invisibles dans le domaine du temps. Le temps les cache.

里叶变换 (Fourier Transform) va transformer les données du domaine de temps au domaine de fréquence, diviser le signal en différentes fréquences de la force de chaque rythme.

Ceci est important pour l'apprentissage automatique, car le domaine de la pensée est très important. Le réseau neural convulsif (CNN) exécute le volume, tandis que le volume dans le domaine est le nombre de fois. Le modèle transformateur utilise le code de position pour décomposer la fréquence pour indiquer la position.

## 核心概念 (Le concept)

### Définition du DFT

- Je suis sûr .$N$个样本 $x[0], x[1], \ldots, x[N-1]$,离散里叶变换(Discrete Fourier Transform,DFT) se produit $N$个频率系数 $X[0], X[1], \ldots, X[N-1]$- Le numéro de la liste:

```math
X[k] = \sum_{n=0}^{N-1} x[n] \, e^{-2\pi i k n/N} \qquad \text{for } k = 0, 1, \ldots, N-1
```

Chaque .$X[k]$C'est le nombre de fois.$\lvert X[k] \rvert$avec la fréquence$k$La valeur de la valeur est équivalente à la valeur de la valeur de la valeur.$A$Il est arrivé à la première place.$k$La vraie série de la série est en train de se dérouler.$\lvert X[k] \rvert = AN/2$, par conséquent, à l'exclusion de$N/2$Il est aussi possible de lire la note.$\angle X[k]$Je vous le dis, la fréquence des mouvements de phase.

关键洞见:$e^{-2\pi i k n/N}$        $k$处的旋转相量──DFT 计算信号与 $N$个等间隔频率 个等间隔频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个等频率 个个个等频率 个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个个$k$处含能量,相关值就大;否则接近零──

### Différentes significations de chaque coefficient

**$X[0]$：直流分量（Direct Current Component，DC）。**Il est le même de tous les échantillons, en proportion de la valeur moyenne, qui indique le déviation constante du signal, c'est-à-dire le déviation de zéro fréquence.

```math
X[0] = \sum_{n=0}^{N-1} x[n] \, e^0 = \text{sum of all samples}
```

**$1 \le k \le N/2$ 时的 $X[k]$：正频率。** $X[k]$Indiquer chaque $N$个样本中出现 $k$La fréquence des cycles$k$Le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand, le plus grand.

**$X[N/2]$：奈奎斯特频率（Nyquist Frequency）。**C' est ça .$N$个样本所能表示的最高频率──超过它就会出现混叠),即高频伪装成低频──

**$N/2 < k < N$ 时的 $X[k]$：负频率。**Pour les signaux de valeur réelle,$X[N-k] = \overline{X[k]}$◊ la fréquence négative est l'image de la fréquence correcte, donc des informations utiles se trouvent avant $N/2 + 1$Il y a des gens qui sont là.

### 逆 DFT(Inverse DFT)

逆 DFT selon la fréquence du réconstruction du signal original:

```math
x[n] = \frac{1}{N} \sum_{k=0}^{N-1} X[k] \, e^{2\pi i k n/N} \qquad \text{for } n = 0, 1, \ldots, N-1
```

Par rapport à la DFT à droite, la seule différence est que les indices sont positifs et non négatifs, et plus d'un.$1/N$Il est un facteur de réaction.

En revanche, le DFT peut parfaitement reconstruire le signal, sans perdre de l'information. Vous pouvez transférer le même message de domaine en domaine, sans erreur.

### FFT: faire le calcul rapide)

Définition de DFT  complexité $O(N^2)$Pour le$N$Chaque numéro de sortie, tout le monde.$N$个输入样本求和──$N$= 100 000 fois, besoin $10^{12}$Je vais le faire.

快速里叶变换(Fast Fourier Transform,FFT) $O(N \log N)$計算相同的结果──$N$= 100 000 fois, il faut environ 2 millions de fois de calcul, et non 1 milliard de fois.

Cooley-Tukey 算法 est le plus courant FFT, à travers分治 (Divide and Conquer)

1. Le signal sera décomposé en un échantillon d'indexation par ordre et un échantillon d'indexation par ordre.
2. Retour à la moitié du DFT.
3. Utilisation de la méthode de calcul$e^{-2\pi i k/N}$,合并两个半长 DFT──

```math
\begin{aligned}
X[k] &= E[k] + e^{-2\pi i k/N} \, O[k] && \text{for } k = 0, \ldots, N/2 - 1 \\
X[k + N/2] &= E[k] - e^{-2\pi i k/N} \, O[k] && \text{for } k = 0, \ldots, N/2 - 1 \\[6pt]
\text{where } E &= \text{DFT of even-indexed samples} \\
O &= \text{DFT of odd-indexed samples}
\end{aligned}
```

Pour que chaque couche soit repassée, il faut seulement$O(N)$工作量,递归共有 $\log_2(N)$L'équipe de la$O(N \log N)$Il y a une autre.

```mermaid
graph TD
    subgraph "8 点 FFT（Cooley-Tukey）"
        X["x[0..7]<br/>8 个样本"] -->|"按偶数/奇数索引拆分"| E["偶数： x[0,2,4,6]"]
        X -->|"按偶数/奇数索引拆分"| O["奇数： x[1,3,5,7]"]
        E -->|"4 点 FFT"| EK["E[0..3]"]
        O -->|"4 点 FFT"| OK["O[0..3]"]
        EK -->|"使用旋转因子合并"| XK["X[0..7]"]
        OK -->|"使用旋转因子合并"| XK
    end
    subgraph "复杂度"
        C1["DFT: O(N^2) = 64 次乘法"]
        C2["FFT: O(N log N) = 24 次乘法"]
    end
```

Le système de radix-2 est le plus rapide à réaliser.`dft`En pratique, le signal est généralement ajouté à zéro (zéro) jusqu'à la prochaine 2 de la vitesse de croissance.`numpy.fft`Cette classe de base de données FFT utilise un algorithme mixte pour traiter toute longueur, mais le plus rapide sur la longueur de facteurs de qualité mineurs.

### 频谱分析(Analyse spectrale)

**功率谱（Power Spectrum）**Pour$\lvert X[k] \rvert^2$, c'est-à-dire le carré de chaque fréquence, indiquant l'énergie de chaque fréquence.

**相位谱（Phase Spectrum）**Pour$\angle X[k]$La plupart des tâches d'analyse se concentrent sur le spectre de puissance et négligent le phase.

```math
\begin{aligned}
\text{Power at frequency } k: \quad P[k] &= |X[k]|^2 = \mathop{\mathrm{Re}}(X[k])^2 + \mathop{\mathrm{Im}}(X[k])^2 \\
\text{Phase at frequency } k: \quad \phi[k] &= \mathop{\mathrm{atan2}}(\mathop{\mathrm{Im}}(X[k]), \mathop{\mathrm{Re}}(X[k]))
\end{aligned}
```

### 频率分辨率 (résolution de fréquence)

La fréquence de la DFT dépend du nombre d'échantillons.$N$et taux de participation $f_s$Il y a une autre.

```math
\begin{aligned}
\text{Frequency of bin } k: \quad & f_k = k \cdot f_s / N \\
\text{Frequency resolution:} \quad & \Delta f = f_s / N \\
\text{Maximum frequency:} \quad & f_{\max} = f_s / 2 \quad \text{(Nyquist)}
\end{aligned}
```

Pour distinguer les deux fréquences très proches, il faut plus d'échantillons; pour capturer les fréquences élevées, il faut un taux d'échantillonnage plus élevé.

### Le théorème de la convulsion

C'est l'une des conclusions les plus importantes du traitement des signaux, directement liée à CNN.

**时域中的卷积等价于频域中的逐点乘法。**

```math
\begin{aligned}
& x * h = \text{IFFT}(\text{FFT}(x) \cdot \text{FFT}(h)) \\[4pt]
& \text{where } * \text{ is convolution and } \cdot \text{ is element-wise multiplication}
\end{aligned}
```

L'importance de cette méthode réside dans:

- 长度为 $N$et $M$Les deux signaux sont directement impliqués.$O(NM)$Je vais le faire.
-  Basé sur le FFT $O(N \log N)$:分别变换、相乘、再逆变换──
- Pour le grand volume, le FFT est plus rapide.
- C'est exactement ce que l'on fait dans les grandes émissions.

Attention:DFT  calcul est un cycle de volumes (circulaire) ), signalée première et dernière autour.$N + M - 1$Il est très beau.

```mermaid
graph LR
    subgraph "时域"
        TA["信号 x[n]"] -->|"卷积（慢：O(NM)）"| TC["输出 y[n]"]
        TB["滤波器 h[n]"] -->|"卷积"| TC
    end
    subgraph "频域"
        FA["FFT(x)"] -->|"相乘（快：O(N)）"| FC["FFT(x) * FFT(h)"]
        FB["FFT(h)"] -->|"相乘"| FC
        FC -->|"IFFT"| FD["y[n]"]
    end
    TA -.->|"FFT"| FA
    TB -.->|"FFT"| FB
    FD -.->|"相同结果"| TC
```

### Il y a une fenêtre.

DFT 假设信号具有周期性,把 $N$个样本视为无限重复信号的一个周期――如果信号首尾值不同,边界会出现不连续,表现为虚假的高频成分――这称为频谱泄漏(Spectral Leakage)――

Il est possible de calculer le DFT avant, de faire diminuer progressivement les deux extrémités du signal à zéro, ce qui réduit les fuites.

常见窗函数:

| 窗函数 | 形状 | 主瓣宽度 | 旁瓣电平 | 使用场景 |
|--------|-------|----------------|-----------------|----------|
| 矩形窗（Rectangular） | 平坦，不加窗 | 最窄 | 最高（-13 dB） | 信号在 N 个样本内恰好为整周期 |
| Hann 窗 | 升余弦 | 中等 | 低（-31 dB） | 通用频谱分析 |
| Hamming 窗 | 修正余弦 | 中等 | 更低（-42 dB） | 音频处理、语音分析 |
| Blackman 窗 | 三项余弦 | 宽 | 很低（-58 dB） | 旁瓣抑制至关重要时 |

```math
\begin{aligned}
\text{Hann window:} \quad & w[n] = 0.5 \left(1 - \cos\frac{2\pi n}{N-1}\right) \\
\text{Hamming window:} \quad & w[n] = 0.54 - 0.46 \cos\frac{2\pi n}{N-1}
\end{aligned}
```

Dans le DFT, la fonction fenêtre et le signal par élément sont multipliés par fenêtre:`X = DFT(x * w)`Il y a une autre.

### Propriétés de la DFT

| 性质 | 时域 | 频域 |
|----------|-------------|-----------------|
| 线性性 | $ax + by$ | $aX + bY$ |
| 时移 | $x[n - k]$ | $X[f] e^{-2\pi i f k/N}$ |
| 频移 | $x[n] e^{2\pi i f_0 n/N}$ | $X[f - f_0]$ |
| 卷积 | $x * h$ | $X \cdot H$（逐点） |
| 乘法 | $x \cdot h$（逐点） | $X * H$（循环卷积，缩放 $1/N$） |
| 帕塞瓦尔定理（Parseval's Theorem） | $\sum \lvert x[n] \rvert^2$ | $\frac{1}{N} \sum \lvert X[k] \rvert^2$ |
| 共轭对称性（实输入） | $x[n]$ 为实数 | $X[k] = \overline{X[N-k]}$ |

Le principe de Paséval indique que l'énergie totale des deux domaines est la même.

### Avec la connexion avec les codes positionnels)

Originaire Transformateur 使用正弦位置编码(Codifications positionnelles sinusoïdales):

```math
\begin{aligned}
PE(pos, 2i) &= \sin\left(pos / 10000^{2i/d_{\text{model}}}\right) \\
PE(pos, 2i+1) &= \cos\left(pos / 10000^{2i/d_{\text{model}}}\right)
\end{aligned}
```

Pour chaque dimension$(2i, 2i+1)$Les fréquences sont différentes de la fréquence de vibration. La fréquence est différente de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence de la fréquence.

Les principaux éléments de cette disposition sont les suivants:

- **唯一性：**Il n'y aura pas deux positions avec le même code.
- **数值有界：**Sin 和 cos 始终位于 $[-1, 1]$Il y a une autre.
- **相对位置：**La position$p+k$Le code peut être indiqué pour la position.$p$编码的线性函数──模型可以学会关注相对位置──

### Contact avec CNN (connexion avec les CNN)

En mathématiques, c'est le calcul du volume.

Selon le calcul de volume, il équivaut à:
1. Pour les importations
2. Pour le vol de fusion nucléaire
3. Dans le domaine de la fréquence
4. Pour le résultat faire contre-réciproquement 里叶变换 (transformation inversée de Fourier rapide, IFFT)

标准 CNN 实现采用直接卷积,因为对3x3 小核它更快――但对大核或全局卷积,基于FFT的方法快得多――某些架构, tels que FNet, utilisent FFT 完全替代注意,以$O(N \log N)$Il n'y a pas de$O(N^2)$La complexité atteint un taux de précision compétitif.

### 谱图与短时里叶变换(Spectrogrammes et la transformation de Fourier à court terme)

Une FFT donne la composition de fréquence de l'ensemble du signal, mais ne vous dit pas quand ces fréquences apparaissent.

短时里叶变换 (Short-Time Fourier Transform,STFT) résolve ce problème en calculant FFT sur une fenêtre de signal superposée.

```
STFT 步骤：
1. 选择窗口大小，例如 1024 个样本
2. 选择帧移，例如 256 个样本，即 75% 重叠
3. 对每个窗口位置：
   a. 提取该窗口的信号片段
   b. 应用 Hann/Hamming 窗
   c. 计算 FFT
   d. 将幅度谱存为谱图的一列
```

Le spectre est un modèle d'apprentissage de la fréquence des émissions de musique.

### - Je suis un peu dégoûté.

Si le signal contient plus $f_s/2$(奈奎斯特频率) de composants, à$f_s$Le signal de 100 Hz à 90 Hz ressemble à celui de 10 Hz, il est impossible de distinguer les deux par le seul échantillon.

```
示例：
  真实信号：90 Hz 正弦波
  采样率：100 Hz
  表观频率： 100 - 90 = 10 Hz

  以 100 Hz 采样率对 90 Hz 信号采样得到的样本
  与 10 Hz 信号的样本相同。
  无论用什么数学方法，都无法恢复原始的 90 Hz。
```

Ainsi, le modéliste de conversion analogue à numérique (ADC) contient des modèles qui dépassent la fréquence de transmission.

### 补零 ne fera pas augmenter la résolution

Une erreur courante est que le FFT pré-réplique peut améliorer la fréquence de résolution. La réalité n'est pas la même.

La fréquence réelle et la résolution dépendent du temps d'observation.$T = N / f_s$Il faut faire la différence.$\Delta f$Les deux fréquences, au moins nécessaire $T = 1 / \Delta f$秒的数据── peu importe le nombre de zéro, aucun ne peut modifier cette limite fondamentale──

```figure
fourier-synthesis
```

## 动手实现(Cachez-le)

### 第 1 步: de la réalisation de la FFT à partir de zéro

$O(N^2)$Le DFT est directement réalisé.

```python
import math

class Complex:
    ...

def dft(x):
    N = len(x)
    result = []
    for k in range(N):
        total = Complex(0, 0)
        for n in range(N):
            angle = -2 * math.pi * k * n / N
            w = Complex(math.cos(angle), math.sin(angle))
            xn = x[n] if isinstance(x[n], Complex) else Complex(x[n])
            total = total + xn * w
        result.append(total)
    return result
```

### 第 2 步:逆 DFT(Étapes 2: DFT inverse)

结构 est la même, l'indice est correct, et le nombre est différent.$N$Il y a une autre.

```python
def idft(X):
    N = len(X)
    result = []
    for n in range(N):
        total = Complex(0, 0)
        for k in range(N):
            angle = 2 * math.pi * k * n / N
            w = Complex(math.cos(angle), math.sin(angle))
            total = total + X[k] * w
        result.append(Complex(total.real / N, total.imag / N))
    return result
```

### La première étape est la suivante:

递归 FFT 要求长度为 2 的──按偶数与奇数索引 分分、递归,再用旋转因子合并──

```python
def fft(x):
    N = len(x)
    if N <= 1:
        return [x[0] if isinstance(x[0], Complex) else Complex(x[0])]
    if N % 2 != 0:
        return dft(x)

    even = fft([x[i] for i in range(0, N, 2)])
    odd = fft([x[i] for i in range(1, N, 2)])

    result = [Complex(0)] * N
    for k in range(N // 2):
        angle = -2 * math.pi * k / N
        twiddle = Complex(math.cos(angle), math.sin(angle))
        t = twiddle * odd[k]
        result[k] = even[k] + t
        result[k + N // 2] = even[k] - t
    return result
```

### 第 4 步: fréquence de l'analyse de la fréquence

```python
def power_spectrum(X):
    return [xk.real ** 2 + xk.imag ** 2 for xk in X]

def convolve_fft(x, h):
    N = len(x) + len(h) - 1
    padded_N = 1
    while padded_N < N:
        padded_N *= 2

    x_padded = x + [0.0] * (padded_N - len(x))
    h_padded = h + [0.0] * (padded_N - len(h))

    X = fft(x_padded)
    H = fft(h_padded)

    Y = [xk * hk for xk, hk in zip(X, H)]

    y = idft(Y)
    return [y[n].real for n in range(N)]
```

## 实际应用(Utilisez-le)

实际工作中, utiliser des FFT numpy de C 库支  de haute optimisation

```python
import numpy as np

signal = np.sin(2 * np.pi * 5 * np.arange(256) / 256)
spectrum = np.fft.fft(signal)
freqs = np.fft.fftfreq(256, d=1/256)

power = np.abs(spectrum) ** 2

positive_freqs = freqs[:len(freqs)//2]
positive_power = power[:len(power)//2]
```

Accès à l'analyse des fréquences et des spécificités:

```python
from scipy.signal import windows, stft

window = windows.hann(256)
windowed = signal * window
spectrum = np.fft.fft(windowed)
```

卷积:

```python
from scipy.signal import fftconvolve

result = fftconvolve(signal, kernel, mode='full')
```

谱图:

```python
from scipy.signal import stft

frequencies, times, Zxx = stft(signal, fs=sample_rate, nperseg=256)
spectrogram = np.abs(Zxx) ** 2
```

Le spectre de la structure est un spectre de puissance de la fenêtre du temps, c'est l'entrée de l'entrée du modèle de consommation.

## 交付成果(Envoyez-le)

运行  référencement`code/fourier.py`, générée`outputs/prompt-spectral-analyzer.md`✿TypeScript  version `code/fourier.ts`J'ai écrit le même document.

## 练习(Les exercices)

1. **识别纯音。** Créer un signal d'onde unique à une fréquence inconnue ((1 à 50 Hz) à 128 Hz 采样1秒── utiliser votre fréquence d'identification et d'évaluation de la DFT 再加入标准差别为0.5高的噪音,重复实验── 噪声如何影响频谱?

2. **FFT 与 DFT 对照验证。**C'est une série de chiffres qui se déroulent à la fin de la série.$O(N^2){}$) et FFT. L'essai de toutes les différences de la fréquence est de 1e à 10 en. Mesurer les deux fonctions sur la longueur du signal 256,512,1024,2048 de temps de fonctionnement, en traçant le DFT temps de dépense et le FFT temps de dépense en comparaison.

3. **通过示例验证卷积定理。**创建信号 x = [1, 2, 3, 4, 0, 0, 0, 0] 和波器 h = [1, 1, 1, 0, 0, 0, 0, 0]──用嵌套循环直接计算循环卷积,再通过 FFT 计算,即变换、相乘、逆变换──验证结果相同,再适当补零以计算线性卷积──

4. **加窗效果。**创建频率相近10 Hz和12 Hz 两个正弦波之和,以128 Hz 采样1秒──分别在不加窗、加 Hann 窗、加 Hamming 窗时计算功率谱──哪种窗是最容易区分两个峰的?为什么?

5. **位置编码分析。**生成 d_model = 128、max_pos = 512 的正弦位置编码──对每对位置 $(p_1, p_2)$, calculer le code des points de calcul.$\lvert p_1 - p_2 \rvert$Comment les points changent-ils avec l'augmentation de la distance ?

### 提示(Des conseils)

**练习 1。**En 1 seconde, on a collecté 128 échantillons.$k$号频点即代表 $k$Hz, donc, pour la fréquence du nombre entier, la valeur maximale du point de fréquence 1 à 63 est la fréquence. Veuillez choisir la fréquence du nombre entier Hz.`generate_signal`et `magnitude_spectrum` Après l'ajout du bruit, la valeur de pointe de la vérification est toujours au même point de fréquence, tandis que la valeur de la fréquence restante du point de fréquence a augmenté.

**练习 2。**Utilisez 2  comme longueur, parce que `fft`Il y aura un signal pour la moitié des décompositions.`max(abs(a - b))`◊ Le temps de travail doit être considérablement réduit$N / \log_2 N$- Je suis en train de me faire plaisir.

**练习 3。**Pour le cycle, calculer$n$= 0 、1 和 2 时的$y[n] = \sum_k h[k] x[(n-k) \bmod 8]$,并将前三值与 `convolve_direct`et `convolve_fft`Pour le rapport, la longueur du volume de ligne est de 4 + 3 - 1 = 6, donc vérifiez d'abord si la longueur de 8 est suffisante.

**练习 4。**Utilisation `hann_window`- Je suis là.`hamming_window`- Je suis là.`apply_window`et `power_spectrum`, et statistiquement, le nombre de pics indépendants de 9 à 13 Hz peut être distingué entre 10 Hz et 12 Hz en 1 seconde, et il est donc préférable de ne pas augmenter les vitres.

**练习 5。**Utilisation `positional_encoding(pos, 128)`計算每个编码──比较位置 (0, 10) 与位置 (100, 110) 的点积: les deux valeurs doivent être concordantes dans la gamme d'environ 1e-10 ∞──然后固定一个 $p_1$, dessin de points de collection$\lvert p_1 - p_2 \rvert$La déformation des étoiles

## 关键术语(Conditions clés)

| 术语 | 含义 |
|------|---------------|
| 离散傅里叶变换（Discrete Fourier Transform，DFT） | 将 $N$ 个时域样本转换为 $N$ 个频域系数，每个系数表示与该频率复正弦波的相关程度 |
| 快速傅里叶变换（Fast Fourier Transform，FFT） | 以 $O(N \log N)$ 计算 DFT 的算法。Cooley-Tukey 算法递归拆分偶数/奇数索引 |
| 逆 DFT（Inverse DFT） | 根据频率系数重建时域信号，公式与 DFT 相同，但指数符号反转，并缩放 $1/N$ |
| 频点（Frequency Bin） | DFT 输出中的每个索引 $k$ 表示 $k f_s/N$ Hz，频点就是离散频率槽位 |
| 直流分量（DC Component） | $X[0]$，零频系数，与信号均值成正比 |
| 奈奎斯特频率（Nyquist Frequency） | $f_s/2$，即采样率 $f_s$ 下可表示的最高频率，超过它会混叠 |
| 功率谱（Power Spectrum） | $\lvert X[k] \rvert^2$，每个频率系数模的平方，显示频率间的能量分布 |
| 相位谱（Phase Spectrum） | $\angle X[k]$，每个频率分量的相位偏移，分析中经常忽略 |
| 频谱泄漏（Spectral Leakage） | 把非周期信号视为周期信号所产生的虚假频率成分，可通过加窗减轻 |
| 窗函数（Window Function） | DFT 前应用的渐变衰减函数，如 Hann、Hamming、Blackman，用于减少频谱泄漏 |
| 旋转因子（Twiddle Factor） | 复指数 $e^{-2\pi i k/N}$，用于 FFT 蝶形运算中合并子 DFT |
| 卷积定理（Convolution Theorem） | 时域卷积等于频域逐点乘法，是信号处理与 CNN 的基础 |
| 循环卷积（Circular Convolution） | 信号首尾环绕的卷积，是 DFT 自然计算的卷积 |
| 线性卷积（Linear Convolution） | 不环绕的标准卷积，通过 DFT 前补零实现 |
| 帕塞瓦尔定理（Parseval's Theorem） | 傅里叶变换保持总能量：$\sum \lvert x[n] \rvert^2 = \frac{1}{N} \sum \lvert X[k] \rvert^2$ |
| 混叠（Aliasing） | 因采样率不足，超过奈奎斯特频率的成分表现为较低频率 |

## 延伸阅读(Profondir la lecture)

- [Cooley 与 Tukey：复傅里叶级数的机器计算算法（An Algorithm for the Machine Calculation of Complex Fourier Series，1965）](https://www.ams.org/journals/mcom/1965-19-090/S0025-5718-1965-0178586-1/): modifier le calcul du domaine original FFT 论文
- [3Blue1Brown：傅里叶变换究竟是什么（But what is the Fourier Transform?）](https://www.youtube.com/watch?v=spUNpyF58BY): étoiles de couleur
- [Lee-Thorp 等：FNet，用傅里叶变换混合词元（Mixing Tokens with Fourier Transforms，2021）](https://arxiv.org/abs/2105.03824): dans Transformer 中Use FFT 替代自注意力
- [Smith：科学家和工程师的数字信号处理指南（The Scientist and Engineer's Guide to Digital Signal Processing）](http://www.dspguide.com/): introduction en profondeur à la FFT, à l'analyse des fréquences et à l'analyse des fréquences
- [Vaswani 等：注意力就是你所需要的一切（Attention Is All You Need，2017）](https://arxiv.org/abs/1706.03762): par la fréquence de décomposition de la position de la ligne
- [Radford 等：Whisper（2022）](https://arxiv.org/abs/2212.04356): utiliser le méél谱图 comme indice d'entrée de la reconnaissance du langage
