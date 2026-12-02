# Üç boyutlu görüntü: nokta ve nefronlar

> Üç boyutlu görsel iki tür biçim vardır. Nokta bulut sensörün orijinal çıkışıdır.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 1 第 12 课（张量运算）
**Time:** 约 45 分钟

## 学习目标(Eğitim hedefleri)

- 区分显式三维表示 (点云、网格、体素) ile隐式三维表示 (有符号距离场、神经辐射场), kendi uygun durumlarını anlamak
- PointNet'in tanımlama fonksiyon tekniklerini anlamak, sinir ağının düzensiz nokta topluluklarına karşı değişkenliği nasıl sağladığını açıklamak
- Nörolojik radyasyon alanının ön yönü: ışık atışı, vücut                                                                                                                                                                                                                                                       
- Kullanım`nerfstudio`Ya da`instant-ngp`, küçük bir miktarda bir görüntüden , önceden eğitim modeline dayalı üç boyutlu yeniden inşaat için

## 问题(Problem)

 相机产生二维图像──激光雷达(Light Detection and Ranging,LIDAR)产生一组无序三维点──运动恢复结构(Struktur from Motion) 流水线产生稀疏三维关键点云──神经辐射场(Neural Radiance Field,NeRF)

Üç boyutlu görüntülerin önemini anlamak, neredeyse tüm yüksek değerli makinelerin görevlerinin üç boyutta çalışmasıdır: Çekim, Korunma, Yolculuk, Geliştirilmiş Gerçeklik, AR) örtü, üç boyutlu içerik toplama. Sadece iki boyutlu görüntülerin görsel mühendislerinin AR / sanal gerçeklik, VR) içeriği, makineler, otomatik sürücü teknolojisi, ve emlak veya inşaatdaki NeRF üç boyutlu yeniden inşaat dahil olmak üzere en hızlı büyüyen alanlara girmelerinin zor olduğunu anlamak.

两类表示因不同原因占主导地位──点云是传感器直接提供的数据;NeRF 及其后续方法(三维高斯、神经有符号距离场) 则让神经网络学习场景后得到的表示──

## 概念(Konsep)

### 点云(Bek bulutları)

- Evet .$\mathbb{R}^3$İçeride$N$个点构成的无序集合,每个点还可附带特征,如颜色,强度,法向量──

```
cloud = [
  (x1, y1, z1, r1, g1, b1),
  (x2, y2, z2, r2, g2, b2),
  ...
  (xN, yN, zN, rN, gN, bN),
]
```

没有网格,也没有连接关系―― iki özellik sinir ağına zorluk getirir:

- **置换不变性（Permutation invariance）**Çıkışın sırasından bağımsız olamaz.
- **可变点数 N（Variable N）**Aynı model farklı küçük noktaları ele almalıdır.

PointNet ((Qi 等,2017) iki şeyi bir düşünce yoluyla çözmüştür: her noktayı uygulama paylaşımlı çok katlı algılama makinesi için ((Multilayer Perceptron,MLP), yeniden adlandırılan işlevi için kullanılmıştır (((maksimum birikim) birleştirme için. Sonuç, bir dizi ile ilişkisi olmayan sabit büyüklükteki bir vektördür.

```math
f(P) = \max_{p \in P} \mathop{\mathrm{MLP}}(p)
```

İşte PointNet'in tüm merkezi. Örneğin PointNet++、Point Transformer gibi daha derin değişimler, katmanlı bir şekilde toplanmayı ve yerel birleştirmeyi arttırdı, ancak işlevi teknikleri değişmedi.

### PointNet 架构(PointNet mimarisi)

```mermaid
flowchart LR
    PTS["N 个点<br/>(x, y, z)"] --> MLP1["共享 MLP<br/>(64, 64)"]
    MLP1 --> MLP2["共享 MLP<br/>(64, 128, 1024)"]
    MLP2 --> MAX["最大池化<br/>（对称）"]
    MAX --> FEAT["全局特征<br/>(1024,)"]
    FEAT --> FC["MLP 分类器"]
    FC --> CLS["类别未归一化得分"]

    style MLP1 fill:#dbeafe,stroke:#2563eb
    style MAX fill:#fef3c7,stroke:#d97706
    style CLS fill:#dcfce7,stroke:#16a34a
```

 Paylaşılan MLP ifade eder aynı MLP  bağımsız işlem her noktaya  Efektisizliği artırmak için, kullanılabilir nokta boyutunun 1x1 卷积实现

### 神经辐射场 (Nöral Radyans Alanları, NeRF)

NeRF(Mildenhall等,2020) 能否 from N 张照片重建三维场景,并用一个本身就是场景的神经网络回答──网络将 `(x, y, z, viewing_direction)`映射为`(density, colour)`染新视角, ağın ışın atışını gerçekleştirmek için yapılan döngüdür.

```
NeRF MLP:  (x, y, z, theta, phi) -> (sigma, r, g, b)

渲染新视角的像素 (u, v)：
  1. 从相机经过像素 (u, v) 投射一条光线
  2. 沿光线在距离 t_1, t_2, ..., t_N 处采样
  3. 在每个点查询 MLP
  4. 按 (1 - exp(-sigma * dt)) 加权合成颜色
  5. 总和即渲染像素的颜色
```

失误函数 损失相对 染像素与训练照片中的真值像素──反向传播穿过染步骤,更新 MLP──没有三维真值,也没有显式几何;场景存储在 MLP 权重中──

### NeRF 中的位置编码(NeRF'de konum kodlaması)

Doğrudan giriş`(x, y, z)`Normal MLP 无法表示高频细节,因为 MLP 在频谱上偏向低频――NeRF 在输入 MLP 前,将每个坐标编码为里叶特征 (Fourier Feature) 量来解决这个问题:

```math
\gamma(p) = \left(\sin(2^0 \pi p), \cos(2^0 \pi p), \sin(2^1 \pi p), \cos(2^1 \pi p), \ldots\right)
```

En fazla kullanımı$L=10$个频率级级―― Transformer 处理位置 的技巧相同,也将再次出现扩散模型的时间条件中;;第十课)――缺少它,NeRF'in sonuçları ise bulanık olacaktır――

### 体染(Köplü gösterim)

```math
\begin{aligned}
C(r) &= \sum_i T_i \left(1 - \exp(-\sigma_i \delta_i)\right) c_i \\[4pt]
T_i &= \exp\left(-\sum_{j<i} \sigma_j \delta_j\right) \\
\delta_i &= t_{i+1} - t_i
\end{aligned}
```

`T_i`                                                                                                                                                                                                                                                              $i$- Evet.`(1 - exp(-sigma_i * delta_i))`Evet .$i$Açıklama yokluğu.`c_i`Renkler. Son görünümler ışığın üzerinde artışlar.

### NeRF'lerin yerini ne aldı)

純 NeRF 訓練緩慢,需要数小時; 染染也慢,每张图像需要数秒──后续演进如下:

- **Instant-NGP**(2022):MLP'nin konumunu değiştirmek için hash-grid kodlaması kullanmak, birkaç saniye içinde eğitim tamamlanmak.
- **Mip-NeRF 360**Bu nedenle, bu durumun bir parçası olarak,
- **三维高斯泼溅（3D Gaussian Splatting）**(2023): Millionalarca üç boyutlu bir masa alanı, birkaç dakikada bir tren, gerçek zamanlı bir masa alanı, mevcut üretim standart programıdır.

2026 yılında neredeyse tüm gerçek NeRF ürünlerinin kullanımı aslında üç yönlüdür, ancak anlayış çerçevesinin hala NeRF olması gerekir.

### 数据集与基准(Bilgi kümeleri ve referans değerleri)

- **ShapeNet**:将三维计算机辅助设计 (CAD) modelleri
- **ScanNet**:: bölünmüş gerçek oda içi tarama için kullanılır
- **KITTI**: Otomatik sürücü için dışarıdan kameralı ızgarayı kullanmak
- **NeRF Synthetic**- Ne ?**Blended MVS**: görsel birleştirme için kullanılan带位姿图像数据集──
- **Mip-NeRF 360**Görevi: 无界真实场景──

```figure
nerf-rays
```

## 动手构建(Build It)

### 第 1 步:PointNet 分类器(Adım 1: PointNet sınıflandırıcısı)

```python
import torch
import torch.nn as nn

class PointNet(nn.Module):
    def __init__(self, num_classes=10):
        super().__init__()
        self.mlp1 = nn.Sequential(
            nn.Conv1d(3, 64, 1),    nn.BatchNorm1d(64),   nn.ReLU(inplace=True),
            nn.Conv1d(64, 64, 1),   nn.BatchNorm1d(64),   nn.ReLU(inplace=True),
        )
        self.mlp2 = nn.Sequential(
            nn.Conv1d(64, 128, 1),  nn.BatchNorm1d(128),  nn.ReLU(inplace=True),
            nn.Conv1d(128, 1024, 1), nn.BatchNorm1d(1024), nn.ReLU(inplace=True),
        )
        self.head = nn.Sequential(
            nn.Linear(1024, 512),   nn.BatchNorm1d(512),  nn.ReLU(inplace=True),
            nn.Dropout(0.3),
            nn.Linear(512, 256),    nn.BatchNorm1d(256),  nn.ReLU(inplace=True),
            nn.Dropout(0.3),
            nn.Linear(256, num_classes),
        )

    def forward(self, x):
        # x: (N, 3, num_points) — transposed for Conv1d
        x = self.mlp1(x)
        x = self.mlp2(x)
        x = torch.max(x, dim=-1)[0]       # (N, 1024)
        return self.head(x)

pts = torch.randn(4, 3, 1024)
net = PointNet(num_classes=10)
print(f"output: {net(pts).shape}")
print(f"params: {sum(p.numel() for p in net.parameters()):,}")
```

≈ 1.6M 参数, her noktada 1,024 个点

### 第 2 步:位置编码(Adım 2: Pozisyonel kodlama)

```python
def positional_encoding(x, L=10):
    """
    x: (..., D) -> (..., D * 2 * L)
    """
    freqs = 2.0 ** torch.arange(L, dtype=x.dtype, device=x.device)
    args = x.unsqueeze(-1) * freqs * 3.141592653589793
    sinc = torch.cat([args.sin(), args.cos()], dim=-1)
    return sinc.reshape(*x.shape[:-1], -1)

x = torch.randn(5, 3)
y = positional_encoding(x, L=10)
print(f"input:  {x.shape}")
print(f"encoded: {y.shape}     # (5, 60)")
```

- Yukarı .`2^l * pi`Bu yüzden, bu kadar çok şey var.

### 第 3 步:微型 NeRF MLP(Adım 3: Küçük NeRF MLP)

```python
class TinyNeRF(nn.Module):
    def __init__(self, L_pos=10, L_dir=4, hidden=128):
        super().__init__()
        self.L_pos = L_pos
        self.L_dir = L_dir
        pos_dim = 3 * 2 * L_pos
        dir_dim = 3 * 2 * L_dir
        self.trunk = nn.Sequential(
            nn.Linear(pos_dim, hidden), nn.ReLU(inplace=True),
            nn.Linear(hidden, hidden),  nn.ReLU(inplace=True),
            nn.Linear(hidden, hidden),  nn.ReLU(inplace=True),
            nn.Linear(hidden, hidden),  nn.ReLU(inplace=True),
        )
        self.sigma = nn.Linear(hidden, 1)
        self.color = nn.Sequential(
            nn.Linear(hidden + dir_dim, hidden // 2), nn.ReLU(inplace=True),
            nn.Linear(hidden // 2, 3), nn.Sigmoid(),
        )

    def forward(self, x, d):
        x_enc = positional_encoding(x, self.L_pos)
        d_enc = positional_encoding(d, self.L_dir)
        h = self.trunk(x_enc)
        sigma = torch.relu(self.sigma(h)).squeeze(-1)
        rgb = self.color(torch.cat([h, d_enc], dim=-1))
        return sigma, rgb

nerf = TinyNeRF()
x = torch.randn(128, 3)
d = torch.randn(128, 3)
s, c = nerf(x, d)
print(f"sigma: {s.shape}   rgb: {c.shape}")
```

İlk NeRF'ye kıyasla, iki 8 derinlikten MLP'nin başlıca kısmını içerir.

### 第 4 步:沿光线进行体染(Adım 4: Bir ışın boyunca boyutsal görüntüleme)

```python
def volumetric_render(sigma, rgb, t_vals):
    """
    sigma: (..., N_samples)
    rgb:   (..., N_samples, 3)
    t_vals: (N_samples,) distances along the ray
    """
    delta = torch.cat([t_vals[1:] - t_vals[:-1], torch.full_like(t_vals[:1], 1e10)])
    alpha = 1.0 - torch.exp(-sigma * delta)
    trans = torch.cumprod(torch.cat([torch.ones_like(alpha[..., :1]), 1.0 - alpha + 1e-10], dim=-1), dim=-1)[..., :-1]
    weights = alpha * trans
    rendered = (weights.unsqueeze(-1) * rgb).sum(dim=-2)
    depth = (weights * t_vals).sum(dim=-1)
    return rendered, depth, weights


N = 64
t_vals = torch.linspace(2.0, 6.0, N)
sigma = torch.rand(N) * 0.5
rgb = torch.rand(N, 3)
rendered, depth, weights = volumetric_render(sigma, rgb, t_vals)
print(f"rendered colour: {rendered.tolist()}")
print(f"depth:           {depth.item():.2f}")
```

Bir ışık 、64 个样点,合成一个RGB 像素和一个深度值.

## 实际使用(Yapın)

实际工作可使用:

- `nerfstudio`(Tancik 等): 当前 NeRF / Instant-NGP / 高斯 的参考库,提供命令行与网页查看器──
- `pytorch3d`(Meta): 可微染、点云工具和网格操作。
- `open3d`:点云处理、配准和可视化──

Çeviri sırasında, üç boyutlu bir enerji sistemi tamamen saf nefrayı değiştirmiştir.

## 交付成果(Gemiş Yap)

本课产 出:

- `outputs/prompt-3d-task-router.md`Görev ve giriş verilerine göre seçimler:
- `outputs/skill-point-cloud-loader.md`:为 .ply / .pcd / .xyz 文件编写 PyTorch `Dataset`Bu, birleştirme, merkezileştirme ve noktalama becerileri.

## 练习(Eğitimler)

1. **（简单）**展示 PointNet'in değişmezliği:将同一点云运行两次,其中一次打乱点的顺序――验证除浮点误差外,输出完全相同――
2. **（中等）**实现最小光生成函数, given given given image position, for H x W 图像的每个像素生成光源点和方向──
3. **（困难）**Renkli katmanlı 染视图'nun sentez veri kümesi kullanın TinyNeRF, veri, küçük 染 veya basit ışık takipçisi tarafından üretilir.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 点云（Point cloud） | “激光雷达的三维点” | 无序的 (x, y, z) 集合，每点可附带特征 |
| PointNet | “首个处理点云的神经网络” | 逐点共享 MLP 加对称的最大池化，结构上保证置换不变性 |
| 神经辐射场（NeRF） | “MLP 就是场景” | 将 (x, y, z, dir) 映射到 (density, colour) 的网络，通过光线投射渲染 |
| 位置编码（Positional encoding） | “傅里叶特征” | 将每个坐标编码为多个频率的 sin/cos，克服 MLP 的低频偏置 |
| 体渲染（Volumetric rendering） | “光线积分” | 使用透射率与 alpha，将沿光线的样本合成为单个像素 |
| Instant-NGP | “哈希网格 NeRF” | 用多分辨率哈希网格替换 NeRF 的坐标 MLP，速度快 100-1000 倍 |
| 三维高斯泼溅（3D Gaussian splatting） | “数百万个高斯” | 场景等于三维高斯集合，实时渲染、数分钟训练 |
| 有符号距离场（Signed Distance Field，SDF） | “带符号的距离场” | 返回到最近表面有符号距离的函数，是另一类隐式表示 |

## 延伸阅读(Daha Fazla Okumak)

- [PointNet（Qi 等，2017）](https://arxiv.org/abs/1612.00593): değişmeyen seksli bir sınıflandırma makinesi
- [NeRF（Mildenhall 等，2020）](https://arxiv.org/abs/2003.08934)Fotoğrafı yeniden inşa etmek için çevri:将照片三维重建转化为神经网络问题论文
- [Instant-NGP（Müller 等，2022）](https://arxiv.org/abs/2201.05989):哈希网格,1000 倍加速
- [三维高斯泼溅（Kerbl 等，2023）](https://arxiv.org/abs/2308.04079)NeRF'nin yapılarını üretim ortamında değiştirmek
