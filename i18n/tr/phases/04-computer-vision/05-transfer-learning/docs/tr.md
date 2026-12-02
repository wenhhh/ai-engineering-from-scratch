# 迁移学习与微调(Transfer Learning & Fine-Tuning)

> 别人已经花了百万GPU 小时,教会网络识别边缘、纹理和物体部件──自己训练前,应先借这些特征──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 4 第 04 课（图像分类）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- 区分特征提取与微调,数据集规模, alan mesafesi ve hesaplama bütçesi üzerine uygun yöntem seçmek
- Üretim için 20 kod kullanmak için sadece eğitim görev başı kullanılabilir.
- Farklı kimyasal öğrenme oranının aşamalı olarak çözülmesi, erken genel özelliklerin yenilemesini, sonraki görevlerin özel özelliklerine küçültür
- 诊断三类常见问题:解模块学习率过高导致特征漂移,小数据集上的 BN 统计量崩,以及灾难性遗忘

## 问题(Problem)

ResNet-50'yi eğitmek için 2.000 GPU'ya ihtiyaç vardır. Çok az ekip bu bütçeyi her teslimat görevine verebilir.

Bu bir geçiş yolu değildir. ImageNet'te eğitim gören herhangi bir CNN, ilk bölüm modülü, kenarlık ve Gabor'un 波器larına benzer bir şekilde öğrenir. Sonraki birkaç modül öğrenme biçimi ve basit bir tasarım, orta modül öğrenme nesne parçaları, son modül öğrenme biçimi, ImageNet'in 1.000 sınıfı bir araya gelmesine yaklaşır. Bu katman yapısının ilk %90'ı neredeyse doğal ortamın kenarlık ve sekme biçimleri sınırlı olduğu için tıbbi görüntüleme, endüstriyel inceleme, uydu verileri ve diğer görsel görevlere taşınır. Son %10'u sadece gerçek eğitiminizin bir parçasıdır.

Doğrudan göç sırasında üç sınıf hatalar bekliyor: öğrenme oranı çok yüksek, önceden eğitim özelliklerini bozuyor, çok fazla sonuçlar modelin yeterli bilgi alamamasına neden oluyor ve BatchNorm'un çalışma istatistiklerinin bir ağın geri kalanının hiç öğrenmediği küçük veri kümelerine yönlendirilmesi. Bu ders, bunları birer birer incelemeye hazır olacaktır.

## 概念(Konsep)

### Özellikler çekim ve ince ayarlama arasındaki fark

 iki tür eğitim biçimi, ön eğitim özelliklerine ve elindeki veri miktarına güven derecesine bağlıdır.

```mermaid
flowchart TB
    subgraph FE["特征提取：骨干冻结"]
        FE1["预训练骨干<br/>（无梯度）"] --> FE2["新任务头<br/>（参与训练）"]
    end
    subgraph FT["微调：端到端"]
        FT1["预训练骨干<br/>（极小学习率）"] --> FT2["新任务头<br/>（正常学习率）"]
    end

    style FE1 fill:#e5e7eb,stroke:#6b7280
    style FE2 fill:#dcfce7,stroke:#16a34a
    style FT1 fill:#fef3c7,stroke:#d97706
    style FT2 fill:#dcfce7,stroke:#16a34a
```

经验规则:

| 数据集规模 | 领域距离 | 配方 |
|--------------|-----------------|--------|
| < 1 千张图像 | 接近 ImageNet | 冻结骨干，仅训练任务头 |
| 1 千至 1 万 | 近 | 冻结前 2–3 个阶段，微调其余部分 |
| 1 万至 10 万 | 任意 | 使用差异化学习率端到端微调 |
| 10 万以上 | 远 | 微调全部参数；若领域足够远，考虑从零训练 |

接近 ImageNet大致指包含物体内容的自然 RGB 照片──医学 CT 扫描──俯视卫星图像和微图像属于远领域:特征仍有帮助,但需要让更多层适应──

### 结为何有效(Neden dondurma işe yarıyor)

CNN'den öğrenilen ImageNet özellikleri sadece 1.000 sınıf tasarımı için değil, doğal görüntülerin istatistik özelliklerine yöneliktir: belirli yönlü kenarlıklar, yapılar, karşılaştırma biçimleri ve temel şekiller. Bu istatistik özellikler, insanların söyleyebileceği neredeyse tüm görsel alanlarda çok sağlamdır. Bu nedenle, ImageNet eğitim modeli sadece yeni bir çizgilik başı ekliyor.

### 差异化学习率 (Büyük bir eğitim oranı)

解时, erken aşamaların geride kalmaları daha yavaş. İlk aşama kodlama, kalıcı bir genel özellik gerektirir.

```
典型配方：

  阶段 0（输入干层 + 第一组）：lr = base_lr / 100    （基本固定）
  阶段 1：                       lr = base_lr / 10
  阶段 2：                       lr = base_lr / 3
  阶段 3（最后一组骨干模块）：   lr = base_lr
  任务头：                       lr = base_lr  （或略高）
```

PyTorch'de, bu sadece optimizer'in parametreler listesi olarak aktarılır.

### BatchNorm 问题(BatchNorm sorunu)

BN 层保存在 ImageNet 上计算的 `running_mean`和 `running_var`缓冲区── eğer görevlerin görüntü dağılımları farklı ise, örneğin ışık ışığı, sensör veya renk alanı farklı ise, bu缓冲区 yanlış olacaktır── öncelikli sıraya göre üç seçenek vardır:

1. **让 BN 保持训练模式进行微调。**BN diğer bölümlerle birlikte yenileme yapmaktadır.
2. **将 BN 冻结在评估模式。**Bulguya göre, bu doğru seçimdir.
3. **用组归一化（GroupNorm）替换 BN。**完全消除移动平均问题──常用每张GPU 批次很小的检测和分割骨干网络──

处理错会使准确率下降 515%──

### 任务头设计(Baş tasarım)

Bölüm başlığı 13 个线性层和可选的随机失活组成──每个火视野 骨干都带有可替代默认任务头:

```
backbone.fc = nn.Linear(backbone.fc.in_features, num_classes)          # ResNet
backbone.classifier[1] = nn.Linear(..., num_classes)                    # EfficientNet, MobileNet
backbone.heads.head = nn.Linear(..., num_classes)                       # torchvision ViT
```

Küçük veri kümesi için, bir 線性層 genellikle yeterli olacaktır. Görev dağılımıyla骨干 eğitimi dağılımları daha uzakta olduğunda, gizli katmanın artması yardımcı olacaktır.

### 逐层学习 rate decay (Diyetsel olarak LR çöküşü)

现代微调 (BEiT、DINOv2、ViT-B 微调) kullanılan daha düz bir farklılık kimyasal öğrenme oranı.

```math
\text{lr\_layer}_k = \text{base\_lr} \cdot \text{decay}^{L - k}
```

Bu, biriminin öğrenme oranının görevin başı olarak gerçekleşmesi anlamına gelir.`0.75^11 ≈ 0.04x`◊ Transformer için 微调比CNN更重要;CNN genellikle aşama aşamasında öğrenme oranı yeterlidir.

### 评估什么(Neyi değerlendirmek)

迁移学习 needs to follow two from zero training when not recorded values:

- **仅使用预训练特征的准确率（Pretrained-only accuracy）**Görev başının doğruluk oranı.
- **微调后准确率（Fine-tuned accuracy）**Aynı modelin sonundan sonuna kadar eğitim sonrası doğruluk oranı.

Eğer daha az düzenlenmişse sadece önceden eğitim özelliklerinin sonuçlarını kullanırsa, öğrenme oranını veya BN'yi yanlışlıkla gösterir.

```figure
transfer-learning
```

## 动手实现(Build It)

### 第 1 步:加载并检查预训练骨干(Adım 1: Önceden eğitilmiş bir omurgan yükle ve kontrol et)

```python
import torch
import torch.nn as nn
from torchvision.models import resnet18, ResNet18_Weights

backbone = resnet18(weights=ResNet18_Weights.IMAGENET1K_V1)
print(backbone)
print()
print("classifier head:", backbone.fc)
print("feature dim:", backbone.fc.in_features)
```

`ResNet18`Dört aşama var.`layer1..layer4`), başka bir giriş katmanı ve `fc`任务头―― her meşaleci bölge, 骨干, benzer yapıya sahiptir――

### 第 2 步:特征提取,结全部参数并替换任务头(Adım 2: Özellik çıkarımı  her şeyi dondur, başı değiştir)

```python
def make_feature_extractor(num_classes=10):
    model = resnet18(weights=ResNet18_Weights.IMAGENET1K_V1)
    for p in model.parameters():
        p.requires_grad = False
    model.fc = nn.Linear(model.fc.in_features, num_classes)
    return model

model = make_feature_extractor(num_classes=10)
trainable = sum(p.numel() for p in model.parameters() if p.requires_grad)
frozen = sum(p.numel() for p in model.parameters() if not p.requires_grad)
print(f"trainable: {trainable:>10,}")
print(f"frozen:    {frozen:>10,}")
```

Sadece .`model.fc`Otobüs, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik, kemik

### 第3 步:差异化微调 (Düşünçlü ince ayarlama)

构建具有阶段专业学习率参数的工具函数──

```python
def discriminative_param_groups(model, base_lr=1e-3, decay=0.3):
    stages = [
        ["conv1", "bn1"],
        ["layer1"],
        ["layer2"],
        ["layer3"],
        ["layer4"],
        ["fc"],
    ]
    groups = []
    for i, names in enumerate(stages):
        lr = base_lr * (decay ** (len(stages) - 1 - i))
        params = [p for n, p in model.named_parameters()
                  if any(n.startswith(k) for k in names)]
        if params:
            groups.append({"params": params, "lr": lr, "name": "_".join(names)})
    return groups

model = resnet18(weights=ResNet18_Weights.IMAGENET1K_V1)
model.fc = nn.Linear(model.fc.in_features, 10)
for p in model.parameters():
    p.requires_grad = True

groups = discriminative_param_groups(model)
for g in groups:
    print(f"{g['name']:>10s}  lr={g['lr']:.2e}  params={sum(p.numel() for p in g['params']):>8,}")
```

`decay=0.3`Her aşamada öğrenme oranının aşağı aşamada %30 olduğunu belirtmek.`fc`Kullanım`base_lr`- Evet .`layer4`Kullanım`0.3 * base_lr`- Evet .`conv1`Kullanım`0.3^5 * base_lr ≈ 0.00243 * base_lr`                                                                                                                                                                                                                                                              

### 第 4 步: BatchNorm işlemleri

结 BN 运行统计量而不结其权重的辅助函数──

```python
def freeze_bn_stats(model):
    for m in model.modules():
        if isinstance(m, (nn.BatchNorm1d, nn.BatchNorm2d, nn.BatchNorm3d)):
            m.eval()
            for p in m.parameters():
                p.requires_grad = False
    return model
```

Her tur başlıyor .`model.train()`- Onu kullan.`model.train()`Tüm modüller eğitim modüsüne değiştirilecektir, bu işlev sadece BN katmanları için ters yönlü değiştirilecektir.

### 第 5 步:最小端到端微调循环(Adım 5: En az bir son-son ince ayarlama döngüsü)

```python
from torch.optim import SGD
from torch.utils.data import DataLoader
from torch.optim.lr_scheduler import CosineAnnealingLR
import torch.nn.functional as F

def fine_tune(model, train_loader, val_loader, device, epochs=5, base_lr=1e-3, freeze_bn=False):
    model = model.to(device)
    groups = discriminative_param_groups(model, base_lr=base_lr)
    optimizer = SGD(groups, momentum=0.9, weight_decay=1e-4, nesterov=True)
    scheduler = CosineAnnealingLR(optimizer, T_max=epochs)

    for epoch in range(epochs):
        model.train()
        if freeze_bn:
            freeze_bn_stats(model)
        tr_loss, tr_correct, tr_total = 0.0, 0, 0
        for x, y in train_loader:
            x, y = x.to(device), y.to(device)
            logits = model(x)
            loss = F.cross_entropy(logits, y, label_smoothing=0.1)
            optimizer.zero_grad()
            loss.backward()
            optimizer.step()
            tr_loss += loss.item() * x.size(0)
            tr_total += x.size(0)
            tr_correct += (logits.argmax(-1) == y).sum().item()
        scheduler.step()

        model.eval()
        va_total, va_correct = 0, 0
        with torch.no_grad():
            for x, y in val_loader:
                x, y = x.to(device), y.to(device)
                pred = model(x).argmax(-1)
                va_total += x.size(0)
                va_correct += (pred == y).sum().item()
        print(f"epoch {epoch}  train {tr_loss/tr_total:.3f}/{tr_correct/tr_total:.3f}  "
              f"val {va_correct/va_total:.3f}")
    return model
```

CIFAR-10'da yukarıda belirtilen yöntemlere göre 5 adet eğitim yapılabilir.`ResNet18-IMAGENET1K_V1`Yaklaşık %70'lik sıfır örnek linear arama doğruluk oranı yaklaşık %93'e yükseldi.

### 第 6 步:逐步解(Adım 6: Gelişmiş dondurma)

Ardından, her tur bir aşama düzenleme yöntemini çözmek için bir kaç tur daha fazla eğitim için, kayıp özellikleri azaltmak için kullanılır.

```python
def progressive_unfreeze_schedule(model):
    stages = ["layer4", "layer3", "layer2", "layer1"]
    yielded = set()

    def start():
        for p in model.parameters():
            p.requires_grad = False
        for p in model.fc.parameters():
            p.requires_grad = True

    def unfreeze(epoch):
        if epoch < len(stages):
            name = stages[epoch]
            yielded.add(name)
            for n, p in model.named_parameters():
                if n.startswith(name):
                    p.requires_grad = True
            return name
        return None

    return start, unfreeze
```

Bir kez daha kullanın.`start()`, her turda başlamakta `unfreeze(epoch)`❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖      ❖                                                                                                       

## 实际应用(Use It)

Çok sayıda gerçek görev gerekiyor.`torchvision.models`Bu nedenle, bu konuyla ilgili daha fazla bilgi almak için, bu konuyla ilgili daha fazla bilgi edinmek gerekir.

```python
from torchvision.models import resnet50, ResNet50_Weights

model = resnet50(weights=ResNet50_Weights.IMAGENET1K_V2)
model.fc = nn.Linear(model.fc.in_features, num_classes)
optimizer = torch.optim.AdamW(model.parameters(), lr=1e-4, weight_decay=1e-4)
```

Diğer iki üretim aşaması:

- `timm`提供约800 预训视觉骨干,一致 API'yi kullanmak`timm.create_model("resnet50", pretrained=True, num_classes=10)`)── 模型库范围的微调,通常都使用它──
- Transformer için,`transformers.AutoModelForImageClassification.from_pretrained(name, num_labels=N)`提供 ViT / BEiT / DeiT,加载语义与文本模型相同──

## 交付成果(Gemiş Yap)

本课产 出:

- `outputs/prompt-fine-tune-planner.md`: Veriler kitlesinin büyüklüğüne göre, alan mesafesine ve hesaplama bütçesine göre, özellikler arasında seçilen öneriler,
- `outputs/skill-freeze-inspector.md`: belirle PyTorch  model, hangi parametreleri eğitilebilir rapor, hangi BatchNorm seviyeleri değerlendirme modunda, ve optimizerlerin pratik olarak eğitilebilir parametreleri alıyor mu becerileri.

## 练习(Eğitimler)

1. **（简单）**Aynı CIFAR verilerinde,`ResNet18`Bölümler: 線性探測器 (線性探測器) ve tam inceleme modeli eğitimi.
2. **（中等）**Yapma hataları:`base_lr = 1e-1`Görev başı değil, kemik aşamasında.`discriminative_param_groups`辅助函数恢复──记录每个阶段开始发散的学习率──
3. **（困难）**选择医学成像数据集, örneğin CheXpert-small、PatchCamelyon veya HAM10000, compare三种方式: a) ImageNet 预训结骨干加线性头; b) ImageNet 预训后端到微调; c) Zero training── rapor kendi doğruluk oranı ve hesaplama maliyeti──数据集多大时,从零训开始具有竞争力?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 特征提取（Feature extraction） | “冻结骨干，训练任务头” | 骨干参数冻结，只有新的分类头接收梯度 |
| 微调（Fine-tuning） | “端到端重训” | 全部参数可训练，学习率通常远低于从零训练 |
| 差异化学习率（Discriminative LR） | “早期层用小学习率” | 优化器参数组中，早期阶段学习率是后期阶段的一部分 |
| 逐层学习率衰减（Layer-wise LR decay） | “平滑的学习率梯度” | 各层学习率乘以 decay^(L - k)，常用于 Transformer 微调 |
| 灾难性遗忘（Catastrophic forgetting） | “模型忘了 ImageNet” | 学习率过高，在学到新任务信号之前就覆盖预训练特征 |
| BN 统计量漂移（BN statistics drift） | “运行均值错了” | BatchNorm 的 running_mean/var 在不同于当前任务的分布上计算，悄悄损害准确率 |
| 线性探测（Linear probe） | “冻结骨干加线性头” | 对预训练特征的评估，即冻结表征之上最佳线性分类器的准确率 |
| 灾难性崩溃（Catastrophic collapse） | “所有输入都预测成同一类” | 微调学习率高到在任务头梯度稳定前就破坏特征时发生 |

## 延伸阅读(Daha Fazla Okumak)

- [深度神经网络特征的可迁移性如何？（Yosinski 等，2014）](https://arxiv.org/abs/1411.1792): Göçmenlik özelliklerinin farklı seviyelerinin ölçülmesi
- [通用语言模型微调（ULMFiT，Howard 与 Ruder，2018）](https://arxiv.org/abs/1801.06146)Farklılık: bilim oranı ve aşamalı çözüme göre başlangıç biçimi, düşünce doğrudan görme biçimine geçebilir
- [timm 文档](https://huggingface.co/docs/timm)Modern Visual Kesteli ve Eğitim Zamanı
- [线性探测评估的简易框架（Kornblith 等，2019）](https://arxiv.org/abs/1805.08974): Hızlı araştırma doğruluğu oranının neden önemli olduğu ve nasıl doğru raporlanacağı
