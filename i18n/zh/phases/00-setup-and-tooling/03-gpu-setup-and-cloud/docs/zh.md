#  GPU配置与云端使用(GPU设置和云)

> 学习时使用CPU训练没问题.真正进行训练则需要GPU.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~45 分钟

## 学习目标 (学习目标)

- 使用 `nvidia-smi`和 PyTorch 的 CUDA API 验证本地GPU 是否可用
- 为了Google Colab 配置T4GPU,免费进行云端实验
- 测量速度: 测量速度: 测量速度: 测量速度:
- 根据fp16 经验法则,估计显存储 (视频RAM,VRAM) 可以容纳最大模型

## 问题问题问题

阶段 13的大部分课程都使用CPU就能顺利运行.但是当你开始训练卷积神经网络 (Convolutional Neural Network,CNN) 时,Transformer或大语言模型 (Large Language Model,LLM) 时,需要GPU加快速度.一次在CPU上耗时8小时,在GPU上只需要10分钟.

你有三种选择:本地GPU、云端GPU,或谷歌Collab(免费)

## 概念:概念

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

## 动手实现(建立它)

### 方案 1:本地NVIDIA GPU(选择1:本地NVIDIA GPU)

检查是否有可用的GPU:

```bash
nvidia-smi
```

在 Linux 上默认轮子已附加 CUDA;在 Windows 上请从 pytorch.org 的选择器复制对应的 CUDA 安装命令.

```bash
pip install torch torchvision torchaudio
```

接下来检查PyTorch是否能识别到GPU:

```python
import torch

print(f"CUDA available: {torch.cuda.is_available()}")
print(f"CUDA version: {torch.version.cuda}")
if torch.cuda.is_available():
    print(f"GPU: {torch.cuda.get_device_name(0)}")
    print(f"Memory: {torch.cuda.get_device_properties(0).total_memory / 1e9:.1f} GB")
```

### 方案 2:谷歌协作(选择2:谷歌协作)

1. 访问[colab.research.google.com](https://colab.research.google.com)
2. 选择运行时(运行时间)> 更改运行时类型(更改运行时间类型)> T4 GPU
3. 运行`!nvidia-smi`进行验证

将本课程的笔记本 (笔记本) 直传至科拉布.

### 方案 3:云端GPU(选择3:云GPU)

对于Lambda Labs、RunPod或Vast.ai:

```bash
ssh user@your-gpu-instance

pip install torch torchvision torchaudio
python -c "import torch; print(torch.cuda.get_device_name(0))"
```

### 没有GPU也没关系?没有GPU?没有问题.)

大多数课程可以在CPU上运行.

```python
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print(f"Using: {device}")
```

## 动手实现:GPU 与 CPU 基准测试(构建它:GPU 与 CPU 基准)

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

## 练习(练习)

1. 运行上述基准测试,比较CPU和GPU的耗时
2. 如果没有GPU,就在Google Colab上运行并比较结果
3. 检查显存容量,估算能容量的最大模型 (经验法则:fp16 下每个参数占2字节)

### 提示(提示)

**练习 1。**原样运行动手实现(Build It) 中的代码,记下 CPU 耗时、GPU 耗时和加速比那一行──再运行第二次第一次 GPU 运行包含启动开销,因此第二次的数字才适合对比──

**练习 2。**在 Colab 中选择运行时间 > 改变运行时间类型 > GPU,然后将基准测试粘贴到单元格.`!nvidia-smi`只有它确实显示了GPU 型号,基准测试结果才有意义.

**练习 3。**参照`code/gpu_check.py`用`torch.cuda.get_device_properties(0).total_memory / 1e9`读取总显存量.将字节数除以2即可估计出fp16下理论最大参数,但要留出余量,因为激活值和CUDA上下文同样占显存量.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| CUDA | “GPU 编程” | NVIDIA 的并行计算平台，让你可以在 GPU 上运行代码 |
| 显存（Video RAM，VRAM） | “GPU 内存” | GPU 上的视频内存，独立于系统内存，其容量限制了模型大小。 |
| fp16 | “半精度（Half precision）” | 16 位浮点数，内存占用是 fp32 的一半，精度损失很小 |
| 张量核心（Tensor Core） | “高速矩阵硬件” | 专用于矩阵乘法的 GPU 核心，比普通核心快 4–8 倍 |
