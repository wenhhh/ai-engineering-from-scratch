# Từ零实现卷积(Convolution từ Nửa)

> 卷积 là một lớp liên kết nhỏ của hình ảnh trượt, chia sẻ cùng một nhóm trọng lượng ở mỗi vị trí.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 3（深度学习核心），阶段 4 第 01 课（图像基础）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Chỉ sử dụng NumPy từ không thực hiện 2 chiều, bao gồm các bản lặp嵌套 và định lượng hóa `im2col`版本
- 计算任意输入尺寸、卷积核大小、填充和步幅组合下输出空间尺寸,并解释公式 `(H - K + 2P) / S + 1`Dựa trên
- 手工设计卷积核 (边缘、模糊、化、Sobel), giải thích tại sao mỗi người tạo ra mô hình kích hoạt tương ứng
- Lập các tập hợp thành bộ sưu tập đặc điểm, mô tả mối quan hệ giữa độ sâu và cảm giác

## 问题(Vấn đề)

Đối với 224x224 hình ảnh RGB sử dụng toàn bộ liên kết tầng, mỗi bộ não cần 224 * 224 * 3 = 150,528 trọng lượng nhập. Chỉ có một chứa 1.000 đơn vị ẩn tầng, đã có 1.5 tỷ tham số, trong thời gian này chưa học được bất kỳ nội dung hữu ích nào.

图像模型 cần hai tính chất:**平移等变性（Translation equivariance）**, tức là nhập bình thường khi xuất bình thường; và**参数共享（Parameter sharing）**, đó là các đặc điểm kiểm tra trên tất cả các vị trí hoạt động.

卷积并不是为深度学习发明的. JPEG 压缩,高斯模糊,边缘检测,以及所有已交付的音频波器, đều dựa vào cùng một运算. 卷积神经网络 (Convolutional Neural Network, CNN) trong năm 2012 đến 2020 đã thống trị ImageNet, vì đối với các giá trị số gần nhau, mô hình tương tự có thể xuất hiện ở bất kỳ vị trí nào,卷积 đã cung cấp những trải nghiệm phù hợp.

## 概念(The Concept)

### Một hạt nhân, trượt)

Hai chiều xoay sử dụng một mô hình trọng lượng nhỏ gọi là hạt nhân xoay (Kernel) hoặc 波器 (Filter) để đưa nó vào và chuyển theo từng vị trí và tính toán từng phần tử nhân với nó.

```mermaid
flowchart LR
    subgraph IN["输入 (H x W)"]
        direction LR
        I1["5 x 5 图像"]
    end
    subgraph K["卷积核 (3 x 3)"]
        K1["学习得到的<br/>权重"]
    end
    subgraph OUT["输出 (H-2 x W-2)"]
        O1["3 x 3 特征图"]
    end
    I1 --> |"滑动卷积核<br/>在每个位置<br/>计算点积"| O1
    K1 --> O1

    style IN fill:#dbeafe,stroke:#2563eb
    style K fill:#fef3c7,stroke:#d97706
    style OUT fill:#dcfce7,stroke:#16a34a
```

Dưới đây là một ví dụ cụ thể về 5x5 输入上使用 3x3 卷积核:

```
输入 X (5 x 5)：               卷积核 W (3 x 3)：

  1  2  0  1  2                   1  0 -1
  0  1  3  1  0                   2  0 -2
  2  1  0  2  1                   1  0 -1
  1  0  2  1  3
  2  1  1  0  1

卷积核遍历每个有效的 3 x 3 窗口。输出 Y 为 3 x 3：

 Y[0,0] = sum( W * X[0:3, 0:3] )
 Y[0,1] = sum( W * X[0:3, 1:4] )
 Y[0,2] = sum( W * X[0:3, 2:5] )
 Y[1,0] = sum( W * X[1:4, 0:3] )
 ... 依此类推
```

Trong công thức này**共享权重、局部性和滑动窗口**Đó là tất cả những ý tưởng cốt lõi.

### 输出尺寸公式 (trình thức kích thước sản xuất)

给定输入空间尺寸 `H`、卷积核大小 `K`、đã điền `P`和步幅 `S`- Có thể là:

```math
H_{\text{out}} = \left\lfloor \frac{H - K + 2P}{S} \right\rfloor + 1
```

Hãy nhớ công thức này. Khi thiết kế mỗi cấu trúc, bạn sẽ tính toán vài lần.

| 场景 | H | K | P | S | H_out |
|----------|---|---|---|---|-------|
| 有效卷积，无填充 | 32 | 3 | 0 | 1 | 30 |
| 同尺寸卷积（保持尺寸） | 32 | 3 | 1 | 1 | 32 |
| 下采样 2 倍 | 32 | 3 | 1 | 2 | 16 |
| 2x2 池化 | 32 | 2 | 0 | 2 | 16 |
| 大感受野 | 32 | 7 | 3 | 2 | 16 |

同尺寸填充同填充同填充是指选择$P$,使 $S = 1$时 $H_{\text{out}} = H$ đối với số lạ$K$, có $P = (K - 1) / 2$Đó là lý do tại sao 3x3 khối lượng hạt nhân chiếm ưu thế: nó vẫn có vị trí trung tâm của số lượng nhỏ nhất khối lượng hạt nhân.

### 填充(Padding)

Khi không lấp đầy, mỗi lần cuộn sẽ thu nhỏ các đặc điểm hình ảnh. Sau khi lắp ráp 20 tầng, 224x224 hình ảnh trở thành 184x184, điều này sẽ làm cho việc tính toán biên giới lãng phí, và làm cho việc kết nối các khoảng cách khác nhau phức tạp hơn.

```
在 5 x 5 输入周围补零（P = 1）：

  0  0  0  0  0  0  0
  0  1  2  0  1  2  0
  0  0  1  3  1  0  0
  0  2  1  0  2  1  0       现在卷积核可以以像素
  0  1  0  2  1  3  0       (0, 0) 为中心，仍然有三行
  0  2  1  1  0  1  0       三列数值可供相乘。
  0  0  0  0  0  0  0
```

Thực tế sẽ gặp phải những mô hình này:`zero`(đối thường thấy)`reflect`(镜像边缘, trong mô hình tạo tránh biên giới cứng)`replicate`(复制边缘)`circular`(环绕, dùng cho các vấn đề xung quanh)

### 步幅(Sự tiến bộ)

步幅是滑动的步长.`stride=1``stride=2`Để giảm kích thước không gian một nửa, là không cần phải có một tầng tích tự do trong CNN.

```
5 x 5 输入、3 x 3 卷积核，步幅为 1：

  起点： (0,0) (0,1) (0,2)        -> 输出行 0
          (1,0) (1,1) (1,2)        -> 输出行 1
          (2,0) (2,1) (2,2)        -> 输出行 2

  输出：3 x 3

相同输入，步幅为 2：

  起点： (0,0) (0,2)              -> 输出行 0
          (2,0) (2,2)              -> 输出行 1

  输出：2 x 2
```

### 多输入通道 (Trong nhiều kênh nhập khẩu)

Thực tế hình ảnh có ba lối đi. Đối với RGB 输入执行 3x3 卷积, thực tế sử dụng là 3x3 x3 体积: mỗi lối đi nhập đối với một 3x3 切片.

```
输入：   (C_in,  H,  W)        3 x 5 x 5
卷积核： (C_in,  K,  K)        3 x 3 x 3（一个卷积核）
输出：   (1,     H', W')       二维特征图

对于产生 C_out 个输出通道的层，堆叠 C_out 个卷积核：

权重：   (C_out, C_in, K, K)   例如 64 x 3 x 3 x 3
输出：   (C_out, H', W')       64 x 3 x 3

参数量：C_out * C_in * K * K + C_out   （+ C_out 表示偏置）
```

Khi lập trình mô hình, bạn cần tính toán dòng cuối. Đối với 3 đường nhập ứng dụng xuất phát là 64 đường 3x3 卷积, số lượng là `64 * 3 * 3 * 3 + 64 = 1,792`, chi phí rất thấp.

### Im2col 技巧(Mối lừa im2col)

嵌套循环易读,但运行缓慢──GPU 适合大型矩阵乘法──技巧是: sẽ nhập mỗi cảm giác trong cửa sổ 展平成一个大矩阵的列,将卷积核展平成一行,整个卷积就变成一个矩阵乘法──

```mermaid
flowchart LR
    X["输入<br/>(C_in, H, W)"] --> IM2COL["im2col<br/>（提取图像块）"]
    IM2COL --> COLS["列矩阵<br/>(C_in * K * K, H_out * W_out)"]
    W["权重<br/>(C_out, C_in, K, K)"] --> FLAT["展平<br/>(C_out, C_in * K * K)"]
    FLAT --> MM["矩阵乘法"]
    COLS --> MM
    MM --> OUT["输出<br/>(C_out, H_out * W_out)<br/>重塑为 (C_out, H_out, W_out)"]

    style X fill:#dbeafe,stroke:#2563eb
    style W fill:#fef3c7,stroke:#d97706
    style OUT fill:#dcfce7,stroke:#16a34a
```

Sự thực hiện của khối lượng trong môi trường sản xuất là một số biến thể của ý tưởng này, thêm vào các kỹ thuật khối lượng dự trữ, ví dụ như khối lượng trực tiếp, Winograd và được sử dụng trong khối lượng hạt nhân lớn.

### 感受野(trang tiếp nhận)

Một 3x3 卷积观察 9 输入像素──堆叠 2 3x3 卷积, các thần kinh ở tầng hai就能观察 5x5 输入像素──三个 3x3 卷积得到 7x7 感受野──一般而言:

```
堆叠 L 层 K x K 卷积（步幅 1）后的 RF = 1 + L * (K - 1)

有步幅时：RF 随各层的步幅呈乘法增长。
```

一路使用3x3在VGG、ResNet和ConvNeXt中奏效的根本原因是两个3x3卷积和一个5x5卷积观察相同的输入区域,但使用更少参数,而且中间多次非线性变化──

```figure
convolution-kernel
```

## 动手实现(Construit It)

### 第 1 步:填充数组(Bước 1: Pad một mảng)

Từ tối thiểu hoạt động cơ bản bắt đầu: viết một hàm trong H x W số xung quanh lấp đầy 0.

```python
import numpy as np

def pad2d(x, p):
    if p == 0:
        return x
    h, w = x.shape[-2:]
    out = np.zeros(x.shape[:-2] + (h + 2 * p, w + 2 * p), dtype=x.dtype)
    out[..., p:p + h, p:p + w] = x
    return out

x = np.arange(9).reshape(3, 3)
print(x)
print()
print(pad2d(x, 1))
```

Sử dụng các kỹ thuật cuối cùng`x.shape[:-2]`, cùng một hàm không cần phải sửa đổi được xử lý `(H, W)``(C, H, W)`Hoặc`(N, C, H, W)`

### 第 2 步: dùng嵌套循环实现二维卷积(Step 2: 2D convolution với vòng tròn tổ)

Đó là sự thực hiện, mặc dù chậm, nhưng có nghĩa rõ ràng.`torch.nn.functional.conv2d`Làm gì đó là chuyện này.

```python
def conv2d_naive(x, w, b=None, stride=1, padding=0):
    c_in, h, w_in = x.shape
    c_out, c_in_w, kh, kw = w.shape
    assert c_in == c_in_w

    x_pad = pad2d(x, padding)
    h_out = (h + 2 * padding - kh) // stride + 1
    w_out = (w_in + 2 * padding - kw) // stride + 1

    out = np.zeros((c_out, h_out, w_out), dtype=np.float32)
    for oc in range(c_out):
        for i in range(h_out):
            for j in range(w_out):
                hs = i * stride
                ws = j * stride
                patch = x_pad[:, hs:hs + kh, ws:ws + kw]
                out[oc, i, j] = np.sum(patch * w[oc])
        if b is not None:
            out[oc] += b[oc]
    return out
```

Chuyện vòng tròn được đặt bốn tầng:输出通道、行、列, cũng như đối với C_in、kh、kw của sự ẩn dụ và 求和── bạn sẽ sử dụng nó như một cơ sở,核对每个更快实现──

### 第 3 步:用手工设计的卷积核验证(Bước 3: Kiểm tra bằng một hạt nhân được thiết kế bằng tay)

构建垂直 Sobel卷积核, sẽ được áp dụng cho hình ảnh tạo ra, quan sát các phản ứng mạnh mẽ ở cạnh垂直.

```python
def synthetic_step_image():
    img = np.zeros((1, 16, 16), dtype=np.float32)
    img[:, :, 8:] = 1.0
    return img

sobel_x = np.array([
    [[-1, 0, 1],
     [-2, 0, 2],
     [-1, 0, 1]]
], dtype=np.float32)[None]

x = synthetic_step_image()
y = conv2d_naive(x, sobel_x, padding=1)
print(y[0].round(1))
```

预期第7列出现较大的正值(亮度从左向右增加),其他位置均为零── 这一次打印就是检查数学实现是否正确的基本测试──

### 第 4 步: im2col(Step 4: im2col)

sẽ chuyển đổi mỗi khối lượng của cửa sổ trong đầu vào thành một hàng của矩阵.`C_in=3, K=3`时, mỗi hàng có 27 个数值.

```python
def im2col(x, kh, kw, stride=1, padding=0):
    c_in, h, w = x.shape
    x_pad = pad2d(x, padding)
    h_out = (h + 2 * padding - kh) // stride + 1
    w_out = (w + 2 * padding - kw) // stride + 1

    cols = np.zeros((c_in * kh * kw, h_out * w_out), dtype=x.dtype)
    col = 0
    for i in range(h_out):
        for j in range(w_out):
            hs = i * stride
            ws = j * stride
            patch = x_pad[:, hs:hs + kh, ws:ws + kw]
            cols[:, col] = patch.reshape(-1)
            col += 1
    return cols, h_out, w_out
```

Trong đó vẫn có một vòng lặp Python, nhưng tính toán chính hiện nay sẽ được hoàn thành bằng phương pháp nhân khối lượng hóa một lần.

### 第 5 步: qua im2col 和矩阵乘法加速卷积(Bước 5: Fast conv qua im2col + matmul)

Sử dụng một lần矩阵乘法 thay thế bốn vòng quay.

```python
def conv2d_im2col(x, w, b=None, stride=1, padding=0):
    c_out, c_in, kh, kw = w.shape
    cols, h_out, w_out = im2col(x, kh, kw, stride, padding)
    w_flat = w.reshape(c_out, -1)
    out = w_flat @ cols
    if b is not None:
        out += b[:, None]
    return out.reshape(c_out, h_out, w_out)
```

Chuyên nghiệm chính xác:运行两种实现并比较.

```python
rng = np.random.default_rng(0)
x = rng.normal(0, 1, (3, 16, 16)).astype(np.float32)
w = rng.normal(0, 1, (8, 3, 3, 3)).astype(np.float32)
b = rng.normal(0, 1, (8,)).astype(np.float32)

y_naive = conv2d_naive(x, w, b, padding=1)
y_im2col = conv2d_im2col(x, w, b, padding=1)

print(f"max abs diff: {np.max(np.abs(y_naive - y_im2col)):.2e}")
```

`max abs diff`应在 `1e-5`左右──差异源于浮点累加顺序, chứ không phải là lỗi của quy trình──

### 第 6 步:一组手工设计的卷积核(Bước 6: Một ngân hàng hạt nhân được thiết kế bằng tay)

Năm bộ máy này cho thấy một lớp tập thể hiện được những gì trước khi tập luyện.

```python
KERNELS = {
    "identity": np.array([[0, 0, 0], [0, 1, 0], [0, 0, 0]], dtype=np.float32),
    "blur_3x3": np.ones((3, 3), dtype=np.float32) / 9.0,
    "sharpen": np.array([[0, -1, 0], [-1, 5, -1], [0, -1, 0]], dtype=np.float32),
    "sobel_x": np.array([[-1, 0, 1], [-2, 0, 2], [-1, 0, 1]], dtype=np.float32),
    "sobel_y": np.array([[-1, -2, -1], [0, 0, 0], [1, 2, 1]], dtype=np.float32),
}

def apply_kernel(img2d, kernel):
    x = img2d[None].astype(np.float32)
    w = kernel[None, None]
    return conv2d_im2col(x, w, padding=1)[0]
```

  波器 làm cho hình ảnh mềm,化波器 tăng cường cạnh,Sobel-x tạo phản ứng mạnh đối với cạnh thẳng đứng,Sobel-y tạo phản ứng mạnh đối với cạnh ngang.

## 实际应用( Sử dụng nó)

PyTorch của `nn.Conv2d`Vì cùng một hoạt động bao phủ tự động nhỏ phân tử (Autograd) ∞CUDA 内核和 cuDNN 优化──形状语义完全一致──

```python
import torch
import torch.nn as nn

conv = nn.Conv2d(in_channels=3, out_channels=64, kernel_size=3, stride=1, padding=1)
print(conv)
print(f"weight shape: {tuple(conv.weight.shape)}   # (C_out, C_in, K, K)")
print(f"bias shape:   {tuple(conv.bias.shape)}")
print(f"param count:  {sum(p.numel() for p in conv.parameters())}")

x = torch.randn(8, 3, 224, 224)
y = conv(x)
print(f"\ninput  shape: {tuple(x.shape)}")
print(f"output shape: {tuple(y.shape)}")
```

- Đưa đi.`padding=1`改为 `padding=0`, Xuất khẩu giảm xuống còn 222x222;`stride=1`改为 `stride=2`,输出降为 112x112── vẫn được sử dụng trên ghi nhớ các công thức──

## 交付成果(Ship It)

本课产 出:

- `outputs/prompt-cnn-architect.md`: Giữ kích thước đầu vào, ngân sách và mục tiêu cảm nhận, thiết kế từng tầng K/S/P  định dạng chính xác `Conv2d`堆叠的提示词──
- `outputs/skill-conv-shape-calculator.md`: từng tầng xuyên qua các quy định mạng, quay lại các mô-đun của các mô-đun hình dạng xuất, cảm nhận và các kỹ năng số lượng.

## 练习(Các bài tập)

1. **（简单）**给定 128x128 灰度输入和 `[Conv3x3(s=1,p=1), Conv3x3(s=2,p=1), Conv3x3(s=1,p=1), Conv3x3(s=2,p=1)]`堆叠, bàn tay tính ra mỗi tầng của kích thước không gian và cảm nhận 野──用包含测试卷积层的 PyTorch `nn.Sequential`验证。
2. **（中等）**扩展 `conv2d_naive`和 `conv2d_im2col`,使其 chấp nhận `groups`参数―― chứng minh `groups=C_in=C_out`能实现 từng đường cong, và参数为 `C * K * K`, chứ không phải `C * C * K * K`
3. **（困难）**viết tay`conv2d_im2col`                                                                                                                                                                                                                                                              `x`和 `w`                                                                                                                                                                                                                                                              `torch.autograd.grad`Đối với các chứng chỉ.`col2im`, nó phải được thêm thêm cửa sổ.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 卷积（Convolution） | “滑动滤波器” | 在每个空间位置使用共享权重的可学习点积；数学上是互相关，但通常称为卷积 |
| 卷积核 / 滤波器（Kernel / filter） | “特征检测器” | 形状为 (C_in, K, K) 的小型权重张量，与输入窗口的点积产生一个输出像素 |
| 步幅（Stride） | “每次跳多远” | 连续两次放置卷积核之间的步长；步幅 2 将每个空间维度减半 |
| 填充（Padding） | “边缘补零” | 在输入周围补充数值，使卷积核能够以边界像素为中心；`same` 填充使输出尺寸等于输入尺寸 |
| 感受野（Receptive field） | “神经元能看到多少” | 给定输出激活所依赖的原始输入区域，随深度和步幅增加而扩大 |
| im2col | “通用矩阵乘法（GEMM）技巧” | 将每个感受野窗口重排成列，使卷积变成一次大型矩阵乘法，是快速卷积内核的核心 |
| 逐通道卷积（Depthwise conv） | “每通道一个卷积核” | 满足 `groups == C_in` 的卷积，每个输出通道只由对应输入通道计算，是 MobileNet 和 ConvNeXt 的基础 |
| 平移等变性（Translation equivariance） | “输入平移，输出也平移” | 输入平移 k 个像素时，输出也平移 k 个像素的性质；共享权重天然带来这一性质 |

## 延伸阅读(Vì tiếp tục đọc)

- [深度学习卷积算术指南（Dumoulin 与 Visin，2016）](https://arxiv.org/abs/1603.07285)Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn: Đơn vị: Đơn: Đơn vị: Đơn vị: Đơn vị: Đơn: Đơn: Đơn: Đơn vị: Đơn vị: Đơn vị: Đơn vị: Đơn: Đơn: Đơn: Đơn:
- [CS231n：用于视觉识别的卷积神经网络](https://cs231n.github.io/convolutional-networks/): 经典讲义,包含最初的 im2col 解释
- [带注释的卷积网络（fast.ai）](https://nbviewer.org/github/fastai/fastbook/blob/master/13_convolutions.ipynb): Từ thủ công vòng积 bước xây dựng bài tập sau bài tập số phân loại máy tính ghi chép
- [CNN 感受野算术（Dang Ha The Hien）](https://distill.pub/2019/computing-receptive-fields/): 论文质量交互讲解感受野计算
