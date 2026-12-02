# GPU 配置与云端使用(GPU تنظیم و ابر)

> یادگیری زمان استفاده از CPU  آموزش نیست مشکلی ندارد. واقعاً تمرین کردن به GPU نیاز دارد.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~45 分钟

## 学习目标 (هدف های یادگیری)

- استفاده کنید`nvidia-smi`و پیتورچ CUDA API 验证本地 GPU آیا قابل استفاده است
- برای گوگل کولاب  تگرافیک GPU T4 ، رایگان برای انجام تجربیات در این سیستم عامل
- برای CPU و GPU بالا را برای تست پایه آماده کنید، سرعت اندازه گیری کنید
- بر اساس قانون تجربه fp16، تخمین می زند که می تواند بیشترین مدل را در آن قرار دهد.

## 问题(مشکل)

در مرحله 13 بیشتر دوره ها با CPU به خوبی اجرا می شوند. اما وقتی شروع به تمرین کنید، به سرعت GPU نیاز دارید. یک بار در CPU 8 ساعت تمرین می کنید، در GPU فقط 10 دقیقه نیاز دارید.

شما سه انتخاب دارید: GPU محلی, GPU ی نوین، یا Google Colab (مفت)

## مفهوم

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

## 动手实现(بنیادش کنید)

### 方案 1:本地 NVIDIA GPU(آپشن 1: GPU NVIDIA محلی)

 بررسی اینکه آیا GPU قابل استفاده وجود دارد:

```bash
nvidia-smi
```

نصب پشتیبانی از CUDA از PyTorch. در لینوکس بالا به طور متذکر چرخ به CUDA همراه است. در ویندوز بالا از pytorch.org از انتخاب کننده برای کپی کردن در CUDA نصب دستور.

```bash
pip install torch torchvision torchaudio
```

 ادامه چک PyTorch آیا می تونم به GPU تشخیص بدم:

```python
import torch

print(f"CUDA available: {torch.cuda.is_available()}")
print(f"CUDA version: {torch.version.cuda}")
if torch.cuda.is_available():
    print(f"GPU: {torch.cuda.get_device_name(0)}")
    print(f"Memory: {torch.cuda.get_device_properties(0).total_memory / 1e9:.1f} GB")
```

### 方案 2:Google Colab(آپشن 2: گوگل Colab)

1. 访问 [colab.research.google.com](https://colab.research.google.com)
2. 选择运行时(Runtime)> 更改运行时类型(تبدیل نوع زمان اجرا)> T4 GPU
3. 运行 `!nvidia-smi` انجام آزمایش

将本课程的笔记本 (Notebook) مستقیم上传至 Colab

### 方案 3:云端 GPU(آپشن 3: GPU ابر)

برای لامپدا لابراتوارها٬ RunPod یا Vast.ai:

```bash
ssh user@your-gpu-instance

pip install torch torchvision torchaudio
python -c "import torch; print(torch.cuda.get_device_name(0))"
```

### 没有GPU也没关系 ((هیچGPU؟ مشکلی نیست))

بیشتر دوره ها می توانند در CPU اجرا شوند.

```python
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print(f"Using: {device}")
```

## 动手实现:GPU 与 CPU 基准测试(بنیاد آن: GPU vs CPU benchmark)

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

## تمرینات

1. 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行 运行
2. اگر GPU نداشته باشه، تو گوگل Colab هستي
3. 检查显存容量,估算能容纳最大模型 (شکل تجربی:fp16 下每个参数占 2 字节)

### 提示(مسلحات)

**练习 1。**اولین راه اندازی  حرکت دستی برای انجام دادن  کد در آن، یادآوری CPU 耗时、GPU 耗时和加速比那一行──再运行第二次第一次 GPU 运行包含启动开销، بنابراین دومین رقم برای مقایسه مناسب است──

**练习 2。**در Colab 中 انتخاب Runtime > تغییر نوع runtime > GPU, سپس پس از آن، پس از تنظیم آزمون基准 به یک واحد.`!nvidia-smi`تنها زمانی که واقعاً در GPU نمایش داده شود، نتایج آزمون پایه ای معنی دار است.

**练习 3。**参照 `code/gpu_check.py`، استفاده`torch.cuda.get_device_properties(0).total_memory / 1e9`读取总显存──将字节数除以2 即可估算出fp16下理论最大参数,但要留出余量,因为活性值和 CUDA 上下文同样占用显存──

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| CUDA | “GPU 编程” | NVIDIA 的并行计算平台，让你可以在 GPU 上运行代码 |
| 显存（Video RAM，VRAM） | “GPU 内存” | GPU 上的视频内存，独立于系统内存，其容量限制了模型大小。 |
| fp16 | “半精度（Half precision）” | 16 位浮点数，内存占用是 fp32 的一半，精度损失很小 |
| 张量核心（Tensor Core） | “高速矩阵硬件” | 专用于矩阵乘法的 GPU 核心，比普通核心快 4–8 倍 |
