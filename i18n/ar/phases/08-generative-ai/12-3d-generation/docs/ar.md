# 3D 生成(3D الجيل)

> 3D هو أكثر أنماط إعداد البيانات الثنائية الأبعاد القوة. الاختراق في عام 2023 هو 3D 高斯── 2024 إلى 2026 تقدم في إنتاجها على الدوام وفرض العديد من المشاهد التوسع مع 3D إعادة بناء، من كلمات أو صور واحدة إنتاج الأشياء والمشهد.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 4（视觉），阶段 8 · 07（潜空间扩散）
**Time:** ~45 分钟

## مشكلة (المشكلة)

3D  محتوى صنع困难:

- **表示（Representation）。**网格(شبكة)、点云(Point Cloud)、体素网格(Voxel Grid)、有符号距离场(Signed Distance Field,SDF)、神经辐射场(Neural Radiance Field,NeRF)、3D 高斯──各有权衡──
- **数据稀缺。**ImageNet لديها 14M 图像──最大干净 3D 数据集(Objaverse-XL,2023) حوالي 10M أشياء، 大多质量低──
- **内存。**5123 جسم素网格有 128M 体素;可用场景 NeRF كل إشعاع يحتاج إلى 1M 采样──生成比重建更难──
- **监督（Supervision）。**الصور الثانية الأبعاد لديها الصور الثلاثية الأبعاد عادة ما تكون هناك عدد قليل من الرؤى الثانية الأبعاد، تحتاج إلى رفعها إلى ثلاثة الأبعاد.

2026 سنة التقنية把两个问题分开: أولا استخدام نموذج التوسع لتوليد* صور بصورة متعددة الأبعاد*, وإعادة إلى هذه الصور * 3D 表示*, عادة باستخدام高斯(Gaussian Splatting)。

## مفهوم (المفهوم)

![3D 生成：多视角扩散与 3D 重建](../assets/3d-generation.svg)

### عرض: 3D 高斯(Kerbl 等,2023)

将场景表示为约 1M 个 3D 高斯组成的点云──每个有 59 个参数:位置(3) 协方差(6,或四元数 4 + 缩放 3)、不透明度(1) 球颜色(3 阶为 48,0 阶为 3)。

染 = 投影 + alpha 合成──速度快(4090 上 1080p 约 100 fps),可微──用梯度下降(Gradient Descent) 拟合真相,消费级 GPU 上 5 至 30 分钟可拟合一个场景──

اثنين من المشاريع التالية لسنة 2023 إلى 2024:
- **生成式高斯泼溅（Generative Gaussian Splats）。**LGM、LRM、InstantMesh وغيرها من النماذج مباشرة من 1张 أو عدد قليل من الصور
- **4D 高斯泼溅（4D Gaussian Splatting）。**لـ "الاضافة إلى التحولات، "

### 多视角扩散 ((انشطاع متعدد المشاهدات)

微调预训练图像扩散模型,从文本提示词或单图生成同一物体多个一致视角──代表有零123(Liu 等,2023)、MVDream(Shi 等,2023)、SV3D(Stability,2024)、CAT3D(Google,2024)──通常输出 4 إلى 16 个视角 حول الارض،再通过高斯或NeRF 提升到三维──

### 文本到 3D 流水线(نص إلى خطوط الأنابيب 3D)

| 模型 | 输入 | 输出 | 时间 |
|-------|-------|--------|------|
| DreamFusion（2022） | 文本 | 通过分数蒸馏采样（Score Distillation Sampling，SDS）得到 NeRF | 每资产约 1 小时 |
| Magic3D | 文本 | 网格与纹理 | ~40 分钟 |
| Shap-E（OpenAI，2023） | 文本 | 隐式 3D | ~1 分钟 |
| SJC / ProlificDreamer | 文本 | NeRF／网格 | ~30 分钟 |
| LRM（Meta，2023） | 图像 | 三平面（Triplane） | ~5 s |
| InstantMesh（2024） | 图像 | 网格 | ~10 s |
| SV3D（Stability，2024） | 图像 | 新视角 | ~2 分钟 |
| CAT3D（Google，2024） | 1 至 64 张图像 | 3D NeRF | ~1 分钟 |
| TripoSR（2024） | 图像 | 网格 | ~1 s |
| Meshy 4（2025） | 文本与图像 | 基于物理渲染（Physically-Based Rendering，PBR）网格 | ~30 s |
| Rodin Gen-1.5（2025） | 文本与图像 | PBR 网格 | ~60 s |
| Tencent Hunyuan3D 2.0（2025） | 图像 | 网格 | ~30 s |

2025 إلى 2026 سنة الاتجاه: مباشرة المقال إلى النموذج الشبكي، مع المواد PBR الملائمة لمحركات اللعب.

### نيف 背景(نيف (للمواقف))

神经辐射场(ميلدنهول 等,2020)`(x, y, z, view direction)`, الخروج`(color, density)` على طول الأشعة  الجودة الجديدة للصناعة أفضل من الاختبار، ولكن الوصول بطيء 100 إلى 1000 مرة  معظم الاستخدامات الحقيقية قد تم استبدالها، لا تزال تستحوذ على النشاطات البحثية 

```figure
v4-3d-multiview
```

## 动手实现(بنيها)

`code/main.py`实现玩具二维高斯拟合:将合成目标图像(平滑渐变) يعبر عن二维高斯之和──用梯度下降优化位置、颜色和协方差以匹配目标──你会看到两个核心操作:前向染(与阿尔法 合成) 和梯度下降拟合──

### 第 1 步:二维高斯(خطوة 1: 2D غوسيان)

```python
def gaussian_at(x, y, gaussian):
    px, py = gaussian["pos"]
    sigma = gaussian["sigma"]
    d2 = (x - px) ** 2 + (y - py) ** 2
    return math.exp(-d2 / (2 * sigma * sigma))
```

### 第2 步:对求和染(الخطوة 2: تقديم عن طريق جمع البقع)

```python
def render(image_size, gaussians):
    img = [[0.0] * image_size for _ in range(image_size)]
    for g in gaussians:
        for y in range(image_size):
            for x in range(image_size):
                img[y][x] += g["color"] * gaussian_at(x, y, g)
    return img
```

3D الحقيقي 高斯 حسب الدرجة

### 第 3 步:梯度下降拟合(خطوة 3: تناسب بالنزول المرتفعي)

```python
for step in range(steps):
    pred = render(size, gaussians)
    loss = mse(pred, target)
    gradients = compute_grads(pred, target, gaussians)
    update(gaussians, gradients, lr)
```

## عادةً ما تكون في حيل

- **视角不一致。**独立生成四视角,若物体结构相互冲突,3D 拟合就模糊──修复:多视角扩散的共享注意力──
- **背面幻觉（Back-side Hallucination）。**单图转3D 必须模拟未见的面,质量波动很大.
- **高斯泼溅数量爆炸。**无束训练增长到10M 并过拟合── 原始 3D-GS 论文 密度 والقطع الإطلاق ضرورية──
- **拓扑问题（Topology Issues）。**من مخبأة المجال (SDF)提取的网格常有孔洞或自交──交付前运行重网格化器,如Blender的体素重网格化──
- **训练数据许可证。**الموافقة على استخدام الموديل مختلفة عن الموديل.

## 实际应用(استعمل ذلك)

| 任务 | 2026 年选择 |
|------|-----------|
| 从照片重建场景 | 高斯泼溅（3DGS、Gsplat、Scaniverse） |
| 游戏用文本到 3D 物体 | Meshy 4 或 Rodin Gen-1.5（PBR 输出） |
| 图像到 3D | Hunyuan3D 2.0、TripoSR、InstantMesh |
| 少图新视角合成 | CAT3D、SV3D |
| 动态场景重建 | 4D Gaussian Splatting |
| 虚拟形象／着装人体 | Gaussian Avatar、HUGS |
| 研究／最先进方案 | 上周刚发布的方法 |

في اللعبة أو الإلكترونية 流水线中交付生产 3D:Meshy 4 أو Rodin Gen-1.5 输出可直接进入 Unity/Unreal 的 PBR 网格──

## 交付成果(شحن ذلك)

保存 `outputs/skill-3d-pipeline.md` مهارات الاستخدام 3D 简报(输入:文本/单图/少图;输出:网格//NeRF;用途:染/游戏/虚拟现实(VR)),输出:流水线(多视角扩散加拟合,或直接网格模型)

## 练习(تمارين)

1. **简单。**وذلك في 4/1664`code/main.py`، تقرير الأخطاء المتوسط النهائي للهدف
2. **中等。**扩展为彩色高斯(RGB) ، تأكد إعادة بناء مطابقة لنموذج اللون المستهدف
3. **困难。**استخدام gsplat أو Nerfstudio من 50 张照片采集重建真实物体,报告拟合时间及留出视角上的最终结构相似性(

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 3D 高斯泼溅（3D Gaussian Splatting） | “3DGS” | 场景表示为 3D 高斯云，采用可微 alpha 合成渲染。 |
| NeRF | “神经辐射场” | 在三维点输出颜色与密度的 MLP，以射线积分渲染。 |
| 三平面（Triplane） | “三个二维平面” | 将三维分解为三个轴对齐二维特征网格，比体积表示便宜。 |
| SDS | “分数蒸馏采样” | 用二维扩散分数作为伪梯度训练 3D 模型。 |
| 多视角扩散（Multi-view Diffusion） | “一次多个视角” | 输出一批一致相机视角的扩散模型。 |
| PBR | “基于物理的渲染” | 含反照率、粗糙度、金属度、法线通道的材质。 |
| 增密（Densification） | “增加泼溅” | 3DGS 训练启发式：在高梯度区域拆分／克隆泼溅。 |

## 生产说明:3D 尚无共同基础(لاحظة الإنتاج: 3D ليس لديها أساس مشترك بعد)

不像图像(潜空间扩散加 DiT) 和视频(时空 DiT),2026 年 3D 没有单一主导运行时──生产决策树按表示分叉:

- **NeRF／三平面。**推理是射线步进(Ray Marching)加每采样点一次 MLP 前向传播──5122 染需要数百万次 MLP 前向传播──大批量处理射线采样;SDPA/xformers 可应用──
- **多视角扩散加 LRM 重建。**两阶段流水线──阶段 1(多视角 DiT) هو نفس الخادم التوسع في المرحلة 07 课程;阶段 2(LRM Transformer) على تنفيذ المرحلة الواحدة إلى المرحلة الأولى للتوزيع──整体延迟形态为扩散加单次传播,根据此为各阶段选择服务原语──
- **SDS／DreamFusion。** تحسين الأصول، وليس التوصيات.

بالنسبة لمعظم منتجات عام 2026 ، فإن الحل الصحيح هو على الطلب أن يتم تشغيل多视角扩散 ، والانشاء بشكل مختلف إلى 3DGS ، وتقديم 3DGS 实时查看── بحيث يتم تقسيم الحمل بشكل واضح إلى GPU 推理服务器(快) وآثار تحسينات الإنترنت(慢)──

## 延伸阅读(تعالي القراءة)

- [Mildenhall 等（2020）：NeRF：将场景表示为神经辐射场（NeRF: Representing Scenes as Neural Radiance Fields）](https://arxiv.org/abs/2003.08934)(نيرف)
- [Kerbl 等（2023）：用于实时辐射场渲染的 3D 高斯泼溅（3D Gaussian Splatting for Real-Time Radiance Field Rendering）](https://arxiv.org/abs/2308.04079)3DGS
- [Poole 等（2022）：DreamFusion：使用二维扩散实现文本到 3D（DreamFusion: Text-to-3D using 2D Diffusion）](https://arxiv.org/abs/2209.14988)(أو (إسديس
- [Liu 等（2023）：Zero-1-to-3：零样本单图到 3D 物体（Zero-1-to-3: Zero-shot One Image to 3D Object）](https://arxiv.org/abs/2303.11328)صفر123..
- [Shi 等（2023）：MVDream](https://arxiv.org/abs/2308.16512):多视角扩散──
- [Hong 等（2023）：LRM：用于单图到 3D 的大型重建模型（LRM: Large Reconstruction Model for Single Image to 3D）](https://arxiv.org/abs/2311.04400):LRM
- [Gao 等（2024）：CAT3D：用多视角扩散模型在 3D 中创造一切（CAT3D: Create Anything in 3D with Multi-View Diffusion Models）](https://arxiv.org/abs/2405.10314)-كيت 3دي
- [Stability AI（2024）：Stable Video 3D（SV3D）](https://stability.ai/research/sv3d-novel-multi-view-synthesis-and-3d-generation-from-a-single-image-using-latent-video-diffusion). (سيف3دي)
