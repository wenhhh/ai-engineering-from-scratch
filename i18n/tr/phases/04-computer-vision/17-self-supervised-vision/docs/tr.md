# 自监督视觉:SimCLR、DINO、MAE(Özünle denetim gören  SimCLR, DINO, MAE)

> 标签是监督视觉的瓶──自监督预训练 已消除这种依赖: 100M 张无标签图像学习视觉特征,再使用 10k 张有标签图像微调──

**Type:** Learn + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 04 课（图像分类），阶段 4 第 14 课（视觉 Transformer）
**Time:** 约 75 分钟

## 学习目标(Eğitim hedefleri)

- 理三类主要自监督方法:对比学习(SimCLR) 、教师学生(DINO) 、掩码重建(MAE),说明各自优化什么
- InfoNCE  Kayıpları, neden büyük 512 ürünler etkili, 32 ise başarısız olduğunu açıklamak
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- DINOv2 veya MAE'nin ImageNet'i kullanın  kontrol noktası                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          

## 问题(Problem)

监督式 ImageNet'in 1.3M 张标签图像, 标签估计成本 1000 milyon dolar. 标签数据集较小,标签较贵. 标签较贵. 标签较小,标签较贵. 标签较小,标签较小,标签较小,标签较小,微调等, 标签较小的数据预训, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签较小的, 标签等, 标签等等, 标签等等等等, 标签等等等, 标签等等等等等等, 标签等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等

Kendiliğinden denetimli öğrenme, SSL) İşte cevap. Lajon veya JFT'de eğitimli modern kendiliğinden denetimli görsel dönüştürücü, Vision Transformer, ViT),微调后能达到或超过监督式 ImageNet 准确率──

观念变化在于,代理任务,即模型在训练中要完成任务,不必等于下游任务――; önemli olan, modelin yararlı özellikleri öğrenmesini zorlamak zorunda olmasıdır.

## 概念(Konsep)

### Üç aile)

```mermaid
flowchart LR
    A["对比学习<br/>SimCLR, MoCo, CLIP"] --> AT["拉近正样本对<br/>（同一图像，两次增强）<br/>推远负样本"]
    B["教师学生<br/>DINO, BYOL, iBOT"] --> BT["学生预测教师输出；<br/>教师权重是学生权重<br/>的指数移动平均"]
    C["掩码重建<br/>MAE, BEiT, SimMIM"] --> CT["遮蔽 75% 图像块；<br/>重建像素或<br/>词元目标"]

    style A fill:#dbeafe,stroke:#2563eb
    style B fill:#fef3c7,stroke:#d97706
    style C fill:#dcfce7,stroke:#16a34a
```

### Çeviri: (Since)

Bir resim uygulaması için iki kez hızlandırılır, iki görüntü elde edilir. Bu iki görüntü aynı kodlayıcı ile proje başlığı ile geçsin. Bu gibi bir kayıpı en aza indirmek için:

```
每批 2N 个视图中，正样本对 (z_i, z_j) 的损失：

   L_ij = -log( exp(sim(z_i, z_j) / tau) / sum_k in batch \ {i} exp(sim(z_i, z_k) / tau) )

sim = 余弦相似度
tau = 温度（标准值 0.1）
```

Bu, InfoNCE  kaybı. Her gerçek örnek çok fazla negatif örnek gerektirir, bu nedenle toplu büyüklük önemlidir. SimCLR 512-8192 gerektirir.

### Öğrenci-öğrenci,DINO)

两个同架构网络,分别是学生与教师――教师权重是学生权重的指数移动平均(Exponential Moving Average,EMA)――两者都接收图像增强视图――训练学生输出匹配教师输出,不使用显式负样本――

```
loss = CE( student_output(view_1),  teacher_output(view_2) )
     + CE( student_output(view_2),  teacher_output(view_1) )

teacher_weights = m * teacher_weights + (1 - m) * student_weights   (m ≈ 0.996)
```

Neden çökmeyecektir? 预测常数:教师输出经过中心化),各维均值减去,以及化,除以较小温度;;中心化防止某一维占主导,化防止输出崩为均分布;;

DINOv2 DINO'yu 142M 张精选图像── olarak genişletecek.

### 掩码重建 (Maskeli yeniden inşaat, MAE)

遮蔽 ViT 输入的75% 图像块,只会见的25% 送入编码器──小型解码器接收编码器输出,以及放置在遮蔽位置的掩码词元,训练目标是重建被遮蔽图像块的像素──

```
编码器：可见的 25% 图像块 -> 特征
解码器：特征 + 遮蔽位置的掩码词元 -> 重建像素
损失：仅在被遮蔽图像块上计算重建像素与原始像素的均方误差（MSE）
```

MAE'yi kullanmak için:

- **75% 遮蔽比例（Mask ratio）**%25 yeniden inşa edilirse, görevin neredeyse çok basit olması, çünkü komşu resimlerin yükseklikleriyle ilişkili olması, CNN'nin kolayca tamamlayabilmesi anlamına gelir.
- **非对称编码器与解码器（Asymmetric encoder/decoder）**Büyük ViT 编码器只看可见图像块;小型解码器,8层、512 维,负责重建──预训比朴素 BEiT 快3倍──
- **像素空间重建目标（Pixel-space reconstruction target）**:BET'in tanımlama amacı daha basit, sonuçları da daha iyi.

预训后丢弃解码器,编码器就是特征提取器──

### Neden %15 değil %75?

BERT 遮蔽 15% 的词元,MAE 遮蔽 75% △ fark bilgi yoğunluğunda bulunmaktadır.

- Doğal dillerde her kelime  çok yüksek. %15'i tahmin bile etmek zor çünkü her bir örtü pozisyonunda birçok mantıklı ekleme vardır.
- Resim bloklarının  düşük, örtülmemiş komşu alanları genellikle örtülmüş blokların resmini neredeyse kesin olarak belirleyebilir.

%75 足够高,简单空间外推无法解决任务,编码器必须表示图像内容──

### 线性探测评估 (Linear-probe değerlendirme)

Özenle ilgili eğitimden sonra standart değerlendirme**线性探测（Linear Probe）**: 结编码器, özelliği üzerinde ImageNet 标签训练单个线性分类器,报告 top-1 准确率──

- SimCLR ResNet-50: yaklaşık %71 ((2020 yıl)
- DINO ViT-S/16: yaklaşık %77 ((2021 yıl)
- MAE ViT-L/16: yaklaşık 76%(2022 yıl)
- DINOv2 ViT-g/14: yaklaşık %86(2023 yıl)

線性探測純粹的衡量特征质;微调通常增加2-5个百分点,但也混入了重新训练输出头的影响──

```figure
data-augmentation
```

## 动手构建(Build It)

### 第 1 步:双视图增强流水线(Adım 1: İki görüntü artıran boru hattı)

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

Her seferinde .__getitem__Aynı resmin iki artış görüntüsünü geri getir, etiket gerektirmez.

### 第 2 步:İNFONCE 损失(Adım 2: İNFONCE kaybı)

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

调用前对嵌入进行 L2 归一化──`tau=0.1`SimCLR'nin öntanımlı değeri; sıcaklık daha düşük, kayıp daha yüksek, ihtiyaçların negatif örneği daha fazla.

### 第 3 步:BİLGİLİK 基本检查(Adım 3: Sağlık kontrolü InfoNCE)

```python
z1 = F.normalize(torch.randn(16, 32), dim=-1)
z2 = z1.clone()
loss_same = info_nce(z1, z2, tau=0.1).item()
z2_random = F.normalize(torch.randn(16, 32), dim=-1)
loss_random = info_nce(z1, z2_random, tau=0.1).item()
print(f"InfoNCE with identical pairs:  {loss_same:.3f}")
print(f"InfoNCE with random pairs:     {loss_random:.3f}")
```

Aynı çiftlik daha düşük bir kayıp elde eder, büyük miktarda ve düşük sıcaklıkta örnekler arasından 0−16'a yakın olur.$\log(2N-1) \approx \log(31) \approx 3.4$- Evet.

### 第 4 步:MAE 风格遮蔽(Adım 4: MAE tarzı maskeli)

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

简单、快速,给定种子后结果确定──实际 MAE 实现会批量处理,并保留每个样本独立掩码──

## 实际使用(Yapın)

DINOv2 2026 yılı için üretim standartıdır:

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

Doğuştan 768 维嵌入 modern görüntü araması 密对应和零样本迁移流水线的基础――下游任务微调很少需要超过一个线性头――

图文嵌入中的对应选择是 SigLIP veya OpenCLIP;`timm`倉庫提供所有 MAE 检查点──

## 交付成果(Gemiş Yap)

本课产 出:

- `outputs/prompt-ssl-pretraining-picker.md`: Data set büyüklüğüne göre, hesap kaynakları ve aşağıdaki görevleri seç SimCLR / MAE / DINOv2'in önerileri sözcükleri
- `outputs/skill-linear-probe-runner.md`: İsteyen bir kodlamacı ile etiketli veri kümesi oluşturma becerisi

## 练习(Eğitimler)

1. **（简单）**验证: İyi bir yerleşim için, düşük sıcaklık InfoNCE 损失降低;随机嵌入 için, düşük sıcaklık kaybı artır.`tau in [0.05, 0.1, 0.2, 0.5]`Kayıplarla ilişki.
2. **（中等）**DINO 风格的中心缓冲区──展示没有中心化时,学生会在数轮内塌为常数向量──
3. **（困难）**10. sınıfın TinyUNet'i temsil eden, CIFAR-100'de eğitimli MAE¬yi rapor eden 10.0、50、200 runda linear keşif doğruluğu oranı.

## 关键术语(Key Terms)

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

## 延伸阅读(Daha Fazla Okumak)

- [SimCLR（Chen 等，2020）](https://arxiv.org/abs/2002.05709):对比学习参考
- [DINO（Caron 等，2021）](https://arxiv.org/abs/2104.14294)Öğretmen öğrenci yöntemleri:结合动量、中心化、化
- [MAE（He 等，2022）](https://arxiv.org/abs/2111.06377):ViT'in gizlenmesi
- [DINOv2（Oquab 等，2023）](https://arxiv.org/abs/2304.07193):将自监督 ViT   üretime yararlı özellikler için genişletilmesi
