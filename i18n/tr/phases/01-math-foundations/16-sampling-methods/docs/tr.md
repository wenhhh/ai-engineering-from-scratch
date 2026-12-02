# 采样方法(Özleme yöntemleri)

> 采样是 AI 探索可能性空间的方式──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 06-07 课（概率、贝叶斯定理，Probability, Bayes' Theorem）
**Time:** ~120 分钟

## 学习目标(Eğitim hedefleri)

- Sadece ortalama 随机数, sıfırdan 逆累积分布函数 拒绝采样和重要性采样
- 为语言模型词元(Token) generating 构建温度、top-k 和 top-p(核)采样
- 解释重参数化技巧(Reparameterization Trick), ve neden kodlayıcıdaki ters yönlü yayılmaların şablon işlemleri üzerinden geçebilmesini sağlar
- 运行 Metropolis-Hastings 马尔可夫链蒙特卡洛(Markov Chain Monte Carlo,MCMC),

## 问题(Problem)

语言模型处理完提示词(Prompt), oluşan bir oluşturmak için 50.000 个逻辑值 (logits) 的向量,词表中的每个词元对应一个――现在它必须选择一个,怎么选?

Eğer genel seçim olasılıkları en yüksek kelimeler ise, her cevap aynıdır, belirlenir ama tek düzenlidir. Eğer genel seçim olasılıkları en yüksek kelimeler ise, çıkışlar bir karmaşıklık haline gelir.

采样不仅用于文本生成──强化学习(Reinforcement Learning,RL) 采样轨迹估计策略梯度──变分自编码器──变分自编码器──变化自编码器,VAE) 采样中采样中采样中采样中采样中采样中采样中采样中,并让反向传播穿越随机性,从而学习潜在表示──扩散模型── Diffusion Model (Difusion Model) 采样噪声并代去噪声生成图像──蒙特卡洛方法──蒙特卡洛方法) 估计没有闭式解的积分──MCMC 算法探索无法举举高维后验分布──

Her bir üretilen AI  sistemi bir örneklem sistemidir. Seçim stratejisi, çıkışın kalitesini, çeşitliliğini ve kontrol edilebilirliğini belirler.

## 核心概念(Köncept)

### 采样为何重要 (Neden örnekleme önemli)

AI ve makinelerle öğrenme (Machine Learning, ML) arasında, dört temel rolü de vardır:

**生成（Generation）。**语言模型、扩散模型和生成对抗网络 (Generative Adversarial Network, GAN) 采样通过采样产生输出──采样算法直接控制创造性、连贯性与多样性──温度、top-k 和核采样是工程师的每日调整参数──采样算法直接控制创造性、连贯性与多样性──温度、top-k 和核采样是工程师的每日调整参数──采样算法直接控制创造性、连贯性与多样性──温度、top-k 和核采样是工程师的每日调整参数──采样算法是工程师的每日调整参数──采样算法是采样算法的直接控制创造性、连贯性与多样性──温度、top-k 和核采样是工程师的每日调整参数──采样是工程师的每日调整参数──采样的数是采样的数

**训练（Training）。**随机梯度下降(Stochastic Gradient Descent,SGD)采样小批次──随机失活──Dropout)采样需要停用神经元──数据增强──Data Augmentation)采样随机变换──重要性采样◆Importance Sampling) 样本重新赋权,以降低强化学习◆PPO、TRPO) 中的梯度方差──

**估计（Estimation）。**Makine öğrenimindeki birçok miktar kapalı olarak çözülmemiştir, örneğin, veri dağılımında beklenmedik kayıp, enerji modeli (Energy-Based Model)  Depoşman Fonksiyonu, Bayesian Inference (Bayesian Inference)                                                                                                                                                                                                                                 

**探索（Exploration）。**MCMC 算法探索贝叶斯推断中的后验分布──进化策略──Evolusiyonel Stratejilar) 采样参数扰动──普森采样── Thompson Sampling) 多臂老虎机问题中平衡探索与利用──

核心挑战是: You can only directly from simple distribution (Hazırlı ≠ Doğru Durum) 中采样;; diğer dağılımlara karşı, bir yöntem gerektirir, basit örneği hedef dağılımdan gelen örneğe dönüştürür.

### 均随机采样(Yöntemli örnekleme)

Her türlü örnekleme yönteminin başlangıcı bu.$[0, 1)$內值,其中各等长子区间具有相同概率──

```text
U ~ Uniform(0, 1)

P(a <= U <= b) = b - a    for 0 <= a <= b <= 1

性质：
  E[U] = 0.5
  Var(U) = 1/12
```

- Ne ?$n$个元素的离散集合中均采样,生成 $U$Geri dönmedi .$\lfloor n U \rfloor$❖ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒  ⇒ ⇒    ⇒  ⇒   ⇒     ⇒     ⇒     ⇒            ⇒                                                                                                                                                                                                                                                                $[a, b]$Çekim, hesap$a + (b - a) U$- Evet.

关键洞见: 单个均随机数所包含的随机性,恰好足以产生任意分布的一个样本──在找到正确的变化──

### 逆累积分布函数法与逆变换采样(Inverse CDF Method (Inverse Transform Sampling))

累积分布函数 (CDF) 累积分布函数 (CDF) 累积分布函数) 累积分布函数 (CDF) 累积分布函数) 累积分布函数 (CDF) 累积分布函数) 累积分布函数 (CDF) 累积分布函数) 累积分布函数 (CDF) 累积分布函数 (CDF) 累积分布函数) 累积分布函数 (CDF) 累积分布函数 (CDF) 累积分布函数) 累积分布函数 (CDF) 累积分布函数) 累积分布函数 (CDF) 累积分布函数 (CDF) 累积分布函数) 累积分数 (D) 累积分数值 (D) 概率) 概率:

```text
F(x) = P(X <= x)

性质：
  F 单调不减
  F(-inf) = 0
  F(+inf) = 1
  F 将实数轴映射到 [0, 1]
```

逆 CDF 将概率映射回数值──如果$U \sim \text{Uniform}(0, 1)$- Öyleyse .$X = F^{-1}(U)$Hedef dağılımına göre.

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

Yazmaya çalış .$F^{-1}$Bu yöntem çok uygundur. Normal dağılım CDF'ye karşı kapalı değildir. Bu nedenle Box-Muller veya sayısal yaklaşım gibi diğer yöntemler gerekmektedir.

**离散版本：**Çekilme dağılımına, CDF oluşturma ile, üretilme$U$, yeniden bulma ve ilk kez aşma$U$Bu da 6. ders.`sample_categorical`Yapım biçimi:

### 拒绝采样(Refusal Sampling)

无法求逆 CDF,但能计算目标概率密度函数 (PDF), bile bile bile bile bile bile bile bile bile bile bile bile bile bile bile kullanılabilir 拒绝采样.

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

界 $M$越紧, kabul oranı越高──在低维(1-3 维) 中, 拒绝采样效果很好──在高维中, 提议空间的大部分体积被拒绝, 接受率指数下降──这就是拒绝采样维度灾难(Curs of Dimensionality)──

**示例：从截断正态分布中采样。**Kesin bölge üzerinde kullanım ortalama öneriler dağıtımı$M$Bu bölge içinde PDF'in en büyük değeri

**示例：从半圆中采样。**Dış düzlemde ortalama öneriler, eğer nokta yarım döngü içinde düşerse kabul edilir.$\pi$:                                                                                                                                                                                                                                                              $\pi/4$- Evet.

### 重要性采样 (Önemlilik Örnekleme)

Bazen hedef dağıtımına ihtiyacın yok.$p(x)$Bu bir tahmin.$p(x)$Üstelik, başta başka bir dağılım var.$q(x)$Şablonı...

```text
目标：估计 E_p[f(x)] = integral of f(x) * p(x) dx

改写：
  E_p[f(x)] = integral of f(x) * (p(x)/q(x)) * q(x) dx
            = E_q[f(x) * w(x)]

其中 w(x) = p(x) / q(x) 为重要性权重。

估计量：
  E_p[f(x)] ~ (1/N) * sum(f(x_i) * w(x_i))    where x_i ~ q(x)
```

Bu, güçlü bir bilimsel eğitimde çok önemlidir. Yakın sonu stratejileri optimize ederken, eski stratejileri kullanırsın.$\pi_{\text{old}}$收集轨迹, ama yeni stratejileri iyileştirmeyi umuyorum $\pi_{\text{new}}$◊ önem 权重为$\pi_{\text{new}}(a \mid s) / \pi_{\text{old}}(a \mid s)$❖PPO                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          

Önemlilik                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          $q$ile$p$Çok benzerlik var.$q$ile$p$差异很大,少数样本得到巨大的权重并主导估计――自归化重要性采样 (Öz-Normalized Importance Sampling) 通过除以权重总和来减轻这个问题:

```math
\mathbb{E}_p[f(x)] \approx \frac{\sum_i w_i \, f(x_i)}{\sum_i w_i}
```

### 蒙特卡洛 tahmin(Monte Carlo tahmin)

蒙特卡洛 tahminleri, 随机样本求平均来近似积分,大数定律 (Büyük Sayılar Kanunu) ⇒ 收──

```text
目标：估计定义域 D 上的 I = integral of g(x) dx

方法：
  1. 从 D 中均匀采样 x_1, ..., x_N
  2. I ~ (Volume of D / N) * sum(g(x_i))

误差：O(1 / sqrt(N))，与维数无关
```

Bu nedenle, ağlamaların kullanılamaması yüksek boyutlu alanlarda, Monte Carlo yöntemi baskın bir konumdadır.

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

### 马尔可夫链蒙特卡洛:Metropole-Hastings(Markov Chain Monte Carlo (MCMC):Metropole-Hastings)

MCMC 构建一条平稳分布 (Stajyal Distribution) 目标分布 (Stajyal Distribution) $p(x)$Markov zinciri. Yeterince adımlar geçtikten sonra zincirdeki örnekler neredeyse $p(x)$- Evet.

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

"Köçü"$(q(x' \mid x) = q(x \mid x'))$, değerini basitleştirmek için$p(x')/p(x)$Bu ilk Metropolis algoritması.

**原理。**接受规则保证细致平衡(Detaylı Tıklama):处于 $x$- Hayır , gitme .$x'$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $x'$- Hayır , gitme .$x$概率──细致平衡 anlamı $p(x)$Bu zincirin düz dağılımıdır.

**实践注意事项：**
- 预热(Burn-in): bırakılan zincir dengele ulaşmak
- 抽稀(Dünnlenme): 每 $k$个样本保留一个,减少自相关
- Önergi ölçüsü: 过小则链移动缓慢(接受率高、探索慢); 过大则大部分提议被拒绝(接受率低、停在原地)
- Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek Yüksek

### 吉布斯采样(Gibbs Örnekleme)

Gibbs'in örneği, çok değişkenlik dağılımının MCMC özel örneğidir. Tüm boyutların hareketini tek seferde önermez, tersine koşul dağılımından her seferinde bir değişken yenilir.

```text
目标：p(x_1, x_2, ..., x_d)

算法：
  每次迭代 t：
    采样 x_1^{t+1} ~ p(x_1 | x_2^t, x_3^t, ..., x_d^t)
    采样 x_2^{t+1} ~ p(x_2 | x_1^{t+1}, x_3^t, ..., x_d^t)
    ...
    采样 x_d^{t+1} ~ p(x_d | x_1^{t+1}, x_2^{t+1}, ..., x_{d-1}^{t+1})
```

                                                                                                                                                                                                                                                              $p(x_i \mid x_{-i})$Birçok model için, bu çok doğrudan:
- Bayesian Network: koşullar yapı tarafından dağıtıldı
- 高斯混合(Gaussian Mix): koşullar dağılım için高斯 dağılım
- 伊辛模型(İzing Model): Her bir çevrim koşullarının dağılımı sadece komşusuna bağlıdır

接受率始终为1 (her teklif kabul edilir), çünkü belirli koşullardan ayrıntılı bir dengeleme oranı otomatik olarak gerçekleşir.

**局限。**Değişiklikler yüksek bir ilişki içindeyken, Gibbs'in karışımı yavaş olur, çünkü bir değişikliğin tek bir kez yenilenmesi, dağılımı boyunca bölünmüş olan köşeler için büyük bir adım hareket edemez.

### 温度采样:用于大语言模型(Temperature Sampling (LLM'lerde kullanılır))

语言模型为词表中的每个词元输出逻辑值 $z_1, \ldots, z_V$◊Softmax 将其转换为概率──温度(temperature) 在软max 前重新缩放逻辑值:

```text
p_i = exp(z_i / T) / sum(exp(z_j / T))

T = 1.0: 标准 softmax（原始分布）
T -> 0:  argmax（确定性，总选逻辑值最高的词元）
T -> inf: 均匀（所有词元等概率）
T < 1.0: 使分布更尖锐（更有把握、多样性更低）
T > 1.0: 使分布更平坦（把握更低、多样性更高）
```

**原理。**Logiği değerden çıkarmak$T < 1$Arasındaki farkı artıracağım.$z_1 = 2$Ve$z_2 = 1$, dışı$T = 0.5$- Sonra al .$z_1/T = 4$和 $z_2/T = 2$, fark daha büyüktür. Yumuşaklık maksimumından geçerek, en yüksek mantıksal değerli kelimeler daha büyük bir olasılık payına sahip olur.

**实践中：**
- $T = 0.0$:贪心解码(Greedy Decoding), en uygun faktörel soru cevap
- $T = 0.3\text{-}0.7$:略具创造性,适合代码生成
- $T = 0.7\text{-}1.0$: daha dengeli, adapt adapt à la conversation générale
- $T = 1.0\text{-}1.5$Şöyle diyor:
- $T > 1.5$Çok az işe yarıyor.

温度 değişmez hangi kelimeler seçilebilir, tersine değişir her kelimenin olasılık kalitesi için dağılımı.

### Top-k 采样(Top-k Örnekleme)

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

Top-k 防止模型选中词表分布长尾中极不可能的词元(错字、无意义内容) ⋅ sorun ⋅$k$固定,不随上下文变化──模型很有把握时(一个词元概率为95%),$k = 40$仍允许 39 个备选项──模型不确定时(概率分散在 1000 个词元上),$k = 40$Ayrıca makul seçimleri de ortadan kaldıracağım.

### Üst-p 核采样(Üst-p (Nukleus) Örnekleme)

Top-p 采样动态调整候选集合大小──;$p$En küçük kelime toplamı:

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

Model Bilinmezde, Birlikte 200 adet kalır. Bu özdeyiş davranışı, nükleer örneklemenin genellikle üst-k'den daha iyi bir metinde oluşmasını sağlar.

**常见组合：**
- 温度 0.7 + üst-p 0.9: İyi genel ayar
- 温度 0.0(贪心): en uygun belirlenme görevi
- 温度 1.0 + top-k 50: Fan 等人(2018)

Top-k ile top-p bir araya gelebilir, önce top-k, sonra kalan toplam top-p uygulamaya yeniden.

### 重参数化技巧:用于变分自编码器(Reparameterization Trick (VAEs'de kullanılır))

变分自编码器 (VAE) 变分自编码器 (VAE) 变分自编码器 (VAE) 变分自编码器 (VAE) 变分自编码器 (VAE) 变分自编码器) 变分自编码器 (VAE) 变分自编码器 (VAE) 变分自编码器 (VAE) 变分自编码器) 变分自编码器 (VAE) 变分自编码器 (VAE) 变分自编码器) 变分分编码将输入编码为潜在空间中的分布,从该分布中采样,再将样本解码回来,以此学习.问题在于:反向传播无法穿越采样操作――

```text
标准采样（不可微）：
  z ~ N(mu, sigma^2)

  随机性阻断梯度流。
  d/d_mu [sample from N(mu, sigma^2)] = ???
```

Ağır parametreleme teknikleri, parametre ile rastlantılı olarak ayrılır:

```text
重参数化采样：
  epsilon ~ N(0, 1)          （固定的随机噪声，无参数）
  z = mu + sigma * epsilon   （参数的确定性函数）

  现在 z 是 mu 和 sigma 的确定性可微函数。
  d(z)/d(mu) = 1
  d(z)/d(sigma) = epsilon

  梯度通过 mu 和 sigma 流动。
```

Bu yöntem işe yarıyor, çünkü.$\mathcal{N}(\mu, \sigma^2)$ile$\mu + \sigma \cdot \mathcal{N}(0, 1)$具有相同分布──关键洞见是: 把随机性移至无参数的来源$\epsilon$), yeniden örnekleri göstermek için parametre biçimindeki değişimleri göstermek için

**在 VAE 训练循环中：**
1. 编码器为每输入输出 $\mu$和 $\log(\sigma^2)$
2. 采样 $\epsilon \sim \mathcal{N}(0, 1)$
3. 计算 $z = \mu + \sigma \epsilon$
4. - Çıkış .$z$Yeniden inşaat
5. 通過步骤 4、3、2、1 反向传播 (第 3 步可微, böylece gerçekleşebilir)

⇒ ağır parametreleme tekniği olmadan, standart v.a.e.e.

### Gumbel-Softmax:可微类别采样(Gumbel-Softmax (Özelleme kategorisi)

Ağırlıklı dağılım için uygulanabilir olan ağırlıklı sayısal teknikler, ayrı ayrı sınıf dağılımlarına başka bir yöntem gerektirir.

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

Gumbel-Softmax 产生离散样本的连续松(Continuous Relaxation) ・・・输出是概率向量(软独热),而不是硬独热。梯度通过软max 流动。训练时可使用直通估计器(Straight-Through Estimator):前向传播使用硬 argmax,反向传播则使用软 Gumbel-Softmax 梯度。

**应用：**
- VAE'de dağılımın potansiyel değişimi
- 神经架构搜索(Nöral Mimarlık Arama,选择离散操作)
- 硬注意力(Kesin Dikkat) mekanizması
- 具有散动的强化学习 具有散动的强化学习 具有散动的强化学习 具有散动的强化学习 具有散动的强化学习 具有散动的强化学习 具有散动的强化学习 具有散动的强化学习 具有散动的强化学习 具有散动的强化学习 具有散动的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学习 的强化学

### 分层采样(Stratigasyonlu Örnekleme)

標準蒙特卡洛采樣可能偶然在样本空間中留下空隙──分层采樣將空間分為若干層,并從每層采樣中,以確保均覆蓋──

```text
标准蒙特卡洛：
  从 [0, 1] 中均匀采样 N 个点
  某些区域可能聚集了样本，另一些存在空隙

分层采样：
  将 [0, 1] 划分为 N 个等大的层：[0, 1/N), [1/N, 2/N), ..., [(N-1)/N, 1)
  在每层内均匀采样一个点
  x_i = (i + u_i) / N   where u_i ~ Uniform(0, 1),  i = 0, ..., N-1
```

Bölümsel açıdan farklılıklar her zaman standart Monte Carlo'ya eşit veya küçüktür:

```text
Var(stratified) <= Var(standard Monte Carlo)

f(x) 平滑变化时，改进最大。
对于分段常数函数，分层采样是精确的。
```

**应用：**
- Numara: "Sadece bir tane daha var".
- 训练数据划分(确保每折类别平衡)
- 带分层的重要性采样 (组合两种技术)
- Neural Radiance Fields, NeRF)

### • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • •

扩散模型采样过程生成图像──前向过程分 $T$步向图像加入高斯噪音,直到变成纯噪音──反向过程学习去噪音,逐步恢复原始图像──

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

Bu ders yöntemine bağlanın:
- Her ses çıkartma adımında yeniden parametreleme teknikleri kullanılır.
- 噪音调度 $\lbrace \alpha_t \rbrace$控制一种温度退火 (temperature annealing) süreci
- 訓練使用蒙特卡洛估算近似证据下界(Evidence Lower Bound,ELBO)
- 扩散模型中的祖先采样 (Ancestral Sampling) bir karmaşık zincirdir, her adım sadece mevcut durumdan asılıdır.

Tüm görüntü üretimi süreci bir çağdaş örnekle oluşur: gürültüden başlayarak, her adım, öğrenilmeye yönelik bir gürültü modeli ile koşullandırılır, bir gürültü az miktarda sürümü olarak.

```figure
monte-carlo-pi
```

## 动手实现(Build It)

### 第 1 步:均与逆 CDF采样(Adım 1: Teker ve ters CDF örneklemesi)

```python
import math
import random

def sample_uniform(a, b):
    return a + (b - a) * random.random()

def sample_exponential_inverse_cdf(lam):
    u = random.random()
    return -math.log(u) / lam
```

生成 10,000 指数分布样本,验证平均值为 $1/\lambda$- Evet.

### 第2 adım: reddetme örneği

```python
def rejection_sample(target_pdf, proposal_sample, proposal_pdf, M):
    while True:
        x = proposal_sample()
        u = random.random()
        if u < target_pdf(x) / (M * proposal_pdf(x)):
            return x
```

Uygulama, kesimsel normal dağılım örneği, çizim örneği, doğru dağılım biçimi,

### 第3 步: önem değerlendirme (Adım 3: Önemlilik örneği)

```python
def importance_sampling_estimate(f, target_pdf, proposal_pdf, proposal_sample, n):
    total = 0
    for _ in range(n):
        x = proposal_sample()
        w = target_pdf(x) / proposal_pdf(x)
        total += f(x) * w
    return total / n
```

Uygulamalar %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2 %2$\mathbb{E}[X^2]$, with already known answer($\mu^2 + \sigma^2$) karşılaştırma

### 第 4 步: Monte Carlo tahmin pi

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

### 第 5 步:Metropolis-Hastings MCMC(Adım 5: Metropolis-Hastings MCMC)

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

İki yüksek dağılımın karışımı arasında, iki yüksek dağılımın dağılımını görülebilir hale getirmek için bir yol vardır.

### 第6 步: Gibbs采样(Sat 6: Gibbs örneği)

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

### 第7 步: temperatur采样(Adım 7: Temperatür örneği)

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

展示温度如何改变一组词元逻辑值对应的输出分布──

### 第8 步:Top-k vs top-p 采样(Adım 8: Top-k ve top-p örnekleme)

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

### 第9 步:重参数化技巧(Adım 9: Reparameterizasyon hilesi)

```python
def reparam_sample(mu, sigma):
    epsilon = random.gauss(0, 1)
    return mu + sigma * epsilon

def reparam_gradient(mu, sigma, epsilon):
    dz_dmu = 1.0
    dz_dsigma = epsilon
    return dz_dmu, dz_dsigma
```

演示梯度, ağır parametrelik örnek akışıyla hareket edebilir, ancak doğrudan örnekle geçemez.

### 第 10 步:Gumbel-Softmax

```python
def gumbel_sample():
    u = random.random()
    return -math.log(-math.log(u))

def gumbel_softmax(logits, temperature):
    gumbels = [math.log(p) + gumbel_sample() for p in logits]
    return softmax([g / temperature for g in gumbels])
```

                                                                                                                                                                                                                                                              

Tüm görülebilirliklerle birlikte`code/sampling.py`- Evet.

TypeScript 移植 versiyonu bulunmaktadır`code/sampling.ts`️ bağımsız bir ️seçe üreticisi kullanır, bu nedenle oluşan ️seçe sayısı Python ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ ️ 

## 实际应用(Use It)

NumPy ve SciPy'nin üretim sürümü aşağıdaki şekilde kullanılıyor:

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

Büyük MCMC Özel Kullanım:
- PyMC: kullanılmaz başlı tasmarım makinesi, NUTS,即自适应哈密顿蒙特卡洛,
- MCMC 采样器
- NumPyro/JAX:图形处理器(Graphics Processing Unit,GPU)加速的 MCMC

Bu yöntemleri neredeyse hiç uygulamadın. Şimdi ne yapmayı öğrendin.

## 练习(Eğitimler)

1. Çekil Çekilme (Cauchy Distribution)$F(x) = 0.5 + \arctan(x)/\pi$❖ 10.000  örnek üretmek, doğrudan resim ile gerçek PDF resim yapmak için ❖ dikkat çekim fenomeni, yani uzak merkez son değeri ❖

2. Uygulayıcı 0, 1) 提议分布,通过拒绝采样生成 Beta(2, 5) 分布的样本──将接受样本与真实Beta PDF对照绘制──理论接受率是多少?

3. - 1000, 10.000 ve 100.000 örnek kullanın.$\sin(x)$0'dan 'e kadar$\pi$Bu nedenle, bu durumun bir diğer nedeni de, bir diğerinin de, bir diğerinin de, bir diğerinin de, bir diğerinin de, bir diğerinin de, bir diğerinin de, bir diğerinin de, bir diğerinin de, bir diğerinin de, bir diğerinin de olduğunu göstermesidir.$O(1/\sqrt{N})$- Evet.

4. Metropolis-Hastings'i gerçekleştirmek,$p(x, y)$Ortalama yoğunluğu ise $\exp(-(x^2 y^2 + x^2 + y^2 - 8x - 8y) / 2)$◊ çizim örneği ile bağlantı tarzı, farklı öneriler standartları farklılık

5. 构建完整文本生成演示:给定一个含10个词及其逻辑值的词表,分别用 (a) 贪心、((b) temperature=0.7、((c) top-k=3、((d) top-p=0.9 生成20个词元的序列──比较5次运行的输出多样性──

### 提示(İşaretler)

**练习 1。**- Evet .$x$解方程                                    $u = F(x)$- Al .$x = \tan(\pi(u - 0.5))$◊ Kontrol numunun ortalama oranının 0, ve yaklaşık % 6'luk numunun karşılanıp karşılanmadığını kontrol et$\lvert x \rvert > 10$(即 $1 - (2/\pi)\arctan(10)$)。

**练习 2。**Beta(2, 5) 密度为 $30x(1-x)^4$                                                                                                                                                                                                                                                              $x = 1/5$处的最大值,并将该值作为 `rejection_sample`Orta $M$◊ teorik kabul oranı$1/M$, kabul ettiğiniz tekliflere oranla..

**练习 3。**精确值为 2──对每个 $n$调用 `monte_carlo_integral(math.sin, 0, math.pi, n)`, ve birkaç farklı türden tekrar tekrar her seferinde çalıştırmak.$n$增大 10倍时,平均差应减小约 $\sqrt{10} \approx 3.2$- Evet.

**练习 4。** write out target distribution                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         $-(x^2 y^2 + x^2 + y^2 - 8x - 8y)/2$, ve ona aktarır .`metropolis_hastings_2d`◊ her öneride karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı

**练习 5。**贪心解码在每一步中选择最大逻辑值的索引――剩余三种方法使用 `temperature_sample`- Evet.`top_k_sample`和 `top_p_sample` 5 kez çalışmak için tamamen aynı sıralamalar üretilmelidir, bu nedenle her yöntemin farklı sıralama sayısı çeşitliliği ölçülebilir.

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [Holbrook（2023）：Metropolis-Hastings 算法](https://arxiv.org/abs/2304.07010):MCMC 基础的详细教程
- [Jang、Gu、Poole（2017）：使用 Gumbel-Softmax 的类别重参数化](https://arxiv.org/abs/1611.01144):Gumbel-Softmax 原论文
- [Holtzman 等（2020）：神经文本退化的奇特现象](https://arxiv.org/abs/1904.09751):核采样(top-p)论文
- [Kingma 与 Welling（2014）：自编码变分贝叶斯](https://arxiv.org/abs/1312.6114): Heavy Parameterization Tekniklerinin VAE'ye giriş
- [Ho、Jain、Abbeel（2020）：去噪扩散概率模型（Denoising Diffusion Probabilistic Models，DDPM）](https://arxiv.org/abs/2006.11239):DDPM örnekle resim üretimi ile bağlantı kuracak
