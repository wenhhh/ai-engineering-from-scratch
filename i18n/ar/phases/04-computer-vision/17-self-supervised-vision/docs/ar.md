# 自监督视觉:SimCLR、DINO、MAE(رؤية ذاتية الإشراف  SimCLR، DINO، MAE)

> 标签是监督视觉的瓶──自监督预训练 消除了这种依赖: من 100M 张无标签图像学习视觉特征,再使用 10k 张有标签图像微调──

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 04 课（图像分类），阶段 4 第 14 课（视觉 Transformer）
**Time:** 约 75 分钟

## 學习目標 (تعليم أهداف)

- 理三类主要自监督方法:对比学习(SimCLR) 、教师学生(DINO) 、掩码重建(MAE),说明各自优化什么
- من التحقق من InfoNCE  الخسارة، شرح لماذا الحمولة 512 كان فعالا، بينما 32 سوف يفشل
- شرح 75% من نسبة الغطاء في MAE لماذا لا تختار بشكل متلقٍ، بالإضافة إلى الفرق بينها وبرنامج BERT
- استخدام DINOv2 أو MAE  ImageNet  نقطة تفتيش لإجراء تحليلات وملفات

## مشكلة (المشكلة)

监督式 ImageNet لديها 1.3M 张标签图像, التقديرات التجارية تكلفة 1000 مليون دولار. المجموعة البيانية الطبية والصناعية أصغر, التجارة أكثر تكلفة. كل فريق فيديو يسأل: هل يمكن أولا استخدام رخيصة بدون علامة التدريبات المسبقة، مثل يوتيوب   网页 التقاط الصور, شبكة الكاميرا فيديو, صواريخ القمر الصناعي, استعادة استخدام المجموعة الصغيرة مع علامة التدريب؟

التعلم المراقب الذاتي (SSL) هو السبب في ذلك. في عام 2003، تم تطوير نظام التعلم الذاتي (Vision Transformer) في لون أو JFT، والتي تم تدريبها على تطوير المعلومات.

观念变化在于,代理任务,即模型在训练中要完成任务,不必等于下游任务. 观念变化在于,代理任务,即模型在训练中要完成任务,不必等于下游任务. 重要的是,它必须迫使模型学习有用特征. 预测灰度图色,旋转图像并分旋转角度,遮蔽图像块重建,都曾有效.

## مفهوم (المفهوم)

### 三类方法 (ثلاثة عائلات)

```mermaid
flowchart LR
    A["对比学习<br/>SimCLR, MoCo, CLIP"] --> AT["拉近正样本对<br/>（同一图像，两次增强）<br/>推远负样本"]
    B["教师学生<br/>DINO, BYOL, iBOT"] --> BT["学生预测教师输出；<br/>教师权重是学生权重<br/>的指数移动平均"]
    C["掩码重建<br/>MAE, BEiT, SimMIM"] --> CT["遮蔽 75% 图像块；<br/>重建像素或<br/>词元目标"]

    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#fef3c7,stroke:#d97706
    style C fill:#dcfce7,stroke:#16a34a
```

### 对比学习(التعلم المُتناقض،SimCLR)

على تطبيق صورة واحدة مرتين، تحصل على اثنين من المشاهد. دعها تمر عبر نفس المعدل والرأس الصواريخ. تقليل هذه الخسارة: يجب أن تكون هذه الإثنين مقربة.

```
每批 2N 个视图中，正样本对 (z_i, z_j) 的损失：

   L_ij = -log( exp(sim(z_i, z_j) / tau) / sum_k in batch \ {i} exp(sim(z_i, z_k) / tau) )

sim = 余弦相似度
tau = 温度（标准值 0.1）
```

هذا هو InfoNCE 损失── كل نموذج حقيقي يحتاج إلى الكثير من النماذج السلبية، لذلك حجم الكمية مهم جدا، SimCLR 需要 512-8192──MoCo 引入保存过去批次特征动量队列(Momentum Queue) ، سوف يكون عدد النماذج السلبية مع حجم الكمية ──

### طريقة المعلم الطالب المعلم الطالب الدينو)

شبكة معمارية، تمييزها بين الطلاب والمعلمين.

```
loss = CE( student_output(view_1),  teacher_output(view_2) )
     + CE( student_output(view_2),  teacher_output(view_1) )

teacher_weights = m * teacher_weights + (1 - m) * student_weights   (m ≈ 0.996)
```

لماذا لا ينهار إلى 

DINOv2 سوف يمتد DINO  إلى 142M 张精选图像── الحصول على خصائص في صفر نموذج الاختبار فيديو مع密预测 في الوصول إلى أفضل حال

### 掩码重建 ((إعادة بناء مخفي،MAE)

遮蔽 ViT 75٪ من إدخال كتلة الصورة، فقط سوف تظهر 25٪ 送入编码器──小型解码器接收编码器输出، فضلا عن وضع الكلمات الاختفاء في موقع الاختفاء، هدف التدريب هو إعادة بناء الصور المظلمة بكتلة الصورة──

```
编码器：可见的 25% 图像块 -> 特征
解码器：特征 + 遮蔽位置的掩码词元 -> 重建像素
损失：仅在被遮蔽图像块上计算重建像素与原始像素的均方误差（MSE）
```

لتكون MAE فعالة

- **75% 遮蔽比例（Mask ratio）**: النسبة عالية، مما يجعل البرمجيات تتعلم التركيزات اللغوية. إذا تم إعادة بناء 25٪ فقط، فإن المهمة تكون بسيطة جداً، لأن التركيزات المجاورة ترتبط بالارتفاع، فإن CNN يمكن أن يتم بسهولة.
- **非对称编码器与解码器（Asymmetric encoder/decoder）**: الكبيرة في التكنولوجيا التكنولوجية 编码器只看可见图像块;小型解码器,8层、512 维,负责重建──预训比朴素BEiT 快3倍──
- **像素空间重建目标（Pixel-space reconstruction target）**: أكثر بكثير من BEIT لغة تكوين الهدف أكثر بساطة، في ViT 上效果也更好──

بعد التدريب، أترك المعدات، المعدات هي المعدات

### لماذا 75% وليس 15%

برت تغطي 15٪ من الكلمات، ميه تغطي 75٪.

- في كل لغة طبيعية، فإنّه من المُعقول أنّ التنبؤ بنسبة 15٪، لا يزال صعباً، لأنّ كلّ مكان يُظلّ فيه الكثير من التّضمينات المعقولة.
-                                                                                                                                                                                                                                                               

75% 足够高, يجعل مجرد الفضاء خارج لا يمكن حل المهمة, المعدات يجب أن تعرض صورة محتوياتها.

### 线性探测评估(قيام بتقييم بالمسحات الخطية)

بعد التدريب، والقياس المعياري هو**线性探测（Linear Probe）**:结编码器, استخدام ImageNet على خصائصها 标签训练单个线性分类器,报告 top-1 准确率──

- SimCLR ResNet-50: حوالي 71%(2020 سنة)
- دينو فيت-س/16: حوالي 77%(2021 سنة)
- MAE ViT-L/16: حوالي 76%(2022 سنة)
- DINOv2 ViT-g/14: حوالي 86%(2023 سنة)

الاختبار السريع يقيّم فقط الجودة؛ عادة ما يزيد التغييرات عن 2-5 نقاط مئوية، ولكن يخلط أيضاً في تأثيرات إعادة التدريب والخروج.

```figure
data-augmentation
```

## 动手构建(بنيها)

### 第 1 步:双视图增强流水线(خطوة 1: خط أنابيب زيادة المشاهد)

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

كل مرة__getitem__عودة إلى نفس الصورة، لا حاجة إلى علامة.

### 第2 步:InfoNCE 损失(خطوة 2: خسارة InfoNCE)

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

调用前对嵌入进行 L2 归一化──`tau=0.1`هو SimCLR 默认值; درجة الحرارة أقل, الخسارة أكثر وشدة, الحاجة إلى نموذج سلبي أكثر و أكثر.

### 第 3 步:المعلومات 基本检查(خطوة 3: التحقق من الصحة الصحية InfoNCE)

```python
z1 = F.normalize(torch.randn(16, 32), dim=-1)
z2 = z1.clone()
loss_same = info_nce(z1, z2, tau=0.1).item()
z2_random = F.normalize(torch.randn(16, 32), dim=-1)
loss_random = info_nce(z1, z2_random, tau=0.1).item()
print(f"InfoNCE with identical pairs:  {loss_same:.3f}")
print(f"InfoNCE with random pairs:     {loss_random:.3f}")
```

وتتسبب هذه المكافآت في خسائر أقل، وتقترب من 0−16 في الحجم الكبير والحرارة المنخفضة من مجموعات العينات، وتتسبب هذه المكافآت في حدوث$\log(2N-1) \approx \log(31) \approx 3.4$.

### 第 4 步:MAE 风格遮蔽(الخطوة 4: الاختفاء على النمط المميز)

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

简单、快速,给定种子后结果确定──实际 MAE 实现会批量处理,并保留独立掩码 لكل عينة──

## 实际使用(استعمل ذلك)

DINOv2 هو معيار الإنتاج لعام 2026:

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

768 维嵌入生成是现代图像检索的基础, 密对应和零样本迁移流水线的基础.

图文嵌入中的对应选择是 SigLIP أو OpenCLIP; بالنسبة لـ MAE 风格微调,`timm`المخزنة تزويد جميع الموظفين

## 交付成果(شحن ذلك)

本课产出:

- `outputs/prompt-ssl-pretraining-picker.md`: حسب حجم المجموعة البيانية、موارد الحساب و أسفل المهام اختيار SimCLR / MAE / DINOv2
- `outputs/skill-linear-probe-runner.md`: مهارات تقييم البحث الإلكتروني لترتيب المعدات المرتبطة بتعلامات البيانات

## 练习(تمارين)

1. **（简单）**验证: بالنسبة إلى التثبيتات الجيدة، فإن انخفاض درجة الحرارة سيؤدي إلى انخفاض خسارة InfoNCE  ؛ بالنسبة إلى التثبيتات السرية، فإن انخفاض درجة الحرارة سيؤدي إلى ارتفاع خسارة`tau in [0.05, 0.1, 0.2, 0.5]`علاقة مع الخسارة
2. **（中等）**实现 DINO 风格的中心缓冲区──展示没有中心化时,学生会在数轮内塌为常数向量──
3. **（困难）**في الدورة 10، تم تدريب مايه على CIFAR-100، وذلك على نطاق واسع.

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [SimCLR（Chen 等，2020）](https://arxiv.org/abs/2002.05709):对比学习参考
- [DINO（Caron 等，2021）](https://arxiv.org/abs/2104.14294):结合动量、中心化、化 معلم الطلاب
- [MAE（He 等，2022）](https://arxiv.org/abs/2111.06377):ViT's掩码自编码器预训练
- [DINOv2（Oquab 等，2023）](https://arxiv.org/abs/2304.07193):将自监督 ViT 扩展为生产可用特征
