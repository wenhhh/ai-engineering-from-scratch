# 从零实现卷积 (从零实现卷积)

> 卷积是图像滑动的微型全连接层,在每个位置共享相同的权重.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 3（深度学习核心），阶段 4 第 01 课（图像基础）
**Time:** ~75 分钟

## 学习目标 (学习目标)

- 仅使用NumPy 从零实现二维卷积,包括嵌套循环版本和向量化`im2col`版本
- 计算任意输入尺寸,卷积核大小,填充和步幅组合下输出空间尺寸,并解释公式`(H - K + 2P) / S + 1`根据
- 手工设计卷积核 (边缘、模糊、化、Sobel),解释各自为什么产生相应的激活模式
- 积堆积成特征提取器,说明堆积深度与感觉野大小的关系

## 问题问题问题

对于224x224的RGB图像使用全连接层,每个神经元需要224 *224 *3 = 150,528个输入权重.只有一个包含1000个单元的隐藏层,已经有15亿个参数,此时还没有学习任何有用内容.更糟糕的是,这个层不知道左上角和右下角的狗属于相同的模式. 它把每个图像位置视为独立的,而这恰恰违背了图像的特性:把猫平移为三个图像,不应该迫使网络重新学习猫的概念.

图像模型需要两个性质:**平移等变性（Translation equivariance）**输入平移时输出随其平移;以及**参数共享（Parameter sharing）**检测器在所有位置运行. 连接层都没有,卷积则是天然的.

卷积并不是为深度学习而发明的.JPEG 压缩,Photoshop 中高斯模糊,工业视觉中的边缘检测,以及所有已交付的音频波器,都依赖于同一个运算.卷积神经网络 (Convolutional Neural Network,CNN) 在2012年至2020年主导ImageNet,是因为对近距离数值相关的,同一个模式可以出现在任何位置的数据,卷积提供了合适的先验.

## 概念:概念

### 一个滑动的卷积核 (一个核子,滑动)

二维卷积使用一个称为卷积核的小型重量矩阵,让它沿输入滑动,并在每个位置计算每个元素乘积之和.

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

下面是5x5 输入上使用3x3 卷积核的具体示例:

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

这个公式中**共享权重、局部性和滑动窗口**其他工作都是指标和尺寸管理.

### 输出尺寸公式

给定输入空间尺寸`H`卷积核大小`K`填充`P`及步幅`S`其他:

```math
H_{\text{out}} = \left\lfloor \frac{H - K + 2P}{S} \right\rfloor + 1
```

记住这个公式. 设计每一个结构时,你都会计算几十次.

| 场景 | H | K | P | S | H_out |
|----------|---|---|---|---|-------|
| 有效卷积，无填充 | 32 | 3 | 0 | 1 | 30 |
| 同尺寸卷积（保持尺寸） | 32 | 3 | 1 | 1 | 32 |
| 下采样 2 倍 | 32 | 3 | 1 | 2 | 16 |
| 2x2 池化 | 32 | 2 | 0 | 2 | 16 |
| 大感受野 | 32 | 7 | 3 | 2 | 16 |

同尺寸填充同填充$P$让$S = 1$时 时间$H_{\text{out}} = H$对奇数$K$没有$P = (K - 1) / 2$,这是3×3卷积核占主导的原因:它仍然具有中心位置的最小奇数卷积核.

### 填充(接)

没有填充时,每卷积都会缩小图片的特征. 堆积后20层,224x224图片变成184x184,这会浪费边界的计算,并使需要形状匹配的差距连接更复杂.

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

实践中会遇到这些模式:`zero`现在,我们要做什么?`reflect`(镜像边缘,在生成模型中避免硬边界)`replicate`没有任何其他方法.`circular`(环绕,用于环面问题)

### 步幅(步骤)

步幅是滑动的步长.默认值为`stride=1`,我知道.`stride=2`现代架构 (ResNet,ConvNeXt,MobileNet) 在某些位置使用步幅的卷积替代最大的池化.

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

### 多输入通道 (多输入通道)

真实图像有三个通道. 对RGB输入执行3x3卷积,实际使用的是3x3x3的体积:每个输入通道对应一个3x3切片. 在每个空间位置,对三个切片的全部元素相乘并求和,再加上偏置.

```
输入：   (C_in,  H,  W)        3 x 5 x 5
卷积核： (C_in,  K,  K)        3 x 3 x 3（一个卷积核）
输出：   (1,     H', W')       二维特征图

对于产生 C_out 个输出通道的层，堆叠 C_out 个卷积核：

权重：   (C_out, C_in, K, K)   例如 64 x 3 x 3 x 3
输出：   (C_out, H', W')       64 x 3 x 3

参数量：C_out * C_in * K * K + C_out   （+ C_out 表示偏置）
```

规划模型时,你需要计算最后一行.对三通道输入应用输出为64通道的3x3卷积,参数为`64 * 3 * 3 * 3 + 64 = 1,792`价格很低.

### ,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,,

嵌套循环易读,但运行缓慢――GPU 适合大型矩阵乘法――技巧是:将输入的每个感受野窗展平成一个大矩阵的一列,将卷积核展平成一行,整个卷积就变成一次矩阵乘法――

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

积实现是这种思路的某种变体,再加上缓存分块技巧,例如直接卷积、温格拉德 和用于大卷积核的快速里叶变换卷积;;FFT conv) ;;理解 im2col,就理解核心──

### 感受野(接收场)

一个3x3卷积观察9个输入像素――堆叠两个3x3卷积,第二层神经元就能观察5x5输入像素――三个3x3卷积得到7x7感受野――一般而言:

```
堆叠 L 层 K x K 卷积（步幅 1）后的 RF = 1 + L * (K - 1)

有步幅时：RF 随各层的步幅呈乘法增长。
```

一路使用3x3在VGG、ResNet和ConvNeXt中奏效的根本原因是两个3x3卷积和一个5x5卷积观察相同的输入区域,但使用更少的参数,而且中间多次非线性变化.

```figure
convolution-kernel
```

## 动手实现(建立它)

### 第1步:填充数组(第一步:一组)

从最小的基本操作开始:编写一个在 H x W 数组周围填写零的函数.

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

利用最后轴的技巧`x.shape[:-2]`没有任何修改的函数可以处理`(H, W)`,我知道.`(C, H, W)`或`(N, C, H, W)`,我知道.

### 第2步:用嵌套循环实现二维卷积(步骤2: 2D卷积与嵌套循环)

虽然慢,但含义明确.`torch.nn.functional.conv2d`做就是这个事.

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

通过四层嵌套循环:输出通道、行、列,以及对C_in、kh、kw的隐式求和和.

### 第3步:用手工设计的卷积核验证(步骤3:用手工设计的内核验证)

构建垂直固核卷积核,将其应用于合成阶跃图像,观察垂直边缘处的强响应.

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

预期第7列出现更大的正值 (度从左向右增加),其他位置均为零.

### 第4步:im2col(步骤4:im2col)

将输入中每个卷积核小的窗口转换为矩阵的一列.`C_in=3, K=3`时,每列有27个数值.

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

现在还存在Python循环,但主要计算将由一次向量化矩阵乘法完成.

### 第5步:通过im2col 和矩阵乘法加速卷积(步骤5:通过im2col + matmul快速卷积)

用一次矩阵乘法替代四重循环.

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

正确性检查:运行两种实现并比较.

```python
rng = np.random.default_rng(0)
x = rng.normal(0, 1, (3, 16, 16)).astype(np.float32)
w = rng.normal(0, 1, (8, 3, 3, 3)).astype(np.float32)
b = rng.normal(0, 1, (8,)).astype(np.float32)

y_naive = conv2d_naive(x, w, b, padding=1)
y_im2col = conv2d_im2col(x, w, b, padding=1)

print(f"max abs diff: {np.max(np.abs(y_naive - y_im2col)):.2e}")
```

`max abs diff`应在`1e-5`左右──差异源于浮点累加序列,而不是程序错误──

### 第6步:一组手工设计的卷积核 (第6步:手工设计的核库)

这五个波器显示了训练前单个卷积层能表现出来的东西.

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

适用于任意灰度图像时,模糊波器使图像柔和,化波器增强边缘,Sobel-x对垂直边缘产生强烈反应,Sobel-y对水平边缘产生强烈反应──这些正是 AlexNet 和 VGG 中训练后的*第一层*卷积最终学到的模式,因为无论后续任务是什么,好的图像模型都需要边缘和斑点检测器──

## 实际应用 (使用它)

皮托尔奇的`nn.Conv2d`为同样的操作封装了自动微分(Autograd) 、CUDA 内核和 cuDNN 优化──形状语义完全一致──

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

让我`padding=1`改为`padding=0`输出降为222x222;把 `stride=1`改为`stride=2`输出降至112×112──使用的仍然是上面记住的公式──

## 交付成果(发送它)

本课产出:

- `outputs/prompt-cnn-architect.md`给定输入尺寸,参数预算和目标感受野,设计层次K/S/P配置正确`Conv2d`堆叠的提示词――
- `outputs/skill-conv-shape-calculator.md`通过网络规格,返回每个模块的输出形状、感受野和参数技能.

## 练习(练习)

1. **（简单）**给定 128x128 灰度输入和`[Conv3x3(s=1,p=1), Conv3x3(s=2,p=1), Conv3x3(s=1,p=1), Conv3x3(s=2,p=1)]`堆叠,手数每层的输出空间尺寸和感受野──用包含测试卷积层的 PyTorch `nn.Sequential`验证.
2. **（中等）**扩展`conv2d_naive`和 `conv2d_im2col`让它接受`groups`参数――证明`groups=C_in=C_out`能实现每通道卷积,且参数为`C * K * K`而不是`C * C * K * K`,我知道.
3. **（困难）**写字`conv2d_im2col`转向传播:给定输出梯度,计算`x`和 `w`梯度──在相同的输入和权重上,与`torch.autograd.grad`对于比较证据.`col2im`必须加重窗户.

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [深度学习卷积算术指南（Dumoulin 与 Visin，2016）](https://arxiv.org/abs/1603.07285)填充,步幅和空洞卷积的权威图解,各种课程常常借这些图
- [CS231n：用于视觉识别的卷积神经网络](https://cs231n.github.io/convolutional-networks/)经典讲义,包含最初的 im2col 解释
- [带注释的卷积网络（fast.ai）](https://nbviewer.org/github/fastai/fastbook/blob/master/13_convolutions.ipynb)编程:从手工卷积一步构建训练后的数字分类器笔记本
- [CNN 感受野算术（Dang Ha The Hien）](https://distill.pub/2019/computing-receptive-fields/)论文质量交互讲解感受野计算
