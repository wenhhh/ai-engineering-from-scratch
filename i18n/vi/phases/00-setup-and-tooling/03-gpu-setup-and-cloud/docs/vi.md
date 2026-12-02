# GPU 配置与云端使用(GPU Setup & Cloud)

> Học tập thời gian sử dụng CPU  luyện tập không có vấn đề  thực sự thực hiện đào tạo  cần GPU

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 0，第 01 课
**Time:** ~45 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Sử dụng `nvidia-smi`和 PyTorch của CUDA API 验证本地 GPU có sẵn không
- Để Google Colab  configure T4 GPU, miễn phí thực hiện thử nghiệm trên điện thoại
- Để thực hiện các cơ sở chuẩn test trên CPU và GPU, đo tốc độ tăng tốc
- Theo quy tắc kinh nghiệm fp16, ước tính lưu trữ video RAM, VRAM) có thể chứa mô hình lớn nhất

## 问题(Vấn đề)

Hầu hết các khóa học của giai đoạn 13 sử dụng CPU để chạy tốt. Nhưng khi bạn bắt đầu đào tạo về mạng lưới thần kinh quy mô (Convolutional Neural Network, CNN) ̋Transformer hoặc mô hình ngôn ngữ lớn (Large Language Model, LLM) ̋ (Phase 4 及后), bạn cần GPU tăng tốc.

Bạn có 3 lựa chọn: bản địa GPU,云端 GPU, hoặc Google Colab (tài hình)

## 概念(The Concept)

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

## 动手实现(Construit It)

### 方案 1:本地 NVIDIA GPU(Phác động 1: NVIDIA GPU địa phương)

 kiểm tra liệu có GPU có sẵn hay không:

```bash
nvidia-smi
```

Ứng dụng cài đặt hỗ trợ CUDA của PyTorch. trên Linux trên mặc định vòng đã kèm theo CUDA; trên Windows trên xin từ chọn máy của pytorch.org sao chép đối phó với CUDA cài đặt lệnh.

```bash
pip install torch torchvision torchaudio
```

để kiểm tra PyTorch có thể nhận dạng đến GPU không:

```python
import torch

print(f"CUDA available: {torch.cuda.is_available()}")
print(f"CUDA version: {torch.version.cuda}")
if torch.cuda.is_available():
    print(f"GPU: {torch.cuda.get_device_name(0)}")
    print(f"Memory: {torch.cuda.get_device_properties(0).total_memory / 1e9:.1f} GB")
```

### 方案 2:Google Colab(Pháctions 2: Google Colab)

1. 访问 [colab.research.google.com](https://colab.research.google.com)
2. 选择运行时(Runtime)> 更改运行时类型(Chọn kiểu runtime)> T4 GPU
3. 运行 `!nvidia-smi` tiến hành kiểm tra

将本课程的笔记本 (Notesbook) trực tiếp lên truyền đến Colab.

### 方案 3:云端 GPU(Pháctions 3: Cloud GPU)

 Đối với Lambda Labs、RunPod hoặc Vast.ai:

```bash
ssh user@your-gpu-instance

pip install torch torchvision torchaudio
python -c "import torch; print(torch.cuda.get_device_name(0))"
```

### Không có GPU cũng không liên quan

Hầu hết các khóa học có thể chạy trên CPU.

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

## 练习(Các bài tập)

1. 运行上述基准测试, so sánh CPU và GPU của tiêu tốn thời gian
2. Nếu không có GPU, bạn sẽ có Google Colab trên
3. 检查显存容量,估算能容纳最大模型 (Phương pháp kinh nghiệm: fp16 下 mỗi参数 chiếm 2 字节)

### 提示(Công cớ)

**练习 1。**Trong khi đó, các mã trong phần mềm này được xây dựng bởi các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các công nghiệp, các công nghiệp, các công nghiệp, các công nghiệp, các công nghiệp, các công nghiệp, các công nghiệp, các công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công nghiệp, công cộng cộng cộng cộng cộng cộng cộng cộng cộng

**练习 2。**Trong Colab chọn Runtime > Thay đổi loại runtime > GPU, sau đó dán test基准 vào đơn vị.`!nvidia-smi`Chỉ khi nó thực sự hiển thị GPU 型号, kết quả thử nghiệm cơ bản mới có ý nghĩa.

**练习 3。**参照 `code/gpu_check.py`, dùng`torch.cuda.get_device_properties(0).total_memory / 1e9`读取总显存──将字节数除以2 即可估算出fp16 下的理论最大参数, nhưng phải để lại dư lượng, vì activation value và CUDA 上下文 cũng chiếm显存──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| CUDA | “GPU 编程” | NVIDIA 的并行计算平台，让你可以在 GPU 上运行代码 |
| 显存（Video RAM，VRAM） | “GPU 内存” | GPU 上的视频内存，独立于系统内存，其容量限制了模型大小。 |
| fp16 | “半精度（Half precision）” | 16 位浮点数，内存占用是 fp32 的一半，精度损失很小 |
| 张量核心（Tensor Core） | “高速矩阵硬件” | 专用于矩阵乘法的 GPU 核心，比普通核心快 4–8 倍 |
