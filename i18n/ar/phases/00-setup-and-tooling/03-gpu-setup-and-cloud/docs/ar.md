# GPU 配置与云端使用(GPU Setup & Cloud)

> تعلم وقت استخدام CPU  تدريب ليس هناك مشكلة ‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~45 分钟

## 學习目標 (تعليم أهداف)

- استخدام `nvidia-smi`و بايتورش's CUDA API 验证本地 GPU 是否可用
- لـ Google Colab  إعداد GPU T4 ، مجاناً لتنفيذ تجربة في النظام التشغيلي
- على CPU و GPU على طول الموجات المتعددة إجراء اختبار基准测试(المعيار) ، قياس التسارع比(السرعة)
- 根据fp16 经验法则,估算显存(Video RAM,VRAM) قادرة على تحمل أكبر نموذج

## مشكلة (المشكلة)

معظم الدورات في المرحلة 13 باستخدام CPU على أن تعمل بشكل جيد. ولكن عندما تبدأ في تدريب卷积神经网络 (Convolutional Neural Network،CNN) ، Transformer أو大语言模型 (Large Language Model،LLM) ، في المرحلة 4 及 بعد ذلك ، تحتاج إلى GPU لتسريعها.

لديك ثلاثة خيارات: GPU محلي 云端 GPU، أو Google Colab 

## مفهوم (المفهوم)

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

## 动手实现(بنيها)

### 方案 1:本地 NVIDIA GPU(خيار 1: GPU NVIDIA محلي)

 تحقق ما إذا كان هناك GPU متاح:

```bash
nvidia-smi
```

تثبيت يدعم CUDA من PyTorch. في Linux 上默认轮子已附带 CUDA; في Windows 上请从pytorch.org 的选择器复制对应的 CUDA安装命令──

```bash
pip install torch torchvision torchaudio
```

‬ ‫إلى الآن، فحصوا ما إذا كان بيتورش قادر على التعرف على الجيبو

```python
import torch

print(f"CUDA available: {torch.cuda.is_available()}")
print(f"CUDA version: {torch.version.cuda}")
if torch.cuda.is_available():
    print(f"GPU: {torch.cuda.get_device_name(0)}")
    print(f"Memory: {torch.cuda.get_device_properties(0).total_memory / 1e9:.1f} GB")
```

### 方案 2:Google Colab ((خيار 2: Google Colab)

1. 访问 [colab.research.google.com](https://colab.research.google.com)
2. 选择运行时(تشغيل)> 更改运行时类型(تغيير نوع تشغيل)> T4 GPU
3. 运行 `!nvidia-smi` إجراء التحقق

将本课程的笔记本 ((مذكرة) مباشرة على متن

### 方案 3:云端 GPU(خيار 3: GPU السحاب)

 بالنسبة لمختبرات لامبدا 、RunPod أو Vast.ai:

```bash
ssh user@your-gpu-instance

pip install torch torchvision torchaudio
python -c "import torch; print(torch.cuda.get_device_name(0))"
```

### لا يوجد GPU ولا علاقة

معظم الدورات يمكن أن تعمل على CPU.

```python
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print(f"Using: {device}")
```

## 动手实现:GPU و CPU 基准测试(بني ذلك: GPU vs CPU مقياس)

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

## 练习(تمارين)

1. 运行上述基准测试, مقارنة CPU و GPU من استهلاك الوقت
2. إذا لم يكن هناك GPU، فستكون على Google Colab
3. 检查显存容量,估算能容纳最大模型 (أقصى نموذج للتخمين)

### 提示(معلومات)

**练习 1。**تمكينات التشغيل المباشر من التنفيذ: * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *

**练习 2。**في Colab 中 اختيار وقت تشغيل > تغيير نوع وقت تشغيل > GPU ، ثم وضع基准测试粘贴进单元格――先在另单元格运行 `!nvidia-smi`؛ فقط إذا كان يظهر بالفعل في GPU 型号، نتائج اختبار الهيئة فقط لها معنى.

**练习 3。**参照 `code/gpu_check.py`, استخدام`torch.cuda.get_device_properties(0).total_memory / 1e9`读取总显存──将字节数除以2 即可估算出fp16 下的理论最大参数,但要留出余量,因为激活值和CUDA 上下文同样占显存──

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| CUDA | “GPU 编程” | NVIDIA 的并行计算平台，让你可以在 GPU 上运行代码 |
| 显存（Video RAM，VRAM） | “GPU 内存” | GPU 上的视频内存，独立于系统内存，其容量限制了模型大小。 |
| fp16 | “半精度（Half precision）” | 16 位浮点数，内存占用是 fp32 的一半，精度损失很小 |
| 张量核心（Tensor Core） | “高速矩阵硬件” | 专用于矩阵乘法的 GPU 核心，比普通核心快 4–8 倍 |
