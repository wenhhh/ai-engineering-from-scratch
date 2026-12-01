# GPU 配置与云端使用(GPU Configuração e nuvem)

> Aprender a usar CPU  treinar não tem problemas.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~45 分钟

## Objectivos de aprendizagem)

- Utilização `nvidia-smi`和 PyTorch's CUDA API 验证本地 GPU 是否可用
- Para Google Colab  Configurar GPU T4, gratuitamente realizar experiências no cloud
- Para CPU e GPU em cima da matriz multiplicada para realizar testes de base (BENCHMARK), medida de aceleração (ASPED)
- De acordo com a lei da experiência, a estimativa de RAM de vídeo, VRAM) pode acomodar o maior modelo

## 问题(O problema)

A maioria dos cursos da fase 13 usa CPU para funcionar bem. Mas quando você começa a treinar a Rede Neural Convolutiva (CNN) Transformador ou grande modelo de linguagem (Large Language Model,LLM)  (fase 4 及后), precisa de GPU para acelerar.

Você tem três opções: GPU local, GPU de terminal ou Google Colab (WEB

## 概念(O conceito)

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

## 动手实现(Construir)

### 方案 1:本地 NVIDIA GPU(Option 1: Local NVIDIA GPU)

Chequear se há GPU disponível:

```bash
nvidia-smi
```

Instalação de suportes para CUDA de PyTorch. em Linux em cima de rotas de padrão já está acompanhado de CUDA; em Windows em cima de pytorch.org de selector para copiar em frente de CUDA de instalação de ordem.

```bash
pip install torch torchvision torchaudio
```

O PyTorch é capaz de reconhecer a GPU:

```python
import torch

print(f"CUDA available: {torch.cuda.is_available()}")
print(f"CUDA version: {torch.version.cuda}")
if torch.cuda.is_available():
    print(f"GPU: {torch.cuda.get_device_name(0)}")
    print(f"Memory: {torch.cuda.get_device_properties(0).total_memory / 1e9:.1f} GB")
```

### 方案 2:Google Colab(Option 2: Google Colab)

1. 访问 [colab.research.google.com](https://colab.research.google.com)
2. 选择运行时(Runtime)> 更改运行时类型(Cambiar o tipo de runtime)> T4 GPU
3. 运行 `!nvidia-smi` realizar a verificação

将本课程的笔记本 (Notebook)

### 方案 3:云端 GPU(Option 3: GPU em nuvem)

 para Lambda Labs、RunPod ou Vast.ai:

```bash
ssh user@your-gpu-instance

pip install torch torchvision torchaudio
python -c "import torch; print(torch.cuda.get_device_name(0))"
```

### Não há GPU nem relacionamento.

A maioria dos cursos pode ser executada na CPU.

```python
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print(f"Using: {device}")
```

## 动手实现:GPU 与 CPU 基准测试(Construir: GPU vs CPU benchmark)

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

## 练习(Exercícios)

1. 运行上述基准测试, comparar o consumo de CPU e GPU
2. Se não houver GPU, estamos no Google Colab
3. 检查显存容量,估算能容纳最大模型 (máquina de análise de dados)

### 提示(Pensas)

**练习 1。**O código do original é usado para executar o primeiro processo de execução, o segundo processo de execução é usado para executar o segundo processo de execução.

**练习 2。**Em Colab selecione Runtime > Alterar o tipo de runtime > GPU, e depois coloque o test base em um único módulo.`!nvidia-smi`A partir daí, o resultado do teste de base é significativo.

**练习 3。**参照 `code/gpu_check.py`, usá-lo`torch.cuda.get_device_properties(0).total_memory / 1e9`读取总显存──将字节数除以2 即可估算出fp16下的理论最大参数,但要留出余量,因为 activação e CUDA 上下文同样占用显存──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| CUDA | “GPU 编程” | NVIDIA 的并行计算平台，让你可以在 GPU 上运行代码 |
| 显存（Video RAM，VRAM） | “GPU 内存” | GPU 上的视频内存，独立于系统内存，其容量限制了模型大小。 |
| fp16 | “半精度（Half precision）” | 16 位浮点数，内存占用是 fp32 的一半，精度损失很小 |
| 张量核心（Tensor Core） | “高速矩阵硬件” | 专用于矩阵乘法的 GPU 核心，比普通核心快 4–8 倍 |
