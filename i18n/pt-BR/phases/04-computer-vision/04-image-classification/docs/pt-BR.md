# 图像分类(Classificação de imagem)

> O classificador é a função que mapeia a imagem como uma distribuição de probabilidade de classe. O resto é responsável por conectar o processo.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 2 第 09 课（模型评估），阶段 3 第 10 课（微型框架），阶段 4 第 03 课（卷积神经网络）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- Em CIFAR-10 construção de ponta a ponta imagens: dados, reforços, modelos, ciclos de treinamento e avaliação
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- A partir do zero, a combinação de potência, a contagem e a suavação, indicam quando vale a pena juntá-las.
- 阅读混矩阵和个类精确率/召回率表, diagnóstico geral Precursão não pode ser revelado

## 问题(O problema)

Cada tarefa visual de entrega real, em algum nível, pode ser reduzida a uma categoria de imagem. A análise de uma categoria de região, a divisão de uma categoria de imagem, a classificação de semelhança de uma categoria de qualidade, a pesquisa de uma categoria de qualidade, a classificação de uma categoria de dados, a capacidade de completar corretamente o ciclo de um conjunto de dados na categoria, a estratégia de reforço, perda e avaliação, é possível transferir para esta fase todas as outras tarefas.

A maioria dos tipos de erros não estão dentro do modelo, mas na linha fluida: regeneração de erros, treinamento não perturbado, aumento de destruição de significado de etiqueta, verificação de dados misturados, ou taxa de aprendizagem na 30a rodada de rotas, que leva à disseminação.

Esta linha de água está totalmente conectada, para que cada parte possa ser verificada.`torchvision.datasets`Componentes de questões ocultas

## 概念(O conceito)

### 分类流水线(O pipeline de classificação)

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

Cada linha do ciclo pode ter erros.`model(x).softmax()`, tudo vai calcular o erro de gradiente. O aumento só funciona na entrada, não funciona na etiqueta, mistura aumenta.`optimizer.zero_grad()`Salto sobre ele vai acumulação de gradientes, parece que a taxa de aprendizagem é muito instável.

### 交叉、逻辑值与 softmax(Cross-entropy, logits, and softmax)

Categoria para cada imagem de saída `C`个数值, denominado lóg辑值 (logits) ◦ aplicam softmax 后, eles se transformam em distribuição de probabilidade:

```math
\mathop{\mathrm{softmax}}(z)_i = \frac{\exp(z_i)}{\sum_j \exp(z_j)}
```

交叉(Cross-entropy) Medir o número negativo da probabilidade de

```math
\begin{aligned}
\mathrm{CE}(z, y) &= -\log\left( \mathop{\mathrm{softmax}}(z)_y \right) \\
&= -z_y + \log\left( \sum_j \exp(z_j) \right)
\end{aligned}
```

A forma do lado direito tem um valor numérico estabilizador, isto é, para o número de índice e Log-sum-exp)`nn.CrossEntropyLoss`Quando você calcula o seu valor lógico original, você pode aplicar o seu valor lógico inicial.$\log(\mathop{\mathrm{softmax}}(\mathop{\mathrm{softmax}}(z)))$, uma quantidade sem sentido.

### Número de dados aumentados (por que funciona)

A CNN, por seu peso compartilhado, tem a ver com a distribuição de imagens em forma de plano, mas não tem uma corte, transformação, cor ou sombra em constante variação. A única maneira de mostrar estas variações é mostrando as imagens.

```
原始裁剪：      “朝左的狗”
翻转：          “朝右的狗”                <- 相同标签，不同像素
旋转(+15)：     “略微倾斜的狗”
颜色抖动：      “暖光下的狗”
随机擦除：      “缺少一块区域的狗”
```

                                                                                                                                                                                                                                                              

### 混合增强与区域混合 (mistura e corte)

Normalmente aumenta a taxa de mudança, mas mantém os rótulos de "One-hot" (uma marca de "hot")**混合增强（Mixup）**和**区域混合（Cutmix）**通过同时插值输入和标签, romper esta prática.

```
混合增强（Mixup）：
  lambda ~ Beta(a, a)
  x = lambda * x_i + (1 - lambda) * x_j
  y = lambda * y_i + (1 - lambda) * y_j

区域混合（Cutmix）：
  将 x_j 的随机矩形区域粘贴到 x_i 中
  y = 按面积加权混合 y_i 和 y_j
```

O seu papel consiste em: o modelo não se lembra mais de um objetivo exclusivo, mas sim em aprender a inserir valores entre classes.

### 标签平滑(Limeamento de rótulos)

É a proximidade da mistura.`[0, 0, 1, 0, 0]`Por fim, mas com menos.`eps`(por exemplo, 0,1),`[eps/C, eps/C, 1-eps+eps/C, eps/C, eps/C]`Por isso, o total ainda é de 1) ・ previne que o modelo produzir qualquer valor lógico de ponta, quase não aumentando o custo em relação à melhoria da calibração.`nn.CrossEntropyLoss(label_smoothing=0.1)`- Não.

### 准确率之外的评估(Avaliar além da precisão)

总体准确率会掩盖类别不平衡──在类别比例为9010的二分类任务中,始终预测多数类也能获得90%──以下工具才能揭露实际情况:

- **逐类别准确率（Per-class accuracy）**: para cada classe de valores numéricos, imediatamente expondo a classe de mau desempenho.
- **混淆矩阵（Confusion matrix）**- Não .$C \times C$网格,第 $i$- Não .$j$列表示真实类别 $i$被预测为类别 $j$Número de: em relação ao que é um modelo de revelação.
- **首选 / 前五准确率（Top-1 / Top-5）**O Top-5 é muito importante para a ImageNet, pois é difícil distinguir entre o novo e o novo.
- **校准与期望校准误差（Expected Calibration Error，ECE）**A previsão de 0,8 está 80% correta?

```figure
receptive-field
```

## 动手实现(Construir)

### 第 1 步:确定性合成数据集(Passo 1: Um conjunto de dados sintéticos deterministas)

CIFAR-10  armazenado em disco. Para tornar esta aula replicável e executável rapidamente, construímos um conjunto de dados de síntese similar ao CIFAR: 32x32 imagens RGB, contendo modelos que devem ser aprendidos.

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

Cada classe tem seu próprio padrão de cores e frequências, reincorporando alto ruído, obrigando o modelo a aprender sinais e não memória imagens.

### 第 2 步:归一化与增强 (Pase 2: Normalização e aumento)

Cada linha de fluxo visual tem estas duas variações.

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

剪切前使用反射填充,而不是补零, pois o quadro negro é uma forma de fazer com que o modelo, de forma inútil, aprenda a ignorar seus sinais.

### 第 3 步:混合增强(Passo 3: mistura)

Em um treino, os dois gráficos e duas etiquetas são misturados para fazer com que o conjunto de dados seja distribuído para a frente e não para dentro.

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

`soft_cross_entropy`É uma forma de distribuição de soft tags. Quando o objetivo é o de um tag único, ele se torna o de um tag único.

### 第 4 步: training loop (fase 4: o ciclo de treinamento)

Completa combinação: atravessar um tempo de dados, cada lote calcular uma escala, cada turno atualizar uma reguladora.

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

Cada ciclo de treinamento de redação, deve verificar cinco elementos:

1. 訓練前调用 `model.train()`, evaluarepre调用 `model.eval()`, mudança de comportamento de perda de vida e de reintegração de lote­mentos.
2. Em`.backward()`之前调用 `.zero_grad()`- Não.
3. 累计指标时使用 `.item()`, evitando qualquer objeto continuar a manter o cálculo.
4. 评估时使用  avaliação `@torch.no_grad()`, poupar memória e tempo, evitar acidentes ocultas.
5. Para o valor lógico original e não softmax 输出取最大值索引, resultes igual, menor operação.

### 第 5 步:组装完整流程(Passo 5: Coloque-o juntos)

Utilize 上一课的`TinyResNet`, treinar algumas rotas de avaliação posterior.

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

Em conjunto de dados sintetizados, em cinco ciclos de tempo, a verificação pode ser quase perfeita, o que é o objetivo: provar que o fluxo de água é correto, o modelo pode aprender o que pode ser aprendido.

### 第 6 步:阅读混矩阵(Passo 6: Leia a matriz de confusão)

Só vejo a taxa de precisão, nunca se sabe onde está o modelo errado.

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

行是真类,列是预测类. 行是真类,列是预测类. 行是预测类. 行是真类,列是预测类. 行是预测类. 行是真类. 行是预测类. 行是预测类. 行是真类. 行是预测类. 行是预测类. 行是预测类. 行是预测类. 行是预测类. 行是预测类. 行是预测类. 行是预测类. 行是预测类. 行是预测类. 行是预测类. 行是预测类. 行是预测类. 行是预测类. 行是预测类. 行是预测类. 行是预测类. 行是预测类. 行是预测类. 行是预测类. 行是预测类. 行是预测类. 行是预测类. 行是预测类.

## 实际应用(Use It)

`torchvision`Para a verdadeira CIFAR-10, o fluxo total de água só precisa de quatro ciclos adicionais.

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

Nota dois pontos: média e diferença de padrão**数据集专用的**, em CIFAR-10                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        

## 交付成果(Enviá-lo)

本课产出:

- `outputs/prompt-classifier-pipeline-auditor.md`De acordo com o manual de treinamento de auditoria de cinco regras acima, o primeiro incumprimento foi observado em uma das seguintes áreas:
- `outputs/skill-classification-diagnostics.md`A definição de um conjunto de técnicas de revisão e de uma lista de nomes de classes, de um conjunto de questões de cada categoria, e de uma proposta de habilidades que tenham o maior impacto.

## 练习(Exercícios)

1. **（简单）**Em conjunto de dados sintetizados, entre ativar e desactivar Mixup, treinamento do mesmo modelo cinco vezes.
2. **（中等）**实现 Cutout: em cada imagem de treinamento, escolher o tamanho de um bloco de 8x8 em um plano de zero.
3. **（困难）**Construir CIFAR-100 流水线(100 类, igual entrada de tamanho), reproduzir uma vez ResNet-34 训练, controlará a precisão da taxa e a diferença de resultados públicos em 1% 以内;; expandir:扫描三种学习率和两种权重衰减,记录到本地 CSV,生成最终混矩阵中最常见混的汇总表;;

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [CS231n：训练神经网络](https://cs231n.github.io/neural-networks-3/)Ainda é um treino de curso de água mais claro
- [图像分类技巧集（He 等，2019）](https://arxiv.org/abs/1812.01187)Estas pequenas técnicas podem ajudar a melhorar a precisão da ResNet em ImageNet em 34%
- [mixup：超越经验风险最小化（Zhang 等，2017）](https://arxiv.org/abs/1710.09412)MIXO: Origem original, 3 páginas teoria adicionada a experiências convincentes
- [温度缩放为何重要（Guo 等，2017）](https://arxiv.org/abs/1706.04599): prova moderno de rede de ensino não é bom, não com um padrão de parametros resolver o problema
