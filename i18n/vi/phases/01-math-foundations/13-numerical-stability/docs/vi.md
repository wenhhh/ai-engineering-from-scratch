# 数值稳定性(Nữ số ổn định)

> 浮点数 là một sự trừu tượng của việc tiết lộ chi tiết dưới cùng. Nó sẽ gây ra vấn đề trong tập luyện, và bạn thường không có dấu hiệu.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 1，第 01-04 课
**Time:** ~120 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Sử dụng các kỹ thuật giảm giá trị tối đa, để đạt được giá trị số ổn định Softmax 和 đối với số và chỉ số (Log-Sum-Exp)
- 识别浮点运算中的上溢(Overflow) 、下溢(Underflow) 和灾难性消减(Từ bỏ thảm họa)
- 使用中心有限差分(Centered Finite Differences) tính toán số giá trị gradient, để xác minh phân tích gradient
- 解释 tập luyện tại sao có xu hướng hơn vào bfloat16 thay vì float16, và mất mát giảm (Loss Scaling) làm thế nào để ngăn ngừa độ lội

## 问题(Vấn đề)

模型训练了三个小时,损失突然变成NaN――你加一条印语句:第9000步的逻辑值 (Logits) 恢复正常,第9,001步变成`inf`, đến bước 9,002, tất cả các bước đều đã được thực hiện.`nan`, tập luyện hoàn toàn thất bại.

另一种情况: mô hình hoàn thành tập luyện, nhưng tỷ lệ chính xác thấp hơn 2% so với tuyên bố của bài luận. Bạn đã kiểm tra tất cả mọi thứ: cấu trúc, siêu số liệu, dữ liệu đều phù hợp. Vấn đề nằm trong bài luận sử dụng float32, trong khi bạn sử dụng float16, nhưng không có sự giảm đi chính xác.

Ví dụ: bạn từ 0 thực hiện giao thông 损失  Cross-Entropy Loss) ⋅ Logique value`inf`Vì vậy.`exp(100)`超越 float32 的表示范围,softmax 上溢了──每个机器学习(机器学习,ML) 框架都用一个两行代码的技巧处理这个问题,而你此前不知道它的存在──

Sự ổn định số không phải là một mối quan tâm lý thuyết, nó quyết định một lần đào tạo là thành công, hay vô vọng thất bại.

## 核心概念 (Phái niệm)

### IEEE 754: Computer làm thế nào để lưu trữ thực số (IEEE 754: How Computers Store Real Numbers)

计算机 tuân theo tiêu chuẩn IEEE 754,将实数存储为浮点值──浮点数由三部分组成:符号位(Sign Bit)、指数(Exponent) 和尾数(Mantissa,也称 Significand)。

```text
Float32 布局（共 32 位）：
[1 位符号] [8 位指数] [23 位尾数]

Value = (-1)^sign * 2^(exponent - 127) * 1.mantissa
```

尾数决定精度 (có hiệu lực số lượng số), chỉ số quyết định phạm vi (có thể có nhiều hoặc nhiều) ⋅

```text
格式       位数   指数位    尾数位    十进制有效位数   范围（近似）
float64    64     11        52        ~15-16          +/- 1.8e308
float32    32     8         23        ~7-8            +/- 3.4e38
float16    16     5         10        ~3-4            +/- 65,504
bfloat16   16     8         7         ~2-3            +/- 3.4e38
```

float32 có độ chính xác 7 điểm trong hệ thống. Điều này có nghĩa là nó có thể phân biệt 1.0000001 và 1.0000002, nhưng không thể phân biệt 1.00000001 và 1.00000002.

float16 có độ chính xác khoảng 3 điểm, số tối đa có thể biểu hiện là 65,504. Đối với giá trị logic, gradient và giá trị kích hoạt thường vượt quá giá trị này, giới hạn trên này là đáng lo ngại.

bfloat16 là một giải pháp của Google đối với các vấn đề về float16  phạm vi. Nó cũng có chỉ số 8 điểm giống như float32 (rải dài tương tự, cao nhất là 3.4e38), nhưng số cuối chỉ có 7 điểm.

### Tại sao 0.1 + 0.2 != 0.3 ? Tại sao 0.1 + 0.2 != 0.3)

Số giá trị 0.1 không thể sử dụng số điểm trục trặc chính xác.

```text
0.1 的二进制形式 = 0.0001100110011001100110011...（无限循环）
```

Float32 sẽ cắt giảm nó thành số cuối 23 vị trí, giá trị lưu trữ khoảng 0,100000001490116── tương tự như, giá trị lưu trữ của 0,2 là khoảng 0,200000002980232── hai trong số đó là 0,300000004470348, chứ không phải 0,3──

```text
在 Python 中：
>>> 0.1 + 0.2
0.30000000000000004

>>> 0.1 + 0.2 == 0.3
False
```

Điều này rất quan trọng đối với máy học, bởi vì:

1. 类似 `if loss < threshold`Sự mất mát so sánh có thể đưa ra kết quả sai
2. 累加大量小数值 (数千步梯度更新) sẽ chuyển hướng từ tổng số thực tế
3. Nếu dùng `==`So sánh số điểm, kỳ thi và thử nghiệm có thể tái hiện

修复方法: đừng dùng `==`比较浮点数──使用 `abs(a - b) < epsilon`Hoặc`math.isclose()`

### 灾难性消减(Từ bỏ thảm họa)

Khi số điểm tăng gần như tương tự giảm đi, số hiệu quả chống lại nhau, số còn lại bị âm thanh gây ra trở thành số cao kết quả.

```text
a = 1.0000001    （在 float32 中存储为 1.00000011920929）
b = 1.0000000    （在 float32 中存储为 1.00000000000000）

真实差值：        0.0000001
计算结果：        0.00000011920929

相对误差：19.2%
```

Một lần giảm là tạo ra 19% sai lầm tương đối. Trong máy học, các hoạt động sau đây đều gặp phải vấn đề này:

- 用 $\mathbb{E}[x^2] - \mathbb{E}[x]^2$计算平均值 rất lớn dữ liệu khác biệt,$\mathbb{E}[x]$ Rất lớn
- 2 tỷ lệ tương đương đối với số tỷ lệ
- Sử dụng quá nhỏ của epsilon  tính toán giới hạn差分梯度

Phương pháp sửa đổi: sửa đổi công thức, tránh hai số rất lớn và gần giống nhau giảm đi.

### 上溢与下溢(Tăng dòng và hạ dòng)

Kết quả lớn đến không thể biểu thị xảy ra khi tràn; kết quả quá nhỏ, tức là số lượng chính xác nhỏ nhất có thể biểu thị còn gần như không, xảy ra khi tràn.

```text
Float32 边界：
  最大值：  3.4028235e+38
  最小正数（正规数）：1.175e-38
  最小正数（非正规数）：1.401e-45
  上溢：任何 > 3.4e38 的数变成 inf
  下溢：任何 < 1.4e-45 的数变成 0.0
```

`exp()`函数 là nguồn chính trong học máy:

```text
exp(88.7)  = 3.40e+38   （勉强在 float32 范围内）
exp(89.0)  = inf         （上溢）
exp(-87.3) = 1.18e-38   （仅略高于下溢边界）
exp(-104)  = 0.0         （下溢为零）
```

`log()`函数则在另一个方向触及边界:

```text
log(0.0)   = -inf
log(-1.0)  = nan
log(1e-45) = -103.3      （正常）
log(1e-46) = -inf        （输入下溢为 0，然后 log(0) = -inf）
```

Trong việc học máy,`exp()`xuất hiện trong tính toán softmax,sigmoid và tỷ lệ;`log()`Hiện tại交叉、对数似然 (Log-Likelihood) 和 KL 散度 (Kullback-Leibler Divergence,KL) 中.`log(exp(x))`Có thể sai rồi.

### Đối với số và chỉ số kỹ thuật (The Log-Sum-Exp Trick)

trực tiếp tính toán`log(sum(exp(x_i)))`存在数值风险──任意 `x_i`很大时,`exp(x_i)`Nếu tất cả đều có thể.`x_i`Đó là một số lượng rất nhỏ, mỗi người.`exp(x_i)`Thành phố sẽ tràn ngập vì không, và`log(0)` `-inf`

技巧是:取指数前先减去最大值──

```math
\log\left(\sum_i \exp(x_i)\right) = \max(x) + \log\left(\sum_i \exp(x_i - \max(x))\right)
```

Nguyên nhân: giảm đi`max(x)`后, 最大指数函数值为 `exp(0) = 1`, không thể trên trên tràn. trong yêu cầu và trong yêu cầu ít nhất có một mục là 1, do đó tổng cộng ít nhất là 1, và`log(1) = 0`Không thể được vì sự đổ xô.`-inf`

 chứng minh:

```math
\begin{aligned}
& \log\left(\sum_i \exp(x_i)\right) \\
&= \log\left(\sum_i \exp(x_i - c + c)\right) && \text{(add and subtract } c\text{)} \\
&= \log\left(\sum_i \exp(x_i - c) \cdot \exp(c)\right) && (\exp(a+b) = \exp(a) \cdot \exp(b)) \\
&= \log\left(\exp(c) \cdot \sum_i \exp(x_i - c)\right) && \text{(factor out } \exp(c)\text{)} \\
&= c + \log\left(\sum_i \exp(x_i - c)\right) && (\log(a \cdot b) = \log(a) + \log(b))
\end{aligned}
```

设 `c = max(x)`, có thể loại bỏ trên.

Kỹ thuật này có thể thấy ở mọi nơi trong học máy:
- Softmax 归一化
- 交叉损失计算
- Tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ số tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ lệ tỷ số tỷ lệ tỷ lệ tỷ lệ tỷ số tỷ lệ tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số tỷ số
- 高斯混合(Sự trộn của Gauss)
- 变分推断(Variation Inference)

### Tại sao Softmax  cần giảm giá trị tối đa (Tại sao Softmax cần thủ thuật trừ tối đa)

Softmax sẽ chuyển đổi giá trị logic thành tỷ lệ:

```math
\mathop{\mathrm{softmax}}(x_i) = \frac{\exp(x_i)}{\sum_j \exp(x_j)}
```

Không sử dụng kỹ thuật này, giá trị logic [100, 101, 102] sẽ dẫn đến:

```text
exp(100) = 2.69e43
exp(101) = 7.31e43
exp(102) = 1.99e44
sum      = 2.99e44

2.69e43 > 3.4e38，即 float32 的最大值，因此每一项都会上溢。
exp(88.7) 已经达到 float32 的极限。
在 float32 中，exp(100) = inf。
```

Sử dụng kỹ thuật này, giảm trừ tối đa x = 102:

```text
exp(100 - 102) = exp(-2) = 0.135
exp(101 - 102) = exp(-1) = 0.368
exp(102 - 102) = exp(0)  = 1.000
sum = 1.503

softmax = [0.090, 0.245, 0.665]
```

概率 hoàn toàn giống nhau, tính toán trở nên an toàn.

### NaN 与 Inf:检测和预防(NaN và Inf: Khám phá và phòng ngừa)

`nan`(非数, Không phải một con số)`inf`(无穷大,无限) 会在计算中不断传播――梯度更新中一个 `nan`Để làm cho quyền lực thay đổi`nan`, sau đó để mỗi đầu ra đều thay đổi`nan`❖ Tập luyện chỉ cần một bước để sẽ thất bại.

`inf`Cách tạo ra:
- Đối với số lượng lớn điều chỉnh`exp()`
- Ngoài từ:`1.0 / 0.0`
- 累加中 `float32`Ưu điểm

`nan`Cách tạo ra:
- `0.0 / 0.0`
- `inf - inf`
- `inf * 0`
- đối với số lượng âm`sqrt()`
- đối với số lượng âm`log()`
- Bất cứ điều gì liên quan đến đã có`nan`       

检测:

```python
import math

math.isnan(x)       # x 为 nan 时返回 True
math.isinf(x)       # x 为 +inf 或 -inf 时返回 True
math.isfinite(x)    # x 既不是 nan 也不是 inf 时返回 True
```

策略 phòng ngừa:

1.  giới hạn `exp()`                                                                                                                                                                                                                                                              `exp(clamp(x, -80, 80))`
2. Trong分母中加入 epsilon:`x / (y + 1e-8)`
3. Trong `log()`内加入 epsilon:`log(x + 1e-8)`
4. Sử dụng ổn định thực hiện( đối với số và chỉ số、 ổn định mềmmax)
5. Sử dụng độ cắt cắt gradent cắt) ngăn chặn quyền lực nổ
6. 调试时在每次前向传播后检查 `nan`- Không.`inf`

### 数值梯度检查(Nóm số kiểm tra cấp độ)

Từ ngược chiều truyền ((Backpropagation) của phân tích gradient có thể có sự thực hiện thiếu sót.

Trung tâm差分公式:

```math
\frac{df}{dx} \approx \frac{f(x + h) - f(x - h)}{2h}
```

Chuyện này là một sự khác biệt.$O(h^2)$,远优于只有$O(h)$                                                                                                                                                                                                                                                              $(f(x+h) - f(x)) / h$

选择 $h$Khi, quá trình gây ra gần như không chuẩn bị, quá trình nhỏ sẽ làm cho thảm họa giảm thiệt hại kết quả.`h = 1e-5`Đến`1e-7`

Phương pháp kiểm tra: tính toán sự khác biệt tương đối giữa độ phân tích và độ giá trị số.

```math
\text{relative\_error} = \frac{\lvert \text{grad}_{\text{analytical}} - \text{grad}_{\text{numerical}} \rvert}{\max(\lvert \text{grad}_{\text{analytical}} \rvert, \lvert \text{grad}_{\text{numerical}} \rvert, 10^{-8})}
```

经验规则:
- relative_error < 1e-7: ideal,梯度正确
- relative_error < 1e-5:可接受,大概正确
- relative_error > 1e-3:存在问题
- relative_error > 1: gradiente hoàn toàn lỗi

Để thực hiện các hàm mới hoặc mất cấp, luôn luôn kiểm tra độ.`torch.autograd.gradcheck()`

### 混合精度训练(Mối đào tạo chính xác hỗn hợp)

现代图形处理器 (GPU) có phần cứng đặc biệt Tensor Core, tính toán float16 矩阵乘法比 float32 快 2-8 倍──混合精度训练利用这一点:

```text
1. 维护 float32 权重主副本
2. 使用 float16 前向传播（速度快）
3. 使用 float32 计算损失（防止上溢）
4. 使用 float16 反向传播（速度快）
5. 将梯度缩放至 float32
6. 更新 float32 主权重
```

纯浮16 训练的问题 là,梯度通常很小(1e-8或更小) ・Float16 会将低于约 ~6e-8 的值下溢为零──所有梯度更新都为零,模型便停止学习──

Phương pháp sửa chữa là mất tích:

```text
1. 将损失乘以较大的缩放因子（如 1024）
2. 反向传播计算 (loss * 1024) 的梯度
3. 所有梯度增大为 1024 倍（推到 float16 下溢边界之上）
4. 更新权重前，将梯度除以 1024
5. 最终效果：更新相同，但不再下溢
```

动态损失缩放 (Dynamic Loss Scaling) tự động điều chỉnh缩放因子──初始使用较大的值(65536); nếu gradiente上溢为 `inf`,就减半; nếu连续 $N$步都没有上溢,就翻倍――

### bfloat16 với float16:为什么训练更适合 bfloat16(bfloat16 vs float16: Tại sao bfloat16 thắng để đào tạo)

```text
float16:   [1 位符号] [5 位指数]  [10 位尾数]
bfloat16:  [1 位符号] [8 位指数]  [7 位尾数]
```

float16 精度更高(尾数 10 位,而不是 7 位), nhưng phạm vi hạn chế(最大值 ~65,504)。bfloat16 精度更低, phạm vi却与 float32 相同(最大值 ~3.4e38)。

对于神经网络训练:

-  tập xuất hiện ở đỉnh điểm, giá trị hoạt động và giá trị logic thường vượt quá 65,504──float16 会上溢,bfloat16 则能处理──
- float16 需要损失缩放,bfloat16 thường không cần thiết, vì phạm vi của nó bao gồm mức độ của giá trị của mức độ.
- bfloat16 là một đoạn đơn giản của float32: bỏ rơi số lượng cuối cùng của thấp 16 vị trí.

推理(Inference) trong số giá trị có giới,精度 quan trọng hơn, do đó có xu hướng sử dụng float16; tập luyện hơn重视范围, do đó có xu hướng sử dụng bfloat16;.

### 梯度裁剪(Gradient Clipping)

梯度经过多层时指数增长,就会出现梯度爆炸 (Bùng nổ Gradients), trong đó có một số 梯度 (RNN) 

两种剪裁方式:

**按值裁剪（Clip by Value）：**独立限制每个级别元素的范围――

```text
grad = clamp(grad, -max_val, max_val)
```

Cách này đơn giản, nhưng có thể thay đổi hướng của các phương pháp chuyển động.

**按范数裁剪（Clip by Norm）：**缩放 toàn bộ chiều dọc, làm cho số lượng không vượt quá  giá trị.

```text
if ||grad|| > max_norm:
    grad = grad * (max_norm / ||grad||)
```

Nó sẽ giữ chiều hướng.`torch.nn.utils.clip_grad_norm_()`Chính là làm như vậy, cũng là lựa chọn tiêu chuẩn.

典型值:Tranformateur 使用 `max_norm=1.0`,强化学习(Việc học tập tăng cường,RL) sử dụng `max_norm=0.5`, hơn đơn giản sử dụng mạng `max_norm=5.0`

Việc cắt độ không phải là một sự bổ sung tạm thời, mà là một cơ chế an toàn. Nếu không có nó, một số lượng bất thường có thể tạo ra độ cao đủ lớn, phá hủy kết quả đào tạo hàng tuần.

### 作为数值稳定器的归一化层(Normalisation Layer như số Stabilizers)

批量归归一化 (Batch Normalization) 层归归一化 (Layer Normalization) 和均方根归归一化 (Root Mean Square Normalization, RMS Normalization) thường được giới thiệu để giúp huấn luyện thu thập các phương tiện định nghĩa chính thức.

Không được tái hợp, giá trị hoạt động qua nhiều tầng có thể tăng hoặc giảm chỉ số sau:

```text
第 1 层：数值范围 [0, 1]
第 5 层：数值范围 [0, 100]
第 10 层：数值范围 [0, 10,000]
第 50 层：数值范围 [0, inf]
```

归结在每层重新对激活值进行中心化和缩缩:

```math
\mathop{\mathrm{LayerNorm}}(x) = \frac{x - \mathop{\mathrm{mean}}(x)}{\mathop{\mathrm{std}}(x) + \epsilon} \cdot \gamma + \beta
```

`epsilon`(thường là 1e-5) ngăn chặn tất cả các giá trị kích hoạt cùng lúc xuất hiện trừ 0.`gamma`和 `beta`让网络恢复 nó cần bất kỳ quy mô nào.

Điều này giúp giữ giá trị số trong toàn bộ mạng trong phạm vi an toàn, đồng thời ngăn chặn sự bùng nổ của tỷ lệ truyền tải về phía trước và ngược lại.

### 常见机器学习数值缺陷(Công dụng ML Số Bugs)

**缺陷：几个训练轮次后，损失变成 NaN。**
原因: Logique value becomes too big, softmax 上溢; hoặc tỷ lệ học tập quá cao,权重发散──
修复: sử dụng ổn định softmax (nâng giảm giá trị tối đa), giảm tỷ lệ học tập,加入梯度裁剪──

**缺陷：损失停留在 log(num_classes)。**
原因: mô hình xuất hiện gần như có tỷ lệ tỷ lệ.
修复: kiểm tra dữ liệu nhãn liệu có đúng, xác nhận mất tích hàm, kiểm tra mất hoạt động của ReLU。

**缺陷：验证准确率比预期低 1-3%。**
原因: 混合精度未配合正确的损失缩放──梯度下溢将小更新置零──
修复: bật động态损失缩放, hoặc chuyển đổi sang bfloat16。

**缺陷：某些层的梯度范数为 0.0。**
原因:ReLU 神经元失活 ((所有输入都为负), hoặc float16 下溢。
修复: sử dụng LeakyReLU hoặc GELU, sử dụng gradi gradi gradi缩放, kiểm tra权重初始化

**缺陷：模型在一个 GPU 上正常，在另一个上得到不同结果。**
原因: 浮点累加序列不确定. 浮点加法不满足结合律.
修复: 接受小差异(1e-6), hoặc đặt `torch.use_deterministic_algorithms(True)`Và chấp nhận mất tốc độ.

**缺陷：损失计算中的 `exp()` 返回 `inf`。**
原因:未经减减最大值处理,就将原始逻辑值传给 `exp()`
修复: sử dụng nội bộ thực hiện các kỹ thuật đối số và chỉ số `torch.nn.functional.log_softmax()`

**缺陷：从 float32 切换到 float16 后训练发散。**
原因:float16 không thể biểu thị thấp hơn 6e-8 của gradient幅值, hoặc cao hơn 65,504 của activation value.
修复: sử dụng带损失缩放的自动混合精度(Automatic Mixed Precision,AMP), hoặc改用 bfloat16。

```figure
logsumexp-stability
```

## 动手实现(Construit It)

### 第 1 步:演示浮点精度限制(Bước 1: Cố gắng giới hạn độ chính xác điểm nổi)

```python
print("=== Floating Point Precision ===")
print(f"0.1 + 0.2 = {0.1 + 0.2}")
print(f"0.1 + 0.2 == 0.3? {0.1 + 0.2 == 0.3}")
print(f"Difference: {(0.1 + 0.2) - 0.3:.2e}")
```

### 第 2 步: thực hiện đơn giản với ổn định softmax(Bước 2: Thực hiện ngây thơ so với ổn định softmax)

```python
import math

def softmax_naive(logits):
    exps = [math.exp(z) for z in logits]
    total = sum(exps)
    return [e / total for e in exps]

def softmax_stable(logits):
    max_logit = max(logits)
    exps = [math.exp(z - max_logit) for z in logits]
    total = sum(exps)
    return [e / total for e in exps]

safe_logits = [2.0, 1.0, 0.1]
print(f"Naive:  {softmax_naive(safe_logits)}")
print(f"Stable: {softmax_stable(safe_logits)}")

dangerous_logits = [100.0, 101.0, 102.0]
print(f"Stable: {softmax_stable(dangerous_logits)}")
# softmax_naive(dangerous_logits) 会返回 [nan, nan, nan]
```

### 第 3 步: thực hiện ổn định đối số và chỉ số

```python
def logsumexp_naive(values):
    return math.log(sum(math.exp(v) for v in values))

def logsumexp_stable(values):
    c = max(values)
    return c + math.log(sum(math.exp(v - c) for v in values))

safe = [1.0, 2.0, 3.0]
print(f"Naive:  {logsumexp_naive(safe):.6f}")
print(f"Stable: {logsumexp_stable(safe):.6f}")

large = [500.0, 501.0, 502.0]
print(f"Stable: {logsumexp_stable(large):.6f}")
# logsumexp_naive(large) 返回 inf
```

### 第 4 步:实现稳定的交叉(Bước 4: Thực hiện sự liên kết ổn định)

```python
def cross_entropy_naive(true_class, logits):
    probs = softmax_naive(logits)
    return -math.log(probs[true_class])

def cross_entropy_stable(true_class, logits):
    max_logit = max(logits)
    shifted = [z - max_logit for z in logits]
    log_sum_exp = math.log(sum(math.exp(s) for s in shifted))
    log_prob = shifted[true_class] - log_sum_exp
    return -log_prob

logits = [2.0, 5.0, 1.0]
true_class = 1
print(f"Naive:  {cross_entropy_naive(true_class, logits):.6f}")
print(f"Stable: {cross_entropy_stable(true_class, logits):.6f}")
```

### 第 5 步:梯度检查(Bước 5: Kiểm tra cấp độ)

```python
def numerical_gradient(f, x, h=1e-5):
    grad = []
    for i in range(len(x)):
        x_plus = x[:]
        x_minus = x[:]
        x_plus[i] += h
        x_minus[i] -= h
        grad.append((f(x_plus) - f(x_minus)) / (2 * h))
    return grad

def check_gradient(analytical, numerical, tolerance=1e-5):
    for i, (a, n) in enumerate(zip(analytical, numerical)):
        denom = max(abs(a), abs(n), 1e-8)
        rel_error = abs(a - n) / denom
        status = "OK" if rel_error < tolerance else "FAIL"
        print(f"  param {i}: analytical={a:.8f} numerical={n:.8f} "
              f"rel_error={rel_error:.2e} [{status}]")

def f(params):
    x, y = params
    return x**2 + 3*x*y + y**3

def f_grad(params):
    x, y = params
    return [2*x + 3*y, 3*x + 3*y**2]

point = [2.0, 1.0]
analytical = f_grad(point)
numerical = numerical_gradient(f, point)
check_gradient(analytical, numerical)
```

## 实际应用( Sử dụng nó)

### 混合精度模拟(Mích mô phỏng chính xác)

```python
import struct

def float32_to_float16_round(x):
    packed = struct.pack('f', x)
    f32 = struct.unpack('f', packed)[0]
    packed16 = struct.pack('e', f32)
    return struct.unpack('e', packed16)[0]

def simulate_bfloat16(x):
    packed = struct.pack('f', x)
    as_int = int.from_bytes(packed, 'little')
    truncated = as_int & 0xFFFF0000
    repacked = truncated.to_bytes(4, 'little')
    return struct.unpack('f', repacked)[0]
```

### 梯度裁剪(Clip gradient)

```python
def clip_by_norm(gradients, max_norm):
    total_norm = math.sqrt(sum(g**2 for g in gradients))
    if total_norm > max_norm:
        scale = max_norm / total_norm
        return [g * scale for g in gradients]
    return gradients

grads = [10.0, 20.0, 30.0]
clipped = clip_by_norm(grads, max_norm=5.0)
print(f"Original norm: {math.sqrt(sum(g**2 for g in grads)):.2f}")
print(f"Clipped norm:  {math.sqrt(sum(g**2 for g in clipped)):.2f}")
print(f"Direction preserved: {[c/clipped[0] for c in clipped]} == {[g/grads[0] for g in grads]}")
```

### NaN/Inf 检测(NaN/Inf phát hiện)

```python
def check_tensor(name, values):
    has_nan = any(math.isnan(v) for v in values)
    has_inf = any(math.isinf(v) for v in values)
    if has_nan or has_inf:
        print(f"WARNING {name}: nan={has_nan} inf={has_inf}")
        return False
    return True

check_tensor("good", [1.0, 2.0, 3.0])
check_tensor("bad",  [1.0, float('nan'), 3.0])
check_tensor("ugly", [1.0, float('inf'), 3.0])
```

 hoàn chỉnh thực hiện và trình bày tất cả các tình huống biên giới`code/numerical.py`文件 `code/numerical.ts`là chứa cùng một hàm và mô tả của TypeScript 移植 phiên bản.

## 交付成果(Ship It)

本课产 出:
- `code/numerical.py`: chứa ổn định softmax, đối số và chỉ số, giao thông, kiểm tra độ và sự chính xác hỗn hợp
- `outputs/prompt-numerical-debugger.md`: được sử dụng trong đào tạo chẩn đoán vấn đề NaN/Inf và số lượng

Những thực hiện ổn định sẽ được sử dụng trong giai đoạn 3 xây dựng vòng tròn tập luyện giai đoạn 4 thực hiện cơ chế chú ý một lần nữa.

## 练习(Các bài tập)

1. **灾难性消减。**Sử dụng float32 和朴素公式 $\mathbb{E}[x^2] - \mathbb{E}[x]^2$计算 [1000000.0, 1000001.0, 1000002.0] 的方差,再用 Welford 在线算法计算──将误差与真实方差(0.6667) 对比──

2. **寻找精度边界。**Trong Python tìm ra giá trị float32 chính tối thiểu `x`,使 `1.0 + x == 1.0`成立──这就是机器精度── Máy Epsilon)──验证它与`numpy.finfo(numpy.float32).eps`Một chiều.

3. **对数和指数的边界情况。**使用以下输入测试 `logsumexp_stable`函数:((a) 所有值相等;(b) 一个值远大于其余值;(c) 所有值都是很小的负数(-1000) ――验证它能在简单版本失败的情况下给出正确结果──

4. **检查神经网络层的梯度。**实现 một tầng tuyến tính `y = Wx + b`及其解析反向传播──对一个3x2 权重矩阵,使用 `numerical_gradient`验证正确性──

5. **损失缩放实验。**模拟 float16 训练: tạo phạm vi là [1e-9, 1e-3] của bất cứ thang tự, chuyển đổi thành float16, đo biến thành tỷ lệ 0.

### 提示(Công cớ)

**练习 1。**Trong số đó là:`np.float32`转换 these three số giá trị, rồi调用 `variance_naive`和 `welford_variance`❖ float32 中接近 $10^{12}$Các giá trị số khoảng cách lớn hơn 1, do đó dự kiến kết quả đơn giản sẽ xa hơn 0.6667, trong khi Welford kết quả sẽ rất gần.

**练习 2。**Từ `x = np.float32(1.0)`开始,在满足 `np.float32(1.0) + x != np.float32(1.0)`时不断减半──始终保持所有数值为 float32, sau đó sẽ là cuối cùng vẫn có thể thay đổi tổng số giá trị với `numpy.finfo(numpy.float32).eps`(即 $2^{-23}$(với người khác)

**练习 3。**Trước tiên đoán mỗi kết quả.$n$个相等的值 $c$, kết quả là$c + \ln n$❖ Đối với một tình huống có giá trị lớn, kết quả gần với giá trị đó.$-1000 + \ln n$, và `logsumexp_naive`会返回 `-inf`, vì mỗi chỉ số đều là 0

**练习 4。**Đối với tổn thất$L$của $y = Wx + b$, quyền trọng$W$                                                                                                                                                                                                                                                              $x$                                                                                                                                                                                                                                                              $W$调用 `numerical_gradient`, sẽ đưa ra hai kết quả .`check_gradient`

**练习 5。**Sử dụng `10 ** np.random.uniform(-9, -3, n)`Trong số lượng các thước đo lấy giá trị,并 sử dụng `np.float16`转换──Float16 无法保留低于约 $6 \times 10^{-8}$Giá trị dự kiến sẽ biến thành 0, trong khi giá trị dự kiến sẽ biến thành 0, sau khi tăng 1024 ∼ 0.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| IEEE 754 | “浮点标准” | 定义二进制浮点格式、舍入规则和特殊值（inf、nan）的国际标准。所有现代中央处理器（Central Processing Unit，CPU）与 GPU 都实现了它。 |
| 机器精度（Machine Epsilon） | “精度极限” | 给定浮点格式中，使 $1.0 + e \ne 1.0$ 成立的最小值 $e$。对 float32 约为 1.19e-7。 |
| 灾难性消减（Catastrophic Cancellation） | “减法导致精度损失” | 两个几乎相等的浮点数相减时，有效数字抵消，舍入噪声主导结果。 |
| 上溢（Overflow） | “数字太大” | 结果超出最大可表示值，变成 inf。exp(89) 会使 float32 上溢。 |
| 下溢（Underflow） | “数字太小” | 结果比最小可表示正数更接近零，变成 0.0。exp(-104) 会使 float32 下溢。 |
| 对数和指数技巧（Log-Sum-Exp Trick） | “先减去最大值” | 计算 $\log(\sum \exp(x))$ 时提出 $\exp(\max(x))$，防止上溢和下溢。用于 softmax、交叉熵与对数概率运算。 |
| 稳定 softmax（Stable Softmax） | “不会爆炸的 softmax” | 取指数前减去 $\max(\text{logits})$。结果在数值上相同，且不可能上溢。 |
| 梯度检查（Gradient Checking） | “验证反向传播” | 对比反向传播得到的解析梯度与有限差分得到的数值梯度，发现实现缺陷。 |
| 混合精度（Mixed Precision） | “Float16 前向，float32 反向” | 对速度关键运算使用低精度浮点数，对数值敏感运算使用高精度浮点数。典型加速比为 2-3 倍。 |
| 损失缩放（Loss Scaling） | “防止梯度下溢” | 反向传播前将损失乘以大常数，使梯度落在 float16 可表示范围内；更新权重前再除以同一常数。 |
| bfloat16 | “Brain 浮点格式（Brain Floating Point）” | Google 的 16 位格式，包含 8 位指数（与 float32 范围相同）和 7 位尾数（精度低于 float16）。训练时优先使用。 |
| 梯度裁剪（Gradient Clipping） | “限制梯度范数” | 缩放梯度向量，使其范数不超过阈值，防止梯度爆炸破坏权重。 |
| 非数（Not a Number，NaN） | “不是一个数” | 未定义运算（0/0、inf-inf、sqrt(-1)）产生的特殊浮点值，会传播到所有后续算术运算中。 |
| 无穷大（Infinity，Inf） | “无穷大” | 上溢或除零产生的特殊浮点值，组合运算可能产生 NaN（inf - inf、inf * 0）。 |
| 数值梯度（Numerical Gradient） | “暴力求导” | 计算 $f(x+h)$ 与 $f(x-h)$，将差值除以 $2h$ 来近似导数。速度慢，但用于验证可靠。 |

## 延伸阅读(Vì tiếp tục đọc)

- [每个计算机科学家都应了解的浮点运算知识（Goldberg，1991）](https://docs.oracle.com/cd/E19957-01/806-3568/ncg_goldberg.html)Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc: Đọc
- [混合精度训练（Micikevicius 等，2018）](https://arxiv.org/abs/1710.03740):NVIDIA  đề xuất float16  đào tạo mất tích缩放的论文
- [AMP：自动混合精度（PyTorch 文档）](https://pytorch.org/docs/stable/amp.html):PyTorch 混合精度实用指南
- [bfloat16 格式（Google Cloud TPU 文档）](https://cloud.google.com/tpu/docs/bfloat16)Google vì sao chọn kiểu này cho TPU
- [Kahan 求和（维基百科）](https://en.wikipedia.org/wiki/Kahan_summation_algorithm): giảm điểm tìm kiếm và giảm điểm khác biệt
