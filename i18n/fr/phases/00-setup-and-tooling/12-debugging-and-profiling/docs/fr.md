# 调试与性能分析(Débogage et profilage)

> Les pires défauts d'IA ne conduisent pas à l'effondrement.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 1 课（开发环境（Dev Environment）），基本熟悉 PyTorch
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- Dans l'entraînement, les conditions d'utilisation`breakpoint()`et `debug_print`检查张量(Tensor) 的形状、数据类型(dtype)及非数值(Pas un nombre,NaN)
- Utilisation `cProfile`- Je suis là.`line_profiler`et `tracemalloc`分析训练循环, chercher des bouteilles (Goule à bottes)
- 检测常见 AI 缺陷: forme non correspondante、NaN 损失、 data leakage(Data Leakage) et la quantité de vol sur l'équipement situé dans l'erreur
-  configure TensorBoard, voir la perte de courbe, le poids droit à droite, le diagramme de poids et la distribution de la gradience

## 问题(Le problème)

Le mode de défaillance du code AI est différent du code ordinaire. Le processus de démantèlement de l'application Web fournit un nombre important de traces.`.detach()`, ou les étiquettes ont été évacuées dans les caractéristiques.

Tu as besoin de modifier les outils, dans ces silences échecs, tu as perdu du temps et de l'énergie avant de les trouver.

## 概念(Le concept)

L'IA est divisée en trois niveaux:

```mermaid
graph TD
    L3["3. 训练动态（Training Dynamics）<br/>损失曲线、梯度范数、激活值"] --> L2
    L2["2. 张量运算（Tensor Operations）<br/>形状、数据类型、设备、NaN/Inf 值"] --> L1
    L1["1. 标准 Python<br/>断点、日志、性能分析、内存"]
```

La plupart des gens sautent directement au troisième niveau, en regardant la table Tensor. Mais 80% de l'IA est défectueuse au premier niveau.

```figure
s0-flame-hot
```

## 动手实现(Cachez-le)

### 第 1 部分:打印调试,确实有效(Partie 1: Débogage d'impression (Oui, cela fonctionne))

打印调试(Print Debugging) est souvent négligé, mais pas nécessairement. Pour le code de volume, une imprimante spécifique est plus efficace que l'exécution d'un seul pas de l'équipement de traitement, car vous devez voir simultanément la forme, le type de données et la gamme numérique.

```python
def debug_print(name, tensor):
    print(f"{name}: shape={tensor.shape}, dtype={tensor.dtype}, "
          f"device={tensor.device}, "
          f"min={tensor.min().item():.4f}, max={tensor.max().item():.4f}, "
          f"mean={tensor.mean().item():.4f}, "
          f"has_nan={tensor.isnan().any().item()}")
```

Dans chaque opération douteuse, il faut le modifier, trouver des défauts et le déplacer.

### 第 2 部分:Python 调试器(Partie 2: Débugger de Python (pdb et point de rupture))

La valeur de l'appareil interne dans le travail de l'IA a été sous-estimée.`breakpoint()`, échangeable à la recherche de la quantité de

```python
def training_step(model, batch, criterion, optimizer):
    inputs, labels = batch
    outputs = model(inputs)
    loss = criterion(outputs, labels)

    if loss.item() > 100 or torch.isnan(loss):
        breakpoint()

    loss.backward()
    optimizer.step()
```

进入调试器后, les commandes suivantes sont très utiles:

- - Je veux le faire .`p outputs.shape`检查形状
- - Je veux le faire .`p loss.item()`查看 la perte de valeur
- - Je veux le faire .`p torch.isnan(outputs).sum()`统计 NaN 数量
- - Je veux le faire .`p model.fc1.weight.grad`检查梯度(Gradient)
- - Je veux le faire .`c`Continuez à utiliser`q` Retrait

C'est la condition de débogage: il est important de suspendre la mise en œuvre de 10 000 étapes de formation en cas de doute.

### 第 3 部分:Python 日志(Partie 3: Logging Python)

调试不再只是快速检查时,用日志(Logging) remplacé par imprimer语句。

```python
import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[
        logging.FileHandler("training.log"),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

logger.info("Starting training: lr=%.4f, batch_size=%d", lr, batch_size)
logger.warning("Loss spike detected: %.4f at step %d", loss.item(), step)
logger.error("NaN loss at step %d, stopping", step)
```

Lorsque vous échouez à 3 heures du matin, vous avez besoin de votre journal, et non de votre terminal de sortie.

### 第 4 部分:测量代码片段耗时(Partie 4: Sections de code de délais)

Le temps passe où, c'est la première étape de l'optimisation.

```python
import time

class Timer:
    def __init__(self, name=""):
        self.name = name

    def __enter__(self):
        self.start = time.perf_counter()
        return self

    def __exit__(self, *args):
        elapsed = time.perf_counter() - self.start
        print(f"[{self.name}] {elapsed:.4f}s")

with Timer("data loading"):
    batch = next(dataloader_iter)

with Timer("forward pass"):
    outputs = model(batch)

with Timer("backward pass"):
    loss.backward()
```

常见发现: le chargement de données occupe 60% du temps de formation. La solution est configurée dans DataLoader.`num_workers > 0`Au lieu de changer de GPU plus rapide.

### 第 5 部分:cProfil et ligne_profiler(Partie 5: cProfil et ligne_profiler)

Le compteur manuel n'est pas suffisant:

```bash
python -m cProfile -s cumtime train.py
```

Il montre toutes les fonctions de la fonctionnalité en fonction du temps qu'il faut utiliser.

```bash
pip install line_profiler
```

```python
@profile
def train_step(model, data, target):
    output = model(data)
    loss = F.cross_entropy(output, target)
    loss.backward()
    return loss

# Run with: kernprof -l -v train.py
```

### 第 6 部分:内存分析(Partie 6: Profilisation de la mémoire)

#### Utilisez tracemalloc  analyse CPU 内存(CPU mémoire avec tracemalloc)

```python
import tracemalloc

tracemalloc.start()

# your code here
model = build_model()
data = load_dataset()

snapshot = tracemalloc.take_snapshot()
top_stats = snapshot.statistics("lineno")
for stat in top_stats[:10]:
    print(stat)
```

#### Uzal mémoire_profiler  analyse CPU 内存(mémoire CPU avec mémoire_profiler)

```bash
pip install memory_profiler
```

```python
from memory_profiler import profile

@profile
def load_data():
    raw = read_csv("data.csv")       # watch memory jump here
    processed = preprocess(raw)       # and here
    return processed
```

运行  référencement`python -m memory_profiler your_script.py`, regardez la quantité de stockage par jour.

#### Utilisez PyTorch  analyse de GPU 显存(GPU mémoire avec PyTorch)

```python
import torch

if torch.cuda.is_available():
    print(torch.cuda.memory_summary())

    print(f"Allocated: {torch.cuda.memory_allocated() / 1e9:.2f} GB")
    print(f"Cached: {torch.cuda.memory_reserved() / 1e9:.2f} GB")
```

Je suis en train de me faire une idée.

1. 减小批量大小(Batch Size),始终先尝试这个步骤
2. - Je veux le faire .`torch.cuda.empty_cache()`释放缓存显存 释放缓存
3. Pour les résultats intermédiaires de grande taille, utilisez d'abord`del tensor`, à nouveau .`torch.cuda.empty_cache()`
4. Utilisation de l'écriture`torch.cuda.amp`), la consommation de l'inventaire sera réduite de moitié
5. Pour les modèles très profonds, utilisez le gradient Checkpointing

### 第 7 部分:常见AI 缺陷及检测方法(Partie 7: Bugs communs de l'IA et comment les attraper)

#### 形状不匹配 (non correspondant à la forme)

C' est le défaut le plus courant:`[batch, channels, height, width]`La forme de la taille est`[batch, features]`Il y a une autre.

```python
def check_shapes(model, sample_input):
    print(f"Input: {sample_input.shape}")
    hooks = []

    def make_hook(name):
        def hook(module, inp, out):
            in_shape = inp[0].shape if isinstance(inp, tuple) else inp.shape
            out_shape = out.shape if hasattr(out, "shape") else type(out)
            print(f"  {name}: {in_shape} -> {out_shape}")
        return hook

    for name, module in model.named_modules():
        hooks.append(module.register_forward_hook(make_hook(name)))

    with torch.no_grad():
        model(sample_input)

    for h in hooks:
        h.remove()
```

Avec un seul échantillon de lots de fonctionnement une fois, on peut répertorier chaque changement de forme dans le modèle.

#### La détérioration de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur de la valeur est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est est.

La perte de valeur est une cause commune:

- Taux d'apprentissage (THE RATE)
- Définition de la fonction de perte
- Pour le n° ou le n°
- Réseau neural récurrent (RNN)

```python
def detect_nan(model, loss, step):
    if torch.isnan(loss):
        print(f"NaN loss at step {step}")
        for name, param in model.named_parameters():
            if param.grad is not None:
                if torch.isnan(param.grad).any():
                    print(f"  NaN gradient in {name}")
                if torch.isinf(param.grad).any():
                    print(f"  Inf gradient in {name}")
        return True
    return False
```

#### Date de fuite de données

Le modèle atteint 99% de précision sur le test, ça semble pas mal, mais c'est une faille.

```python
def check_data_leakage(train_set, test_set, id_column="id"):
    train_ids = set(train_set[id_column].tolist())
    test_ids = set(test_set[id_column].tolist())
    overlap = train_ids & test_ids
    if overlap:
        print(f"DATA LEAKAGE: {len(overlap)} samples in both train and test")
        return True
    return False
```

Il faut aussi vérifier la fuite de temps: avec le futur données prévélation passé.

#### 设备错误(Mieux mauvais appareil)

位于 différents appareils (CPU et GPU) la quantité de charge entraîne des erreurs de fonctionnement. Mais parfois une certaine quantité de charge reste sur le CPU, le reste est sur le GPU, l'entraînement ne fait que ralentir, ne fait pas d'erreur.

```python
def check_devices(model, *tensors):
    model_device = next(model.parameters()).device
    print(f"Model device: {model_device}")
    for i, t in enumerate(tensors):
        if t.device != model_device:
            print(f"  WARNING: tensor {i} on {t.device}, model on {model_device}")
```

### 第 8 部分: TensorBoard 基础(Partie 8: Fondements de la carte de tension)

TenseurBoard  démontrer la situation interne de l'entraînement en fonction du temps.

```bash
pip install tensorboard
```

```python
from torch.utils.tensorboard import SummaryWriter

writer = SummaryWriter("runs/experiment_1")

for step in range(num_steps):
    loss = train_step(model, batch)

    writer.add_scalar("loss/train", loss.item(), step)
    writer.add_scalar("lr", optimizer.param_groups[0]["lr"], step)

    if step % 100 == 0:
        for name, param in model.named_parameters():
            writer.add_histogram(f"weights/{name}", param, step)
            if param.grad is not None:
                writer.add_histogram(f"grads/{name}", param.grad, step)

writer.close()
```

启动:

```bash
tensorboard --logdir=runs
```

需要关注的现象:

- **损失不下降**Le taux d'apprentissage est trop faible, ou la structure du modèle est problématique
- **损失剧烈振荡**: taux d'apprentissage trop élevé
- **损失变为 NaN**: numéro valeur instable (numérique instabilité), voir ci-dessus
- **训练损失下降、验证损失上升**:过拟合(sur-réparation)
- **权重直方图收缩到零附近**:梯度消失 (C'est une étoile qui disparaît)
- **梯度直方图数值暴涨**: besoin de taille de coupe

### 第 9 部分:VS Code 调试器(Partie 9: Débugger de code VS)

Pour effectuer des échanges, utilisez`launch.json`配置 VS Code:

```json
{
    "version": "0.2.0",
    "configurations": [
        {
            "name": "Debug Training",
            "type": "debugpy",
            "request": "launch",
            "program": "${file}",
            "console": "integratedTerminal",
            "justMyCode": false
        }
    ]
}
```

C'est le cas de la console de débogage.

Ceci est adapté à un seul processus de contrôle des données pré-traitement du flux de production de données (PIP), voir chaque changement par étape.

## 实际应用(Utilisez-le)

Les processus suivants permettent de détecter la plupart des défauts de l'IA:

1. **训练前**: avec des échantillons de marchandises `check_shapes`, confirmer que les importations et les exportations sont conformes à l'expectation.
2. **前 10 步**: pour les pertes, les exportations et les utilisations à la hausse`debug_print`, confirme qu'il n'y a pas de NaN, et la valeur numérique est raisonnable.
3. **训练期间**Le taux d'apprentissage et de formation sont les mêmes que les taux de formation.
4. **出现故障时**: dans une position défaillante`breakpoint()`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,
5. **性能方面**:分别测量数据加载、前向传播(Forward Pass) et反向传播(Backward Pass) du temps de chargement.

## 交付成果(Envoyez-le)

运行调试工具包脚本:

```bash
python phases/00-setup-and-tooling/12-debugging-and-profiling/code/debug_tools.py
```

`outputs/prompt-debug-ai-code.md`提供帮助诊断 AI 特有缺陷的提示词(Prompt)。

## 练习(Les exercices)

1. 运行  référencement`debug_tools.py`, par étape, lire le rapport, modifier le modèle d'exemple pour l'introduire dans la NAN, voir comment le testeur le détecte.
2. - Je veux le faire .`cProfile` Analyse du cycle de formation, trouver la fonction la plus lente
3. - Je veux le faire .`tracemalloc`找出数据加载流水线中分布内存最多的代码行──
4. Pour une simple formation, configurez TensorBoard, pour déterminer si le modèle est adapté.
5. Dans le cycle d'entraînement`breakpoint()`, pratique du régulateur de pointeur de contrôle de la forme de la quantité, de l'appareil et de la valeur de la échelle.

### 提示(Des conseils)

**练习 1。**运行  référencement`python3 phases/00-setup-and-tooling/12-debugging-and-profiling/code/debug_tools.py`Il a été modifié par le logiciel de la fonction de détail.`demo_nan_detection`Le modèle central permet à sa sortie d'émerger à zéro et à la réinitialisation;`detect_nan`Il faut imprimer une mise en garde avec un numéro de numéro de pas.

**练习 2。**Utilisation `python -m cProfile -s cumtime your_script.py`运行循环, ou util `cProfile.Profile()`Je l'ai emballé.`cumtime`Les premières lignes de la ligne; parmi lesquelles vous avez votre propre code et qui consomme le plus de temps, c'est la plus lente.

**练习 3。** voir `demo_memory_tracking`, dans les données chargées`tracemalloc.start()`, en charge après la fin de la réception`tracemalloc.take_snapshot()`◊ imprimer `snapshot.statistics("lineno")[:5]`; la première ligne affiche la plus grande partie des fichiers et des numéros de distribution en interne.

**练习 4。**Dans chaque époque utilisée`SummaryWriter` Record Training Loss et vérification Loss, puis fonctionne `tensorboard --logdir=runs`Si les pertes de formation continuent de diminuer et les pertes de vérification augmentent, il apparaît que le modèle est trop adapté.

**练习 5。**Dans le cycle intérieur`loss.backward()`后插入 `breakpoint()`Il n'y a pas de problème.`(Pdb)`提示符下打印 `x.shape`- Je suis là.`x.device`et `next(model.parameters()).grad`, puis à l' entrée .`c`Continuez à l'exécuter jusqu'à l'étape suivante.
