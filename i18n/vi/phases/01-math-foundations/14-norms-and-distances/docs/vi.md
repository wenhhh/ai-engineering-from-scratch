# 范数与距离 (Thông thức và khoảng cách)

> 距离函数 định nghĩa 相似的含义──选错它,下游一切都会出问题──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 01 课（线性代数直觉，Linear Algebra Intuition）、第 02 课（向量、矩阵与运算，Vectors, Matrices & Operations）
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Từ zero thực hiện L1、L2、余弦、马氏、杰卡德和编辑距离函数
- Để cho định vị máy học (Machine Learning, ML) nhiệm vụ chọn phù hợp với độ từ xa,并 giải thích lý do tại sao các phương pháp khác không phù hợp
- Liên kết L1、L2 范数 với LASSO、正规 hóa và khu vực quan hệ
- 演示 làm thế nào để tạo ra các đối tác gần nhau khác nhau trong cùng một tập dữ liệu ở các quy mô khác nhau

## 问题(Vấn đề)

Bạn có hai khối lượng, có thể là từ nhúng (Word Embedding) ∞, cũng có thể là số lượng hình ảnh. Bạn cần biết: chúng gần nhau như thế nào?

答案完全取决于您选择的距离函数. Hai điểm dữ liệu ở một thước đo có thể đối diện với nhau gần nhau, ở một thước đo khác có thể đối diện với nhau rất xa.

không có khoảng cách tối ưu phổ biến. L2  áp dụng cho dữ liệu không gian; 余弦相似度 (tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự)  (Tương tự) (Tương tự) (Tương tự) (Tương tự) (Tương tự) (Tương tự) (Tương tự) (Tương tự) (Tương tự) (Tương tự) (Tương tự) (Tương tự) (Tương tự) (Tương tự) (Tương tự) (Tương tự) (Tương tự) (Tương tự) (Tương tự) (Tương tự) (Tương tự) (Tương tự) (Tương tự) (Tương tự) (Tương tự) (Tương tự) (Tương tự) (Tương tự) (Tương tự) (Tương tự) (Tương tự) (Tương tự) (Tương tự) (Tương tự

Bài học này xây dựng các chức năng khoảng cách chính khác nhau từ không, trình bày các trường hợp ứng dụng của chúng, và trình bày cách cùng dữ liệu tạo ra các hệ lân cận hoàn toàn khác nhau do quy mô khác nhau.

## 核心概念 (Phái niệm)

### 范数:衡量向量大小(Thông thức: đo lường quy mô đường nạc)

范数(Tình thường) đo lường các mô hình 大小── mỗi hàm khoảng cách giữa hai mô hình có thể được viết thành các mô hình khác nhau của nó:$d(a, b) = \lVert a - b \rVert$Vì vậy, hiểu范数 là hiểu khoảng cách.

### L1 范数与曼哈顿距离(L1 Norm (Manhattan distance))

L1 范数 sẽ là một phần tuyệt đối của tất cả các phân số.

```math
\lVert x \rVert_1 = |x_1| + |x_2| + \cdots + |x_n|
```

Nó được gọi là khoảng cách Manhattan), vì nó được đo lường trên mạng lưới thành phố chỉ có thể đi dọc theo đường đi của các đường đi, không thể đi dọc theo đường.

```text
点 A = (1, 1)
点 B = (4, 5)

L1 距离 = |4-1| + |5-1| = 3 + 4 = 7

在网格上，你向东走 3 个街区，再向北走 4 个街区。
```

何時使用 L1:
- 高维稀疏数据(文本特征、独热编码,One-Hot Encoding)
- 需要对异常值具有鲁棒性时 (单个巨大的差异不会主导结果)
- Đặc điểm chọn vấn đề (L1 正则化促进稀疏性)

Liên hệ với L1 正则化(Lasso)$\lVert w \rVert_1$, trừng phạt trọng lực đối với giá trị tuyệt đối của và. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .

Liên hệ với hàm mất mát: trung bình tuyệt đối sai lầm (MAE) là giá trị trung bình của khoảng cách giữa giá trị dự đoán và giá trị mục tiêu L1 . Nó đối với tất cả sai lầm, do đó so sánh với tỷ lệ sai lầm trung bình .

### L2 范数与欧氏距离(L2 Norm (trường dài Euclidean))

L2 范数 đối với 应直线距离, tức là分量平方和的平方根.

```math
\lVert x \rVert_2 = \sqrt{x_1^2 + x_2^2 + \cdots + x_n^2}
```

Đó là khoảng cách học tập về địa chất, đó là sự cố định.$n$维空间中的推广──

```text
点 A = (1, 1)
点 B = (4, 5)

L2 距离 = sqrt((4-1)^2 + (5-1)^2) = sqrt(9 + 16) = sqrt(25) = 5.0

沿直线斜穿网格。
```

何時使用 L2:
- 低维到中维的连续数据
- Chất lượng có thể so sánh
- 物理距离(空间数据、传感器读数)
- 像素级图像相似性

Liên hệ với L2 正则化(正则化,Ridge)$\lVert w \rVert_2^2$, sẽ trừng phạt trọng lực lớn. Không giống như L1, nó sẽ không đẩy trọng lực xuống 0, nhưng theo tỷ lệ sẽ giảm quyền sở hữu xuống 0, L2  trừng phạt hình thành vùng ô hình, không có đỉnh điểm trên trục trục.

Liên hệ với hàm mất mát: trung bình sai lầm (MSE) là L2  khoảng cách của phương diện trung bình.

```math
\begin{aligned}
\text{MAE (L1 loss):} \quad & |y - \hat{y}| && \text{Linear penalty. Robust to outliers.} \\
\text{MSE (L2 loss):} \quad & (y - \hat{y})^2 && \text{Quadratic penalty. Sensitive to outliers.}
\end{aligned}
```

### Lp 范数:通用范数族(Lp Norm: gia đình chung)

L1 và L2 là các đặc điểm của Lp 范数:

```math
\lVert x \rVert_p = (|x_1|^p + |x_2|^p + \cdots + |x_n|^p)^{1/p}
```

Không giống nhau$p$值产生不同形状的单位球 (Ballon) ((与原点距离不超过1的所有点构成的集合; 下方图形为其边界):

```text
p=1:    菱形              （顶点位于坐标轴上）
p=2:    圆/球             （通常的圆球）
p=3:    超椭圆            （圆角正方形）
p=inf:  正方形/超立方体   （平直边沿着坐标轴）
```

### L 无穷范数与切比雪夫距离(L-Infinity Norm (Chebyshev khoảng cách))

Khi đó$p$趋向无限时,Lp 范数收到最大分量绝对值──

```math
\lVert x \rVert_\infty = \max(|x_1|, |x_2|, \ldots, |x_n|)
```

Khoảng cách giữa hai điểm được quyết định bởi một chiều kích lớn nhất, các chiều kích còn lại bị bỏ qua.

```math
\begin{aligned}
\text{Point } A &= (1, 1) \\
\text{Point } B &= (4, 5) \\[6pt]
L_\infty \text{ distance} &= \max(|4-1|, |5-1|) = \max(3, 4) = 4
\end{aligned}
```

何時使用 L 无穷范数:
- Quan tâm khi có sự khác biệt tồi tệ nhất trên bất kỳ chiều kích đơn lẻ nào
- 棋盘游戏(国际象棋的王按 L 无限距离移动:任意方向走一步的价格都是1)
- 制造公差 ((每个维度都必须符合规格)

### 余弦相似度与余弦距离 (tương tự và khoảng cách của cosine)

余弦相似度 đo lường các góc giữa hai khối, bỏ qua kích thước của chúng.

```math
\text{cos\_sim}(a, b) = \frac{a \cdot b}{\lVert a \rVert_2 \, \lVert b \rVert_2}
```

Kích thước của nó từ -1 (( hướng相反) đến +1 (( hướng tương tự) ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ 

余弦距离(Cosine Distance) sẽ được chuyển đổi thành khoảng cách:cosine_distance = 1 - cosine_similarity。 phạm vi từ 0(方向相同) đến 2(方向相反)。

```math
\begin{aligned}
& a = (1, 0) \qquad b = (1, 1) \\[6pt]
& \text{cos\_sim} = \frac{1 \cdot 1 + 0 \cdot 1}{1 \cdot \sqrt{2}} = \frac{1}{\sqrt{2}} = 0.707 \\
& \text{cos\_dist} = 1 - 0.707 = 0.293
\end{aligned}
```

Tại sao sự tương đồng của các dây còn lại chiếm ưu thế trong xử lý và nhúng ngôn ngữ tự nhiên: đối với văn bản, độ dài tài liệu không nên ảnh hưởng đến sự tương đồng. Một bài viết về tài liệu của mèo thậm chí cả một bài khác cũng nên vẫn có độ dài gấp đôi của tài liệu có chủ đề.

何時使用余弦相似度:
- 文本相似性(词频-逆文档频率(Term FrequencyInverse Document Frequency,TF-IDF)向量、词嵌入、句子嵌入)
- Bất kỳ kích thước nào là tiếng ồn, hướng là lĩnh vực của tín hiệu
- 推系统( người dùng偏好向量)
- 嵌入搜索(向量数据库 hầu như luôn sử dụng余弦或点积)

### 点积相似度与余弦相似度对比 (Dot Product Similarity vs Cosine Similarity)

两个向量的点积 (Dot Product)为:

```math
\begin{aligned}
a \cdot b &= a_1 b_1 + a_2 b_2 + \cdots + a_n b_n \\
&= \lVert a \rVert \, \lVert b \rVert \cos(\text{angle})
\end{aligned}
```

余弦相似度 là việc phân tích với hai khối lượng lớn đối với điểm积 được thực hiện.

```math
\text{If } \lVert a \rVert = 1 \text{ and } \lVert b \rVert = 1: \quad a \cdot b = \cos(\text{angle between } a \text{ and } b)
```

两者何时不同:点积包含大小信息──向量越大,点积分数越高── điều này rất quan trọng trong hệ thống kiểm tra cao hơn trong dự án 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热门 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 热 

```text
a = (3, 0)    b = (1, 0)    c = (0, 1)

dot(a, b) = 3     dot(a, c) = 0
cos(a, b) = 1.0   cos(a, c) = 0.0

两者对方向的判断一致，但点积还反映大小。
```

实践中:
- Chỉ cần hướng tương tự khi sử dụng sự tương tự của các dây
- Big小携带有意义的信息时使用点积
- 许多向量数据库 ((Pinecone、Weaviate、Qdrant) cho phép bạn chọn giữa hai thứ
- Nếu nhúng đã được thực hiện L2 归一化, chọn bất kỳ loại nào như vậy

### 马氏距离 ((Mahalanobis Distance)

欧氏距离 (Euclidean Distance) tương đương đối với tất cả các kích thước. Nhưng nếu các đặc điểm có liên quan hoặc kích thước khác nhau, L2 sẽ có kết quả sai lầm.

马氏距离考虑数据的协方差 (covariance) cấu trúc

```math
d_M(x, y) = \sqrt{(x - y)^T S^{-1} (x - y)}
```

Trong số đó $S$Đối với dữ liệu của sự hợp tác.

Theo quan điểm trực tiếp, khoảng cách của Ma C trước khi liên quan đến dữ liệu và kết hợp, tức là làm trắng, lại tính L2 khoảng cách trong không gian sau khi thay đổi. Nếu$S$Yên đơn vị矩阵 (trang không liên quan và so với nhau), khoảng cách từ 0 đến 0

```text
例如：身高与体重相关。
身高 6'2"、体重 180 磅的人并不异常。
身高 5'0"、体重 180 磅的人则异常。

欧氏距离可能认为两者离均值一样远。
马氏距离会正确地将第二个人识别为异常值，
因为它考虑了身高与体重的相关性。
```

何時使用马氏距离:
- 异常值检测(与平均值的马氏距离很大点就是异常值)
- Các loại hình có liên quan đến các đặc điểm khác nhau
- Có đủ dữ liệu ước tính đáng tin cậy khi hợp tác với nhau
- 制造业质量控制 (nước: 制造业质量控制)

### 杰卡德相似度:用于集合(Jaccard Sự tương tự (cho các tập hợp))

杰卡德相似度 (Jaccard Similarity) đo lường mức độ chồng chéo của hai tập hợp.

```math
J(A, B) = \frac{|A \cap B|}{|A \cup B|}
```

Kích thước của nó từ 0( không chồng lên) đến 1( tập hợp giống nhau)。 Jekađđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđđ

```text
A = {cat, dog, fish}
B = {cat, bird, fish, snake}

交集 = {cat, fish}         大小 = 2
并集 = {cat, dog, fish, bird, snake}  大小 = 5

杰卡德相似度 = 2/5 = 0.4
杰卡德距离 = 0.6
```

何時使用杰卡德相似度:
- So sánh nhãn, loại hoặc tập hợp đặc điểm
- 基于词是否出现而非频率衡文档相似性
- 近重复检测(用最小哈希(MinHash) gần似杰卡德相似度)
- Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 2: Bước 3: Bước 3: Bước 3: Bước 3: Bước 3: Bước 3: Bước 3: Bước 3: Bước 3: Bước 3: Bước 3: Bước 3: Bước 3: Bước 3: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước: Bước:
- 评估分割模型 (交并比)

### 编辑距离与莱文斯坦距离(Thay đổi:

编辑距离统计将一个字符串变成另一个字符串所需的最小单字符操作次数――操作包括插入,删除或替换――

```text
"kitten" -> "sitting"

kitten -> sitten  （替换 k -> s）
sitten -> sittin  （替换 e -> i）
sittin -> sitting （插入 g）

编辑距离 = 3
```

使用动态规划(Dynamic Programming)计算──填充一个矩阵,其中元素 $(i, j)$是字符串 A 的前 $i$个字符与字符串 B 的前 $j$个字符之间的编辑距离──

```text
        ""  s  i  t  t  i  n  g
    ""   0  1  2  3  4  5  6  7
    k    1  1  2  3  4  5  6  7
    i    2  2  1  2  3  4  5  6
    t    3  3  2  1  2  3  4  5
    t    4  4  3  2  1  2  3  4
    e    5  5  4  3  2  2  3  4
    n    6  6  5  4  3  3  2  3
```

何時使用 编辑距离:
- 拼写 kiểm tra và sửa chữa
- 脱氧核糖核酸 (DNA) (序列比对)
- 字符串模糊匹配
- 杂乱文本数据去重

### KL 散度: không phải khoảng cách, nhưng thường được coi là khoảng cách

KL 散度(Kullback-Leibler Divergence,KL) đo một sự phân bố xác suất với sự khác biệt phân bố khác.

```math
D_{KL}(P \,\|\, Q) = \sum_x p(x) \log\frac{p(x)}{q(x)}
```

关键性质:KL 散度**不对称**

```math
D_{KL}(P \,\|\, Q) \ne D_{KL}(Q \,\|\, P)
```

Điều này có nghĩa là nó không đáp ứng yêu cầu cơ bản về độ khoảng cách, cũng không đáp ứng được độ không bình đẳng (Triangle Inequality).

正向 KL $(D_{KL}(P \Vert Q))$是平均值寻求(Mean-Seeking)  的:$Q$尝试覆盖 $P$Tất cả các mô hình.
KT$(D_{KL}(Q \Vert P))$是模态寻求(Mode-Seeking)  的:$Q$ tập trung vào $P$Một mô hình đơn giản.

Hỗng gặp KL 散度:
- 变分自编码器(Variational Autoencoder,VAE):证据下界(Evidence Lower Bound,ELBO) trong KL 项 sẽ được phân phối tiềm năng
- 知识蒸(Knowledge Distillation): Học sinh cố gắng phù hợp với phân bố của giáo viên
- 基于人类反的强化学习(Reinforcement Learning from Human Feedback,RLHF):KL 惩罚使微调模型保持接近基础模型
- 策略梯度方法(Cách chính sách Các phương pháp cấp bậc):约束策略更新

### 瓦瑟斯坦距离与推土机距离 ((Wasserstein Distance (Tạm dịch: Khoảng cách của người di chuyển Trái đất))

瓦瑟斯坦 đo khoảng cách để chuyển một phân bố xác suất thành một phân bố khác.

```math
W(P, Q) = \inf_{\gamma} \mathbb{E}[d(x, y)] \quad \text{(over all transport plans } \gamma\text{)}
```

Đối với một phân bố, nó đơn giản hóa thành hàm phân bố tích lũy (CCF)

```math
W_1(P, Q) = \int |\text{CDF}_P(x) - \text{CDF}_Q(x)| \, dx
```

瓦瑟斯坦 khoảng cách vì sao quan trọng:
- Nó là một thước đo thực sự (được nói là:
- Ngay cả việc phân bố không chồng lên cũng có thể cung cấp độ độ (trong thời gian này KL 散度趋向无穷)
- Bản chất này làm cho nó trở thành cốt lõi của Waserstein tạo chống mạng lưới, giải quyết các vấn đề không ổn định của đào tạo đầu tiên tạo chống mạng lưới

```text
不重叠的分布：

P: [1, 0, 0, 0, 0]    Q: [0, 0, 0, 0, 1]

KL 散度：无穷大（零的对数）
瓦瑟斯坦距离：4（将所有质量移动 4 个箱位）

瓦瑟斯坦距离提供有意义的梯度，KL 则不能。
```

何時使用瓦瑟斯坦 khoảng cách:
- GAN 训练(WGAN、WGAN-GP)
- So sánh phân bố không chồng lên
- 最优传输(Tác phẩm vận chuyển tối ưu) vấn đề
- 图像检索(比较颜色直方图)

### Tại sao các nhiệm vụ khác nhau cần khoảng cách khác nhau (Why Different Tasks Need Different Distances)

| 任务 | 最佳距离 | 原因 |
|------|--------------|-----|
| 文本相似性 | 余弦 | 大小是噪声，方向是含义 |
| 图像像素比较 | L2 | 空间关系重要，特征尺度可比 |
| 稀疏高维特征 | L1 | 鲁棒，不会放大少见的大差异 |
| 集合重叠（标签、类别） | 杰卡德 | 数据天然是集合，而不是向量 |
| 字符串匹配 | 编辑距离 | 操作符合人的编辑直觉 |
| 异常值检测 | 马氏距离 | 考虑特征相关性和尺度 |
| 比较分布 | KL 散度 | 衡量以 $Q$ 代替 $P$ 造成的信息损失 |
| GAN 训练 | 瓦瑟斯坦距离 | 即使分布不重叠也能提供梯度 |
| 嵌入（向量数据库） | 余弦或点积 | 嵌入经训练后用方向编码含义 |
| 推荐 | 点积 | 大小可以编码热度或置信度 |
| DNA 序列 | 加权编辑距离 | 替换代价随核苷酸对而变化 |
| 制造业质量控制（Quality Control，QC） | L 无穷距离 | 关心任意维度上的最坏偏差 |

### Liên hệ với hàm mất (Loss)

Hàm mất là hàm khoảng cách giữa giá trị dự đoán và giá trị mục tiêu được sử dụng.

```text
损失函数             使用的距离             行为
MSE                  L2 的平方              重罚大误差
MAE                  L1                     平等惩罚所有误差
Huber 损失           大误差用 L1，           兼具两者优点：对异常值鲁棒，
                     小误差用 L2            零附近梯度平滑
交叉熵               KL 散度                衡量分布不匹配
合页损失             max(0, margin - d)     只惩罚低于间隔的情况
三元组损失           L2（通常）              拉近正样本，
                                            推远负样本
对比损失             L2                     拉近相似对，将不相似对
                                            推到间隔之外
```

### Liên hệ với chính thức hóa (Connection to Regularization)

正则化 (正则化) trong hàm mất tích gia nhập vào các hình thức trừng phạt của trọng lượng.

```text
L1 正则化（Lasso）:   loss + lambda * ||w||_1
  -> 稀疏权重。某些权重变为恰好零。
  -> 自动特征选择。
  -> 解有尖角（零处不可微）。

L2 正则化（Ridge）:   loss + lambda * ||w||_2^2
  -> 小权重。所有权重向零收缩。
  -> 不进行特征选择（没有权重变为恰好零）。
  -> 解处处平滑。

弹性网络（Elastic Net）: loss + lambda_1 * ||w||_1 + lambda_2 * ||w||_2^2
  -> 结合 L1 的稀疏性与 L2 的稳定性。
  -> 相关特征组一起保留或丢弃。
```

Tại sao L1  tạo ra sự hiếm khi L2 không: tưởng tượng vùng bị ràng buộc trong không gian, L1 là  hình, L2 là圆.

### 最近邻搜索(Tình tìm hàng xóm gần nhất)

Mỗi hàm khoảng cách đều đáp ứng một vấn đề tìm kiếm gần nhất: Đưa ra các điểm tìm kiếm, tìm ra các điểm gần nhất tập trung dữ liệu.

Đối với$n$个 $d$维点的数据集, chính xác gần nhất tìm kiếm hàng xóm của mỗi truy vấn là$O(n \cdot d)$Với dữ liệu lớn, nó quá chậm.

近似近邻 (近邻) (Nước gần nhất của người hàng xóm,ANN) là một thuật toán để giảm tỷ lệ xác thực, thay vì tăng tốc đáng kể:

```text
算法              方法                          使用方
KD 树             轴对齐空间划分                scikit-learn（低维）
球树              嵌套超球面                    scikit-learn（中维）
局部敏感哈希 LSH  随机哈希投影                  近重复检测
HNSW              分层可导航                    FAISS、Qdrant、Weaviate
                  小世界图
倒排文件 IVF      倒排文件索引，                FAISS（十亿级）
                  基于聚类搜索
乘积量化          压缩向量，                    FAISS（内存受限）
                  在压缩空间中搜索
```

分层可导航小世界 (HNSW) là thuật toán chủ đạo trong cơ sở dữ liệu mô hình. Nó xây dựng nhiều tầng đồ họa, mỗi node kết nối với hàng xóm gần gũi. Tìm kiếm từ tầng trên (稀疏,长距离跳转) bắt đầu, xuống đến tầng dưới (密集,短距离跳转)

```figure
norm-unit-balls
```

## 动手实现(Construit It)

### 第 1 步:所有范数与距离函数(Bước 1: Tất cả các chức năng chuẩn và khoảng cách)

完整实现见 `code/distances.py`◊ Mỗi hàm chỉ sử dụng Python toán học từ zero cấu trúc ◊文件`code/distances.ts`là chứa cùng một hàm và mô tả của TypeScript 移植 phiên bản.

### 第 2 步: cùng dữ liệu, khoảng cách khác nhau, hàng xóm khác nhau (Phase 2: cùng dữ liệu, khoảng cách khác nhau, hàng xóm khác nhau)

`distances.py`Trung trình bày tạo tập dữ liệu, chọn các điểm truy vấn, hiển thị các điểm gần nhất như thế nào theo cách độ đo thay đổi.

### 第 3 步:嵌入相似性搜索(Bước 3: Nhập tìm kiếm tương đồng)

代码 chứa một模拟嵌入式相似性搜索,分别使用余弦相似度与L2 距离搜索与查询最相似的文档,展示排名可能不同──

## 实际应用( Sử dụng nó)

 dụng thực tế phổ biến nhất: tìm kiếm các dự án tương tự trong cơ sở dữ liệu khối lượng.

```python
import numpy as np

def cosine_similarity_matrix(X):
    norms = np.linalg.norm(X, axis=1, keepdims=True)
    norms = np.where(norms == 0, 1, norms)
    X_normalized = X / norms
    return X_normalized @ X_normalized.T

embeddings = np.random.randn(1000, 768)

sim_matrix = cosine_similarity_matrix(embeddings)

query_idx = 0
similarities = sim_matrix[query_idx]
top_k = np.argsort(similarities)[::-1][1:6]
print(f"Top 5 most similar to item 0: {top_k}")
print(f"Similarities: {similarities[top_k]}")
```

Khi bạn调用`model.encode(text)`Khi tìm kiếm dữ liệu khối lượng, các hoạt động dưới cùng xảy ra chính là: mô hình nhúng sẽ hiển thị văn bản thành khối lượng, khối lượng dữ liệu khối lượng tính toán sự tương tự của khối lượng truy vấn với các khối lượng lưu trữ khác nhau, đồng thời sử dụng thuật toán ANN để tránh kiểm tra từng khối lượng.

## 练习(Các bài tập)

1. 计算 (1, 2, 3) và (4, 0, 6)  giữa L1、L2 和 L 无限距离──验证对任意点对总有 $L_\infty \le L_2 \le L_1$ chứng minh thứ tự này vì sao cần thiết phải được thành lập

2. 构建两个余弦相似度高(> 0.9) nhưng L2 距离大(> 10) 的向量,从几何角度解释原因──然后构建两个余弦相似度低(< 0.3) nhưng L2 距离小(< 0.5) 的向量──

3. Thực hiện một hàm, chấp nhận tập dữ liệu và điểm truy vấn, quay lại L1、L2、余弦和马氏距离下最近邻. Tìm ra một tập dữ liệu, để bốn phương pháp được chọn cho các điểm gần nhất khác nhau.

4. Sử dụng CDF 方法手算 [0,5, 0,5, 0,0] với [0, 0, 0,5, 0.5]    giữa khoảng cách của các nhà máy, tái tính toán [0,25, 0.25, 0.25].

5. Thực hiện MinHash với gần giống như Jcard tương tự. Tạo ra 100 tập hợp tự nhiên, tính toán tất cả các tập hợp đối với sự tương tự giống như Jcard chính xác, và sử dụng 50、100、200 hàm HACH của MinHash gần giống như kết quả so sánh.

### 提示(Công cớ)

**练习 1。**差向量为 (-3, 2, -3), vì vậy xin sử dụng `l1_norm``l2_norm`和 `linf_norm`计算该向量的三个范数――证明时,将最大的 $\lvert d_i \rvert$Tương đương với vuông và,并将 vuông và với vuông và của giá trị tuyệt đối.

**练习 2。**余弦相似度忽略长度, do đó trước tiên lấy hai hướng gần như cùng một chiều dài, và đưa một trong số đó dài rất nhiều. Đối với tình huống thứ hai, sử dụng hai hướng khác nhau gần điểm gốc, sau đó sử dụng `cosine_similarity`和 `l2_distance`验证 hai điều kiện này.

**练习 3。**Đánh thành mục tiêu`l1_distance``l2_distance``cosine_distance`和 `mahalanobis_distance`调用 `find_nearest_neighbor(query, dataset, distance_fn)``demo_different_neighbors` hiển thị một tập dữ liệu làm cho các thước đo này tạo ra sự phân biệt, do đó trước tiên đọc nó, sửa đổi lại dữ liệu điểm cho đến khi bốn câu trả lời khác nhau.

**练习 4。**写 ra mỗi phân tích tích lũy và tái tạo hai tích lũy và sự khác biệt tuyệt đối.`wasserstein_1d(p, q)`验证 2 lần tính toán kết quả, sau đó thông qua xác suất chất lượng cần di chuyển khoảng cách để giải thích giá trị nào lớn hơn.

**练习 5。**Đối với mỗi hàm hash, MinHash của tập hợp được đặt tên là giá trị hash tối thiểu trên các yếu tố của nó; tỷ lệ của hai tập hợp đạt được cùng giá trị hash tối thiểu là ước tính tính tính độ tương tự của chúng với các thẻ.`jaccard_similarity`Đối với$k$个哈希函数, lỗi差应大致按 $1/\sqrt{k}$Này, xuống đây.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 范数（Norm） | “向量的大小” | 将向量映射为非负标量的函数，满足三角不等式、绝对齐次性，且仅零向量的范数为零 |
| L1 范数（L1 Norm） | “曼哈顿距离” | 分量绝对值之和，在优化中产生稀疏性，对异常值鲁棒 |
| L2 范数（L2 Norm） | “欧氏距离” | 分量平方和的平方根，即欧氏空间中的直线距离 |
| Lp 范数（Lp Norm） | “广义范数” | 分量绝对值的 $p$ 次幂之和再取 $p$ 次方根，L1 和 L2 是其特例 |
| L 无穷范数（L-infinity Norm） | “最大范数”或“切比雪夫距离（Chebyshev Distance）” | 最大的分量绝对值，是 $p$ 趋向无穷时 Lp 的极限 |
| 余弦相似度（Cosine Similarity） | “向量之间的夹角” | 用两个向量大小归一化的点积，范围为 -1 到 +1，忽略向量长度 |
| 余弦距离（Cosine Distance） | “1 减去余弦相似度” | 将余弦相似度转换为距离，范围为 0 到 2 |
| 点积（Dot Product） | “未归一化的余弦” | 逐分量乘积之和，等于余弦相似度乘以两个向量的大小 |
| 马氏距离（Mahalanobis Distance） | “考虑相关性的距离” | 在利用数据协方差矩阵白化（去相关并归一化）后的空间中计算的 L2 距离 |
| 杰卡德相似度（Jaccard Similarity） | “集合重叠” | 交集大小除以并集大小，用于集合而非向量 |
| 编辑距离（Edit Distance） | “莱文斯坦距离（Levenshtein Distance）” | 将一个字符串变成另一个所需的最少插入、删除和替换次数 |
| KL 散度（KL Divergence） | “分布之间的距离” | 不是真正的距离（不对称），衡量用 $Q$ 编码 $P$ 所需的额外比特数 |
| 瓦瑟斯坦距离（Wasserstein Distance） | “推土机距离（Earth Mover's Distance）” | 将质量从一个分布搬运到另一个分布所需的最小功，是真正的度量 |
| 近似最近邻（Approximate Nearest Neighbor，ANN） | “ANN 搜索” | 比精确搜索快得多地寻找近似最近点的算法（HNSW、LSH、IVF） |
| 分层可导航小世界（Hierarchical Navigable Small World，HNSW） | “向量数据库算法” | 用于快速近似最近邻搜索的多层图 |
| L1 正则化（L1 Regularization） | “Lasso” | 将权重的 L1 范数加到损失中，使权重趋于零（稀疏性） |
| L2 正则化（L2 Regularization） | “岭回归（Ridge）”或“权重衰减（Weight Decay）” | 将权重的 L2 范数平方加到损失中，使权重向零收缩，但不产生稀疏性 |
| 弹性网络（Elastic Net） | “L1 + L2” | 结合 L1 与 L2 正则化，对相关特征组的处理优于单独使用其中任何一种 |

## 延伸阅读(Vì tiếp tục đọc)

- [FAISS：高效相似性搜索库](https://github.com/facebookresearch/faiss):Meta của tỷ级 ANN 搜索库
- [瓦瑟斯坦生成对抗网络（Arjovsky 等，2017）](https://arxiv.org/abs/1701.07875): sẽ推土机距离 giới thiệu GAN's bài luận
- [局部敏感哈希（Locality-Sensitive Hashing，LSH；Indyk 与 Motwani，1998）](https://dl.acm.org/doi/10.1145/276698.276876):奠基性的 ANN 算法
- [高效估计词表示（Mikolov 等，2013）](https://arxiv.org/abs/1301.3781)Word2Vec,余弦相似度 từ đó trở thành được đặt trong tùy chọn mặc định
- [sklearn.neighbors 文档](https://scikit-learn.org/stable/modules/neighbors.html):Skit-learn hướng dẫn thực tế về phương pháp đo khoảng cách và gần vi tính
