# 三维视觉:点云与神经辐射场(3D Vision  نقطة السحب & NeRFs)

> ثلاثى الأبعاد الرائدة لديها نوعان من الأشكال. النقطة هي المخرج الأولي للمشاعر.

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 1 第 12 课（张量运算）
**Time:** 约 45 分钟

## 學习目標 (تعليم أهداف)

- 区分显式三维表示 (قط云、网格、体素) و隐式三维表示 ((有符号距离场、神经辐射场), فهم المشهد الملائم له
- فهم تقنيات وظيفة نقطة النت ، تشرح كيفية جعل شبكة العصبية لجمع نقاط غير مرتبة مع تغييرات غير متغيرة
- تتبع عملية التقدم في مجال الإشعاع العصبي: إلقاء الضوء 染 موقع  إعدادات  كثافة وتخرج الألوان
- استخدام `nerfstudio`أو`instant-ngp`، من عدد قليل من صور الموضة إلى بناء ثلاثية الأبعاد على أساس نموذج التدريب المسبق

## مشكلة (المشكلة)

相机产生二维图像──激光雷达(الاكتشاف الضوئي والمتراوحة،LIDAR)产生一组无序三维点──运动恢复结构(هيكل من الحركة) 流水线产生稀疏三维关键点云──神经辐射场(Neural Radiance Field,NeRF) من عدد قليل带位姿图像重建完整三维场景──这些都属于视觉,但都不需要像卷积神经网络(Convolutional Neural Network,CNN) 所所所的密张量──

ثلاث ابعاد المشاهد هي مهمة، لأن جميع مهام الجهاز ذات القيمة العالية تقريبا تعمل في ثلاث ابعاد: الاعتراض والتحقيق والتحرك والتحقيق والتحسين في الواقع الواقع الواقعي.

两类表示因不同原因占主导地位──点云是传感器直接提供的数据;NeRF 及其后续方法(三维高斯、神经有符号距离场) 则是让神经网络学习场景后得到的表示──

## مفهوم (المفهوم)

### 点云(غواط النقاط)

- لا ، لا .$\mathbb{R}^3$中 $N$مجموعة من النقاط غير المرتبة، كل نقطة يمكن أن تضم خصائص، مثل اللون والقوة والحجم القانونية.

```
cloud = [
  (x1, y1, z1, r1, g1, b1),
  (x2, y2, z2, r2, g2, b2),
  ...
  (xN, yN, zN, rN, gN, bN),
]
```

لا شبكة، ولا علاقة متصلة.

- **置换不变性（Permutation invariance）**: الناتج لا يعتمد على ترتيبها
- **可变点数 N（Variable N）**يجب أن يتعامل نفس النموذج مع نقاط مختلفة

نقطة النت ((Qi 等,2017) حل باستخدام طريقة واحدة: للنقطة التطبيق المشترك من آلة التعرف متعددة المستويات ((Multilayer Perceptron,MLP) ، واستخدامها مرة أخرى على المسمة وظيفة (((أكبر مجموعة) جمعها.

```math
f(P) = \max_{p \in P} \mathop{\mathrm{MLP}}(p)
```

هذا هو جوهر نقطة النت. المتغيرات العميقة مثل نقطة النت++، نقطة المحول، زادت من التقاط الطبقات والجمع المحلي، ولكن معينة وظائف المهارات لا تتغير.

### نقطة شبكة 架构(عماريات نقطة شبكة)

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

 مشاركة MLP تعني نفس MLP  مستقلة معالجة كل نقطة‬ لتحسين الكفاءة، يمكن استخدامها على طول النقاط 

### 神经辐射场(حقول الإشعاع العصبي،

نيفر (Mildenhall 等,2020) طرح能否 من N 张照片重建三维场景،并用一个本身就是场景的神经网络回答──网络将`(x, y, z, viewing_direction)`映射为`(density, colour)`染新视角就是 على شبكة تنفيذ دورة إلقاء الضوء

```
NeRF MLP:  (x, y, z, theta, phi) -> (sigma, r, g, b)

渲染新视角的像素 (u, v)：
  1. 从相机经过像素 (u, v) 投射一条光线
  2. 沿光线在距离 t_1, t_2, ..., t_N 处采样
  3. 在每个点查询 MLP
  4. 按 (1 - exp(-sigma * dt)) 加权合成颜色
  5. 总和即渲染像素的颜色
```

损失函数比较染像素与训练照片中的真值像素──反向传播穿过染步骤,更新 MLP──没有三维真值,也没有显式几何;场景存储在 MLP 权重中──

### نيف 中的位置编码(تشفير المواقع في نيف)

直接输入 `(x, y, z)`من المعدل المعتاد MLP 无法表示高频细节, لأن MLP في المعدل المعتاد على المعدل المعتاد إلى المعدل المنخفض.

```math
\gamma(p) = \left(\sin(2^0 \pi p), \cos(2^0 \pi p), \sin(2^1 \pi p), \cos(2^1 \pi p), \ldots\right)
```

最多使用 $L=10$个频率级层――这与变压器 处理位置的技巧相同,也会再次出现在扩散模型的时间条件中;;第十课)──缺少它,NeRF 处理位置的技巧就会模糊──

### 体染(التسجيل الكمي)

```math
\begin{aligned}
C(r) &= \sum_i T_i \left(1 - \exp(-\sigma_i \delta_i)\right) c_i \\[4pt]
T_i &= \exp\left(-\sum_{j<i} \sigma_j \delta_j\right) \\
\delta_i &= t_{i+1} - t_i
\end{aligned}
```

`T_i`يُظهر كمية الضوء التي تصل إلى نقطة$i$.`(1 - exp(-sigma_i * delta_i))`نعم$i$عدم الشفافية`c_i`هو اللون. الصورة النهائية هي زيادة الوقود على طول الضوء.

### طريقة الـ "نيرف" اللاحقة

純 NeRF 訓練缓慢,需要数小时; 染染也慢,每张图像需要数秒.

- **Instant-NGP**(2022): باستخدام هاش-شبكة تشفير) استبدال MLP موقع النقل،
- **Mip-NeRF 360**: المعالجة بلا حدود المشهد مع المعارضة
- **三维高斯泼溅（3D Gaussian Splatting）**(2023): باستخدام ملايين من الـ 3D المعدات المعدنية، تدريب في بضع دقائق،

في عام 2026 تقريبا كل منتجات NeRF  التي تستخدم هي في الواقع ثلاثية الأبعاد، ولكن إطار فهم لا يزال NeRF ‬

### اعداد و شمار مع المعلومات

- **ShapeNet**:将三维计算机辅助设计 (CAD)模型视为点云,进行分类与分割──
- **ScanNet**: لتنسيقها في غرفة حقيقية
- **KITTI**: للاستخدام في القيادة الذاتية
- **NeRF Synthetic**- لا ، لا**Blended MVS**: للمستخدمين في مجال التصوير
- **Mip-NeRF 360**數據集:无界真实场景──

```figure
nerf-rays
```

## 动手构建(بنيها)

### 第 1 步:PointNet 分类器(خطوة 1: تصنيفPointNet)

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

حوالي 1.6M 参数، كل نقطة تم معالجة 1,024 个点.

### 第 2 步:位置编码(خطوة 2: تشفير المواقع)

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

乘以 `2^l * pi`، تتزايد تدريجياً في التردد

### 第 3 步: نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نيكة نية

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

مقارنة مع النفط النووي الأصلي (NeRF) ، يحتوي على اثنين من المخططات الرئيسية للعمق 8 ، هذا النموذج صغير جداً ، ولكن يكفي لتظهر بنيةها.

### 第 4 步: على طول الضوء إجراء التسجيلات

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

64 نقطة، لتصبح صورة RGB و قيمة عمق

## 实际使用(استعمل ذلك)

实际工作可使用:

- `nerfstudio`(Tancik 等): حاليا NeRF / فوري-NGP / 高斯 的参考库,提供命令行与网页查看器──
- `pytorch3d`(متا):可微染、点云工具和网格操作。
- `open3d`: نُقطُونَ المعالجةَ، والتَصَوُّرَةَ وَمَرْأَةَ.

في المشاريع، تم استبدال النفط النفطي النقي بشكل أساسي، لأن سرعة انتشاره أسرع بنسبة 100 مرة، بينما تعاد تأسيسه على النحو نفسه.

## 交付成果(شحن ذلك)

本课产出:

- `outputs/prompt-3d-task-router.md`: حسب المهام والإدخال البيانات اختيار مناسبة ثلاث مرات
- `outputs/skill-point-cloud-loader.md`:为 .ply / .pcd / .xyz 文件编写 PyTorch `Dataset`مهارات، صحيح تنفيذ التوحيد والتمركز والنقطة

## 练习(تمارين)

1. **（简单）**展示PointNet's substitution不变性:将同一点云运行两次,其中一次打乱点的顺序――验证除浮点误差外,输出完全相同――
2. **（中等）**实现最小光生成函数, given given相机内参与位姿,为 H x W 图像的每个像素生成光源点和方向──
3. **（困难）**استخدام اللون المربع  تصويري  تصويري  تجميع بيانات مصنوعة من التدريب TinyNeRF، البيانات التي تم إنشاؤها بواسطة جهاز تعقب الضوء القليل أو البسيط  تقرير 1  10  100 دورة  خسارة الصورة  النموذج من الجولة الثانية بدأ في إنتاج صور قابلة للتعرف؟

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [PointNet（Qi 等，2017）](https://arxiv.org/abs/1612.00593): مع معبد غير متغير جنسية
- [NeRF（Mildenhall 等，2020）](https://arxiv.org/abs/2003.08934):将照片三维重建转化为网络神经问题论文
- [Instant-NGP（Müller 等，2022）](https://arxiv.org/abs/2201.05989): هاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاهاه
- [三维高斯泼溅（Kerbl 等，2023）](https://arxiv.org/abs/2308.04079): استبدال بنية NeRF في بيئة الإنتاج
