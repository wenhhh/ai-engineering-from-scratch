# 三维视觉:点云与神经辐射场(3D दृष्टि  बिंदु बादल और NeRFs)

> तीन आयाम विजन में दो प्रकार के रूप हैं। बिंदुओं का अर्थ है संवेदक का मूल आउटपुट; तंत्रिका विकिरण का अर्थ है सीखने का आकार। दोनों का अर्थ है अंतरिक्ष में क्या है।

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 1 第 12 课（张量运算）
**Time:** 约 45 分钟

## 学习目标 (शिक्षा उद्देश्य)

- 区分显式三维表示 (点云、网格、体素) के साथ 隐式三维表示 (有符号距离场、神经辐射场), अपने-अपने अनुकूल परिदृश्य को समझें
- PointNet के लिए एक प्रकार का कार्य तकनीक समझना, यह बताता है कि यह कैसे तंत्रिका नेटवर्क को निर्विवाद बिंदुओं के लिए एक अपरिवर्तनीयता के रूप में सक्षम बनाता है
- अनुवर्ती तंत्रिका विकिरण क्षेत्र की पूर्ववर्ती प्रक्रियाः प्रकाश इरेक्शन, शरीर की रंगाई, स्थान कोडिंग, बहुस्तरीय संज्ञानात्मक मशीन की घनत्व और रंग आउटपुट
- उपयोग `nerfstudio`या `instant-ngp`, कम मात्रा में ले जाने वाली स्थिति चित्रों से पूर्व प्रशिक्षण मॉडल के आधार पर तीन आयाम पुनर्निर्माण

## 问题(प्रश्न)

相机产生二维图像──激光雷达(光检测和射程,LIDAR)产生一组无序三维点──运动恢复结构(结构 from Motion)流水线产生稀疏三维关键点云──神经辐射场(神经辐射场,NeRF) 带位姿图像重建完整三维场景──这些都属于视觉,但都不需要卷积神经网络(Convolutional Neural Network,CNN) 所所的密张量──

त्रि-आयामी विज़ुअल की वजह से यह महत्वपूर्ण है, क्योंकि लगभग सभी उच्च-मूल्य वाले मशीनों के कार्य तीन-आयामी अंतरिक्ष में चलते हैंः पकड़ लेना, रोकना, navigation, augmented reality, AR) छाया、 तीन-आयामी सामग्री संग्रह। केवल दो-आयामी छवि के विज़ुअल इंजीनियरों को समझने के लिए यह कठिन है कि वे AR / 虚拟现实, VR) सामग्री, मशीनों, स्वचालित ड्राइविंग तकनीक, और घरों या इमारतों में NeRF के तीन-आयामी पुनर्निर्माण सहित सबसे तेजी से बढ़ते क्षेत्रों में प्रवेश करें।

两类表示因不同原因占主导地位──点云是传感器直接提供的数据;NeRF 及其后续方法(三维高斯、神经有符号距离场) 则是让神经网络学习场景后得到的表示──

## 概念(कन्सेप्ट)

### 点云(बिंदु बादल)

 点云是 $\mathbb{R}^3$$N$个点构成的无序集合, प्रत्येक बिंदु भी विशेषताएं, जैसे रंग,强度,法向量, के साथ आ सकता है

```
cloud = [
  (x1, y1, z1, r1, g1, b1),
  (x2, y2, z2, r2, g2, b2),
  ...
  (xN, yN, zN, rN, gN, bN),
]
```

无网格,也没有连接关系―― दो विशेषताएं तंत्रिका नेटवर्क को कठिनाई देती हैंः

- **置换不变性（Permutation invariance）**: आउटपुट नहीं निर्भर करता क्रम
- **可变点数 N（Variable N）**एक ही मॉडल को विभिन्न आकारों के बिंदुओं को संभालना होगा।

PointNet(Qi 等,2017) ने एक विचार के साथ दो हल किएः प्रत्येक बिंदु अनुप्रयोग साझा के लिए बहुस्तरीय संज्ञानात्मक मशीन(मल्टीलेयर पर्सेप्ट्रॉन, एमएलपी), पुनः उपयोग के लिए तथाकथित फ़ंक्शन(बड़ेतम इकाइकरण)聚न। परिणाम एक स्थिर आकारीय द्रव्यमान है जो क्रम से संबंधित नहीं है।

```math
f(P) = \max_{p \in P} \mathop{\mathrm{MLP}}(p)
```

यही पॉइंटनेट के पूरे कोर है। जैसे पॉइंटनेट++, पॉइंट ट्रांसफार्मर जैसे गहरे वेरिएंट ने विभाजनात्मक रूपरेखा और स्थानीय सामूहिकता में वृद्धि की है, लेकिन इसके लिए फ़ंक्शन तकनीक में कोई बदलाव नहीं हुआ है।

### प्वाइंटनेट 架构(प्वाइंटनेट वास्तुकला)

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

 साझा MLP का अर्थ है एक ही MLP  स्वतंत्र रूप से प्रत्येक बिंदु को संसाधित करना  कार्यक्षमता बढ़ाने के लिए, 1x1 卷积 को प्राप्त करना 

### 神经辐射场 (न्यूरल रेडिएंस फील्ड, न्यूरल आरएफ)

NeRF(Mildenhall等,2020) ने प्रस्तावित किया है कि N 张照片重建三维场景,并用一个本身就是场景的神经网络回答──网络将`(x, y, z, viewing_direction)`映射为 `(density, colour)`染新视角就是 इस नेटवर्क पर प्रकाश इरेक्शन चक्र निष्पादित करना

```
NeRF MLP:  (x, y, z, theta, phi) -> (sigma, r, g, b)

渲染新视角的像素 (u, v)：
  1. 从相机经过像素 (u, v) 投射一条光线
  2. 沿光线在距离 t_1, t_2, ..., t_N 处采样
  3. 在每个点查询 MLP
  4. 按 (1 - exp(-sigma * dt)) 加权合成颜色
  5. 总和即渲染像素的颜色
```

损失函数 तुलना 染像素与训练照片中的真值像素──反向传播穿过染步骤,更新 MLP──没有三维真值,也没有显式几何;场景存储在 MLP 权重中──

### NeRF 中的位置编码(NeRF में स्थिति एन्कोडिंग)

直接输入 `(x, y, z)`MLP के सामान्य MLP ⇒ उच्च आवृत्ति विवरण का वर्णन नहीं कर सकते हैं, क्योंकि MLP में आवृत्ति पर कम आवृत्ति की ओर रुख होता है।

```math
\gamma(p) = \left(\sin(2^0 \pi p), \cos(2^0 \pi p), \sin(2^1 \pi p), \cos(2^1 \pi p), \ldots\right)
```

अंतिम उपयोग $L=10$个频率级别―― यह ट्रांसफार्मर 处理位置 के समान है, यह भी विस्तार मॉडल की समय की स्थिति में फिर से दिखाई देगा (第十课)―― इसकी कमी, NeRF के परिणामों में गड़बड़ हो जाएगी――

### 体染(आयामी प्रतिपादन)

```math
\begin{aligned}
C(r) &= \sum_i T_i \left(1 - \exp(-\sigma_i \delta_i)\right) c_i \\[4pt]
T_i &= \exp\left(-\sum_{j<i} \sigma_j \delta_j\right) \\
\delta_i &= t_{i+1} - t_i
\end{aligned}
```

`T_i` पारदर्शिता दर (transmittance)  प्रकाश के बहुत कुछ बिंदु तक पहुँचने का संकेत देता है$i$`(1 - exp(-sigma_i * delta_i))`$i$की अदृश्यता`c_i`                                                                                                                                                                                                                                                              

### NeRF का बाद की विधि ((NeRFs की जगह क्या लेगा)

纯NeRF 训练缓慢,需要数小时;染也慢,每张图像需要数秒──后续演进如下:

- **Instant-NGP**(2022): using哈希网格编码(Hash-grid Encoding) MLP के स्थान का प्रतिस्थापन करें,数秒内训练完成──
- **Mip-NeRF 360**:处理无界场景与抗──
- **三维高斯泼溅（3D Gaussian Splatting）**(2023): लाखों तीनों के साथ बदलना, कुछ मिनटों में प्रशिक्षण, वास्तविक समय में रैंकिंग, वर्तमान उत्पादन मानक योजना है।

2026 तक लगभग सभी वास्तविक NeRF उत्पादों का उपयोग वास्तव में तीन स्तरों पर किया जाएगा, लेकिन समझ फ्रेमवर्क अभी भी NeRF है।

### आंकड़े और बेंचमार्क

- **ShapeNet**:将三维计算机辅助设计 (CAD) मॉडल
- **ScanNet**: विभाजित करने के लिए प्रयोग किया जाता है वास्तविक कमरे में स्कैन
- **KITTI**: स्वयंचलित रूप से चलाने वाले कमरे के बाहर प्रकाश रेडा
- **NeRF Synthetic**/**Blended MVS**: दृश्य संश्लेषण के लिए उपयोग किया जाता है
- **Mip-NeRF 360**數據集:无界真实场景──

```figure
nerf-rays
```

## 动手构建(इसे बनाएं)

### 第 1 步:पॉइंटनेट 分类器(चरण 1:पॉइंटनेट वर्गीकरण)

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

 लगभग 1.6M 参数, प्रत्येक बिंदु 1,024 个点

### 第 2 步:位置编码(चरण 2: स्थिति एन्कोडिंग)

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

乘以 `2^l * pi`, धीरे-धीरे उच्च आवृत्ति प्राप्त करें।

### 第 3 步:微型 NeRF MLP(चरण 3: Tiny NeRF MLP)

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

मूल NeRF की तुलना में, इसमें दो 8 की गहराई वाले MLP मुख्य干 शामिल हैं), यह मॉडल बहुत छोटा है, लेकिन संरचना को प्रदर्शित करने के लिए पर्याप्त है।

### 第 4 步:沿光线进行体染(चरण 4: एक किरण के साथ वॉल्यूमेट्रिक रेंडरिंग)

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

एक प्रकाश 、64 个采样点, एक RGB 像素 और एक गहराई मूल्य बनने के लिए संयुक्त

## 实际使用(इसे उपयोग करें)

实际工作可使用:

- `nerfstudio`(Tancik 等): वर्तमान NeRF / Instant-NGP / 高斯 के संदर्भ库, provide命令行与网页查看器──
- `pytorch3d`(मेटा):可微染、点云工具和网格操作──
- `open3d`:点云处理、配准和可视化──

部署中,三维高斯 ने मूल रूप से शुद्ध एनआरएफ को बदल दिया है, क्योंकि इसकी प्रसारण गति 100 गुना तेज है, जबकि पुनर्निर्माण की गुणवत्ता बराबर है

## 交付成果(जहाज यह)

本课产出:

- `outputs/prompt-3d-task-router.md`:{{ task and input data}{{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}{}}{}{}{}}{}{}{}}{}{}{}{}{}{}}{}{}{}}{}{}}{}{}{}}{}{}{}}{}{}}{}{}{}}{}{}}{}{}}{}{}}{}{}}{}{}}{}{}}{}{}{}}{}}{}{}{}}{}}{}{}}{}}{}}{}}}{}}{}}{}}}}{}{}}}}}}{}}}}{{}}}}}}}}{{{{}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}{{{{{{{{{{{{}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}}
- `outputs/skill-point-cloud-loader.md`:为 .ply / .pcd / .xyz 文件编写 PyTorch `Dataset`                                                                                                                                                                                                                                                              

## 练习(अनुশীলन)

1. **（简单）**展示PointNet का स्थानान्तरण अपरिवर्त性:将同一点云运行两次,其中一次打乱点的顺序――验证除浮点误差外,输出完全相同――
2. **（中等）** न्यूनतम प्रकाश उत्पादन फ़ंक्शन को प्राप्त करना, एक निश्चित फ़ैमे मे भाग लेने की स्थिति, H x W 图像 के प्रत्येक 图像 के लिए प्रकाश उत्पन्न करने के लिए मूल बिंदु और दिशा हेतु
3. **（困难）**रंग त्रिभुज रंग चित्रों के संश्लेषित डेटा सेट का उपयोग करके प्रशिक्षण TinyNeRF, डेटा को सूक्ष्म रंग या सरल प्रकाश ट्रैकर द्वारा उत्पन्न किया जाता है। रिपोर्ट 1 ̊10 ̊100 दौर के रंग हानि। मॉडल के पहले दौर से पहचान योग्य दृश्य उत्पन्न करना शुरू हो जाता है?

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [PointNet（Qi 等，2017）](https://arxiv.org/abs/1612.00593): विस्थापन अपरिवर्तनीय यौन वर्गीकरण
- [NeRF（Mildenhall 等，2020）](https://arxiv.org/abs/2003.08934):将照片三维重建转化为神经网络问题论文
- [Instant-NGP（Müller 等，2022）](https://arxiv.org/abs/2201.05989): हसी नेट格,1000 倍加速
- [三维高斯泼溅（Kerbl 等，2023）](https://arxiv.org/abs/2308.04079)उत्पादन वातावरण में एनईआरएफ की संरचना को प्रतिस्थापित करना
