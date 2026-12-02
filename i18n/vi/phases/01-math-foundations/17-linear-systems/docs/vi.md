# 线性方程组(Lín hệ thống)

> 求解 $Ax = b$Đây là một trong những vấn đề cổ xưa nhất trong toán học, vẫn còn trong hoạt động của mạng thần kinh.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 1 阶段，第 01 课（线性代数直觉，Linear Algebra Intuition）、第 02 课（向量与矩阵，Vectors & Matrices）、第 03 课（矩阵变换，Matrix Transformations）
**Time:** ~120 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Sử dụng带部分选主元的高斯消元法(Gaussian loại bỏ) với回代法(Back Substitution) 求解 $Ax = b$
- Sử dụng LU、QR 和 Cholesky phân giải đối với các mô hình phân giải, và giải thích các trường hợp ứng dụng của riêng mình
- 推导最小二乘法 ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  (                                                                                           
- Sử dụng điều kiện số (Condition Number) 诊断病态方程组,并应用正则化 (Regularisation) 提高稳定性

## 问题背景 (vấn đề)

Mỗi lần đào tạo về phương trình trục trặc, đều trong các hệ thống phương trình trục trặc.`y = Wx + b`, tất cả là ở một bên của hệ số đường thẳng.                                                                                                                                                                                                                                                         

方程 $Ax = b$Không đâu cả.$A$là một số được biết đến cấu tạo của các mô hình,$b$là được biết đến các khối lượng của các cấu trúc xuất khẩu,$x$là chờ đợi không biết lượng điện lực.$A$Đó là một hệ thống dữ liệu,$b$là mục tiêu,$x$                                                                                                                                                                                                                                                              $x$,使 $Ax$尽可能接近 $b$

Bài học này sẽ giải thích các phương pháp chính của phương trình này từ không. Bạn sẽ hiểu tại sao một số phương pháp nhanh chóng, một số khác ổn định, tại sao một số phương pháp chỉ xử lý các phương trình phương trình, một số khác có thể xử lý các phương trình siêu định, và tại sao số lượng các điều kiện của các phương trình quyết định kết quả của việc tìm kiếm có ý nghĩa hay không.

## 核心概念 (Phái niệm)

### Ax = b 的几何意义(Điều Ax = b nghĩa là hình học)

线性方程组 có một cách giải thích về đối ứng. Mỗi方程 định nghĩa một siêu平面.

```
2x + y = 5          二维空间中的两条直线。
x - y  = 1          它们相交于 x=2, y=1。
```

```mermaid
graph LR
    A["2x + y = 5"] --- S["解：(2, 1)"]
    B["x - y = 1"] --- S
```

Có thể xảy ra ba tình huống:

```mermaid
graph TD
    subgraph "唯一解"
        A1["直线相交于一点"]
    end
    subgraph "无解"
        A2["直线平行，没有交点"]
    end
    subgraph "无穷多解"
        A3["直线重合，线上每个点都是解"]
    end
```

Khi dùng mô tả,  giải pháp duy nhất  nghĩa là $A$可逆;无解 nghĩa là 方程组不相容;无穷多解 nghĩa là $A$存在零空间 (không gian không) ◊ Hầu hết các máy học (Machine Learning,ML) là vấn đề không có giải pháp chính xác, vì số lượng phương trình (năm số) ◊ số điểm dữ liệu (năm số) là nhiều hơn số lượng không rõ (năm số) ◊ số số số (năm số) ◊

### 列视角与行视角(Tình cột vs hình hàng)

Có thể hiểu từ hai góc độ.$Ax = b$

**行视角（Row Picture）。** $A$Mỗi đường định nghĩa một phương trình, mỗi phương trình đối phó với một siêu trình, giải là vị trí chúng cùng nhau giao tiếp.

**列视角（Column Picture）。** $A$Trong mỗi hàng là một khối lượng.$A$Các thứ khác nhau qua cách kết hợp tính chất để có được $b$- Không .

```
A = | 2  1 |    b = | 5 |
    | 1 -1 |        | 1 |

行视角：联立求解 2x + y = 5 和 x - y = 1。

列视角：寻找 x1, x2，使得：
  x1 * [2, 1] + x2 * [1, -1] = [5, 1]
  2 * [2, 1] + 1 * [1, -1] = [4+1, 2-1] = [5, 1]   验证成立。
```

列视角更为根本──如果 $b$位于 $A$Trong không gian hàng (Column Space) trong, các phương trình được giải quyết; nếu không, bạn phải tìm khoảng cách trong không gian hàng.$b$Điểm gần đây nhất. Điểm gần đây nhất là điểm tối thiểu.

### 高斯消元法 (Gaussian elimination)

Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao Cao$Ax = b$转换为上三角方程组 $Ux = c$, tái thông qua giải pháp. Đây là phương pháp trực tiếp nhất.

算法如下:

```
1. 对每一列 k（主元列）：
   a. 在第 k 列中，从第 k 行起向下寻找最大的元素（部分选主元）。
   b. 将该行与第 k 行交换。
   c. 对第 k 行下方的每一行 i：
      - 计算乘数 m = A[i][k] / A[k][k]
      - 从第 i 行减去第 k 行的 m 倍。
2. 回代：从最后一个方程开始向上求解。
```

Ví dụ:

```
原始方程组：
| 2  1  1 | 8 |       R2 = R2 - (2)R1     | 2  1   1 |  8 |
| 4  3  3 |20 |  -->  R3 = R3 - (1)R1 --> | 0  1   1 |  4 |
| 2  3  1 |12 |                            | 0  2   0 |  4 |

                       R3 = R3 - (2)R2     | 2  1   1 |  8 |
                                       --> | 0  1   1 |  4 |
                                           | 0  0  -2 | -4 |

回代：
  -2 * x3 = -4    -->  x3 = 2
  x2 + 2  = 4     -->  x2 = 2
  2*x1 + 2 + 2 = 8 --> x1 = 2
```

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $O(n^3)$Lần thứ hai.$1000 \times 1000$Nó nhanh chóng, nhưng nếu phải đối mặt với cùng một $A$Tìm hiểu nhiều phương trình, còn cách tốt hơn nữa.

### 部分选主元的重要性(Việc xoay một phần: tại sao nó quan trọng)

Khi không chọn chủ yếu, giá trị tiêu thụ có thể thất bại hoặc tạo ra kết quả vô nghĩa.

```
不合适的主元：                   使用部分选主元：
| 0.001  1 | 1.001 |            先交换行：
| 1      1 | 2     |            | 1      1 | 2     |
                                 | 0.001  1 | 1.001 |
m = 1/0.001 = 1000              m = 0.001/1 = 0.001
R2 = R2 - 1000*R1               R2 = R2 - 0.001*R1
| 0.001  1     | 1.001   |      | 1      1     | 2     |
| 0     -999   | -999.0  |      | 0      0.999 | 0.999 |

x2 = 1.000（正确）              x2 = 1.000（正确）
x1 = (1.001 - 1)/0.001          x1 = (2 - 1)/1 = 1.000（正确）
   = 0.001/0.001 = 1.000        乘数较小，因此稳定。
```

Trong các hoạt động trên các điểm có độ chính xác hạn chế, phiên bản của không chọn chủ thể có thể bị mất số hiệu quả. Một phần của chủ thể chọn luôn chọn chủ thể lớn nhất có thể sử dụng, làm cho sự khác biệt lớn càng nhỏ càng tốt.

### LU 分解(LU phân hủy)

LU 分解将 $A$分解为下三角矩阵 $L$和上三角矩阵 $U$- Có thể là:$A = LU$$L$Số nhân trong quá trình lưu trữ cao$U$则是消元后的结果──

```
A = L @ U

| 2  1  1 |   | 1  0  0 |   | 2  1   1 |
| 4  3  3 | = | 2  1  0 | @ | 0  1   1 |
| 2  3  1 |   | 1  2  1 |   | 0  0  -2 |
```

Sao phải phá vỡ chứ không chỉ tiêu hóa?$L$和 $U$后, đối với bất kỳ mới $b$求解 $Ax = b$Chỉ cần $O(n^2)$- Có thể là:

```math
\begin{aligned}
Ax &= b \\
LUx &= b \\
&\text{Let } y = Ux\text{:} \\
Ly &= b \quad \text{(forward substitution, } O(n^2)\text{)} \\
Ux &= y \quad \text{(back substitution, } O(n^2)\text{)}
\end{aligned}
```

$O(n^3)$Việc bán hàng chỉ cần được thanh toán một lần khi phân hủy, sau đó mỗi lần tìm kiếm giải quyết là$O(n^2)$Nếu cần đối với người khác$A$、 khác nhau $b$求解 1000 个方程组,LU 可将总工作量降低 1000/3 倍

采用部分选主元时,得到 $PA = LU$, trong số đó $P$是记录行交换的置换矩阵 (Permutation Matrix)

### QR 分解(QR phân hủy)

QR 分解将 $A$分解为正交矩阵 (Tơ đồ chân chính)$Q$和上三角矩阵 $R$- Có thể là:$A = QR$

正交矩阵满足 $Q^T Q = I$, các hàng là tiêu chuẩn chính xác chuyển động.$Q$会保持长度和角度不变──

```
A = Q @ R

Q 的各列标准正交：Q^T Q = I
R 为上三角矩阵

求解 Ax = b：
  QRx = b
  Rx = Q^T b    （只需乘以 Q^T，无需求逆）
  回代求得 x。
```

 Tìm giải pháp các vấn đề thứ hai tối thiểu khi, QR trong số giá trị trên LU hơn ổn định.$Q$- Có thể là:

```
给定 A 的各列 a1, a2, ...：

q1 = a1 / ||a1||

q2 = a2 - (a2 . q1) * q1        （减去在 q1 上的投影）
q2 = q2 / ||q2||                （归一化）

q3 = a3 - (a3 . q1) * q1 - (a3 . q2) * q2
q3 = q3 / ||q3||

R[i][j] = qi . aj    for i <= j
```

Mỗi bước đều đi đi cùng trước tất cả$q$Đối với các phương diện, chỉ để lại những phương diện mới.

### Cholesky 分解(Cholesky phân hủy)

Khi đó$A$Đối với$A = A^T$(b) và xác định (b) khi tất cả các tính năng có giá trị trung bình là xác định, chúng có thể được phân chia thành$A = L L^T$, trong số đó $L$Đó là cholesky phân giải.

```
A = L @ L^T

| 4  2 |   | 2  0 |   | 2  1 |
| 2  5 | = | 1  2 | @ | 0  2 |

L[i][i] = sqrt(A[i][i] - sum(L[i][k]^2 for k < i))
L[i][j] = (A[i][j] - sum(L[i][k]*L[j][k] for k < j)) / L[j][j]    for i > j
```

Tốc độ của Cholesky là hai lần LU, chỉ cần một nửa không gian lưu trữ. Nó chỉ phù hợp với các mô hình矩阵, nhưng các mô hình này thường xuất hiện:

- 协方差矩阵是对称半正矩阵,正则化后为正正矩阵.
- Các mô-tơ hạt nhân trong quá trình cao là đối với mô-tơ chính xác.
- 凸 hàm trong giá trị tối thiểu của 海森矩阵 (Hessian) là đối称正定矩阵.
- $A^T A$始终对称半正定──

Trong quá trình cao, đầu tiên sử dụng Cholesky phân giải các mô hình hạt nhân.$K$, tái tìm giải pháp$K \alpha = y$, nhận được giá trị trung bình dự đoán. Cholesky cũng có thể cung cấp các hình thức đối số cần thiết như bên cạnh:$\log \det(K) = 2 \sum \log(\mathop{\mathrm{diag}}(L))$

### 最小二乘:Ax = b 没有精确解时(Lượng vuông tối thiểu: khi Ax = b không có giải pháp chính xác)

Nếu $A$Vì vậy$m \times n$且 $m > n$(Quả số quá nhiều so với số lượng chưa biết), nhóm này là quá xác định, không có giải pháp chính xác.

```
最小化 ||Ax - b||^2

这是残差的平方和：
  sum((A[i,:] @ x - b[i])^2 for i in range(m))
```

Giá trị tối thiểu để đáp ứng quy định:

```math
A^T A x = A^T b
```

推导:展开 $\lVert Ax - b \rVert^2 = (Ax - b)^T (Ax - b) = x^T A^T A x - 2 x^T A^T b + b^T b$ đối với $x$求梯度并令其为零:$2 A^T A x - 2 A^T b = 0$

```
原始方程组（超定，4 个方程、2 个未知量）：
| 1  1 |         | 3 |
| 1  2 | x     = | 5 |       不存在同时满足全部 4 个方程的精确 x。
| 1  3 |         | 6 |
| 1  4 |         | 8 |

正规方程：
A^T A = | 4  10 |    A^T b = | 22 |
        | 10 30 |            | 63 |

求解：x = [1.5, 1.7]

这就是线性回归。x[0] 是截距，x[1] 是斜率。
```

### 正规方程就是线性归归 (tương đương bình thường = lùi ngược tuyến tính)

 Quan hệ đối phó giữa hai người là chính xác                                                                                                                                                                                                                                                         $X$Mỗi dòng đối ứng với một mẫu, mỗi dòng đối ứng với một đặc điểm.$y$Mỗi yếu tố đối ứng với một mẫu.$w$满足:

```math
\begin{aligned}
X^T X w &= X^T y \\
w &= (X^T X)^{-1} X^T y
\end{aligned}
```

Đây là cách thức kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối kết nối`sklearn.linear_model.LinearRegression.fit()`Trong khi đó, các giá trị khác nhau được phân tích bằng cách tính toán nó, hoặc qua QR.

给矩阵加上正则项 $\lambda I$,就得到回归 (Ridge Regression):

```math
\begin{aligned}
(X^T X + \lambda I) w &= X^T y \\
w &= (X^T X + \lambda I)^{-1} X^T y
\end{aligned}
```

Việc chuẩn hóa cải thiện điều kiện của矩阵, giúp việc tìm ngược dễ dàng hơn để đạt được độ chính xác cao hơn, đồng thời giảm trọng lượng sang không để ngăn chặn quá phù hợp.$\lambda > 0$时,矩阵 $X^T X + \lambda I$始终对称正定, do đó có thể sử dụng Cholesky 求解──

### 伪逆(Pseudoinverse, Moore-Penrose)

伪逆 $A^+$Để tạo ra một mô hình khác nhau, bạn có thể chọn một mô hình khác nhau.$A$- Có thể là:

```math
\begin{aligned}
x &= A^+ b \\[4pt]
\text{where } A^+ &= V \Sigma^+ U^T \quad \text{(computed via SVD)}
\end{aligned}
```

Để mỗi giá trị khác nhau không có giá trị khác nhau, hãy đặt lại kết quả, bạn sẽ có được.$\Sigma^+$若 $A = U \Sigma V^T$,则 $A^+ = V \Sigma^+ U^T$

```
A = U Sigma V^T        (SVD)

Sigma = | 5  0 |       Sigma+ = | 1/5  0  0 |
        | 0  2 |                | 0  1/2  0 |
        | 0  0 |

A+ = V Sigma+ U^T
```

伪逆给出最小范数的最小二乘解.
- 唯一解:$A^+ b$Đưa ra giải pháp.
- 无解:$A^+ b$给出最小二乘解――
- 无穷多解:$A^+ b$ Đưa ra $\lVert x \rVert$Cái nhỏ nhất là giải pháp.

NumPy của `np.linalg.lstsq`和 `np.linalg.pinv`Trong nội bộ đều sử dụng SVD.

### 条件数(Tổng số điều kiện)

条件数 量解 对输入微小变化的敏感度.$A$                                                                                                                                                                                                                                                              

```math
\kappa(A) = \lVert A \rVert \cdot \lVert A^{-1} \rVert = \frac{\sigma_{\max}}{\sigma_{\min}}
```

Trong số đó $\sigma_{\max}$和 $\sigma_{\min}$phân biệt là lớn nhất và nhỏ nhất khác biệt.

```
良态（kappa ~ 1）：                  病态（kappa ~ 10^15）：
b 的微小变化 -->                     b 的微小变化 -->
x 的微小变化                         x 的巨大变化

| 2  0 |   kappa = 2/1 = 2          | 1   1          |   kappa ~ 10^15
| 0  1 |   可以可靠求解             | 1   1+10^(-15) |   解毫无意义
```

经验法则:
- $\kappa < 100$: có thể tìm kiếm giải pháp, kết quả chính xác.
- $\kappa \approx 10^k$:浮点运算大约损失 $k$位精度──
- $\kappa \approx 10^{16}$( đối với float64): giải thích không có ý nghĩa,矩阵 thực tế đã gần như lạ

Trong học máy, các đặc điểm gần như chung sẽ phát sinh bệnh lý.$\lambda I$) sẽ có điều kiện từ $\sigma_{\max} / \sigma_{\min}$ cải thiện$(\sigma_{\max} + \lambda) / (\sigma_{\min} + \lambda)$

### 代方法:共梯度法(Phương pháp lặp lại: gradient kết hợp)

Đối với một nhóm siêu lớn, số lượng rất nhỏ, LU hoặc Cholesky, etc. chi phí pháp lý trực tiếp quá cao.

共梯度法(Conjugate Gradient,CG) được sử dụng để tìm giải$A$Đối với đúng thời gian$Ax = b$Trong quá trình toán học, nó đã trải qua rất nhiều.$n$次代便能找到精确解;若 $A$Các tính năng của tập hợp, thường nhận được nhanh hơn.

```
算法概要：
  x0 = 初始猜测（通常为零）
  r0 = b - A x0           （残差）
  p0 = r0                 （搜索方向）

  对 k = 0, 1, 2, ...：
    alpha = (rk . rk) / (pk . A pk)
    x_{k+1} = xk + alpha * pk
    r_{k+1} = rk - alpha * A pk
    beta = (r_{k+1} . r_{k+1}) / (rk . rk)
    p_{k+1} = r_{k+1} + beta * pk
    若 ||r_{k+1}|| < tolerance：停止
```

Các ứng dụng của CG bao gồm:
- n n n n n n n n n n n n n n n n n
- 求解偏微分方程 (PDE) 解分分方程组
- 核矩阵过大、无法分解的核方法
- 其他代求解器的预条件处理(Preconditioning)

 tốc độ nhận phụ thuộc vào số lượng điều kiện.

### 总览:何时选择哪种方法(Tình ảnh đầy đủ: phương pháp nào khi nào)

| 方法 | 要求 | 成本 | 使用场景 |
|--------|-------------|------|----------|
| 高斯消元法 | 非奇异方阵 $A$ | $O(n^3)$ | 一次性求解方阵方程组 |
| LU 分解 | 非奇异方阵 $A$ | $O(n^3)$ 分解 + $O(n^2)$ 求解 | 对同一个 $A$ 多次求解 |
| QR 分解 | 任意 $A$（$m \ge n$） | $O(mn^2)$ | 最小二乘，数值稳定 |
| Cholesky | 对称正定 $A$ | $O(n^3/3)$ | 协方差矩阵、高斯过程、岭回归 |
| 正规方程 | 超定（$m > n$） | $O(mn^2 + n^3)$ | 线性回归（$n$ 较小） |
| SVD / 伪逆 | 任意 $A$ | $O(mn^2)$ | 秩亏方程组、最小范数解 |
| 共轭梯度法 | 对称正定且稀疏 $A$ | $O(n \cdot k \cdot \text{nnz})$ | 大型稀疏方程组，$k$ = 迭代次数 |

### 与机器学习的联系(Công nối với ML)

Mỗi phương pháp trong bài học này đều xuất hiện trong việc học máy trong môi trường sản xuất:

**线性回归（Linear Regression）。**闭式解通过求解正规方程 $X^T X w = X^T y$得到──可以使用Cholesky$n$较小时)、QR(关注数值稳定性时) hoặc SVD(矩阵可能在亏时)

**岭回归。**$X^T X$     $\lambda I$◊ quy trình sau khi được chuẩn hóa$(X^T X + \lambda I) w = X^T y$始终可以通过Cholesky 求解,因为当$\lambda > 0$时,$X^T X + \lambda I$Đối với một sự xác định.

**高斯过程。**计算预测 平均值 cần tìm giải$K \alpha = y$, trong số đó $K$Vì vậy, các phương pháp tiêu chuẩn là đối với$K$Chuyện cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho cho$\log \det(K) = 2 \sum \log(\mathop{\mathrm{diag}}(L))$

**神经网络初始化。**正交初始化 sử dụng QR phân giải tạo ra các mô hình trọng lượng của các tiêu chuẩn正交, ngăn chặn các tín hiệu trong mạng sâu 缩.

**预条件处理。**Máy tối ưu hóa quy mô lớn sử dụng không hoàn toàn Cholesky hoặc không hoàn toàn LU như là một thiết bị dự đoán của trình tìm kiếm giải pháp.

**特征工程（Feature Engineering）。** $X^T X$Số điều kiện có thể phản ánh tính chất có chung không.$\kappa$Ồ, rất lớn, hãy xóa tính năng hoặc thêm quy tắc.

```figure
linear-system-conditioning
```

## 动手实现(Construit It)

### 第 1 步:带部分选主元的高斯消元法(Bước 1: Phục tiêu Gaussian với xoay xoay một phần)

```python
import numpy as np

def gaussian_elimination(A, b):
    n = len(b)
    Ab = np.hstack([A.astype(float), b.reshape(-1, 1).astype(float)])

    for k in range(n):
        max_row = k + np.argmax(np.abs(Ab[k:, k]))
        Ab[[k, max_row]] = Ab[[max_row, k]]

        if abs(Ab[k, k]) < 1e-12:
            raise ValueError(f"Matrix is singular or nearly singular at pivot {k}")

        for i in range(k + 1, n):
            m = Ab[i, k] / Ab[k, k]
            Ab[i, k:] -= m * Ab[k, k:]

    x = np.zeros(n)
    for i in range(n - 1, -1, -1):
        x[i] = (Ab[i, -1] - Ab[i, i+1:n] @ x[i+1:n]) / Ab[i, i]

    return x
```

### 第 2 步:LU 分解(Bước 2: LU phân hủy)

```python
def lu_decompose(A):
    n = A.shape[0]
    L = np.eye(n)
    U = A.astype(float).copy()
    P = np.eye(n)

    for k in range(n):
        max_row = k + np.argmax(np.abs(U[k:, k]))
        if max_row != k:
            U[[k, max_row]] = U[[max_row, k]]
            P[[k, max_row]] = P[[max_row, k]]
            if k > 0:
                L[[k, max_row], :k] = L[[max_row, k], :k]

        for i in range(k + 1, n):
            L[i, k] = U[i, k] / U[k, k]
            U[i, k:] -= L[i, k] * U[k, k:]

    return P, L, U

def lu_solve(P, L, U, b):
    n = len(b)
    Pb = P @ b.astype(float)

    y = np.zeros(n)
    for i in range(n):
        y[i] = Pb[i] - L[i, :i] @ y[:i]

    x = np.zeros(n)
    for i in range(n - 1, -1, -1):
        x[i] = (y[i] - U[i, i+1:] @ x[i+1:]) / U[i, i]

    return x
```

### 第 3 步:Cholesky 分解(Bước 3: Cholesky phân hủy)

```python
def cholesky(A):
    n = A.shape[0]
    L = np.zeros_like(A, dtype=float)

    for i in range(n):
        for j in range(i + 1):
            s = A[i, j] - L[i, :j] @ L[j, :j]
            if i == j:
                if s <= 0:
                    raise ValueError("Matrix is not positive definite")
                L[i, j] = np.sqrt(s)
            else:
                L[i, j] = s / L[j, j]

    return L
```

### 第 4 步: thông qua正规方程 tìm tối thiểu 2乘解 (Phase 4: Các vuông tối thiểu thông qua phương trình bình thường)

```python
def least_squares_normal(A, b):
    AtA = A.T @ A
    Atb = A.T @ b
    return gaussian_elimination(AtA, Atb)

def ridge_regression(A, b, lam):
    n = A.shape[1]
    AtA = A.T @ A + lam * np.eye(n)
    Atb = A.T @ b
    L = cholesky(AtA)
    y = np.zeros(n)
    for i in range(n):
        y[i] = (Atb[i] - L[i, :i] @ y[:i]) / L[i, i]
    x = np.zeros(n)
    for i in range(n - 1, -1, -1):
        x[i] = (y[i] - L.T[i, i+1:] @ x[i+1:]) / L.T[i, i]
    return x
```

### 第 5 步:条件数(Bước 5: Số điều kiện)

```python
def condition_number(A):
    U, S, Vt = np.linalg.svd(A)
    return S[0] / S[-1]
```

## 实际应用( Sử dụng nó)

Để kết hợp các thành phần này, thực hiện trực tuyến quay trở lại và quay trở lại trên dữ liệu thực:

```python
np.random.seed(42)
X_raw = np.random.randn(100, 3)
w_true = np.array([2.0, -1.0, 0.5])
y = X_raw @ w_true + np.random.randn(100) * 0.1

X = np.column_stack([np.ones(100), X_raw])

w_ols = least_squares_normal(X, y)
print(f"OLS weights (ours):    {w_ols}")

w_np = np.linalg.lstsq(X, y, rcond=None)[0]
print(f"OLS weights (numpy):   {w_np}")
print(f"Max difference: {np.max(np.abs(w_ols - w_np)):.2e}")

w_ridge = ridge_regression(X, y, lam=1.0)
print(f"Ridge weights (ours):  {w_ridge}")

from sklearn.linear_model import Ridge
ridge_sk = Ridge(alpha=1.0, fit_intercept=False)
ridge_sk.fit(X, y)
print(f"Ridge weights (sklearn): {ridge_sk.coef_}")
```

## 交付成果(Ship It)

本课产 出:
- `code/linear_systems.py`, bao gồm từ không thực hiện cao斯消元法、LU 分解、Cholesky 分解、最小二乘法和归归
- `code/linear_systems.ts`, cùng một file TypeScript 移植 phiên bản. Vì TypeScript  không có NumPy, nó được thay đổi để so sánh với các máy tìm kiếm tham khảo từ nhỏ thực hiện từ không
- Mô tả, xác nhận, chuẩn hóa và trục trặc của đường thẳng

## 练习(Các bài tập)

1. Sử dụng các phương pháp cao 消元法 LU 求解器 và `np.linalg.solve`, Tìm giải pháp`[[1,2,3],[4,5,6],[7,8,10]] x = [6, 15, 27]`                                                                                                                                                                                                                                                              

2. 生成一个50x5 của随机矩阵 X 和目标 y = X @ w_true + noise──分别使用正规方程、QR(通过 `np.linalg.qr`(SVD)`np.linalg.svd`) và `np.linalg.lstsq`求解 w──比较四种解,测量 $X^T X$Điều kiện của,并 giải thích nó ảnh hưởng đến mức độ tin tưởng của bạn đối với các phương pháp khác nhau.

3. 让两列几乎相同, cấu trúc gần giống như một矩阵 khác nhau, ví dụ: 2列 = 1列 + 1e-10 * noise──计算条件数,分别在不使用正则化和使用正则化(加上$0.01 I$) 时求解 $Ax = b$                                                                                                                                                                                                                                                              

4. Đối với một 100x100 tự nhiên đối với gọi là chính xác矩阵 thực hiện các thuật toán cùng độ  độ.$n$Đọc thêm:

5. Trong quy mô 10 ̊50 ̊200 ̊500 đối với các đối tượng chính xác, đo các bạn thực hiện cho cholesky 求解器 ̊LU 求解器 với ̊`np.linalg.solve`Kết quả vẽ, xác định tốc độ của Cholesky là khoảng 2 lần LU.

### 提示(Công cớ)

**练习 1。**调用 `gaussian_elimination(A, b)`, rồi调用 `lu_decompose(A)`和 `lu_solve(P, L, U, b)`, tái调用 `np.linalg.solve(A, b)` Sử dụng`np.allclose(A @ x, b)`检查每个结果,并用 `np.allclose`So sánh ba câu trả lời:

**练习 2。**Sử dụng `least_squares_normal`求解正规方程,并使用三个 NumPy 函数完成其余方法──四个结果都应接近`w_true` `condition_number(X.T @ X)`Với`condition_number(X)`: trước là phần vuông của sau, do đó chính xác của lỗ của phương trình chính thức là cao nhất.

**练习 3。**预期 điều kiện số lượng sẽ vượt quá $10^{9}$△分别使用`np.linalg.solve`和 `ridge_regression(A, b, 0.01)`Tìm giải pháp, sau đó so sánh giải pháp của họ.`np.linalg.norm(x)`Với số lượng chênh lệch, chênh lệch của hai người có thể rất nhỏ, nhưng giải pháp không chính thức thường xuất hiện một lượng phân chia rất lớn.

**练习 4。**Sử dụng `B @ B.T + n * np.eye(n)`构建对称正定矩阵, làm cho mỗi đặc điểm có giá trị đều chính xác.`conjugate_gradient`副本循环加入计计器, sau đó kiểm tra số lượng dư dư cuối cùng là thấp hơn 1e-8 且计数至多为100──

**练习 5。**Đối với 3 loại máy tìm kiếm sử dụng tương tự`B @ B.T + n * np.eye(n)`矩阵,并用 `time.perf_counter`计时每次求解,取多次运行的最佳结果――Cholesky yêu cầu số lượng vận hành toán học khoảng một nửa của LU, do đó quy mô càng lớn tỷ lệ càng rõ ràng――

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 线性方程组（Linear System） | “求 x” | 一组线性方程 $Ax = b$。求 $x$ 就是寻找经过变换 $A$ 后产生输出 $b$ 的输入。 |
| 高斯消元法（Gaussian Elimination） | “行化简” | 使用行运算系统地消去对角线下方的元素，得到可通过回代求解的上三角方程组。$O(n^3)$。 |
| 部分选主元（Partial Pivoting） | “交换行以保持稳定” | 对第 $k$ 列消元前，将该列绝对值最大的元素所在行交换到主元位置，避免除以很小的数。 |
| LU 分解（LU Decomposition） | “分解为三角矩阵” | 写成 $A = LU$，其中 $L$ 为下三角矩阵（存储乘数），$U$ 为上三角矩阵（消元后的矩阵）。将 $O(n^3)$ 的成本分摊到多次求解。 |
| QR 分解（QR Decomposition） | “正交分解” | 写成 $A = QR$，其中 $Q$ 的列标准正交，$R$ 为上三角矩阵。求解最小二乘时比 LU 更稳定。 |
| Cholesky 分解（Cholesky Decomposition） | “矩阵的平方根” | 对于对称正定的 $A$，写成 $A = LL^T$。成本为 LU 的一半，用于协方差矩阵、核矩阵和岭回归。 |
| 最小二乘法（Least Squares） | “无法精确求解时的最佳拟合” | 方程组超定（方程数多于未知量数）时，最小化残差平方和 $\lVert Ax - b \rVert^2$。 |
| 正规方程（Normal Equations） | “微积分捷径” | $A^T A x = A^T b$。令 $\lVert Ax - b \rVert^2$ 的梯度为零，这正是线性回归的闭式解。 |
| 伪逆（Pseudoinverse） | “非方阵的求逆” | 通过 SVD 得到 $A^+ = V \Sigma^+ U^T$。为任意矩阵提供最小范数的最小二乘解，无论方阵或矩形矩阵、奇异与否。 |
| 条件数（Condition Number） | “答案有多可信” | $\kappa = \sigma_{\max} / \sigma_{\min}$。衡量对输入扰动的敏感度，大约损失 $\log_{10}(\kappa)$ 位精度。 |
| 岭回归（Ridge Regression） | “正则化最小二乘” | 求解 $(X^T X + \lambda I) w = X^T y$。加上 $\lambda I$ 改善条件性并使权重向零收缩，防止过拟合。 |
| 共轭梯度法（Conjugate Gradient） | “大矩阵的迭代 Ax=b” | 对称正定方程组的迭代求解器，至多 $n$ 步收敛。适用于因式分解成本过高的大型稀疏方程组。 |
| 超定方程组（Overdetermined System） | “数据比参数多” | $m\text{-by-}n$ 方程组中 $m > n$，不存在精确解。最小二乘法寻找最佳近似，每个回归问题都是这种情况。 |
| 回代法（Back Substitution） | “从下往上求解” | 对上三角方程组，先求解最后一个方程，再向前代入。$O(n^2)$。 |
| 前代法（Forward Substitution） | “从上往下求解” | 对下三角方程组，先求解第一个方程，再向后代入。$O(n^2)$。用于 LU 求解的 L 步骤。 |

## 延伸阅读(Vì tiếp tục đọc)

- [MIT 18.06：线性代数（Linear Algebra）](https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/)(Gilbert Strang): bài học giải thích phương trình đường và phương trình phân tích quyền lực
- [数值线性代数（Numerical Linear Algebra）](https://people.maths.ox.ac.uk/trefethen/text.html)(Trefethen & Bau): hiểu giá trị số ổn định, điều kiện và nguyên nhân của thất bại của thuật toán
- [矩阵计算（Matrix Computations）](https://www.press.jhu.edu/books/title/10678/matrix-computations)(Golub & Van Loan): bao gồm các loại toán tử
- [3Blue1Brown：逆矩阵（Inverse Matrices）](https://www.3blue1brown.com/lessons/inverse-matrices): trực quan hiển thị $Ax = b$Ưu điểm của
