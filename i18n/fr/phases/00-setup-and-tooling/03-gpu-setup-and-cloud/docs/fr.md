# Configuration et utilisation du GPU

> Apprendre à utiliser le processeur n'a pas de problème.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~45 分钟

## Objectifs d'apprentissage)

- Utilisation `nvidia-smi`Et le CPU de PyTorch est testé en utilisant des GPU
- Pour Google Colab  Configurer T4 GPU, gratuitement pour faire des expériences dans le cloud
- Pour le CPU et le GPU, effectuer des tests de base de la matrice de multiplication
- Selon la loi de l'expérience, l'estimation de la RAM vidéo, la RAM VRAM) peut contenir le plus grand modèle

## 问题(Le problème)

La plupart des cours de la phase 13 utilisent le CPU pour fonctionner correctement. Mais quand vous commencez à vous entraîner à un réseau neural en réseau, vous avez besoin de 10 minutes pour vous entraîner à la GPU.

Vous avez trois choix: GPU local, GPU cloud ou Google Colab.

## 概念(Le concept)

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

## 动手实现(Cachez-le)

### 方案 1: 本地 NVIDIA GPU(option 1: GPU NVIDIA local)

 Vérifiez si une GPU est disponible:

```bash
nvidia-smi
```

Installation de PyTorch de CUDA supportée. Sur Linux, le système d'exploitation est déjà équipé de CUDA; sur Windows, le choix de pytorch.org est téléchargé.

```bash
pip install torch torchvision torchaudio
```

 Suivant le contrôle PyTorch est capable de reconnaître à la GPU:

```python
import torch

print(f"CUDA available: {torch.cuda.is_available()}")
print(f"CUDA version: {torch.version.cuda}")
if torch.cuda.is_available():
    print(f"GPU: {torch.cuda.get_device_name(0)}")
    print(f"Memory: {torch.cuda.get_device_properties(0).total_memory / 1e9:.1f} GB")
```

### 方案 2:Google Colab(Option 2: Google Colab)

1. 访问  référencement[colab.research.google.com](https://colab.research.google.com)
2. 选择运行时(Temps d'exécution)> 更改运行时类型(Change de type d'exécution)> T4 GPU
3. 运行  référencement`!nvidia-smi` effectuer des vérifications

Le livre de notes du cours sera transmis directement à Colab.

### 方案 3: GPU du cloud

pour Lambda Labs、RunPod ou Vast.ai:

```bash
ssh user@your-gpu-instance

pip install torch torchvision torchaudio
python -c "import torch; print(torch.cuda.get_device_name(0))"
```

### Il n'y a pas de GPU, pas de problème.

La plupart des cours peuvent être effectués sur le CPU.

```python
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print(f"Using: {device}")
```

## 动手实现:GPU et CPU 基准测试(Construire: GPU et CPU référence)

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

## 练习(Les exercices)

1. 运行上述基准测试, comparer le temps de CPU et de GPU
2. Si vous n'avez pas de GPU, vous êtes sur Google Colab
3. 检查显存容量, estimer能容纳最大模型 (la plus grande capacité de stockage de données)

### 提示(Des conseils)

**练习 1。**Le code de la première version de la mise en œuvre de la première version de la mise en œuvre de la première version de la mise en œuvre de la première version de la mise en œuvre de la première version de la mise en œuvre de la première version de la mise en œuvre de la première version de la mise en œuvre de la première version de la mise en œuvre de la première version de la mise en œuvre de la première version de la mise en œuvre de la première version de la mise en œuvre de la première version de la mise en œuvre de la première version de la mise en œuvre de la première version de la mise en œuvre de la première version de la mise en œuvre de la première version de la mise en œuvre de la première version de la mise en œuvre de la première version de la mise en œuvre de la première version de la mise en œuvre de la première version de la mise en œuvre de la mise en œuvre de la première partie de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la seconde partie de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en mise en

**练习 2。**Dans Colab, choisissez Runtime > Modifier le type de runtime > GPU, puis collez le test de base dans un seul module.`!nvidia-smi`; seulement si elle affiche réellement le type de GPU, les résultats du test de base sont significatifs.

**练习 3。** voir `code/gpu_check.py`, utilisez `torch.cuda.get_device_properties(0).total_memory / 1e9`读取总显存──将字节数除以2 即可估算出fp16下的理论最大参数,但要留出余量,因为激活值和CUDA上下文同样占显存──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| CUDA | “GPU 编程” | NVIDIA 的并行计算平台，让你可以在 GPU 上运行代码 |
| 显存（Video RAM，VRAM） | “GPU 内存” | GPU 上的视频内存，独立于系统内存，其容量限制了模型大小。 |
| fp16 | “半精度（Half precision）” | 16 位浮点数，内存占用是 fp32 的一半，精度损失很小 |
| 张量核心（Tensor Core） | “高速矩阵硬件” | 专用于矩阵乘法的 GPU 核心，比普通核心快 4–8 倍 |
