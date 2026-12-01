# GPU 配置与云端使用(GPU सेटअप और क्लाउड)

> सीपीयू के साथ अभ्यास करने में कोई समस्या नहीं है।

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~45 分钟

## 学习目标 (शिक्षा उद्देश्य)

- उपयोग `nvidia-smi`和 PyTorch का CUDA API 验证本地 GPU
- Google Colab  कॉन्फ़िगरेशन T4 GPU, निःशुल्क क्लाउड-इन प्रयोग करने के लिए
- CPU और GPU के ऊपर के रैंक गुणा के लिए आधार परीक्षण करें (Benchmark), माप गति (Acceleration)
-  fp16  अनुभव नियम के अनुसार, अनुमानित प्रदर्शित भंडारण (Video RAM, VRAM) क्षमता के अधिकतम मॉडल को समायोजित करने में सक्षम है

## 问题(प्रश्न)

阶段 13 के अधिकांश पाठ्यक्रम CPU का उपयोग करते हुए काम करते हैं। लेकिन जब आप प्रशिक्षण शुरू करते हैं तो आपको CPU में 8 घंटे का प्रशिक्षण, GPU में केवल 10 मिनट का प्रशिक्षण मिलता है।

आप तीन विकल्प हैंः स्थानीय GPU,云端 GPU, या Google Colab (मुफ्त)

## 概念(कन्सेप्ट)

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

## 动手实现(यह निर्माण)

### 方案 1:本地 NVIDIA GPU(विकल्प 1: स्थानीय NVIDIA GPU)

 जाँचें कि क्या कोई उपलब्ध GPU हैः

```bash
nvidia-smi
```

स्थापित करें CUDA का PyTorch समर्थन करें। लिनक्स पर ऊपर की डिफ़ॉल्ट रेंज में CUDA जोड़ा गया है; विंडोज पर ऊपर से pytorch.org के चयनकर्ता से CUDA की स्थापना आदेश को कॉपी करें।

```bash
pip install torch torchvision torchaudio
```

 अगला निरीक्षण PyTorch है या नहीं GPU को पहचानने के लिए सक्षमः

```python
import torch

print(f"CUDA available: {torch.cuda.is_available()}")
print(f"CUDA version: {torch.version.cuda}")
if torch.cuda.is_available():
    print(f"GPU: {torch.cuda.get_device_name(0)}")
    print(f"Memory: {torch.cuda.get_device_properties(0).total_memory / 1e9:.1f} GB")
```

### 方案 2:Google Colab(विकल्प 2:Google Colab)

1. 访问 [colab.research.google.com](https://colab.research.google.com)
2. 选择运行时(Runtime)> 更改运行时类型(चेंज रनटाइम प्रकार)> T4 GPU
3. 运行 `!nvidia-smi`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             

将本课程的笔记本 (Notebook) सीधे ऊपर传至 Colab

### 方案 3:云端 GPU(विकल्प 3: क्लाउड GPU)

ल्याम्ब्डा लैब्स ऱनपॉड या वास्ट.एआई के लिएः

```bash
ssh user@your-gpu-instance

pip install torch torchvision torchaudio
python -c "import torch; print(torch.cuda.get_device_name(0))"
```

### 没有GPU也没关系(कोई GPU नहीं? कोई समस्या नहीं है।

अधिकांश पाठ्यक्रम CPU पर चल सकते हैं।

```python
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print(f"Using: {device}")
```

## 动手实现:जीपीयू और सीपीयू 基准测试(बिल्ड यहः जीपीयू बनाम सीपीयू बेंचमार्क)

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

## 练习(अनुশীলन)

1. 运行上述基准测试, तुलना CPU और GPU के खपत
2. यदि GPU नहीं है, तो गूगल कोलब में ऊपर चलाने और परिणाम की तुलना
3. 检查显存容量,估算能容纳的最大模型 (अनुभव विधि: fp16 下每参数占 2 字节)

### 提示(सूझाव)

**练习 1。**मूल रूप से काम करता है 动手实现(Build It) 中代码,记下 CPU 耗时、GPU 耗时和加速比那一行──再运行第二次第一次 GPU 运行包含启动开销,因此第二次的数字才适合对比──

**练习 2。**में Colab में चुनें रनटाइम > रनटाइम प्रकार बदलें > GPU, फिर इसे एक दूसरे में पेस्ट करें`!nvidia-smi`; जब तक यह वास्तव में GPU 型号 दिखाता है, तब तक आधार परीक्षण परिणामों का कोई अर्थ नहीं है।

**练习 3。**参照 `code/gpu_check.py`, उपयोग `torch.cuda.get_device_properties(0).total_memory / 1e9`读取总显存──将字节数除以2 即可估算出fp16下的理论最大参数,但要留出余量,因为激活值和CUDA上下文同样占用显存──

## 关键术语(की शर्तें)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| CUDA | “GPU 编程” | NVIDIA 的并行计算平台，让你可以在 GPU 上运行代码 |
| 显存（Video RAM，VRAM） | “GPU 内存” | GPU 上的视频内存，独立于系统内存，其容量限制了模型大小。 |
| fp16 | “半精度（Half precision）” | 16 位浮点数，内存占用是 fp32 的一半，精度损失很小 |
| 张量核心（Tensor Core） | “高速矩阵硬件” | 专用于矩阵乘法的 GPU 核心，比普通核心快 4–8 倍 |
