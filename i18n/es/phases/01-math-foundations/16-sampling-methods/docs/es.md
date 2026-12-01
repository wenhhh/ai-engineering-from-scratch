# 采样方法(Métodos de muestreo)

> 采样是AI 探索可能性空间的方式──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 06-07 课（概率、贝叶斯定理，Probability, Bayes' Theorem）
**Time:** ~120 分钟

## 学习目标 (Objetivos de aprendizaje)

- Sólo utilizar el número de la proporción, desde el cero para lograr la función de distribución de acumulación inversa, rechazar la muestra y la importancia de la muestra
- Por ejemplo, el término "tón" se refiere a la estructura de la temperatura.
- 解释重参数化技巧(Reparameterization Trick), y por qué hace que los cambios en el código de máquina de transmisión inversa puedan atravesar la operación de la toma
- 运行 Metropolis-Hastings 马尔可夫链蒙特卡洛(Markov Chain Monte Carlo,MCMC), desde el objetivo de la desintegración

## 问题(El problema)

语言模型处理完提示词(Prompt), producir una que contenga 50.000 个逻辑值(Logits) de向量, cada palabra en el vocabulario se debe a uno.

Si la probabilidad general de elección es la mayor de los términos, cada respuesta es igual, pero la única es la misma. Si la media es la opción, la salida se convierte en un código de desorden. La respuesta se encuentra entre dos extremos, y el concreto está en el control de la toma.

采样不仅用于文本生成──强化学习(Reinforcement Learning,RL) 通过采样轨迹估计策略梯度──变分自编码器──变分自编码器(Variational Autoencoder,VAE) 通过采样从学习到的分布中采样,并让反向传播穿越随机性,从而学习潜在表示──扩散模型──Diffusion Model) 通过采样噪声并代去噪音生成图像──蒙特卡洛方法──Monte Carlo Methods) 估计没有闭式解的积分──MCMC 算法探索无法举举高维后验分布──

Cada sistema de IA generado es un sistema de captación. La estrategia de captación determina la calidad, la diversidad y la capacidad de control de la producción.

## 核心概念 (El concepto)

### 采样为何重要 (por qué importa la toma de muestras)

En el aprendizaje artificial y de máquinas, el aprendizaje automático (ML) asume cuatro roles básicos:

**生成（Generation）。**语言模型、扩散模型和生成对抗网络 (GAN) 采样通过采样产生输出──采样算法直接控制创造性、连贯性与多样性──温度、top-k 和核采样是工程师每天调整的参数──采样算法直接控制创造性、连贯性与多样性──温度、top-k 和核采样是工程师每天调整的参数──采样算法直接控制创造性、连贯性与多样性──温度、top-k 和核采样是工程师每天调整的参数──采样算法是采样的每天调整的参数──采样算法是采样算法的直接控制创造性、连贯性与多样性──温度、top-k 和核采样是工程师每天调整的参数──采样的每天调整的参数──采样算法是采样的采样算法的直接控制的采样算法的直接控制的采样方式.

**训练（Training）。**随机梯度下降(Stochastic Gradient Descent,SGD)采样小批次──随机失活──Dropout)采样需要停用神经元──数据增强──Data Augmentation)采样随机变换──重要性采样 (Importance Sampling) 采样重赋权,以降低强化学习──PPO、TRPO) 采样方方差──

**估计（Estimation）。**Muchas de las cantidades en el aprendizaje automático no tienen una solución cerrada, por ejemplo, la expectativa de pérdida en la distribución de datos, el modelo de energía, la función de distribución del modelo basado en energía, la inferencia bayesiana, la estimación de Monte Carlo, a través de la muestra, se aproxima a la media a estas cantidades.

**探索（Exploration）。**El MCMC 算法探索贝叶斯推断中的后验分布──进化策略──Evolutionary Strategies) 采样参数扰动──普森采样──Thompson Sampling) 在多臂老虎机问题中平衡探索与利用──

El reto central es: sólo puedes tomar directamente de la distribución simple a la distribución normal.

### 均随机采样(Muestreo aleatorio uniforme)

Cada tipo de método de selección se inicia desde aquí.$[0, 1)$內值, de los cuales cada uno de los等长子区间 tiene la misma probabilidad.

```text
U ~ Uniform(0, 1)

P(a <= U <= b) = b - a    for 0 <= a <= b <= 1

性质：
  E[U] = 0.5
  Var(U) = 1/12
```

Para que$n$个元素的离散集合中均采样, generada $U$Y regresó.$\lfloor n U \rfloor$ Deben ser de la continuidad$[a, b]$En la actualidad, el número de personas que han recibido la ayuda es de aproximadamente un millón de personas.$a + (b - a) U$¿Qué es eso?

关键洞见: 单个均随机数所包含的随机性,恰好足以产生任意分布的一个样本──在于找到正确的变化──

### 逆累积分布函数法与逆变换采样(Método CDF inverso (muestreo de transformación inversa))

累积分布函数 (CDF) se ejecutará en la probabilidad:

```text
F(x) = P(X <= x)

性质：
  F 单调不减
  F(-inf) = 0
  F(+inf) = 1
  F 将实数轴映射到 [0, 1]
```

逆 CDF 将概率映射回数值──如果$U \sim \text{Uniform}(0, 1)$Entonces ...$X = F^{-1}(U)$En su cumplimiento de la distribución de objetivos.

```text
算法：
  1. 生成 u ~ Uniform(0, 1)
  2. 返回 F_inverse(u)

原理：
  P(X <= x) = P(F_inverse(U) <= x) = P(U <= F(x)) = F(x)
```

**指数分布示例：**

```text
PDF: f(x) = lambda * exp(-lambda * x),   x >= 0
CDF: F(x) = 1 - exp(-lambda * x)

由 F(x) = u 解出 x：
  u = 1 - exp(-lambda * x)
  exp(-lambda * x) = 1 - u
  x = -ln(1 - u) / lambda

由于 (1 - U) 与 U 具有相同分布：
  x = -ln(u) / lambda
```

¿ Qué es eso ?$F^{-1}$En la expresión de cierre, este método es muy aplicable. La distribución normal no se cierra en contra de CDF, por lo que se necesitan otros métodos, como Box-Muller o la aproximación de valores.

**离散版本：**Para la distribución dispersada, mediante la acumulación de CDF, se genera$U$, re-descubrir acumulado y la primera vez que superó$U$Es la segunda clase.`sample_categorical`El trabajo de la empresa.

### 拒绝采样(Muestreo de rechazo)

无法求逆 CDF, pero puede calcular objetivos de la función de densidad de la probabilidad, aunque sólo se sabe la diferencia de la forma de un factor de la constante, también se puede utilizar rechazar la muestra.

```text
目标分布：p(x)（可以求值，可能未归一化）
提议分布：q(x)（可以从中采样）
界：M，使所有 x 都满足 p(x) <= M * q(x)

算法：
  1. 采样 x ~ q(x)
  2. 采样 u ~ Uniform(0, 1)
  3. 如果 u < p(x) / (M * q(x))，接受 x
  4. 否则拒绝，返回第 1 步

接受率 = Z/M，其中 Z 是 p(x) 的积分
                （当 p 已归一化时 Z = 1，因此接受率为 1/M）
```

界   $M$越紧, 接受率越高──在低维(1-3 维) 中,拒绝采样效果很好──在高维中, la mayor parte del espacio de propuestas fue rechazado, la tasa de aceptación bajó──这是拒绝采样维度灾难(Curse of Dimensionality)──

**示例：从截断正态分布中采样。**En el sector de la distribución de la oferta$M$Por el valor máximo de PDF en estado normal.

**示例：从半圆中采样。**En el rectángulo exterior, la proporción de la propuesta es aceptada si el punto se encuentra en medio círculo.$\pi$: tasa de aceptación igual a la superficie $\pi/4$¿Qué es eso?

### 重要性采样 (Importancia de la muestreo)

A veces no necesitas un objetivo distribuido .$p(x)$Es un ejemplo, sino que necesita una estimación.$p(x)$Espere, y la mano tiene otra distribución.$q(x)$El modelo.

```text
目标：估计 E_p[f(x)] = integral of f(x) * p(x) dx

改写：
  E_p[f(x)] = integral of f(x) * (p(x)/q(x)) * q(x) dx
            = E_q[f(x) * w(x)]

其中 w(x) = p(x) / q(x) 为重要性权重。

估计量：
  E_p[f(x)] ~ (1/N) * sum(f(x_i) * w(x_i))    where x_i ~ q(x)
```

Esto es esencial en el aprendizaje de la fuerza. En la optimización de estrategias de fin de semana, en la optimización de políticas próximas, en la OPP, se utiliza la estrategia antigua.$\pi_{\text{old}}$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\pi_{\text{new}}$◊ importancia$\pi_{\text{new}}(a \mid s) / \pi_{\text{old}}(a \mid s)$ PPO   Cortar estos derechos, evitar que las nuevas estrategias se desvíen de las viejas estrategias demasiado lejos 

La importancia de la evaluación depende de la diferencia entre los diferentes tipos de datos.$q$Con$p$Hay mucho parecido.$q$Con$p$差异很大,少数样本得到巨重并主导估计──自归化重要性采样 (self-normalized importance sampling) 通过除以重量总和来减轻这个问题:

```math
\mathbb{E}_p[f(x)] \approx \frac{\sum_i w_i \, f(x_i)}{\sum_i w_i}
```

### 蒙特卡洛估计 (estimación de Monte Carlo)

蒙特卡洛 estimación a través de la obtención de un tamaño aproximado de la muestra de la medida, la Ley de los Grandes Números (Ley de los Grandes Números) garantiza su recepción.

```text
目标：估计定义域 D 上的 I = integral of g(x) dx

方法：
  1. 从 D 中均匀采样 x_1, ..., x_N
  2. I ~ (Volume of D / N) * sum(g(x_i))

误差：O(1 / sqrt(N))，与维数无关
```

El error de la etapa con el número no tiene relación. Por lo tanto, en el espacio de alto tamaño de la red de la cantidad de datos, el método de Monte Carlo ocupa el lugar dominante.

**估计 pi：**

```text
从 [-1, 1] x [-1, 1] 中均匀采样 (x, y)
统计落在单位圆内的点数：x^2 + y^2 <= 1
pi ~ 4 * (count inside) / (total count)
```

**估计期望：**

```text
E[f(X)] ~ (1/N) * sum(f(x_i))    where x_i ~ p(x)

样本均值收敛到真实期望。
估计量方差 = Var(f(X)) / N
```

### 马尔可夫链蒙特卡洛:Metropoles-Hastings(Markov Chain Monte Carlo (MCMC): Metrópolis-Hastings)

MCMC 构建一条平稳分布 (distribución estacionaria) 为目标分布 $p(x)$Después de haber pasado por muchos pasos, el modelo de la cadena es casi de origen.$p(x)$¿Qué es eso?

```text
目标：p(x)（已知到一个归一化常数）
提议：q(x'|x)（给定当前状态时，如何提议下一个状态）

Metropolis-Hastings 算法：
  1. 从某个 x_0 开始
  2. 对 t = 1, 2, ..., T：
     a. 提议 x' ~ q(x'|x_t)
     b. 计算接受比：
        alpha = [p(x') * q(x_t|x')] / [p(x_t) * q(x'|x_t)]
     c. 以概率 min(1, alpha) 接受：
        - 如果 u < alpha（u ~ Uniform(0,1)）：x_{t+1} = x'
        - 否则：x_{t+1} = x_t
  3. 丢弃前 B 个样本（预热）
  4. 返回其余样本
```

Sobre la propuesta$(q(x' \mid x) = q(x \mid x'))$, por valor simplificado$p(x')/p(x)$Ese es el algoritmo original de Metropolis.

**原理。**接受规则保证细致平衡(Detailed Balance): está en el equilibrio$x$No se movió hasta$x'$La probabilidad de que el$x'$No se movió hasta$x$La probabilidad de equilibrio es la probabilidad de equilibrio.$p(x)$Es la distribución estable de la cadena.

**实践注意事项：**
- 预热(Incensura): dejar la cadena para alcanzar el equilibrio
- 抽稀(Denaza): cada $k$个样本保留一个, para reducir su relación
- 提议尺度:过小则链移动缓慢(tasa de aceptación高、探索慢);过大则大部分提议被拒绝(tasa de aceptación baja、停在原地)
- La mejor tasa de aceptación del Consejo Superior de la UE es de aproximadamente 0,234

### 吉布斯采样(Gibbs Muestras)

El modelo de Gibbs es un ejemplo especial de MCMC de distribución de múltiples variables. No propone una sola vez el movimiento de todas las dimensiones, sino que cada vez actualiza una variación de la distribución de condiciones.

```text
目标：p(x_1, x_2, ..., x_d)

算法：
  每次迭代 t：
    采样 x_1^{t+1} ~ p(x_1 | x_2^t, x_3^t, ..., x_d^t)
    采样 x_2^{t+1} ~ p(x_2 | x_1^{t+1}, x_3^t, ..., x_d^t)
    ...
    采样 x_d^{t+1} ~ p(x_d | x_1^{t+1}, x_2^{t+1}, ..., x_{d-1}^{t+1})
```

El modelo de trabajo requiere que se distribuya de cada condición.$p(x_i \mid x_{-i})$En muchos modelos, esto es muy directo:
- 贝叶斯网络(Bayesian Network): condiciones distribuidas por la estructura obtenida
- Misión de la mezcla gaussiana: condiciones de distribución
- 伊辛模型(Ising Model): cada una de las condiciones de la rotación se distribuye sólo dependiendo de sus vecinos

̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇                                                                                                                                                                                                                                                                          

**局限。**Cuando las variaciones están muy relacionadas, la mezcla se hace más lenta, ya que una sola vez se actualiza una variable, no se puede mover en gran medida en la dirección de la distribución.

### 温度采样:用于大语言模型(Muestreo de temperatura (Uso en LLM))

语言模型为词表中的每个词元输出逻辑值 $z_1, \ldots, z_V$✿Softmax 将其转换为概率──温度(temperatura) en softmax 前重新缩缩逻辑值:

```text
p_i = exp(z_i / T) / sum(exp(z_j / T))

T = 1.0: 标准 softmax（原始分布）
T -> 0:  argmax（确定性，总选逻辑值最高的词元）
T -> inf: 均匀（所有词元等概率）
T < 1.0: 使分布更尖锐（更有把握、多样性更低）
T > 1.0: 使分布更平坦（把握更低、多样性更高）
```

**原理。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $T < 1$¿Cuál es la diferencia entre ellos?$z_1 = 2$且 $z_2 = 1$, excepto$T = 0.5$后得到 $z_1/T = 4$Y $z_2/T = 2$, la diferencia es mayor. A través de la suavidad, los valores lógicos más altos obtendrán una mayor proporción de probabilidad.

**实践中：**
- $T = 0.0$:贪心解码(Greedy Decoding), más adaptado a la realidad
- $T = 0.3\text{-}0.7$:略具创造性, adaptado a la generación de código
- $T = 0.7\text{-}1.0$: más equilibrado, adaptado al diálogo general
- $T = 1.0\text{-}1.5$: creaciones, escrituras, cabeza de cabeza
- $T > 1.5$Cada vez más, muy poco útil.

温度 no cambia qué palabras pueden ser seleccionadas, sino que cambia la distribución a la probabilidad de calidad de cada palabra.

### Top-k 采样(Top-k Muestras)

El top-k 采样将候选集限为概率最高的 $k$个词元,再归归一化,并从这个受限集合中采样.

```text
算法：
  1. 计算全部 V 个词元的 softmax 概率
  2. 按概率对词元降序排序
  3. 只保留前 k 个词元
  4. 重新归一化：p_i' = p_i / sum(p_j for j in top-k)
  5. 从重新归一化的分布中采样

k = 1:  贪心解码
k = V:  不过滤（标准采样）
k = 40: 典型设置，移除不太可能出现的词元长尾
```

Top-k 防止模型选中词表分布长尾中极不可能的词元(错字、无意义内容) ⋅ el problema está en ⋅$k$固定,不随上下文变化──模型很有把握时(一个词元概率是95%),$k = 40$仍允许 39 个备选项──模型不确定时(概率分散在 1000 个词元上),$k = 40$También excluiremos las opciones razonables.

### Top-p 核采样(Top-p (núcleo) Muestreo)

Top-p 采样动态调整候选集合大小──. no retiene un número fijo de palabras, sino que mantiene la probabilidad acumulada superior $p$La colección de palabras mínimas.

```text
算法：
  1. 计算全部 V 个词元的 softmax 概率
  2. 按概率对词元降序排序
  3. 找到使前 k 个概率之和 >= p 的最小 k
  4. 只保留这 k 个词元
  5. 重新归一化并采样

p = 0.9:  保留覆盖 90% 概率质量的词元
p = 1.0:  不过滤
p = 0.1:  限制很强，接近贪心
```

模型有把握时,核采样 (Nucleus Sampling) sólo conserva un pequeño número de palabras (可能 2-3 个);模型不确定时,则保留很多 (可能 200 个) ;; este comportamiento de adaptación hace que la toma de núcleos suele ser mejor que el top-k 生成文本──

**常见组合：**
- 温度 0.7 + top-p 0.9: buena configuración general
- 温度 0.0(贪心): más adecuado para la tarea de determinación
- 温度 1.0 + top-k 50:Fan 等人(2018) original论文设置

Top-k con top-p se puede combinar, primero aplicar top-k, luego aplicar el resto del conjunto de aplicaciones top-p。

### Técnicas de peso: se utilizan para cambiar de código

变分自编码器 (VAE) se introducirá el código para la distribución en el espacio potencial, de la misma distribución, se desprenderá de la muestra y volverá a desprenderla, en este aprendizaje.

```text
标准采样（不可微）：
  z ~ N(mu, sigma^2)

  随机性阻断梯度流。
  d/d_mu [sample from N(mu, sigma^2)] = ???
```

Las técnicas de parámetriz se separarán de forma aleatoria de los parámetros:

```text
重参数化采样：
  epsilon ~ N(0, 1)          （固定的随机噪声，无参数）
  z = mu + sigma * epsilon   （参数的确定性函数）

  现在 z 是 mu 和 sigma 的确定性可微函数。
  d(z)/d(mu) = 1
  d(z)/d(sigma) = epsilon

  梯度通过 mu 和 sigma 流动。
```

Este método es eficaz, es porque$\mathcal{N}(\mu, \sigma^2)$Con$\mu + \sigma \cdot \mathcal{N}(0, 1)$具有相同分布──关键洞见是:把随机性移至无参数的来源$\epsilon$), reproduzir el modelo para transformar los parámetros en cambios.

**在 VAE 训练循环中：**
1. 编码器 para cada entrada y salida $\mu$Y $\log(\sigma^2)$
2. 采样                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           $\epsilon \sim \mathcal{N}(0, 1)$
3. 计算 $z = \mu + \sigma \epsilon$
4. ¿ Qué pasa ?$z$E re-construir
5. 通过步骤 4、3、2、1 反向传播 (¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡

 sin técnicas de pesimismo, no se puede utilizar el entrenamiento estándar de VAE                                                                                                                                                                                                                                                      

### Gumbel-Softmax:可微类别采样(Gumbel-Softmax (Muestreo categórico diferenciable))

Las técnicas de peso-parametrización se aplican a la distribución continua, pero se necesita otro método.

**Gumbel-Max 技巧（不可微）：**

```text
要从对数概率为 log(p_1), ..., log(p_k) 的类别分布中采样：
  1. 为每个类别采样 g_i ~ Gumbel(0, 1)
     (g = -log(-log(u)), where u ~ Uniform(0, 1))
  2. 返回 argmax(log(p_i) + g_i)

这会产生精确的类别样本。
```

**Gumbel-Softmax（可微近似）：**

```text
用软性的 softmax 替代硬性的 argmax：
  y_i = exp((log(p_i) + g_i) / tau) / sum(exp((log(p_j) + g_j) / tau))

tau（温度）控制近似程度：
  tau -> 0:  接近独热向量（硬类别）
  tau -> inf: 接近均匀分布 (1/k, 1/k, ..., 1/k)
  tau = 1.0: 软近似
```

Gumbel-Softmax 产生离散样本的连续松(Continuous Relaxation) ――输出是概率向量(软独热),而不是硬独热──梯度通过软max 流动──训练时可以使用直通估计器(Straight-Through Estimator):前向传播使用硬 argmax,反向传播则使用软 Gumbel-Softmax 梯度──

**应用：**
- Variación de las dispersiones en el VAE
- 神经架构搜索(Neural Architecture Search, seleccionar y separar operaciones)
- 硬注意力(Hard Attention) mecanismo de atención
- 具有分散动作强化学习 具有分散动作强化学习 具有分散动作强化学习 具有分散动作强化学习 具有分散动作强化学习 具有分散动作强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学强化学强化学强化学强

### 分层采样(Muestreo estratigico)

标准蒙特卡洛采样可能偶然留下空隙在样本空间中.

```text
标准蒙特卡洛：
  从 [0, 1] 中均匀采样 N 个点
  某些区域可能聚集了样本，另一些存在空隙

分层采样：
  将 [0, 1] 划分为 N 个等大的层：[0, 1/N), [1/N, 2/N), ..., [(N-1)/N, 1)
  在每层内均匀采样一个点
  x_i = (i + u_i) / N   where u_i ~ Uniform(0, 1),  i = 0, ..., N-1
```

La diferencia de la forma de la cuadrícula siempre es menor o igual a la norma de la carruaje:

```text
Var(stratified) <= Var(standard Monte Carlo)

f(x) 平滑变化时，改进最大。
对于分段常数函数，分层采样是精确的。
```

**应用：**
- Número de puntos de venta (¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿
- 训练数据划分( asegurar cada uno de los tipos de equilibrio)
- 带分层的重要性采样 (组合两种技术)
- Neural Radiance Fields (NeRF) en el campo de la radiación de la Neural Radiance Fields (NeRF)

###                                                                                                                                                                                                                                                               

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $T$步向图像加入高斯噪音, hasta convertirse en puro ruido.

```text
前向过程（已知）：
  x_t = sqrt(alpha_t) * x_{t-1} + sqrt(1 - alpha_t) * epsilon
  where epsilon ~ N(0, I)

  T 步后：x_T ~ N(0, I)（纯噪声）

反向过程（学习得到）：
  x_{t-1} = (1/sqrt(alpha_t)) * (x_t - (1 - alpha_t)/sqrt(1 - alpha_bar_t) * epsilon_theta(x_t, t)) + sigma_t * z
  where z ~ N(0, I)

  每个去噪步骤都是采样步骤。
```

Enlace con el método de enseñanza:
- Cada paso de eliminación de ruido utiliza técnicas de reparámetros (también se utiliza el uso de ruido, reaplicación de la determinación de cambios)
-                                                                                                                                                                                                                                                               $\lbrace \alpha_t \rbrace$控制一种温度退火 (control de una temperatura) proceso de anulación de la temperatura
- 训练使用蒙特卡洛估计近似证据下界(Evidencia Bajo límite,ELBO)
- 扩散模型中的祖先采样 (Ancestral Sampling) es una cadena de marcos, cada paso depende únicamente del estado actual.

Todo el proceso de creación de imágenes es de una generación a otra: desde el ruido, cada paso se condiciona para aprender el modelo de ruido, a partir de una versión de ruido un poco menor.

```figure
monte-carlo-pi
```

## 动手实现(Construirlo)

### 第 1 步:均与逆 CDF采样(Etap 1: Muestreo uniforme y inverso de CDF)

```python
import math
import random

def sample_uniform(a, b):
    return a + (b - a) * random.random()

def sample_exponential_inverse_cdf(lam):
    u = random.random()
    return -math.log(u) / lam
```

Produce 10.000 índices de muestra de distribución, valor medio de la verificación$1/\lambda$¿Qué es eso?

### Se trata de un proceso de represión de la información.

```python
def rejection_sample(target_pdf, proposal_sample, proposal_pdf, M):
    while True:
        x = proposal_sample()
        u = random.random()
        if u < target_pdf(x) / (M * proposal_pdf(x)):
            return x
```

Uso de la muestra de la muestra de la distribución de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la

### 第 3 步: importancia 采样( Etapa 3: Muestreo de importancia)

```python
def importance_sampling_estimate(f, target_pdf, proposal_pdf, proposal_sample, n):
    total = 0
    for _ in range(n):
        x = proposal_sample()
        w = target_pdf(x) / proposal_pdf(x)
        total += f(x) * w
    return total / n
```

Uso medio de la distribución de la propuesta $\mathbb{E}[X^2]$, con el conocido$\mu^2 + \sigma^2$) en comparación.

### Paso 4: Estimación de Monte Carlo de pi)

```python
def monte_carlo_pi(n):
    inside = 0
    for _ in range(n):
        x = random.uniform(-1, 1)
        y = random.uniform(-1, 1)
        if x*x + y*y <= 1:
            inside += 1
    return 4 * inside / n
```

### 第 5 步:Metropoles-Hastings MCMC(Pase 5:Metropoles-Hastings MCMC)

```python
def metropolis_hastings(target_log_pdf, proposal_sample, proposal_log_pdf, x0, n_samples, burn_in):
    samples = []
    x = x0
    for i in range(n_samples + burn_in):
        x_new = proposal_sample(x)
        log_alpha = (target_log_pdf(x_new) + proposal_log_pdf(x, x_new)
                     - target_log_pdf(x) - proposal_log_pdf(x_new, x))
        if math.log(random.random()) < log_alpha:
            x = x_new
        if i >= burn_in:
            samples.append(x)
    return samples
```

Desde la distribución de dos picos (de dos altos distribuidos) entre la muestra, la trayectoria de la cadena se puede ver.

### Paso 6: Muestreo de Gibbs)

```python
def gibbs_sampling_2d(conditional_x_given_y, conditional_y_given_x, x0, y0, n_samples, burn_in):
    x, y = x0, y0
    samples = []
    for i in range(n_samples + burn_in):
        x = conditional_x_given_y(y)
        y = conditional_y_given_x(x)
        if i >= burn_in:
            samples.append((x, y))
    return samples
```

### Sección 7: Muestreo de temperatura

```python
def softmax(logits):
    max_l = max(logits)
    exps = [math.exp(z - max_l) for z in logits]
    total = sum(exps)
    return [e / total for e in exps]

def temperature_sample(logits, temperature):
    scaled = [z / temperature for z in logits]
    probs = softmax(scaled)
    return sample_from_probs(probs)
```

 demostrando cómo el temperatura cambia un grupo de palabras de valor lógico a la distribución de salida de la respuesta.

### Paso 8: Muestreo de la parte superior y de la parte superior)

```python
def top_k_sample(logits, k):
    indexed = sorted(enumerate(logits), key=lambda x: -x[1])
    top = indexed[:k]
    top_logits = [l for _, l in top]
    probs = softmax(top_logits)
    idx = sample_from_probs(probs)
    return top[idx][0]

def top_p_sample(logits, p):
    probs = softmax(logits)
    indexed = sorted(enumerate(probs), key=lambda x: -x[1])
    cumsum = 0
    selected = []
    for token_idx, prob in indexed:
        cumsum += prob
        selected.append((token_idx, prob))
        if cumsum >= p:
            break
    sel_probs = [pr for _, pr in selected]
    total = sum(sel_probs)
    sel_probs = [pr / total for pr in sel_probs]
    idx = sample_from_probs(sel_probs)
    return selected[idx][0]
```

### Paso 9: Técnico de reparameterización)

```python
def reparam_sample(mu, sigma):
    epsilon = random.gauss(0, 1)
    return mu + sigma * epsilon

def reparam_gradient(mu, sigma, epsilon):
    dz_dmu = 1.0
    dz_dsigma = epsilon
    return dz_dmu, dz_dsigma
```

La demostración puede fluir a través de muestras de peso, pero no puede pasar directamente a través de muestras.

### Se trata de un proyecto de investigación que se ha desarrollado en el ámbito de la seguridad social.

```python
def gumbel_sample():
    u = random.random()
    return -math.log(-math.log(u))

def gumbel_softmax(logits, temperature):
    gumbels = [math.log(p) + gumbel_sample() for p in logits]
    return softmax([g / temperature for g in gumbels])
```

 demostrando cómo reducir la temperatura hace que la salida se acerque a un solo calor.

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `code/sampling.py`¿Qué es eso?

TypeScript 移植 versión está en el`code/sampling.ts`◊ utiliza generadores de semillas independientes, por lo que el número de secuencias producidas es diferente al de Python ⋅

## 实际应用(Use It)

Utiliza NumPy y SciPy de la versión de producción de la siguiente manera:

```python
import numpy as np

rng = np.random.default_rng(42)

exponential_samples = rng.exponential(scale=2.0, size=10000)
print(f"Exponential mean: {exponential_samples.mean():.4f} (expected 2.0)")

from scipy import stats
normal = stats.norm(loc=0, scale=1)
print(f"CDF at 1.96: {normal.cdf(1.96):.4f}")
print(f"Inverse CDF at 0.975: {normal.ppf(0.975):.4f}")

logits = np.array([2.0, 1.0, 0.5, 0.1, -1.0])
temperature = 0.7
scaled = logits / temperature
probs = np.exp(scaled - scaled.max()) / np.exp(scaled - scaled.max()).sum()
token = rng.choice(len(logits), p=probs)
print(f"Sampled token index: {token}")
```

MCMC de gran tamaño
- PyMC: utiliza no fallando cabeza de muestreo, NUTS, es decir, se adapta a Hamilton Monte Carlo, HMC))
- Emcee:集成 MCMC 采样器
- NumPyro/JAX: gráfico procesador (GPU) acelerado MCMC

Ya has implementado estos métodos desde cero, ahora sabes lo que se está haciendo.

## 练习(Ejercicios)

1. Por lo tanto, el objetivo de la distribución de los productos de la industria es el de la producción de productos de la industria.$F(x) = 0.5 + \arctan(x)/\pi$ generar 10.000 muestras, se utilizará la imagen de la cuadrícula con el PDF real para la pintura.

2. Utilize Uniform(0, 1) 提议分布,通过拒绝采样生成 Beta(2, 5) 分布的样本──将接受样本与真实Beta PDF对照绘制──¿Cuál es la tasa de aceptación teórica?

3. Se utilizan 1.000, 10.000 y 100.000 muestras, por medio de la estimación de Monte Carlo.$\sin(x)$De 0 a $\pi$La cantidad de datos obtenidos en el proceso de evaluación de los resultados de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la cuento de la evaluación de la cuento de la evaluación de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento$O(1/\sqrt{N})$¿Qué es eso?

4. 实现 Metropolis-Hastings, desde la distribución en dos dimensiones $p(x, y)$Por ejemplo, su densidad es igual a la de$\exp(-(x^2 y^2 + x^2 + y^2 - 8x - 8y) / 2)$◊ dibujar muestras y trayectorias, intentar diferentes propuestas de normas.

5. 构建完整文本生成演示:给定一个含有10个词及其逻辑值的词表,分别用 (a) 贪心、((b) temperature=0.7、(c) top-k=3、((d) top-p=0.9 生成20个词元的序列──比较5次运行的输出多样性──

### 提示(Intigo)

**练习 1。**¿ Qué ?$x$¿ Qué es eso ?$u = F(x)$, lo conseguí$x = \tan(\pi(u - 0.5))$ Repasar si el porcentaje de muestras se acerca a 0, así como si se cumple con el porcentaje de muestras de aproximadamente el 6%.$\lvert x \rvert > 10$(即 $1 - (2/\pi)\arctan(10)$)。

**练习 2。**Beta(2, 5) 密度为 $30x(1-x)^4$◊ Buscar a su nombre en el número$x = 1/5$处的最大值,并将该值作为 `rejection_sample`En el centro$M$ tasa de aceptación teórica$1/M$, en relación con la proporción de propuestas que usted acepta.

**练习 3。**精确值为 2──对每一个 $n$调用                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `monte_carlo_integral(math.sin, 0, math.pi, n)`, y con varias semillas diferentes repite cada vez que se ejecuta.$n$增大 10 倍时, el error medio debe disminuir aproximadamente $\sqrt{10} \approx 3.2$¿Qué es esto?

**练习 4。**Escribe la densidad de la distribución de objetivos $-(x^2 y^2 + x^2 + y^2 - 8x - 8y)/2$, y se transmitirá a`metropolis_hastings_2d` registrar la tasa de aceptación de cada propuesta: el valor de la pequeña variación es aceptado casi siempre, pero el movimiento es lento y el valor de la grande variación es rechazado casi siempre.

**练习 5。**贪心解码在每一步选取最大逻辑值的索引――对其余三种方法使用 `temperature_sample`¿Qué es esto?`top_k_sample`Y `top_p_sample` La cantidad de secuencias de cada método estadístico es la medida de la diversidad en los cinco procesos.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 采样（Sampling） | “抽取随机值” | 按概率分布生成数值，是所有生成式 AI 背后的机制 |
| 均匀分布（Uniform Distribution） | “全部等可能” | $[a, b]$ 中每个值的概率密度都为 $1/(b-a)$，是所有采样方法的起点 |
| 逆累积分布函数（Inverse CDF） | “概率变换” | $F^{-1}(U)$ 将均匀样本转换为任意已知 CDF 的分布样本，精确且高效 |
| 拒绝采样（Rejection Sampling） | “提议并接受/拒绝” | 从简单提议分布生成样本，以正比于目标/提议密度比的概率接受，精确但浪费样本 |
| 重要性采样（Importance Sampling） | “重新赋权” | 使用 $q(x)$ 的样本估计 $p(x)$ 下的期望，每个样本权重为 $p(x)/q(x)$，是强化学习 PPO 的核心 |
| 蒙特卡洛（Monte Carlo） | “对随机样本求平均” | 以样本平均近似积分，误差为 $O(1/\sqrt{N})$，与维数无关 |
| 马尔可夫链蒙特卡洛（Markov Chain Monte Carlo，MCMC） | “会收敛的随机游走” | 构建平稳分布为目标分布的马尔可夫链，Metropolis-Hastings 是基础算法 |
| Metropolis-Hastings | “上坡接受，下坡有时接受” | 提议移动，根据密度比决定是否接受，细致平衡保证收敛到目标分布 |
| 吉布斯采样（Gibbs Sampling） | “一次一个变量” | 固定其余变量，从条件分布中更新每个变量，接受率为 100% |
| 温度（Temperature） | “把握程度旋钮” | softmax 前将逻辑值除以 $T$。$T<1$ 使分布尖锐（更有把握），$T>1$ 使其平坦（更多样） |
| Top-k 采样（Top-k Sampling） | “保留最好的 k 个” | 除概率最高的 $k$ 个词元外全部置零，重新归一化并采样，候选集合大小固定 |
| 核采样（Nucleus Sampling，top-p） | “保留可能的那些” | 保留累计概率超过 $p$ 的最小词元集合，候选集合大小自适应 |
| 重参数化技巧（Reparameterization Trick） | “将随机性移到外面” | 写成 $z = \mu + \sigma \epsilon$，其中 $\epsilon \sim \mathcal{N}(0,1)$，使采样可微，是 VAE 训练的关键 |
| Gumbel-Softmax | “软类别采样” | 使用 Gumbel 噪声与带温度的 softmax，得到类别采样的可微近似 |
| 分层采样（Stratified Sampling） | “强制覆盖” | 将样本空间分层，从每层采样，方差始终低于朴素蒙特卡洛 |
| 预热（Burn-in） | “热身期” | 在链达到平稳分布之前丢弃的初始 MCMC 样本 |
| 细致平衡（Detailed Balance） | “可逆性条件” | $p(x) T(x \to y) = p(y) T(y \to x)$，是 $p$ 成为马尔可夫链平稳分布的充分条件 |
| 扩散采样（Diffusion Sampling） | “迭代去噪” | 从噪声出发，应用学习到的去噪步骤生成数据，每一步都是条件采样操作 |

## 延伸阅读(Lea más)

- [Holbrook（2023）：Metropolis-Hastings 算法](https://arxiv.org/abs/2304.07010)MCMC 基础的详细教程
- [Jang、Gu、Poole（2017）：使用 Gumbel-Softmax 的类别重参数化](https://arxiv.org/abs/1611.01144):Gumbel-Softmax
- [Holtzman 等（2020）：神经文本退化的奇特现象](https://arxiv.org/abs/1904.09751)El proyecto de ley de la Unión Europea (UE) no se ha desarrollado en el ámbito de la seguridad social.
- [Kingma 与 Welling（2014）：自编码变分贝叶斯](https://arxiv.org/abs/1312.6114): introducción de las técnicas de re-parametrización
- [Ho、Jain、Abbeel（2020）：去噪扩散概率模型（Denoising Diffusion Probabilistic Models，DDPM）](https://arxiv.org/abs/2006.11239):DDPM se conectará a la extracción de muestras y la generación de imágenes
