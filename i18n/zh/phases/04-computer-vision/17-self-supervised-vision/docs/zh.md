# 自监督视觉:SimCLR、DINO、MAE(自主监督视觉 SimCLR,DINO,MAE)

> 标签是监督视觉的瓶──自监督预训练消除了这种依赖:从100M张无标签图像学习视觉特征,再使用10k张有标签图像微调──

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 04 课（图像分类），阶段 4 第 14 课（视觉 Transformer）
**Time:** 约 75 分钟

## 学习目标 (学习目标)

- 理三类主要自监督方法:对比学习(SimCLR) 、教师学生(DINO) 、掩码重建(MAE),说明各自优化什么
- 由于零实现InfoNCE损失,解释为什么批量大小512有效,而32会失败
- 解释为什么MAE的75%遮蔽比例不随意选择,以及与BERT文本的15%遮蔽比例的区别
- 使用DINOv2或MAE的图像网检查点进行线性探测与零样本检查

## 问题问题问题

监督式图像网有1.3亿张标签图像,标签估计成本达1000万美元.医疗和工业数据集较小,标签更贵.每个视频团队都会问:能否先使用便宜的无标签数据预训,例如YouTube,网页抓取图像,网络摄像头录像,卫星扫描,再使用小型有标签集微调?

自监督学习(自监督学习,SSL)就是答案. 在LAION或JFT上训练的现代自监督视觉变压器 (现代自监督视觉变压器,ViT),微调后能达到或超过监督式图像网准确率.相比监督预训练,它向检测,分区,深度等下游任务的迁移也更好.

观念变化在于,代理任务,即模型在训练中要完成的任务,不必与下游任务等.重要的是,它必须迫使模型学习有用的特征.

## 概念:概念

### 三类方法 (三个家庭)

```mermaid
flowchart LR
    A["对比学习<br/>SimCLR, MoCo, CLIP"] --> AT["拉近正样本对<br/>（同一图像，两次增强）<br/>推远负样本"]
    B["教师学生<br/>DINO, BYOL, iBOT"] --> BT["学生预测教师输出；<br/>教师权重是学生权重<br/>的指数移动平均"]
    C["掩码重建<br/>MAE, BEiT, SimMIM"] --> CT["遮蔽 75% 图像块；<br/>重建像素或<br/>词元目标"]

    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#fef3c7,stroke:#d97706
    style C fill:#dcfce7,stroke:#16a34a
```

### 对于比学习 (反向学习,SimCLR)

对于一个图像应用,两次随机增强,得到两个视图.让它们通过相同的编码器和投影头. 减少这样的损失:

```
每批 2N 个视图中，正样本对 (z_i, z_j) 的损失：

   L_ij = -log( exp(sim(z_i, z_j) / tau) / sum_k in batch \ {i} exp(sim(z_i, z_k) / tau) )

sim = 余弦相似度
tau = 温度（标准值 0.1）
```

这就是InfoNCE损失. 每个正品样本需要大量负面样本,因此批量大小很重要,SimCLR需要512-8192――MoCo 引入保存过去批量特征的动量队列.

### 教师学生方法 (教师-学生,DINO)

两个同架网络,分别是学生和教师.教师权重是学生权重的指数移动平均.

```
loss = CE( student_output(view_1),  teacher_output(view_2) )
     + CE( student_output(view_2),  teacher_output(view_1) )

teacher_weights = m * teacher_weights + (1 - m) * student_weights   (m ≈ 0.996)
```

为什么不会塌成预测常数:教师输出经过中心化),减去各维平均值,以及化化),除以较小温度──中心化防止某一维占主导,化防止输出塌为均分布──

果视频检查与密预测中获得的特征达到当前最佳的状态,SOTA)水平.

### 掩码重建 (掩盖重建,MAE)

遮蔽VIT 输入的75% 图像块,只会看到25% 输入编码器──小型解码器接收编码器输出,以及放置在遮蔽位置的掩码词元,训练目标是重建被遮蔽的图像块的像素──

```
编码器：可见的 25% 图像块 -> 特征
解码器：特征 + 遮蔽位置的掩码词元 -> 重建像素
损失：仅在被遮蔽图像块上计算重建像素与原始像素的均方误差（MSE）
```

为了使MAE 有效的关键设计:

- **75% 遮蔽比例（Mask ratio）**由于相邻像素高度相关,如果只重建25%,任务几乎太简单,CNN就能轻松完成.
- **非对称编码器与解码器（Asymmetric encoder/decoder）**编码器只看可见图像块;小型解码器,8层,512维,负责重建――预训比朴素 BEiT 快3倍――
- **像素空间重建目标（Pixel-space reconstruction target）**作为一个比特的词汇化目标更简单,在ViT上效果也更好.

预训练后丢弃解码器,编码器就是特征提取器.

### 为什么是75%而不是15%?

含量在信息密度中.

- 尽管预测只有15%,但仍然很难,因为每个遮蔽位置都有很多合理补充.
- 图像块的较低,未遮蔽的邻域通常几乎可以精确确定被遮蔽的图像块的像素.

编码器必须显示图像内容.

### 线性探测评估 (线性探测评估)

自监督预训练后,标准评估是**线性探测（Linear Probe）**编码器,在其特征上使用ImageNet标签训练单个线性分类器,报告前一准确率──

- 据悉,该公司的产品价格在中国的总产量上达到了71%的水平.
- 子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子
- 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果: 果:
- 子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子子

线性探测纯粹衡量特征质量;微调通常增加2-5个百分点,但也混入了重新训练输出头的影响.

```figure
data-augmentation
```

## 动手构建(建造它)

### 第1步:双视图增强流水线(第一步:双视图增强管道)

```python
import torch
import torchvision.transforms as T

two_view_train = lambda: T.Compose([
    T.RandomResizedCrop(96, scale=(0.2, 1.0)),
    T.RandomHorizontalFlip(),
    T.ColorJitter(0.4, 0.4, 0.4, 0.1),
    T.RandomGrayscale(p=0.2),
    T.ToTensor(),
])


class TwoViewDataset(torch.utils.data.Dataset):
    def __init__(self, base):
        self.base = base
        self.aug = two_view_train()

    def __len__(self):
        return len(self.base)

    def __getitem__(self, i):
        img, _ = self.base[i]
        v1 = self.aug(img)
        v2 = self.aug(img)
        return v1, v2
```

每次__getitem__返回同一图像的两个增强视图,不需要标签.

### 第2步:信息损失 (步骤2:信息损失)

```python
import torch.nn.functional as F

def info_nce(z1, z2, tau=0.1):
    """
    z1, z2: (N, D) L2-normalised embeddings of paired views
    """
    N, D = z1.shape
    z = torch.cat([z1, z2], dim=0)  # (2N, D)
    sim = z @ z.T / tau              # (2N, 2N)

    mask = torch.eye(2 * N, dtype=torch.bool, device=z.device)
    sim = sim.masked_fill(mask, float("-inf"))

    targets = torch.cat([torch.arange(N, 2 * N), torch.arange(0, N)]).to(z.device)
    return F.cross_entropy(sim, targets)
```

调用前对嵌入进行L2归结.`tau=0.1`是 SimCLR 默认值;温度越低,损失越尖,需要的负样本越多.

### 第3步:信息基本检查(步骤3:健康检查信息NCE)

```python
z1 = F.normalize(torch.randn(16, 32), dim=-1)
z2 = z1.clone()
loss_same = info_nce(z1, z2, tau=0.1).item()
z2_random = F.normalize(torch.randn(16, 32), dim=-1)
loss_random = info_nce(z1, z2_random, tau=0.1).item()
print(f"InfoNCE with identical pairs:  {loss_same:.3f}")
print(f"InfoNCE with random pairs:     {loss_random:.3f}")
```

同样配对应产生较低的损失,大批量和低温下接近0〜16对样本批量,随机配对应产生$\log(2N-1) \approx \log(31) \approx 3.4$,我知道.

### 第4步:MAE 风格遮蔽 (步骤4:MAE风格掩饰)

```python
def random_mask_indices(num_patches, mask_ratio=0.75, seed=0):
    g = torch.Generator().manual_seed(seed)
    n_keep = int(num_patches * (1 - mask_ratio))
    perm = torch.randperm(num_patches, generator=g)
    visible = perm[:n_keep]
    masked = perm[n_keep:]
    return visible.sort().values, masked.sort().values


num_patches = 196
visible, masked = random_mask_indices(num_patches, mask_ratio=0.75)
print(f"visible: {len(visible)} / {num_patches}")
print(f"masked:  {len(masked)} / {num_patches}")
```

简单、快速,给定种子后结果确定――实际上,MAE 实现了批量处理,并保留了每个样本的独立掩码――

## 实际使用(使用它)

诺二是2026年生产标准:

```python
import torch
from transformers import AutoImageProcessor, AutoModel

processor = AutoImageProcessor.from_pretrained("facebook/dinov2-base")
model = AutoModel.from_pretrained("facebook/dinov2-base")
model.eval()

# Per-image embeddings for zero-shot retrieval
with torch.no_grad():
    inputs = processor(images=[pil_image], return_tensors="pt")
    outputs = model(**inputs)
    embedding = outputs.last_hidden_state[:, 0]  # CLS token
```

生成的768维嵌入是现代图像检查的基础,密对应和零样本迁移流水线的基础.

图文嵌入中的对应选择是 SigLIP或 OpenCLIP;对于 MAE风格微调,`timm`仓库提供所有 MAE 检查点.

## 交付成果(发送它)

本课产出:

- `outputs/prompt-ssl-pretraining-picker.md`根据数据集规模,计算资源和下游任务选择 SimCLR / MAE / DINOv2 的提示词.
- `outputs/skill-linear-probe-runner.md`编码器和标签数据集编写线性探测评估的技能.

## 练习(练习)

1. **（简单）**验证:对于良好的嵌入,降温会使InfoNCE损失降低;对于随机嵌入,降温会使损失上升――绘画`tau in [0.05, 0.1, 0.2, 0.5]`与损失的关系图
2. **（中等）**实现DINO风格的中心缓冲区――展示没有中心化时,学生会在数轮内塌为常数向量――
3. **（困难）**报告第10个课程的TinyUNet主导,在CIFAR-100上训练MAE──报告第10、50、200轮线性探测准确率──展示在同一包含1000张图像的子集中,MAE预训后线性探测优于零监督训练的线性探测──

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 自监督（Self-supervised） | “无需标签” | 用代理任务从无标签数据产生有用表示 |
| 代理任务（Pretext task） | “替代任务” | 自监督学习期间使用的目标，例如重建图像块、匹配视图，预训练后丢弃 |
| 线性探测（Linear probe） | “冻结编码器加线性头” | 标准自监督评估，只在冻结特征上训练线性分类器 |
| InfoNCE | “对比损失” | 对余弦相似度做 softmax，正样本对作为目标类别，其余都是负样本 |
| 指数移动平均教师（EMA teacher） | “移动平均教师” | 教师权重是学生权重的指数移动平均，BYOL、MoCo、DINO 使用此方法 |
| 遮蔽比例（Mask ratio） | “隐藏图像块的百分比” | MAE 中被遮蔽图像块的占比，视觉为 75%，文本为 15% |
| 表示坍塌（Representation collapse） | “常数输出” | 编码器对所有输入输出同一常数向量的自监督失败，可用中心化、锐化或负样本防止 |
| DINOv2 | “生产自监督主干” | Meta 2023 年的自监督 ViT，2026 年最强的通用图像特征 |

## 延伸阅读(进一步阅读)

- [SimCLR（Chen 等，2020）](https://arxiv.org/abs/2002.05709)对于学习参考
- [DINO（Caron 等，2021）](https://arxiv.org/abs/2104.14294)结合动量,中心化,变化的教师学生方法
- [MAE（He 等，2022）](https://arxiv.org/abs/2111.06377)维特的掩码自编码器预训练
- [DINOv2（Oquab 等，2023）](https://arxiv.org/abs/2304.07193):将自监督 ViT 扩展为生产可用的特征
