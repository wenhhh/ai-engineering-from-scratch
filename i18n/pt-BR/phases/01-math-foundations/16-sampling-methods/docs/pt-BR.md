# 采样方法(Métodos de amostragem)

> 采样是 AI 探索可能性空间的方式──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 06-07 课（概率、贝叶斯定理，Probability, Bayes' Theorem）
**Time:** ~120 分钟

## Objectivos de aprendizagem)

- Apenas usar números de proporção, desde zero para realizar funções de distribuição de acumulação inversa, rejeição de
- 为语言模型词元(Token) generar temperatura de construção、top-k 和 top-p(núcleo)采样
- 解释重参数化技巧(Reparameterization Trick), bem como por que ele faz as variações de divisão em codificador de inversão de propagada capaz de atravessar a tomada de medidas
- 运行 Metropolis-Hastings 马尔可夫链蒙特卡洛(Markov Chain Monte Carlo,MCMC), 从未归归一化的目标分布中采样

## 问题(O problema)

语言模型处理完提示词(Prompt), produzir um que contenha 50.000 个逻辑值 (Logits) de向量, cada palavra em seu vocabulário é feita em um.

Se a probabilidade geral de escolha é a maior, cada resposta é igual, mas não é diferente. Se a probabilidade geral de escolha é igual, a saída é diferente. A resposta é entre dois extremos, e o que é controlado pelo controle.

采样不仅用于文本生成──强化学习(Reinforcement Learning,RL) 通过采样轨迹估计策略梯度──变分自编码器──变分自编码器──变化自编码器──变化自编码器,VAE) 采样从学习到的分布中采样,并让反向传播穿越随机性,从而学习潜在表示──扩散模型── Diffusion Model (Defusion Model) 通过采样噪声并代去噪声生成图像──蒙特卡洛方法──Monte Carlo Methods) 估算没有闭式解的积分──MCMC 算法探索无法举举高维后验分布──

Cada sistema de IA gerado é um sistema de tomada de dados. A estratégia de tomada de dados determina a qualidade, a diversidade e a capacidade de controle da produção.

## 核心概念 (O conceito)

### 采样为何重要 (por que importa a amostragem)

Em AI e Machine Learning, em ML, as técnicas assumem quatro funções básicas:

**生成（Generation）。**语言模型、扩散模型和生成对抗网络 (GAN) são todos utilizados para produzir resultados através de uma análise.

**训练（Training）。**随机梯度下降(Stochastic Gradient Descent,SGD)采样小批次──随机失活──Dropout)采样需要停用神经元──数据增强──Data Augmentation)采样随机变换──重要性采样 (Importance Sampling) 采样重赋权,以降低强化学习──PPO、TRPO) 采样方方差──

**估计（Estimation）。**Muitas quantidades no aprendizado de máquina não têm solução fechada, por exemplo, a expectativa de perda em dados distribuídos, o modelo de energia (FUNCTION OF APPORTATION OF ENERGY-BASED MODEL) e a teoria da inferência bayesiana (BASE INFERENCE).

**探索（Exploration）。**MCMC 算法探索贝叶斯推断中的后验分布──进化策略──Evolutionary Strategies (Estratégias Evolucionais) 采样参数扰动──普森采样──Thompson Sampling) 多臂老虎机问题中平衡探索与利用──

O desafio central é: você só pode tomar diretamente de uma simples distribuição para outra distribuição, precisa de um método, transformar uma simples distribuição em uma distribuição de destino.

### 均随机采样(Uniform Random Sampling)

Cada tipo de método de pesquisa é feito por um gerador de números.$[0, 1)$內值,其中每等长子区间具有相同概率──

```text
U ~ Uniform(0, 1)

P(a <= U <= b) = b - a    for 0 <= a <= b <= 1

性质：
  E[U] = 0.5
  Var(U) = 1/12
```

Para que eu...$n$个元素的离散集合中均采样,生成 $U$Não voltei .$\lfloor n U \rfloor$ Para que o seu corpo seja$[a, b]$中采样,计算 $a + (b - a) U$- Não.

关键洞见: 单个均随机数所包含的随机性,恰好足以产生任意分布的一个样本──在找到正确的变化──

### 逆累积分布函数法与逆变换采样(Método CDF Inverso (Inversal Transform Sampling))

累积分布函数(Cumulative Distribution Function, CDF) será um valor numérico mapeado para a probabilidade:

```text
F(x) = P(X <= x)

性质：
  F 单调不减
  F(-inf) = 0
  F(+inf) = 1
  F 将实数轴映射到 [0, 1]
```

O CDF irá aumentar a probabilidade de um número de valores.$U \sim \text{Uniform}(0, 1)$- Então ?$X = F^{-1}(U)$De acordo com a distribuição do objetivo.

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

- Não .$F^{-1}$Quando se expressa a forma fechada, este método é muito aplicado.

**离散版本：**Para a distribuição dispersada, através da acumulação de CDF, gerada$U$, re-descobrir acumulação e primeira vez superior $U$É o que diz o artigo 6.o.`sample_categorical`O que é que é o trabalho?

### 拒绝采样(Rejeição de amostragem)

无法求逆 CDF,但能计算目标概率密度函数(Probability Density Function,PDF), mesmo que apenas saiba que a forma de um fator constante é diferente, também pode ser usado para rejeitar a amostra。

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

界 $M$越紧, 接受率越高──在低维(1-3 维) 中,拒绝采样效果很好──在高维中, a maior parte do espaço de propostas é rejeitada, o índice de acceptance rate decresce──这就是拒绝采样度灾难(Curse of Dimensionality)──

**示例：从截断正态分布中采样。**Em zonas de corte, utilização média de propostas distribuídas.$M$Por este período, o máximo de PDF está em estado de estado.

**示例：从半圆中采样。**Em um círculo exterior, uma proposta é aceita se o ponto estiver no meio do círculo.$\pi$: taxa de aceitação igual à área$\pi/4$- Não.

### 重要性采样 (Importância de amostragem)

Às vezes não precisas de um objetivo de distribuição .$p(x)$Como é que é, mas precisa de estimativas.$p(x)$As expectativas são diferentes.$q(x)$É o que eu faço.

```text
目标：估计 E_p[f(x)] = integral of f(x) * p(x) dx

改写：
  E_p[f(x)] = integral of f(x) * (p(x)/q(x)) * q(x) dx
            = E_q[f(x) * w(x)]

其中 w(x) = p(x) / q(x) 为重要性权重。

估计量：
  E_p[f(x)] ~ (1/N) * sum(f(x_i) * w(x_i))    where x_i ~ q(x)
```

Isto é essencial no fortalecimento da aprendizagem.$\pi_{\text{old}}$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\pi_{\text{new}}$◊ Importância$\pi_{\text{new}}(a \mid s) / \pi_{\text{old}}(a \mid s)$O PPO                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

A importância da avaliação depende da$q$Com$p$Há mais semelhanças.$q$Com$p$A diferença é grande, a pequena quantidade de amostras obtém um peso enorme e a sua importância é estimada.

```math
\mathbb{E}_p[f(x)] \approx \frac{\sum_i w_i \, f(x_i)}{\sum_i w_i}
```

### 蒙特卡洛估计 (Monte Carlo Estimação)

A lei dos grandes números (Lei dos Grandes Números) garante o seu recebimento.

```text
目标：估计定义域 D 上的 I = integral of g(x) dx

方法：
  1. 从 D 中均匀采样 x_1, ..., x_N
  2. I ~ (Volume of D / N) * sum(g(x_i))

误差：O(1 / sqrt(N))，与维数无关
```

O erro está relacionado com o número de dimensões. Portanto, no espaço de alta dimensão em que não pode ser usado o método Monte Carlo domina.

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

### 马尔可夫链蒙特卡洛:Metropoles-Hastings(Markov Chain Monte Carlo (MCMC): Metropolis-Hastings)

MCMC 构建一条平稳分布 (Distribuição estacionária) $p(x)$Depois de passar por muitos passos, a amostra na cadeia é quase proveniente de$p(x)$- Não.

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

Sobre o seu nome$(q(x' \mid x) = q(x \mid x'))$, por valor simplificado$p(x')/p(x)$É o algoritmo original da Metrópole.

**原理。**接受规则保证细致平衡(Detailed Balance): está em$x$Não se moveu$x'$de probabilidade, igual a estar em$x'$Não se moveu$x$O que significa "preferência"?$p(x)$É a distribuição equilibrada da cadeia.

**实践注意事项：**
- 预热(Burn-in): desisto de cadeia alcançar o equilíbrio
- 抽稀(Diminuição): 每 $k$个样本保留一个, para reduzir
- 提议尺度: 过小则链移动缓慢 (tempo de aceitação é elevado, explorar é lento); 过大则大部分提议被拒绝 (tempo de aceitação é baixo,停在原地)
- A melhor taxa de aceitação do Conselho Superior de Administração é de cerca de 0,234

### - Sim. - Sim. - Sim.

O modelo de Gibbs é usado para a distribuição de múltiplas variações MCMC, em especial, não propõe uma única mudança de todas as dimensões, mas, cada vez, renova uma variação da distribuição condicional.

```text
目标：p(x_1, x_2, ..., x_d)

算法：
  每次迭代 t：
    采样 x_1^{t+1} ~ p(x_1 | x_2^t, x_3^t, ..., x_d^t)
    采样 x_2^{t+1} ~ p(x_2 | x_1^{t+1}, x_3^t, ..., x_d^t)
    ...
    采样 x_d^{t+1} ~ p(x_d | x_1^{t+1}, x_2^{t+1}, ..., x_{d-1}^{t+1})
```

O que é necessário para que cada condição seja distribuída?$p(x_i \mid x_{-i})$Para muitos modelos, isto é muito direto:
- 贝叶斯网络(Bayesian Network): condições distribuídas por
- Mísseis gaussianos: condições distribuídas por
- 伊辛模型(Ising Model): cada condição de rotação é distribuída dependendo apenas de seus vizinhos

                                                                                                                                                                                                                                                              

**局限。**Quando as variações estão altamente relacionadas, a combinação é lenta, pois uma vez apenas uma variação é renovada, não se pode mover em direção ao canto distribuído.

### 温度采样:用于大语言模型(Muestras de temperatura (Usuadas em LLM))

语言模型为词表中的每个词元输出逻辑值 $z_1, \ldots, z_V$◊ Softmax 将其转换为概率──温度(temperatura)

```text
p_i = exp(z_i / T) / sum(exp(z_j / T))

T = 1.0: 标准 softmax（原始分布）
T -> 0:  argmax（确定性，总选逻辑值最高的词元）
T -> inf: 均匀（所有词元等概率）
T < 1.0: 使分布更尖锐（更有把握、多样性更低）
T > 1.0: 使分布更平坦（把握更低、多样性更高）
```

**原理。**E o que é que é o que é ?$T < 1$Será maior a diferença entre eles.$z_1 = 2$且 $z_2 = 1$, exceto$T = 0.5$- Não .$z_1/T = 4$和 $z_2/T = 2$, diferença maior. Através do softmax, o valor lógico mais alto das palavras obtém uma proporção de probabilidade muito maior.

**实践中：**
- $T = 0.0$A melhor resposta é:
- $T = 0.3\text{-}0.7$:略具创造性, adaptado à geração de código
- $T = 0.7\text{-}1.0$: mais equilibrado, adaptado ao diálogo geral
- $T = 1.0\text{-}1.5$: criação-escritura 头脑风暴
- $T > 1.5$A cada vez que se passa, é muito útil.

A temperatura não muda quais palavras podem ser escolhidas, mas muda a distribuição para a probabilidade de qualidade de cada palavra.

### Top-k 采样(Top-k Amostração)

Top-k 采样将候选集合限制为概率最高的 $k$个词元,再归归一化,并从这个受限集合中采样.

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

Top-k 防止模型选中词表分布长尾中极不可能的词元(错字、无意义内容) ⋅ problema está em ⋅$k$固定,不随上下文变化──模型很有把握时 (uma palavra em uma palavra é 95%),$k = 40$仍允许 39 个备选项──模型不确定时(概率分散在 1000 个词元上),$k = 40$Também excluiremos as opções razoáveis.

### Top-p 核采样(Top-p (Nucleus) Amostragem)

Top-p 采样动态调整候选集合大小── não retém um número fixo de palavras, mas retém uma probabilidade acumulada superior $p$De menor número de palavras.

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

模型有把握时,核采样 (Nucleus Sampling) apenas reserva uma pequena quantidade de palavras (possivelmente 2-3);模型不确定时,则保留很多 (possivelmente 200) ⋅

**常见组合：**
- 温度 0.7 + top-p 0.9: boa configuração geral
- 温度 0.0(贪心): mais adequado à determinação das tarefas
- 温度 1.0 + top-k 50:Fan 等人(2018)

Top-k e top-p podem ser combinados, primeiro aplicados top-k, novamente aplicados restantes de conjunto top-p。

### Técnicas de peso: usado para transformar-se em um sistema de codificação (Usa em VAEs))

变分自编码器 (VAE) vai inserir o código para a distribuição em potencial espaço, de onde a distribuição é tomada, e voltar a fazer o desenho de código, para que a aprendizagem possa ser feita.

```text
标准采样（不可微）：
  z ~ N(mu, sigma^2)

  随机性阻断梯度流。
  d/d_mu [sample from N(mu, sigma^2)] = ???
```

Técnicas de pesquisa de parâmetros serão separadas de parâmetros:

```text
重参数化采样：
  epsilon ~ N(0, 1)          （固定的随机噪声，无参数）
  z = mu + sigma * epsilon   （参数的确定性函数）

  现在 z 是 mu 和 sigma 的确定性可微函数。
  d(z)/d(mu) = 1
  d(z)/d(sigma) = epsilon

  梯度通过 mu 和 sigma 流动。
```

Este método é eficaz, porque$\mathcal{N}(\mu, \sigma^2)$Com$\mu + \sigma \cdot \mathcal{N}(0, 1)$具有相同分布──关键洞见是:把随机性移至无参数的来源$\epsilon$), re-expressar o modelo em termos de variação de parametros.

**在 VAE 训练循环中：**
1. 编码器为每输入输出 $\mu$和 $\log(\sigma^2)$
2. 采样 $\epsilon \sim \mathcal{N}(0, 1)$
3. 计算 $z = \mu + \sigma \epsilon$
4. - Não .$z$E re-construir
5. 通過步骤 4、3、2、1 反向传播 (passando pelo passo 4、3、2、1 反向传播)

Sem técnicas de pesquisa, não é possível usar o método de formação de VAE.

### Gumbel-Softmax:可微类别采样(Gumbel-Softmax (Análise Categorical Diferenciável))

Técnicas de peso-parametrização aplicadas à distribuição contínua, por exemplo, em relação à distribuição de classes separadas, necessitam de outro método.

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
- Variação de disperso no interior do AEV
- 神经架构搜索(Neural Architecture Search, seleccionar operações)
- 硬注意力(Hard Attention) mecanismo
- 具有离散动作强化学习 (com movimentos separados)

### 分层采样(Amostra Estratificada)

O padrão de montagem de carros pode ocasionalmente deixar espaços vazios no espaço de amostra.

```text
标准蒙特卡洛：
  从 [0, 1] 中均匀采样 N 个点
  某些区域可能聚集了样本，另一些存在空隙

分层采样：
  将 [0, 1] 划分为 N 个等大的层：[0, 1/N), [1/N, 2/N), ..., [(N-1)/N, 1)
  在每层内均匀采样一个点
  x_i = (i + u_i) / N   where u_i ~ Uniform(0, 1),  i = 0, ..., N-1
```

A diferença de camadas de aço é sempre menor ou igual ao padrão de montagem:

```text
Var(stratified) <= Var(standard Monte Carlo)

f(x) 平滑变化时，改进最大。
对于分段常数函数，分层采样是精确的。
```

**应用：**
- Numero de dados (Relations:
- 训练数据划分( assegurar cada折类别平衡)
- 带分层的重要性采样 (组合两种技术)
- Neural Radiance Fields (NeRF) em uso em diferentes camadas

### Com relação ao modelo de difusão (Connection to Diffusion Models)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $T$O processo de aprendizagem de ruído, retomando gradualmente a imagem original,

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

Contacto com este método de ensino:
- Cada passo de desvio de ruído é usado técnicas de re-paramentação (reaplicando mudanças de determinação)
- 噪音调度 $\lbrace \alpha_t \rbrace$控制一种温度退火 (controle de temperatura) processo de
- 訓練使用蒙特卡洛估算近似证据下界(Evidência Baixa Banda, ELBO)
- 扩散模型中的祖先采样 (Ancestral Sampling) é uma cadeia de dados, cada passo depende apenas do estado atual.

Todo o processo de produção de imagens é de uma geração de modelos: a partir do ruído, cada passo é condicionado para o aprendizado do modelo de ruído, de uma versão de ruído um pouco menor.

```figure
monte-carlo-pi
```

## 动手实现(Construir)

### 第 1 步:均与逆 CDF采样(Passo 1: Amostragem uniforme e inversa de CDF)

```python
import math
import random

def sample_uniform(a, b):
    return a + (b - a) * random.random()

def sample_exponential_inverse_cdf(lam):
    u = random.random()
    return -math.log(u) / lam
```

Produção de 10.000 índices de distribuição de amostras, valor médio de verificação$1/\lambda$- Não.

### 第 2 步: rejeitar a amostragem

```python
def rejection_sample(target_pdf, proposal_sample, proposal_pdf, M):
    while True:
        x = proposal_sample()
        u = random.random()
        if u < target_pdf(x) / (M * proposal_pdf(x)):
            return x
```

Utilizando a rejeição de amostra de distribuição de modo recortado, desenhando a amostra em quadrado, verificando a forma de distribuição,

### 第 3 步: importância 采样(Passo 3: Amostragem de importância)

```python
def importance_sampling_estimate(f, target_pdf, proposal_pdf, proposal_sample, n):
    total = 0
    for _ in range(n):
        x = proposal_sample()
        w = target_pdf(x) / proposal_pdf(x)
        total += f(x) * w
    return total / n
```

Utilizando o índice de distribuição de propostas estimativa de distribuição de valores$\mathbb{E}[X^2]$, com já conhecido$\mu^2 + \sigma^2$) em relação à

### 第 4 步: Mont Carlo estimativa de pi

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

### 第 5 步:Metropole-Hastings MCMC(Passo 5:Metropole-Hastings MCMC)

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

A partir de duas pistas de distribuição (de duas altas distribuições) em meio a um processo de distribuição, a cadeia não é visualizada.

### 第 6 步: Gibbs采样 (estágio 6: amostragem de Gibbs)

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

### 第 7 步: temperatura采样(Passo 7: Amostragem de temperatura)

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

 demonstrar como a temperatura muda um conjunto de palavras de valor lógico em relação à distribuição de saída.

### 第 8 步:Top-k 与 top-p 采样(Passo 8: Amostração de top-k e top-p)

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

### 第 9 步:重参数化技巧(Passo 9: Tricol de reparametrização)

```python
def reparam_sample(mu, sigma):
    epsilon = random.gauss(0, 1)
    return mu + sigma * epsilon

def reparam_gradient(mu, sigma, epsilon):
    dz_dmu = 1.0
    dz_dsigma = epsilon
    return dz_dmu, dz_dsigma
```

A demonstração pode ser feita através de um fluxo de amostras de peso, mas não através de uma tomada direta.

### 第 10 步:Gumbel-Softmax

```python
def gumbel_sample():
    u = random.random()
    return -math.log(-math.log(u))

def gumbel_softmax(logits, temperature):
    gumbels = [math.log(p) + gumbel_sample() for p in logits]
    return softmax([g / temperature for g in gumbels])
```

Demonstrar como a redução da temperatura faz com que a saída se aproxime do solo-quente.

Realização completa e visibilidade`code/sampling.py`- Não.

TypeScript 移植版本 está localizado em`code/sampling.ts` Utiliza geradores de sementes arbitrários independentes, portanto, o número de sementes resultantes é diferente do Python 

## 实际应用(Use It)

Utilize NumPy 和 SciPy de produção versão como segue:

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

MCMC de grande escala
- PyMC: usar não perder o teste de amostragem, NUTS, isto é, adaptar-se a Hamilton Monte Carlo, HMC))
- emcee:集成 MCMC 采样器
- NumPyro/JAX: gráfico processador (GPU) acelerado MCMC

Já realizou estes métodos desde o zero, agora sabe o que é que é que é usado.

## 练习(Exercícios)

1. Por isso, a distribuição de dados é muito mais rápida.$F(x) = 0.5 + \arctan(x)/\pi$ gerar 10.000 amostras, verá imagens em quadros PDF e verá imagens em quadros PDF.

2. Utilize Uniform(0, 1) 提议分布,通过拒绝采样生成 Beta(2, 5) 分布的样本──将接受样本与真实Beta PDF对照绘制──理论接受率是多少?

3. Usando 1.000, 10.000 e 100.000 amostras, através de Montcalf estimativa.$\sin(x)$De 0 a $\pi$), o que significa que o valor de um produto é igual ao valor de um produto.$O(1/\sqrt{N})$- Não.

4. 实现 Metropolis-Hastings, de$p(x, y)$Por exemplo, a sua densidade é igual a$\exp(-(x^2 y^2 + x^2 + y^2 - 8x - 8y) / 2)$ desenhar um modelo e um circuito, tentar diferentes propostas de padrões.

5. 构建完整文本生成演示:给定一个含 10 个词及其逻辑值的词表,分别用 (a) 贪心、((b) temperatura=0,7、((c) top-k=3、((d) top-p=0,9 生成 20 个词元的序列──比较 5 次运行的输出多样性──

### 提示(Pensas)

**练习 1。**Para o$x$- Não .$u = F(x)$- Não .$x = \tan(\pi(u - 0.5))$ Verificar se o número de amostras foi aproximado de 0, bem como se cerca de 6% das amostras foram satisfeitas.$\lvert x \rvert > 10$(即 $1 - (2/\pi)\arctan(10)$)。

**练习 2。**Beta(2, 5) 密度为 $30x(1-x)^4$◊ Pedi-lo em número de pessoas $x = 1/5$处的最大值,并将该值作为 `rejection_sample`Em meio$M$ Taxa de aceitação teoricamente$1/M$, proporção de propostas que aceita em relação às suas propostas.

**练习 3。**精确值为 2──对每个 $n$调用 `monte_carlo_integral(math.sin, 0, math.pi, n)`, e utilizou várias sementes diferentes para repetir cada vez que se executava.$n$增大 10 倍时, 平均误差应减小约 $\sqrt{10} \approx 3.2$- Não.

**练习 4。** escrever a densidade de distribuição do objetivo $-(x^2 y^2 + x^2 + y^2 - 8x - 8y)/2$, e vai transmitir-lhe .`metropolis_hastings_2d` registar a taxa de aceitação de cada proposta: o valor de excesso é aceito quase sempre, mas o movimento é lento, o valor excesso é rejeitado quase sempre.

**练习 5。**贪心解码在每一步选取最大逻辑值索引――对其余三种方法使用 `temperature_sample`- Não.`top_k_sample`和 `top_p_sample` A sequência deve ser completamente igual durante os cinco anos de execução, portanto, o número de diferentes sequências de cada método estatístico é o que pode medir a diversidade.

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [Holbrook（2023）：Metropolis-Hastings 算法](https://arxiv.org/abs/2304.07010)MCMC 基础的详细教程: MCMC 基础的详细教程
- [Jang、Gu、Poole（2017）：使用 Gumbel-Softmax 的类别重参数化](https://arxiv.org/abs/1611.01144)Gumbel-Softmax
- [Holtzman 等（2020）：神经文本退化的奇特现象](https://arxiv.org/abs/1904.09751)O artigo 1.o do Tratado de Maastricht
- [Kingma 与 Welling（2014）：自编码变分贝叶斯](https://arxiv.org/abs/1312.6114)Introdução ao artigo VAE 论文
- [Ho、Jain、Abbeel（2020）：去噪扩散概率模型（Denoising Diffusion Probabilistic Models，DDPM）](https://arxiv.org/abs/2006.11239)DDPM irá ligar a amostra à geração de imagens
