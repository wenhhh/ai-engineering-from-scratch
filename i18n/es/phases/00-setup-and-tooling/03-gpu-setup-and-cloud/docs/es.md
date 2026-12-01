# GPU 配置与云端使用(GPU Configuración y nube)

> Aprender a usar la CPU  entrenamiento no tiene problemas ⋅ realmente realizar el entrenamiento necesita GPU⋅

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~45 分钟

## 学习目标 (Objetivos de aprendizaje)

- Uso `nvidia-smi`Y PyTorch de CUDA API 验证本地 GPU ¿Y si está disponible
- Para Google Colab  Configurar T4 GPU, gratis para llevar a cabo la experiencia en el nube
- Para el CPU y GPU de la matriz multiplicada por el proceso de base de pruebas (BENCHMARK), la medida de aceleración (ASPED)
- Según la ley de la experiencia de fp16, la estimación de la RAM de vídeo, VRAM) puede contener el mayor modelo

## 问题(El problema)

La mayoría de los cursos de la fase 13 usan CPU para funcionar bien. Pero cuando empiezas a entrenar en la red neuronal convolucionaria (CNN) ‒Transformer o en el modelo de lenguaje (Large Language Model, LLM) ‒La fase 4 及 posterior), necesitas GPU para acelerar la velocidad.

Tienes tres opciones: GPU local, GPU de terminal o Google Colab.

## 概念(El concepto)

```text
可选方案：

1. 本地 NVIDIA GPU
   费用：$0（你已经拥有它）
   配置：安装 CUDA + cuDNN
   最适合：日常使用、大型数据集

2. Google Colab（免费套餐）
   费用：$0
   配置：无
   最适合：快速实验、家中没有 GPU 的情况

3. 云端 GPU（Lambda、RunPod、Vast.ai）
   费用：$0.20-2.00/小时
   配置：SSH 连接 + 安装
   最适合：正式训练、大型模型
```

```figure
s0-gpu-dispatch
```

## 动手实现(Construirlo)

### 方案 1:本地 NVIDIA GPU(opción 1: GPU local de NVIDIA)

Chequear si hay GPU disponible:

```bash
nvidia-smi
```

En Linux, las ruedas de configuración están equipadas con CUDA; en Windows, por favor, visite el selector de pytorch.org para copiar el comando de instalación de CUDA.

```bash
pip install torch torchvision torchaudio
```

 Seguir el control PyTorch si puede reconocer a la GPU:

```python
import torch

print(f"CUDA available: {torch.cuda.is_available()}")
print(f"CUDA version: {torch.version.cuda}")
if torch.cuda.is_available():
    print(f"GPU: {torch.cuda.get_device_name(0)}")
    print(f"Memory: {torch.cuda.get_device_properties(0).total_memory / 1e9:.1f} GB")
```

### 方案 2:Google Colab(Opción 2: Google Colab)

1. 访问 [colab.research.google.com](https://colab.research.google.com)
2. 选择运行时(Runtime)> 更改运行时类型(Cambiar el tipo de tiempo de ejecución)> T4 GPU
3. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `!nvidia-smi` realizar la prueba

将本课程的笔记本 (Notebook) directamente hasta Colab.

### 方案 3: GPU de la nube

Para Lambda Labs、RunPod o Vast.ai:

```bash
ssh user@your-gpu-instance

pip install torch torchvision torchaudio
python -c "import torch; print(torch.cuda.get_device_name(0))"
```

### ¿No hay GPU, no hay problema?

La mayoría de los cursos pueden funcionar en la CPU.

```python
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print(f"Using: {device}")
```

## 动手实现:GPU y CPU 基准测试(Construirlo: GPU vs CPU benchmark)

```python
import torch
import time

size = 5000

a_cpu = torch.randn(size, size)
b_cpu = torch.randn(size, size)

start = time.time()
c_cpu = a_cpu @ b_cpu
cpu_time = time.time() - start
print(f"CPU: {cpu_time:.3f}s")

if torch.cuda.is_available():
    a_gpu = a_cpu.to("cuda")
    b_gpu = b_cpu.to("cuda")

    torch.cuda.synchronize()
    start = time.time()
    c_gpu = a_gpu @ b_gpu
    torch.cuda.synchronize()
    gpu_time = time.time() - start
    print(f"GPU: {gpu_time:.3f}s")
    print(f"Speedup: {cpu_time / gpu_time:.0f}x")
```

## 练习(Ejercicios)

1. 运行上述基准测试, comparación de CPU y GPU de consumo
2. Si no hay GPU, está en Google Colab
3. 检查显存容量,估算能容纳的最大模型 (la mayor capacidad de almacenamiento en el sistema de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos

### 提示(Intigo)

**练习 1。**El código de la primera línea de CPU se utiliza para la segunda línea de CPU, así que el segundo número de CPU se utiliza para la segunda línea de CPU.

**练习 2。**En Colab selecciona Runtime > Cambia el tipo de tiempo de ejecución > GPU, luego pega el test de base en un único modo.`!nvidia-smi`Sólo cuando realmente muestra un GPU de tipo, los resultados de la prueba de base son significativos.

**练习 3。** referente `code/gpu_check.py`, usar `torch.cuda.get_device_properties(0).total_memory / 1e9`读取总显存──将字节数除以2 即可估算出fp16下的理论最大参数, pero debe dejarse un excedente, ya que el valor activado y CUDA 上下文 también ocupan el显存──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| CUDA | “GPU 编程” | NVIDIA 的并行计算平台，让你可以在 GPU 上运行代码 |
| 显存（Video RAM，VRAM） | “GPU 内存” | GPU 上的视频内存，独立于系统内存，其容量限制了模型大小。 |
| fp16 | “半精度（Half precision）” | 16 位浮点数，内存占用是 fp32 的一半，精度损失很小 |
| 张量核心（Tensor Core） | “高速矩阵硬件” | 专用于矩阵乘法的 GPU 核心，比普通核心快 4–8 倍 |
