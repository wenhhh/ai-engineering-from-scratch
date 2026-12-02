# 权重初始化与训练稳定性 (Tập cơ và ổn định tập luyện)

> Đúng là 50 tầng cũng có thể như 3 tầng như một lớp.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 03.04 课（激活函数，Activation Functions），第 03.07 课（正则化，Regularization）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 实现零初始化、随机初始化、Xavier/Glorot 和 Kaiming/He初始化策略, đo lường tác động của chúng đối với 50 tầng kích hoạt giá trị mạng
- 推导 Xavier 初始化为何使用 Var(w) = 2/(fan_in + fan_out),Kaiming 为何使用 Var(w) = 2/fan_in
- 演示零初始化的对称性问题, giải thích tại sao chỉ có một số thước đo tùy chỉnh vẫn chưa đủ
- 将初始化策略与激活函数正确配对:Sigmoid/tanh 用 Xavier,ReLU/GELU 用 Kaiming

## 问题(Vấn đề)

Để có quyền tái khởi tạo thành 0, mạng sẽ không học được gì. Mỗi thần kinh tính toán cùng một hàm, nhận cùng một bậc, thực hiện cùng một bản cập nhật.

Đầu tiên quá lớn, giá trị hoạt động sẽ nổ trong mạng. Đến tầng 10, giá trị số đạt 1e15; đến tầng 20, tràn ra vô tận.

Từ mức độ phân phối chuẩn đúng như bắt đầu, 3 tầng mạng có thể làm việc, đến 50 tầng, tín hiệu sẽ sụp đổ đến không hoặc nổ đến vô tận, phụ thuộc vào mức độ nhỏ hoặc nhỏ.

权重初始化 (权重初始化) là một trong những quyết định bị đánh giá thấp nhất trong học tập sâu.

## 概念(The Concept)

### 对称性问题 (vấn đề đối xứng)

Mỗi cấu trúc của mỗi dây thần kinh cùng một tầng: nhập乘权重、加偏置、应用激活函数── nếu tất cả các trọng lượng đầu cùng một giá trị (零是极端情况), mỗi dây thần kinh đều xuất ra cùng một giá trị, ngược chiều truyền nhận cùng một thang độ, trong các bước mới cũng thay đổi cùng một giá trị số──

Bạn bị mắc kẹt. Còng có hàng trăm tham số, nhưng tất cả đều cùng nhau di chuyển. Đây được gọi là đối称性 (symmetry), có thể bắt đầu là cách trực tiếp phá vỡ nó. Mỗi thần kinh xuất phát từ vị trí khác nhau trong không gian trọng lượng, do đó học các đặc điểm khác nhau.

Nhưng 随机还不够──随机数量的*尺度* quyết định liệu có thể đào tạo mạng không──

### 方差的跨层传播(Variance Propagation Thông qua các lớp)

Xem xét một người hâm mộ trong một lớp:

```math
z = w_1 x_1 + w_2 x_2 + \cdots + w_n x_n
```

Nếu mỗi quyền trọng$w_i$取自方差为 $\mathrm{Var}(w)$         $x_i$  $\mathrm{Var}(x)$,则输出差为:

```math
\mathrm{Var}(z) = \text{fan}_{\text{in}} \cdot \mathrm{Var}(w) \cdot \mathrm{Var}(x)
```

Nếu$\mathrm{Var}(w) = 1$且 $\text{fan}_{\text{in}} = 512$, Output差为输入差的512x──经过10层:$512^{10} = 1.2 \times 10^{27}$, tín hiệu đã nổ.

Nếu$\mathrm{Var}(w) = 0.001$, lượng xuất khẩu mỗi tầng giảm xuống cho nguyên thủy $0.001 \cdot 512 = 0.512$                                                                                                                                                                                                                                                              $0.512^{10} = 0.00013$, tín hiệu đã biến mất.

目标是选择 $\mathrm{Var}(w)$,使 $\mathrm{Var}(z) = \mathrm{Var}(x)$, để độ tín hiệu xuyên tầng giữ vững.

### Xavier/Glorot 初始化(Xavier/Glorot khởi tạo)

Glorot 和 Bengio(2010) vì Sigmoid 和 tanh 激活推导了解法── phải ở phía trước và ngược chiều truyền tải trong tất cả giữ khoảng cách恒定:

```math
\mathrm{Var}(w) = \frac{2}{\text{fan}_{\text{in}} + \text{fan}_{\text{out}}}
```

实践中,权重采样自:

```math
w \sim \text{Uniform}(-\text{limit}, \text{limit}) \quad \text{where } \text{limit} = \sqrt{\frac{6}{\text{fan}_{\text{in}} + \text{fan}_{\text{out}}}}
```

Hoặc:

```math
w \sim \text{Normal}\left(0, \sqrt{\frac{2}{\text{fan}_{\text{in}} + \text{fan}_{\text{out}}}}\right)
```

Điều này là có hiệu quả, bởi vì giá trị kích hoạt của chính xác khởi động nằm gần 0, trong khi Sigmoid và tanh ở đây gần giống như đường.

### Kaiming/He 初始化(Kaiming/He Initialization)

ReLU sẽ bỏ đi một nửa đầu ra, tất cả các giá trị tiêu cực đều trở thành không.

Ông 等人(2015)调整了公式:

```math
\mathrm{Var}(w) = \frac{2}{\text{fan}_{\text{in}}}
```

权重采样自:

```math
w \sim \text{Normal}\left(0, \sqrt{\frac{2}{\text{fan}_{\text{in}}}}\right)
```

Số 2  bù lại ReLU sẽ có một nửa tác động của hoạt động không có nó, tín hiệu mỗi tầng giảm xuống khoảng 0,5x.$0.5^{50} = 8.8 \times 10^{-16}$❖ Kaiming 初始化能防止这种情况――

### Transformer 初始化(Transformer Initialization)

GPT-2 đã giới thiệu một mô hình khác.

```math
x = x + \text{sublayer}(x)
```

Mỗi lần thêm sẽ tăng khoảng cách.$N$个残差层使方差按 $N$Tỷ lệ tăng: GPT-2 sẽ tăng trọng lượng của tầng dư thừa$1/\sqrt{2N}$, trong số đó $N$Nọnh số, để giữ mức độ tín hiệu tích lũy ổn định.

Llama 3(405B 参数,126 层) sử dụng các quy trình tương tự.

```mermaid
flowchart TD
    subgraph "零初始化（Zero Init）"
        Z1["第 1 层<br/>所有权重 = 0"] --> Z2["第 2 层<br/>所有神经元相同"]
        Z2 --> Z3["第 3 层<br/>仍然相同"]
        Z3 --> ZR["结果：无论宽度如何<br/>只有 1 个有效神经元"]
    end

    subgraph "Xavier 初始化（Xavier Init）"
        X1["第 1 层<br/>Var = 2/(fan_in+fan_out)"] --> X2["第 2 层<br/>信号稳定"]
        X2 --> X3["第 50 层<br/>信号稳定"]
        X3 --> XR["结果：Sigmoid/tanh<br/>可以训练"]
    end

    subgraph "Kaiming 初始化（Kaiming Init）"
        K1["第 1 层<br/>Var = 2/fan_in"] --> K2["第 2 层<br/>信号稳定"]
        K2 --> K3["第 50 层<br/>信号稳定"]
        K3 --> KR["结果：ReLU/GELU<br/>可以训练"]
    end
```

### 50 层网络中的激活值幅度(Tăng kích thông qua 50 Layer)

```mermaid
graph LR
    subgraph "平均激活值幅度"
        direction LR
        L1["第 1 层"] --> L10["第 10 层"] --> L25["第 25 层"] --> L50["第 50 层"]
    end

    subgraph "结果"
        R1["随机 N(0,1)：到第 5 层爆炸"]
        R2["随机 N(0,0.01)：到第 10 层消失"]
        R3["Xavier + Sigmoid：第 50 层约为 1.0"]
        R4["Kaiming + ReLU：第 50 层约为 1.0"]
    end
```

### 选择正确的初始化 (Chọn đúng ý nghĩa)

```mermaid
flowchart TD
    Start["使用什么激活函数？"] --> Act{"激活类型？"}

    Act -->|"S 形函数（Sigmoid）/ 双曲正切（Tanh）"| Xavier["Xavier/Glorot<br/>Var = 2/(fan_in + fan_out)"]
    Act -->|"修正线性单元（ReLU）/ 泄漏 ReLU"| Kaiming["Kaiming/He<br/>Var = 2/fan_in"]
    Act -->|"高斯误差线性单元（GELU）/ Swish"| Kaiming2["Kaiming/He<br/>（与 ReLU 相同）"]
    Act -->|"Transformer 残差"| GPT["乘以 1/sqrt(2N)<br/>N = 层数"]

    Xavier --> Check["验证：所有层的激活值幅度<br/>始终保持在<br/>0.5 到 2.0 之间"]
    Kaiming --> Check
    Kaiming2 --> Check
    GPT --> Check
```

```figure
weight-init-variance
```

## 动手实现(Construit It)

### 步骤 1:初始化策略(Step 1: Chiến lược khởi động)

Có 4 phương pháp khởi tạo của các mô hình:

```python
import math
import random


def zero_init(fan_in, fan_out):
    return [[0.0 for _ in range(fan_in)] for _ in range(fan_out)]


def random_init(fan_in, fan_out, scale=1.0):
    return [[random.gauss(0, scale) for _ in range(fan_in)] for _ in range(fan_out)]


def xavier_init(fan_in, fan_out):
    std = math.sqrt(2.0 / (fan_in + fan_out))
    return [[random.gauss(0, std) for _ in range(fan_in)] for _ in range(fan_out)]


def kaiming_init(fan_in, fan_out):
    std = math.sqrt(2.0 / fan_in)
    return [[random.gauss(0, std) for _ in range(fan_in)] for _ in range(fan_out)]
```

### 步骤 2:激活函数(Step 2: Cấp hoạt chức năng)

需要Sigmoid、tanh 和 ReLU,来测试每种初始化与对应激活函数的组合──

```python
def sigmoid(x):
    x = max(-500, min(500, x))
    return 1.0 / (1.0 + math.exp(-x))


def tanh_act(x):
    return math.tanh(x)


def relu(x):
    return max(0.0, x)
```

### 步骤 3:前向通过50层(Step 3: Forward Pass Through 50 Layer)

Để truyền dữ liệu qua mạng sâu, đo lường mức độ kích hoạt trung bình của mỗi tầng.

```python
def forward_deep(init_fn, activation_fn, n_layers=50, width=64, n_samples=100):
    random.seed(42)
    layer_magnitudes = []

    inputs = [[random.gauss(0, 1) for _ in range(width)] for _ in range(n_samples)]

    for layer_idx in range(n_layers):
        weights = init_fn(width, width)
        biases = [0.0] * width

        new_inputs = []
        for sample in inputs:
            output = []
            for neuron_idx in range(width):
                z = sum(weights[neuron_idx][j] * sample[j] for j in range(width)) + biases[neuron_idx]
                output.append(activation_fn(z))
            new_inputs.append(output)
        inputs = new_inputs

        magnitudes = []
        for sample in inputs:
            magnitudes.append(sum(abs(v) for v in sample) / width)
        mean_mag = sum(magnitudes) / len(magnitudes)
        layer_magnitudes.append(mean_mag)

    return layer_magnitudes
```

### 步骤 4:实验(Step 4: Các thí nghiệm)

运行全部组合:零初始化、随机 N(0,1)、随机 N(0,0.01)、Xavier 配 Sigmoid、Xavier 配 tanh、Kaiming 配 ReLU──打印关键层的幅度──

```python
def run_experiment():
    configs = [
        ("Zero init + Sigmoid", lambda fi, fo: zero_init(fi, fo), sigmoid),
        ("Random N(0,1) + ReLU", lambda fi, fo: random_init(fi, fo, 1.0), relu),
        ("Random N(0,0.01) + ReLU", lambda fi, fo: random_init(fi, fo, 0.01), relu),
        ("Xavier + Sigmoid", xavier_init, sigmoid),
        ("Xavier + Tanh", xavier_init, tanh_act),
        ("Kaiming + ReLU", kaiming_init, relu),
    ]

    print(f"{'Strategy':<30} {'L1':>10} {'L5':>10} {'L10':>10} {'L25':>10} {'L50':>10}")
    print("-" * 80)

    for name, init_fn, act_fn in configs:
        mags = forward_deep(init_fn, act_fn)
        row = f"{name:<30}"
        for idx in [0, 4, 9, 24, 49]:
            val = mags[idx]
            if val > 1e6:
                row += f" {'EXPLODED':>10}"
            elif val < 1e-6:
                row += f" {'VANISHED':>10}"
            else:
                row += f" {val:>10.4f}"
        print(row)
```

### 步骤 5:对称性演示(Step 5: Phương pháp biểu hiện đối xứng)

展示零初始化 làm thế nào để tạo ra hoàn toàn giống nhau các thần kinh.

```python
def symmetry_demo():
    random.seed(42)
    weights = zero_init(2, 4)
    biases = [0.0] * 4

    inputs = [0.5, -0.3]
    outputs = []
    for neuron_idx in range(4):
        z = sum(weights[neuron_idx][j] * inputs[j] for j in range(2)) + biases[neuron_idx]
        outputs.append(sigmoid(z))

    print("\nSymmetry Demo (4 neurons, zero init):")
    for i, out in enumerate(outputs):
        print(f"  Neuron {i}: output = {out:.6f}")
    all_same = all(abs(outputs[i] - outputs[0]) < 1e-10 for i in range(len(outputs)))
    print(f"  All identical: {all_same}")
    print(f"  Effective parameters: 1 (not {len(weights) * len(weights[0])})")
```

### 步骤 6: báo cáo độ cao từng tầng (Step 6: Layer-by-Layer Magnitude Report)

印可视化条形图, hiển thị kích hoạt giá trị qua 50 tầng thời gian chiều rộng.

```python
def magnitude_report(name, magnitudes):
    print(f"\n{name}:")
    for i, mag in enumerate(magnitudes):
        if i % 5 == 0 or i == len(magnitudes) - 1:
            if mag > 1e6:
                bar = "X" * 50 + " EXPLODED"
            elif mag < 1e-6:
                bar = "." + " VANISHED"
            else:
                bar_len = min(50, max(1, int(mag * 10)))
                bar = "#" * bar_len
            print(f"  Layer {i+1:3d}: {bar} ({mag:.6f})")
```

## 实际应用( Sử dụng nó)

PyTorch 提供以下内置函数:

```python
import torch
import torch.nn as nn

layer = nn.Linear(512, 256)

nn.init.xavier_uniform_(layer.weight)
nn.init.xavier_normal_(layer.weight)

nn.init.kaiming_uniform_(layer.weight, nonlinearity='relu')
nn.init.kaiming_normal_(layer.weight, nonlinearity='relu')

nn.init.zeros_(layer.bias)
```

调用 `nn.Linear(512, 256)`Khi,PyTorch 默认使用Kaiming 均初始化──因此大多数简单网络能直接工作,PyTorch 已替你做出正确选择──但构建自定义架构或深度超过20层时,你需要理解具体过程,并可能覆盖默认值──

Đối với Transformer, HuggingFace, mô hình thường được xem như là`_init_weights`方法中处理初始化── GPT-2 thực hiện sẽ chênh lệch dự án nhân$1/\sqrt{N}$Nếu từ không xây dựng Transformer, bạn cần phải tự thêm bước này.

## 交付成果(Ship It)

本课产 出:
- `outputs/prompt-init-strategy.md`: Chẩn đoán quyền khởi đầu vấn đề并推 chính xác chiến lược lời khuyên

## 练习(Các bài tập)

1. 添加 LeCun 初始化($\mathrm{Var} = 1/\text{fan}_{\text{in}}$,为SELU 激活设计) ―― dùng LeCun 初始化 + tanh 运行 50 层实验, với Xavier + tanh 比较──

2. Thực hiện GPT-2 còn lại: mỗi tầng đầu tiên$1/\sqrt{2N}$,再加入残差流──分分运行有无缩缩的50层网络,测量残差幅度增速──

3. Tạo ra chức năng kiểm tra sức khỏe, nhận mạng ở các cấp độ và loại kích hoạt, đề xuất chính xác khởi động, và phát hành cảnh báo khi gặp vấn đề trong quá trình khởi động.

4. 分別以$\text{fan} _{\text{in}} = 16$和 $\text{fan} _{\text{in}} = 1024$运行实验──Xavier 和 Kaiming 会适应 fan_in,随机初始化不会──展示层变大后,有效与失效之间的差异如何扩大──

5. 实现正交初始化(Orthogonal Initialization): tạo随机矩阵,计算奇异值分解(SVD), sử dụng正交矩阵 U。在50层 ReLU 网络上与Kaiming比较。

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 权重初始化（Weight Initialization） | “随机设置起始权重” | 选择初始权重值的策略，决定网络能否训练 |
| 对称性破缺（Symmetry Breaking） | “让神经元不同” | 通过随机初始化确保神经元学习不同特征，而非计算相同函数 |
| 扇入（Fan-in） | “神经元的输入数量” | 传入连接数，决定输入方差如何在加权和中累积 |
| 扇出（Fan-out） | “神经元的输出数量” | 传出连接数，与反向传播中保持梯度方差有关 |
| Xavier/Glorot 初始化（Xavier/Glorot Init） | “Sigmoid 的初始化” | $\mathrm{Var}(w) = 2/(\text{fan} _{\text{in}} + \text{fan} _{\text{out}})$，旨在使方差经过 Sigmoid 和 tanh 后保持不变 |
| Kaiming/He 初始化（Kaiming/He Init） | “ReLU 的初始化” | $\mathrm{Var}(w) = 2/\text{fan}_{\text{in}}$，考虑 ReLU 将一半激活置零的影响 |
| 方差传播（Variance Propagation） | “信号逐层如何增大或缩小” | 根据权重尺度分析激活方差如何逐层变化的数学方法 |
| 残差缩放（Residual Scaling） | “GPT-2 的初始化技巧” | 将残差连接权重乘以 $1/\sqrt{2N}$，防止方差经过 $N$ 个 Transformer 层时增长 |
| 死亡网络（Dead Network） | “完全训练不动” | 初始化不当导致全部梯度为零或全部激活饱和的网络 |
| 激活爆炸（Exploding Activations） | “数值趋向无穷大” | 权重方差过高，使激活值幅度逐层指数级增长 |

## 延伸阅读(Vì tiếp tục đọc)

- Glorot 与 Bengio,理解深度前神经网络的训练困难(Trang hiểu sự khó khăn của việc đào tạo các mạng lưới thần kinh cấp dữ liệu sâu)
- Ông 等,深入研究整流器(Đắm sâu vào các bộ sửa chữa)(2015):为 ReLU 网络提出 Kaiming 初始化
- Radford 等,语言模型是无监督多任务学习者(Lời mô hình là Học viên đa nhiệm không được giám sát)(2019):包含残差缩放初始化的 GPT-2 论文
- Mishkin 与 Matas,你只需要一个好的初始化(All You Need is a Good Init)(2016): từng cấp đơn vị khác biệt初始化,以经验方法替代解析公式
