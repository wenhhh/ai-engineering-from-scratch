# 优化器(Tối ưu hóa)

> 梯度下降 cho bạn biết hướng nào đi, nhưng không cho bạn biết đi xa hơn, nhanh hơn.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 03.05 课（损失函数，Loss Functions）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Sử dụng Python từ không thực hiện SGD 带动量的 SGD Adam 和 AdamW 优化器
- 解释 Adam's偏差修正(Bias Correction) làm thế nào để bù đắp đào tạo sớm零初始化的矩估算
- Trong nhiệm vụ tương tự trình bày AdamW vì sao hơn là L2 chính thức hóa Adam 泛化更好
- Đối với biến đổi, CNN, GAN và các bộ lọc thích hợp

## 问题(Vấn đề)

Bạn tính toán thang, biết # 4,721 权重应减小 0.003 để giảm mất... nhưng 0.003 là một đơn vị nào?

Normal gradience giảm ở mỗi bước đối với mỗi tham số ứng dụng cùng một tỷ lệ học:$w = w - \text{lr} \cdot \text{gradient}$ Điều này mang lại ba vấn đề, làm cho việc thực tế đào tạo mạng thần kinh trở nên khó khăn

Đầu tiên là dao động (Ossillation) ⋅ mất đi độ cong rất ít giống như một bát trơn, hơn giống như một thung lũng nhỏ. ⋅ Lăng chỉ hướng qua thung lũng ⋅ hướng, chứ không phải theo hướng trơn lũng ⋅ chiều dài của thung lũng ⋅ giảm độ lên và bật lại ở độ cạn, nhưng tiến bộ rất nhỏ theo hướng hữu ích. ⋅ Bạn đã thấy tình huống này: mất đi nhanh chóng giảm xuống sau khi bước vào giai đoạn nền tảng, không phải là mô hình thu được, mà nó đang trong dao động.

Thứ hai, tất cả các yếu tố sử dụng cùng một tỷ lệ học không hợp lý. Một số quyền lực cần phải cập nhật lớn.

Thứ ba là: Địa điểm đạp (Saddle Point) ◦ Ở mặt cao có một độ cao gần xíu của vùng đất bằng phẳng.

Adam giải quyết tất cả ba vấn đề. Nó duy trì hai moving average cho mỗi tham số: trung bình gradient (tỷ lệ chuyển động, xử lý dao động) và trung bình của gradient (tỷ lệ học tập thích ứng, xử lý các quy mô khác nhau)  Kết hợp với các sửa đổi phân biệt ở vài bước đầu tiên, nó có thể giải quyết 80% vấn đề bằng các siêu tham số mặc định.

## 概念(The Concept)

### 随机梯度下降(Stochastic Gradient Descent,SGD)

n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n

```math
w = w - \text{lr} \cdot \text{gradient}
```

随机 nghĩa là sử dụng các tập hợp dữ liệu theo từng quy mô nhỏ để ước tính độ cao, chứ không phải toàn bộ tập hợp dữ liệu.

Tỷ lệ học là một điều chỉnh duy nhất. Tỷ lệ học quá cao sẽ làm cho mất mát lan rộng, quá thấp sẽ mất thời gian. Giá trị tối ưu phụ thuộc vào cấu trúc, dữ liệu, khối lượng và giai đoạn đào tạo hiện tại.

### 动量(Momentum)

Ngôi ngữ của ốc nhỏ rộn xuống núi mặc dù thường được sử dụng, nhưng rất chính xác. Không chỉ theo bước hiện tại, mà còn giữ được tốc độ của một bước tích lũy lịch sử.

```math
\begin{aligned}
m_t &= \beta \, m_{t-1} + \text{gradient} \\
w &= w - \text{lr} \cdot m_t
\end{aligned}
```

Beta thường là 0.9) kiểm soát giữ lại nhiều lịch sử.$\beta = 0.9$时,动量大致对应 gần đây 10 梯度的平均值$1 / (1 - 0.9) = 10$(■)

Điều này có thể giải quyết sự dao động: độ tích tụ của chiều hướng phù hợp, độ chuyển hướng của chiều hướng phù hợp. Trong thung lũng hẹp, số lượng phân tích mỗi bước biến số, do đó bị đàn áp;

 Thực tế số lượng: trên mặt của mất mát trong điều kiện xấu, SGD đơn có thể cần 10.000 bước; trong cùng một vấn đề,带动量 SGD($\beta = 0.9$(Từ 3 đến 5 nghìn bước)

### 均方根传播(RMSProp)

Một phương pháp tự thích ứng học tập thực sự hiệu quả, được đề xuất bởi Hinton trong khóa học Coursera, chưa từng được công bố chính thức.

```math
\begin{aligned}
s_t &= \beta \, s_{t-1} + (1 - \beta) \cdot \text{gradient}^2 \\
w &= w - \text{lr} \cdot \frac{\text{gradient}}{\sqrt{s_t} + \epsilon}
\end{aligned}
```

$s_t$追踪 gradiente vu vuông của moving average. gradiente kéo dài các tham số lớn hơn trừ số lớn hơn, tỷ lệ học tập hiệu quả nhỏ hơn; gradiente nhỏ hơn trừ số nhỏ hơn, tỷ lệ học tập hiệu quả lớn hơn.

Điều này giải quyết được vấn đề về tỷ lệ học tập.

Epsilon (thường là 1e-8) ngăn các tham số chưa được cập nhật khi trừ以零。

### Adam:动量加 RMSProp(Adam: Momentum + RMSProp)

Adam kết hợp hai ý tưởng, cho mỗi số duy trì hai chỉ số chuyển động trung bình:

```math
\begin{aligned}
m_t &= \beta_1 m_{t-1} + (1 - \beta_1) \cdot \text{gradient} && \text{(first moment: mean)} \\
v_t &= \beta_2 v_{t-1} + (1 - \beta_2) \cdot \text{gradient}^2 && \text{(second moment: variance)}
\end{aligned}
```

**偏差修正（Bias Correction）**Trong phần đầu tiên, các câu hỏi quan trọng được giải thích là:$m_1 = (1 - \beta_1) \cdot \text{gradient}$$\beta_1 = 0.9$时, nó chỉ là $0.1 \cdot \text{gradient}$, nhỏ hơn 10 lần, vì moving average chưa được dự đoán.

```math
\begin{aligned}
\hat{m} &= \frac{m_t}{1 - \beta_1^t} \\
\hat{v} &= \frac{v_t}{1 - \beta_2^t}
\end{aligned}
```

Bước thứ nhất$\beta_1 = 0.9$时:$\hat{m} = m_1 / (1 - 0.9) = m_1 / 0.1 =$实际梯度──到第100步,$(1 - 0.9^{100})$≈ 1.0, sửa chữa tác dụng biến mất. ≈ 10 bước thay đổi thay đổi rất quan trọng, khoảng 50 bước sau đó không cần thiết.

更新公式:

```math
w = w - \text{lr} \cdot \frac{\hat{m}}{\sqrt{\hat{v}} + \epsilon}
```

Adam 默认值:$\text{lr} = 0.001$$\beta_1 = 0.9$$\beta_2 = 0.999$$\epsilon = 10^{-8}$ Những giá trị ẩn này áp dụng cho 80% của các vấn đề  không hiệu quả, thay đổi trước, thay đổi lại$\beta_2$, hầu như không cần sửa đổi $\beta_1$Hoặc$\epsilon$

### AdamW: 正确的权重衰减 (AdamW: giảm cân được thực hiện đúng)

L2 Lòng chảy hướng mất tích$\lambda w^2$Trong SGD bình thường, giá này tương đương với giảm cân (trong số lần giảm cân)$\lambda w$Nhưng trong Adam, mối quan hệ tương đương không tồn tại.

Loshchilov và Hutter nhận xét rằng: sau khi mất tích thêm L2, khi xử lý thang, tỷ lệ học tự thích ứng cũng sẽ giảm xuống các quy trình chỉnh sửa.

AdamW trong Adam 更新 sau khi ứng dụng giảm cân trực tiếp, giải quyết vấn đề này:

```math
w = w - \text{lr} \cdot \frac{\hat{m}}{\sqrt{\hat{v}} + \epsilon} - \text{lr} \cdot \lambda w
```

权重衰减项$\text{lr} \cdot \lambda w$) không bị nhân tố tự thích ứng của Adam thu nhỏ, mỗi yếu tố đều thu nhỏ theo tỷ lệ tương tự.

Đây có vẻ như là một phần nhỏ, thực tế là không. Trong hầu hết các nhiệm vụ, AdamW được thực hiện tốt hơn là Adam + L2. Nó được thực hiện trong PyTorch để đào tạo Transformer, Model Diffusion (DIFUXION MÁDEL) và hầu hết các cấu trúc hiện đại đều sử dụng các thiết bị tối ưu hóa mặc định.

### Học học: quan trọng nhất (超参数)

```mermaid
graph TD
    LR["学习率（Learning Rate）"] --> TooHigh["过高（lr > 0.01）"]
    LR --> JustRight["恰当"]
    LR --> TooLow["过低（lr < 0.00001）"]

    TooHigh --> Diverge["损失爆炸<br/>权重为 NaN<br/>训练崩溃"]
    JustRight --> Converge["损失稳定下降<br/>达到良好最小值<br/>泛化良好"]
    TooLow --> Stall["损失缓慢下降<br/>困在次优最小值<br/>浪费计算"]

    JustRight --> Schedule["通常需要调度"]
    Schedule --> Warmup["预热：从 0 升到最大值<br/>训练的前 1-10%"]
    Schedule --> Decay["衰减：随时间降低<br/>余弦或线性"]
```

Chỉ điều chỉnh một siêu tham số, trên tỷ lệ học tập.

- SGD:lr = 0,01 đến 0,1
- Adam/AdamW:lr = 1e-4 đến 3e-4
- 微调预训练模型:lr = 1e-5 đến 5e-5
- Tỷ lệ học tập dự kiến: trong giai đoạn đầu 1-10% tăng trung tuyến

### 优化器对比 (tương tự như Optimizer)

```mermaid
flowchart LR
    subgraph "优化路径（Optimization Path）"
        SGD_P["SGD<br/>横穿山谷振荡<br/>缓慢但能找到平坦最小值"]
        Mom_P["SGD + 动量（Momentum）<br/>路径更平滑<br/>速度为 SGD 的 3x"]
        Adam_P["Adam<br/>逐参数自适应<br/>收敛快速"]
        AdamW_P["AdamW<br/>Adam + 正确衰减<br/>泛化最佳"]
    end
    SGD_P --> Mom_P --> Adam_P --> AdamW_P
```

### Các ưu điểm của các máy tính

```mermaid
flowchart TD
    Task["你在训练什么？"] --> Type{"模型类型？"}

    Type -->|"Transformer / 大语言模型（LLM）"| AdamW["AdamW<br/>lr=1e-4, wd=0.01-0.1"]
    Type -->|"卷积神经网络（CNN）/ ResNet"| SGD_M["SGD + 动量<br/>lr=0.1, momentum=0.9"]
    Type -->|"生成对抗网络（GAN）"| Adam2["Adam<br/>lr=2e-4, beta1=0.5"]
    Type -->|"微调（Fine-tuning）"| AdamW2["AdamW<br/>lr=2e-5, wd=0.01"]
    Type -->|"尚不确定"| Default["从 AdamW 开始<br/>lr=3e-4, wd=0.01"]
```

```figure
optimizer-trajectory
```

## 动手实现(Construit It)

### 步骤 1:普通 SGD(Step 1: Vanilla SGD)

```python
class SGD:
    def __init__(self, lr=0.01):
        self.lr = lr

    def step(self, params, grads):
        for i in range(len(params)):
            params[i] -= self.lr * grads[i]
```

### 步骤 2:带动量 SGD(Step 2: SGD với Momentum)

```python
class SGDMomentum:
    def __init__(self, lr=0.01, beta=0.9):
        self.lr = lr
        self.beta = beta
        self.velocities = None

    def step(self, params, grads):
        if self.velocities is None:
            self.velocities = [0.0] * len(params)
        for i in range(len(params)):
            self.velocities[i] = self.beta * self.velocities[i] + grads[i]
            params[i] -= self.lr * self.velocities[i]
```

### 步骤 3:Adam(Step 3: Adam)

```python
import math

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

        for i in range(len(params)):
            self.m[i] = self.beta1 * self.m[i] + (1 - self.beta1) * grads[i]
            self.v[i] = self.beta2 * self.v[i] + (1 - self.beta2) * grads[i] ** 2

            m_hat = self.m[i] / (1 - self.beta1 ** self.t)
            v_hat = self.v[i] / (1 - self.beta2 ** self.t)

            params[i] -= self.lr * m_hat / (math.sqrt(v_hat) + self.epsilon)
```

### 步骤 4:AdamW(Step 4: AdamW)

```python
class AdamW:
    def __init__(self, lr=0.001, beta1=0.9, beta2=0.999, epsilon=1e-8, weight_decay=0.01):
        self.lr = lr
        self.beta1 = beta1
        self.beta2 = beta2
        self.epsilon = epsilon
        self.weight_decay = weight_decay
        self.m = None
        self.v = None
        self.t = 0

    def step(self, params, grads):
        if self.m is None:
            self.m = [0.0] * len(params)
            self.v = [0.0] * len(params)

        self.t += 1

        for i in range(len(params)):
            self.m[i] = self.beta1 * self.m[i] + (1 - self.beta1) * grads[i]
            self.v[i] = self.beta2 * self.v[i] + (1 - self.beta2) * grads[i] ** 2

            m_hat = self.m[i] / (1 - self.beta1 ** self.t)
            v_hat = self.v[i] / (1 - self.beta2 ** self.t)

            params[i] -= self.lr * m_hat / (math.sqrt(v_hat) + self.epsilon)
            params[i] -= self.lr * self.weight_decay * params[i]
```

### 步骤 5: training对比(Step 5: Training Comparison)

Trong tập dữ liệu hình tròn của lớp 05 , sử dụng bốn loại máy tối ưu hóa đào tạo mạng hai tầng tương tự, so sánh tình huống thu nhập.

```python
import random

def sigmoid(x):
    x = max(-500, min(500, x))
    return 1.0 / (1.0 + math.exp(-x))

def make_circle_data(n=200, seed=42):
    random.seed(seed)
    data = []
    for _ in range(n):
        x = random.uniform(-2, 2)
        y = random.uniform(-2, 2)
        label = 1.0 if x * x + y * y < 1.5 else 0.0
        data.append(([x, y], label))
    return data


class OptimizerTestNetwork:
    def __init__(self, optimizer, hidden_size=8):
        random.seed(0)
        self.hidden_size = hidden_size
        self.optimizer = optimizer

        self.w1 = [[random.gauss(0, 0.5) for _ in range(2)] for _ in range(hidden_size)]
        self.b1 = [0.0] * hidden_size
        self.w2 = [random.gauss(0, 0.5) for _ in range(hidden_size)]
        self.b2 = 0.0

    def get_params(self):
        params = []
        for row in self.w1:
            params.extend(row)
        params.extend(self.b1)
        params.extend(self.w2)
        params.append(self.b2)
        return params

    def set_params(self, params):
        idx = 0
        for i in range(self.hidden_size):
            for j in range(2):
                self.w1[i][j] = params[idx]
                idx += 1
        for i in range(self.hidden_size):
            self.b1[i] = params[idx]
            idx += 1
        for i in range(self.hidden_size):
            self.w2[i] = params[idx]
            idx += 1
        self.b2 = params[idx]

    def forward(self, x):
        self.x = x
        self.z1 = []
        self.h = []
        for i in range(self.hidden_size):
            z = self.w1[i][0] * x[0] + self.w1[i][1] * x[1] + self.b1[i]
            self.z1.append(z)
            self.h.append(max(0.0, z))

        self.z2 = sum(self.w2[i] * self.h[i] for i in range(self.hidden_size)) + self.b2
        self.out = sigmoid(self.z2)
        return self.out

    def compute_grads(self, target):
        eps = 1e-15
        p = max(eps, min(1 - eps, self.out))
        d_loss = -(target / p) + (1 - target) / (1 - p)
        d_sigmoid = self.out * (1 - self.out)
        d_out = d_loss * d_sigmoid

        grads = [0.0] * (self.hidden_size * 2 + self.hidden_size + self.hidden_size + 1)
        idx = 0
        for i in range(self.hidden_size):
            d_relu = 1.0 if self.z1[i] > 0 else 0.0
            d_h = d_out * self.w2[i] * d_relu
            grads[idx] = d_h * self.x[0]
            grads[idx + 1] = d_h * self.x[1]
            idx += 2

        for i in range(self.hidden_size):
            d_relu = 1.0 if self.z1[i] > 0 else 0.0
            grads[idx] = d_out * self.w2[i] * d_relu
            idx += 1

        for i in range(self.hidden_size):
            grads[idx] = d_out * self.h[i]
            idx += 1

        grads[idx] = d_out
        return grads

    def train(self, data, epochs=300):
        losses = []
        for epoch in range(epochs):
            total_loss = 0.0
            correct = 0
            for x, y in data:
                pred = self.forward(x)
                grads = self.compute_grads(y)
                params = self.get_params()
                self.optimizer.step(params, grads)
                self.set_params(params)

                eps = 1e-15
                p = max(eps, min(1 - eps, pred))
                total_loss += -(y * math.log(p) + (1 - y) * math.log(1 - p))
                if (pred >= 0.5) == (y >= 0.5):
                    correct += 1
            avg_loss = total_loss / len(data)
            accuracy = correct / len(data) * 100
            losses.append((avg_loss, accuracy))
            if epoch % 75 == 0 or epoch == epochs - 1:
                print(f"    Epoch {epoch:3d}: loss={avg_loss:.4f}, accuracy={accuracy:.1f}%")
        return losses
```

## 实际应用( Sử dụng nó)

PyTorch  tối ưu hóa thiết bị xử lý các yếu tố 梯度 cắt và tỷ lệ học tập调度:

```python
import torch
import torch.optim as optim

model = torch.nn.Sequential(
    torch.nn.Linear(784, 256),
    torch.nn.ReLU(),
    torch.nn.Linear(256, 10),
)

optimizer = optim.AdamW(model.parameters(), lr=3e-4, weight_decay=0.01)

scheduler = optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=100)

for epoch in range(100):
    optimizer.zero_grad()
    output = model(torch.randn(32, 784))
    loss = torch.nn.functional.cross_entropy(output, torch.randint(0, 10, (32,)))
    loss.backward()
    torch.nn.utils.clip_grad_norm_(model.parameters(), max_norm=1.0)
    optimizer.step()
    scheduler.step()
```

固定模式是:zero_grad、forward、loss、backward、(clip)、(step、(schedule)。记住这个顺序──顺序错误,例如在优化器.step() 之前调用调度器.step(),是隐藏错误的常见来源──

Đối với CNN, nhiều người thực hành vẫn thích带动量 SGD ((lr=0.1、momentum=0.9、weight_decay=1e-4), hợp lý bậc thang hoặc đường dây dư调度。SGD 能找到更平坦的最小值,往往泛化更好。 Đối với Transformer 和 LLM,AdamW  hợp lý预热与余弦衰减 là một quy tắc mặc định chung。 không có cơ sở đo lường, đừng ngược lại với sự đồng ý đi。

## 交付成果(Ship It)

本课产 出:
- `outputs/prompt-optimizer-selector.md`: cho bất kỳ cấu trúc chọn thích hợp tối ưu hóa và tỷ lệ học tập

## 练习(Các bài tập)

1. 实现 Nesterov 动量, 在前位置$w - \text{lr} \cdot \beta v$(v) không phải là hiện tại vị trí tính toán gradient.

2. 实现学习率预热调度: số bước tập luyện 10% trước từ 0 线性升至 max_lr,再余弦衰减至0―― đối với tỷ lệ có nhiệt trước không có nhiệt trước Adam, đo lường đạt 90% trên tập dữ liệu hình tròn 准确率分别需要多少轮――

3. Trong tập luyện Adam theo dõi tỷ lệ học hiệu quả của mỗi phần tử:$\text{lr} \cdot \hat{m} / (\sqrt{\hat{v}} + \epsilon)$◊ vẽ 10、50、200 bước sau phân bố tỷ lệ học hành hiệu quả.

4. 实现按全局范数的梯度剪裁 (Gradient Clipping),最大梯度范数设为1.0──使用高学习率 (Adam's lr=0.01) 分别进行有剪裁和无剪剪的训练──使用10种随机种子,统计两种情况分别有多少次发散(损失变为NaN)──

5. Trong mạng lưới trọng lượng lớn so sánh Adam với AdamW── sẽ có trọng lượng đầu tiên trong [-5, 5], sẽ có giá trị tùy thuộc, xa hơn phạm vi bình thường── thiết lập trọng lượng_ giảm = 0.1, tập luyện 200 vòng── vẽ hai loại trọng lượng L2 范数 trong thời gian tập luyện, AdamW 应快速缩减权重──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 学习率（Learning Rate） | “步长” | 梯度更新的标量乘数，是训练中影响最大的单个超参数 |
| 随机梯度下降（SGD） | “基本梯度下降” | 在小批量上计算梯度，通过减去 $\text{lr} \cdot \text{gradient}$ 更新权重 |
| 动量（Momentum） | “滚动小球的比喻” | 历史梯度的指数移动平均，抑制振荡、加速方向一致的移动 |
| 均方根传播（RMSProp） | “自适应学习率” | 每个参数的梯度除以其近期梯度的移动均方根，平衡学习率 |
| Adam | “默认优化器” | 结合动量（一阶矩）与 RMSProp（二阶矩），并在初始步骤进行偏差修正 |
| AdamW | “正确实现的 Adam” | 带解耦权重衰减的 Adam，直接对权重而非通过梯度应用正则化 |
| 偏差修正（Bias Correction） | “移动平均的预热” | 除以 $(1 - \beta^t)$，补偿 Adam 矩估计的零初始化偏差 |
| 权重衰减（Weight Decay） | “收缩权重” | 每步减去权重值的一定比例，是惩罚大权重的正则化方法 |
| 学习率调度（Learning Rate Schedule） | “随时间改变 lr” | 训练期间调整学习率的函数，现代默认是预热加余弦衰减 |
| 梯度裁剪（Gradient Clipping） | “限制梯度范数” | 梯度向量范数超过阈值时按比例缩小，防止梯度爆炸导致的更新 |

## 延伸阅读(Vì tiếp tục đọc)

- Kingma 与 Ba,Adam:一种随机优化方法 (Adama: Một phương pháp tối ưu hóa stochastic) (2014):Adam 原始论文,包含收分析和偏差修正推导
- Loshchilov và Hutter,解权重衰减正则化(Discoupled Weight Decay Regularization)(2017): chứng minh L2 正则化与权重衰减在亚当中不等价,并提出亚当W
- Smith, dùng để đào tạo tỷ lệ học vòng trong mạng thần kinh (Cyclical Learning Rates for Training Neural Networks)(2017): đề xuất tỷ lệ học phạm vi thử nghiệm và điều chỉnh vòng, không cần phải điều chỉnh lại tỷ lệ học cố định
- Ruder,梯度下降优化算法概述(Một tổng quan về thuật toán tối ưu hóa giảm bậc) (2016): bao gồm các biến thể khác nhau của các thiết bị优化器, chứa rõ ràng đối với và trực giác giải thích
