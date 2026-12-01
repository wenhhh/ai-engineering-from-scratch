# 迁移学习与微调(Transfer Learning & Fine-Tuning)

> 别人已经花了百万GPU 小时,教会网络识别边缘、纹理和物件部件──自己训练前,应先借这些特征──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 4 第 04 课（图像分类）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- 区分特征提取与微调, selon la taille du groupe de données, la distance du domaine et le budget de calcul choisir la méthode appropriée
- Remplacer les bases de données, remplacer les classes de données, utiliser moins de 20 lignes de code seulement pour les tâches de formation, obtenir des bases de données disponibles
- Utilisation de différences chimiques apprentissage taux de décomposition progressive, rendant les caractéristiques générales précoces de mise à jour plus petites que les caractéristiques spéciales de tâches de dernière période
-  Diagnosis 三类常见问题: résolution 模块学习率过高导致特征漂移, BN 统计量崩小数据集,以及灾难性遗忘

## 问题(Le problème)

En effet, la plupart des équipes ont été équipées de réseaux de base de formation préalable, ainsi que de nouvelles tâches de formation d'images spéciales avec des centaines ou des milliers de tâches.

Ce n'est pas un chemin de randonnée. Toutes les séries de séances de formation sur ImageNet, dont la première, se sont développées sur des modules d'apprentissage à bord et similaires à ceux de Gabor. Les modules suivants, avec des schémas simples et des modules intermédiaires, ont été développés sur des composants d'objets, les derniers modules se sont rapprochés de la composition de 1000 catégories d'ImagenNet. Les 90% de cette structure de niveau peuvent être transférés à des images médicales, des tests industriels, des données satellites et autres tâches visuelles, car les séries et les séries de séquences de la nature sont limitées. Les 10% restants ne sont que la partie de votre formation réelle.

Il y a trois types d'erreurs dans le processus de déménagement: le taux d'apprentissage excessif perturbe les caractéristiques de la formation préalable, le nombre excessif de résultats rend le modèle incapable d'obtenir suffisamment d'informations, ainsi que le fait que les statistiques de fonctionnement de BatchNorm soient détournées vers un réseau qui ne s'est jamais formé.

## 概念(Le concept)

### Features extraction vs fine tuning)

 deux types de formation, en fonction de la confiance que vous avez en vos caractéristiques de formation préalable et de la quantité de données à la main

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

 approximation à l'imageNet大致指包含 objet naturel contenu RGB 照片──医学 CT 扫描、俯视卫星图像和微图像属于远领域: les caractéristiques sont encore utiles, mais doivent faire plus de couches d'adaptation──

### Pourquoi le congélation fonctionne-t-il du tout)

Les caractéristiques d'ImageNet apprises par CNN ne sont pas uniquement réservées à ces 1000 catégories de conception, mais sont plutôt axées sur les caractéristiques statistiques des images naturelles: bordures, textures, modèles de comparaison et formes fondamentales de direction spécifique. Ces caractéristiques statistiques sont très stables dans presque tous les domaines visuels que l'on peut dire.

### 差异化学习率 (taux d'apprentissage discriminatoires)

Le code de niveau initial est une caractéristique générale qui doit être conservée, le code de niveau suivant est une structure spécifique de tâches qui doit être grandement ajustée.

```
典型配方：

  阶段 0（输入干层 + 第一组）：lr = base_lr / 100    （基本固定）
  阶段 1：                       lr = base_lr / 10
  阶段 2：                       lr = base_lr / 3
  阶段 3（最后一组骨干模块）：   lr = base_lr
  任务头：                       lr = base_lr  （或略高）
```

Dans PyTorch, il s'agit simplement d'un modèle, un taux d'apprentissage, sans besoin de code supplémentaire.

### Le problème du batchNorm

BN 层保存在ImageNet上计算的 `running_mean`et `running_var`Si la distribution des images de la tâche est différente, par exemple, les lumières, les capteurs ou les espaces de couleur sont différents, ces zones de mise en cache sont incorrectes.

1. **让 BN 保持训练模式进行微调。**BN avec les autres parties, il est par défaut choisi.
2. **将 BN 冻结在评估模式。**Maintenir ImageNet 统计量, seulement entraîner le poids.
3. **用组归一化（GroupNorm）替换 BN。**Completement éliminer le problème de la moyenne mobile                                                                                                                                                                                                                                                         

处理错误会使准确率降低 515%

### 任务头设计 (conception de tête)

Les titres sont classés par 13 个线性层和可选的随机失活组成──每个火视觉 骨干都带有可替代的默认任务头:

```
backbone.fc = nn.Linear(backbone.fc.in_features, num_classes)          # ResNet
backbone.classifier[1] = nn.Linear(..., num_classes)                    # EfficientNet, MobileNet
backbone.heads.head = nn.Linear(..., num_classes)                       # torchvision ViT
```

Pour les petits ensembles de données, un niveau de ligne est généralement suffisant. Lorsque la distribution des tâches et la distribution des entraînements de base sont plus éloignées, l'augmentation de la couche cachée (Linear -> ReLU -> Dropout -> Linear) sera utile.

### 逐层学习 rate decline (Régulation de la formation par couche)

现代微调 (BEiT、DINOv2、ViT-B 微调) est un type de différence chimique plus étroite utilisée.

```math
\text{lr\_layer}_k = \text{base\_lr} \cdot \text{decay}^{L - k}
```

Lorsque la décomposition = 0,75 L = 12 Transformateurs 模块时, le taux d'apprentissage du premier module est le chef de tâche `0.75^11 ≈ 0.04x`◊ Ce qui est plus important pour Transformer que pour CNN; CNN a généralement un taux d'apprentissage suffisant.

### 评估什么(Qu'est-ce que vous devez évaluer)

迁移学习需要跟踪两个值从零训练时不会记录的数值:

- **仅使用预训练特征的准确率（Pretrained-only accuracy）**Le taux de précision du chef de mission est le plus bas.
- **微调后准确率（Fine-tuned accuracy）**Le taux de précision de l'entraînement est le même.

Si la modification est inférieure à la seule utilisation des caractéristiques de formation préalable, indiquez le taux d'apprentissage ou BN il y a des erreurs.

```figure
transfer-learning
```

## 动手实现(Cachez-le)

### 第 1 步:加载并检查预训练骨干(Étapes 1: Charger une colonne vertébrale prétrainée et l'inspecter)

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

`ResNet18`Il y a quatre étapes.`layer1..layer4`), d'autres sources d'information et de communication`fc`任务头―― chaque torchvision, chaque type de structure est similaire.

### 第 2 步:特征提取,结全部参数并替换任务头( Étape 2: Extraction de fonctionnalités  geler tout, remplacer la tête)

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

- Je ne sais pas .`model.fc`On peut apprendre à tirer des traits.

### Section 3 - Différences de réglage (étape 3: réglage des réglages discriminatoires)

Construire une fonction d'outil de paramètres du taux d'apprentissage spécial de phase 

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

`decay=0.3`Indiquer que le taux d'apprentissage de chaque phase est de 30% de la phase suivante:`fc`Utilisation `base_lr`- Je suis désolé .`layer4`Utilisation `0.3 * base_lr`- Je suis désolé .`conv1`Utilisation `0.3^5 * base_lr ≈ 0.00243 * base_lr`Il est très efficace.

### 第 4 步: traitement de lotNorm(Étapes 4: traitement de lotNorm)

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

Chaque tour commence à être mis en place.`model.train()`Il est en train de le faire.`model.train()`La fonction sera de changer tous les modules en mode de formation, cette fonction ne sera de changer que vers le bas.

### 第 5 步: minimale terminal à terminal micro调循环(Étapes 5: Une boucle de réglage fin de bout en bout minimale)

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

En CIFAR-10, cinq séances d'entraînement de formation sont effectuées selon les modalités ci-dessus.`ResNet18-IMAGENET1K_V1`Le taux d'accurace de détection de l'échantillon linéaire est passé d'environ 70% à environ 93% et le taux de micro-accréditation est passé à environ 93%.

### 第 6 步:逐步解(Étapes 6: Défrilage progressif)

De l'avant, chaque tour est une méthode de régulation d'une étape.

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

La première fois que je l'ai fait`start()`, chaque tour commence à être utilisé .`unfreeze(epoch)`

## 实际应用(Utilisez-le)

Un nombre limité de tâches réelles est nécessaire.`torchvision.models`Lorsque des problèmes de configuration cache ne peuvent être résolus, les mécanismes plus complexes mentionnés ci-dessus sont importants.

```python
from torchvision.models import resnet50, ResNet50_Weights

model = resnet50(weights=ResNet50_Weights.IMAGENET1K_V2)
model.fc = nn.Linear(model.fc.in_features, num_classes)
optimizer = torch.optim.AdamW(model.parameters(), lr=1e-4, weight_decay=1e-4)
```

Deux autres niveaux de production sont retenus:

- `timm` fournir environ 800 预训视觉骨干, en utilisant des API uniques`timm.create_model("resnet50", pretrained=True, num_classes=10)`)。 surpassant la vision de la torche 模型库范围的微调, habituellement都使用它──
- Pour le Transformer,`transformers.AutoModelForImageClassification.from_pretrained(name, num_labels=N)`提供 ViT / BEiT / DeiT,加载语义与文本模型相同──

## 交付成果(Envoyez-le)

Le programme de formation

- `outputs/prompt-fine-tune-planner.md`Les données sont données par le système de calcul de la taille du groupe de données, la distance du domaine et le budget de calcul, en fonction des caractéristiques de la sélection de la différence entre les différences de taille et de taille.
- `outputs/skill-freeze-inspector.md`: pour déterminer le modèle PyTorch, rapportant quels paramètres peuvent être entraînés, quels niveaux de BatchNorm sont en cours d'évaluation, ainsi que si l'optimisateur reçoit réellement les compétences des paramètres entraînés.

## 练习(Les exercices)

1. **（简单）**Dans le même ensemble de données CIFAR, le`ResNet18`Répondre à la différence entre les caractéristiques de la migration et les caractéristiques de la migration.
2. **（中等）**Il y a un problème.`base_lr = 1e-1`设在骨干阶段,而不是任务头――展示训练损失爆炸,再通过 `discriminative_param_groups`助函数恢复──记录每阶段开始发散的学习率──
3. **（困难）**选择医学成像数据集,例如CheXpert-small、PatchCamelyon或HAM10000,比较三种方式: a) ImageNet 预训结骨干加线性头; b) ImageNet 预训后端到微调; c) De la formation à zéro── rapporter leur coût de précision et de calcul── les données cibles atteignent de combien de temps, de la formation à zéro ils commencent à être compétitifs?

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [深度神经网络特征的可迁移性如何？（Yosinski 等，2014）](https://arxiv.org/abs/1411.1792): Écriture de la quantification des différents niveaux de caractéristiques de la mobilité
- [通用语言模型微调（ULMFiT，Howard 与 Ruder，2018）](https://arxiv.org/abs/1801.06146)Le taux de différenciation chimique avec la composition originale de la déformation progressive, les idées peuvent être directement transférées à la vision
- [timm 文档](https://huggingface.co/docs/timm): référence à la formation moderne de la vision et de ses séquences
- [线性探测评估的简易框架（Kornblith 等，2019）](https://arxiv.org/abs/1805.08974)Pourquoi le taux de précision de la recherche est important et comment faire un rapport correct
