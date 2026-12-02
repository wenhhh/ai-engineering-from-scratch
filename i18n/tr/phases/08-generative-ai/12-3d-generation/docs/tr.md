# 3D 生成(3D Nesil)

> 3D, en güçlü iki boyutlu veri biçimidir. 2023 yılının başlaması 3D Yükseklik. 2024 ile 2026 yılları arasında, üzerinde bir çok açıdan yayılmış ve 3D yeniden inşa edilmiş, tek bir ipucu sözcükten veya fotoğrafdan nesneler ve sahne üreten nesneler ve sahneler oluşmaktadır.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 4（视觉），阶段 8 · 07（潜空间扩散）
**Time:** ~45 分钟

## 问题(Problem)

3D 内容制作困难:

- **表示（Representation）。**网格(Mesh)、点云(Point Cloud)、体素网格(Voxel Grid)、有符号距离场(Signed Distance Field,SDF)、神经辐射场(Neural Radiance Field,NeRF)、3D 高斯──各有权衡──
- **数据稀缺。**ImageNet'in 14M 图像──最大干净 3D 数据集(Objaverse-XL,2023) yaklaşık 10M nesne, büyük miktarda质量低──
- **内存。**5123 vücut ızğı biçiminde 128M vücut ızğı bulunmaktadır; kullanılabilir durum NeRF Her ışın 1M 采样──生成比重建更难──
- **监督（Supervision）。**İki boyutlu görüntüler üç boyutlu görüntüler içerir.

2026 yıl tekniği 把两个问题分开:先用扩散模型生成*二维多视角图像*,再向这些图像拟合 *3D表示*,通常采用高斯(Gaussian Splatting) 

## 概念(Konsep)

![3D 生成：多视角扩散与 3D 重建](../assets/3d-generation.svg)

### 3,3D 高斯(Kerbl 等,2023)

Genel olarak, bir sahne yaklaşık 1M 个 3D 高斯组成的点云──每个有 59 个参数:位置(3) 协方差(6,或四元数 4 + 缩放 3)、不透明度(1) 球颜色(3 阶为 48,0 阶为 3)。

染 = 投影 + alpha 合成──速度快(4090 上 1080p 约 100 fps),可微──用梯度下降(Gradient Descent) 拟合真相,消费级 GPU 上 5 至 30 分钟可拟合一个场景──

2023-2024 yılları için iki sonraki yenilik:
- **生成式高斯泼溅（Generative Gaussian Splats）。**LGM、LRM、InstantMesh 等 modelleri doğrudan bir veya daha az görüntüden görüntü tahminleri
- **4D 高斯泼溅（4D Gaussian Splatting）。**Bu nedenle, hareketli bir ortamda hareket etmeyi sürdürmek için,

### 多视角扩散(Kulti-görüş yayılması)

微调预训图像扩散模型,文本提示词或单图生成同一物体多个一致视角──代表有零123(Liu等,2023)、MVDream(Shi等,2023)、SV3D(Stability,2024)、CAT3D(Google,2024)── genellikle nesne etrafındaki 4 ila 16 个视角, tekrar高斯 通过或NeRF 升级到三维──

### 文本到 3D 流水线(Message-to-3D boru hattı)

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

2025-2026 yılları yönü: doğrudan metin to net格 modeli, oyun motoruna uygun PBR malzemeleri ile birlikte.

### NeRF 背景(NeRF (tüm bağlam için)

Gökyüzü'nün en büyük bir kısmı.`(x, y, z, view direction)`, Dışarı çıkış`(color, density)`❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖  ❖ ❖ ❖                                                                                                             

```figure
v4-3d-multiview
```

## 动手实现(Build It)

`code/main.py`实现玩具二维高斯拟合:将合成目标图像(平滑渐变) olarak ifade edilir.

### 第 1 步:二维高斯(Adım 1: 2D Gaussian splat)

```python
def gaussian_at(x, y, gaussian):
    px, py = gaussian["pos"]
    sigma = gaussian["sigma"]
    d2 = (x - px) ** 2 + (y - py) ** 2
    return math.exp(-d2 / (2 * sigma * sigma))
```

### 第 2 步:对求和染(Adım 2: yerlerin toplamıyla göster)

```python
def render(image_size, gaussians):
    img = [[0.0] * image_size for _ in range(image_size)]
    for g in gaussians:
        for y in range(image_size):
            for x in range(image_size):
                img[y][x] += g["color"] * gaussian_at(x, y, g)
    return img
```

Gerçek 3D yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yükseklik yüksek

### 第 3 步:梯度下降拟合(Adım 3: Dönüşe göre uyumlu)

```python
for step in range(steps):
    pred = render(size, gaussians)
    loss = mse(pred, target)
    gradients = compute_grads(pred, target, gaussians)
    update(gaussians, gradients, lr)
```

## 常见陷(Şeytanlar)

- **视角不一致。**独立生成四视角,若物体结构相互冲突,3D 拟合就模糊──修复: Ortak dikkatin çok yönlü yayılması──
- **背面幻觉（Back-side Hallucination）。**Tek bir 3D resim, görünmeyen bir yüzü yaratmak zorundadır.
- **高斯泼溅数量爆炸。**无束训练增长到10M 并过拟合──原始 3D-GS 论文中的增密与剪枝启动式必不可──
- **拓扑问题（Topology Issues）。**SDF'den alınan ağlar genellikle delikli veya kendiliğinden kullanılır.
- **训练数据许可证。**Objaverse'in lisans karışımı, ticari kullanım kısıtlaması modelden farklıdır.

## 实际应用(Use It)

| 任务 | 2026 年选择 |
|------|-----------|
| 从照片重建场景 | 高斯泼溅（3DGS、Gsplat、Scaniverse） |
| 游戏用文本到 3D 物体 | Meshy 4 或 Rodin Gen-1.5（PBR 输出） |
| 图像到 3D | Hunyuan3D 2.0、TripoSR、InstantMesh |
| 少图新视角合成 | CAT3D、SV3D |
| 动态场景重建 | 4D Gaussian Splatting |
| 虚拟形象／着装人体 | Gaussian Avatar、HUGS |
| 研究／最先进方案 | 上周刚发布的方法 |

Oyun veya elektronik akış su hattında teslimat 3D üretim: Meshy 4 veya Rodin Gen-1.5 输出可直接进入 Unity/Unreal 的 PBR 网格──

## 交付成果(Gemiş Yap)

保存 `outputs/skill-3d-pipeline.md` beceriler 3D 简报(输入:文本/单图/少图;输出:网格//NeRF;用途:染/游戏/虚拟现实(VR)),输出:流水线(多视角扩散加拟合,或直接网格模型)、基模型、代、预算拓后处理、所需材质通道──

## 练习(Eğitimler)

1. **简单。**4/1664'e kadar.`code/main.py`, hedef karşılığı son ortalama hata raporlar
2. **中等。**扩展为彩色高斯(RGB), yeniden inşa edilmesini onaylayın
3. **困难。**50 张照片采集重建真实物体,报告拟合时间及留出视角上最终结构相似性(Struktural Similarity,SSIM) ⋅

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 3D 高斯泼溅（3D Gaussian Splatting） | “3DGS” | 场景表示为 3D 高斯云，采用可微 alpha 合成渲染。 |
| NeRF | “神经辐射场” | 在三维点输出颜色与密度的 MLP，以射线积分渲染。 |
| 三平面（Triplane） | “三个二维平面” | 将三维分解为三个轴对齐二维特征网格，比体积表示便宜。 |
| SDS | “分数蒸馏采样” | 用二维扩散分数作为伪梯度训练 3D 模型。 |
| 多视角扩散（Multi-view Diffusion） | “一次多个视角” | 输出一批一致相机视角的扩散模型。 |
| PBR | “基于物理的渲染” | 含反照率、粗糙度、金属度、法线通道的材质。 |
| 增密（Densification） | “增加泼溅” | 3DGS 训练启发式：在高梯度区域拆分／克隆泼溅。 |

## 生产说明:3D 尚无共同基础(İşlem notu: 3D'de henüz ortak bir altyapı yok)

图像(潜空间扩散加 DiT) 和视频(时空 DiT),2026 yıl 3D 没有单一主导运行时──生产决策树按表示分叉:

- **NeRF／三平面。**推理是射线步进 (Ray Marching)加每采样点一次 MLP 前向传播──5122 染需要数百万次 MLP 前向传播──大批量处理射线采样;SDPA/xformers 可应用──
- **多视角扩散加 LRM 重建。**两段流水线──阶段 1(多视角 DiT) ise 7. sınıf ile aynı yayılma sunucusu;阶段 2(LRM Transformer) için bir video uygulaması, tek bir yayılma için genel bir gecikme biçimi, bu nedenle her bir aşamada seçilen servisin temel dilini oluşturur.
- **SDS／DreamFusion。** Asset optimization, not recommendation yapılandırma, not request processing

2026 yılının çoğu ürün için, doğru şablon, talep üzerine çok yönlü bir yayım, 3DGS olarak yeniden inşa edilmek, 3DGS'i gerçek zamanlı olarak görmek için kullanmak.

## 延伸阅读(Daha Fazla Okumak)

- [Mildenhall 等（2020）：NeRF：将场景表示为神经辐射场（NeRF: Representing Scenes as Neural Radiance Fields）](https://arxiv.org/abs/2003.08934)NeRF.
- [Kerbl 等（2023）：用于实时辐射场渲染的 3D 高斯泼溅（3D Gaussian Splatting for Real-Time Radiance Field Rendering）](https://arxiv.org/abs/2308.04079)Üç tane.
- [Poole 等（2022）：DreamFusion：使用二维扩散实现文本到 3D（DreamFusion: Text-to-3D using 2D Diffusion）](https://arxiv.org/abs/2209.14988)- SDS.
- [Liu 等（2023）：Zero-1-to-3：零样本单图到 3D 物体（Zero-1-to-3: Zero-shot One Image to 3D Object）](https://arxiv.org/abs/2303.11328)- ZERO123
- [Shi 等（2023）：MVDream](https://arxiv.org/abs/2308.16512):多视角扩散──
- [Hong 等（2023）：LRM：用于单图到 3D 的大型重建模型（LRM: Large Reconstruction Model for Single Image to 3D）](https://arxiv.org/abs/2311.04400)- Ne?
- [Gao 等（2024）：CAT3D：用多视角扩散模型在 3D 中创造一切（CAT3D: Create Anything in 3D with Multi-View Diffusion Models）](https://arxiv.org/abs/2405.10314)- Evet.
- [Stability AI（2024）：Stable Video 3D（SV3D）](https://stability.ai/research/sv3d-novel-multi-view-synthesis-and-3d-generation-from-a-single-image-using-latent-video-diffusion)- Evet.
