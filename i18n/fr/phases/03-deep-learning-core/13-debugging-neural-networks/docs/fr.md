# 神经网络调试(Déboguer les réseaux neuraux)

> Votre réseau a réussi à compiler, à exécuter, à produire un nombre. Ce nombre est erroné, mais sans aucun effondrement.

**Type:** Build
**Languages:** Python, PyTorch
**Prerequisites:** 阶段 03 第 01–10 课（尤其是反向传播（Backpropagation）、损失函数（Loss Functions）和优化器（Optimizers））
**Time:** 约 90 分钟

## Objectifs d'apprentissage)

- Utilisation systémique de la stratégie de diagnostic de la défectuosité du réseau neuronal courant, y compris la perte de la NaN, la perte de la courbe de la plaine, la suradaptation et l'oscillation
- 运用单批次过拟合(Overfit One Batch) 技术,验证模型架构和训练循环是否正确
- 检查梯度幅值 (en anglais seulement)  Activation Distribution (en anglais seulement)  Activation Distribution (en anglais seulement)  Activation Distribution (en anglais seulement)  Activation Distribution (en anglais seulement)  Activation Distribution (en anglais seulement)  Activation (en anglais seulement)  Activation (en anglais seulement)  Activation (en anglais seulement)  Activation (en anglais seulement)  Activation (en anglais seulement)  Activation (en anglais seulement)  Activation (en anglais seulement)  Activation (en anglais seulement)  Activation (en anglais seulement)  Activation (en anglais seulement)  Activation (en anglais seulement)  Activation (en anglais seulement)  Activation (en anglais seulement)  Activation (en anglais seulement)  Activation (en anglais seulement)  Activation (en anglais)  Activation (en anglais)  Activation)  Activation (en anglais)  Activation (en anglais)  Activation)
- Liste des problèmes de construction de données, de structure de modèle, de fonction de perte, d'optimisateur et de taux d'apprentissage

## 问题(Le problème)

传统软件出错时会崩:空指针抛出异常,类型不匹配在编译时就失败,差一错误(Off-by-One Error) va entraîner une erreur évidente de sortie。

Le réseau ne vous donnera pas cette facilité.

Le modèle est en train de se détériorer en silence, en train de se détériorer en temps réel. Le modèle est en train de se détériorer en temps réel.

模型能否正常工作,往往差差一行放错位置的代码:漏掉一个 `zero_grad()`、转置错一个维度,或把学习率设错 10 倍──经典文章神经网络训练配方(Recipe pour entraîner les réseaux neuraux,2019) 开篇就指出: Les erreurs les plus courantes dans les réseaux neuraux sont celles qui ne conduisent pas à une rupture

Ce cours t'apprend à trouver ces erreurs.

## 概念(Le concept)

### 调试思维(La mentalité de débogage)

Ne vous en remettez pas à imprimer quelques lignes de sortie puis priez pour résoudre le problème vous-même.

La loi de l'or:**从简单情况开始，每次只增加一部分复杂性，并独立验证每一部分。**

```mermaid
flowchart TD
    A["损失不下降"] --> B{"检查学习率"}
    B -->|"过高"| C["损失振荡或爆炸"]
    B -->|"过低"| D["损失几乎不变"]
    B -->|"合理"| E{"检查梯度"}
    E -->|"全为零"| F["ReLU 死亡或梯度消失"]
    E -->|"NaN/Inf"| G["梯度爆炸"]
    E -->|"正常"| H{"检查数据流水线"}
    H -->|"标签被打乱"| I["准确率等同随机猜测"]
    H -->|"预处理错误"| J["模型学习噪声"]
    H -->|"数据正常"| K{"检查架构"}
    K -->|"过小"| L["欠拟合"]
    K -->|"过深"| M["优化困难"]
```

### 症状 1:损失不下降(Symptom 1: Perte ne diminue pas)

C'est le problème le plus fréquent. Le cycle d'entraînement est en cours, une seule série de périodes.

**学习率不正确（Wrong Learning Rate）。**过高时,损失会振荡或跳到NaN;过低时,损失下降太慢,看起来是没有变化──使用亚当时从1e-3 开始;使用SGD时从1e-1 或1e-2 开始──在认定是其他问题之前,始终先尝试相邻价值差的3个学习率10倍 ((例如1e-2、1e-3、1e-4)──

**ReLU 死亡（Dead ReLUs）。**Si le neurone ReLU reçoit une très grande entrée négative, sa sortie et son degré sont 0, puis il cesse d'être actif. Si le neurone mort est assez grand, le réseau ne peut pas apprendre.

**梯度消失（Vanishing Gradients）。**Dans le réseau de profondeur de la fonction activation sigmoïde ou tanh, le gradient se réduit au niveau de l'indice de propagation à l'inverse.

**梯度爆炸（Exploding Gradients）。**Les données de la taille des niveaux de coupe de la taille des niveaux de coupe de la taille des niveaux de coupe de la taille des niveaux de coupe de la taille des niveaux de coupe de la taille des niveaux de coupe de la taille des niveaux de coupe de la taille des niveaux de coupe de la taille des niveaux de coupe de la taille des niveaux de coupe de la taille des niveaux de coupe de la taille des niveaux de coupe de la taille des niveaux de coupe de la taille des niveaux de coupe de la taille des niveaux de coupe de la taille des niveaux de coupe de coupe de la taille des niveaux de coupe de coupe de la taille des niveaux de coupe de coupe de la taille des niveaux de coupe de coupe de la taille des niveaux de coupe de coupe de la taille des niveaux de coupe de coupe de la taille des niveaux de coupe de coupe de coupe de la taille des niveaux de coupe de coupe de coupe de la taille des niveaux de coupe de coupe de coupe de la taille des niveaux de coupe de coupe de coupe de coupe de la taille des niveaux de coupe de coupe de coupe de coupe de coupe de la taille des niveaux de coupe de coupe de coupe de coupe de coupe de coupe de la taille de coupe de coupe de la taille de coupe de la taille de coupe de coupe de coupe de la taille de coupe de la taille des niveaux de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de coupe de`torch.nn.utils.clip_grad_norm_`)、 diminuer le taux d'apprentissage, ou ajouter à la formation.

### Symptome 2: Perte de la charge, mais le modèle est mauvais)

Le taux de perte est en baisse, le taux de précision de formation atteint 99%, mais le taux de précision de test est de seulement 55%.

**过拟合（Overfitting）。**模型 mémorisé les données de formation, sans avoir appris le mode.

**数据泄漏（Data Leakage）。**Les fuites de données de test sont entrées dans le processus de formation, le taux de précision est élevé. Les causes courantes comprennent: pré-processage de la division de données pré-arrangées, utilisation de statistiques de l'ensemble complet de données, ainsi que la réapparition de répétitions dans différentes divisions.

**标签错误（Label Errors）。**La plupart des vrais données concentrées ont 510% de la marque est erronée.

### Symptome 3: Perte de NaN ou Inf (Symptome 3: Perte de NaN ou Inf)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `nan`Ou `inf`Je ne peux pas continuer.

**学习率过高（Learning Rate Too High）。**Le taux d'apprentissage sera réduit à 1/10 de l'original.

**log(0) 或对负数取对数（log(negative)）。**交叉损失会计算 `log(p)`Si la probabilité de sortie du modèle est de 0 ou de négatif, le calcul du nombre est alors hors de contrôle.`[eps, 1-eps]`, parmi lesquels `eps=1e-7`Il y a une autre.

**除零（Division by Zero）。**批归一化需要除以标准差──一个值全部相同的批次,其 std=0──修复方法:在分母上加epsilon(PyTorch 默认这样做,但自定义实现未必如此)

**数值溢出（Numerical Overflow）。**Va être très activée.`exp()`Il est particulièrement facile de rencontrer cette situation.

### 技术 1:梯度检查(Technique 1: vérification du degré)

Pour résoudre les gradients analytiques, il existe une erreur.

参数 `w`Le nombre de valeurs:

```math
\text{grad\_numerical} = \frac{\text{loss}(w + \text{eps}) - \text{loss}(w - \text{eps})}{2 \cdot \text{eps}}
```

Unité de référence:

```math
\text{rel\_diff} = \frac{\lvert \text{grad\_analytical} - \text{grad\_numerical} \rvert}{\max(\lvert \text{grad\_analytical} \rvert, \lvert \text{grad\_numerical} \rvert, 10^{-8})}
```

Si `rel_diff < 1e-5`, le résultat est correct; si `rel_diff > 1e-3`On peut presque être sûr qu'il y a une erreur.

```mermaid
flowchart LR
    A["参数 w"] --> B["w + eps"]
    A --> C["w - eps"]
    B --> D["前向传播"]
    C --> E["前向传播"]
    D --> F["loss+"]
    E --> G["loss-"]
    F --> H["(loss+ - loss-) / 2eps"]
    G --> H
    H --> I["与反向传播梯度比较"]
```

### 技术 2: activation statistique

La valeur moyenne et la valeur standard de l'activation de chaque niveau de surveillance pendant l'entraînement. La valeur moyenne de l'activation du réseau de santé reste proche de 0, la valeur standard reste proche de 1 (après la regroupement), ou au moins reste à l'état de limite.

| 健康指标（Health Indicator） | 均值（Mean） | 标准差（Std） | 诊断（Diagnosis） |
|-----------------|------|-----|-----------|
| 健康（Healthy） | ~0 | ~1 | 网络正常学习 |
| 饱和（Saturated） | >>0 或 <<0 | ~0 | 激活值停留在极端值 |
| 死亡（Dead） | 0 | 0 | 神经元死亡（全为零） |
| 爆炸（Exploding） | >>10 | >>10 | 激活值无界增长 |

### 技术 3:梯度流可视化(Técnique 3: Visualization du flux de degré)

Récrire la valeur moyenne de la gradience de chaque couche  Dans le réseau de santé, la gradience de chaque couche devrait être approximative  Si la gradience de la première couche est 1000 fois plus petite que celle de la seconde, la gradience disparaît 

```mermaid
graph LR
    subgraph "健康的梯度流（Healthy Gradient Flow）"
        L1["第 1 层<br/>梯度: 0.05"] --- L2["第 2 层<br/>梯度: 0.04"] --- L3["第 3 层<br/>梯度: 0.06"] --- L4["第 4 层<br/>梯度: 0.05"]
    end
```

```mermaid
graph LR
    subgraph "消失的梯度流（Vanishing Gradient Flow）"
        V1["第 1 层<br/>梯度: 0.0001"] --- V2["第 2 层<br/>梯度: 0.003"] --- V3["第 3 层<br/>梯度: 0.02"] --- V4["第 4 层<br/>梯度: 0.08"]
    end
```

### 技术 4:单批次过拟合测试(Technique 4: Le test sur-fit-un-batch)

C'est l'une des techniques de rééducation les plus importantes de l'apprentissage en profondeur.

取一个小批次(832 个样本), sur lequel entraînement 100 fois ou plus代。 le perte devrait approcher de zéro, le taux de précision de l'entraînement devrait atteindre 100%。 sinon, le modèle ou le cycle de formation existe une erreur fondamentale, ne pas continuer à effectuer l'entraînement complet。

Ce test peut être trouvé:
- Une fonction de perte de problème
- Il y a des problèmes dans le processus de propagation
- 架构过小, ne peut pas afficher les données
- 优化器没有关联模型参数
- Les données et les étiquettes

Le test ne prend que 30 secondes, mais permet de gagner quelques heures pour le temps de régularisation de l'entraînement complet.

### 技术 5: learning rate查找器(Technique 5: Rate Finder d'apprentissage)

Leslie Smith (en 2017) a proposé que, dans une série de séries, le taux d'apprentissage passe de très petit à très grand, en même temps que le taux d'apprentissage commence à baisser, le taux d'apprentissage commence à baisser, le plus rapidement, de 10 fois.

```mermaid
graph TD
    subgraph "学习率查找器曲线（LR Finder Plot）"
        direction LR
        A["1e-7: loss=2.3"] --> B["1e-5: loss=2.3"]
        B --> C["1e-3: loss=1.8"]
        C --> D["1e-2: loss=0.9 -- 下降最陡"]
        D --> E["1e-1: loss=0.5"]
        E --> F["1.0: loss=NaN -- 过高"]
    end
```

Le taux d'apprentissage optimal de ce cas est d'environ 1e-3, soit une position de niveau quantitatif avant le point le plus bas.

### 常见 PyTorch 错误(Les insectes PyTorch communs)

Les erreurs suivantes ont entraîné la plus grande dépense de temps de test cumulé de PyTorch:

| 错误（Bug） | 症状（Symptom） | 修复方法（Fix） |
|-----|---------|-----|
| 忘记 `optimizer.zero_grad()` | 梯度跨批次累积，损失振荡 | 在 `loss.backward()` 之前添加 `optimizer.zero_grad()` |
| 测试时忘记 `model.eval()` | 随机失活和批归一化的行为不同，不同运行之间的测试准确率发生变化 | 添加 `model.eval()` 和 `torch.no_grad()` |
| 张量形状错误 | 静默广播产生错误结果，却不报错 | 调试时在每次操作之后打印形状 |
| CPU/GPU 不匹配 | `RuntimeError: expected CUDA tensor` | 对模型和数据都调用 `.to(device)` |
| 没有分离张量 | 计算图不断增长，导致内存不足（OOM） | 使用 `.detach()` 或 `with torch.no_grad()` |
| 原地操作破坏自动求导 | `RuntimeError: modified by in-place operation` | 将 `x += 1` 替换为 `x = x + 1` |
| 数据未归一化 | 损失停留在随机猜测水平 | 将输入归一化到 mean=0、std=1 |
| 标签的数据类型错误 | 交叉熵要求 `Long`，却收到 `Float` | 转换标签类型：`labels.long()` |

### 调试总表(La table de débogage principale)

| 症状（Symptom） | 可能原因（Likely Cause） | 首先尝试（First Thing to Try） |
|---------|-------------|-------------------|
| 损失停留在 -log(1/num_classes) | 模型预测均匀分布 | 检查数据流水线，确认标签与输入匹配 |
| 几步之后损失变成 NaN | 学习率过高 | 将学习率降至原来的 1/10 |
| 损失立即变成 NaN | log(0) 或除零 | 在对数或除法操作中加入 epsilon |
| 损失剧烈振荡 | 学习率过高或批大小过小 | 降低学习率，增大批大小 |
| 损失先下降，随后进入平台期 | 对微调阶段而言学习率过高 | 加入学习率调度（余弦或阶梯衰减） |
| 训练准确率高，测试准确率低 | 过拟合 | 添加随机失活、权重衰减和更多数据 |
| 训练准确率 = 测试准确率 = 随机猜测水平 | 模型什么都没学到 | 运行单批次过拟合测试 |
| 训练准确率 = 测试准确率，但两者都低 | 欠拟合 | 使用更大的模型、更多层或更多特征 |
| 梯度全为零 | ReLU 死亡或计算图被分离 | 改用 LeakyReLU，检查 `.requires_grad` |
| 训练期间内存不足 | 批次过大或计算图未释放 | 减小批大小，评估时使用 `torch.no_grad()` |

```figure
learning-curves
```

## 动手构建(Cachez-le)

 Construire un ensemble de diagnostic de la courbe de surveillance activée, de la gradience et de la perte 

### 步骤 1:Le débogageur réseau 类(Étapes 1: La classe de débogageur réseau)

通过挂(Hooks) connecté dans PyTorch 模型, enregistrer chaque couche de l'activation et de la statistique de la température.

```python
import torch
import torch.nn as nn
import math


class NetworkDebugger:
    def __init__(self, model):
        self.model = model
        self.activation_stats = {}
        self.gradient_stats = {}
        self.loss_history = []
        self.lr_losses = []
        self.hooks = []
        self._register_hooks()

    def _register_hooks(self):
        for name, module in self.model.named_modules():
            if isinstance(module, (nn.Linear, nn.Conv2d, nn.ReLU, nn.LeakyReLU)):
                hook = module.register_forward_hook(self._make_activation_hook(name))
                self.hooks.append(hook)
                hook = module.register_full_backward_hook(self._make_gradient_hook(name))
                self.hooks.append(hook)

    def _make_activation_hook(self, name):
        def hook(module, input, output):
            with torch.no_grad():
                out = output.detach().float()
                self.activation_stats[name] = {
                    "mean": out.mean().item(),
                    "std": out.std().item(),
                    "fraction_zero": (out == 0).float().mean().item(),
                    "min": out.min().item(),
                    "max": out.max().item(),
                }
        return hook

    def _make_gradient_hook(self, name):
        def hook(module, grad_input, grad_output):
            if grad_output[0] is not None:
                with torch.no_grad():
                    grad = grad_output[0].detach().float()
                    self.gradient_stats[name] = {
                        "mean": grad.mean().item(),
                        "std": grad.std().item(),
                        "abs_mean": grad.abs().mean().item(),
                        "max": grad.abs().max().item(),
                    }
        return hook

    def record_loss(self, loss_value):
        self.loss_history.append(loss_value)

    def check_loss_health(self):
        if len(self.loss_history) < 2:
            return "NOT_ENOUGH_DATA"
        recent = self.loss_history[-10:]
        if any(math.isnan(v) or math.isinf(v) for v in recent):
            return "NAN_OR_INF"
        if len(self.loss_history) >= 20:
            first_half = sum(self.loss_history[:10]) / 10
            second_half = sum(self.loss_history[-10:]) / 10
            if second_half >= first_half * 0.99:
                return "NOT_DECREASING"
        if len(recent) >= 5:
            diffs = [recent[i+1] - recent[i] for i in range(len(recent)-1)]
            if max(diffs) - min(diffs) > 2 * abs(sum(diffs) / len(diffs)):
                return "OSCILLATING"
        return "HEALTHY"

    def check_activations(self):
        issues = []
        for name, stats in self.activation_stats.items():
            if stats["fraction_zero"] > 0.5:
                issues.append(f"DEAD_NEURONS: {name} has {stats['fraction_zero']:.0%} zero activations")
            if abs(stats["mean"]) > 10:
                issues.append(f"EXPLODING_ACTIVATIONS: {name} mean={stats['mean']:.2f}")
            if stats["std"] < 1e-6:
                issues.append(f"COLLAPSED_ACTIVATIONS: {name} std={stats['std']:.2e}")
        return issues if issues else ["HEALTHY"]

    def check_gradients(self):
        issues = []
        grad_magnitudes = []
        for name, stats in self.gradient_stats.items():
            grad_magnitudes.append((name, stats["abs_mean"]))
            if stats["abs_mean"] < 1e-7:
                issues.append(f"VANISHING_GRADIENT: {name} abs_mean={stats['abs_mean']:.2e}")
            if stats["abs_mean"] > 100:
                issues.append(f"EXPLODING_GRADIENT: {name} abs_mean={stats['abs_mean']:.2e}")
        if len(grad_magnitudes) >= 2:
            first_mag = grad_magnitudes[0][1]
            last_mag = grad_magnitudes[-1][1]
            if last_mag > 0 and first_mag / last_mag > 100:
                issues.append(f"GRADIENT_RATIO: first/last = {first_mag/last_mag:.0f}x (vanishing)")
        return issues if issues else ["HEALTHY"]

    def print_report(self):
        print("\n=== NETWORK DEBUGGER REPORT ===")
        print(f"\nLoss health: {self.check_loss_health()}")
        if self.loss_history:
            print(f"  Last 5 losses: {[f'{v:.4f}' for v in self.loss_history[-5:]]}")
        print("\nActivation diagnostics:")
        for item in self.check_activations():
            print(f"  {item}")
        print("\nGradient diagnostics:")
        for item in self.check_gradients():
            print(f"  {item}")
        print("\nPer-layer activation stats:")
        for name, stats in self.activation_stats.items():
            print(f"  {name}: mean={stats['mean']:.4f} std={stats['std']:.4f} zero={stats['fraction_zero']:.1%}")
        print("\nPer-layer gradient stats:")
        for name, stats in self.gradient_stats.items():
            print(f"  {name}: abs_mean={stats['abs_mean']:.2e} max={stats['max']:.2e}")

    def remove_hooks(self):
        for hook in self.hooks:
            hook.remove()
        self.hooks.clear()
```

### 步骤 2: un seul lot de tests de préparation

```python
def overfit_one_batch(model, x_batch, y_batch, criterion, lr=0.01, steps=200):
    optimizer = torch.optim.Adam(model.parameters(), lr=lr)
    model.train()
    print("\n=== OVERFIT ONE BATCH TEST ===")
    print(f"Batch size: {x_batch.shape[0]}, Steps: {steps}")

    for step in range(steps):
        optimizer.zero_grad()
        output = model(x_batch)
        loss = criterion(output, y_batch)
        loss.backward()
        optimizer.step()

        if step % 50 == 0 or step == steps - 1:
            with torch.no_grad():
                preds = (output > 0).float() if output.shape[-1] == 1 else output.argmax(dim=1)
                targets = y_batch if y_batch.dim() == 1 else y_batch.squeeze()
                acc = (preds.squeeze() == targets).float().mean().item()
            print(f"  Step {step:3d} | Loss: {loss.item():.6f} | Accuracy: {acc:.1%}")

    final_loss = loss.item()
    if final_loss > 0.1:
        print(f"\n  FAIL: Loss did not converge ({final_loss:.4f}). Model or training loop is broken.")
        return False
    print(f"\n  PASS: Loss converged to {final_loss:.6f}")
    return True
```

### 步骤 3: taux d'apprentissage (Learning Rate Finder)

```python
def find_learning_rate(model, x_data, y_data, criterion, start_lr=1e-7, end_lr=10, steps=100):
    import copy
    original_state = copy.deepcopy(model.state_dict())
    optimizer = torch.optim.SGD(model.parameters(), lr=start_lr)
    lr_mult = (end_lr / start_lr) ** (1 / steps)

    model.train()
    results = []
    best_loss = float("inf")
    current_lr = start_lr

    print("\n=== LEARNING RATE FINDER ===")

    for step in range(steps):
        optimizer.zero_grad()
        output = model(x_data)
        loss = criterion(output, y_data)

        if math.isnan(loss.item()) or loss.item() > best_loss * 10:
            break

        best_loss = min(best_loss, loss.item())
        results.append((current_lr, loss.item()))

        loss.backward()
        optimizer.step()

        current_lr *= lr_mult
        for param_group in optimizer.param_groups:
            param_group["lr"] = current_lr

    model.load_state_dict(original_state)

    if len(results) < 10:
        print("  Could not complete LR sweep -- loss diverged too quickly")
        return results

    min_loss_idx = min(range(len(results)), key=lambda i: results[i][1])
    suggested_lr = results[max(0, min_loss_idx - 10)][0]

    print(f"  Swept {len(results)} steps from {start_lr:.0e} to {results[-1][0]:.0e}")
    print(f"  Minimum loss {results[min_loss_idx][1]:.4f} at lr={results[min_loss_idx][0]:.2e}")
    print(f"  Suggested learning rate: {suggested_lr:.2e}")

    return results
```

### 步骤 4: échelle de contrôle

```python
def _flat_to_multi_index(flat_idx, shape):
    multi_idx = []
    remaining = flat_idx
    for dim in reversed(shape):
        multi_idx.insert(0, remaining % dim)
        remaining //= dim
    return tuple(multi_idx)


def gradient_check(model, x, y, criterion, eps=1e-4):
    model.train()
    x_double = x.double()
    y_double = y.double()
    model_double = model.double()

    print("\n=== GRADIENT CHECK ===")
    overall_max_diff = 0
    checked = 0

    for name, param in model_double.named_parameters():
        if not param.requires_grad:
            continue

        layer_max_diff = 0

        model_double.zero_grad()
        output = model_double(x_double)
        loss = criterion(output, y_double)
        loss.backward()
        analytical_grad = param.grad.clone()

        num_checks = min(5, param.numel())
        for i in range(num_checks):
            idx = _flat_to_multi_index(i, param.shape)
            original = param.data[idx].item()

            param.data[idx] = original + eps
            with torch.no_grad():
                loss_plus = criterion(model_double(x_double), y_double).item()

            param.data[idx] = original - eps
            with torch.no_grad():
                loss_minus = criterion(model_double(x_double), y_double).item()

            param.data[idx] = original

            numerical = (loss_plus - loss_minus) / (2 * eps)
            analytical = analytical_grad[idx].item()

            denom = max(abs(numerical), abs(analytical), 1e-8)
            rel_diff = abs(numerical - analytical) / denom

            layer_max_diff = max(layer_max_diff, rel_diff)
            checked += 1

        overall_max_diff = max(overall_max_diff, layer_max_diff)
        status = "OK" if layer_max_diff < 1e-5 else "MISMATCH"
        print(f"  {name}: max_rel_diff={layer_max_diff:.2e} [{status}]")

    model.float()

    print(f"\n  Checked {checked} parameters")
    if overall_max_diff < 1e-5:
        print("  PASS: Gradients match (rel_diff < 1e-5)")
    elif overall_max_diff < 1e-3:
        print("  WARN: Small differences (1e-5 < rel_diff < 1e-3)")
    else:
        print("  FAIL: Gradient mismatch detected (rel_diff > 1e-3)")
    return overall_max_diff
```

### 步骤 5: intentionnellement détruire le réseau

Le matériel sera désormais utilisé pour des réseaux délibérément dévastateurs, diagnostiqués individuellement.

```python
def demo_broken_networks():
    torch.manual_seed(42)
    x = torch.randn(64, 10)
    y = (x[:, 0] > 0).long()

    print("\n" + "=" * 60)
    print("BUG 1: Learning rate too high (lr=10)")
    print("=" * 60)
    model1 = nn.Sequential(nn.Linear(10, 32), nn.ReLU(), nn.Linear(32, 2))
    debugger1 = NetworkDebugger(model1)
    optimizer1 = torch.optim.SGD(model1.parameters(), lr=10.0)
    criterion = nn.CrossEntropyLoss()
    for step in range(20):
        optimizer1.zero_grad()
        out = model1(x)
        loss = criterion(out, y)
        debugger1.record_loss(loss.item())
        loss.backward()
        optimizer1.step()
    debugger1.print_report()
    debugger1.remove_hooks()

    print("\n" + "=" * 60)
    print("BUG 2: Dead ReLUs from bad initialization")
    print("=" * 60)
    model2 = nn.Sequential(nn.Linear(10, 32), nn.ReLU(), nn.Linear(32, 32), nn.ReLU(), nn.Linear(32, 2))
    with torch.no_grad():
        for m in model2.modules():
            if isinstance(m, nn.Linear):
                m.weight.fill_(-1.0)
                m.bias.fill_(-5.0)
    debugger2 = NetworkDebugger(model2)
    optimizer2 = torch.optim.Adam(model2.parameters(), lr=1e-3)
    for step in range(50):
        optimizer2.zero_grad()
        out = model2(x)
        loss = criterion(out, y)
        debugger2.record_loss(loss.item())
        loss.backward()
        optimizer2.step()
    debugger2.print_report()
    debugger2.remove_hooks()

    print("\n" + "=" * 60)
    print("BUG 3: Missing zero_grad (gradients accumulate)")
    print("=" * 60)
    model3 = nn.Sequential(nn.Linear(10, 32), nn.ReLU(), nn.Linear(32, 2))
    debugger3 = NetworkDebugger(model3)
    optimizer3 = torch.optim.SGD(model3.parameters(), lr=0.01)
    for step in range(50):
        out = model3(x)
        loss = criterion(out, y)
        debugger3.record_loss(loss.item())
        loss.backward()
        optimizer3.step()
    debugger3.print_report()
    debugger3.remove_hooks()

    print("\n" + "=" * 60)
    print("HEALTHY NETWORK: Correct setup for comparison")
    print("=" * 60)
    model_good = nn.Sequential(nn.Linear(10, 32), nn.ReLU(), nn.Linear(32, 2))
    debugger_good = NetworkDebugger(model_good)
    optimizer_good = torch.optim.Adam(model_good.parameters(), lr=1e-3)
    for step in range(50):
        optimizer_good.zero_grad()
        out = model_good(x)
        loss = criterion(out, y)
        debugger_good.record_loss(loss.item())
        loss.backward()
        optimizer_good.step()
    debugger_good.print_report()
    debugger_good.remove_hooks()

    print("\n" + "=" * 60)
    print("OVERFIT-ONE-BATCH TEST (healthy model)")
    print("=" * 60)
    model_test = nn.Sequential(nn.Linear(10, 32), nn.ReLU(), nn.Linear(32, 2))
    overfit_one_batch(model_test, x[:8], y[:8], criterion)

    print("\n" + "=" * 60)
    print("LEARNING RATE FINDER")
    print("=" * 60)
    model_lr = nn.Sequential(nn.Linear(10, 32), nn.ReLU(), nn.Linear(32, 2))
    find_learning_rate(model_lr, x, y, criterion)

    print("\n" + "=" * 60)
    print("GRADIENT CHECK")
    print("=" * 60)
    model_grad = nn.Sequential(nn.Linear(10, 8), nn.ReLU(), nn.Linear(8, 2))
    gradient_check(model_grad, x[:4], y[:4], criterion)
```

## 实际使用(Use It)

### PyTorch 内置工具(PyTorch outils intégrés)

```python
import torch
import torch.nn as nn

model = nn.Sequential(
    nn.Linear(768, 256),
    nn.ReLU(),
    nn.Linear(256, 10),
)

with torch.autograd.detect_anomaly():
    output = model(input_tensor)
    loss = criterion(output, target)
    loss.backward()

for name, param in model.named_parameters():
    if param.grad is not None:
        print(f"{name}: grad_mean={param.grad.abs().mean():.2e}")
```

### 集成 Poids & Biases(Pesoirs & Biases Intégration)

```python
import wandb

wandb.init(project="debug-training")

for epoch in range(100):
    loss = train_one_epoch()
    wandb.log({
        "loss": loss,
        "lr": optimizer.param_groups[0]["lr"],
        "grad_norm": torch.nn.utils.clip_grad_norm_(model.parameters(), float("inf")),
    })

    for name, param in model.named_parameters():
        if param.grad is not None:
            wandb.log({f"grad/{name}": wandb.Histogram(param.grad.cpu().numpy())})
```

### TensorBoard 工具(TensorBoard)

```python
from torch.utils.tensorboard import SummaryWriter

writer = SummaryWriter("runs/debug_experiment")

for epoch in range(100):
    loss = train_one_epoch()
    writer.add_scalar("Loss/train", loss, epoch)

    for name, param in model.named_parameters():
        writer.add_histogram(f"weights/{name}", param, epoch)
        if param.grad is not None:
            writer.add_histogram(f"gradients/{name}", param.grad, epoch)
```

### 完整训练前的调试清单(La liste de débogage (avant la formation complète))

1. 运行单批次过拟合测试―― si vous échouez, arrêtez immédiatement――
2. 打印模型摘要, confirmer le nombre de paramètres raisonnable
3. Utilisation de données à l'exécution une fois avant et après diffusion, contrôle de la sortie et de la sortie de la forme.
4. 5 séances d'entraînement, confirme la perte de la course.
5. Vérifiez la statistique active, assurez-vous qu'il n'y a pas de décès, ni d'explosion active.
6. Check le flux de la température, assurez-vous qu'aucune température ne disparaît ou explose.
7. 验证数据流水线, imprimer 5 个随机样本及其标签──

## 交付成果(Envoyez-le)

Le programme de formation
- `outputs/prompt-nn-debugger.md`: pour le diagnostic de la déficience
- `outputs/skill-debug-checklist.md`: Pour la préparation des épreuves

调试方面的关键部署模式:
- Dans le cadre de la formation de production
- Chaque étape N 步向 W&B ou TensorBoard 记录激活与梯度统计
-  pour les NaN 损失、死亡神经元  80% de valeur pour zéro) ou gradient explosion réaliser l'auto-alarme
- Chaque modification de l'architecture ou du flux de données, toutes les séries de tests sont effectuées en un seul coup.

## 练习(Les exercices)

1. **添加梯度爆炸检测器（Exploding Gradient Detector）。**修改 `NetworkDebugger`Il est également possible de tester si la valeur de la gradience dépasse la valeur de la gradience, et de recommander automatiquement la valeur de la gradience de la coupe.

2. **构建死亡神经元复活器（Dead Neuron Resurrector）。**编写函数,识别死亡的 ReLU 神经元(始终输出 0),并使用Kaiming初始化重新初始化其输入权重――展示这种方法能够恢复一个超过70% 神经元已经死亡的网络――

3. **实现带绘图功能的学习率查找器（Learning Rate Finder）。**扩展 `find_learning_rate`, sauvegarder les résultats pour CSV, réécrire des scripts indépendants pour lire CSV, et utiliser un livre de matplot pour montrer la courbe de relation entre le taux d'apprentissage et le taux de perte.

4. **创建数据流水线验证器（Data Pipeline Validator）。** rédaction de la fonction, le test de formation et le test de collection entre le test de distribution de l'échantillon 标签分布不均衡 比例 dépasse 10:1) 输入归化情况 平均值接近 0,标准差接近 1), ainsi que la valeur NaN/Inf 值在数据中.

5. **调试一次真实故障（Debug a Real Failure）。**Utilisez le petit cadre de la 10e classe, introduisez une petite erreur (par exemple, la position du poids dans la réaction de propagation), puis par le biais de la vérification de la échelle, déterminez précisément quelle échelle des paramètres est incorrecte.

## 关键术语(Conditions clés)

| 术语（Term） | 常见说法（What People Say） | 实际含义（What It Actually Means） |
|------|----------------|----------------------|
| 静默错误（Silent Bug） | “能运行，但结果差” | 不产生报错却降低模型质量的错误，是机器学习中最主要的故障形式 |
| ReLU 死亡（Dead ReLU） | “神经元死了” | ReLU 神经元的输入始终为负，因此永久输出 0 并接收零梯度 |
| 梯度消失（Vanishing Gradients） | “前面的层停止学习” | 梯度在逐层传播时指数级缩小，使前面层的权重实际上被冻结 |
| 梯度爆炸（Exploding Gradients） | “损失变成 NaN 了” | 梯度在逐层传播时指数级增大，导致权重更新幅度过大而溢出 |
| 梯度检查（Gradient Checking） | “验证反向传播是否正确” | 将反向传播得到的解析梯度与有限差分得到的数值梯度比较 |
| 单批次过拟合（Overfit-One-Batch） | “最重要的调试测试” | 在单个小批次上训练，验证模型确实能够学习；如果不能，就存在根本性问题 |
| 学习率查找器（LR Finder） | “扫描找到合适的学习率” | 在一个轮次内指数级提高学习率，并选择损失发散前的学习率 |
| 数据泄漏（Data Leakage） | “测试数据泄漏进训练了” | 测试集的信息污染了训练过程，导致准确率被人为抬高 |
| 激活统计（Activation Statistics） | “监测各层健康状况” | 跟踪每层输出的均值、标准差和零值比例，以检测死亡、饱和或爆炸的神经元 |
| 梯度裁剪（Gradient Clipping） | “限制梯度幅值” | 当梯度范数超过阈值时将梯度缩小，防止梯度爆炸导致的更新 |

## 延伸阅读(Profondir la lecture)

- Smith, training neural network's cycle learning rate("Taux d'apprentissage cycliques pour la formation des réseaux neuronaux",2017): proposé le taux d'apprentissage à échelle de test(taux d'apprentissage à échelle de recherche)
- Northcutt et autres, 测试集中普遍存在的标签错误动摇了机器学习基准("Erres de marque généralisées dans les ensembles de tests déstabilisent les points de référence de l'apprentissage automatique",2021): preuve ImageNet、CIFAR-10 和其他主要基准中有36% des étiquettes sont erronées
- Zhang 等, comprendre la profondeur de l'apprentissage doit repenser la globalité("Comprendre l'apprentissage profond nécessite une rééducation générale",2017):说明神经网络能够记忆随机标签, c'est aussi la raison de la seule série de tests de complément
- PyTorch  À propos de `torch.autograd.detect_anomaly`et `torch.autograd.set_detect_anomaly`Les données de l'enquête ont été analysées dans le cadre de la recherche.
