# 采样方法(Métodes d'échantillonnage)

> La recherche de l'espace est une façon d'explorer l'espace.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 06-07 课（概率、贝叶斯定理，Probability, Bayes' Theorem）
**Time:** ~120 分钟

## Objectifs d'apprentissage)

- Il n'y a que le nombre de variables à utiliser, à partir de zéro pour réaliser la fonction de répartition inverse accumulation, rejet de la taille et de l'importance de la taille.
- Pour le langage modèle, les mots sont utilisés pour générer la température de construction, le top-k, le top-p, le nucléaire.
- 解释重参数化技巧(Reparametrization Trick), ainsi que pourquoi il rend les changements de l'inversion de propagation dans le codeur capables de traverser l'opération de la taille
- 运行 Metropolis-Hastings 马尔可夫链蒙特卡洛(Markov Chain Monte Carlo,MCMC), du point de vue de la répartition de l'objectif de l'intégration

## 问题(Le problème)

语言模型处理完提示词(Prompt), produire un contenant 50 000 个逻辑值 (logits) de向量, chaque mot dans le vocabulaire est à l'origine de l'un.

Si le taux de probabilité de la sélection est le plus élevé, chaque réponse est la même, mais la seule modification. Si la moyenne est la seule sélection, le sort devient un code désordre.

采样不仅用于文本生成――强化学习(Reinforcement Learning,RL) 通过采样轨迹估计策略梯度――变分自编码器(变分自编码器,VAE) 通过采样从学习到的分布中采样,并让反向传播穿越随机性,从而学习潜在表示――扩散模型(Diffusion Model) 通过采样噪声并代去噪音生成图像――蒙特卡洛方法(Monte Carlo Methods) 估计没有闭式解的积分――MCMC 算法探索无法举举高维后验分布――

Chaque système généré par l'IA est un système de saisie. La stratégie de saisie détermine la qualité, la diversité et la facilité de contrôle de la production.

## 核心概念 (Le concept)

### 采样为何重要 (pourquoi le prélèvement d'échantillons est important)

Dans l'apprentissage par machine et par IA, le modèle assume quatre rôles fondamentaux:

**生成（Generation）。**Le modèle de langage, le modèle de diffusion et la production de l'adversité générative (GAN) sont tous utilisés pour produire l'échantillon.

**训练（Training）。**随机梯度下降(Stochastic Gradient Descent,SGD)采样小批次──随机失活──Dropout)采样需要停用神经元──数据增强──Data Augmentation)采样随机变换──重要性采样 (Importance Sampling) 采样重赋权,以降低强化学习──PPO、TRPO) 采样方差度

**估计（Estimation）。**Beaucoup de quantités de machine learning ne sont pas résolues en termes fermés, par exemple les attentes de perte de données distribuées, les données de la fonction de distribution du modèle basé sur l'énergie, les données de l'inference bayéenne.

**探索（Exploration）。**L'élaboration de l'algorithme MCMC pour explorer la répartition des expériences dans le débat de la théorie de la théorie de la théorie de la théorie de l'évolution.

Le défi principal est de ne pouvoir qu'échantillonner directement de la simple distribution à d'autres distributions, il faut une méthode pour transformer le simple échantillon en échantillon de la distribution cible.

### 均随机采样(Prépare aléatoire uniforme)

Chaque méthode de sélection est à partir de là.$[0, 1)$內值, dont chacun des é等长子区间 a la même probabilité

```text
U ~ Uniform(0, 1)

P(a <= U <= b) = b - a    for 0 <= a <= b <= 1

性质：
  E[U] = 0.5
  Var(U) = 1/12
```

Pour le faire$n$个元素的离散集合中均采样, généré $U$Il n' est pas revenu$\lfloor n U \rfloor$                                                                                                                                                                                                                                                              $[a, b]$Dans le cas de l'équipe de calcul$a + (b - a) U$Il y a une autre.

关键洞见: un seul nombre de variables contient des variables, suffisamment pour générer un échantillon de distribution arbitraire.

### 逆累积分布函数法与逆变换采样(Métode CDF inverse (échantillonnage de transformation inverse))

累积分布函数 (CDF) va être numérique pour la probabilité:

```text
F(x) = P(X <= x)

性质：
  F 单调不减
  F(-inf) = 0
  F(+inf) = 1
  F 将实数轴映射到 [0, 1]
```

逆 CDF 将概率映射回数值──如果$U \sim \text{Uniform}(0, 1)$Alors ...$X = F^{-1}(U)$Pour le distributeur.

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

Je peux écrire$F^{-1}$En termes d'expression de la CDF, cette méthode est très pratique.

**离散版本：**Pour une distribution dispersée, en accumulant des CDF, générer$U$, retrouver le cumul et la première fois surpasser$U$C'est le numéro 6 de la classe.`sample_categorical`Le travail de la société

### 拒绝采样(Réjection de l'échantillonnage)

无法求逆 CDF, mais peut calculer objectif de la fonction de densité de la probabilité Densité de la fonction de probabilité, PDF), même si vous savez seulement la différence de la forme d'un facteur de nombre constant, vous pouvez également utiliser le refus de la sample.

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

界 $M$越紧, acceptation rate越高──在低维(1-3 维) 中, rejet采样效果很好──在高维中, la plupart des projets de l'espace sont rejetés, acceptation rate index descend──这就是拒绝采采样度灾难(Curses of Dimensionality)──

**示例：从截断正态分布中采样。**Dans les zones de délimitation, l'utilisation est moyenne.$M$Pour cette zone en parfait état de PDF, la valeur maximale de la page PDF est:

**示例：从半圆中采样。**Dans le cadre de la réaction, la proposition est acceptée si le point est situé dans un demi-circle.$\pi$: taux d'acceptation égal à la superficie $\pi/4$Il y a une autre.

### 重要性采样 (importance de l'échantillonnage)

Parfois, vous n'avez pas besoin de la distribution de buts.$p(x)$Il faut en faire une estimation.$p(x)$J'ai une autre répartition.$q(x)$Le modèle.

```text
目标：估计 E_p[f(x)] = integral of f(x) * p(x) dx

改写：
  E_p[f(x)] = integral of f(x) * (p(x)/q(x)) * q(x) dx
            = E_q[f(x) * w(x)]

其中 w(x) = p(x) / q(x) 为重要性权重。

估计量：
  E_p[f(x)] ~ (1/N) * sum(f(x_i) * w(x_i))    where x_i ~ q(x)
```

Ceci est essentiel dans la formation de la force. Dans l'optimisation des stratégies proches, vous utilisez les anciennes stratégies.$\pi_{\text{old}}$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\pi_{\text{new}}$◊ importance du pouvoir$\pi_{\text{new}}(a \mid s) / \pi_{\text{old}}(a \mid s)$ La police a décidé de couper ces charges, de prévenir les nouvelles stratégies de trop loin.

L'importance de l'évaluation dépend de la différence de la quantité.$q$Avec $p$Il y a beaucoup de similitudes.$q$Avec $p$Les différences sont très grandes, les échantillons minoritaires obtiennent un énorme poids et une estimation de leur importance.

```math
\mathbb{E}_p[f(x)] \approx \frac{\sum_i w_i \, f(x_i)}{\sum_i w_i}
```

### 蒙特卡洛估计 (estimation de Monte Carlo)

L'estimation de Monte Carlo par moyen de l'échantillon au hasard, la loi des grands nombres (la loi des grands nombres) garantit sa réception.

```text
目标：估计定义域 D 上的 I = integral of g(x) dx

方法：
  1. 从 D 中均匀采样 x_1, ..., x_N
  2. I ~ (Volume of D / N) * sum(g(x_i))

误差：O(1 / sqrt(N))，与维数无关
```

L'erreur de phase et de dimension n'ont donc pas de lien.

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

### 马可夫链蒙特卡洛:Mètropolis-Hastings(Markov Chain Monte Carlo (MCMC):Mètropolis-Hastings)

MCMC 构建一条平稳分布 (distribution stationnaire) $p(x)$Après avoir traversé suffisamment de pas, le modèle de la chaîne est presque venu de$p(x)$Il y a une autre.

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

Pour la mise en place de la politique de sécurité$(q(x' \mid x) = q(x \mid x'))$, pour une valeur simplifiée$p(x')/p(x)$C'est le premier algorithme de Metropolis.

**原理。**接受规则保证细致平衡(Détaillé Le solde): est en train de$x$Il n' a pas été transféré .$x'$La probabilité est de$x'$Il n' a pas été transféré .$x$Le taux de probabilité ∙$p(x)$Il est réparti dans la chaîne.

**实践注意事项：**
- 预热(Burn-in): abandonner la chaîne pour atteindre l'équilibre
- 抽稀(Tinnage): chaque$k$个样本保留一个, afin de réduire le lien
- 提议尺度: 过小则链移动缓慢(接受率高、探索慢); 过大则大部分提议被拒绝(接受率低、停在原地)
- Le taux d'acceptation optimal du Conseil d'Administration est d'environ 0,234

### Je suis en train de prendre des échantillons.

Le modèle de Gibbs est utilisé pour la distribution de plusieurs variables MCMC, par exemple. Il ne propose pas une seule fois le mouvement de toutes les dimensions, mais renouvelle une variable à chaque fois de la distribution de conditions.

```text
目标：p(x_1, x_2, ..., x_d)

算法：
  每次迭代 t：
    采样 x_1^{t+1} ~ p(x_1 | x_2^t, x_3^t, ..., x_d^t)
    采样 x_2^{t+1} ~ p(x_2 | x_1^{t+1}, x_3^t, ..., x_d^t)
    ...
    采样 x_d^{t+1} ~ p(x_d | x_1^{t+1}, x_2^{t+1}, ..., x_{d-1}^{t+1})
```

Les exigences de la distribution sont les mêmes que pour chaque condition.$p(x_i \mid x_{-i})$Pour de nombreux modèles, c'est très direct:
- 贝叶斯网络(Bayesian Network): conditions réparties par la structure obtenue
- Mélange gaussienne: conditions de distribution pour la distribution gaussienne
- 伊辛模型(Ising Model): chaque condition de rotation est répartie uniquement en fonction de son voisin

Le taux d'acceptation est toujours de 1 (pour chaque proposition), car le taux de répartition des conditions précises répond automatiquement à un équivoque.

**局限。**Lorsque les variables sont très liées, la combinaison est lente, car une seule variable est renouvelée, et les mouvements ne peuvent être effectués dans des directions de grande ampleur.

### 温度采样:用于大语言模型(Prépare des échantillons de température (Utilisés dans les LLM))

语言模型为词表中的每个词元输出逻辑值 $z_1, \ldots, z_V$◊ Softmax 将其转换为概率──温度(Temperature)

```text
p_i = exp(z_i / T) / sum(exp(z_j / T))

T = 1.0: 标准 softmax（原始分布）
T -> 0:  argmax（确定性，总选逻辑值最高的词元）
T -> inf: 均匀（所有词元等概率）
T < 1.0: 使分布更尖锐（更有把握、多样性更低）
T > 1.0: 使分布更平坦（把握更低、多样性更高）
```

**原理。**Pour déduire la valeur logique$T < 1$Il y aura une différence plus grande entre eux.$z_1 = 2$且 $z_2 = 1$, à l' exception de$T = 0.5$Je suis là.$z_1/T = 4$et $z_2/T = 2$, la différence est plus grande. À travers le softmax, les mots ayant la valeur logique la plus élevée obtiennent une part de probabilité beaucoup plus grande.

**实践中：**
- $T = 0.0$:贪心解码(Greedy Decoding), le plus adapté à la réalité
- $T = 0.3\text{-}0.7$:略具创造性, adapté à la génération de code
- $T = 0.7\text{-}1.0$: plus équilibré, adapté au dialogue général
- $T = 1.0\text{-}1.5$: Création de l'écriture
- $T > 1.5$Ça va, ça va.

La température ne change pas les mots qui peuvent être choisis, mais change la distribution à la probabilité de chaque mot.

### Le premier échantillon est le premier échantillon.

Le plus haut niveau de la probabilité de la sélection des candidats est le plus élevé.$k$个词元,再归一化,并从这个受限集合中采样.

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

Le problème réside dans le fait que la répartition des mots est un problème.$k$固定, non conforme aux changements de texte.$k = 40$仍允许 39 个备选项──模型不确定时(概率分布在 1000 个词元上),$k = 40$Il est également exclu des choix raisonnables.

### Le premier échantillon (nucleus)

Le nombre de mots en nombre fixe ne reste pas le même, mais le taux de probabilité cumulative est supérieur à 1.$p$Le plus petit groupe de mots.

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

模型有把握时,核采样 (Nucleus Sampling) ne conserve que quelques mots (possibles 2-3);模型不确定时,则保留很多 (possibles 200) ⋅

**常见组合：**
- 温度 0.7 + top-p 0.9: bon réglage général
- 温度 0.0(贪心): le plus adapté à la tâche de détermination
- 温度 1.0 + top-k 50:Fan 等人(2018)

Le top-k et le top-p peuvent être combinés, d'abord appliquer le top-k, puis appliquer le reste du ensemble au top-p。

### Tricles de réparamétrisation (utilisés dans les VAEs))

变分自编码器 (VAE) va entrer le code pour une distribution potentielle dans l'espace, de cette distribution à la prise, puis de nouveau le modèle à la prise, en suivant cette étude.

```text
标准采样（不可微）：
  z ~ N(mu, sigma^2)

  随机性阻断梯度流。
  d/d_mu [sample from N(mu, sigma^2)] = ???
```

Les techniques de séquestration seront séparées au hasard des séquestrations:

```text
重参数化采样：
  epsilon ~ N(0, 1)          （固定的随机噪声，无参数）
  z = mu + sigma * epsilon   （参数的确定性函数）

  现在 z 是 mu 和 sigma 的确定性可微函数。
  d(z)/d(mu) = 1
  d(z)/d(sigma) = epsilon

  梯度通过 mu 和 sigma 流动。
```

Cette méthode est efficace, parce que $\mathcal{N}(\mu, \sigma^2)$Avec $\mu + \sigma \cdot \mathcal{N}(0, 1)$具有相同分布──关键洞见是: 把随机性移至无参数的来源$\epsilon$), le modèle sera exprimé en paramètres variables.

**在 VAE 训练循环中：**
1. 编码器 pour chaque entrée et sortie $\mu$et $\log(\sigma^2)$
2. 采样 $\epsilon \sim \mathcal{N}(0, 1)$
3. 计算 $z = \mu + \sigma \epsilon$
4. - Je suis désolé .$z$Ét reconstruire
5. 通过步骤 4、3、2、1 反向传播 (à travers le troisième pas, donc en mesure de réaliser)

 sans techniques de répartition, on ne peut pas utiliser les techniques de formation de VAE à l'encontre de la direction de propagation                                                                                                                                                                                                                                               

### Gumbel-Softmax:可微类别采样(Gumbel-Softmax (échantillonnage catégorique différenciable))

Les techniques de séquencement sont adaptées à la distribution continue, mais nécessitent une autre méthode.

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

Gumbel-Softmax 产生离散样本的连续松(Continuous Relaxation)。输出是概率向量(软独热),而不是硬独热──梯度通过软max 流动──训练时可以使用直通估计器(Straight-Through Estimator):前向传播使用硬 argmax,反向传播则使用软 Gumbel-Softmax 梯度──

**应用：**
- VAE
- Néural Architecture Search, sélectionner l'opération)
- 硬注意力(Hard Attention) mécanisme
- 具有离散动作强化学习 (voir le titre)

### 分层采样(Prépare des échantillons stratifiés)

Le modèle standard de montage peut être laissé accidentellement dans l'espace de l'échantillon.

```text
标准蒙特卡洛：
  从 [0, 1] 中均匀采样 N 个点
  某些区域可能聚集了样本，另一些存在空隙

分层采样：
  将 [0, 1] 划分为 N 个等大的层：[0, 1/N), [1/N, 2/N), ..., [(N-1)/N, 1)
  在每层内均匀采样一个点
  x_i = (i + u_i) / N   where u_i ~ Uniform(0, 1),  i = 0, ..., N-1
```

Les différences de couches sont toujours inférieures ou égales à celles de la norme de la carte:

```text
Var(stratified) <= Var(standard Monte Carlo)

f(x) 平滑变化时，改进最大。
对于分段常数函数，分层采样是精确的。
```

**应用：**
- Numéro de valeur (en français)
- 训练数据划分(assurer chaque fraction classe équilibre)
- 带分层的重要性采样 (组合两种技术)
- Les champs de radiation neurale (NeRF) utilisés sur les rayons de la phase

### Avec le modèle de diffusion de connexion

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $T$步向图像加入高斯噪音, jusqu'à ce qu'il devienne pur bruit.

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

Contact avec le cours:
- Chaque étape de débogage utilise des techniques de régénération de la pression du bruit, de la détermination de la réaction.
- La répartition du bruit$\lbrace \alpha_t \rbrace$控制一种温度退火 (Temperature annealing) processus
- 训练使用蒙特卡洛估计近似证据下界(Evidence Lower Bound,ELBO)
- L'échantillonnage ancestral (en anglais: ancestral sampling) est une chaîne de données, chaque étape dépendant uniquement de l'état actuel.

L'ensemble du processus de production d'images est de la même manière: à partir du bruit, chaque étape est conditionnée par le modèle de décoloration du bruit, à partir d'une version légèrement plus bruyante.

```figure
monte-carlo-pi
```

## 动手实现(Cachez-le)

### 第 1 步:均与逆 CDF采样(Étapes 1: Prélèvement uniforme et inverse de CDF)

```python
import math
import random

def sample_uniform(a, b):
    return a + (b - a) * random.random()

def sample_exponential_inverse_cdf(lam):
    u = random.random()
    return -math.log(u) / lam
```

Produit de 10 000 échantillons de distribution d'indices, valeur moyenne de l'évaluation$1/\lambda$Il y a une autre.

### 第2 步: rejet de l'échantillonnage

```python
def rejection_sample(target_pdf, proposal_sample, proposal_pdf, M):
    while True:
        x = proposal_sample()
        u = random.random()
        if u < target_pdf(x) / (M * proposal_pdf(x)):
            return x
```

Utilisation de l'échantillon de décomposition de l'échantillon de décomposition de l'échantillon de décomposition de l'échantillon de décomposition de l'échantillon de décomposition de l'échantillon de décomposition de l'échantillon de décomposition de l'échantillon de décomposition de l'échantillon de décomposition de l'échantillon de décomposition de l'échantillon de décomposition de l'échantillon de décomposition de l'échantillon de décomposition de l'échantillon de décomposition de l'échantillon de décomposition de l'échantillon de décomposition de la décomposition de l'échantillon de décomposition de la décomposition de la décomposition de l'échantillon de décomposition de la décomposition de la décomposition de la décomposition de l'échantillon de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de la décomposition de

### 第 3 步: importance采样(Étapes 3: Prélèvement d'échantillons d'importance)

```python
def importance_sampling_estimate(f, target_pdf, proposal_pdf, proposal_sample, n):
    total = 0
    for _ in range(n):
        x = proposal_sample()
        w = target_pdf(x) / proposal_pdf(x)
        total += f(x) * w
    return total / n
```

Utilisation moyenne de la distribution de la proposition$\mathbb{E}[X^2]$, avec déjà connues$\mu^2 + \sigma^2$Il est également possible de faire des observations.

### 第 4 步: Mont Carlo estimation de pi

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

### 第 5 步:Métropolis-Hastings MCMC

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

Du double sommet à la chaîne de distribution.

### Étape 6: Prise d'échantillons par Gibbs)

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

### 第7 步: température de prise de vue (étape 7: échantillonnage de température)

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

展示 how temperature change a group of words ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅                                                                                                                                                                                                                                                                                     

### 第8 étape: Prise d'échantillons de haut en haut et de haut en haut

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

### 第9 步:重参数化技巧(Étapes 9: Régraphémétrisation)

```python
def reparam_sample(mu, sigma):
    epsilon = random.gauss(0, 1)
    return mu + sigma * epsilon

def reparam_gradient(mu, sigma, epsilon):
    dz_dmu = 1.0
    dz_dsigma = epsilon
    return dz_dmu, dz_dsigma
```

La démonstration peut être effectuée par le biais d'échantillons de masse, mais pas directement.

### La première étape est la suivante:

```python
def gumbel_sample():
    u = random.random()
    return -math.log(-math.log(u))

def gumbel_softmax(logits, temperature):
    gumbels = [math.log(p) + gumbel_sample() for p in logits]
    return softmax([g / temperature for g in gumbels])
```

☐ la réduction de la température permet de faire approcher la production de la température unique.

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `code/sampling.py`Il y a une autre.

TypeScript 移植 version est disponible `code/sampling.ts`Il utilise un générateur de graines aléatoires indépendant, ce qui rend le nombre de générations aléatoires générés différent de celui de Python.

## 实际应用(Utilisez-le)

Utilisation NumPy 和 SciPy de la version de production suivante:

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

MCMC à grande échelle
- PyMC: utiliser un échantillon sans défaut, NUTS, c'est-à-dire adapté à Hamilton Monte Carlo, HMC))
- émetteur:集成 MCMC 采样器
- NumPyro/JAX: graphique traitement de l'unité de traitement graphique, GPU) accélérer MCMC

Vous avez mis en œuvre ces méthodes depuis le zéro, maintenant vous savez ce qu'elles sont utilisées pour faire.

## 练习(Les exercices)

1. Pour la distribution de l'emploi, la distribution de l'emploi est une réaction à la demande de l'emploi.$F(x) = 0.5 + \arctan(x)/\pi$ générer 10 000 échantillons, en utilisant des images directes et PDF réelles pour les dessins.

2. Utilisation Uniform(0, 1) 提议分布,通过拒绝采样生成 Beta(2, 5) 分布的样本──将接受样本与真实Beta PDF对照绘制──理论接受率是多少?

3. Utilisez 1000, 10 000 et 100 000 échantillons, selon les estimations de Monte Carlo.$\sin(x)$De 0 à $\pi$Les résultats de la recherche ont été obtenus en fonction des résultats obtenus.$O(1/\sqrt{N})$- Je suis désolé.

4.  réaliser Metropolis-Hastings, de la distribution à la seconde dimension $p(x, y)$En moyenne, sa densité est équivalente à$\exp(-(x^2 y^2 + x^2 + y^2 - 8x - 8y) / 2)$◊ dessiner des échantillons et des chaînes de trajets, essayer de différencier les normes de propositions.

5. 构建完整文本生成演示:给定一个含有10个词及其逻辑值的词表,分别用 (a) 贪心、((b) temperature=0.7、(c) top-k=3、((d) top-p=0.9 生成20个词元的序列──比较5次运行的输出多样性──

### 提示(Des conseils)

**练习 1。**Pour le$x$- Je suis désolé .$u = F(x)$Je suis là .$x = \tan(\pi(u - 0.5))$ S'il est possible de vérifier si le nombre de échantillons est proche de 0, et si environ 6% des échantillons sont satisfaits $\lvert x \rvert > 10$(即 $1 - (2/\pi)\arctan(10)$)。

**练习 2。**Beta(2, 5) 密度为 $30x(1-x)^4$◊ Demandez à sortir parmi les nombreux $x = 1/5$La valeur maximale de la valeur est de`rejection_sample`Le centre$M$ taux d'acceptation théorique$1/M$, en proportion de la proposition que vous acceptez.

**练习 3。**精确值为 2──对每个 $n$调用 `monte_carlo_integral(math.sin, 0, math.pi, n)`, et plusieurs séries différentes à répétition par opération.$n$增大 10 倍时, moyenne de l'erreur devrait diminuer environ $\sqrt{10} \approx 3.2$Je suis là.

**练习 4。** écrivez l'objectif de la distribution par rapport à la densité numérique $-(x^2 y^2 + x^2 + y^2 - 8x - 8y)/2$, et le transmettra à`metropolis_hastings_2d` enregistrer le taux d'acceptation de chaque proposition selon les critères de la réaction: la valeur de trop petit est acceptée presque à chaque fois mais le mouvement est lent, la valeur trop grande est presque à chaque fois rejetée.

**练习 5。**贪心解码在每一步选取最大逻辑值索引――对其余三种方法使用 `temperature_sample`- Je suis là.`top_k_sample`et `top_p_sample` La séquence doit être entièrement identique dans les 5 séries, de sorte que le nombre de séquences différentes de chaque méthode statistique peut être mesuré en diversité.

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [Holbrook（2023）：Metropolis-Hastings 算法](https://arxiv.org/abs/2304.07010):MCMC 基础的详细教程
- [Jang、Gu、Poole（2017）：使用 Gumbel-Softmax 的类别重参数化](https://arxiv.org/abs/1611.01144)Le projet de loi sur les droits de l'homme
- [Holtzman 等（2020）：神经文本退化的奇特现象](https://arxiv.org/abs/1904.09751): nucléaire
- [Kingma 与 Welling（2014）：自编码变分贝叶斯](https://arxiv.org/abs/1312.6114): introduction de l'essai de la VAE sur les techniques de réparation
- [Ho、Jain、Abbeel（2020）：去噪扩散概率模型（Denoising Diffusion Probabilistic Models，DDPM）](https://arxiv.org/abs/2006.11239):DDPM va se connecter à la production d'images
