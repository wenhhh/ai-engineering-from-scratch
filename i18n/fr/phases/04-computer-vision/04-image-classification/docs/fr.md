# 图像分类(Classification de l'image)

> Le classifiateur est une fonction de la distribution de la probabilité de classement de la mise en images. Le reste est responsable de la connexion du processus.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 2 第 09 课（模型评估），阶段 3 第 10 课（微型框架），阶段 4 第 03 课（卷积神经网络）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- Dans le CIFAR-10, la construction de bout en bout d'image: données collectives, améliorations, modèles, cycles et évaluations de formation
- Expliquer le rôle de chaque composant, et prévoir comment la courbe de perte de données peut changer.
- De la réalisation de la combinaison de force, de l'éclairage et de l'étiquette, indiquez quand il vaut la peine de les ajouter
- 阅读混矩阵和分类精确率/召回率表, diagnostic总准确率 无法揭示的数据集和模型问题

## 问题(Le problème)

Chaque tâche visuelle de livraison réelle, à un certain niveau, peut être réduite à des catégories d'images. L'analyse de la catégorie régionale, la division de la catégorie de la catégorie de la catégorie, la séquence de la similitude de la catégorie avec la catégorie de la qualité.

La plupart des erreurs de catégorie ne sont pas à l'intérieur du modèle, mais dans le flux de l'eau: la réduction de l'erreur, le trainage n'est pas perturbé, l'augmentation de la destruction de l'étiquette, le testage, le mélange des données de formation ou le taux d'apprentissage dans les 30 secondes suivantes provoque la diffusion.

Le système de connexion est complet, chaque partie peut être vérifiée.`torchvision.datasets`Les éléments de la question cachée sont possibles.

## 概念(Le concept)

### 分类流水线(Le pipeline de classification)

```mermaid
flowchart LR
    A["数据集<br/>（图像 + 标签）"] --> B["增强<br/>（随机变换）"]
    B --> C["归一化<br/>（均值/标准差）"]
    C --> D["数据加载器<br/>（分批 + 打乱）"]
    D --> E["模型<br/>(CNN)"]
    E --> F["逻辑值<br/>(N, C)"]
    F --> G["交叉熵损失"]
    F --> H["评估时<br/>取最大值索引"]
    G --> I["反向传播"]
    I --> J["优化器更新"]
    J --> K["调度器更新"]
    K --> E

    style A fill:#dbeafe,stroke:#2563eb
    style E fill:#fef3c7,stroke:#d97706
    style G fill:#fecaca,stroke:#dc2626
    style H fill:#dcfce7,stroke:#16a34a
```

Chaque ligne du cycle peut contenir des erreurs.`model(x).softmax()`, tout le monde calculera l'erreur de degré. Les améliorations ne fonctionnent que sur l'entrée, ne fonctionnent pas sur les étiquettes, les améliorations mixtes ne sont pas mises en œuvre, elles se combinent simultanément.`optimizer.zero_grad()`Le saut sur le cours accumule des degrés, il semble que le taux d'apprentissage est très instable.

### 交叉、逻辑值与 softmax(Entropie croisée, logits et softmax)

Pour chaque image, sortez`C`个数值, appelé logique logits) . Applique softmax 后, elles deviennent la distribution de la probabilité:

```math
\mathop{\mathrm{softmax}}(z)_i = \frac{\exp(z_i)}{\sum_j \exp(z_j)}
```

交叉(Cross-entropie) Mesurer le nombre négatif de probabilités de classe:

```math
\begin{aligned}
\mathrm{CE}(z, y) &= -\log\left( \mathop{\mathrm{softmax}}(z)_y \right) \\
&= -z_y + \log\left( \sum_j \exp(z_j) \right)
\end{aligned}
```

Le côté droit forme avec une valeur numérique stable, c'est à dire à l'indice numérique et à la somme log-exp)`nn.CrossEntropyLoss`Pour le logiciel de calcul, la logique de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur est de la valeur de la valeur de la valeur de la valeur de la valeur est de la valeur de la valeur de la valeur$\log(\mathop{\mathrm{softmax}}(\mathop{\mathrm{softmax}}(z)))$, une quantité sans sens.

### 数据增强为何有效 (pourquoi l'augmentation fonctionne)

CNN partage le poids et a des caractéristiques de retraitation des images, mais sans les couper, les transformer, les couper ou les couper. La seule façon de démontrer ces changements est de montrer ces images.

```
原始裁剪：      “朝左的狗”
翻转：          “朝右的狗”                <- 相同标签，不同像素
旋转(+15)：     “略微倾斜的狗”
颜色抖动：      “暖光下的狗”
随机擦除：      “缺少一块区域的狗”
```

La règle est: le renforcement doit maintenir le marquage constant. Le nombre doit être coupé ou tourné, peut-être en 9; par conséquent, le nombre de renforts doit être réduit et le nombre de renforts doit être réduit.

### 混合增强与区域混合(Mix et coupe)

Normalement, il faut changer les images, mais garder les étiquettes uniques.**混合增强（Mixup）**和**区域混合（Cutmix）**通过同时插值输入和标签,打破这一做法──

```
混合增强（Mixup）：
  lambda ~ Beta(a, a)
  x = lambda * x_i + (1 - lambda) * x_j
  y = lambda * y_i + (1 - lambda) * y_j

区域混合（Cutmix）：
  将 x_j 的随机矩形区域粘贴到 x_i 中
  y = 按面积加权混合 y_i 和 y_j
```

Il est essentiel de: le modèle ne se souvient plus de l'objectif unique de la mémoire, mais de l'apprentissage dans les classes.

### 标签平滑(Légalisation de l'étiquette)

C'est le plus proche de la mélange.`[0, 0, 1, 0, 0]`Pour le but, mais avec moins.`eps`(par exemple 0,1),`[eps/C, eps/C, 1-eps+eps/C, eps/C, eps/C]`Pour l'objectif de formation, l'objectif unique sera mélangé à la distribution moyenne, donc le total reste de 1)♦, il empêche le modèle de produire une valeur logique de toute épreuve, presque pas de coût accru en ce qui concerne l'amélioration de la coordonnée.`nn.CrossEntropyLoss(label_smoothing=0.1)`Il y a une autre.

### 准确率之外的评估(Évaluation au-delà de l'exactitude)

Dans les tâches de classe 2 de 9010, la majorité des classes peut toujours prévoir 90%.

- **逐类别准确率（Per-class accuracy）**: pour chaque classe de valeur numérique, immédiatement exposé de mauvaises performances
- **混淆矩阵（Confusion matrix）**- Le numéro de la liste:$C \times C$网格,第 $i$Résumé$j$列表示真实类别 $i$ 被预测为类别 $j$Le nombre de points de vue est le nombre de points de vue.
- **首选 / 前五准确率（Top-1 / Top-5）**: correct class est situé dans le premier ou le premier 5 prévisions; Top 5 pour ImageNet  très important, car 诺里奇梗和 诺福克梗 Ce type de catégories est vraiment difficile à distinguer.
- **校准与期望校准误差（Expected Calibration Error，ECE）**La prédiction de la confiance de 0,8 est-elle 80% correcte ?

```figure
receptive-field
```

## 动手实现(Cachez-le)

### 第 1 步: détermination synthétique données集

CIFAR-10 est stocké sur un disque. Pour rendre cette classe réalisable et fonctionne rapidement, nous avons construit un ensemble de données synthétiques similaire à CIFAR: 32x32 images RGB, contenant des modèles à apprendre.

```python
import numpy as np
import torch
from torch.utils.data import Dataset


def synthetic_cifar(num_per_class=1000, num_classes=10, seed=0):
    rng = np.random.default_rng(seed)
    X = []
    Y = []
    for c in range(num_classes):
        centre = rng.uniform(0, 1, (3,))
        freq = 2 + c
        for _ in range(num_per_class):
            yy, xx = np.meshgrid(np.linspace(0, 1, 32), np.linspace(0, 1, 32), indexing="ij")
            r = np.sin(xx * freq) * 0.5 + centre[0]
            g = np.cos(yy * freq) * 0.5 + centre[1]
            b = (xx + yy) * 0.5 * centre[2]
            img = np.stack([r, g, b], axis=-1)
            img += rng.normal(0, 0.08, img.shape)
            img = np.clip(img, 0, 1)
            X.append(img.astype(np.float32))
            Y.append(c)
    X = np.stack(X)
    Y = np.array(Y)
    idx = rng.permutation(len(X))
    return X[idx], Y[idx]


class ArrayDataset(Dataset):
    def __init__(self, X, Y, transform=None):
        self.X = X
        self.Y = Y
        self.transform = transform

    def __len__(self):
        return len(self.X)

    def __getitem__(self, i):
        img = self.X[i]
        if self.transform is not None:
            img = self.transform(img)
        img = torch.from_numpy(img).permute(2, 0, 1)
        return img, int(self.Y[i])
```

Chaque classe a son propre mode de couleur et de fréquence, rejoint le bruit élevé, oblige le modèle à apprendre des signaux plutôt que des images de mémoire.

### 第2 步: regrouper et renforcer

Chaque ligne de vision a ces deux variations.

```python
def standardize(mean, std):
    mean = np.array(mean, dtype=np.float32)
    std = np.array(std, dtype=np.float32)
    def _fn(img):
        return (img - mean) / std
    return _fn


def random_hflip(p=0.5):
    def _fn(img):
        if np.random.random() < p:
            return img[:, ::-1, :].copy()
        return img
    return _fn


def random_crop(pad=4):
    def _fn(img):
        h, w = img.shape[:2]
        padded = np.pad(img, ((pad, pad), (pad, pad), (0, 0)), mode="reflect")
        y = np.random.randint(0, 2 * pad)
        x = np.random.randint(0, 2 * pad)
        return padded[y:y + h, x:x + w, :]
    return _fn


def compose(*fns):
    def _fn(img):
        for fn in fns:
            img = fn(img)
        return img
    return _fn
```

剪裁前使用反射填充, et non complément零, car le bord noir est un moyen permettant au modèle d'apprendre à ignorer ses signaux.

### 第 3 步:混合增强(Étap 3: mélange)

Dans les étapes de formation, l'interface entre deux images et deux étiquettes est mise en œuvre en séries de changements, ce qui la place à côté de la diffusion avant, et non à l'intérieur du ensemble de données.

```python
def mixup_batch(x, y, num_classes, alpha=0.2):
    if alpha <= 0:
        return x, torch.nn.functional.one_hot(y, num_classes).float()
    lam = float(np.random.beta(alpha, alpha))
    idx = torch.randperm(x.size(0), device=x.device)
    x_mixed = lam * x + (1 - lam) * x[idx]
    y_onehot = torch.nn.functional.one_hot(y, num_classes).float()
    y_mixed = lam * y_onehot + (1 - lam) * y_onehot[idx]
    return x_mixed, y_mixed


def soft_cross_entropy(logits, soft_targets):
    log_probs = torch.log_softmax(logits, dim=-1)
    return -(soft_targets * log_probs).sum(dim=-1).mean()
```

`soft_cross_entropy`Il est à l'origine de la distribution de l'étiquette de logiciels.

### 第 4 步: cycle de formation

Completement de mise en place: à travers une fois les données, chaque lot de calcul une fois la échelle, chaque tour de mise à jour une fois le régulateur.

```python
import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from torch.optim import SGD
from torch.optim.lr_scheduler import CosineAnnealingLR

def train_one_epoch(model, loader, optimizer, device, num_classes, use_mixup=True):
    model.train()
    total, correct, loss_sum = 0, 0, 0.0
    for x, y in loader:
        x, y = x.to(device), y.to(device)
        if use_mixup:
            x_m, y_soft = mixup_batch(x, y, num_classes)
            logits = model(x_m)
            loss = soft_cross_entropy(logits, y_soft)
        else:
            logits = model(x)
            loss = nn.functional.cross_entropy(logits, y, label_smoothing=0.1)
        optimizer.zero_grad()
        loss.backward()
        optimizer.step()
        loss_sum += loss.item() * x.size(0)
        total += x.size(0)
        # Training accuracy vs the un-mixed labels `y` is only an approximation
        # when mixup is on (the model saw soft targets, not y). Treat it as a
        # rough progress signal; rely on val accuracy for real performance.
        with torch.no_grad():
            pred = logits.argmax(dim=-1)
            correct += (pred == y).sum().item()
    return loss_sum / total, correct / total


@torch.no_grad()
def evaluate(model, loader, device, num_classes):
    model.eval()
    total, correct = 0, 0
    loss_sum = 0.0
    cm = torch.zeros(num_classes, num_classes, dtype=torch.long)
    for x, y in loader:
        x, y = x.to(device), y.to(device)
        logits = model(x)
        loss = nn.functional.cross_entropy(logits, y)
        pred = logits.argmax(dim=-1)
        for t, p in zip(y.cpu(), pred.cpu()):
            cm[t, p] += 1
        loss_sum += loss.item() * x.size(0)
        total += x.size(0)
        correct += (pred == y).sum().item()
    return loss_sum / total, correct / total, cm
```

Chaque cycle de formation de rédaction doit être vérifié à cinq niveaux:

1. 训练前调用 `model.train()`, évaluer et évaluer`model.eval()`, le changement de comportement de la disparition de la vie et de la regroupement de la population.
2. Dans le`.backward()`之前调用 `.zero_grad()`Il y a une autre.
3. 累计指标时使用 `.item()`, éviter tout objet de continuer à conserver le calcul.
4. 评估时使用 `@torch.no_grad()`Économiser du temps et de la mémoire, éviter les accidents cachés.
5. Pour la valeur logique originale et non la valeur logique de softmax, le résultat est le même, moins d'une opération.

### 第 5 步:组装完整流程(Étapes 5: Mettez-le ensemble)

Utilisation de la première classe`TinyResNet`, entraînement quelques séries d'évaluation.

```python
from main import synthetic_cifar, ArrayDataset
from main import standardize, random_hflip, random_crop, compose
from main import mixup_batch, soft_cross_entropy
from main import train_one_epoch, evaluate
# TinyResNet comes from the previous lesson (03-cnns-lenet-to-resnet).
# Adjust the import path to wherever you stored the previous lesson's code.
from cnns_lenet_to_resnet import TinyResNet  # example placeholder

X, Y = synthetic_cifar(num_per_class=500)
split = int(0.9 * len(X))
X_train, Y_train = X[:split], Y[:split]
X_val, Y_val = X[split:], Y[split:]

mean = [0.5, 0.5, 0.5]
std = [0.25, 0.25, 0.25]
train_tf = compose(random_hflip(), random_crop(pad=4), standardize(mean, std))
eval_tf = standardize(mean, std)

train_ds = ArrayDataset(X_train, Y_train, transform=train_tf)
val_ds = ArrayDataset(X_val, Y_val, transform=eval_tf)

train_loader = DataLoader(train_ds, batch_size=128, shuffle=True, num_workers=0)
val_loader = DataLoader(val_ds, batch_size=256, shuffle=False, num_workers=0)

device = "cuda" if torch.cuda.is_available() else "cpu"
model = TinyResNet(num_classes=10).to(device)
optimizer = SGD(model.parameters(), lr=0.1, momentum=0.9, weight_decay=5e-4, nesterov=True)
scheduler = CosineAnnealingLR(optimizer, T_max=10)

for epoch in range(10):
    tr_loss, tr_acc = train_one_epoch(model, train_loader, optimizer, device, 10, use_mixup=True)
    va_loss, va_acc, _ = evaluate(model, val_loader, device, 10)
    scheduler.step()
    print(f"epoch {epoch:2d}  lr {scheduler.get_last_lr()[0]:.4f}  "
          f"train {tr_loss:.3f}/{tr_acc:.3f}  val {va_loss:.3f}/{va_acc:.3f}")
```

Dans les données synthétiques, en cinq séries, on peut atteindre un taux d'exactitude d'essai presque parfait, c'est précisément le but: prouver que le flux d'eau est correct, le modèle peut apprendre à apprendre le contenu.

### 第 6 步:阅读混矩阵(Étapes 6: Lire la matrice de confusion)

On ne sait jamais où est le modèle, on ne peut pas le voir.

```python
def print_confusion(cm, labels=None):
    c = cm.shape[0]
    labels = labels or [str(i) for i in range(c)]
    print(f"{'':>6}" + "".join(f"{l:>5}" for l in labels))
    for i in range(c):
        row = cm[i].tolist()
        print(f"{labels[i]:>6}" + "".join(f"{v:>5}" for v in row))
    print()
    tp = cm.diag().float()
    fp = cm.sum(dim=0).float() - tp
    fn = cm.sum(dim=1).float() - tp
    prec = tp / (tp + fp).clamp_min(1)
    rec = tp / (tp + fn).clamp_min(1)
    f1 = 2 * prec * rec / (prec + rec).clamp_min(1e-9)
    for i in range(c):
        print(f"{labels[i]:>6}  prec {prec[i]:.3f}  rec {rec[i]:.3f}  f1 {f1[i]:.3f}")

_, _, cm = evaluate(model, val_loader, device, 10)
print_confusion(cm)
```

Le nombre de classes non-controversées regroupées entre les catégories 3 et 5 fournit un point de départ pour la collecte de données ou la promotion spéciale de ces catégories.

## 实际应用(Utilisez-le)

`torchvision`Pour le vrai CIFAR-10, le flux complet d'eau ne nécessite que quatre lignes et un cycle de formation.

```python
from torchvision.datasets import CIFAR10
from torchvision.transforms import Compose, RandomCrop, RandomHorizontalFlip, ToTensor, Normalize

mean = (0.4914, 0.4822, 0.4465)
std = (0.2470, 0.2435, 0.2616)
train_tf = Compose([
    RandomCrop(32, padding=4, padding_mode="reflect"),
    RandomHorizontalFlip(),
    ToTensor(),
    Normalize(mean, std),
])
eval_tf = Compose([ToTensor(), Normalize(mean, std)])

train_ds = CIFAR10(root="./data", train=True,  download=True, transform=train_tf)
val_ds   = CIFAR10(root="./data", train=False, download=True, transform=eval_tf)
```

Attention à deux points: la valeur moyenne et la différence de référence**数据集专用的**, dans le CIFAR-10 entraînement ensemble et non ImageNet 上计算; Reflection filing est la stratégie de coupe par défaut communautaire.

## 交付成果(Envoyez-le)

Le programme de formation

- `outputs/prompt-classifier-pipeline-auditor.md`Le programme de formation en audits de la qualité des données est basé sur le premier ou le deuxième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le troisième ou le plus.
- `outputs/skill-classification-diagnostics.md`: la liste des références et des catégories, le résultat par catégorie, et la proposition de compétences qui ont le plus d'impact.

## 练习(Les exercices)

1. **（简单）**Dans le ensemble de données synthétiques, les capacités et les capacités de compression sont différentes. Mixup, entraînement du même modèle, cinq séries.
2. **（中等）**实现 Cutout: sur chaque image de formation, choisir le cadre de la mise en place de 8x8 块零.
3. **（困难）**Construire CIFAR-100 流水线(100 类, dimension d'entrée identique), réécrire une fois ResNet-34 训练, contrôler le taux de précision et le résultat public de la différence à 1% en en en en en en en en en en ⋅ expansion:扫描三种学习率和两种权重衰减, enregistré à CSV local, générer le tableau des flux de confusion les plus fréquents dans la matrice finale ⋅

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 逻辑值（Logits） | “原始输出” | 每张图像在 softmax 前的 C 维向量；交叉熵需要它，而不是经过 softmax 的值 |
| 交叉熵（Cross-entropy） | “损失” | 正确类别概率的负对数；将 log-softmax 和 NLL 合并为一次稳定运算 |
| 数据加载器（DataLoader） | “批次生成器” | 为数据集封装打乱、分批和可选的多进程加载；半数训练错误常被归咎于它 |
| 数据增强（Augmentation） | “随机变换” | 训练时保持标签不变的任意像素级变换，教会 CNN 本来不具备的不变性 |
| 混合增强 / 区域混合（Mixup / Cutmix） | “混合两张图像” | 同时混合输入和标签，让分类器学习平滑插值而非硬边界 |
| 标签平滑（Label smoothing） | “更软的目标” | 用 (1-eps+eps/C, eps/C, ...) 替代独热标签，改善校准并略微提高准确率 |
| 前 k 准确率（Top-k accuracy） | “Top-5” | 正确类别在概率最高的 k 个预测中；用于存在真正模糊类别的数据集 |
| 混淆矩阵（Confusion matrix） | “错误所在” | C x C 表，(i, j) 统计真实类别 i 被预测为 j 的图像数；对角线正确，非对角线指出应修复什么 |

## 延伸阅读(Profondir la lecture)

- [CS231n：训练神经网络](https://cs231n.github.io/neural-networks-3/): encore une seule page de l'étude
- [图像分类技巧集（He 等，2019）](https://arxiv.org/abs/1812.01187)Ces petites techniques permettent à ResNet d'améliorer le taux de précision de 3 à 4% sur ImageNet.
- [mixup：超越经验风险最小化（Zhang 等，2017）](https://arxiv.org/abs/1710.09412)Le mélange original, trois pages théorie plus expérience persuasive
- [温度缩放为何重要（Guo 等，2017）](https://arxiv.org/abs/1706.04599): prouver que la formation moderne du réseau est mauvaise, et il n'est pas possible de résoudre le problème avec un paramètre de taille
