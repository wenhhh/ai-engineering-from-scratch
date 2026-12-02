# From零实现卷积 (Sırftan dönüştürülmüştür)

> 卷积 (卷积) resim boyunca hareket eden, her konumdaki aynı grup ağırlığı paylaşan, küçük bir bütün bağlantı katmanıdır.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 3（深度学习核心），阶段 4 第 01 课（图像基础）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

-  Sadece NumPy ile sıfırdan gerçekleşen iki boyutlu bir kitle, içinde gömülü döngülü sürüm ve `im2col`版本
- 計算任意输入尺寸、卷积核大小、填充和步幅组合下输出空间尺寸,并解释公式 `(H - K + 2P) / S + 1`Bu nedenle
- Hand工设计卷积核 ([[边缘]],模糊、化、Sobel), neden karşılıklı aktivasyon modüllerini oluşturduğunu açıklayın
- Buğdayı bir özellik çekicisi olarak toplamak, derinlik ve duygular arasındaki ilişkiyi açıklamak

## 问题(Problem)

224x224'in RGB resmini kullanmak için tüm bağlantı katmanları kullanılır, her sinir 224 * 224 * 3 = 150,528 ısı girme ağırlığı gerekir. Sadece bir tane 1.000 ısı birimleri içeren gizli katman var, zaten 1.5 milyar parametresi var, bu sırada henüz herhangi bir yararlı içeriği öğrenmemişlerdir. Daha da kötüsü, bu katman sol üst ve sağ alt köşelerindeki köpeklerin aynı bir modyeye ait olduğunu bilmiyor. Bu katmanların konumunu bağımsız olarak görüyor, bu da resmin özelliklerine aykırı: kedileri düzleştirmek, ağları kedilerin kavramını yeniden öğrenmeye zorlamamalıdır.

图像模型 iki niteliği gerektirir:**平移等变性（Translation equivariance）**, yani giriş düzleminde çıkış düzleminde; ve**参数共享（Parameter sharing）**, yani aynı özellikli denetçi tüm konumlarda çalışır.

卷积并不是为深度学习发明的──JPEG 压缩、Photoshop'taki高斯模糊、工业视觉中的边缘检测,以及所有已交付的音频波器,都依赖于同一个运算──卷积神经网络 (Convolutional Neural Network,CNN) 2012-2020 yılları arasında ImageNet'i yönlendirdi, çünkü komşu sayısal değerlerle ilgili、 aynı model herhangi bir konumdaki verilerde ortaya çıkabilir,卷积 uygun bir ön deneyimi sağladı──

## 概念(Konsep)

### Bir tane çekirdek, kaydır)

İki boyut bir yuvarlak çekirdeği olarak adlandırılan bir küçük ağırlık matçını kullanır ve bu yuvarlak çekirdeği veya filtreyi kullanarak, onu giriş yoluyla kaydırır ve her konumda her elementin çarpı ve çarpı olarak hesaplanır.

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

Aşağıda 5x5 输入上使用 3x3 卷积核の具体例 (do not fill, step size size 1):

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

Bu formülün içinde**共享权重、局部性和滑动窗口**İşte tüm temel fikirler. Geri kalan işler de indeks ve boyut yönetimi.

### 输出尺寸公式 (İçlem boyutu formülü)

给定输入空间尺寸 `H`、卷积核大小 `K`、 doldur `P`           `S`- ...

```math
H_{\text{out}} = \left\lfloor \frac{H - K + 2P}{S} \right\rfloor + 1
```

Bu formülü hatırla. Her yapı tasarlandığında, bir kaç kez hesaplayacaksın.

| 场景 | H | K | P | S | H_out |
|----------|---|---|---|---|-------|
| 有效卷积，无填充 | 32 | 3 | 0 | 1 | 30 |
| 同尺寸卷积（保持尺寸） | 32 | 3 | 1 | 1 | 32 |
| 下采样 2 倍 | 32 | 3 | 1 | 2 | 16 |
| 2x2 池化 | 32 | 2 | 0 | 2 | 16 |
| 大感受野 | 32 | 7 | 3 | 2 | 16 |

同尺寸填充(aynı doldurma) 是指选择 $P$,使 $S = 1$时  $H_{\text{out}} = H$                                                                                                                                                                                                                                                              $K$- Evet .$P = (K - 1) / 2$3x3 卷积核占主导的原因: 3x3 卷积核占主导的原因: 3x3 卷积核占主导的原因: 3x3 卷积核占主导的原因: 3x3 卷积核占主导的原因: 3x3 卷积核占主导的原因: 3x3 卷积核占主导的原因: 3x3 卷积核占主导的原因: 3x3 卷积核占主导的原因: 3x3 卷积核占主导的原因: 3x3 卷积核占主导的原因: 3x3 卷积核占主导的原因: 3x3x3 卷积核占主导的原因: 3x3x3 卷积核占主导的原因: 3x3x3 卷积核占主导的原因: 

### 填充(Padding)

 doldurulmadan, her bir yuvarlak küçük bir özellik çizgisine dönüşür. 20 kat sonra 224x224 resim 184x184'e dönüşür. Bu da sınırların hesaplanmasını boşa çıkarır ve şekil uyumluluk gereksinimlerini daha karmaşık hale getirir.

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

实践中会遇到这些模式:`zero`(En sık görülen)`reflect`(mirz gibi, doğurma modelinde sert sınırları kaçınmak)`replicate`(Küpleme Kenarında)`circular`(Arap, çevre sorunları için kullanılır)

### 步幅(Adım)

步幅是滑的步长──默认值为 `stride=1`- Evet.`stride=2`Cennet boyutunu yarıya indirmek, CNN'de bağımsız bir dilimlik aşamasının gereksiz olduğu klasik bir yöntemdir.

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

### 多输入通道 (çoklu giriş kanalı)

Gerçek görüntü üç yol vardır. RGB için 3x3 卷积, gerçekte 3x3 卷积 kullanılır.

```
输入：   (C_in,  H,  W)        3 x 5 x 5
卷积核： (C_in,  K,  K)        3 x 3 x 3（一个卷积核）
输出：   (1,     H', W')       二维特征图

对于产生 C_out 个输出通道的层，堆叠 C_out 个卷积核：

权重：   (C_out, C_in, K, K)   例如 64 x 3 x 3 x 3
输出：   (C_out, H', W')       64 x 3 x 3

参数量：C_out * C_in * K * K + C_out   （+ C_out 表示偏置）
```

规划模型时,你需要计算最后一行――对三通道输入应用输出为64通道的3x3卷积,参数为`64 * 3 * 3 * 3 + 64 = 1,792`Çok düşük.

### İm2col 技巧(İm2col hilesi)

嵌套循环易读,但运行缓慢──GPU 适合大型矩阵乘法──技巧是: 输入的每个感受野窗口展平成大矩阵的一列, 卷积核展平成一行,整个卷积就变成一次矩阵乘法──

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

Üretim ortamındaki devrim gerçekleştirilmesi, bu düşüncenin bir çeşit değişikliği, tekrar birleştirilmesinde, doğrudan devrim, Winograd ve büyük devrim nükleerinde hızlı hızla 里叶变换卷积的 (FFT) ︎ anlamında, ︎ anlamında, ︎ anlamında.

### 感受野(Receptive alan)

Bir 3x3 卷积观察 9 输入像素──堆叠两个 3x3 卷积, ikinci kattaki sinirler 5x5 输入像素──三个 3x3 卷积得到7x7 感受野──一般而言:

```
堆叠 L 层 K x K 卷积（步幅 1）后的 RF = 1 + L * (K - 1)

有步幅时：RF 随各层的步幅呈乘法增长。
```

一路使用3x3在VGG、ResNet 和ConvNeXt 中奏效的根本原因,是两个3x3卷积与一个5x5卷积观察相同的输入区域,但使用更少参数,而且中间多次非线性变化──

```figure
convolution-kernel
```

## 动手实现(Build It)

### 第 1 步:填充数组(Adım 1: Array'ı kapat)

En küçük temel işlemden başlayarak: H x W sayılarının etrafında sıfır doldurulan bir işlevi yazmak.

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

Sonraki ayının tekniklerini kullan `x.shape[:-2]`, aynı işlevi değiştirmek gerekmez`(H, W)`- Evet.`(C, H, W)`Ya da`(N, C, H, W)`- Evet.

### 第 2 步:嵌套循环实现二维卷积(Adım 2: 2D konvulsiyon yuvalarla)

Bu, yavaş ama anlamı açık bir şekilde gerçekleşen bir referans.`torch.nn.functional.conv2d`Yapmak işte bu.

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

Dört katlı yerleşim döngüsü: Output通道、行、列, ve C_in、kh、kw'un gizli çağrısı ve çağrısı.

### 第 3 步:用手工设计的卷积核验证(Adım 3: El tarafından tasarlanmış bir çekirdekle doğrulayın)

                                                                                                                                                                                                                                                              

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

预期第7 列出现较大的正值(亮度从左向右增加),其他位置均为零──

### 第 4 步:im2col(Adım 4:im2col)

Girişlerdeki her bir bölümün büyüklüğündeki pencereleri bir sıraya dönüştürülecek.`C_in=3, K=3`时, her sırada 27 sayı vardır.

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

Python döngüsü hala var, ama şimdi yapılan hesaplamalar bir kez ölçülü bir metron çarpımı ile tamamlanacak.

### 第 5 步: im2col ile beraber矩阵乘法加速卷积 (Adım 5: Im2col + matmul ile hızlı bir şekilde dönüştürülür)

Bir kez dört döngüye dönüştürmek için bir matraj çarpma biçimi kullanın.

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

Doğruluk kontrolü: iki çeşit gerçekleştirme ve karşılaştırma

```python
rng = np.random.default_rng(0)
x = rng.normal(0, 1, (3, 16, 16)).astype(np.float32)
w = rng.normal(0, 1, (8, 3, 3, 3)).astype(np.float32)
b = rng.normal(0, 1, (8,)).astype(np.float32)

y_naive = conv2d_naive(x, w, b, padding=1)
y_im2col = conv2d_im2col(x, w, b, padding=1)

print(f"max abs diff: {np.max(np.abs(y_naive - y_im2col)):.2e}")
```

`max abs diff`应在 `1e-5`左右──差异源于浮点累加顺序,而不是程序错误──

### 第 6 步:一组手工设计的卷积核(Adım 6: El tasarımı çekirdekler bankası)

Bu beş 波器, tek bir 卷积层'ın antrenman öncesi ne yapabileceğini göstermiştir.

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

 波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊波器 模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊模糊

## 实际应用(Use It)

PyTorch'in `nn.Conv2d`Aynı işlevi için otomatik olarak kısaltılmıştır.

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

- Ne ?`padding=1`改为 `padding=0`, Output Ridge: 222x222;`stride=1`改为 `stride=2`, Output Reduce = 112x112;; kullanımı hâlâ yukarıda yazılmış formüllerdadır;;

## 交付成果(Gemiş Yap)

本课产 出:

- `outputs/prompt-cnn-architect.md`: belirlenmiş giriş boyutu, parametre bütçesi ve hedef alanı, tasarım aşama aşama K/S/P  doğru yapılandırma `Conv2d`堆叠的提示词──
- `outputs/skill-conv-shape-calculator.md`: Bir kat olarak ağ düzenlerini, her modülün çıkış şeklini, duygular ve parametre becerilerini geri döndürmek.

## 练习(Eğitimler)

1. **（简单）**给定 128x128 灰度输入和 `[Conv3x3(s=1,p=1), Conv3x3(s=2,p=1), Conv3x3(s=1,p=1), Conv3x3(s=2,p=1)]`堆叠,手数各层的输出空间尺寸和感受野──用包含测试卷积层的 PyTorch `nn.Sequential`验证。
2. **（中等）**扩展 `conv2d_naive`和 `conv2d_im2col`,使其接受 `groups`参数。 kanıt `groups=C_in=C_out`能实现逐通道卷积,且参数为 `C * K * K`- Hayır .`C * C * K * K`- Evet.
3. **（困难）**Çizgi`conv2d_im2col`Çeviri:                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `x`和 `w`∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞`torch.autograd.grad`Test için önemli teknikler:`col2im`, o pencerenin üstüne yüklenmesi gerekiyor.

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

## 延伸阅读(Daha Fazla Okumak)

- [深度学习卷积算术指南（Dumoulin 与 Visin，2016）](https://arxiv.org/abs/1603.07285)Bu tablolar her türlü ders için sıklıkla kullanılır.
- [CS231n：用于视觉识别的卷积神经网络](https://cs231n.github.io/convolutional-networks/)Klasik anlatım, içerir ilk im2col  açıklama
- [带注释的卷积网络（fast.ai）](https://nbviewer.org/github/fastai/fastbook/blob/master/13_convolutions.ipynb): Handjob Volumes Step by Step Yapım Eğitim sonrası dijital sınıflandırma makinesi notu
- [CNN 感受野算术（Dang Ha The Hien）](https://distill.pub/2019/computing-receptive-fields/): E论文质量交互讲解感受野计算
