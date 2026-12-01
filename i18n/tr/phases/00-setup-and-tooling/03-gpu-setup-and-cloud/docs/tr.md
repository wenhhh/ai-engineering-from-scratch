# GPU konfigürasyonu ve云端 kullanımı(GPU Kurulum ve Bulut)

> CPU'yla eğitim zamanı                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~45 分钟

## 学习目标(Eğitim hedefleri)

- Kullanım`nvidia-smi`和 PyTorch'ın CUDA API 验证本地 GPU
- Google Colab için T4 GPU'yu yapılandırın, ücretsiz olarak Cloud端 deneyimi yapın
- CPU ve GPU'nun üzerinde olan matron çarpımına göre test yapılır.
- Fp16 experience law, estimate显存(Video RAM,VRAM) capacitablenir最大模型

## 问题(Problem)

阶段 13'ün çoğu ders CPU ile çalışır. Ancak, CPU'da bir kez 8 saatlik eğitim, GPU'da 10 dakika süresi gerektirir.

Üç seçenek var: yerel GPU, cloud-end GPU veya Google Colab.

## 概念(Konsep)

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

## 动手实现(Build It)

### 方案 1:本地 NVIDIA GPU(Option 1: Yerel NVIDIA GPU)

检查是否有可用GPU:

```bash
nvidia-smi
```

Linux'da üst düzey bir dizinle CUDA yüklenmiştir; Windows'da pytorch.org'un seçmen cihazından CUDA yükleme emri kopyasını yaptırın.

```bash
pip install torch torchvision torchaudio
```

Sonraki inceleme PyTorch GPU'ya erişebilir mi ?

```python
import torch

print(f"CUDA available: {torch.cuda.is_available()}")
print(f"CUDA version: {torch.version.cuda}")
if torch.cuda.is_available():
    print(f"GPU: {torch.cuda.get_device_name(0)}")
    print(f"Memory: {torch.cuda.get_device_properties(0).total_memory / 1e9:.1f} GB")
```

### 方案 2:Google Colab(İsteği 2: Google Colab)

1. 访问 [colab.research.google.com](https://colab.research.google.com)
2. 选择运行时(Runtime)> 更改运行时类型(Changing runtime type)> T4 GPU
3. 运行  İşlem`!nvidia-smi` gerçekleştirmek

Bu ders için bir ders hazırlayın.

### 方案 3:云端 GPU(Option 3: Bulut GPU)

Lambda Labs 、RunPod veya Vast.ai için:

```bash
ssh user@your-gpu-instance

pip install torch torchvision torchaudio
python -c "import torch; print(torch.cuda.get_device_name(0))"
```

### - GPU yok, sorun yok.

Çoğu ders CPU üzerinde çalıştırılabilir.

```python
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
print(f"Using: {device}")
```

## 动手实现:GPU 与 CPU 基准测试(Build It: GPU vs CPU benchmark)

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

## 练习(Eğitimler)

1. 运行上述基准测试, CPU ve GPU'nun tüketimi karşılaştır
2. Eğer GPU yoksa, Google Colab'da çalışıp sonuçları karşılaştırır.
3. 检查显存容量,估算能容纳的最大模型 (Benebiyet Kanunu: fp16 下每个参数占 2 字节)

### 提示(İşaretler)

**练习 1。**İlk GPU çalışması, başlangıçtan sonra çalıştırılır. Bu nedenle ikinci GPU çalışması, ikinci GPU çalışması için uygun değildir.

**练习 2。**Kolab'da çalıştırma süresini seçin > Çalıştırma süresi tipi değiştir > GPU, sonra bir diğer birimden çalıştırmak için birimden test yapıştırın.`!nvidia-smi`Sadece GPU tipi gösterildiğinde, temel test sonuçları anlamlı olacaktır.

**练习 3。**参照 `code/gpu_check.py`, `torch.cuda.get_device_properties(0).total_memory / 1e9`读取总显存──将字节数除以2 即可估算出fp16下的理论最大参数,但应留出余量,因为激活值和CUDA上下文同样占用显存──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| CUDA | “GPU 编程” | NVIDIA 的并行计算平台，让你可以在 GPU 上运行代码 |
| 显存（Video RAM，VRAM） | “GPU 内存” | GPU 上的视频内存，独立于系统内存，其容量限制了模型大小。 |
| fp16 | “半精度（Half precision）” | 16 位浮点数，内存占用是 fp32 的一半，精度损失很小 |
| 张量核心（Tensor Core） | “高速矩阵硬件” | 专用于矩阵乘法的 GPU 核心，比普通核心快 4–8 倍 |
