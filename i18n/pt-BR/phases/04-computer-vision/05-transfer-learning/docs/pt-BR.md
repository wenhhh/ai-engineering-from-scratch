# 迁移学习与微调(Transfer Learning & Fine-Tuning)

> 别人已经花了百万GPU 小时,教会网络识别边缘、纹理和物体部件──self training,应先借这些特征──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 03 课（卷积神经网络），阶段 4 第 04 课（图像分类）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- 区分特征提取与微调, com base na dimensão do conjunto de dados, na distância do domínio e no orçamento de cálculo, escolher métodos adequados
- Carregar pré-treinamento rede de troncos  substituir cabeças de classe, usar menos de 20 行 código apenas cabeças de tarefa de treinamento, obter base de linha disponível
- Usar diferença de aprendizagem química taxa de degradação gradual, tornando a atualização das características gerais iniciais menor que a característica especial da tarefa de última fase
-  Diagnostic                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          

## 问题(O problema)

Em ImageNet, o treinamento ResNet-50 requer cerca de 2.000 GPUs por hora. Poucas equipes podem investir esse orçamento em cada tarefa de entrega. Quase todas as equipes de entrega real são redes de formação pré-exercícia, além de algumas centenas ou milhares de tarefas de treinamento de imagens especiais.

Não é um caminho curto. Qualquer um dos módulos de curto prazo treinados na ImageNet, a CNN, sua primeira volume, vai aprender bordas e similares a Gabor. Os seguintes módulos de aprendizagem de tecidos e desenhos simples, os módulos intermediários de aprendizagem de componentes de objetos, o último módulo de aprendizagem, aproximando-se gradualmente da combinação de 1.000 categorias da ImageNet. Os primeiros 90% desta estrutura de nível podem ser transferidos para imagens médicas, análises industriais, dados satélites e outras tarefas visuais, porque as bordas e tecidos da natureza são limitadas. Os últimos 10% são apenas parte do seu treinamento real.

Há três tipos de erros que estão à sua espera: taxa de aprendizagem excessiva que prejudica as características do treinamento prévio, conclusão excessiva que torna o modelo incapaz de obter informações suficientes, bem como o desvio da estatística de funcionamento do BatchNorm para um conjunto de dados pequenos que o resto da rede nunca aprendeu.

## 概念(O conceito)

### Features提取与微调的区别(Extração de características versus ajuste fino)

 2 tipos de treinamento, dependendo do grau de confiança que você tem nas características do treinamento prévio, bem como da quantidade de dados em mãos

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

 aproximar-se da ImageNet大致指包含物体内容的自然RGB 照片──医学CT 扫描、俯视卫星图像和微图像属于远领域: características ainda são úteis, mas precisam permitir mais camadas de adaptação──

### 结为何有效 (por que o congelamento funciona)

As características da ImageNet aprendidas pela CNN não se dedicam exclusivamente a 1.000 categorias de design, mas à análise estatística das imagens naturais: margens, texturas, padrões de comparação e formas básicas de determinada direção. Estas características estatísticas são muito estáveis em quase todos os campos de visão que as pessoas podem dizer. Portanto, o modelo de treinamento da ImageNet só adiciona um novo padrão de qualidade, não reduzindo a estrutura, e a avaliação de zero-dimensional no CIFAR-10 pode alcançar uma precisão de 80% ou mais.

### 差异化学习率 (taxa de aprendizagem discriminatória)

时, capacitação de nível inicial é mais lenta do que a capacitação de nível posterior.

```
典型配方：

  阶段 0（输入干层 + 第一组）：lr = base_lr / 100    （基本固定）
  阶段 1：                       lr = base_lr / 10
  阶段 2：                       lr = base_lr / 3
  阶段 3（最后一组骨干模块）：   lr = base_lr
  任务头：                       lr = base_lr  （或略高）
```

No PyTorch, isso é apenas transmitir para o optimizador para o parâmetro de listação.

### BatchNorm 问题(O problema BatchNorm)

BN 层保存在ImageNet上计算的`running_mean`和 `running_var`Se a distribuição de imagens da missão for diferente, por exemplo, luz, sensor ou espaço de cores diferentes, estas áreas de cache ficam incorretas.

1. **让 BN 保持训练模式进行微调。**BN, com outras partes, atualizaram a sua operação de dados.
2. **将 BN 冻结在评估模式。**Conservar ImageNet 统计量, apenas treinamento权重── quando o data集小到 BN 移动平均会产生噪音, é a escolha correta──
3. **用组归一化（GroupNorm）替换 BN。**完全消除移动平均问题──常用于每张 GPU 批次很小的检测和分割骨干网络──

处理错误会使准确率下降 515%

### 任务头设计 (design de cabeça)

Categoria de cabeças de 13 个线性层和可选的随机失活组成── cada torchvision 骨干都带有可替代的默认任务头:

```
backbone.fc = nn.Linear(backbone.fc.in_features, num_classes)          # ResNet
backbone.classifier[1] = nn.Linear(..., num_classes)                    # EfficientNet, MobileNet
backbone.heads.head = nn.Linear(..., num_classes)                       # torchvision ViT
```

Para pequenos conjuntos de dados, uma linha de nível é geralmente suficiente. Quando a distribuição de tarefas e a formação de troncos são distribuídas de forma mais distante, aumentar a camada oculta (Linear -> ReLU -> Dropout -> Linear) será útil.

### 逐层学习率衰减 (Relação de aprendizagem em camadas)

现代微调 (BEiT、DINOv2、ViT-B 微调) é uma das mais simples variações de aprendizagem química utilizadas.

```math
\text{lr\_layer}_k = \text{base\_lr} \cdot \text{decay}^{L - k}
```

Quando decadência = 0,75 L = 12 Transformador 模块时, a taxa de aprendizagem do primeiro módulo é de tarefa `0.75^11 ≈ 0.04x` Isso é mais importante para o Transformer 微调比CNN;CNN normalmente por fase 分组设置学习率就足

### 评估什么(O que avaliar)

迁移学习需要跟踪两个从零训练时不会记录的数值:

- **仅使用预训练特征的准确率（Pretrained-only accuracy）**A taxa de precisão do chefe de tarefa é a baixa.
- **微调后准确率（Fine-tuned accuracy）**A taxa de precisão do mesmo modelo de final a final do treinamento.

Se a redução posterior for inferior ao resultado de apenas usar as características do treinamento prévio, indicar a taxa de aprendizagem ou BN tem erros.

```figure
transfer-learning
```

## 动手实现(Construir)

### 第 1 步:加载并检查预训练骨干(Passo 1: Carregar uma espinha dorsal pré-entrenada e inspecioná-la)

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

`ResNet18`Há quatro fases.`layer1..layer4`), outros tipos de entrada e`fc`任务头―― cada torchvision 分类骨干有类似结构――

### 第 2 步:特征提取,结全部参数并替换任务头(Passo 2: Extração de características  congelar tudo, substituir a cabeça)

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

Só ...`model.fc`A formação dos ossos é um dos principais traços do corpo.

### 第 3 步:差异化微调 (fase 3: ajuste discriminatório)

Construir uma função de ferramenta para um parâmetro de taxa de aprendizagem especializada de fase.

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

`decay=0.3`Indica que a taxa de aprendizagem de cada fase é de 30% da fase seguinte.`fc`Utilização `base_lr`- Não .`layer4`Utilização `0.3 * base_lr`- Não .`conv1`Utilização `0.3^5 * base_lr ≈ 0.00243 * base_lr`Parece que é muito bom, mas a experiência é boa.

### 第 4 步: tratamento BatchNorm(Passo 4: BatchNorm handling)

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

Cada turno começa a ser configurado.`model.train()`后调用它── Não, não, não.`model.train()`Será que todos os módulos serão trocados para o modo de treinamento, esta função é apenas para o nível de transmissão de BN.

### 第 5 步: minima端到端微调循环(Passo 5: Um ciclo mínimo de ajuste fino de ponta a ponta)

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

Em CIFAR-10 , como acima mencionado treinamento de preparação cinco vezes, pode ser`ResNet18-IMAGENET1K_V1`A taxa de precisão de detecção linear de zero amostras aumentou de cerca de 70% para cerca de 93% de precisão de micro-modular.

### 第 6 步:逐步解(Passo 6: Des congelação progressiva)

De um lado para o outro, cada rodada é uma forma de ajustar uma fase.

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

首个轮次前调用一次 `start()`, cada vez que começa a ser usado .`unfreeze(epoch)`可训练参数集合每次变化,必须重建优化器,否则结结参数仍保留的缓存矩会干扰它

## 实际应用(Use It)

Número de tarefas reais necessárias`torchvision.models`Além disso, quando se encontra um problema de configuração em cache que não pode ser resolvido, é importante que o mecanismo mais complexo acima seja mencionado.

```python
from torchvision.models import resnet50, ResNet50_Weights

model = resnet50(weights=ResNet50_Weights.IMAGENET1K_V2)
model.fc = nn.Linear(model.fc.in_features, num_classes)
optimizer = torch.optim.AdamW(model.parameters(), lr=1e-4, weight_decay=1e-4)
```

Outras duas categorias de produção são:

- `timm`提供约800 预训视觉骨干,采用一致 API(`timm.create_model("resnet50", pretrained=True, num_classes=10)`)── ultra ultra torchvision 模型库范围的微调,通常都使用它──
- Para o Transformador,`transformers.AutoModelForImageClassification.from_pretrained(name, num_labels=N)`提供 ViT / BEiT / DeiT,加载语义与文本模型相同──

## 交付成果(Enviá-lo)

本课产出:

- `outputs/prompt-fine-tune-planner.md`De acordo com a dimensão do conjunto de dados, a distância do domínio e o orçamento de cálculo, as características são selecionadas em forma gradual e entre as características de seleção e de seleção.
- `outputs/skill-freeze-inspector.md`Para determinar o modelo PyTorch, informe quais os parâmetros que podem ser treinados, quais os níveis BatchNorm estão no modo de avaliação, bem como se o optimizador realmente recebe as habilidades dos parâmetros que podem ser treinados.

## 练习(Exercícios)

1. **（简单）**Em um mesmo conjunto de dados CIFAR,`ResNet18`Diferença entre os dois tipos de precisão e a diferença entre os dois tipos de precisão.
2. **（中等）**Por isso, não é preciso.`base_lr = 1e-1`Seja em fase de fraqueza, não em fase de missão.`discriminative_param_groups`辅助函数恢复──记录每个阶段开始发散的学习率──
3. **（困难）**选择医学成像数据集,例如 CheXpert-small、PatchCamelyon 或 HAM10000, compare três formas: a) ImageNet 预训结骨干加线性头; b) ImageNet 预训后端到微调; c) Do zero-training── relatar sua taxa de precisão e custo de cálculo── dados são competitivos desde zero?

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [深度神经网络特征的可迁移性如何？（Yosinski 等，2014）](https://arxiv.org/abs/1411.1792): quantificação de diferentes níveis de características de mudança
- [通用语言模型微调（ULMFiT，Howard 与 Ruder，2018）](https://arxiv.org/abs/1801.06146)Diferença de taxa de aprendizagem e de formação inicial, pensamento pode ser transferido diretamente para a visão
- [timm 文档](https://huggingface.co/docs/timm)Moderno: Moderno visual e sua formação
- [线性探测评估的简易框架（Kornblith 等，2019）](https://arxiv.org/abs/1805.08974)Por que é importante a taxa de precisão de detecção e como é que é preciso relatar
