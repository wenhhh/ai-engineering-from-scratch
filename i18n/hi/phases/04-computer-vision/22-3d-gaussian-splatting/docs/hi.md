# 零构建三维高斯(3D गॉसियन स्प्लेटिंग स्क्रैच से)

> दृश्यों में लाखों तीन आयामी बिंदुओं का निर्माण होता है। प्रत्येक बिंदु में स्थान, दिशा, आयाम, अदृश्यता, तथा अवलोकन दिशा के साथ-साथ रंग में परिवर्तन होता है।

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 13 课（三维视觉与 NeRF），阶段 1 第 12 课（张量运算），阶段 4 第 10 课（扩散基础，可选）
**Time:** 约 90 分钟

## 学习目标 (शिक्षा उद्देश्य)

-  समझाएँ कि 2026 में 3D उच्च गुणवत्ता वाले उत्पादन के लिए एक आदर्श योजना बनें
- प्रत्येक ऊंचाई के छह प्रकार के पैरामीटर सूचीबद्ध करेंः स्थान, घूर्णन, चौकोर संख्या, माप, अदृश्यता, रंग, चयन योग्य विशेषताएं, और प्रत्येक में कितने अवतरण बिंदु हैं
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `alpha`合成的二维高斯光器, फिर से वर्णन करें कि तीन आयाम स्थितियों का एक ही चक्र में कैसे प्रक्षेपण किया जाता है
- उपयोग `nerfstudio``gsplat`या `SuperSplat`20-50 张照片重建场景,导出为 glTF 扩展 `KHR_gaussian_splatting`या ओपनडॉर्स 26.03 `UsdVolParticleField3DGaussianSplat`模式

## 问题(प्रश्न)

न्यूरल रेडिएशन फील्ड (Neural Radiance Field, NeRF) का दृश्य बहुस्तरीय संज्ञानात्मक मशीनों के लिए होगा। प्रत्येक छवि को प्रकाश लाइन के साथ करना होगा।

三维高斯(3D Gaussian Splating,3DGS;Kerbl、Kopanas、Leimkühler、Drettakis,SIGGRAPH 2023) ने यह सब बदल दिया है।

समझना बहुत सरल है, लेकिन गणित में इसमें बहुत कम घटक शामिल होते हैं, अधिकांश परिचय प्रकाश से शुरू होते हैं, स्प्रिपेशन और गेंद से कूदते हैं।

## 概念(कन्सेप्ट)

### एक उच्च ले लो क्या है (एक गौशियन क्या ले लो)

एक त्रिविंशति अंतरिक्ष में एक घटक वितरण है, जिसमें निम्नलिखित विशेषताएं हैंः

```
位置             mu         (3,)    世界坐标中的中心
旋转             q          (4,)    编码朝向的单位四元数
尺度             s          (3,)    各轴对数尺度，渲染时取指数
不透明度         alpha      (1,)    sigmoid 后的不透明度 [0, 1]
SH 系数          c_lm       (3 * (L+1)^2,)   视角相关颜色
```

旋转与尺度构成3x3 协方差(Covariance):`Sigma = R S S^T R^T`, परिभाषित कॉग्स के तीन आयामी आकारों, गोल के प्रकारों, स्फीरिकल हार्मोनिक, SH) रंगों को देखने के दिशा में परिवर्तन करने दें, दर्पण के चेहरे पर उच्च प्रकाश, सूक्ष्म प्रकाश, दृश्य के संबंध में प्रकाश प्रदर्शित करें, और प्रति दृश्य के लिए भंडारण की आवश्यकता नहीं है।

दृश्य आमतौर पर 1 मिलियन से 5 मिलियन तक के होते हैं, प्रत्येक में 60 फ़ॉवपॉइंट्स की संख्या होती है, अर्थात् 3 + 4 + 3 + 1 + 48 + अन्य।

### प्रकाश, और प्रकाश नहीं कदम में ((Rasterisation, न कि किरण मार्चिंग)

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

五步都适合GPU,无需逐像素查询MLP──单张RTX 3080 Ti可按每秒147 染 600万图元──

### 投影步骤(प्रक्षेपण चरण)

विश्व स्थान के लिए`mu`、三维协方差为 `Sigma`                                                                                                                                                                                                                                                              `mu'`、二维协方差 `Sigma'`के दो आयाम:

```math
\begin{aligned}
\mu' &= \mathop{\mathrm{project}}(\mu) \\
\Sigma' &= J W \Sigma W^T J^T \qquad (2 \times 2) \\[6pt]
W &= \text{viewing transform (rotation + translation of camera)} \\
J &= \text{Jacobian of the perspective projection at } \mu'
\end{aligned}
```

दो आयामों का दायरा घन है, इसके धुरी से `Sigma'``exp(-0.5 * (p - mu')^T Sigma'^-1 (p - mu'))`

### अल्फा 合成规则 (अल्फा-संयोजन नियम)

√ एक चित्र के लिए, इसके उच्च को कवर करें, इसके बाद से पहले क्रम में, या इसके विपरीत क्रम में उपयोग करें।

```math
\begin{aligned}
C_{\text{pixel}} &= \sum_i \alpha_i T_i c_i \\[6pt]
T_i &= \prod_{j < i} (1 - \alpha_j) && \text{transmittance up to } i \\
\alpha_i &= \text{opacity}_i \cdot \exp\left(-0.5 \, d^T \Sigma'^{-1} d\right) && \text{local contribution} \\
c_i &= \mathop{\mathrm{eval\_SH}}(\text{SH}_i, \text{view\_direction}) && \text{view-dependent colour}
\end{aligned}
```

यह के साथ**NeRF 体渲染的方程相同**, केवल स्पष्ट दुर्लभता का एक समूह पर कार्य करता है, न कि प्रकाश के साथ एक गहन नमूना पर। यह संयोग यह समझाता है कि क्यों रेंडर क्वालिटी एनईआरएफ से मेल खाती है, दोनों का एक ही विकिरण क्षेत्र समीकरण है।

### क्यों可微(क्यों यह अंतर है)

प्रत्येक चरण, जिसमें परिकल्पना, वाडिय़ों का वितरण, अल्फा 合成, SH  मांग मूल्य, सभी उच्चतम तत्वों को कम करके, वास्तविक मूल्य की छवि को देने, चित्रों के नुकसान की गणना, प्रकाश यंत्र के माध्यम से विपरीत प्रसार, डिग्री से नीचे अपडेट सब कुछ`(mu, q, s, alpha, c_lm)` लगभग 30,000 बार  पीढ़ी के बाद,高斯 ने उपयुक्त स्थान, आकार और रंग को पाया

### 致密化与剪枝 (संघन और काटने)

固定高斯集合不能覆盖复杂场景―― प्रशिक्षण में दो प्रकार के स्व-अनुकूलन तंत्र शामिल हैंः

- जब उच्च स्तर की वृद्धि, उच्च स्तर की वृद्धि, वर्तमान स्थिति में**克隆（Clone）**यह, यह कहना है कि पुनर्निर्माण के लिए अधिक विवरण की आवश्यकता है।
- जब बड़े पैमाने पर उच्च स्तर पर उच्च, इसे करने के लिए**分裂（Split）**दो छोटे ऊँचे स्थानों के लिए, क्योंकि एक ऊँचाई बहुत ही पतली है, इस क्षेत्र के लिए उपयुक्त नहीं है।
- **剪枝（Prune）**अदृश्यता मूल्य के उच्च से कम है, वे कोई योगदान नहीं करते हैं।

प्रत्येक$N$Next代执行致密化──场景通常由运动恢复结构 (आकृति से गति,SfM) बिंदु आरंभिकरण के लगभग 100k 个高斯, वृद्धि से प्रशिक्षण समाप्त होने तक 1-5M──

### 一段话理解球函数(एक पैराग्राफ में गोलाकार सामंजस्य)

视角相关颜色是单位球面上的函数 `c(direction)`球函数 球面的里叶基──截至阶数 `L`, हर रास्ता मिलता है `(L+1)^2`个基函数──新视角颜色的求值,就是可学习 SH系数与在观察方向处求值的基之间做点积──0 阶等于一个系数,即常量颜色──3 阶等于16 系数,足以表达朗明暗、镜面高光与轻微反射──SD गौशियन स्प्लैटिंग 论文默认使用 3 阶段──

### 2026 साल उत्पादन तकनीक(2026 उत्पादन स्टैक)

```
1. 采集            智能手机 / DJI 无人机 / 手持扫描仪
2. SfM / 多视图立体视觉（MVS）  COLMAP 或 GLOMAP 求相机位姿与稀疏点
3. 训练 3DGS       nerfstudio / gsplat / inria 官方 / PostShot（RTX 4090 上约 10-30 分钟）
4. 编辑            SuperSplat / SplatForge（清理漂浮伪影、分割）
5. 导出            .ply -> glTF KHR_gaussian_splatting 或 .usd（OpenUSD 26.03）
6. 查看            Cesium / Unreal / Babylon.js / Three.js / Vision Pro
```

### चार आयाम एवं उत्पन्न प्रकार के परिवर्तन (४ डी और उत्पन्न प्रकार)

- **四维高斯泼溅（4D Gaussian Splatting）**: उच्च समय के साथ परिवर्तन, उदाहरण के लिए 2026 साल के सुपरमैन और ए $ एपी रॉकी के हेलीकॉप्टर
- **生成式泼溅（Generative splats）**: विश्व प्रयोगशालाओं के संगमरमर जैसे पाठ से उत्पन्न उच्चतम मॉडल से संपूर्ण दृश्य उत्पन्न किया जा सकता है।
- **三维高斯无迹变换（3D Gaussian Unscented Transform）**:NVIDIA NuRec इस्तेमाल किया जाता है स्वतः ड्राइविंग की तरह असली परिवर्तनों

```figure
cv3-gaussian-splat
```

## 动手构建(इसे बनाएं)

### 第 1 步:二维高斯(चरण 1: एक 2D गौशियन)

पहले निर्माण दो आयामी प्रकाश यंत्र, तीन आयामी स्थिति परोक्षता के बाद इसके लिए पुनःनिर्माण किया जा सकता है।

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

`einsum`प्रत्येक उच्चतर के लिए, विज़ुअल के लिए, गणना के दूसरे प्रकार के लिए`diff^T Sigma^-1 diff`

### 第 2 步:二维光器(चरण 2: 2D स्प्लैटिंग रास्टराइज़र)

पहले से बाद तक अल्फा 合成 ∙∙2 आयाम मध्य गहराई का कोई अर्थ नहीं है, इसलिए प्रत्येक उच्च के लिए एक मात्रा का उपयोग क्रमबद्ध करने के लिए किया जाता है ∙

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

速度不快, वस्तुतः उपयोग किया जाता है 瓦片 आधारित CUDA 内核, लेकिन गणित पूरी तरह से सही है, और पूरी तरह से कर सकते हैं

### 第 3 步:可训练二维场景(चरण 3: एक प्रशिक्षित 2D स्प्लैट दृश्य)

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

`log_scale``opacity_logit``colour_logits`                                                                                                                                                                                                                                                              

### 第 4 步:用二维高斯拟合目标图像(चरण 4: लक्ष्य छवि के लिए 2D Gaussians फिट)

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

200 चरणों के बाद, 64 高座 दो आकारों में क्रमबद्ध होंगे।

### 第5 步: से二维到三维(चरण 5: 2D से 3D तक)

तीन आयाम विस्तार एक ही चक्र को बनाए रखें, निम्नलिखित सामग्री को बढ़ाएंः

1. प्रत्येक कोस के घूर्णन का प्रतिनिधित्व चार-वैकल्पिक संख्याओं से होता है, न कि एकल कोणों से।
2. 协方差为 `R S S^T R^T`, उनमें से `R`द्वारा चार元 संख्या में निर्मित,`S = diag(exp(log_scale))`
3. 投影 `(mu, Sigma) -> (mu', Sigma')`प्रयोग相机外参与 `mu`处透视投影的雅可比矩阵 (जाकोबी)
4. 颜色变为球展开,在观察方向处求价值──
5. 按真相机空间 z गहराई क्रमबद्ध, बजाय उपयोग करने योग्य सीखने के लिए नमूना मात्रा

विभिन्न उत्पादन को पूरा करना, जिसमें शामिल हैं`gsplat``inria/gaussian-splatting``nerfstudio`, सभी GPU पर आधारित कचरा टुकड़े CUDA के साथ इस प्रक्रिया को पूरा करें।

### 第 6 步:球求值(चरण 6: गोलाकार सामंजस्य मूल्यांकन)

3 चरणों तक के SH 基 प्रति मार्ग में 16 अंक हैं, जिनकी मांग निम्नानुसार हैः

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

可学习的 `sh_coeffs`                                                                                                                                                                                                                                                              

## 实际使用(इसे उपयोग करें)

实际 3DGS 工作使用 `gsplat`(मेटा) या `nerfstudio`:

```bash
pip install nerfstudio gsplat
ns-download-data example
ns-train splatfacto --data path/to/data
```

`splatfacto`यह एक तंत्रिका स्टूडियो का 3DGS प्रशिक्षण उपकरण है।

2026 वर्ष के लिए ध्यान देने योग्य निर्यात विकल्पः

- `.ply`:原始高斯点云,可移植、文件最大──
- `.splat`:PlayCanvas / सुपरस्प्लेट 量化格式──
- glTF `KHR_gaussian_splatting`:Khronos 标准,可跨查看器移植,2026 年 2 月发布候选版(Release Candidate,RC) ⋅
- ओपनयूएसडी `UsdVolParticleField3DGaussianSplat`:USD 原生, NVIDIA Omniverse के लिए उपयोग किया जाता है

 चार पहलुओं के लिए,`4DGS``Deformable-3DGS` समय के साथ परिवर्तनशील औसत मूल्य एवं अदृश्यता का विस्तार उसी तंत्र द्वारा किया जाता है

## 交付成果(जहाज यह)

本课产出:

- `outputs/prompt-3dgs-capture-planner.md`: फ़ोटो की संख्या, फ़ोटो के मार्ग और प्रकाश व्यवस्था सहित विशिष्ट परिदृश्य प्रकार की योजना संग्रह गतिविधियों के लिए।
- `outputs/skill-3dgs-export-router.md`: निम्नानुसार, चयन योग्य रूप से प्रारूप में`.ply`/`.splat`/ glTF / USD) के कौशल

## 练习(अनुশীলन)

1. **（简单）**एक अन्य संश्लेषित छवि के लिए संश्लेषण`num_splats`设为 `[16, 64, 256]`,分别绘制均方差 (MSE) के साथ-साथ संख्या में परिवर्तन की वक्रता, प्राप्ति में कमी के बिंदु को ढूंढें
2. **（中等）**扩展二维光器, द्वी चरण波通过使每个高斯的RGB 颜色依赖标量观察角度──在一对目标图像上训练,验证模型可重建两者──
3. **（困难）**克隆 `nerfstudio`, 20 张照片 प्रशिक्षण के साथ किसी भी प्रकार के दृश्यों को इकट्ठा करने के लिए`splatfacto`, जैसे कि书桌、植物、面部、房间──导出为glTF `KHR_gaussian_splatting`, तीन.जेएस में `GaussianSplats3D`、SuperSplat या Babylon.js V9 查看器打开── रिपोर्ट प्रशिक्षण समय、高斯数量和染率──

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [用于实时辐射场渲染的三维高斯泼溅（Kerbl 等，SIGGRAPH 2023）](https://repo-sam.inria.fr/fungraph/3d-gaussian-splatting/):原始论文
- [gsplat（Meta/nerfstudio）](https://github.com/nerfstudio-project/gsplat)उत्पादन श्रेणीः CUDA प्रकाश यंत्र
- [nerfstudio Splatfacto](https://docs.nerf.studio/nerfology/methods/splat.html): संदर्भ प्रशिक्षण योजना
- [Khronos KHR_gaussian_splatting 扩展](https://github.com/KhronosGroup/glTF/blob/main/extensions/2.0/Khronos/KHR_gaussian_splatting/README.md):2026 साल का ट्रांसपोर्ट प्रारूप
- [OpenUSD 26.03 发布说明](https://openusd.org/release/):`UsdVolParticleField3DGaussianSplat`模式
- [THE FUTURE 3D：2026 年高斯泼溅现状](https://www.thefuture3d.com/blog-0/2026/4/4/state-of-gaussian-splatting-2026)उद्योग विवरण
