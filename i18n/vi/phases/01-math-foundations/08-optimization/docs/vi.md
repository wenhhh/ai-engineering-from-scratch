# 优化(Tích cực)

> 训练神经网络,无非 là tìm kiếm điểm thấp nhất của thung lũng.

**Type:** Build
**Language:**Python
**Prerequisites:** 阶段 1，第 04–05 课（导数、梯度）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Từ零实现普通梯度下降 (GD) 带动量的随机梯度下降 (Stochastic Gradient Descent,SGD) và Adam
- So sánh các phương pháp tối ưu hóa trên hàm Rosenbrock, giải thích tại sao mỗi quyền tự thích ứng điều chỉnh tỷ lệ học
- 区分凸与非凸损曲面, giải thích 点在高维空间中的作用
- 配置学习率调度(阶梯衰减、余弦退火、预热), nâng cao tập luyện ổn định

## 问题(Vấn đề)

Bạn có hàm mất mát, nó cho bạn biết mô hình sai cách nào. Bạn có độ lệch, nó cho bạn biết hướng nào sẽ làm cho mất mát tăng lên.

Cách trực tiếp nhất là đơn giản: di chuyển dọc theo thang ngược chiều, sử dụng một số gọi là tỷ lệ học tập giảm bước dài, sau đó lặp lại. Đây là tỷ lệ giảm thang, và hiệu quả. Nhưng tỷ lệ học tập quá lớn, sẽ trực tiếp vượt qua đáy thung lũng, ở hai bên trở lại; quá nhỏ, nếu cần đi thêm hàng ngàn bước để chậm lại gần câu trả lời.

Mỗi phương tiện tối ưu hóa trong học sâu đều trả lời cùng một câu hỏi: Làm thế nào để nhanh hơn, đáng tin cậy hơn để đi đến đáy?

## 概念(The Concept)

### 优化的含义(Điều gì là tối ưu hóa)

优化是寻找使函数最小化 (或最大化) 的输入值──在机器学习中,函数是损失,输入是模型权重──训练就是优化──

```
最小化 L(w)，其中：
  L = 损失函数
  w = 模型权重（可能包含数百万个参数）
```

### 普通梯度下降 (vanilla))

Đây là phương tiện tối ưu hóa đơn giản nhất. Lỡ tính so với từng thang trọng, chuyển trọng lượng theo hướng ngược theo thang của riêng mình, và tỷ lệ học tập giảm dần.

```math
w = w - \text{lr} \cdot \text{gradient}
```

Đó là toàn bộ thuật toán, chỉ có một dòng.

```mermaid
graph TD
    A["* 起点（高损失）"] --> B["沿着与梯度相反的方向下坡移动"]
    B --> C["接近最小值"]
    C --> D["o 最小值（低损失）"]
```

### Học tập: quan trọng nhất (超参数)

Học học tỷ lệ (Learning Rate) kiểm soát bước tiến, quyết định các khía cạnh của quá trình nhận học.

```mermaid
graph LR
    subgraph TooLarge["过大（lr = 1.0）"]
        A1["第 1 步"] -->|越过目标| A2["第 2 步"]
        A2 -->|越过目标| A3["第 3 步"]
        A3 -->|发散| A4["..."]
    end
    subgraph TooSmall["过小（lr = 0.0001）"]
        B1["第 1 步"] -->|微小步长| B2["第 2 步"]
        B2 -->|微小步长| B3["第 3 步"]
        B3 -->|10,000 步之后| B4["最小值"]
    end
    subgraph JustRight["恰当（lr = 0.01）"]
        C1["起点"] --> C2["..."] --> C3["约 100 步后收敛"]
    end
```

Không có公式 có thể trực tiếp cung cấp tỷ lệ học tập thích hợp, cần phải thông qua thí nghiệm tìm kiếm.

### SGD、 lô hàng và lô nhỏ(SGD vs lô hàng và lô mini)

Normal gradient downwards in every update (nói là 梯度 downdown) ⋅ Nó ổn định, nhưng tốc độ chậm.

随机梯度下降(SGD) được tính toán trên một mô hình tự động, sau đó ngay lập tức cập nhật.

小批量梯度下降(Mini-batch Gradient Descent)折中处理:在一小批样本(32、64、128、256 个) trên tính toán梯度,再更新──这是实践中普遍使用的方法──

| 变体 | 批大小 | 梯度质量 | 单步速度 | 噪声 |
|---------|-----------|-----------------|---------------|-------|
| 批量 GD | 整个数据集 | 精确 | 慢 | 无 |
| SGD | 1 个样本 | 噪声很大 | 快 | 高 |
| 小批量 | 32-256 | 较好的估计 | 均衡 | 中等 |

SGD và tiếng ồn của tập luyện khối lượng nhỏ không bị thiếu hụt.

### 动量:滚下山坡的球(Momentum: quả bóng xoay xuống đồi)

Giữa thời gian này, các bước tiến của lịch sử sẽ tích lũy thành tốc độ để giải quyết vấn đề này.

```math
\begin{aligned}
v &= \beta \cdot v + \text{gradient} \\
w &= w - \text{lr} \cdot v
\end{aligned}
```

Nó không gặp phải mỗi cúi mòn, dừng lại và bắt đầu lại, nhưng theo hướng phù hợp tích lũy tốc độ, đồng thời giảm振荡.

```mermaid
graph TD
    subgraph Without["无动量（曲折、缓慢）"]
        W1["起点"] -->|左| W2[" "]
        W2 -->|右| W3[" "]
        W3 -->|左| W4[" "]
        W4 -->|右| W5[" "]
        W5 -->|左| W6[" "]
        W6 --> W7["最小值"]
    end
    subgraph With["有动量（平滑、快速）"]
        M1["起点"] --> M2[" "] --> M3[" "] --> M4["最小值"]
    end
```

`beta`(thường là 0,9) kiểm soát giữ lại nhiều lịch sử.

### Adam: tự适应学习率 (Adam: tỷ lệ học tập thích ứng)

Không có trọng lượng khác nhau cần tỷ lệ học khác nhau. Rất ít người có được trọng lượng ở thang cao, nên tiến bước lớn hơn khi cuối cùng gặp thang cao; thường có được trọng lượng ở thang lớn nên tiến bước nhỏ hơn.

Adam( tự thích ứng矩 ước tính, Đánh giá thời điểm thích ứng) cho mỗi quyền trọng theo dõi hai lượng:

1. Một阶矩(Lần đầu tiên,$m$): gradiente of滑动平均 (tương tự động lượng)
2. Lần thứ hai,$v$): gradience vuông của滑平均

```math
\begin{aligned}
m &= \beta_1 \cdot m + (1 - \beta_1) \cdot \text{gradient} \\
v &= \beta_2 \cdot v + (1 - \beta_2) \cdot \text{gradient}^2 \\[4pt]
\hat{m} &= m / (1 - \beta_1^t) \quad \text{bias correction} \\
\hat{v} &= v / (1 - \beta_2^t) \quad \text{bias correction} \\[4pt]
w &= w - \text{lr} \cdot \hat{m} / (\sqrt{\hat{v}} + \epsilon)
\end{aligned}
```

关键在于 `sqrt(v_hat)` Đại thang độ đối với 应除以大数(有效步长小),小梯度 đối với 应除以小数(有效步长大)  Mỗi quyền lực do đó đạt được tỷ lệ học tập thích ứng của riêng mình。

默认超参数:`lr=0.001, beta1=0.9, beta2=0.999, epsilon=1e-8` Những giá trị được chấp nhận này có hiệu quả tốt đối với hầu hết các vấn đề.

### Học tập tỷ lệ调度 (định hướng học tập)

Tỷ lệ học tập cố định là một loại折中── kỳ vọng học tập ban đầu sử dụng bước lớn dài nhanh tiến; kỳ vọng học tập sau sử dụng bước nhỏ dài gần giá trị tối thiểu.

常见调度策略:

| 调度 | 公式 | 使用场景 |
|----------|---------|----------|
| 阶梯衰减（Step Decay） | 每 $N$ 个训练轮次执行 $\text{lr} = \text{lr} \cdot \text{factor}$ | 简单，便于手动控制 |
| 指数衰减（Exponential Decay） | $\text{lr} = \text{lr}_0 \cdot \text{decay}^t$ | 平滑下降 |
| 余弦退火（Cosine Annealing） | $\text{lr} = \text{lr} _{\min} + 0.5 \cdot (\text{lr} _{\max} - \text{lr} _{\min}) \cdot (1 + \cos(\pi t / T))$ | Transformer、现代训练流程 |
| 预热（Warmup）+ 衰减 | 先线性增加，再衰减 | 大模型，防止早期不稳定 |

### 凸与非凸(Tình hình ngang vs không hình hình ngang)

Phụng hàm convex) không có phần cực nhỏ giá trị bị mắc kẹt: mỗi phần cực nhỏ giá trị là toàn phần tối thiểu giá trị. Đối với hàm gốm sơn có giá trị tối thiểu, miễn là tỷ lệ học đủ nhỏ, gradient giảm sẽ nhận được giá trị tối thiểu này.$f(x) = x^2$Như vậy hàm thứ hai là hàm con, giá trị tối thiểu là duy nhất.

Các hàm mất mát của mạng thần kinh không có chiều cao, chứa nhiều điểm và vùng bình tĩnh.

```mermaid
graph LR
    subgraph Convex["凸：一个山谷，一个答案"]
        direction TB
        CV1["高损失"] --> CV2["全局最小值"]
    end
    subgraph NonConvex["非凸：多个山谷和鞍点"]
        direction TB
        NC1["起点"] --> NC2["局部极小值"]
        NC1 --> NC3["鞍点"]
        NC1 --> NC4["全局最小值"]
    end
```

Trong thực tế, các hệ thống thần kinh có độ cao rất ít tạo thành vấn đề. Khá lỗ của các hệ thống có độ thấp gần với mức tối thiểu của toàn bộ hệ thống.

### 损失曲面可视化 (Khối mất hình ảnh cảnh quan)

Loss là hàm của quyền sở hữu trọng lượng. Đối với các mô hình có 100 triệu trọng lượng, mất hình dạng) nằm trong 1.000.000.000 维空间.

```mermaid
graph TD
    HL["高损失区域"] --> SP["鞍点"]
    HL --> LM["局部极小值"]
    SP --> LM
    SP --> GM["全局最小值"]
    LM -.->|"浅势垒"| GM
    style HL fill:#ff6666,color:#000
    style SP fill:#ffcc66,color:#000
    style LM fill:#66ccff,color:#000
    style GM fill:#66ff66,color:#000
```

Khả năng phổ biến của giá trị cực nhỏ kém, khả năng phổ biến của giá trị cực nhỏ bình thường tốt hơn. Đây cũng là một trong những lý do SGD của khối lượng có động lực thường tốt hơn Adam ở tỷ lệ xác thực kiểm tra cuối cùng: tiếng ồn ngăn chặn các thiết bị tối ưu hóa ở trong giá trị cực nhỏ cực nhỏ.

```figure
gradient-descent
```

## 动手实现(Construit It)

### 第 1 步:定义测试函数(Bước 1: Định nghĩa một chức năng thử nghiệm)

Hàm Rosenbrock là cơ sở tối ưu hóa cổ điển. Giá trị tối thiểu nằm ở (1, 1), nằm trong một thung lũng hẹp.

```math
f(x, y) = (1 - x)^2 + 100 \cdot (y - x^2)^2
```

```python
def rosenbrock(params):
    x, y = params
    return (1 - x) ** 2 + 100 * (y - x ** 2) ** 2

def rosenbrock_gradient(params):
    x, y = params
    df_dx = -2 * (1 - x) + 200 * (y - x ** 2) * (-2 * x)
    df_dy = 200 * (y - x ** 2)
    return [df_dx, df_dy]
```

### 第 2 步:普通梯度下降(Bước 2: Giảm độ vanilla)

```python
class GradientDescent:
    def __init__(self, lr=0.001):
        self.lr = lr

    def step(self, params, grads):
        return [p - self.lr * g for p, g in zip(params, grads)]
```

### 第 3 步:带动量的 SGD(Bước 3: SGD với động lực)

```python
class SGDMomentum:
    def __init__(self, lr=0.001, momentum=0.9):
        self.lr = lr
        self.momentum = momentum
        self.velocity = None

    def step(self, params, grads):
        if self.velocity is None:
            self.velocity = [0.0] * len(params)
        self.velocity = [
            self.momentum * v + g
            for v, g in zip(self.velocity, grads)
        ]
        return [p - self.lr * v for p, v in zip(params, self.velocity)]
```

### 第 4 步:Adam(Step 4: Adam)

```python
class Adam:
    def __init__(self, lr=0.001, beta1=0.9, beta2=0.999, epsilon=1e-8):
        self.lr = lr
        self.beta1 = beta1
        self.beta2 = beta2
        self.epsilon = epsilon
        self.m = None
        self.v = None
        self.t = 0

    def step(self, params, grads):
        if self.m is None:
            self.m = [0.0] * len(params)
            self.v = [0.0] * len(params)

        self.t += 1

        self.m = [
            self.beta1 * m + (1 - self.beta1) * g
            for m, g in zip(self.m, grads)
        ]
        self.v = [
            self.beta2 * v + (1 - self.beta2) * g ** 2
            for v, g in zip(self.v, grads)
        ]

        m_hat = [m / (1 - self.beta1 ** self.t) for m in self.m]
        v_hat = [v / (1 - self.beta2 ** self.t) for v in self.v]

        return [
            p - self.lr * mh / (vh ** 0.5 + self.epsilon)
            for p, mh, vh in zip(params, m_hat, v_hat)
        ]
```

### 第 5 步:运行并比较(Bước 5: Đi và so sánh)

```python
def optimize(optimizer, func, grad_func, start, steps=5000):
    params = list(start)
    history = [params[:]]
    for _ in range(steps):
        grads = grad_func(params)
        params = optimizer.step(params, grads)
        history.append(params[:])
    return history

start = [-1.0, 1.0]

gd_history = optimize(GradientDescent(lr=0.0005), rosenbrock, rosenbrock_gradient, start)
sgd_history = optimize(SGDMomentum(lr=0.0001, momentum=0.9), rosenbrock, rosenbrock_gradient, start)
adam_history = optimize(Adam(lr=0.01), rosenbrock, rosenbrock_gradient, start)

for name, history in [("GD", gd_history), ("SGD+M", sgd_history), ("Adam", adam_history)]:
    final = history[-1]
    loss = rosenbrock(final)
    print(f"{name:6s} -> x={final[0]:.6f}, y={final[1]:.6f}, loss={loss:.8f}")
```

预期输出:Adam 收最快──带动量的 SGD 路径更平滑──普通 GD 沿狭窄山谷缓慢前进──

## 实际应用( Sử dụng nó)

Thực tế sử dụng PyTorch hoặc JAX 优化器──它们 chịu trách nhiệm về参数组、权重衰减 (减) 梯度裁剪 (减) 梯度剪 (减) 及图形处理器 (处理器) 图形处理器 (GPU) 加速──

```python
import torch

model = torch.nn.Linear(784, 10)

sgd = torch.optim.SGD(model.parameters(), lr=0.01, momentum=0.9)
adam = torch.optim.Adam(model.parameters(), lr=0.001)
adamw = torch.optim.AdamW(model.parameters(), lr=0.001, weight_decay=0.01)

scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(adam, T_max=100)
```

经验法则:

- Từ Adam (r) bắt đầu, hầu hết các vấn đề không cần phải điều chỉnh về công việc.
- 需要最佳最终准确率且能投入更多调调成本时,转换到带动量的 SGD ((lr=0.01, momentum=0.9) 
- Transformer sử dụng AdamW(带解权重衰减的Adam)
-  tập hơn vài lần, luôn sử dụng tỷ lệ học调度
-  tập không ổn định làm giảm tỷ lệ học, tập chậm làm tăng tỷ lệ học.

## 交付成果(Ship It)

本课交付一个帮助选择合适优化器的提示词,见 `outputs/prompt-optimizer-guide.md`

Các loại tối ưu hóa được xây dựng trong đây sẽ được sử dụng lại trong giai đoạn 3 từ 0 đào tạo mạng thần kinh.

## 练习(Các bài tập)

1. **学习率扫描。**分别使用学习率 [0.0001, 0.0005, 0.001, 0.005, 0.01] 在 Rosenbrock 函数运行普通梯度下降──绘画或打印各自在5000步后的最终损失,找出仍能收的最大学习率──

2. **动量比较。**分别使用动量值 [0.0, 0.5, 0.9, 0.99] 在 Rosenbrock 函数运行 SGD──追踪每一步的损失──哪个动量值收最快?哪个会超过目标?

3. **逃离鞍点。**定义函数 $f(x, y) = x^2 - y^2$(原点处为点) 〜 Từ (0.01, 0.01) 开始, so sánh SGD và hành vi của Adam 〜

4. **实现学习率衰减。**Đối với GradientDescent 类添加指数衰减调度:`lr = lr_0 * 0.999^step`                                                                                                                                                                                                                                                              

### 提示(Công cớ)

**练习 1。** xuyên qua từng tỷ lệ học, tạo ra mỗi tỷ lệ học`GradientDescent(lr=...)`, và sẽ truyền lại cho chúng ta`optimize`(配合 `rosenbrock`和 `rosenbrock_gradient`(■) Sự phát triển của hoạt động sẽ biểu hiện là tổn thất tăng hoặc biến thành`nan`; giá trị tối thiểu nằm ở $(1, 1)$, mất mát là 0:

**练习 2。**Để tạo ra mỗi động lượng`SGDMomentum(momentum=m)`, ghi lại từng bước mất tích.`find_convergence_step`So sánh tốc độ thu nhập,并 quan sát liệu thiệt hại có xảy ra trên và dưới để đánh giá tình hình.

**练习 3。**写出梯度 $(2x, -2y)$, từ (0.01, 0.01)  bắt đầu vận hành三种优化器── mỗi 100 bước in một lần $y$: có thể thoát khỏi điểm                                                                                                                                                                                                                                                            $\lvert y \rvert$变得很大.

**练习 4。**Trong `GradientDescent`中保存 `lr_0`和步数计器, và `step`内计算 `lr = lr_0 * 0.999 ** step`◊ 打印第0步和第1000步的学习率; nó phải bắt đầu từ `lr_0`xuống đến khoảng$0.37 \times \text{lr}_0$

## 关键术语(Key Terms)

| 术语 | 通俗说法 | 实际含义 |
|------|----------------|----------------------|
| 梯度下降（Gradient Descent） | “往下坡走” | 减去学习率缩放后的梯度来更新权重，是最基本的优化器。 |
| 学习率（Learning Rate） | “步长” | 控制每次更新中权重移动距离的标量。过大导致发散，过小浪费计算。 |
| 动量（Momentum） | “继续滚动” | 将历史梯度累积为速度向量，减弱振荡，并加速沿一致方向的移动。 |
| 随机梯度下降（SGD） | “随机采样” | 在随机子集而非全数据集上计算梯度，实践中几乎总指小批量 SGD。 |
| 小批量（Mini-batch） | “一块数据” | 用于估计梯度的训练数据小子集（32-256 个样本），兼顾速度与梯度精度。 |
| Adam | “默认优化器” | 自适应矩估计。追踪各权重的梯度及梯度平方的滑动平均，为各权重分配自己的学习率。 |
| 偏差修正（Bias Correction） | “修复冷启动” | Adam 的一阶和二阶矩初始化为零。偏差修正通过除以 $(1 - \beta^t)$，补偿初始步骤中的偏差。 |
| 学习率调度（Learning Rate Schedule） | “随时间改变 lr” | 在训练过程中调整学习率的函数，前期大步走，后期小步走。 |
| 凸函数（Convex Function） | “一个山谷” | 任意局部极小值均为全局最小值的函数。梯度下降总能找到它。神经网络损失不是凸函数。 |
| 鞍点（Saddle Point） | “平坦但不是最小值” | 梯度为零，但在某些方向为极小值、另一些方向为极大值的点，在高维空间中常见。 |
| 损失曲面（Loss Landscape） | “地形” | 在权重空间上绘制的损失函数，可沿两个随机方向切片来可视化。 |
| 收敛（Convergence） | “到达目标” | 优化器到达进一步更新也不能明显降低损失的位置。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Sebastian Ruder：梯度下降优化算法综述](https://ruder.io/optimizing-gradient-descent/)- Ứng dụng làm việc
- [动量为何真正有效（Distill）](https://distill.pub/2017/momentum/)- 动量动力学交互式可视化
- [Adam：一种随机优化方法（Kingma 与 Ba，2014）](https://arxiv.org/abs/1412.6980)- Adam 原始论文,简短易读
- [神经网络损失曲面可视化（Li 等，2018）](https://arxiv.org/abs/1712.09913)- 展示尖与平坦极小值论文
