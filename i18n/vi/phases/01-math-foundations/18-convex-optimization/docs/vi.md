# 凸优化(Convex Optimization)

> Chỉ có một con đường, mạng lưới thần kinh có hàng triệu.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 04 课（机器学习微积分，Calculus for ML）、第 08 课（优化，Optimization）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Sử dụng định nghĩa、二阶导数及海森矩阵判定根据检验函数是否为凸函数
- Thực hiện luật Newton, và sẽ tăng tốc độ tiếp thu của nó lần thứ hai so với tỷ lệ giảm
- Sử dụng 拉格朗日乘子求解约束优化问题,并解释 KKT 条件
- 解释 lý do tại sao mất tích địa hình mạng thần kinh không nổi, và SGD tại sao vẫn có thể tìm ra giải pháp tốt hơn

## 问题背景 (vấn đề)

第 8 课介绍梯度下降 (梯度下降) 动量 (动量) momentum (动量)  Adam (动量)  Adam (动量)  Adam (动量)  Adam (动量)  Adam (动量)  Adam (动量)  Adam (动量)  Adam (动量)  Adam (动量)  Adam (动量)  Adam (动量)  Adam (动量)  Adam (动量)  Adam (动量)  Adam (动量)  Adam (动量)  Adam (动量)  Adam (动量)  Adam (动量)  Adam (动量)  Adam)  Adam (第 8 课介绍)   梯度下降 (梯度下降)  梯度下降 (动量)  梯度下降 (动量)  动量)          Adam (动量)  Adam (动量)  Adam (Adam)  Adam ( Adam)  Adam)                                                                                                                    

Nhưng nhiều vấn đề trong machine learning (ML) là nổi bật, ví dụ như đường dẫn trở lại, logic trở lại, hỗ trợ khối lượng máy.

Nhận thức về sự lồng độ có ba tác dụng. Thứ nhất, nó cho bạn biết vấn đề khi nào dễ dàng. Thứ hai, nó cho bạn biết về những vấn đề lồng độ có thể cung cấp các công cụ nhanh hơn như Newton và các phương pháp khác. Thứ ba, nó giải thích khái niệm về việc học máy: xem định nghĩa như một sự ràng buộc.

## 核心概念 (Phái niệm)

### 凸集(Số hình cong)

Nếu tập hợp$S$Trung bất kỳ hai điểm giữa các đường段 cũng hoàn toàn nằm $S$内,则 $S$Vì thế, tôi muốn nói với anh.

| 凸集 | 非凸集 |
|---|---|
| **矩形**：内部任意两点的连线都留在内部 | **星形/月牙形**：内部两点之间的连线可能穿出集合 |
| **三角形**：所有内部点也满足同样性质 | **甜甜圈形/圆环**：孔洞使一些线段离开集合 |
| 任意两点间的线段都在集合内 | 某些点对之间的线段会离开集合 |

形式化检验: đối với$S$中任意点 $x, y$和 tùy ý $t \in [0, 1]$,点 $tx + (1-t)y$Cũng thuộc về $S$

凸集 ví dụ:
- Đường thẳng, trơn tru, toàn bộ.$\mathbb{R}^n$
- 球(圆盘、球体、超球体)
- 半空间(Half space):$\lbrace x : a^T x \le b \rbrace$
- 任意多凸集的交交交

Ví dụ không nổi:
- 甜甜圈形 (lòng)
- 2 tập hợp không giao tiếp
-  bất kỳ sự tập hợp nào có những bẫy hay lỗ hổng

### 凸函数(Tác dụng cong)

若函数 $f$∆ Definition domain is a con số, và đối với Definition domain trong bất kỳ hai điểm ∆$x, y$和 tùy ý $t \in [0, 1]$, đáp ứng:

```math
f(tx + (1-t)y) \le t f(x) + (1-t) f(y)
```

几何意义: các đường thẳng giữa hai điểm trên hình ảnh hàm đều nằm trên hình ảnh, hoặc với hình ảnh nặng.

| 性质 | 凸函数 | 非凸函数 |
|---|---|---|
| **线段检验** | 图像上任意两点间的连线都在曲线**上方或与之重合** | 图像上某些点之间的连线会落到曲线**下方** |
| **形状** | 单个向上弯曲的碗形/谷地 | 多个峰谷，曲率正负混合 |
| **局部最小值** | 每个局部最小值都是全局最小值 | 可能存在高度不同的多个局部最小值 |

常见凸函数:
- $f(x) = x^2$(抛物线)
- $f(x) = \lvert x \rvert$(Tất cả giá trị)
- $f(x) = e^x$( chỉ số hàm)
- $f(x) = \max(0, x)$( sửa đổi đơn vị đường thẳng, Định hướng đường thẳng, ReLU, mặc dù là phân đoạn đường thẳng)
- $f(x) = -\log(x)$- Tôi không biết.$x > 0$(负对数)
- 任意线性函数 $f(x) = a^T x + b$(既凸又)

### 凸性检验 (Phác nghiệm độ ngập)

Dưới đây cung cấp ba loại kiểm tra thực tế, từ đơn giản nhất đến nghiêm ngặt nhất:

**检验 1：二阶导数检验（一维）。**Nếu đối với tất cả$x$Thành phố có$f''(x) \ge 0$,则 $f$为凸函数――

- $f(x) = x^2$- Có thể là:$f''(x) = 2 \ge 0$, Kham.
- $f(x) = x^3$- Có thể là:$f''(x) = 6x$, trong $x < 0$时为负,非凸──
- $f(x) = e^x$- Có thể là:$f''(x) = e^x > 0$, Kham.

**检验 2：海森矩阵检验（多变量）。**Nếu đối với tất cả$x$,海森矩阵(Hessian Matrix)$H(x)$Đúng là một nửa đúng, vậy.$f$为凸函数──海森矩阵是二阶偏导数构成的矩阵──

**检验 3：定义检验。**直接检查不等式 $f(tx + (1-t)y) \le t f(x) + (1-t) f(y)$△ được sử dụng cho các hàm khó tính toán

### 凸性为何重要 (Tại sao sự lưỡng lự lại quan trọng)

Các quy định cơ bản của việc làm tốt:

**对于凸函数，每个局部最小值都是全局最小值。**

Điều này có nghĩa là độ giảm độ không bị mắc kẹt trong giá trị tối thiểu địa phương xấu. Nó có thể đạt được mỗi giá trị tối thiểu đều có cùng một giá trị mất mát. Đối với hàm trượt phẳng có giá trị tối thiểu, sử dụng độ giảm độ phù hợp để đảm bảo nhận được giá trị tối ưu nhất.

```mermaid
graph LR
    subgraph "凸：一个答案"
        direction TB
        C1["损失曲面没有虚假谷底"] --> C2["采用合适步长的梯度下降收敛到全局最小值"]
    end
    subgraph "非凸：许多陷阱"
        direction TB
        N1["损失曲面有多个峰谷"] --> N2["梯度下降可能困在局部最小值"]
        N2 --> N3["可能错过全局最小值"]
    end
```

Từ đây:
- Không cần phải khởi động lại
- Không cần điều chỉnh tỷ lệ học tập phức tạp
- Có thể chứng minh tính năng, tốc độ phụ thuộc vào tính chất hàm
- Không có khu vực bình diện

### 机器学习中的凸与非凸(Convex vs non-convex trong ML)

| 问题 | 是否凸？ | 原因 |
|---------|---------|-----|
| 线性回归（均方误差，Mean Squared Error，MSE） | 是 | 损失是权重的二次函数 |
| 逻辑回归 | 是 | 对数损失关于权重是凸的 |
| SVM（合页损失，Hinge Loss） | 是 | 线性函数的最大值 |
| LASSO（L1 回归） | 是 | 凸函数之和仍然凸 |
| 岭回归（L2） | 是 | 二次函数 + 二次函数 = 凸 |
| 神经网络（任意损失） | 否 | 非线性激活产生非凸地形 |
| k 均值聚类（k-means Clustering） | 否 | 存在离散分配步骤 |
| 矩阵分解（Matrix Factorization） | 否 | 存在未知量的乘积 |

Sử dụng các mô hình tuyến tính của sự mất tích凸. Một khi gia nhập các lớp ẩn của hoạt động không tuyến tính,凸性 bị phá hủy.

### 海森矩阵 (Hessian Matrix)

函数 $f: \mathbb{R}^n \to \mathbb{R}$     $H$là thành phần của các định hướng thứ hai.$n \times n$矩阵.

```math
H_{ij} = \frac{\partial^2 f}{\partial x_i \, \partial x_j}
```

 Đối với $f(x, y) = x^2 + 3xy + y^2$- Có thể là:

```math
\begin{gathered}
\begin{aligned}
\frac{\partial f}{\partial x} &= 2x + 3y & \frac{\partial^2 f}{\partial x^2} &= 2 & \frac{\partial^2 f}{\partial x \, \partial y} &= 3 \\
\frac{\partial f}{\partial y} &= 3x + 2y & \frac{\partial^2 f}{\partial y \, \partial x} &= 3 & \frac{\partial^2 f}{\partial y^2} &= 2
\end{aligned} \\[8pt]
H = \begin{bmatrix} 2 & 3 \\ 3 & 2 \end{bmatrix}
\end{gathered}
```

海森矩阵 tiết lộ tỷ lệ biến dạng:
- Trọng lượng của hàm là đúng: hàm ở mỗi hướng đều lên 曲, ở điểm này là凸
- Đặc điểm giá trị toàn为负: ở mỗi hướng đều hướng xuống,为, đối với giá trị tối đa của vị trí đối phó
- 符号混合:点(Saddle Point), nhất định hướng lên 曲, khác hướng hướng xuống 曲
- Đặc điểm giá trị为零: đối với đối tác hướng平坦, tức là giảm

Để đáp ứng tính năng, Hồng Kông phải ở trong một nửa chính xác$\ge 0$), không chỉ là một cái gì đó được thành lập.

### 牛顿法(Phương pháp của Newton)

梯度下降使用一阶信息,即梯度; Newton法 (Newton's Method) sử dụng二阶信息,即海森矩阵―― nó ở điểm hiện tại được chuẩn bị cho gần như hai lần, nhảy thẳng vào điểm tối thiểu của hàm thứ hai này――

```math
\begin{aligned}
\text{Update rule:} \quad & x_{\text{new}} = x - H^{-1} \cdot \text{gradient} \\
\text{Compare to gradient descent:} \quad & x_{\text{new}} = x - \text{lr} \cdot \text{gradient}
\end{aligned}
```

牛顿法 sử dụng xu hướng ngược thay thế của mô hình học tập, tùy thuộc vào tỷ lệ cong tự động điều chỉnh bước dài và hướng.

```mermaid
graph TD
    subgraph "梯度下降"
        GD1["起点"] --> GD2["第 1 步"]
        GD2 --> GD3["第 2 步"]
        GD3 --> GD4["..."]
        GD4 --> GD5["约第 500 步：收敛"]
        GD_note["盲目沿梯度前进，需要许多小步"]
    end
    subgraph "牛顿法"
        NM1["起点"] --> NM2["第 1 步"]
        NM2 --> NM3["..."]
        NM3 --> NM4["约第 5 步：收敛"]
        NM_note["利用曲率选择最优步长"]
    end
```

优点:
- Trong giá trị tối thiểu gần 2 lần thu nhập, mỗi bước sai lầm biến thành khối lượng
- Không cần phải调 học
- 尺寸不变, bất kể vấn đề số hóa là gì đều phù hợp

缺点:
- 计算海森矩阵需要 $O(n^2)$内存,求逆成本为 $O(n^3)$
- Với mạng lưới thần kinh có trọng lượng 1 triệu, điều đó có nghĩa là$10^{12}$个元素与 $10^{18}$Lần thứ hai
- Đối với việc học sâu không thực tế

### 约束优化(Tài tối ưu hóa hạn chế)

无约束优化: trong tất cả $x$ 上 tối thiểu hóa $f(x)$
约束优化: tối thiểu hóa trong khuôn khổ thỏa mãn 约束$f(x)$

实际问题有约束―― Bạn muốn giảm thiểu chi phí, nhưng ngân sách là hạn chế; Bạn muốn giảm thiểu sai lầm, nhưng độ phức tạp của mô hình có giới hạn――

```mermaid
graph LR
    subgraph "无约束"
        U1["损失函数"] --> U2["无约束最小值：损失曲面的最低点"]
    end
    subgraph "有约束"
        C1["损失函数"] --> C2["约束最小值：可行域中的最低点"]
        C3["约束边界限制搜索空间"]
    end
```

### 拉格朗日乘子 (Lagrange nhân)

拉格朗日乘子法 (Lagrange Multipliers) sẽ có vấn đề ràng buộc chuyển thành vấn đề không ràng buộc.

问题: trong$g(x) = 0$       $f(x)$

解法: 引入新变量,即拉格朗日乘子 $\lambda$, Tìm giải quyết vấn đề không giới hạn:

```math
L(x, \lambda) = f(x) + \lambda g(x)
```

Trong giải trí,$L$:

```math
\begin{aligned}
\frac{\partial L}{\partial x} &= \frac{\partial f}{\partial x} + \lambda \frac{\partial g}{\partial x} = 0 \\
\frac{\partial L}{\partial \lambda} &= g(x) = 0
\end{aligned}
```

几何直觉: trong khoảng giá trị tối thiểu,$f$                                                                                                                                                                                                                                                              $g$Nếu không bình đẳng, chúng ta có thể di chuyển theo chiều dài của khối, giảm thêm.$f$

```mermaid
graph LR
    A["f(x,y) 的等高线：同心椭圆"] --- S["解所在的点"]
    B["约束曲线 g(x,y) = 0"] --- S
    S --- C["在解处，f 的梯度与 g 的梯度平行"]
```

Ví dụ: trong$x + y = 1$       $f(x,y) = x^2 + y^2$

```math
\begin{aligned}
L &= x^2 + y^2 + \lambda(x + y - 1) \\[4pt]
\frac{\partial L}{\partial x} &= 2x + \lambda = 0 \implies x = -\lambda/2 \\
\frac{\partial L}{\partial y} &= 2y + \lambda = 0 \implies y = -\lambda/2 \\
\frac{\partial L}{\partial \lambda} &= x + y - 1 = 0 \\[4pt]
&\text{From first two: } x = y \\
&\text{Substituting: } 2x = 1, \text{ so } x = y = 0.5, \ \lambda = -1
\end{aligned}
```

直线 $x + y = 1$Nhanh cách điểm gốc gần nhất là $(0.5, 0.5)$

### KKT 条件(KQT điều kiện)

卡鲁什库恩塔克条件(Karush-Kuhn-Tucker Conditions,KKT) sẽ kéo dài ngày乘子推广到不等式约束──

问题: trong$g_i(x) \le 0$$i = 1, \ldots, m$       $f(x)$

KKT 条件(最优性的必要条件):

```math
\begin{aligned}
&\text{1. Stationarity:} && \frac{\partial f}{\partial x} + \sum_i \lambda_i \frac{\partial g_i}{\partial x} = 0 \\
&\text{2. Primal feasibility:} && g_i(x) \le 0 \quad \text{for all } i \\
&\text{3. Dual feasibility:} && \lambda_i \ge 0 \quad \text{for all } i \\
&\text{4. Complementary slackness:} && \lambda_i \, g_i(x) = 0 \quad \text{for all } i
\end{aligned}
```

关键是互补松(Complementary Slackness): 要么约束处于激活状态($g_i = 0$,解位于边界), phải么乘子为零(约束不起作用)$\lambda = 0$

KKT 条件是 SVM 核心──支持向量就是约束被激活$\lambda > 0$(văn số) của dữ liệu.$\lambda = 0$, không ảnh hưởng đến các quyết định giới hạn.

### 将正则化视为约束优化 (định hành như là tối ưu hóa hạn chế)

L1 và L2 không phải là những kỹ thuật nhỏ tùy ý, chúng là một vấn đề tối ưu hóa ràng buộc thay đổi một hình thức.

**L2 正则化（岭回归，Ridge）：**

```math
\begin{aligned}
&\text{minimize } \text{Loss}(w) \text{ subject to } \lVert w \rVert^2 \le t \\[4pt]
&\text{Equivalent unconstrained form:} \\
&\text{minimize } \text{Loss}(w) + \lambda \lVert w \rVert^2
\end{aligned}
```

约束 $\lVert w \rVert^2 \le t$定义一个球,二维为圆,三维为球体――解位于损失等高线第一次接触球的位置――

**L1 正则化（LASSO）：**

```math
\begin{aligned}
&\text{minimize } \text{Loss}(w) \text{ subject to } \lVert w \rVert_1 \le t \\[4pt]
&\text{Equivalent unconstrained form:} \\
&\text{minimize } \text{Loss}(w) + \lambda \lVert w \rVert_1
\end{aligned}
```

约束 $\lVert w \rVert_1 \le t$定义一个形,即二维中旋转后的正方形.

| 性质 | L2 约束（圆） | L1 约束（菱形） |
|---|---|---|
| **约束形状** | 圆，高维为球 | 菱形，二维中旋转后的正方形 |
| **损失等高线接触位置** | 光滑边界，圆上的任意一点 | 与坐标轴对齐的顶角 |
| **解的行为** | 权重较小但不为零 | 部分权重恰好为零，即稀疏 |
| **结果** | 权重收缩 | 特征选择 |

Điều này giải thích tại sao L1 tạo ra mô hình hiếm, đó là lựa chọn đặc điểm, trong khi L2 chỉ thu hẹp trọng lượng.

### Đối với đôi tình dục (Duality)

Mỗi câu hỏi có một ưu điểm, đó là sự mạnh mẽ đối với sự đôi (Strong Duality)

拉格朗日对偶函数:

```math
\begin{aligned}
&\text{Primal:} && \text{minimize } f(x) \text{ subject to } g(x) \le 0 \\
&\text{Lagrangian:} && L(x, \lambda) = f(x) + \lambda g(x) \\
&\text{Dual function:} && d(\lambda) = \min_x L(x, \lambda) \\
&\text{Dual problem:} && \text{maximize } d(\lambda) \text{ subject to } \lambda \ge 0
\end{aligned}
```

Quan trọng đối với tình dục:
- Đối với các vấn đề đôi khi dễ dàng hơn các vấn đề nguyên thủy để giải quyết
- SVM thông qua hình thức tìm kiếm giải pháp đối với đôi khi, trong đó các vấn đề phụ thuộc vào các điểm giữa các điểm dữ liệu, để hỗ trợ kỹ thuật hạt nhân (Kernel Trick)
- Đối với các vấn đề đôi cho ra giới hạn tối ưu nhất ban đầu, giúp kiểm tra chất lượng giải pháp

具体到 SVM:

```
原始问题： 寻找 w, b，使其 最大化 间隔 2/||w|| 满足约束
        y_i(w^T x_i + b) >= 1 对所有 i

对偶问题：   最大化 sum(alpha_i) - 0.5 * sum_ij(alpha_i * alpha_j * y_i * y_j * x_i^T x_j)
        满足约束 alpha_i >= 0 且 sum(alpha_i * y_i) = 0

对偶问题只涉及点积 x_i^T x_j。
将 x_i^T x_j 替换为 K(x_i, x_j)，便得到核技巧。
```

### Đọc sâu tại sao trong điều kiện không nổi vẫn còn hiệu quả (Tại sao học sâu hoạt động mặc dù không có sự ngập trung)

Các hàm mất mát của mạng thần kinh không cao độ. Theo các tiêu chuẩn đo lường cổ điển, tối ưu hóa chúng nên thất bại. Tuy nhiên, theo thang độ giảm (Stochastic Gradient Descent, SGD) có thể ổn định tìm ra giải pháp tốt hơn.

**大多数局部最小值已经足够好。**Trong không gian cao, các điểm临界随机 (梯度为零的点) là đa số là điểm, chứ không phải là giá trị tối thiểu ở địa phương.

**真正的障碍是鞍点，而不是局部最小值。**Trong có $n$Trong các hàm của các tham số, các điểm có cùng một đường cong chính và đường cong tiêu cực. Đối với các điểm quan trọng ở độ cao,$n$个特征值全部为正 (), tỷ lệ có giá trị tối thiểu của cơ sở là khoảng $2^{-n}$Hầu hết các điểm lâm sàng đều là điểm, tiếng ồn của SGD giúp chúng thoát khỏi.

**过参数化使地形更平滑。**Các yếu tố nhiều hơn là các mạng của mẫu đào tạo, lỗ hổng hơn, kết nối tốt hơn.

**损失地形结构：**

| 性质 | 低维空间 | 高维空间 |
|---|---|---|
| **地形** | 许多孤立的峰谷 | 平滑相连的谷地 |
| **最小值** | 许多孤立的局部最小值 | 很少有不良局部最小值，大多接近最优 |
| **搜索** | 难以找到全局最小值 | 许多路径通向较好的解 |
| **临界点** | 局部最小值与鞍点混合 | 绝大多数是鞍点，而非局部最小值 |

**随机噪声起到隐式正则化作用。**Lượng nhỏ SGD                                                                                                                                                                                                                                                             

### 实践中的二阶方法 (Phương pháp thứ hai trong thực tế)

Phương pháp Newton không phù hợp với các mô hình lớn, nhưng một số phương pháp gần như có thể làm cho thông tin giai đoạn hai trở nên có thể sử dụng.

**有限内存 BFGS（Limited-memory BFGS，L-BFGS）：**使用 gần đây $m$Tiêu cầu lưu trữ từ $O(n^2)$降为 $O(mn)$◊适合参数规模不超过约10,000的问题,用于经典机器学习,如逻辑归归、条件随机场(Conditional Random Fields,CRF),而不是深度学习。

**自然梯度（Natural Gradient）：**Sử dụng Fischer Information Matrix, đối với số tương tự của kỳ vọng Hồng Kông) thay thế tiêu chuẩn Hồng Kông, để xem xét xác suất phân bố cấu trúc hình học.

**无海森矩阵优化（Hessian-free Optimization）：**Sử dụng cùng 梯度求解 $Hx = g$,始终不显式构造$H$ chỉ cần có khối lượng của khối lượng và khối lượng, nó có thể được phân chia tự động.$O(n)$时间内计算――

**对角近似（Diagonal Approximations）：**Chuyên tắc thứ hai của Adam là sự gần gũi đối với các góc của đường biển đối với các góc. Ada Hessian  tiếp tục thông qua Hutchinson  ước tính sử dụng các yếu tố biển đối với các góc thực tế.

| 方法 | 内存 | 每步成本 | 适用场景 |
|--------|--------|--------------|-------------|
| 梯度下降 | $O(n)$ | $O(n)$ | 基线方法、大型模型 |
| 牛顿法 | $O(n^2)$ | $O(n^3)$ | 小型凸问题 |
| L-BFGS | $O(mn)$ | $O(mn)$ | 中型凸问题 |
| Adam | $O(n)$ | $O(n)$ | 深度学习默认选择 |
| K-FAC | $O(n)$ | 每层 $O(n)$ | 研究、大批量训练 |

```figure
convex-vs-nonconvex
```

## 动手实现(Construit It)

### 第 1 步:凸性检查器(Bước 1: kiểm tra độ ngập)

编写 hàm, thông qua các điểm lấy và kiểm tra hình dạng định nghĩa, thực hiện các bài kiểm tra hình dạng.

```python
import random
import math

def check_convexity(f, dim, bounds=(-5, 5), samples=1000):
    violations = 0
    for _ in range(samples):
        x = [random.uniform(*bounds) for _ in range(dim)]
        y = [random.uniform(*bounds) for _ in range(dim)]
        t = random.uniform(0, 1)
        mid = [t * xi + (1 - t) * yi for xi, yi in zip(x, y)]
        lhs = f(mid)
        rhs = t * f(x) + (1 - t) * f(y)
        if lhs > rhs + 1e-10:
            violations += 1
    return violations == 0, violations
```

### 第 2 步:二维牛顿法(Bước 2: Phương pháp của Newton cho 2D)

Sử dụng mô hình biển hiển nhiên để thực hiện Newton,并 với tốc độ giảm so với tốc độ thu nhập.

```python
def newtons_method(f, grad_f, hessian_f, x0, steps=50, tol=1e-12):
    x = list(x0)
    history = [x[:]]
    for _ in range(steps):
        g = grad_f(x)
        H = hessian_f(x)
        det = H[0][0] * H[1][1] - H[0][1] * H[1][0]
        if abs(det) < 1e-15:
            break
        H_inv = [
            [H[1][1] / det, -H[0][1] / det],
            [-H[1][0] / det, H[0][0] / det],
        ]
        dx = [
            H_inv[0][0] * g[0] + H_inv[0][1] * g[1],
            H_inv[1][0] * g[0] + H_inv[1][1] * g[1],
        ]
        x = [x[0] - dx[0], x[1] - dx[1]]
        history.append(x[:])
        if sum(gi ** 2 for gi in g) < tol:
            break
    return history
```

### 第 3 步:拉格朗日乘子求解器(Bước 3: Giải quyết nhân nhân Lagrange)

Đối với việc sử dụng hàm Lang ngày giảm thang, tìm giải pháp về vấn đề tối ưu hóa khối.

```python
def lagrange_solve(f_grad, g_val, g_grad, x0, lr=0.01,
                   lr_lambda=0.01, steps=5000):
    x = list(x0)
    lam = 0.0
    history = []
    for _ in range(steps):
        fg = f_grad(x)
        gv = g_val(x)
        gg = g_grad(x)
        x = [
            xi - lr * (fgi + lam * ggi)
            for xi, fgi, ggi in zip(x, fg, gg)
        ]
        lam = lam + lr_lambda * gv
        history.append((x[:], lam, gv))
    return history
```

### 第 4 步: So sánh 1阶段与二阶段方法(Step 4: So sánh thứ nhất so với thứ hai)

Trong cùng một hàm thứ hai, vận hành gradience giảm và Newton, thống kê số bước.

```python
def quadratic(x):
    return 5 * x[0] ** 2 + x[1] ** 2

def quadratic_grad(x):
    return [10 * x[0], 2 * x[1]]

def quadratic_hessian(x):
    return [[10, 0], [0, 2]]
```

Luật Newton sẽ được tính trong 1 bước, vì nó đối với hàm thứ hai là chính xác.

## 实际应用( Sử dụng nó)

选择机器学习模型和求解器时, có thể trực tiếp áp dụng phân tích hình ảnh.

对于凸问题(逻辑回归、SVM、LASSO):
- Sử dụng các thiết bị tìm kiếm chuyên dụng, như liblinear, CVXPY, sử dụng phương pháp
- 预期 nhận được giải pháp toàn cảnh duy nhất
- 2 giai đoạn phương pháp thực tế và nhanh chóng

对于非凸问题 (nơi không có vấn đề):
- Sử dụng một giai đoạn phương pháp, như SGD、Adam
-  chấp nhận sự thật về sự phụ thuộc vào sự khởi đầu và sự ngẫu nhiên
- Sử dụng quá số hóa, âm thanh và điều chỉnh tỷ lệ học tập như là sự cố định
- Đừng lãng phí thời gian để tìm được giá trị tối thiểu toàn bộ, giá trị tối thiểu tốt hơn là đủ.

```python
from scipy.optimize import minimize

result = minimize(
    fun=lambda w: sum((y - X @ w) ** 2) + 0.1 * sum(w ** 2),
    x0=np.zeros(d),
    method='L-BFGS-B',
    jac=lambda w: -2 * X.T @ (y - X @ w) + 0.2 * w,
)
```

Đối với SVM, đối với các hình thức đôi khi bạn có thể sử dụng các kỹ thuật hạt nhân:

```python
from sklearn.svm import SVC

svm = SVC(kernel='rbf', C=1.0)
svm.fit(X_train, y_train)
print(f"Support vectors: {svm.n_support_}")
```

## 练习(Các bài tập)

1. **凸性示例集。**Sử dụng kiểm tra器测试:$f(x) = x^4$$f(x) = \sin(x)$$f(x,y) = x^2 + y^2$$f(x,y) = xy$$f(x) = \max(x, 0)$ giải thích mỗi kết quả là lý tưởng

2. **牛顿法与梯度下降竞速。**Từ khởi điểm$(10, 10)$xuất phát, trong $f(x,y) = 50x^2 + y^2$Trên vận hành hai phương pháp. Mỗi bước cần bao nhiêu bước để đạt được tổn thất < 1e-10? điều kiện số lượng ((Hãy mô hình xu hướng lớn nhất và giá trị đặc điểm nhỏ nhất) tăng lớn, thang xuống sẽ xảy ra gì?

3. **拉格朗日乘子的几何意义。**Trong $x + 2y = 4$       $f(x,y) = (x-3)^2 + (y-3)^2$ kiểm tra giải pháp$f$        $g$                                                                                                                                                                                                                                                              

4. **正则化约束。**实现 L1 约束优化: trong $\lvert x \rvert + \lvert y \rvert \le 1$下最小化 $(x-3)^2 + (y-2)^2$ trình giải một 坐标 bằng 0, tức 形约束带来的稀疏性

5. **海森矩阵特征值分析。**计算 Rosenbrock 函数 ở (1,1) 和 (-1,1) 处海森矩阵,并计算两处特征值――特征值揭示了最小值附近与远最小值时曲率的区别?

### 提示(Công cớ)

**练习 1。**Trong hành trình`check_convexity`前先预测 Mỗi kết quả:$f''(x)$Các biểu tượng, hình dạng, hình dạng, hình dạng, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, hình thức, và hình thức thức thức, và hình thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức thức$f(x,y) = xy$, giá trị đặc tính của mô hình Haisen là 1 và -1, vì vậy máy kiểm tra phải báo cáo nó không phải là hàm con số.

**练习 2。**Sử dụng $f$                                                                                                                                                                                                                                                              `optimize_gd`和 `newtons_method` Luật Newton đối với hàm thứ hai chỉ cần một bước để giải quyết  đối với độ giảm, vì $50x^2$n sự tồn tại của nó, tỷ lệ học tập phải nhỏ hơn $2/100$, vì vậy $y$方向移动缓慢──改用 $100x^2$Một lần nữa và một lần nữa.

**练习 3。**取 $g(x,y) = x + 2y - 4$调用 `lagrange_solve` 在解处检查$x + 2y = 4$,并检查 $\nabla f = (2(x-3), 2(y-3))$Ừ ừ ừ$\nabla g = (1, 2)$của số nhân.

**练习 4。**无约束最小值 (3, 2) 位于形外,因此答案在它的边界上.$\lvert x \rvert + \lvert y \rvert \le 1$◊ kiểm tra kết quả có phải là trong ý nghĩa của số bằng`demo_regularization_geometry`Đối với...

**练习 5。**Trong mỗi điểm调用 `rosenbrock_hessian`, và sẽ truyền kết quả cho chúng ta .`hessian_eigenvalues_2d` Trong (1, 1) ở hai đặc điểm đều có giá trị tương đương lớn, cho thấy thung lũng ở một hướng nhỏ và trên một hướng khác bình đẳng.

## 关键术语(Key Terms)

| 术语 | 含义 |
|------|---------------|
| 凸集（Convex Set） | 集合内任意两点间的线段都留在集合内 |
| 凸函数（Convex Function） | 图像上任意两点的连线位于图像上方或与之重合；等价地，海森矩阵处处半正定 |
| 局部最小值（Local Minimum） | 比所有邻近点更低的点。对于凸函数，每个局部最小值都是全局最小值 |
| 全局最小值（Global Minimum） | 函数在整个定义域上的最低点 |
| 海森矩阵（Hessian Matrix） | 所有二阶偏导数组成的矩阵，编码曲率信息 |
| 半正定（Positive Semidefinite） | 矩阵的所有特征值均非负，是“二阶导数 >= 0”的多维对应概念 |
| 条件数（Condition Number） | 海森矩阵最大与最小特征值之比。条件数大意味着谷地狭长、梯度下降缓慢 |
| 牛顿法（Newton's Method） | 使用海森矩阵的逆确定步长和方向的二阶优化器，在最小值附近二次收敛 |
| 拉格朗日乘子（Lagrange Multiplier） | 为将约束优化转化为无约束优化而引入的变量 |
| KKT 条件（KKT Conditions） | 不等式约束下最优性的必要条件，是拉格朗日乘子的推广 |
| 互补松弛（Complementary Slackness） | 在解处，要么约束激活，要么其乘子为零；两者绝不同时非零 |
| 对偶性（Duality） | 每个约束问题都有对应的对偶问题。对于凸问题，两者最优值相同 |
| 强对偶性（Strong Duality） | 原始与对偶最优值相等，对满足 Slater 条件的凸问题成立 |
| L-BFGS | 近似二阶方法，存储最近 $m$ 次梯度差，而非完整海森矩阵 |
| 鞍点（Saddle Point） | 梯度为零，但在某些方向为最小值、其他方向为最大值的点 |
| 过参数化（Overparameterization） | 参数数量多于训练样本，使损失地形平滑并减少不良局部最小值 |

## 延伸阅读(Vì tiếp tục đọc)

- [Boyd 与 Vandenberghe：凸优化（Convex Optimization）](https://web.stanford.edu/~boyd/cvxbook/): Định luật giáo dục, có sẵn trực tuyến miễn phí
- [Bottou、Curtis、Nocedal：大规模机器学习的优化方法（Optimization Methods for Large-Scale Machine Learning，2018）](https://arxiv.org/abs/1606.04838)Kết nối: Lý thuyết làm việc tốt với thực tiễn học tập sâu
- [Choromanska 等：多层网络的损失曲面（The Loss Surfaces of Multilayer Networks，2015）](https://arxiv.org/abs/1412.0233)Giải thích: sao hình dạng không hình dạng như vậy
- [Nocedal 与 Wright：数值优化（Numerical Optimization）](https://link.springer.com/book/10.1007/978-0-387-40065-5): Newton法、L-BFGS 和约束优化 toàn diện tham khảo
