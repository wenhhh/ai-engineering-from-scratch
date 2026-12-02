# 奇异值分解(Singular Value Decomposition)

> Phân tích giá trị khác nhau là một thiết bị quân sự của các số tử tuyến tính. Mỗi mô hình có thể làm SVD, mỗi nhà khoa học dữ liệu cần phải nắm bắt nó.

**Type:** Build
**Languages:** Python, Julia
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉）、第 02 课（向量与矩阵运算）、第 03 课（矩阵变换）
**Time:** ~120 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 通过代(Power Iteration)实现奇异值分解(Singular Value Decomposition,SVD),解释 $U$$\Sigma$和 $V^T$                                                                                                                                                                                                                                                              
- 应用截断 SVD 图像压缩,并衡压缩比与重建差之间的关系
- 通过 SVD 计算 Moore-Penrose 伪逆(Pseudoinverse),求解超定最小二乘系统
- Để phân tích SVD với phân tích thành phần chính (PCA) 、推系统 (PP)  tiềm năng (POSSIBLE)  và xử lý ngôn ngữ tự nhiên (NLP) 

## 问题(Vấn đề)

Bạn có một 1000x2000 矩阵. Nó có thể là user电影评分,文档词项频率表, cũng có thể là giá trị của hình ảnh. Bạn cần phải nén, bỏ tiếng ồn, tìm ra cấu trúc ẩn, hoặc sử dụng nó để giải quyết hệ thống phân tích tối thiểu.

SVD  áp dụng cho các mô hình bất kỳ, hình dạng bất kỳ, không có điều kiện phụ. Nó sẽ phân chia mô hình thành ba yếu tố, tiết lộ mô hình hoạt động trên không gian như thế nào. Nó là phân giải phổ biến nhất trong số các số tính.

## 概念(The Concept)

### SVD 的几何作用(SVD làm gì về mặt hình học)

Bất kể hình dạng của nó là gì, mỗi矩阵 đều theo sau thực hiện ba hoạt động: xoay xoay, rút gọn, xoay.

```math
\underset{\substack{m \times n \\ \text{(any)}}}{A} = \underset{\substack{m \times m \\ \text{(rotate)}}}{U} \cdot \underset{\substack{m \times n \\ \text{(scale)}}}{\Sigma} \cdot \underset{\substack{n \times n \\ \text{(rotate)}}}{V^T}
```

给定任意矩阵 $A$,SVD sẽ phân chia nó thành:
- $V^T$Trong không gian nhập cảnh$n$维) chuyển động
- $\Sigma$沿各轴缩放 (拉伸或压缩)
- $U$Kết quả sẽ quay sang không gian xuất khẩu$m$维)

```mermaid
graph LR
    A["输入空间（n 维）\n数据点云\n（任意朝向）"] -->|"V^T\n（旋转）"| B["缩放后的空间\n对齐坐标轴\n再由 Sigma 缩放"]
    B -->|"U\n（旋转）"| C["输出空间（m 维）\n旋转至输出\n朝向"]
```

Như vậy bạn có thể hiểu: đưa một mô hình vào SVD, nó sẽ cho bạn biết:$V^T$Chuyển lại, sử dụng lại$\Sigma$拉伸成球, cuối cùng dùng $U$Chuyển bóng. Giá trị khác nhau là chiều dài của mỗi trục bóng.

### 完整分解(The complete decomposition)

Đối với hình dạng$m \times n$của矩阵 $A$- Có thể là:

```math
\begin{aligned}
& A = U \cdot \Sigma \cdot V^T \\[6pt]
& \text{where:} \\
& \quad U \text{ is } m \times m, \text{ orthogonal } (U^T U = I) \\
& \quad \Sigma \text{ is } m \times n, \text{ diagonal (singular values on the diagonal)} \\
& \quad V \text{ is } n \times n, \text{ orthogonal } (V^T V = I) \\[6pt]
& \text{The singular values } \sigma_1 \ge \sigma_2 \ge \cdots \ge \sigma_r > 0 \\
& \text{where } r = \mathop{\mathrm{rank}}(A)
\end{aligned}
```

$U$Các dòng được gọi là left strange向量 (Vêctơ đơn phương bên trái),$V$Các đường dẫn được gọi là Right Odd String Vektor$\Sigma$Các đối角元素 được gọi là giá trị kỳ lạ (Singular Value) ―― giá trị kỳ lạ luôn không负, thường按降序排列──

### 左奇异向量、奇异值与右奇异向量 ((Tên bên trái, giá trị đơn lẻ, giá trị đơn lẻ bên phải)

Mỗi thành phần của SVD có ý nghĩa cụ thể về mặt địa chất.

**右奇异向量（$V$ 的列）：**构成输入空间$\mathbb{R}^n$Các tiêu chuẩn chính xác của cơ sở. Những hướng nhập này được mô tả qua mô hình mô hình, có thể được xem như là các hướng nhập tự nhiên của một phạm vi định nghĩa.

**奇异值（$\Sigma$ 的对角线）：**Chúng là yếu tố thu nhỏ. Điều này cho thấy, các mô hình trên các mô hình bên phải sẽ có một chiều dài dài.

**左奇异向量（$U$ 的列）：**构成输出空间$\mathbb{R}^m$(v) tiêu chuẩn chính xác.

Sự liên hệ giữa chúng:

```
A * v_i = sigma_i * u_i

矩阵 A 将第 i 个右奇异向量 v_i
按 sigma_i 缩放，并映射到第 i 个左奇异向量 u_i 的方向。
```

Điều này cho phép bạn hiểu được tác động của bất kỳ mô hình nào.

### 外积形式(Phương thức sản phẩm bên ngoài)

SVD có thể được viết thành 秩为 1 的矩阵之和:

```
A = sigma_1 * u_1 * v_1^T + sigma_2 * u_2 * v_2^T + ... + sigma_r * u_r * v_r^T

每一项 sigma_i * u_i * v_i^T 都是秩为 1 的矩阵（外积）。
完整矩阵是 r 个这样的矩阵之和，其中 r 为秩。
```

Đây là hình thức cơ sở của Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương pháp Phương

```math
\begin{aligned}
\text{Rank-1 approx:} \quad & A_1 = \sigma_1 u_1 v_1^T \\
& \text{(captures the dominant pattern)} \\[6pt]
\text{Rank-2 approx:} \quad & A_2 = \sigma_1 u_1 v_1^T + \sigma_2 u_2 v_2^T \\
& \text{(captures the two most important patterns)} \\[6pt]
\text{Rank-}k\text{ approx:} \quad & A_k = \text{sum of top } k \text{ terms} \\
& \text{(optimal by the Eckart-Young theorem)}
\end{aligned}
```

### Với đặc điểm phân hủy của mối quan hệ (Relation to its owncomposition)

SVD có liên hệ sâu sắc với các đặc điểm phân hủy.$A$Đáng kỳ lạ và khác biệt, trực tiếp từ $A^T A$和 $A A^T$∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆

```
A^T A = V * Sigma^T * U^T * U * Sigma * V^T
      = V * Sigma^T * Sigma * V^T
      = V * D * V^T

其中 D = Sigma^T * Sigma 是对角矩阵，对角元素为 sigma_i^2。

因此：
- 右奇异向量（V）是 A^T A 的特征向量
- 奇异值的平方（sigma_i^2）是 A^T A 的特征值

类似地：
A A^T = U * Sigma * V^T * V * Sigma^T * U^T
      = U * Sigma * Sigma^T * U^T

因此：
- 左奇异向量（U）是 A A^T 的特征向量
- A A^T 的特征值也是 sigma_i^2
```

Đây là một thông báo liên lạc:
1. 奇异值始终为非负实数 (nói là rễ vuông của giá trị đặc điểm của một矩阵).
2. Có thể qua $A^T A$Các tính năng phân tích tính toán SVD, nhưng điều này sẽ làm cho điều kiện số hình vuông, mất giá trị số chính xác.
3. Khi đó$A$Đối với một số hình dạng định hình, SVD và phân tích đặc điểm là cùng một điều.

### 截断 SVD:低秩近似(Tranched SVD: cấp thấp gần gũi)

Eckart-Young-Mirsky  định lý chỉ giữ trước $k$个异值及应向量,即可得到 $A$$\text{rank-}k$gần giống như:

```math
\begin{aligned}
& A_k = U_k \cdot \Sigma_k \cdot V_k^T \\[6pt]
& \text{where:} \\
& \quad U_k \text{ is } m \times k \quad \text{(first } k \text{ columns of } U\text{)} \\
& \quad \Sigma_k \text{ is } k \times k \quad \text{(top-left } k \times k \text{ block of } \Sigma\text{)} \\
& \quad V_k \text{ is } n \times k \quad \text{(first } k \text{ columns of } V\text{)} \\[6pt]
& \text{Approximation error} = \sigma_{k+1} \quad \text{(in spectral norm)} \\
& \text{Approximation error} = \sqrt{\sigma_{k+1}^2 + \cdots + \sigma_r^2} \quad \text{(in Frobenius norm)}
\end{aligned}
```

Đây không chỉ là một sự gần gũi, mà là một sự cố tốt nhất.$k$gần như... không có gì khác.$\text{rank-}k$矩阵 gần hơn nó $A$

| 分量 | 相对大小 | 秩 3 近似中保留？ |
|-----------|-------------------|------------------------|
| $\sigma_1$ | 最大 | 是 |
| $\sigma_2$ | 大 | 是 |
| $\sigma_3$ | 中等偏大 | 是 |
| $\sigma_4$ | 中等 | 否（误差） |
| $\sigma_5$ | 中等偏小 | 否（误差） |
| $\sigma_6$ | 小 | 否（误差） |
| $\sigma_7$ | 很小 | 否（误差） |
| $\sigma_8$ | 极小 | 否（误差） |

Bảo trì trước 3 个:$A_3$捕捉三个最大的奇异值──误差 = 剩余值($\sigma_4$Đến$\sigma_8$(■)

Nếu giá trị bất thường giảm nhanh, thì nhỏ hơn.$k$Chúng ta có thể nắm bắt được phần lớn các mô hình. Nếu suy giảm, mô hình sẽ không có cấu trúc thấp.

### 使用 SVD 压缩图像(Tình ảnh nén với SVD)

灰度图像是像素强度矩阵──一张 800x600 图像包含480,000 数值──SVD 让你使用更少的数值接近它──

```
原始图像：800 x 600 = 480,000 个数值

秩为 k 的 SVD：
  U_k:      800 x k 个数值
  Sigma_k:  k 个数值
  V_k:      600 x k 个数值
  总计：    k * (800 + 600 + 1) = k * 1401 个数值

  k=10:   14,010 个数值（原始的 2.9%）
  k=50:   70,050 个数值（原始的 14.6%）
  k=100: 140,100 个数值（原始的 29.2%）

  k 越小，压缩效果越好，
  但视觉质量会下降。
```

关键 là: các hình ảnh tự nhiên có giá trị kỳ lạ thường suy giảm nhanh chóng. Các hình ảnh khác thường thường nhanh chóng suy giảm, nhưng ít sử dụng 85% không gian lưu trữ.

### SVD dùng dùng để推系统(SVD cho hệ thống khuyến nghị)

Giải thưởng Netflix 让这种方法广为人知──你有一个用户电影评分矩阵, phần lớn các条目缺失──

```
             电影1   电影2   电影3   电影4   电影5
  用户1      [  5      ?       3       ?       1  ]
  用户2      [  ?      4       ?       2       ?  ]
  用户3      [  3      ?       5       ?       ?  ]
  用户4      [  ?      ?       ?       4       3  ]

  ? = 未知评分
```

Lý do là: đánh giá mô hình có cấu trúc thấp. Chuyện của người dùng không hoàn toàn độc lập.

Đối với các mô hình đánh giá sau khi lấp đầy làm SVD, sẽ được phân chia thành:
- $U$: tiềm năng nhân tố không gian userimage
- $\Sigma$:: tầm quan trọng của các yếu tố tiềm ẩn
- $V^T$: tiềm năng因子空间中的电影画像

Người dùng cho phim, là người dùng ảnh và phim ảnh điểm tích n quyền tăng giá trị khác biệt.

Thực tế sẽ sử dụng tăng SVD của Simon Funk hoặc chuyển đổi cho các yếu tố tiềm ẩn.

### NLP 中的 SVD: tiềm năng语义分析(SVD trong NLP: Phân tích ngữ nghĩa tiềm ẩn)

潜在语义分析(Latent Semantic Analysis,LSA), còn gọi là tiềm ngữ义索引(Latent Semantic Indexing,LSI),将 SVD 应用于词项文档矩阵。

```
             文档1  文档2  文档3  文档4
  "cat"      [  3      0      1      0  ]
  "dog"      [  2      0      0      1  ]
  "fish"     [  0      4      1      0  ]
  "pet"      [  1      1      1      1  ]
  "ocean"    [  0      3      0      0  ]

进行秩 k=2 的 SVD 后：

  每篇文档成为二维“概念空间”中的一个点。
  每个词项成为同一二维空间中的一个点。
  主题相似的文档聚在一起。
  含义相似的词项聚在一起。

  "cat" 与 "dog" 最终相邻（陆生宠物）。
  "fish" 与 "ocean" 最终相邻（水相关概念）。
  文档1 和文档3 若主题相似，就会聚在一起。
```

LSA là một trong những phương pháp thành công nhất từ văn bản nguyên thủy để nắm bắt ngữ nghĩa tương tự. Nó có hiệu quả, vì từ ngữ gần thường xuất hiện trong các văn bản tương tự, vì vậy SVD sẽ đưa chúng vào cùng một chiều kích tiềm ẩn.

### SVD dùng để giảm tiếng ồn

含噪数据的信号集中在最大的几个异值中,噪音则分布在所有异值中.

**纯净信号的奇异值：**

| 分量 | 大小 | 类型 |
|-----------|-----------|------|
| $\sigma_1$ | 很大 | 信号 |
| $\sigma_2$ | 大 | 信号 |
| $\sigma_3$ | 中等 | 信号 |
| $\sigma_4$ | 接近零 | 可忽略 |
| $\sigma_5$ | 接近零 | 可忽略 |

**含噪信号的奇异值（噪声影响所有分量）：**

| 分量 | 大小 | 类型 |
|-----------|-----------|------|
| $\sigma_1$ | 很大 | 信号 |
| $\sigma_2$ | 大 | 信号 |
| $\sigma_3$ | 中等 | 信号 |
| $\sigma_4$ | 小 | 噪声 |
| $\sigma_5$ | 小 | 噪声 |
| $\sigma_6$ | 小 | 噪声 |
| $\sigma_7$ | 小 | 噪声 |

```mermaid
graph TD
    A["所有奇异值"] --> B{"是否存在明显间隙？"}
    B -->|"间隙上方"| C["信号：保留这些（前 k 个）"]
    B -->|"间隙下方"| D["噪声：丢弃这些"]
    C --> E["用 A_k 重建，得到去噪版本"]
```

Phương pháp này được sử dụng để xử lý tín hiệu, đo lường khoa học và làm sạch dữ liệu.

### 通过 SVD 计算伪逆(Pseudoinverse thông qua SVD)

Moore-Penrose 伪逆 $A^+$将矩阵求逆推广到非方阵和奇异矩阵――SVD 让计算变得简单――

```
如果 A = U * Sigma * V^T，则：

A+ = V * Sigma+ * U^T

其中 Sigma+ 通过以下步骤构造：
  1. 转置 Sigma（交换行列）
  2. 将每个非零对角元素 sigma_i 替换为 1/sigma_i
  3. 零保持为零

对于 A (m x n)：     A+ 为 (n x m)
对于 Sigma (m x n)： Sigma+ 为 (n x m)
```

伪逆可求解最小二乘 (Minimum Squares) 问题──如果$Ax = b$Không có sự xác định rõ ràng, vậy thì$x = A^+ b$Đó là tối thiểu thứ hai$\lVert Ax - b \rVert$(■)

```
超定系统（方程数多于未知数）：

  [1  1]         [3]
  [2  1] x   =   [5]       不存在精确解。
  [3  1]         [6]

  x_ls = A+ b = V * Sigma+ * U^T * b

  得到使残差平方和最小的 x。
  结果与正规方程 (A^T A)^(-1) A^T b 相同，
  但数值上更稳定。
```

### Số giá trị ổn định ưu thế (Nombre of stability advantages)

计算 $A^T A$Các đặc điểm phân tích sẽ tạo ra một giá trị khác nhau trên khối lượng vuông$A^T A$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\sigma_i^2$()  This will make conditions number ()  Condition Number () ,                                                                                                                                                                                                                                                   

```
示例：
  A 的奇异值为 [1000, 1, 0.001]
  A 的条件数：1000 / 0.001 = 10^6

  A^T A 的特征值为 [10^6, 1, 10^{-6}]
  A^T A 的条件数：10^6 / 10^{-6} = 10^{12}

  直接计算 SVD：面对的条件数为 10^6
  通过 A^T A 计算：面对的条件数为 10^{12}
                    （额外损失 6 位精度）
```

现代 SVD 算法(Golub-Kahan 双对角化) trực tiếp xử lý $A$, từ không xây dựng$A^T A$ Vì vậy nên luôn luôn chọn ưu tiên `np.linalg.svd(A)`, thay vì `np.linalg.eig(A.T @ A)`

### Liên hệ với PCA (Connection to PCA)

PCA là đối với dữ liệu tập trung làm SVD. Đây không phải là một loại, mà là hoàn toàn giống nhau tính toán.

```
给定已中心化（减去均值）的数据矩阵 X (n_samples x n_features)：

协方差矩阵：C = (1/(n-1)) * X^T X

PCA 寻找 C 的特征向量。但：

  X = U * Sigma * V^T    （X 的 SVD）

  X^T X = V * Sigma^2 * V^T

  C = (1/(n-1)) * V * Sigma^2 * V^T

因此主成分恰好就是右奇异向量 V。
每个主成分的解释方差为 sigma_i^2 / (n-1)。

sklearn 使用 SVD 实现 PCA，而不是特征分解。
这样更快，数值上也更稳定。
```

Điều này có nghĩa là thứ 10 课学到的降维知识, tầng dưới là SVD──PCA là ứng dụng phổ biến nhất của SVD trong học máy──

```figure
svd-rank-reconstruction
```

## 动手实现(Construit It)

### 第 1 步:用代从零实现 SVD(Bước 1: SVD từ đầu bằng cách sử dụng lặp lại năng lượng)

- Tôi nghĩ là...$A^T A$(hoặc $A A^T$(với 代求最大奇异值及其向量.

```python
import numpy as np

def power_iteration(M, num_iters=100):
    n = M.shape[1]
    v = np.random.randn(n)
    v = v / np.linalg.norm(v)

    for _ in range(num_iters):
        Mv = M @ v
        v = Mv / np.linalg.norm(Mv)

    eigenvalue = v @ M @ v
    return eigenvalue, v

def svd_from_scratch(A, k=None):
    m, n = A.shape
    if k is None:
        k = min(m, n)

    sigmas = []
    us = []
    vs = []

    A_residual = A.copy().astype(float)

    for _ in range(k):
        AtA = A_residual.T @ A_residual
        eigenvalue, v = power_iteration(AtA, num_iters=200)

        if eigenvalue < 1e-10:
            break

        sigma = np.sqrt(eigenvalue)
        u = A_residual @ v / sigma

        sigmas.append(sigma)
        us.append(u)
        vs.append(v)

        A_residual = A_residual - sigma * np.outer(u, v)

    U = np.column_stack(us) if us else np.empty((m, 0))
    S = np.array(sigmas)
    V = np.column_stack(vs) if vs else np.empty((n, 0))

    return U, S, V
```

### 第 2 步:测试并与 NumPy 比较(Step 2: kiểm tra và so sánh với NumPy)

```python
np.random.seed(42)
A = np.random.randn(5, 4)

U_ours, S_ours, V_ours = svd_from_scratch(A)
U_np, S_np, Vt_np = np.linalg.svd(A, full_matrices=False)

print("Our singular values:", np.round(S_ours, 4))
print("NumPy singular values:", np.round(S_np, 4))

A_reconstructed = U_ours @ np.diag(S_ours) @ V_ours.T
print(f"Reconstruction error: {np.linalg.norm(A - A_reconstructed):.8f}")
```

### 第 3 步:图像压缩演示(Step 3: Demo nén ảnh)

```python
def compress_image_svd(image_matrix, k):
    U, S, Vt = np.linalg.svd(image_matrix, full_matrices=False)
    compressed = U[:, :k] @ np.diag(S[:k]) @ Vt[:k, :]
    return compressed

image = np.random.seed(42)
rows, cols = 200, 300
image = np.random.randn(rows, cols)

for k in [1, 5, 10, 20, 50]:
    compressed = compress_image_svd(image, k)
    error = np.linalg.norm(image - compressed) / np.linalg.norm(image)
    original_size = rows * cols
    compressed_size = k * (rows + cols + 1)
    ratio = compressed_size / original_size
    print(f"k={k:>3d}  error={error:.4f}  storage={ratio:.1%}")
```

### 第 4 步:去噪音(Bước 4: Giảm tiếng ồn)

```python
np.random.seed(42)
clean = np.outer(np.sin(np.linspace(0, 4*np.pi, 100)),
                 np.cos(np.linspace(0, 2*np.pi, 80)))
noise = 0.3 * np.random.randn(100, 80)
noisy = clean + noise

U, S, Vt = np.linalg.svd(noisy, full_matrices=False)
denoised = U[:, :5] @ np.diag(S[:5]) @ Vt[:5, :]

print(f"Noisy error:    {np.linalg.norm(noisy - clean):.4f}")
print(f"Denoised error: {np.linalg.norm(denoised - clean):.4f}")
print(f"Improvement:    {(1 - np.linalg.norm(denoised - clean) / np.linalg.norm(noisy - clean)):.1%}")
```

### 第 5 步:伪逆(Bước 5: Phép đảo ngược)

```python
A = np.array([[1, 1], [2, 1], [3, 1]], dtype=float)
b = np.array([3, 5, 6], dtype=float)

U, S, Vt = np.linalg.svd(A, full_matrices=False)
S_inv = np.diag(1.0 / S)
A_pinv = Vt.T @ S_inv @ U.T

x_svd = A_pinv @ b
x_lstsq = np.linalg.lstsq(A, b, rcond=None)[0]
x_pinv = np.linalg.pinv(A) @ b

print(f"SVD pseudoinverse solution:  {x_svd}")
print(f"np.linalg.lstsq solution:   {x_lstsq}")
print(f"np.linalg.pinv solution:    {x_pinv}")
```

## 实际应用( Sử dụng nó)

完整可运行演示 nằm ở `code/svd.py`◊运行它, xem SVD 如何应用于图像压缩、推系统、潜在语义分析和去噪──

```bash
python svd.py
```

`code/svd.jl`中的 Julia 版本使用 Julia 原生 `svd()`函数和 `LinearAlgebra`包演示相同概念──

```bash
julia svd.jl
```

## 交付成果(Ship It)

本课交付:
- `outputs/skill-svd.md`- giúp đánh giá kỹ năng thực tế trong dự án và cách áp dụng SVD

## 练习(Các bài tập)

1. Không sử dụng 代, từ零实现完整SVD──改为对 $A^T A$Làm đặc điểm phân hủy, nhận được $V$Với giá trị khác nhau, tính lại$U = A V \Sigma^{-1}$△与代版本及 NumPy 比较数值精度──

2. Lên tải hình ảnh độ sẫm thực tế (hoặc sẽ chuyển một bức tranh thành độ sẫm) ⋅ phân biệt được xếp hạng 1、5、10、25、50、100 ⋅ sẫm ⋅ đối với mỗi bảng tính so sánh so với sai lầm tương đối, tìm ra hình ảnh trên hình ảnh đạt được chất lượng chấp nhận được khi xếp hạng ⋅

3. 构建一个微型推系统――创建一个部分条目已知10x8用户电影评分矩阵,使用行平均值填补缺失条目――计算 SVD,重建排 3 近似――使用重建矩阵预测缺失评分,并验证预测是否合理――

4. Tạo ra một bộ sưu tập 100x50 của 3 chủ đề tổng hợp, mỗi chủ đề có 5 từ liên quan.

5. 生成一个纯净低排矩阵(排 3,大小 50x40),加入不同强度的高斯噪音($\sigma$= 0,1, 0,5, 1,0, 2,0) ⋅ đối với mỗi lớp tiếng ồn, sẽ$k$Từ 1 quét đến 40, đo lường sự sai lầm xây dựng lại so với khối lượng tinh khiết, tìm ra các phân đoạn tốt nhất.$k$随噪音级变曲线.

### 提示(Công cớ)

**练习 1。**计算 $A^T A$, sử dụng `np.linalg.eigh`Tìm giá trị đặc điểm và giá trị đặc điểm,并按降序排序──奇异值就是特征值的平方根;检查 $U \Sigma V^T$否能重建 $A$,并与 `svd_from_scratch`和 `np.linalg.svd`So với sự khác biệt.

**练习 2。**为每位调用 `truncated_svd`, sử dụng `reconstruct`重建图像,并用 `compression_ratio(m, n, k)`计算储存大小──随着排序增长, so sánh sai lầm phải giảm, thứ nhất không còn có rõ ràng khối hình dạng mất thực sự排序即为答案──

**练习 3。**标记缺失单元格, sử dụng 填行平均值, sau đó sử dụng `truncated_svd`和 `reconstruct`重建秩 3 近似── tiếp theo kết quả đánh giá: thống kê vượt ra phạm vi đánh giá số lượng dự đoán,并 in số lượng thay đổi lớn nhất trong đơn vị được biết đến.

**练习 4。**Để mỗi chủ đề phân bổ một nhóm 5 từ, và trao một số lượng cao trong tài liệu thuộc về chủ đề đó, sau đó gia nhập tiếng ồn nhỏ.

**练习 5。**Xây dựng một mô hình khối lượng nguyên chất trong 50x3 mô hình khối lượng và 3x40 mô hình khối lượng, và hướng tới mỗi mô hình.$\sigma$加入噪声──对每个人$k$, sẽ ra $k$Kết quả xây dựng nặng so với mô hình thuần khiết; âm thanh thấp tốt nhất$k$应接近 3, 高噪时则应更小──

## 关键术语(Key Terms)

| 术语 | 通俗说法 | 实际含义 |
|------|----------------|----------------------|
| 奇异值分解（SVD） | “分解任意矩阵” | 将 $A$ 分解为 $U \Sigma V^T$，其中 $U$、$V$ 正交，$\Sigma$ 为非负对角矩阵。适用于任意形状的矩阵。 |
| 奇异值（Singular Value） | “这个分量有多重要” | $\Sigma$ 的第 $i$ 个对角元素，衡量矩阵沿第 i 个主方向拉伸多少。始终非负，按降序排列。 |
| 左奇异向量（Left Singular Vector） | “输出方向” | $U$ 的一列，即第 $i$ 个右奇异向量按 $\sigma_i$ 缩放后映射到的输出方向。 |
| 右奇异向量（Right Singular Vector） | “输入方向” | $V$ 的一列，即矩阵按 $\sigma_i$ 缩放后映射到第 $i$ 个左奇异向量的输入方向。 |
| 截断 SVD（Truncated SVD） | “低秩近似” | 只保留前 $k$ 个奇异值及向量，产生可以证明的原矩阵最佳 $\text{rank-}k$ 近似（Eckart-Young 定理）。 |
| 秩（Rank） | “真实维度” | 非零奇异值的数量，表示矩阵实际使用多少个独立方向。 |
| 伪逆（Pseudoinverse） | “广义逆” | $V \Sigma^+ U^T$。将非零奇异值取倒数，零保持不变。求解非方阵或奇异矩阵的最小二乘问题。 |
| 条件数（Condition Number） | “对误差有多敏感” | $\sigma_{\max} / \sigma_{\min}$。条件数大意味着微小输入变化会导致大幅输出变化，SVD 直接揭示这一点。 |
| 潜在因子（Latent Factor） | “隐藏变量” | SVD 发现的低秩空间中的一个维度。在推荐中可能对应类型偏好，在 NLP 中可能对应主题。 |
| 弗罗贝尼乌斯范数（Frobenius Norm） | “矩阵整体大小” | 所有元素平方和的平方根，也等于奇异值平方和的平方根，用于衡量近似误差。 |
| Eckart-Young 定理（Eckart-Young Theorem） | “SVD 给出最佳压缩” | 对任意目标秩 $k$，截断 SVD 在所有可能的 $\text{rank-}k$ 矩阵中使近似误差最小。 |
| 幂迭代（Power Iteration） | “寻找最大特征向量” | 反复将随机向量乘以矩阵并归一化，收敛到最大特征值对应的特征向量，是许多 SVD 算法的基础。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Gilbert Strang：《线性代数及其应用》第 7 章](https://math.mit.edu/~gs/linearalgebra/)- 系统讲解 SVD  và ứng dụng
- [3Blue1Brown：SVD 究竟是什么？](https://www.youtube.com/watch?v=vSczTbgc8Rc)- SVD của hình thức trực tiếp
- [我们推荐奇异值分解](https://www.ams.org/publicoutreach/feature-column/fcarc-svd)- 美国数学学会提供的易懂概述
- [Netflix Prize 与矩阵分解](https://sifter.org/~simon/journal/20061211.html)- Simon Funk  về SVD  đề xuất thuật toán
- [潜在语义分析](https://en.wikipedia.org/wiki/Latent_semantic_analysis)- SVD đầu tiên được áp dụng trong NLP
- [Trefethen 与 Bau 的《数值线性代数》](https://people.maths.ox.ac.uk/trefethen/text.html)- hiểu được thuật toán SVD và tính chất số lượng của nó
