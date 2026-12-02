# 面向机器学习的微积分(Làm tính cho máy học)

> 导数 chỉ ra hướng xuống, hệ thống mạng có thể học được.

**Type:** Learn
**Language:**Python
**Prerequisites:** 阶段 1，第 01–03 课
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 计算常见机器学习函数的数值导数(Tài dẫn số)$x^2$、Sigmoid 和交叉
- Từ 0实现梯度下降 (từ mức giảm gradient), tối thiểu hóa hàm mất một chiều
- 推导线性归归模型的梯度,通过手动更新权重训练模型
- 解释海森矩阵(Hessian matrix) 、泰勒级数近似(Taylor series approximation) và liên quan đến phương pháp tối ưu hóa

## 问题(Vấn đề)

Một mạng thần kinh có thể có hàng triệu trọng lượng, mỗi trọng lượng giống như một vòng quay điều chỉnh. Bạn cần phải quyết định mỗi vòng quay phải chuyển hướng nào, để làm cho mô hình ít sai một điểm.

Không có điểm nhỏ, tập trung mạng thần kinh chỉ có thể thay đổi và mong đợi kết quả tốt.

## 核心概念 (Phái niệm)

### 什么是导数(Điều gì là một phái sinh?)

导数(Derivative) đo tỷ lệ biến đổi.$y = f(x)$,导数 $f'(x)$告诉你:将 $x$ thay đổi một điểm,$y$Sẽ thay đổi bao nhiêu?

Từ hình học, số dẫn là độ nghiêng của đường cong ở một điểm nào đó trên đường cong.

**$f(x) = x^2$：**

| $x$ | $f(x)$ | $f'(x)$，斜率 |
|---|------|---------------|
| 0 | 0 | 0，切线水平，位于底部 |
| 1 | 1 | 2 |
| 2 | 4 | 4，该点的切线斜率 |
| 3 | 9 | 6 |

$x=2$时, tỷ lệ nghiêng là 4... nếu $x$Nhận chuyển về bên phải,$y$Khoảng tăng số lượng di chuyển này 4 lần.$x=0$时斜率 là 0, 时 nằm ở phần dưới của đường cong.

形式化定义:

```math
f'(x) = \lim_{h \to 0} \frac{f(x + h) - f(x)}{h}
```

Trong mã, không trực tiếp tính toán giới hạn, mà sử dụng rất nhỏ $h$, đây là số giá trị của số.

### 偏导数: mỗi次只改变一个变量 (Đối xuất phân số: một biến một lần)

Các hàm thực tế thường có nhiều đầu vào, mất mát của mạng thần kinh phụ thuộc vào hàng ngàn trọng lượng.

```math
\begin{aligned}
f(x, y) &= x^2 + 3xy + y^2 \\[4pt]
\frac{\partial f}{\partial x} &= 2x + 3y \quad \text{(treat } y \text{ as a constant)} \\
\frac{\partial f}{\partial y} &= 3x + 2y \quad \text{(treat } x \text{ as a constant)}
\end{aligned}
```

Mỗi số hướng dẫn đều trả lời: chỉ thay đổi trọng lượng này, mất mát sẽ thay đổi như thế nào?

### 梯度:所有偏导数组成的向量 (Đường độ: vector của tất cả các phái sinh phân tử)

梯度(Gradient) sẽ tạo ra tất cả các định hướng$f(x, y, z)$,梯度为:

```math
\nabla f = \left[ \frac{\partial f}{\partial x}, \frac{\partial f}{\partial y}, \frac{\partial f}{\partial z} \right]
```

梯度指向函数上升最快的方向──要最小化函数,就朝相反方向走──

**$f(x,y) = x^2 + y^2$ 的等高线图（Contour plot）：**

Các hàm hình thành một hình dạng tròn,等高线 là một nhóm cùng một vòng, giá trị tối thiểu nằm ở (0, 0) ⋅

| 点 | $\nabla f$ | $-\nabla f$，下降方向 |
|-------|--------|----------------------------|
| (1, 1) | [2, 2]，指向上坡，远离最小值 | [-2, -2]，指向下坡，靠近最小值 |
| (0, 0) | [0, 0]，梯度为零，位于最小值 | [0, 0] |

Đây là hình ảnh trực tiếp của thang xuống: tính toán thang xuống, lấy ngược, bước đi lại.

### 与优化的联系 (Xe kết nối với tối ưu hóa)

训练神经网络就是一个优化 (optimization) 问题――损失函数 (làm mất)$L(w_1, w_2, \ldots, w_n)$ đo mô hình sai lầm nghiêm trọng, mục tiêu là giảm thiểu nó.

```text
梯度下降更新规则：

  w_new = w_old - learning_rate * dL/dw

对每个权重：
  1. 计算损失对该权重的偏导数
  2. 从权重中减去偏导数乘以一个较小系数的值
  3. 重复
```

Học tập (学习率) kiểm soát bước长―― quá dễ vượt qua mục tiêu, quá nhỏ tiến bộ chậm――

**损失地形（Loss landscape）的一维切片：**

 Với trọng lượng $w$ biến đổi, mất hàm $L(w)$hình thành một đường cong có đỉnh có thung lũng.

| 特征 | 说明 |
|---------|-------------|
| 全局最小值（Global minimum） | 整条曲线的最低点，即最佳解 |
| 局部最小值（Local minimum） | 比周围低，但不是全局最低的谷底 |
| 斜率（Slope） | 梯度下降从初始点沿斜率指示的下坡方向前进 |

梯度下降沿斜率下坡, có thể dừng lại ở giá trị tối thiểu ở địa phương. Tuy nhiên, trong không gian cao có hàng triệu trọng lượng, đây thường không phải là vấn đề chính trong công việc thực tế.

### 数值导数与解析导数(Tài liệu dẫn xuất số so với phân tích)

计算导数 có hai cách:

解析求导:手动应用微积分规则──例如 $f(x) = x^2$导数 là $f'(x) = 2x$, kết quả xác định, tính toán nhanh.

Số giá trị tìm kiếm: Sử dụng định nghĩa gần giống với số lượng tìm kiếm.$h$,计算 $f(x+h)$和 $f(x-h)$, tái yêu cầu giá trị khác biệt.

```text
数值方法（中心差分）：

f'(x) ~= f(x + h) - f(x - h)
          -----------------------
                  2h

实践中 h = 0.0001 通常效果不错
```

Số giá trị dẫn số chậm hơn, nhưng áp dụng cho hàm tùy chọn; phân tích dẫn số tính toán nhanh, nhưng cần đưa ra các công thức.

### 手算简单函数的导数(Các dẫn xuất bằng tay cho các hàm đơn giản)

Các chỉ số dưới đây xuất hiện trong học máy.

```text
函数            导数             应用位置
--------        ----------       -------
f(x) = x^2     f'(x) = 2x      损失函数（MSE）
f(x) = wx + b  f'(w) = x        线性层，对权重的梯度
                f'(b) = 1        线性层，对偏置的梯度
                f'(x) = w        线性层，对输入的梯度
f(x) = e^x     f'(x) = e^x     Softmax、注意力
f(x) = ln(x)   f'(x) = 1/x     交叉熵损失（Cross-entropy loss）
f(x) = 1/(1+e^-x)  f'(x) = f(x)(1-f(x))   Sigmoid 激活函数
```

 Đối với $f(x) = x^2$- Có thể là:

```text
f(x) = x^2    f'(x) = 2x

  x    f(x)   f'(x)   含义
  -2    4      -4      斜率为负，函数递减
  -1    1      -2      斜率为负，函数递减
   0    0       0      斜率为零，处于最小值
   1    1       2      斜率为正，函数递增
   2    4       4      斜率为正，函数递增
```

 Đối với $f(w) = wx + b$,令 $x=3$$b=1$- Có thể là:

```text
f(w) = 3w + 1    f'(w) = 3

对 w 的导数就是 x。
x 较大时，w 的小幅变化会引起输出的较大变化。
```

### 链式法则 (Đối luật chuỗi)

函数复合时,链式法则 (链规则) nói cho chúng ta biết làm thế nào để tìm kiếm hướng dẫn.

```text
若 y = f(g(x))，则 dy/dx = f'(g(x)) * g'(x)

示例： y = (3x + 1)^2
  外层： f(u) = u^2       f'(u) = 2u
  内层： g(x) = 3x + 1    g'(x) = 3
  dy/dx = 2(3x + 1) * 3 = 6(3x + 1)
```

神经网络 là một chuỗi hàm:输入 -> 线性层 -> 激活函数 -> 线性层 -> 激活函数 -> 损失──反向传播(Backpropagation) là từ输出到输入反复应用链式法则, đây là cốt lõi của toàn bộ thuật toán──

### 海森矩阵 (Hessian Matrix)

梯度 nói với bạn độ nghiêng, 海森矩阵则告诉你曲率 ((曲率))

Hải森矩阵由二阶偏导数组成── đối với hàm $f(x_1, x_2, \ldots, x_n)$, thứ hai$(i, j)$个元素为:

```math
H_{ij} = \frac{\partial^2 f}{\partial x_i \, \partial x_j}
```

对于二元函数 $f(x, y)$- Có thể là:

```math
H = \begin{bmatrix} \dfrac{\partial^2 f}{\partial x^2} & \dfrac{\partial^2 f}{\partial x \, \partial y} \\[8pt] \dfrac{\partial^2 f}{\partial y \, \partial x} & \dfrac{\partial^2 f}{\partial y^2} \end{bmatrix}
```

**在驻点（Critical point），即梯度为 0 的位置，海森矩阵可以告诉你：**

| 海森矩阵性质 | 含义 | 曲面示例 |
|-----------------|---------|-----------------|
| 正定（Positive definite），所有特征值 > 0 | 局部最小值 | 开口向上的碗 |
| 负定（Negative definite），所有特征值 < 0 | 局部最大值 | 开口向下的碗 |
| 不定（Indefinite），特征值有正有负 | 鞍点（Saddle point） | 马鞍形曲面 |

**示例：** $f(x, y) = x^2 - y^2$, là một hàm hình

```text
df/dx = 2x       df/dy = -2y
d^2f/dx^2 = 2    d^2f/dy^2 = -2    d^2f/dxdy = 0

H = | 2   0 |
    | 0  -2 |

特征值：2 和 -2，一正一负
--> (0, 0) 是鞍点
```

Đối với hàm trục$f(x, y) = x^2 + y^2$- Có thể là:

```text
H = | 2  0 |
    | 0  2 |

特征值：2 和 2，均为正
--> (0, 0) 是局部最小值点
```

**海森矩阵为何对机器学习重要：**

牛顿法 (Newton's method) sử dụng đường thủy để chọn từ độ giảm xuống phù hợp hơn. Nó không chỉ nhìn về độ nghiêng, mà còn xem xét độ nghiêng:

```math
\begin{aligned}
\text{Newton's update:} \quad & w_{\text{new}} = w_{\text{old}} - H^{-1} \cdot \text{gradient} \\
\text{Gradient descent:} \quad & w_{\text{new}} = w_{\text{old}} - \text{lr} \cdot \text{gradient}
\end{aligned}
```

牛顿法收快, vì 海森矩阵会对梯度重新缩放:方向的步子较小,平缓方向的步子较大.

代价在于: đối với$N$个参数 神经网络, 海森矩阵大小为 $N \times N$❖ Mô hình của 100 triệu đối số cần một矩阵 chứa 1 tỷ nguyên tố, do đó phải sử dụng phương pháp gần gũi.

| 方法 | 使用的信息 | 成本 | 收敛速度 |
|--------|-------------|------|-------------|
| 梯度下降（Gradient descent） | 仅一阶导数 | 每步 $O(N)$ | 慢，线性收敛 |
| 牛顿法（Newton's method） | 完整海森矩阵 | 每步 $O(N^3)$ | 快，二次收敛 |
| L-BFGS | 利用梯度历史近似海森矩阵 | 每步 $O(N)$ | 中等，超线性收敛 |
| Adam | 逐参数自适应学习率，近似对角海森矩阵 | 每步 $O(N)$ | 中等 |
| 自然梯度（Natural gradient） | 费舍尔信息矩阵（Fisher information matrix），统计意义上的海森矩阵 | 每步 $O(N^2)$ | 快 |

Trong thực tế, Adam là một bộ tối ưu hóa mặc định của học sâu. Nó theo dõi giá trị trung bình di động và sự khác biệt của từng thang của các tham số, để chi phí thấp hơn gần như thông tin thứ hai.

### 泰勒级数近似(Taylor Series Phương gần)

Các hàm quang hợp tùy chọn có thể được sử dụng nhiều phương pháp gần như:

```math
f(x + h) = f(x) + f'(x)\,h + \frac{1}{2} f''(x)\,h^2 + \frac{1}{6} f'''(x)\,h^3 + \cdots
```

Càng nhiều, gần như thường tốt hơn, nhưng chỉ áp dụng cho điểm.$x$附近──

**泰勒级数为何对机器学习重要：**

- **一阶泰勒近似对应梯度下降。**Sử dụng $f(x + h) \approx f(x) + f'(x) h$时, trong làm đường dẫn gần giống. 梯度下降通过最小化这个线性模型,选择 $h = -\text{lr} \cdot f'(x)$

- **二阶泰勒近似对应牛顿法。**Sử dụng $f(x + h) \approx f(x) + f'(x) h + \frac{1}{2} f''(x) h^2$, có thể có được mô hình thứ hai.$h = -f'(x)/f''(x)$,即牛顿步 (Nước của Newton)

- **损失函数设计。**均方差 (MSE) 和交叉 (MSE)  (Cross-entropy) là chất lỏng, do đó tay tay tay được phát triển có tính chất tốt.

```text
近似阶数               描述的信息          优化方法
-------------------    -----------------   -------------------
零阶（常数）           只有函数值          随机搜索
一阶（线性）           斜率                梯度下降
二阶（二次）           曲率                牛顿法
更高阶                 更细致的结构        机器学习中很少使用
```

 Ký nhận thức là: tất cả các tối ưu hóa dựa trên thang, thực tế là trong hàm mất gần như tại chỗ, tiến về hướng tối thiểu gần như đó.

### 机器学习中的积分(Tương tự trong ML)

导数给出变化率,积分(Integral) 则计算累积量,也就是曲线下面积──

Trong học máy rất ít số lượng máy tính, nhưng các khái niệm liên quan có thể thấy ở khắp mọi nơi:

**概率（Probability）。**Đối với độ mật độ xác suất$p(x)$                                                                                                                                                                                                                                                              

```math
P(a < X < b) = \int_a^b p(x) \, dx
```

概率 độ 曲线 $a$Với$b$间面积,就是 biến đổi rơi vào khu vực này.

**期望值（Expected value）。**按概率加权的平均结果:

```math
\mathbb{E}[f(X)] = \int f(x) \, p(x) \, dx
```

Sự mất mát mong đợi trên phân bố dữ liệu là một积分―― tập luyện được tối thiểu hóa bởi kinh nghiệm của nó gần như――

**KL 散度（KL divergence）。**- đo lường hai sự khác biệt phân bố:

```math
\mathrm{KL}(p \,\|\, q) = \int p(x) \log \frac{p(x)}{q(x)} \, dx
```

用于变分自编码器 (VAE) 知識蒸 (知识蒸) 知識蒸 (知识蒸) 及贝叶斯推断 (Bài-siết luận) 

**归一化常数（Normalization constants）。**贝叶斯推断中:

```math
p(w \mid \text{data}) = \frac{p(\text{data} \mid w) \, p(w)}{\int p(\text{data} \mid w) \, p(w) \, dw}
```
分母 là một phần của tất cả các giá trị tham số có thể. Nó thường khó tìm giải pháp trực tiếp, do đó sẽ sử dụng các phương pháp gần như như Markov và MCMC.

| 积分概念 | 机器学习中的应用 |
|-----------------|----------------------|
| 曲线下面积 | 根据密度函数计算概率 |
| 期望值 | 损失函数、风险最小化（Risk minimization） |
| KL 散度 | VAE、策略优化（Policy optimization）、蒸馏 |
| 归一化 | 贝叶斯后验（Posterior）、Softmax 分母 |
| 边际似然（Marginal likelihood） | 模型比较、证据下界（ELBO） |

### 计算图中的多元链式法则 (Định luật chuỗi đa biến trong biểu đồ tính toán)

链式法则 không chỉ áp dụng cho hàm lượng biểu tượng liên kết.                                                                                                                                                                                                                                                       

```mermaid
graph LR
    x["x（输入）"] -->|"*w"| z1["z1 = w*x"]
    z1 -->|"+b"| z2["z2 = w*x + b"]
    z2 -->|"sigmoid"| a["a = sigmoid(z2)"]
    a -->|"损失函数"| L["L = -(y*log(a) + (1-y)*log(1-a))"]
```

Trở rộng ngược từ phải sang trái tính toán:

```mermaid
graph RL
    dL["dL/dL = 1"] -->|"dL/da"| da["dL/da = -y/a + (1-y)/(1-a)"]
    da -->|"da/dz2 = a(1-a)"| dz2["dL/dz2 = dL/da * a(1-a)"]
    dz2 -->|"dz2/dw = x"| dw["dL/dw = dL/dz2 * x"]
    dz2 -->|"dz2/db = 1"| db["dL/db = dL/dz2 * 1"]
```

Mỗi mũi tên được nhân bằng một dẫn đường địa phương (được dẫn đường địa phương)  Độ thang của bất kỳ tham số nào, là số lượng của tất cả các dẫn đường địa phương trên đường dẫn của tham số này từ mất đến đường dẫn của tham số đó  đường dẫn phân chia 汇合时, cần cộng các đóng góp của các đường dẫn, đây là quy tắc chuỗi đa số 

Tất cả các trung tâm của phản向传播 là:沿计算图 (phần đồ họa tính toán) từ输出 đến输入, hệ thống ứng dụng chuỗi quy tắc.

### 雅可比矩阵 (The Jacobian Matrix)

Phụng sẽ mô tả từ từ từ từ từ từ từ, ví dụ như một lớp mạng thần kinh, số dẫn của nó là một矩阵.

 Đối với $f: \mathbb{R}^n \to \mathbb{R}^m$, Giacơta$J$hình dạng$m \times n$- Có thể là:

| 分量 | $x_1$ | $x_2$ | ... | $x_n$ |
|---|---|---|---|---|
| $f_1$ | $\partial f_1/\partial x_1$ | $\partial f_1/\partial x_2$ | ... | $\partial f_1/\partial x_n$ |
| $f_2$ | $\partial f_2/\partial x_1$ | $\partial f_2/\partial x_2$ | ... | $\partial f_2/\partial x_n$ |
| ... | ... | ... | ... | ... |
| $f_m$ | $\partial f_m/\partial x_1$ | $\partial f_m/\partial x_2$ | ... | $\partial f_m/\partial x_n$ |

Bạn không cần phải tính toán các mô hình của mạng lưới thần kinh, PyTorch sẽ xử lý. Nhưng biết sự tồn tại của nó, giúp hiểu được hình dạng trong truyền ngược: Nếu mạng sẽ có$\mathbb{R}^n$映射到 $\mathbb{R}^m$, có thể so sánh với một trận đấu$m \times n$, độ qua chuyển đổi của các mô hình này để truyền tải sau.

### Tại sao điều này quan trọng đối với mạng thần kinh?

Mỗi trọng lượng trong mạng thần kinh sẽ được một thang, chỉ ra cách điều chỉnh trọng lượng để giảm tổn thất.

```mermaid
graph LR
    subgraph Forward["前向传播（Forward Pass）"]
        I["输入"] --> W1["W1"] --> R["relu"] --> W2["W2"] --> S["softmax"] --> L["损失"]
    end
```

```mermaid
graph RL
    subgraph Backward["反向传播（Backward Pass）"]
        dL["dL/dloss"] --> dW2["dL/dW2"] --> d2["..."] --> dW1["dL/dW1"]
    end
```

Mỗi bản cập nhật quyền:
- `W1 = W1 - lr * dL/dW1`
- `W2 = W2 - lr * dL/dW2`

Trước hướng truyền toán dự đoán và mất mát, ngược hướng truyền toán mất mát đối với từng thang trọng, sau đó để tất cả quyền lực trở lại hướng xuống đi một bước nhỏ.

```figure
derivative-tangent
```

## 动手实现(Construit It)

### 步骤 1: từ zero实现数值导数(Tài dẫn số từ đầu)

```python
def numerical_derivative(f, x, h=1e-7):
    return (f(x + h) - f(x - h)) / (2 * h)

def f(x):
    return x ** 2

for x in [-2, -1, 0, 1, 2]:
    numerical = numerical_derivative(f, x)
    analytical = 2 * x
    print(f"x={x:2d}  f'(x) numerical={numerical:.6f}  analytical={analytical:.1f}")
```

Số giá trị dẫn và phân tích dẫn trong số nhỏ sau nhiều vị trí phù hợp.

### 步骤 2:偏导数与梯度 (Đối xuất và gradient)

```python
def numerical_gradient(f, point, h=1e-7):
    gradient = []
    for i in range(len(point)):
        point_plus = list(point)
        point_minus = list(point)
        point_plus[i] += h
        point_minus[i] -= h
        partial = (f(point_plus) - f(point_minus)) / (2 * h)
        gradient.append(partial)
    return gradient

def f_multi(point):
    x, y = point
    return x**2 + 3*x*y + y**2

grad = numerical_gradient(f_multi, [1.0, 2.0])
print(f"Numerical gradient at (1,2): {[f'{g:.4f}' for g in grad]}")
print(f"Analytical gradient at (1,2): [2*1+3*2, 3*1+2*2] = [{2*1+3*2}, {3*1+2*2}]")
```

### 步骤 3: dùng梯度下降 tìm kiếm f(x) = giá trị tối thiểu của x^2(tăng độ)

```python
x = 5.0
lr = 0.1
for step in range(20):
    grad = 2 * x
    x = x - lr * grad
    print(f"step {step:2d}  x={x:8.4f}  f(x)={x**2:10.6f}")
```

Từ $x=5$ bắt đầu, mỗi bước sẽ gần hơn với giá trị tối thiểu $x=0$

### 步骤 4:二维函数的梯度下降(Tăng xuống cấp độ trên một hàm 2D)

```python
def f_2d(point):
    x, y = point
    return x**2 + y**2

point = [4.0, 3.0]
lr = 0.1
for step in range(30):
    grad = numerical_gradient(f_2d, point)
    point = [p - lr * g for p, g in zip(point, grad)]
    loss = f_2d(point)
    if step % 5 == 0 or step == 29:
        print(f"step {step:2d}  point=({point[0]:7.4f}, {point[1]:7.4f})  f={loss:.6f}")
```

### 步骤 5: đối với số tỷ giá trị và số phân tích

```python
import math

test_functions = [
    ("x^2",      lambda x: x**2,          lambda x: 2*x),
    ("x^3",      lambda x: x**3,          lambda x: 3*x**2),
    ("sin(x)",   lambda x: math.sin(x),   lambda x: math.cos(x)),
    ("e^x",      lambda x: math.exp(x),   lambda x: math.exp(x)),
    ("1/x",      lambda x: 1/x,           lambda x: -1/x**2),
]

x = 2.0
print(f"{'Function':<12} {'Numerical':>12} {'Analytical':>12} {'Error':>12}")
print("-" * 50)
for name, f, df in test_functions:
    num = numerical_derivative(f, x)
    ana = df(x)
    err = abs(num - ana)
    print(f"{name:<12} {num:12.6f} {ana:12.6f} {err:12.2e}")
```

### 步骤 6: dùng phương pháp số giá trị计算海森矩阵 (Hết tính Hessian theo số)

```python
def hessian_2d(f, x, y, h=1e-5):
    fxx = (f(x + h, y) - 2 * f(x, y) + f(x - h, y)) / (h ** 2)
    fyy = (f(x, y + h) - 2 * f(x, y) + f(x, y - h)) / (h ** 2)
    fxy = (f(x + h, y + h) - f(x + h, y - h) - f(x - h, y + h) + f(x - h, y - h)) / (4 * h ** 2)
    return [[fxx, fxy], [fxy, fyy]]

def saddle(x, y):
    return x ** 2 - y ** 2

def bowl(x, y):
    return x ** 2 + y ** 2

H_saddle = hessian_2d(saddle, 0.0, 0.0)
H_bowl = hessian_2d(bowl, 0.0, 0.0)
print(f"Saddle Hessian: {H_saddle}")  # [[2, 0], [0, -2]] -- mixed signs
print(f"Bowl Hessian:   {H_bowl}")    # [[2, 0], [0, 2]]  -- both positive
```

Hàm của hàm hình   có giá trị đặc trưng 2 và -2, ký hiệu khác nhau, xác nhận giá trị đặc trưng của hàm hình   là 2 và 2, đều chính xác, xác nhận giá trị tối thiểu của điểm ──

### 步骤 7: thực tế ứng dụng Taylor近似(Taylor gần gũi trong hành động)

```python
import math

def taylor_approx(f, f_prime, f_double_prime, x0, h, order=2):
    result = f(x0)
    if order >= 1:
        result += f_prime(x0) * h
    if order >= 2:
        result += 0.5 * f_double_prime(x0) * h ** 2
    return result

x0 = 0.0
for h in [0.1, 0.5, 1.0, 2.0]:
    true_val = math.sin(h)
    t1 = taylor_approx(math.sin, math.cos, lambda x: -math.sin(x), x0, h, order=1)
    t2 = taylor_approx(math.sin, math.cos, lambda x: -math.sin(x), x0, h, order=2)
    print(f"h={h:.1f}  sin(h)={true_val:.4f}  order1={t1:.4f}  order2={t2:.4f}")
```

$x_0=0$附近,$\sin(x) \approx x$, đây là một giai đoạn gần như.$h$较小时近似 rất tốt,$h$Sự khác biệt lớn hơn rõ ràng. Điều này giải thích lý do tại sao độ giảm phù hợp với tỷ lệ học nhỏ hơn: mỗi bước đều giả định đường dẫn gần như đủ chính xác.

### Bước 8: 将这些知识用于神经网络 (Tại sao điều này quan trọng đối với một mạng lưới thần kinh)

```python
import random

random.seed(42)

w = random.gauss(0, 1)
b = random.gauss(0, 1)
lr = 0.01

xs = [1.0, 2.0, 3.0, 4.0, 5.0]
ys = [3.0, 5.0, 7.0, 9.0, 11.0]

for epoch in range(200):
    total_loss = 0
    dw = 0
    db = 0
    for x, y in zip(xs, ys):
        pred = w * x + b
        error = pred - y
        total_loss += error ** 2
        dw += 2 * error * x
        db += 2 * error
    dw /= len(xs)
    db /= len(xs)
    total_loss /= len(xs)
    w -= lr * dw
    b -= lr * db
    if epoch % 40 == 0 or epoch == 199:
        print(f"epoch {epoch:3d}  w={w:.4f}  b={b:.4f}  loss={total_loss:.6f}")

print(f"\nLearned: y = {w:.2f}x + {b:.2f}")
print(f"Actual:  y = 2x + 1")
```

Mỗi vòng tập luyện dựa trên thang đều theo quy trình này: dự đoán, tính toán mất mát, tính toán thang độ, nâng cấp trọng lượng.

## 实际应用( Sử dụng nó)

Sử dụng NumPy  thực hiện cùng một hoạt động,代码 đơn giản hơn, tốc độ cũng nhanh hơn:

```python
import numpy as np

x = np.array([1, 2, 3, 4, 5], dtype=float)
y = np.array([3, 5, 7, 9, 11], dtype=float)

w, b = np.random.randn(), np.random.randn()
lr = 0.01

for epoch in range(200):
    pred = w * x + b
    error = pred - y
    loss = np.mean(error ** 2)
    dw = np.mean(2 * error * x)
    db = np.mean(2 * error)
    w -= lr * dw
    b -= lr * db

print(f"Learned: y = {w:.2f}x + {b:.2f}")
```

Bạn đã thực hiện từ không xuống thang. PyTorch sẽ tự động tính toán thang, nhưng vòng lặp mới hoàn toàn giống nhau.

## 练习(Các bài tập)

1. 通过两次调用 `numerical_derivative`实现 `numerical_second_derivative(f, x)`,验证 $x^3$Trong $x=2$处的二阶导数为 12──
2. Use gradi gradiente down tìm kiếm $f(x, y) = (x - 3)^2 + (y + 1)^2$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $(0, 0)$开始, kết quả nên nhận được $(3, -1)$
3. 为梯度下降循环添动量(Momentum): 维护一个累积历史梯度的速度向量──对$f(x) = x^4 - 3x^2$, so với tốc độ thu nhập không động lượng.

### 提示(Công cớ)

**练习 1。**定义一个返回 `numerical_derivative(f, x)`của phụ trợ hàm, sau đó một lần nữa sẽ chuyển các phụ trợ hàm`numerical_derivative`Nếu kết quả có tiếng ồn, hai lần调用 đều sử dụng bước dài hơn như`h=1e-4`); trong $x=2$Giá trị của nó phải gần 12

**练习 2。**写出梯度 $(2(x - 3), 2(y + 1))$hoặc sử dụng `numerical_gradient`,并从 $(0, 0)$ bắt đầu调用 `gradient_descent_nd`❖ Bác in mỗi 10 bước một lần vị trí của điểm; nó phải hướng về$(3, -1)$ di chuyển, và mất mát phải giảm xuống gần 0:

**练习 3。**维护一个速度变量 `v`,按 `v = momentum * v - lr * grad`更新,然后将 `v`Chuyện này`x`上── thống kê mỗi phương pháp làm cho độ gần với 0 số bước cần thiết; giá trị tối thiểu nằm ở $x = \pm\sqrt{1.5} \approx \pm 1.225$

## 关键术语(Key Terms)

| 术语 | 常见说法 | 准确含义 |
|------|----------------|----------------------|
| 导数（Derivative） | “斜率” | 函数在某点的变化率，表示输入每变化一个单位，输出会变化多少。 |
| 偏导数（Partial derivative） | “对一个变量求导” | 固定其他变量，对其中一个变量求得的导数。 |
| 梯度（Gradient） | “上升最快的方向” | 所有偏导数组成的向量，指向函数增长最快的方向。 |
| 梯度下降（Gradient descent） | “下坡” | 从参数中减去梯度乘以学习率，以降低损失，是神经网络训练的核心。 |
| 学习率（Learning rate） | “步长” | 控制每次梯度下降步幅的标量，太大易发散，太小则收敛慢。 |
| 链式法则（Chain rule） | “导数相乘” | 复合函数的求导规则：$\frac{df}{dx} = \frac{df}{dg} \cdot \frac{dg}{dx}$，是反向传播的数学基础。 |
| 雅可比矩阵（Jacobian） | “导数矩阵” | 向量到向量函数中，所有输出对所有输入的偏导数组成的矩阵。 |
| 数值导数（Numerical derivative） | “有限差分（Finite differences）” | 计算两个相邻点的函数值，再通过两点间斜率近似导数。 |
| 反向传播（Backpropagation） | “反向模式自动微分（Reverse-mode autodiff）” | 利用链式法则，从输出到输入逐层计算梯度，是神经网络学习的机制。 |
| 海森矩阵（Hessian） | “二阶导数矩阵” | 所有二阶偏导数组成的矩阵，描述函数曲率；驻点处海森矩阵正定，表示局部最小值。 |
| 泰勒级数（Taylor series） | “多项式近似” | 利用导数近似某点附近的函数：$f(x+h) \approx f(x) + f'(x)h + \frac{1}{2}f''(x)h^2 + \cdots$ 有助于理解梯度下降和牛顿法。 |
| 积分（Integral） | “曲线下面积” | 某个量在区间上的累积；机器学习中用积分定义概率、期望值和 KL 散度。 |

## 延伸阅读(Vì tiếp tục đọc)

- [3Blue1Brown：微积分的本质（Essence of Calculus）](https://www.3blue1brown.com/topics/calculus): xây dựng định lượng,积分 và hình thức trực tiếp của quy tắc chuỗi
- [斯坦福 CS231n：反向传播（Backpropagation）](https://cs231n.github.io/optimization-2/): gradiente làm thế nào để di chuyển qua các tầng của mạng thần kinh
