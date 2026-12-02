# 采样方法(Phương pháp lấy mẫu)

> 采样是 AI 探索空间可能性的方式.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 06-07 课（概率、贝叶斯定理，Probability, Bayes' Theorem）
**Time:** ~120 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Chỉ sử dụng số bình thường tùy chọn, từ 0 để thực hiện hàm phân phối tích lũy ngược ừ chối ừ ừ và ừ ừ ừ ừ
- 为语言模型词元(Token) tạo cấu trúc nhiệt độ、top-k 和 top-p(核)采样
- 解释重参数化技巧(Reparameterization Trick), và vì sao nó làm cho sự biến đổi trong bộ lập trình có thể truyền thông thông qua các hoạt động
- 运行 Metropolis-Hastings 马尔可夫链蒙特卡洛(Markov Chain Monte Carlo,MCMC), từ chưa được tái định nghĩa mục tiêu phân bố trong采样

## 问题(Vấn đề)

语言模型处理完提示词(Prompt), tạo ra một chứa 50.000 个逻辑值(Logits) của向量, mỗi từ trong từ表对应一个――现在它必须选择一个,怎么选择?

Nếu tổng tỷ lệ chọn lựa cao nhất là từ, mỗi lần trả lời đều như nhau, xác định nhưng đơn调. Nếu trung bình chọn lựa tùy chọn, đầu ra đã trở thành vô số.

采样不仅用于文本生成――强化学习(Reinforcement Learning,RL) thông qua采样轨迹估计策略梯度――变分自编码器(变分自编码器,VAE) từ 采样中分布中采样学习到的,并让反向传播穿过随机性,从而学习潜在表示――扩散模型(Diffusion Model) thông qua采样噪声并代去噪音生成图像――蒙特卡洛方法(Monte Carlo Methods) 估计没有闭式解的积分――MCMC 算法探索无法举高维后验分布――

Mỗi hệ thống AI được tạo ra đều là hệ thống mẫu. Chiến lược mẫu quyết định chất lượng, đa dạng và khả năng kiểm soát của sản phẩm.

## 核心概念 (Phái niệm)

### 采样为何重要 (Tại sao việc lấy mẫu là quan trọng)

Trong AI và Machine Learning, mô hình mang theo bốn vai trò cơ bản:

**生成（Generation）。**语言模型、扩散模型和生成对抗网络 (GAN) đều thông qua采样产生输出──采样算法 trực tiếp kiểm soát tính sáng tạo、连贯性与多样性──温度、top-k 和核采样 là các tham số điều chỉnh hàng ngày của các kỹ sư──

**训练（Training）。**随机梯度下降(Stochastic Gradient Descent,SGD)采样小批次──随机失活──Dropout)采样需要停用神经元──数据增强──Data Augmentation)采样随机变换──重要性采样 (Importance Sampling) đối với mẫu tái赋权,以降低强化学习──PPO、TRPO) trong 梯度方差──

**估计（Estimation）。**Nhiều số lượng trong học máy không có giải pháp kết thúc, ví dụ như dự kiến mất mát trên phân bố dữ liệu, mô hình năng lượng (Beijes's inference) trong các chứng cứ trong Phụ luận Bayesian.

**探索（Exploration）。**MCMC 算法探索贝叶斯推断中的后验分布――进化策略――Evolutionary Strategies)采样参数扰动――普森采样――Thompson Sampling) trong vấn đề nhiều cánh tay老虎机

核心挑战是: bạn chỉ có thể trực tiếp từ đơn giản phân phối (均、正态) trong mô hình. đối với các phân phối khác, cần một cách, sẽ chuyển đổi đơn giản mô hình thành mô hình từ mục tiêu phân phối.

### 均随机采样(Tác nghiệm ngẫu nhiên thống nhất)

Mỗi phương pháp lấy mẫu đều bắt đầu từ đây.$[0, 1)$Trong giá trị, trong đó mỗi phần tử có tỷ lệ tương tự.

```text
U ~ Uniform(0, 1)

P(a <= U <= b) = b - a    for 0 <= a <= b <= 1

性质：
  E[U] = 0.5
  Var(U) = 1/12
```

Để từ $n$个元素的离散集合中均采样,生成 $U$Và quay lại$\lfloor n U \rfloor$ phải từ 连续区间 $[a, b]$Trung采样,计算 $a + (b - a) U$

关键洞见: đơn vị đơn vị có số lượng tự nhiên chứa sự tự nhiên,恰好足以产生任意分布的一个样本──在找到正确的变化──

### 逆累积分布函数法与逆变换采样(Phương pháp CDF ngược (Thiết mẫu chuyển đổi ngược))

累积分布函数(Cumulative Distribution Function, CDF) sẽ được định nghĩa là概率:

```text
F(x) = P(X <= x)

性质：
  F 单调不减
  F(-inf) = 0
  F(+inf) = 1
  F 将实数轴映射到 [0, 1]
```

逆 CDF 将概率映射回数值──如果$U \sim \text{Uniform}(0, 1)$Vậy thì$X = F^{-1}(U)$Theo mục tiêu phân phối.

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

能写出 $F^{-1}$Trong biểu hiện đóng, phương pháp này rất thích hợp.

**离散版本：**Đối với phân bố phân tán, thông qua tích hợp xây dựng CDF, tạo ra$U$, tìm lại tích lũy và lần đầu tiên vượt quá $U$Đó là thứ 06 trong bài học.`sample_categorical`

### 拒绝采样(Tử nghiệm từ chối)

无法求逆 CDF, nhưng能计算目标概率密度函数 (PDF), ngay cả khi chỉ biết khoảng cách của một yếu tố thường xuyên trong hình thức, cũng có thể sử dụng từ chối mẫu.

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

界 $M$Trong các trường hợp ở mức độ thấp, từ chối thực hiện rất tốt. Trong trường hợp ở mức độ cao, phần lớn không gian đề xuất được từ chối, chỉ số tỷ lệ chấp nhận giảm.

**示例：从截断正态分布中采样。**Trong khu vực cắt ngang sử dụng bình thường đề nghị phân phối$M$Vì vậy, trong vùng này là giá trị tối đa của PDF.

**示例：从半圆中采样。**Trong hình thức kết nối bên ngoài, đề xuất trung bình, nếu điểm rơi trong một vòng tròn được chấp nhận.$\pi$: tỷ lệ chấp nhận bằng diện tích $\pi/4$

### 重要性采样 (Tầm quan trọng của việc lấy mẫu)

Đôi khi bạn không cần mục tiêu phân phối.$p(x)$Như vậy, nhưng cần ước tính.$p(x)$Ước tính, và có phân phối khác.$q(x)$Một kiểu như vậy.

```text
目标：估计 E_p[f(x)] = integral of f(x) * p(x) dx

改写：
  E_p[f(x)] = integral of f(x) * (p(x)/q(x)) * q(x) dx
            = E_q[f(x) * w(x)]

其中 w(x) = p(x) / q(x) 为重要性权重。

估计量：
  E_p[f(x)] ~ (1/N) * sum(f(x_i) * w(x_i))    where x_i ~ q(x)
```

Điều này rất quan trọng trong tập luyện mạnh mẽ. Trong chiến lược gần đây, bạn sử dụng chiến lược cũ.$\pi_{\text{old}}$收集轨迹, nhưng hy vọng cải thiện chiến lược mới $\pi_{\text{new}}$◊ tầm quan trọng$\pi_{\text{new}}(a \mid s) / \pi_{\text{old}}(a \mid s)$PPO  cắt giảm những quyền hạn này, ngăn chặn các chiến lược mới trượt xa quá xa khỏi các chiến lược cũ

Ưu trọng của các ước tính phụ thuộc vào$q$Với$p$Có nhiều điểm giống nhau.$q$Với$p$Sự khác biệt rất lớn, một số ít mẫu sẽ nhận được trọng lượng lớn và được đánh giá chủ yếu.

```math
\mathbb{E}_p[f(x)] \approx \frac{\sum_i w_i \, f(x_i)}{\sum_i w_i}
```

### 蒙特卡洛估计 (Monte Carlo ước tính)

蒙特卡洛 ước tính thông qua các mẫu tự nhiên tìm kiếm trung bình đến gần như积分, số lớn định luật (Law of Large Numbers) đảm bảo nhận được nó.

```text
目标：估计定义域 D 上的 I = integral of g(x) dx

方法：
  1. 从 D 中均匀采样 x_1, ..., x_N
  2. I ~ (Volume of D / N) * sum(g(x_i))

误差：O(1 / sqrt(N))，与维数无关
```

Vì vậy, trong không gian cao không thể sử dụng các khối lượng, phương pháp Monte Carlo chiếm ưu thế.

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

### 马可夫链蒙特卡洛:Mètropolis-Hastings(Markov Chain Monte Carlo (MCMC): Metropolis-Hastings)

MCMC 构建一条平稳分布 (Mục bộ phân phối) 为了目标分布 $p(x)$Trong chuỗi Markov, sau khi trải qua đủ nhiều bước, mô hình trên chuỗi gần như xuất phát từ$p(x)$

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

đối với đề nghị$(q(x' \mid x) = q(x \mid x'))$,Bí trị đơn giản hóa$p(x')/p(x)$Đó là thuật toán Metropolis ban đầu.

**原理。**接受规则保证细致平衡(Dữ liệu chi tiết):处于 $x$Không di chuyển đến$x'$                                                                                                                                                                                                                                                              $x'$Không di chuyển đến$x$概率──细致平衡 nghĩa là $p(x)$Đó là sự phân bố ổn định của chuỗi.

**实践注意事项：**
- 预热(Burn-in): bỏ bỏ chuỗi đạt cân bằng trước
- 抽稀(Tối thục): mỗi $k$个样本保留一个, để giảm tự liên quan
- 提议尺度:过小则链移动缓慢(接受率高、探索慢);过大则大部分提议被拒绝(接受率低、停在原地)
- Tỷ lệ chấp nhận tốt nhất của Hội đồng cao cấp là khoảng 0,234

### 吉布斯采样(Gibbs Sampling)

Mô hình Gibbs là một ví dụ đặc biệt của MCMC phân bố nhiều biến số. Nó không chỉ đề xuất một lần chuyển động tất cả các kích thước, mà mỗi lần cập nhật một biến số trong phân bố điều kiện.

```text
目标：p(x_1, x_2, ..., x_d)

算法：
  每次迭代 t：
    采样 x_1^{t+1} ~ p(x_1 | x_2^t, x_3^t, ..., x_d^t)
    采样 x_2^{t+1} ~ p(x_2 | x_1^{t+1}, x_3^t, ..., x_d^t)
    ...
    采样 x_d^{t+1} ~ p(x_d | x_1^{t+1}, x_2^{t+1}, ..., x_{d-1}^{t+1})
```

nghệ thống yêu cầu có thể phân phối từ từng điều kiện $p(x_i \mid x_{-i})$Trong nhiều mô hình, điều này rất trực tiếp:
- 贝叶斯网络(Bayesian Network): điều kiện phân phối bởi cấu trúc được
- Cao Sơn: Conditions distribution for Cao Sơn
- 伊辛模型(Ising Model): Mỗi điều kiện tự xoay phân bố chỉ phụ thuộc vào hàng xóm của nó

Ưu điểm chấp nhận luôn luôn là 1 (mỗi đề nghị đều được chấp nhận), vì từ điều kiện phân phối chính xác, các mẫu sẽ tự động đáp ứng các cân bằng nhỏ.

**局限。**Khi biến số có liên quan cao, sự pha trộn của Gibbs chậm, bởi vì chỉ một lần mới hóa một biến số, không thể di chuyển theo chiều dài phân phối đối với các góc.

### 温度采样:用于大语言模型(Tâm lý lấy mẫu (Được sử dụng trong LLM))

语言模型为词表中的每个词元输出逻辑值 $z_1, \ldots, z_V$✿Softmax 将其转换为概率──温度(温度) 在软max 前重新缩缩逻辑值:

```text
p_i = exp(z_i / T) / sum(exp(z_j / T))

T = 1.0: 标准 softmax（原始分布）
T -> 0:  argmax（确定性，总选逻辑值最高的词元）
T -> inf: 均匀（所有词元等概率）
T < 1.0: 使分布更尖锐（更有把握、多样性更低）
T > 1.0: 使分布更平坦（把握更低、多样性更高）
```

**原理。**Để phân bổ giá trị logic$T < 1$Sẽ làm tăng sự khác biệt giữa chúng. Nếu.$z_1 = 2$且 $z_2 = 1$, trừ $T = 0.5$后得到 $z_1/T = 4$和 $z_2/T = 2$, khoảng cách lớn hơn. Qua Softmax, các từ có giá trị logic cao nhất sẽ có được tỷ lệ xác suất lớn hơn.

**实践中：**
- $T = 0.0$:贪心解码(Greedy Decoding), nhất phù hợp với thực tế
- $T = 0.3\text{-}0.7$:略具创造性,适合代码生成
- $T = 0.7\text{-}1.0$:Balance,适合一般对话
- $T = 1.0\text{-}1.5$:创意写作、头脑风暴
- $T > 1.5$:越来越随时, rất ít hữu ích

温度 không thay đổi những từ nào có thể được chọn, mà thay đổi phân bổ cho chất lượng xác suất của mỗi từ.

### Top-k 采样(Top-k Sampling)

Top-k 采样将候选集合限制为概率最高的 $k$个词元, tái归归一化,并从这个受限集合中采样.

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

Top-k 防止模型选中词表分布长尾中极不可能的词元(错字、无意义内容) ⋅ vấn đề nằm ở ⋅$k$固定,不随上下文变化──模型很有把握时(一个词元概率为95%),$k = 40$仍允许 39 个备选项──模型不确定时(概率分散在 1000 个词元上),$k = 40$Cũng sẽ loại bỏ những lựa chọn hợp lý.

### Top-p 核采样(Top-p (Nucleus) lấy mẫu)

Top-p 采样动态调整候选集合大小── nó không giữ lại số lượng từ cố định, mà giữ lại tỷ lệ tích lũy vượt quá $p$                                                                                                                                                                                                                                                              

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

模型有把握时,核采样 (Nucleus Sampling) chỉ giữ một số ít từ元 (可能 2-3);模型不确定时,则保留很多 (可能 200) ;;

**常见组合：**
- 温度 0.7 + top-p 0.9: Good general setting
- 温度 0.0(贪心): nhất phù hợp với nhiệm vụ xác định
- 温度 1.0 + top-k 50: Fan 等人(2018)

Top-k với top-p có thể được hợp nhất, đầu tiên áp dụng top-k, tiếp theo đối với phần còn lại của tập hợp ứng dụng top-p。

### 重参数化技巧:用于变分自编码器(Trick sửa đổi (Được sử dụng trong VAEs))

变分自编码器 (VAE) sẽ nhập mã hóa cho phân bố trong không gian tiềm ẩn, từ đó phân bố trong phân bố, tái phân tích mã hóa trở lại, để học.

```text
标准采样（不可微）：
  z ~ N(mu, sigma^2)

  随机性阻断梯度流。
  d/d_mu [sample from N(mu, sigma^2)] = ???
```

Kỹ thuật phân tích trọng sẽ tự nhiên và phân biệt với các phân tích:

```text
重参数化采样：
  epsilon ~ N(0, 1)          （固定的随机噪声，无参数）
  z = mu + sigma * epsilon   （参数的确定性函数）

  现在 z 是 mu 和 sigma 的确定性可微函数。
  d(z)/d(mu) = 1
  d(z)/d(sigma) = epsilon

  梯度通过 mu 和 sigma 流动。
```

Cách này hiệu quả, vì $\mathcal{N}(\mu, \sigma^2)$Với$\mu + \sigma \cdot \mathcal{N}(0, 1)$具有相同分布──关键洞见是:把随机性转移到无参数的来源$\epsilon$), tái sẽ mô tả các mô hình để biến đổi nhỏ các tham số.

**在 VAE 训练循环中：**
1. 编码器为每输入输出 $\mu$和 $\log(\sigma^2)$
2. 采样 $\epsilon \sim \mathcal{N}(0, 1)$
3. 计算 $z = \mu + \sigma \epsilon$
4. 解码 $z$以重建输入
5. 通过步骤 4、3、2、1 反向传播 (第 3 步可微, do đó có thể thực hiện)

Không có kỹ thuật phân tích nặng, bạn không thể sử dụng các phương pháp đào tạo chống phát triển tiêu chuẩn VAE.

### Gumbel-Softmax:可微类别采样(Gumbel-Softmax (Phân biệt được các loại mẫu))

Các kỹ thuật hóa trọng số được áp dụng cho phân phối liên tục, cần một cách khác.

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
- Số lượng biến động phân tán trong VAE
- 神经架构搜索(Neural Architecture Search, chọn离散操作)
- 硬注意力(Hard Attention) cơ chế
- 具有离散动作强化学习 具有离散动作强化学习 具有离散动作强化学习 具有离散动作强化学习 具有离散动作强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学习强化学强化学强化学强化学强化学强化学强

### 分层采样(Trong dạng mẫu)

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

Sự khác biệt về các tầng bao giờ cũng nhỏ hơn hoặc bằng với tiêu chuẩn Monte Carlo:

```text
Var(stratified) <= Var(standard Monte Carlo)

f(x) 平滑变化时，改进最大。
对于分段常数函数，分层采样是精确的。
```

**应用：**
- Số giá trị积分 (拟蒙特卡洛, Quasi-Monte Carlo)
- 训练数据划分( đảm bảo mỗi折类别平衡)
- 带分层的重要性采样 (组合两种技术)
- 神经辐射场(Neural Radiance Fields,NeRF) dọc theo các tuyến quang điện

### Liên hệ với mô hình mở rộng (xây nối với mô hình phân phối)

扩散模型通过采样过程生成图像──前向过程分 $T$步向图像加入高斯噪音,直到变成纯噪音.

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

Liên hệ với phương pháp này:
- Mỗi bước đi tiếng ồn đều sử dụng kỹ thuật tái số hóa (từ tiếng ồn, tái áp dụng sự thay đổi xác định)
- 噪音调度 $\lbrace \alpha_t \rbrace$控制一种温度退火 (Control of temperature)
- 训练使用蒙特卡洛估计近似证据下界(证据下局,ELBO)
- 扩散模型中的祖先采样 (Ancestral Sampling) là một chuỗi các con người, mỗi bước chỉ phụ thuộc vào trạng thái hiện tại

Toàn bộ quá trình tạo hình ảnh là một quá trình chụp: từ tiếng ồn bắt đầu, mỗi bước để học được mô hình bỏ tiếng ồn được điều kiện, chụp một phiên bản nhỏ tiếng ồn.

```figure
monte-carlo-pi
```

## 动手实现(Construit It)

### 第 1 步:均与逆 CDF采样(Bước 1: lấy mẫu CDF thống nhất và ngược)

```python
import math
import random

def sample_uniform(a, b):
    return a + (b - a) * random.random()

def sample_exponential_inverse_cdf(lam):
    u = random.random()
    return -math.log(u) / lam
```

生成 10.000 chỉ số phân bố mẫu, xác nhận giá trị trung bình là $1/\lambda$

### 第 2 步: từ chối采样 (Phase 2: Quyết định lấy mẫu)

```python
def rejection_sample(target_pdf, proposal_sample, proposal_pdf, M):
    while True:
        x = proposal_sample()
        u = random.random()
        if u < target_pdf(x) / (M * proposal_pdf(x)):
            return x
```

Sử dụng từ chối mẫu phân phối phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân bố phân

### 第 3 步: tầm quan trọng

```python
def importance_sampling_estimate(f, target_pdf, proposal_pdf, proposal_sample, n):
    total = 0
    for _ in range(n):
        x = proposal_sample()
        w = target_pdf(x) / proposal_pdf(x)
        total += f(x) * w
    return total / n
```

Sử dụng 平均提议分布 估计 正态分布 下$\mathbb{E}[X^2]$, với câu trả lời đã biết$\mu^2 + \sigma^2$(với người khác)

### 第 4 步: Monte Carlo ước tính pi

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

### 第 5 步:Mètropolis-Hastings MCMC(Step 5:Mètropolis-Hastings MCMC)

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

Từ phân bố hai đỉnh (từ hai đỉnh) trong khi phân phối hai đỉnh (từ hai đỉnh) trong khi phân phối hai đỉnh (từ hai đỉnh) trong khi phân phối hai đỉnh (từ hai đỉnh) trong khi phân phối hai đỉnh (từ hai đỉnh) trong khi phân phối hai đỉnh (từ hai đỉnh) trong khi phân phối hai đỉnh (từ hai đỉnh) trong khi phân phối hai đỉnh (từ hai đỉnh) trong khi phân phối hai đỉnh (từ hai đỉnh) trong khi phân phối hai đỉnh (từ hai đỉnh) trong khi phân phối hai đỉnh (từ hai đỉnh) trong khi phân phối hai đỉnh (từ hai đỉnh) trong khi phân phối hai đỉnh (từ hai đỉnh) trong khi phân phối các chuỗi (từ hai đỉnh) được hình thành.

### 第 6 步: Gibbs采样 (Phase 6: lấy mẫu Gibbs)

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

### 第7 步: temperatur采样(Bước 7: Tiêu chuẩn nhiệt độ)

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

### 第 8 步:Top-k 与 top-p 采样(Stage 8: Top-k và top-p lấy mẫu)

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

### 第9 步:重参数化技巧(Bước 9: Tránh sửa đổi)

```python
def reparam_sample(mu, sigma):
    epsilon = random.gauss(0, 1)
    return mu + sigma * epsilon

def reparam_gradient(mu, sigma, epsilon):
    dz_dmu = 1.0
    dz_dsigma = epsilon
    return dz_dmu, dz_dsigma
```

演示梯度 có thể thông qua chuyển động các mẫu trọng số hóa, nhưng không thể thông qua thực hiện trực tiếp.

### 第 10 步:Gumbel-Softmax (Phase 10: Gumbel-Softmax)

```python
def gumbel_sample():
    u = random.random()
    return -math.log(-math.log(u))

def gumbel_softmax(logits, temperature):
    gumbels = [math.log(p) + gumbel_sample() for p in logits]
    return softmax([g / temperature for g in gumbels])
```

展示降温如何使输出接近独热向量──

 hoàn toàn thực hiện với tất cả những hình ảnh`code/sampling.py`

TypeScript 移植版本 nằm ở `code/sampling.ts` Nó sử dụng máy tạo hạt nhân tự do, do đó số lượng sao tạo khác với Python 输出

## 实际应用( Sử dụng nó)

Sử dụng NumPy 和 SciPy phiên bản sản xuất như sau:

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

MCMC quy mô lớn sử dụng chuyên dụng:
- PyMC: sử dụng không bỏ đầu lấy mẫu máy, NUTS,即自适应哈密顿蒙特卡洛,Hamiltononian Monte Carlo,HMC))
- emcee:集成 MCMC 采样器
- NumPyro/JAX: hình dạng xử lý máy tính

Bạn đã thực hiện những phương pháp này từ không, bây giờ bạn biết nó được sử dụng để làm gì.

## 练习(Các bài tập)

1. 为柯西分布 (Cauchy Distribution) thực hiện ngược lại CDF 采样──CDF 为$F(x) = 0.5 + \arctan(x)/\pi$❖ tạo 10.000 mẫu, sẽ trực tiếp hình ảnh với thực tế PDF đối với vẽ tranh.

2. Sử dụng Uniform(0, 1) 提议分布, thông qua từ chối mẫu tạo Beta(2, 5) 分布的样本──将接受样本与真实Beta PDF对照绘制──理论接受率是多少?

3. Sử dụng 1.000, 10.000 và 100.000 mẫu, thông qua ước tính Monte Carlo.$\sin(x)$Từ 0 đến $\pi$                                                                                                                                                                                                                                                              $O(1/\sqrt{N})$缩放──

4. 实现 Metropolis-Hastings, từ phân bố$p(x, y)$Trong khi đó, mật độ của nó là tương đương với $\exp(-(x^2 y^2 + x^2 + y^2 - 8x - 8y) / 2)$ vẽ mô hình với đường dây, cố gắng khác nhau đề xuất tiêu chuẩn khác nhau

5. 构建完整文本生成演示:给定一个含有10个词及其逻辑值的词表,分别用 (a) 贪心、((b) nhiệt độ=0.7、(c) top-k=3、((d) top-p=0.9 生成20个词元的序列──比较5次运行的输出多样性──

### 提示(Công cớ)

**练习 1。**Đối với$x$解方程 $u = F(x)$, nhận được$x = \tan(\pi(u - 0.5))$ kiểm tra liệu số lượng mẫu trung bình có gần 0, cũng như liệu khoảng 6% mẫu đã được đáp ứng $\lvert x \rvert > 10$(即 $1 - (2/\pi)\arctan(10)$(■)

**练习 2。**Beta(2, 5) 密度为 $30x(1-x)^4$                                                                                                                                                                                                                                                              $x = 1/5$处的最大值,并将该值作为 `rejection_sample`Trung $M$ tỷ lệ chấp nhận lý thuyết$1/M$, tỷ lệ của nó với đề nghị bạn chấp nhận đối với:

**练习 3。**精确值为 2──对每个 $n$调用 `monte_carlo_integral(math.sin, 0, math.pi, n)`,并使用几个种子重复每次运行.$n$tăng lên 10 lần, trung bình sai lầm nên giảm khoảng$\sqrt{10} \approx 3.2$倍──

**练习 4。**写出 mục tiêu phân phối đối với mật độ số $-(x^2 y^2 + x^2 + y^2 - 8x - 8y)/2$, và sẽ truyền lại cho chúng ta`metropolis_hastings_2d` ghi nhận tỷ lệ chấp nhận của mỗi đề xuất khác nhau: giá trị quá nhỏ gần như luôn được chấp nhận nhưng chuyển động chậm, giá trị quá lớn gần như luôn bị từ chối

**练习 5。**贪心解码在每一步选取最大逻辑值索引――对其余三种方法使用 `temperature_sample``top_k_sample`和 `top_p_sample` Có thể đo đa dạng trong 5 lần chạy phải tạo ra một chuỗi hoàn toàn giống nhau, do đó số lượng chuỗi khác nhau của mỗi phương pháp thống kê là có thể đo đa dạng.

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

## 延伸阅读(Vì tiếp tục đọc)

- [Holbrook（2023）：Metropolis-Hastings 算法](https://arxiv.org/abs/2304.07010):MCMC 基础的详细教程
- [Jang、Gu、Poole（2017）：使用 Gumbel-Softmax 的类别重参数化](https://arxiv.org/abs/1611.01144):Gumbel-Softmax 原论文
- [Holtzman 等（2020）：神经文本退化的奇特现象](https://arxiv.org/abs/1904.09751):核采样(top-p) bài luận
- [Kingma 与 Welling（2014）：自编码变分贝叶斯](https://arxiv.org/abs/1312.6114): giới thiệu bài luận về kỹ thuật số hóa trọng số
- [Ho、Jain、Abbeel（2020）：去噪扩散概率模型（Denoising Diffusion Probabilistic Models，DDPM）](https://arxiv.org/abs/2006.11239): DDPM sẽ liên kết lấy mẫu với hình ảnh
