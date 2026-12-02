# Zaten de bu kadar çok şey var.

> Sahne milyonlarca üç boyutlu noktayla oluşur. Her bir noktayın konumları, yönleri, boyutları ve şeffaflıkları vardır.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 13 课（三维视觉与 NeRF），阶段 1 第 12 课（张量运算），阶段 4 第 10 课（扩散基础，可选）
**Time:** 约 90 分钟

## 学习目标(Eğitim hedefleri)

- Neden 2026 yılında NeRF'yi değiştirmek için gerçek üçlü yeniden inşaatın üretim standart programı haline geldiğini açıklayın
- Her bir yükseklik için altı sınıf parametreler listelenir: konum, dönüm dörtlü sayısı, ölçüm, şeffaflık, renk, seçilebilir özellikler ve her birinin üzerinde bulunan birçok nokta sayısı
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `alpha`合成二维高光器, yeniden üç boyutlu durumların aynı döngüye nasıl projekte edildiğini açıklar
- Kullanım`nerfstudio`- Evet.`gsplat`Ya da`SuperSplat`20-50 张照片重建场景,导出为 glTF 扩展 `KHR_gaussian_splatting`Ya da OpenUSD 26.03'ün`UsdVolParticleField3DGaussianSplat`模式

## 问题(Problem)

Neural Radiance Field, NeRF) sergilemeyi çok katlı algılama makinesi olarak tasarlayacak. Her bir sergileme biçimi ışığın üzerinde olmalıdır.

Üç boyutlu bir dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi dizi

Anlamak çerçeve çok basit, ama matematikte çok az bir bölüm vardır, çoğu tanıtıcı ışıklandırma başlıyor, proje ve top atlıyor.

## 概念(Konsep)

### Bir Gaussian ne taşır?

Bir üç boyutlu dağılım, aşağıdaki özelliklere sahiptir:

```
位置             mu         (3,)    世界坐标中的中心
旋转             q          (4,)    编码朝向的单位四元数
尺度             s          (3,)    各轴对数尺度，渲染时取指数
不透明度         alpha      (1,)    sigmoid 后的不透明度 [0, 1]
SH 系数          c_lm       (3 * (L+1)^2,)   视角相关颜色
```

旋转与尺度构成3x3 协方差(Covariance):`Sigma = R S S^T R^T`, defining高斯的三维形状──球函数(Spherical Harmonics,SH) renkleri gözlem yönüyle değişir, ayna yüzünün yüksek ışığı, küçük ışığı, bakış açısı ile ilgili  ışığı ifade eder, ancak bakış açısı çizgisinden ayrı depolama gerekmez.

Szenen genellikle 100 milyon ila 500 milyon altınadır, her birinde yaklaşık 60 altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın altın alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt alt

### Rastirasyon, ışın yürüyüşü değil)

```mermaid
flowchart LR
    SCENE["数百万三维高斯<br/>（位置、旋转、尺度、<br/>不透明度、SH 颜色）"] --> PROJ["投影到二维<br/>（相机外参与内参）"]
    PROJ --> TILES["分配到瓦片<br/>（屏幕空间 16x16）"]
    TILES --> SORT["每瓦片<br/>按深度排序"]
    SORT --> ALPHA["从前到后<br/>Alpha 合成"]
    ALPHA --> PIX["像素颜色"]

    style SCENE fill:#dbeafe,stroke:#2563eb
    style ALPHA fill:#fef3c7,stroke:#d97706
    style PIX fill:#dcfce7,stroke:#16a34a
```

5 adım GPU'ya göre, bir görüntü sorgulaması gerekmiyor MLP;;

### 投影步骤(Projesiyon adım)

Dünya konumları`mu`、三维协方差为 `Sigma`Üç boylu, ekran pozisyonuna çekim.`mu'`、二维协方差 `Sigma'`Bu da bir şey.

```math
\begin{aligned}
\mu' &= \mathop{\mathrm{project}}(\mu) \\
\Sigma' &= J W \Sigma W^T J^T \qquad (2 \times 2) \\[6pt]
W &= \text{viewing transform (rotation + translation of camera)} \\
J &= \text{Jacobian of the perspective projection at } \mu'
\end{aligned}
```

İki boyutlu bir kapsamlılık, 圆, 轴由`Sigma'``exp(-0.5 * (p - mu')^T Sigma'^-1 (p - mu'))`- Evet.

### Alpha 合成规则 (Alfa-kompozisyon kuralı)

Bir resim için, üstünü üstü, arkasından önüne sıralamalara göre, veya önünden önüne doğru formül eşitliği kullanmak için. Renkler 20. yüzyıldan bu yana tüm yarı şeffaf ışık makinelerinin kullandığı aynı yöntemi kullanılmıştır:

```math
\begin{aligned}
C_{\text{pixel}} &= \sum_i \alpha_i T_i c_i \\[6pt]
T_i &= \prod_{j < i} (1 - \alpha_j) && \text{transmittance up to } i \\
\alpha_i &= \text{opacity}_i \cdot \exp\left(-0.5 \, d^T \Sigma'^{-1} d\right) && \text{local contribution} \\
c_i &= \mathop{\mathrm{eval\_SH}}(\text{SH}_i, \text{view\_direction}) && \text{view-dependent colour}
\end{aligned}
```

Bu ile**NeRF 体渲染的方程相同**Bu uyumluluk, neden RNF'ye eşleşebilen renklendirme kalitesinin neden aynı radyasyon alanı ekvasyonudurunu açıklıyor.

### Neden bu farklılık görebilir?

Her adım, projection, 瓦片 distribution, alpha 合成, SH 求值,都对高斯参数可微──给定真值图像,计算染像素损失,穿越光器反向传播, 梯度下降更新全部`(mu, q, s, alpha, c_lm)`30 bin kez 代 sonra, 高斯 uygun bir konum, boyut ve renk buldu.

### 致密化与剪枝 (Densification and pruning)

固定高斯集合 cannot cover complex scenarios── eğitim iki çeşit öz-gelişme mekanizmasını içerir:

- Yüksek seviyede yüksek değerde, saatlerde, mevcut konumlarda**克隆（Clone）**Bu, burada yeniden inşa edilmesi için daha fazla ayrıntı gerekmektedir.
- Büyük ölçüde yüksek seviyede yüksek olduğunda,**分裂（Split）**İki daha küçük yükseklik için, çünkü bir yükseklik daha asgari ve bölgeye uygun değildir.
- **剪枝（Prune）**Açıklama eksikliği değerinin altından aşağıdır, hiçbir katkıda bulunmazlar.

Her gün$N$Sonraki: Szenin genellikle hareketli bir şekilde yeniden yapılandırılması ile oluşur.

### Bir paragrafda küresel harmonikler)

视角相关颜色是单位球面上的函数 `c(direction)`△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                                                                                                                                                         `L`Her yolu bul .`(L+1)^2`个基函数。新视角颜色的求值,就是可学习 SH系数与在观察方向处求值的基之间做点积。0 阶等于一个系数,即常量颜色。3 阶等于16 系数,足以表达朗明暗、镜面高光与轻微反射。SD Gaussian Splatting 论文默认使用 3 阶。

### 2026 yıl üretim teknolojisi (2026 üretim yığın)

```
1. 采集            智能手机 / DJI 无人机 / 手持扫描仪
2. SfM / 多视图立体视觉（MVS）  COLMAP 或 GLOMAP 求相机位姿与稀疏点
3. 训练 3DGS       nerfstudio / gsplat / inria 官方 / PostShot（RTX 4090 上约 10-30 分钟）
4. 编辑            SuperSplat / SplatForge（清理漂浮伪影、分割）
5. 导出            .ply -> glTF KHR_gaussian_splatting 或 .usd（OpenUSD 26.03）
6. 查看            Cesium / Unreal / Babylon.js / Three.js / Vision Pro
```

### 4D ve jeneratif çeşitleri)

- **四维高斯泼溅（4D Gaussian Splatting）**Bu videolar, 2026 yılında Superman ve A$AP Rocky'nin helikopterleri için kullanılıyor.
- **生成式泼溅（Generative splats）**World Labs'in Mermer gibi yüksek düzeyde bir model oluşturmak için, tüm sahneyi oluşturmak mümkündür.
- **三维高斯无迹变换（3D Gaussian Unscented Transform）**NVIDIA NuRec, otomatik sürüşü gerçek bir değişim olarak kullanıyor.

```figure
cv3-gaussian-splat
```

## 动手构建(Build It)

### 第 1 步:二维高斯(Adım 1: 2D Gaussian)

Önce iki boyutlu bir ışık makinesi inşa et, sonra bir proje yaptır.

```python
import torch
import torch.nn as nn
import torch.nn.functional as F


def eval_2d_gaussian(means, covs, points):
    """
    means:  (G, 2)      centres
    covs:   (G, 2, 2)   covariance matrices
    points: (H, W, 2)   pixel coordinates
    returns: (G, H, W)  density at every pixel for every Gaussian
    """
    G = means.size(0)
    H, W, _ = points.shape
    flat = points.view(-1, 2)
    inv = torch.linalg.inv(covs)
    diff = flat[None, :, :] - means[:, None, :]
    d = torch.einsum("gpi,gij,gpj->gp", diff, inv, diff)
    density = torch.exp(-0.5 * d)
    return density.view(G, H, W)
```

`einsum`Her bir yükseklik için biçim biçim için hesaplama ikinci türü`diff^T Sigma^-1 diff`- Evet.

### 第 2 步:二维光器(Adım 2: 2D splatting rasteriser)

Önceden sonrasına kadar alfa 合成ı gerçekleştirmek hiçbir anlam ifade etmez, bu nedenle her bir yüksek öğrenme için bir ölçüm sıralanmak için kullanılır.

```python
def rasterise_2d(means, covs, colours, opacities, depths, image_size):
    """
    means:     (G, 2)
    covs:      (G, 2, 2)
    colours:   (G, 3)
    opacities: (G,)     in [0, 1]
    depths:    (G,)     per-Gaussian scalar used for ordering
    image_size: (H, W)
    returns:   (H, W, 3) rendered image
    """
    H, W = image_size
    yy, xx = torch.meshgrid(
        torch.arange(H, dtype=torch.float32, device=means.device),
        torch.arange(W, dtype=torch.float32, device=means.device),
        indexing="ij",
    )
    points = torch.stack([xx, yy], dim=-1)

    densities = eval_2d_gaussian(means, covs, points)
    alphas = opacities[:, None, None] * densities
    alphas = alphas.clamp(0.0, 0.99)

    order = torch.argsort(depths)
    alphas = alphas[order]
    colours_sorted = colours[order]

    T = torch.ones(H, W, device=means.device)
    out = torch.zeros(H, W, 3, device=means.device)
    for i in range(means.size(0)):
        a = alphas[i]
        out += (T * a)[..., None] * colours_sorted[i][None, None, :]
        T = T * (1.0 - a)
    return out
```

速度不快,实际实现使用基于瓦片的 CUDA内核,但数学完全正确,而且完全可微──

### 第 3 步:可训练二维场景(Adım 3: Eğlenebilir 2D splat sahne)

```python
class Splats2D(nn.Module):
    def __init__(self, num_splats=128, image_size=64, seed=0):
        super().__init__()
        g = torch.Generator().manual_seed(seed)
        H, W = image_size, image_size
        self.means = nn.Parameter(torch.rand(num_splats, 2, generator=g) * torch.tensor([W, H]))
        self.log_scale = nn.Parameter(torch.ones(num_splats, 2) * math.log(2.0))
        self.rot = nn.Parameter(torch.zeros(num_splats))  # single angle in 2D
        self.colour_logits = nn.Parameter(torch.randn(num_splats, 3, generator=g) * 0.5)
        self.opacity_logit = nn.Parameter(torch.zeros(num_splats))
        self.depth = nn.Parameter(torch.rand(num_splats, generator=g))

    def covs(self):
        s = torch.exp(self.log_scale)
        c, si = torch.cos(self.rot), torch.sin(self.rot)
        R = torch.stack([
            torch.stack([c, -si], dim=-1),
            torch.stack([si, c], dim=-1),
        ], dim=-2)
        S = torch.diag_embed(s ** 2)
        return R @ S @ R.transpose(-1, -2)

    def forward(self, image_size):
        covs = self.covs()
        colours = torch.sigmoid(self.colour_logits)
        opacities = torch.sigmoid(self.opacity_logit)
        return rasterise_2d(self.means, covs, colours, opacities, self.depth, image_size)
```

`log_scale`- Evet.`opacity_logit`- Evet.`colour_logits`Tüm 3DGS'in gerçekleştirilmesi için standart bir moddur.

### 第 4 步:用二维高斯拟合目标图像(Adım 4: 2D Gaussians'ı hedef görüntüsüne uygulayın)

```python
import math
import numpy as np

def make_target(size=64):
    yy, xx = np.meshgrid(np.arange(size), np.arange(size), indexing="ij")
    img = np.zeros((size, size, 3), dtype=np.float32)
    # Red circle
    mask = (xx - 20) ** 2 + (yy - 20) ** 2 < 10 ** 2
    img[mask] = [1.0, 0.2, 0.2]
    # Blue square
    mask = (np.abs(xx - 45) < 8) & (np.abs(yy - 40) < 8)
    img[mask] = [0.2, 0.3, 1.0]
    return torch.from_numpy(img)


target = make_target(64)
model = Splats2D(num_splats=64, image_size=64)
opt = torch.optim.Adam(model.parameters(), lr=0.05)

for step in range(200):
    pred = model((64, 64))
    loss = F.mse_loss(pred, target)
    opt.zero_grad(); loss.backward(); opt.step()
    if step % 40 == 0:
        print(f"step {step:3d}  mse {loss.item():.4f}")
```

200 adımdan sonra 64 高座 iki şekle sıralanır.

### 第 5 步: from二维到三维(Adım 5: 2D'den 3D'e)

Üç bölüm genişleme aynı döngüyü koruyor, aşağıdaki içeriği artırıyor:

1. Her bir Koz'un dönmesi tek bir açıdan değil dört değerli bir sayı ile ifade edilir.
2. 协方差为 `R S S^T R^T`, içinden `R`Dört binlerce yapı,`S = diag(exp(log_scale))`- Evet.
3. 投影 `(mu, Sigma) -> (mu', Sigma')`Fotoğraf dışı kullanın`mu`处透视投影的雅可比矩阵 (Yakobya)
4. 颜色变为球展开,在观察方向处求价
5. 按真相机空间 z 深度排序, kullanılabilir öğrenme ölçüsü değil

Çeşitli üretim gerçekleştirilmektedir,`gsplat`- Evet.`inria/gaussian-splatting`- Evet.`nerfstudio`Bu süreci GPU'da çekirdekli bir CUDA kullanarak tamamladık.

### 第 6 步:球求值(Adım 6: Sferik harmoniklerin değerlendirilmesi)

3 aşama kadar olan SH 基'nin her geçidinde 16 tane nokta vardır.

```python
def eval_sh_degree_3(sh_coeffs, dirs):
    """
    sh_coeffs: (..., 16, 3)   last dim is RGB channels
    dirs:      (..., 3)       unit vectors
    returns:   (..., 3)
    """
    C0 = 0.282094791773878
    C1 = 0.488602511902920
    C2 = [1.092548430592079, 1.092548430592079,
          0.315391565252520, 1.092548430592079,
          0.546274215296039]
    x, y, z = dirs[..., 0], dirs[..., 1], dirs[..., 2]
    x2, y2, z2 = x * x, y * y, z * z
    xy, yz, xz = x * y, y * z, x * z

    result = C0 * sh_coeffs[..., 0, :]
    result = result - C1 * y[..., None] * sh_coeffs[..., 1, :]
    result = result + C1 * z[..., None] * sh_coeffs[..., 2, :]
    result = result - C1 * x[..., None] * sh_coeffs[..., 3, :]

    result = result + C2[0] * xy[..., None] * sh_coeffs[..., 4, :]
    result = result + C2[1] * yz[..., None] * sh_coeffs[..., 5, :]
    result = result + C2[2] * (2.0 * z2 - x2 - y2)[..., None] * sh_coeffs[..., 6, :]
    result = result + C2[3] * xz[..., None] * sh_coeffs[..., 7, :]
    result = result + C2[4] * (x2 - y2)[..., None] * sh_coeffs[..., 8, :]

    # degree 3 terms omitted here for brevity; full 16-coefficient version in the code file
    return result
```

Öğrenmek için`sh_coeffs`存储该高斯各方向的颜色──染时针对当前观察方向求值,得到RGB 三维向量──

## 实际使用(Yapın)

实际 3DGS 工作使用 `gsplat`(Meta) veya `nerfstudio`- ...

```bash
pip install nerfstudio gsplat
ns-download-data example
ns-train splatfacto --data path/to/data
```

`splatfacto`Bu, bir sinir stüdyounun 3DGS eğitim cihazı.

2026 yılında dikkat edilmesi gereken seçkinler:

- `.ply`Çekilebilir, en büyük dosya.
- `.splat`:PlayCanvas / SuperSplat 量化格式。
- glTF `KHR_gaussian_splatting`:Khronos 标准,可跨查看器移植,2026 年 2 月发布候选版(Release Candidate,RC) ⋅
- OpenUSD `UsdVolParticleField3DGaussianSplat`:USD 原生, NVIDIA Omniverse ve Vision Pro için kullanılır 流水线。

4 维或动态场景 için,`4DGS`ile`Deformable-3DGS` Zamanla değişen ortalama değer ve şeffaflıktan uzaklaşma aynı mekanizmayı genişletmektedir.

## 交付成果(Gemiş Yap)

本课产 出:

- `outputs/prompt-3dgs-capture-planner.md`Fotoğraf sayısı, fotoğraf yolları ve ışıklandırma önerileri dahil olmak üzere belirli bir sahne türü için toplama faaliyetleri.
- `outputs/skill-3dgs-export-router.md`:Besince aşağıya bakmak için bir motor seçin`.ply`- Ne ?`.splat`/ glTF / USD)

## 练习(Eğitimler)

1. **（简单）**Bu şekilde, diğer bir yapay görüntü çalışması için yukarıda belirtilen iki boyutlu eğitim makinesi kullanılır.`num_splats`设为 `[16, 64, 256]`,分分绘制均方差 (MSE) değişen sayı eğilimi ile, gelir giderek düşen noktaları bulmak
2. **（中等）**扩展二维光器,通过二阶波使每个高斯的RGB 颜色依赖标量观察角度──在对目标图像上训练,验证模型可重建两者──
3. **（困难）**克隆 `nerfstudio`, 20 张照片 training ,`splatfacto`Örneğin,                                                                                                                                                                                                                                                              `KHR_gaussian_splatting`, Three.js ' te`GaussianSplats3D`、SuperSplat veya Babylon.js V9 查看器打开──報告訓練時間、高斯量和染率──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 三维高斯泼溅（3DGS） | “高斯泼溅图元” | 用数百万三维高斯显式表示场景，每个高斯携带位置、旋转、尺度、不透明度和球谐颜色 |
| 协方差（Covariance） | “高斯形状” | `Sigma = R S S^T R^T`，表示高斯朝向与各向异性尺度 |
| Alpha 合成（Alpha compositing） | “从后到前混合” | 与 NeRF 体渲染方程相同，此处作用于显式稀疏集合 |
| 致密化（Densification） | “克隆与分裂” | 在重建欠拟合处自适应增加高斯 |
| 剪枝（Pruning） | “删除低不透明度图元” | 移除训练中不透明度趋近零的高斯 |
| 球谐函数（Spherical harmonics） | “视角相关颜色” | 球面上的傅里叶基，将颜色存为观察方向的函数 |
| Splatfacto | “nerfstudio 的 3DGS” | 2026 年最简单的 3DGS 训练路径 |
| `KHR_gaussian_splatting` | “glTF 标准” | Khronos 2026 年扩展，让 3DGS 可跨查看器与引擎移植 |

## 延伸阅读(Daha Fazla Okumak)

- [用于实时辐射场渲染的三维高斯泼溅（Kerbl 等，SIGGRAPH 2023）](https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/): 原始论文
- [gsplat（Meta/nerfstudio）](https://github.com/nerfstudio-project/gsplat): üretim sınıfı CUDA 光器
- [nerfstudio Splatfacto](https://docs.nerf.studio/nerfology/methods/splat.html): Reference training programı
- [Khronos KHR_gaussian_splatting 扩展](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_gaussian_splatting/README.md):2026 yıl taşınabilir biçim
- [OpenUSD 26.03 发布说明](https://openusd.org/release/)- ...`UsdVolParticleField3DGaussianSplat`模式
- [THE FUTURE 3D：2026 年高斯泼溅现状](https://www.thefuture3d.com/blog-0/2026/4/4/state-of-gaussian-splatting-2026)Yapım:
