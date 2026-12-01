# 调试与性能分析(Debugging e Profiling)

> A pior AI não vai causar uma queda. Eles não fazem nada com dados de lixo, mas relatam uma bela curva de perda.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 1 课（开发环境（Dev Environment）），基本熟悉 PyTorch
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- Em treino, condições de uso`breakpoint()`和 `debug_print`检查张量(Tensor) 的形状、数据类型(dtype)及非数值(Não é um Número,NaN)
- Utilização `cProfile`- Não.`line_profiler`和 `tracemalloc`分析训练循环,寻找瓶(Golho de botelada)
- 检测常见 AI 缺陷: forma não correspondente、NaN 损失、数据泄漏(Data Leakage)
- Configuração TensorBoard,可视化损失曲线、权重直方图(Peso Histograma)

## 问题(O problema)

O método de falha do código de IA é diferente do código comum. O tempo de queda da aplicação da Web fornece um monte de seguimento. O ciclo de treinamento de configuração de erros pode funcionar 8 horas, consumir US $ 200 de tempo de GPU, o modelo final produzido apenas prevê o valor médio de cada entrada. O código nunca foi informado de erros.`.detach()`, ou a etiqueta que se esvaziou entre os caracteres.

Você precisa de um instrumento de teste, perdendo tempo e capacidade para descobrir.

## 概念(O conceito)

A IA está dividida em três níveis:

```mermaid
graph TD
    L3["3. 训练动态（Training Dynamics）<br/>损失曲线、梯度范数、激活值"] --> L2
    L2["2. 张量运算（Tensor Operations）<br/>形状、数据类型、设备、NaN/Inf 值"] --> L1
    L1["1. 标准 Python<br/>断点、日志、性能分析、内存"]
```

A maioria das pessoas salta diretamente para a 3a camada, usando o TensorBoard, mas 80% da IA está em 1a ou 2a camada.

```figure
s0-flame-hot
```

## 动手实现(Construir)

### 第 1 部分:打印调试,确实有效(Parte 1: Descarga de impressão (Sim, funciona))

打印调试(Print Debugging) é frequentemente desprezado, mas não deve ser.

```python
def debug_print(name, tensor):
    print(f"{name}: shape={tensor.shape}, dtype={tensor.dtype}, "
          f"device={tensor.device}, "
          f"min={tensor.min().item():.4f}, max={tensor.max().item():.4f}, "
          f"mean={tensor.mean().item():.4f}, "
          f"has_nan={tensor.isnan().any().item()}")
```

Em cada operação suspeita, depois de o usar, encontrar falhas, depois de o mover,

### 第 2 部分:Python 调试器(Parte 2: Python Debugger (pdb e breakpoint))

O valor do dispositivo interno no trabalho da IA foi subestimado.`breakpoint()`,即可交互式检查张量──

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

进入调试器后, os seguintes comandos são muito úteis:

- - Não .`p outputs.shape`检查形状
- - Não .`p loss.item()`查看 perda de valor
- - Não .`p torch.isnan(outputs).sum()`统计 NaN 数量
- - Não .`p model.fc1.weight.grad`检查梯度(Gradiente)
- - Não .`c`Continuem, usem.`q` Retiro

É o que significa que o sistema de depuração condicional é muito importante para o treino de 10 mil passos.

### 第 3 部分:Python 日志(Parte 3: Python Logging)

调试不再只是快速检查时,用日志(Logging)替代打印语句。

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

Quando você não consegue fazer o treino às 3h da manhã, você precisa de um arquivo do dia, não de um extremo do ecrã que já saiu.

### 第 4 部分:测量代码片段耗时(Parte 4: Seções de código de cronometragem)

Saber o tempo passar por lá é o primeiro passo para melhorar.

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

常见发现: Dataloads ocupam 60% do tempo de treinamento.`num_workers > 0`Em vez de mudar a GPU mais rápida.

### 第 5 部分:cProfile 与 line_profiiler(Parte 5: cProfile and line_profiiler)

O dispositivo de cálculo não é suficiente:

```bash
python -m cProfile -s cumtime train.py
```

Ele mostra todos os recursos de uso em tempo acumulado.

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

### 第 6 部分:内存分析(Parte 6: Profilagem de memória)

#### Utilize tracemalloc  análise CPU 内存(CPU Memória com tracemalloc)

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

#### Utilize memory_profile  análise CPU 内存(CPU Memória com memória_profile)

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

运行 `python -m memory_profiler your_script.py`, veja a quantidade de memória por dia.

#### Use PyTorch  análise GPU 显存(GPU Memória com PyTorch)

```python
import torch

if torch.cuda.is_available():
    print(torch.cuda.memory_summary())

    print(f"Allocated: {torch.cuda.memory_allocated() / 1e9:.2f} GB")
    print(f"Cached: {torch.cuda.memory_reserved() / 1e9:.2f} GB")
```

遇到内存不足 (Falta de Memória, OOM) 时:

1. 减小批量大小(Batch Size),始终先尝试这个步骤
2. - Não .`torch.cuda.empty_cache()`释放缓存显存
3. Para resultados de grande escala, primeiro usem`del tensor`, reutilizar`torch.cuda.empty_cache()`
4. Use混合精度 (precision mistura)`torch.cuda.amp`), vai diminuir a metade da
5. Para modelos muito profundos, utilizar gradiente de verificação

### 第 7 部分:常见 AI 缺陷及检测方法(Parte 7: Bugs comuns da IA e como pegá-los)

#### 形状不匹配 (forma não se encaixa)

É a falha mais comum:`[batch, channels, height, width]`A forma é a seguinte:`[batch, features]`- Não.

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

Usando um lote de amostra executado uma vez, é possível listar cada forma do modelo em mudança.

#### NaN 损失(NaN Loss)

NaN 损失说明某处数值计算失控──常见原因:

- Taxa de aprendizagem (Rate of Learning) 过高
- Definição de perda de função
- Para 0 ou para negativo
- 循环神经网络(Recurrent Neural Network,RNN) 中发生梯度爆炸(Exploding Gradient)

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

#### Data Leakage (Licagem de dados)

O modelo alcança 99% de precisão no teste, parece errado, mas é uma falha.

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

Também preciso verificar tempo vazamento ((Temporal Leakage): Us futur data pré测过去──划分前先按时间排序──

#### 设备错误(Dispositivo errado)

位于 diferentes dispositivos(CPU e GPU) a quantidade de carga pode levar a erros de execução. Mas às vezes, uma quantidade de carga permanece na CPU, o resto está na GPU, o treinamento apenas está lento, não é um erro.

```python
def check_devices(model, *tensors):
    model_device = next(model.parameters()).device
    print(f"Model device: {model_device}")
    for i, t in enumerate(tensors):
        if t.device != model_device:
            print(f"  WARNING: tensor {i} on {t.device}, model on {model_device}")
```

### 第 8 部分:TensorBoard 基础(Parte 8: Fundamentos do TensorBoard)

TensorBoard  exibição de mudanças no tempo das condições internas do treino.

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

 iniciação:

```bash
tensorboard --logdir=runs
```

需要关注的现象:

- **损失不下降**: taxa de aprendizagem muito baixa, ou problemas com a estrutura do modelo
- **损失剧烈振荡**: taxa de aprendizagem muito alta
- **损失变为 NaN**:数值不稳定(Numerical Instability),参见上方 NaN 小节
- **训练损失下降、验证损失上升**- Não, não.
- **权重直方图收缩到零附近**- Desaparecer.
- **梯度直方图数值暴涨**: precisa de cortes de graduação

### 第 9 部分:VS Code 调试器(Parte 9: Debugger de código VS)

Para fazer um diálogo, usem`launch.json`配置 VS Código:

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

Click Code Left Side边 Setup断点(Breakpoint)。 Use变量(Variables)面板检查张量属性──调试控制台(Debug Console) permite que você execute qualquer Python expressação──

Esta adaptação para um único passo de verificação de dados pré-processamento de fluxos de água, passo a passo de verificação de cada mudança.

## 实际应用(Use It)

Os seguintes processos de teste podem ser encontrados na maioria das falhas da IA:

1. **训练前**: UsemplyBot `check_shapes`, confirma que a importância e a exportação correspondem ao previsto.
2. **前 10 步**• Perda, saída e utilização de`debug_print`, confirmam que não existe NaN, e que o valor numérico é razoável.
3. **训练期间**O que é um exemplo de um sistema de aprendizagem de um sistema de aprendizagem de um sistema de aprendizagem de um sistema de aprendizagem de um sistema de aprendizagem de um sistema de aprendizagem de um sistema de aprendizagem de um sistema de aprendizagem de um sistema de aprendizagem de um sistema de aprendizagem de um sistema de aprendizagem de um sistema de aprendizagem de um sistema de aprendizagem de um sistema de aprendizagem de um sistema de aprendizagem de um sistema de aprendizagem de um sistema de aprendizagem de aprendizagem de um sistema de aprendizagem de aprendizagem de um sistema de aprendizagem de aprendizagem de um sistema de aprendizagem de aprendizagem de um sistema de aprendizagem de aprendizagem de um sistema de aprendizagem de aprendizagem de um sistema de aprendizagem de aprendizagem de aprendizagem de um sistema de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendiz de aprendizagem de aprendiz de aprendizagem de aprendiz de aprendizagem de aprendiz de aprendizagem de aprendiz de aprendiz de aprendiz de aprendiz de aprendiz de aprendiz de aprendiz de aprendiz de aprendiz de aprendi
4. **出现故障时**:                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `breakpoint()`,交互式检查张量──
5. **性能方面**O tempo de utilização da armazenagem de dados (OOM) é de aproximadamente 0,00 m de altura.

## 交付成果(Enviá-lo)

运行调试工具包脚本:

```bash
python phases/00-setup-and-tooling/12-debugging-and-profiling/code/debug_tools.py
```

`outputs/prompt-debug-ai-code.md`提供帮助诊断 AI 特有缺陷的提示词(Prompt)。

## 练习(Exercícios)

1. 运行 `debug_tools.py`, por fase, ler, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, fazer, etc.
2. - Não .`cProfile`Análise de ciclo de treinamento, encontrar a função mais lenta
3. - Não .`tracemalloc`找出数据加载流水线中分布内存最多代码行──
4. Para um simples treino, configure TensorBoard, e julgue se o modelo é adequado.
5. Em ciclos de treinamento`breakpoint()`, exercitar a partir do调试仪提示符检查张量形、设备和梯度值──

### 提示(Pensas)

**练习 1。**运行 `python3 phases/00-setup-and-tooling/12-debugging-and-profiling/code/debug_tools.py`Não ler as saídas de cada função de demonstração.`demo_nan_detection`O modelo central permite que a saída surja em situação de separação de zero e seja reiniciada;`detect_nan` deve ser impresso com um número de passos num num num de NaN 

**练习 2。**Utilização `python -m cProfile -s cumtime your_script.py`运行循环, ou us `cProfile.Profile()`Envolve-o.`cumtime`As primeiras linhas da linha; entre elas, pertence ao seu próprio código e o maior número de funções é o mais lento.

**练习 3。**参照 `demo_memory_tracking`, em dados carregados código anterior`tracemalloc.start()`, em carga após o final de调用 `tracemalloc.take_snapshot()`- É um bom trabalho.`snapshot.statistics("lineno")[:5]`; primeira linha mostra a maior quantidade de documentos e números de registro distribuídos.

**练习 4。**Em cada época usadas.`SummaryWriter`Perda de registro de treinamento e perda de certificado, depois de executar.`tensorboard --logdir=runs` Se a perda de treinamento continuar a diminuir e a perda de verificação, em vez disso, aumentar, o modelo se apresenta como super-ajustado

**练习 5。**Em círculo interno`loss.backward()`Depois de entrar`breakpoint()`Não é o que eu faço.`(Pdb)`提示符下打印 `x.shape`- Não.`x.device`和 `next(model.parameters()).grad`, e depois ,`c`Continuar a executar até o próximo passo.
