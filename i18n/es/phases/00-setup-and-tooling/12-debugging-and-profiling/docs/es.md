# 调试与性能分析(Debugging y perfil)

> Las peores de las AI no causan un colapso.

**Type:** Build
**Language:**Python
**Prerequisites:** 第 1 课（开发环境（Dev Environment）），基本熟悉 PyTorch
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- En el entrenamiento condiciones de uso`breakpoint()`Y `debug_print`检查张量(Tensor) 的形状、数据类型(dtype)及非数值(No es un número,NaN)
- Uso `cProfile`¿Qué es esto?`line_profiler`Y `tracemalloc`分析训练循环,寻找瓶(cuello de botella)
- 检测常见 AI 缺陷: forma no coincide、NaN 损失、数据泄漏(Data Leakage) y la cantidad de datos en el dispositivo en error
- Configuración de TensorBoard,可视化损失曲线、权重直方图(Histogramas de peso) y distribución de gradiente(Distribución de gradientes)

## 问题(El problema)

El método de fracaso del código de IA es diferente al código ordinario. Cuando el código de la aplicación se desploma, se da un montón de seguimiento.`.detach()`, o el etiquetado se ha salido en el rasgo.

Necesitas una prueba de herramientas, en estos silencios fallas, perdas tiempo y cálculos para descubrirlo.

## 概念(El concepto)

La IA se divide en tres niveles:

```mermaid
graph TD
    L3["3. 训练动态（Training Dynamics）<br/>损失曲线、梯度范数、激活值"] --> L2
    L2["2. 张量运算（Tensor Operations）<br/>形状、数据类型、设备、NaN/Inf 值"] --> L1
    L1["1. 标准 Python<br/>断点、日志、性能分析、内存"]
```

La mayoría de la gente salta directamente a la tercera capa, en la pantalla de tensor, pero el 80% de la IA se encuentra en la primera o segunda.

```figure
s0-flame-hot
```

## 动手实现(Construirlo)

### Sección 1: Descargar archivos (Sí, funciona)

打印调试(Print Debugging) se ignora, pero no debe ser así. Para el código de la cantidad de datos, la impresión específica de un texto es más eficaz que la ejecución de un solo paso en el módulo, ya que se necesita ver simultáneamente la forma, el tipo de datos y el rango de valores.

```python
def debug_print(name, tensor):
    print(f"{name}: shape={tensor.shape}, dtype={tensor.dtype}, "
          f"device={tensor.device}, "
          f"min={tensor.min().item():.4f}, max={tensor.max().item():.4f}, "
          f"mean={tensor.mean().item():.4f}, "
          f"has_nan={tensor.isnan().any().item()}")
```

En cada operación dudosa después de ajustar, encontrar la carencia después de mover la impresión es posible.

### Sección 2: Python 调试器 (Python)

El valor del módulo interno en el trabajo de IA se ha subestimado.`breakpoint()`, es decir, puede ser examinado en forma interactiva.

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

进入调试器后, las siguientes órdenes son muy útiles:

- ¿ Qué ?`p outputs.shape`检查形状
- ¿ Qué ?`p loss.item()`查看 pérdida de valor
- ¿ Qué ?`p torch.isnan(outputs).sum()`统计 NaN 数量
- ¿ Qué ?`p model.fc1.weight.grad`检查梯度(Gradiente)
- ¿ Qué ?`c`Continuar, usar`q` Retiro

Éste es el requisito de la prueba: sólo se puede suspender en caso de que se produzca una duda.

### 第 3 部分:Python 日志(Parte 3: Python Logging)

调试不再只是快速检查时,用日志(Logging) sustituye la impresión语句。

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

Cuando el día pasa a las 3 de la mañana, necesitas el archivo del día, no el resultado del terminal de la pantalla.

### Sección 4: Secciones de código de tiempo)

Saber dónde pasa el tiempo es el primer paso para mejorar.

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

常见发现: la carga de datos ocupa el 60% del tiempo de entrenamiento.`num_workers > 0`, en lugar de cambiar más rápido GPU.

### Sección 5: Profil y line_profiiler)

El cuadro de tiempo no es suficiente cuando:

```bash
python -m cProfile -s cumtime train.py
```

Se muestra según el tiempo acumulado de todas las funciones de uso.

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

### 第 6 部分:内存分析(Parte 6: Profilamiento de memoria)

#### Utilizando tracemalloc  análisis CPU 内存(CPU Memoria con tracemalloc)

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

#### Utilizando memoria_profiiler  analizar CPU 内存(CPU memoria con memoria_profiiler)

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

运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `python -m memory_profiler your_script.py`, , ver el uso de memoria por cada paso .

#### Utiliza PyTorch  análisis GPU 显存(GPU memoria con PyTorch)

```python
import torch

if torch.cuda.is_available():
    print(torch.cuda.memory_summary())

    print(f"Allocated: {torch.cuda.memory_allocated() / 1e9:.2f} GB")
    print(f"Cached: {torch.cuda.memory_reserved() / 1e9:.2f} GB")
```

遇到内存不足 (No tengo memoria, OOM)

1. 减小批量大小(Batch Size), siempre primero intenta este paso
2. ¿ Qué ?`torch.cuda.empty_cache()`释放缓存显存 释放缓存
3. Para resultados intermedios grandes, primero usamos`del tensor`, reutilizar`torch.cuda.empty_cache()`
4. Uso de la mezcla de precisión`torch.cuda.amp`), se reducirá la ocupación del
5. Para modelos muy profundos utiliza la escala de control

### 第 7 部分:常见 AI 缺陷及检测方法(Parte 7: Bugs comunes de IA y cómo atraparlos)

#### 形状不匹配 (forma no coincide)

Este es el defecto más común:`[batch, channels, height, width]`, la forma de la cantidad es`[batch, features]`¿Qué es eso?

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

Con un ejemplar de lote de ejecutar una vez, se puede listar cada forma en el modelo de cambio.

#### NaN 损失(NaN pérdida)

NaN 损失说明某处数值计算失控──常见原因:

- Taxa de aprendizaje (t) 过高
- Función de pérdida de auto-definición entre dividido a cero
- En el caso de 0 o 0
- 循环神经网络(RNN recurrente)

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

#### Datos de fuga

El modelo alcanza el 99% de precisión en el ensayo, parece mal, pero es una falla.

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

También hay que revisar el tiempo de fuga: Usando el futuro de datos de pronóstico pasado.

#### 设备错误(Dispositivo equivocado)

位于 diferentes dispositivos (CPU y GPU) la cantidad de tiempo que se utiliza puede causar errores en el funcionamiento.

```python
def check_devices(model, *tensors):
    model_device = next(model.parameters()).device
    print(f"Model device: {model_device}")
    for i, t in enumerate(tensors):
        if t.device != model_device:
            print(f"  WARNING: tensor {i} on {t.device}, model on {model_device}")
```

### 第 8 部分:TensorBoard 基础(Parte 8: Fundamentos de la tabla de tensores)

TensorBoard  muestra la situación interna del entrenamiento que cambia con el tiempo¬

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

 iniciación:

```bash
tensorboard --logdir=runs
```

需要关注的现象:

- **损失不下降**: la tasa de aprendizaje es demasiado baja, o la estructura del modelo tiene problemas
- **损失剧烈振荡**: la tasa de aprendizaje es demasiado alta
- **损失变为 NaN**:数值不稳定(Numerical Instability),参见上方 NaN 小节
- **训练损失下降、验证损失上升**:过拟合(Overfitting)
- **权重直方图收缩到零附近**:梯度消失 (Gradiación de desaparición)
- **梯度直方图数值暴涨**: necesita gradiente de corte

### Sección 9: Código VS 调试器 (parte 9: Debugger de código VS)

Para realizar una conversación, usar.`launch.json`配置 VS Código:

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

点击代码左边设置断点(Breakpoint) ――使用变量(Variables)面板检查张量属性──调试控制台(Debug Console) permite que usted funcione en el proceso de ejecución de cualquier Python expresado──

Esta aplicación se adapta a un solo paso de control de datos preprocesamiento de flujo de agua, paso a paso de cada cambio.

## 实际应用(Use It)

Los siguientes procesos de prueba pueden encontrar la mayoría de las deficiencias de IA:

1. **训练前**: con ejemplos de la serie de operaciones `check_shapes`, confirma que la entrada y salida de dimensiones se ajustan a las expectativas.
2. **前 10 步**: para la pérdida, la producción y el uso de la escala`debug_print`, confirman que no hay NaN, y el número de valores es razonable.
3. **训练期间**• el índice de pérdida de datos, el índice de aprendizaje y el índice de escalado de datos, con TensorBoard 可视化──
4. **出现故障时**: en su posición de fracaso`breakpoint()`,交互式检查张量──
5. **性能方面**Se puede utilizar el método de cálculo de la cantidad de datos de la memoria de un usuario.

## 交付成果(Envío)

运行调试工具包脚本:

```bash
python phases/00-setup-and-tooling/12-debugging-and-profiling/code/debug_tools.py
```

`outputs/prompt-debug-ai-code.md`提供帮助诊断 AI 特有缺陷的提示词(Prompt)。

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `debug_tools.py`, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, por sección, porción, porción, por sección, porción, por sección, porción, porción, porción, porción, porción, porción, porción, porción, porción, porción, porción, porción, porción, porción,
2. ¿ Qué ?`cProfile`Análisis del ciclo de entrenamiento, encontrar la función más lenta 
3. ¿ Qué ?`tracemalloc`找出数据加载流水线中分配内存最多代码行──
4. Para una simple práctica de configuración de TensorBoard, juzgue si el modelo es adecuado.
5. En el ciclo de entrenamiento`breakpoint()`, practicar desde el módulo de instrucción de control de la forma de la cantidad, el dispositivo y el valor de la escala.

### 提示(Intigo)

**练习 1。**运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `python3 phases/00-setup-and-tooling/12-debugging-and-profiling/code/debug_tools.py`Y leer las salidas de cada función de demostración. Luego modificar.`demo_nan_detection`El modelo medio permite que la salida surja y se reutilice en la situación de cero;`detect_nan` debe imprimir una advertencia con un número de pasos 

**练习 2。**Uso `python -m cProfile -s cumtime your_script.py`运行循环, o utilizar `cProfile.Profile()`Lo empaqueté.`cumtime`Las primeras líneas de la línea; entre ellas pertenece a tu propio código y el más tiempo que consume es la más lenta de las botellas.

**练习 3。** referente `demo_memory_tracking`, en datos cargados código pre调用 `tracemalloc.start()`, en la carga terminada después de la utilización `tracemalloc.take_snapshot()`❖ Impresión `snapshot.statistics("lineno")[:5]`La primera línea muestra la mayor cantidad de archivos y números de registro distribuidos.

**练习 4。**En cada época usado`SummaryWriter` Record loss training y verification loss, y luego ejecutar `tensorboard --logdir=runs`Si la pérdida de entrenamiento continúa disminuyendo y la pérdida de prueba aumenta, el modelo se ha adaptado demasiado.

**练习 5。**En el círculo interior`loss.backward()`Después de entrar`breakpoint()`Y no se ejecutó el guión.`(Pdb)`提示符下打印                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `x.shape`¿Qué es esto?`x.device`Y `next(model.parameters()).grad`, y luego ingresar .`c`Continuar ejecutando hasta el siguiente paso.
