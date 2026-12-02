# 梯度检查点与激活重计算 (Tăng cường kiểm tra điểm và tính toán lại kích hoạt)

> 反向传播(Backpropagation) giữ giữ mỗi hoạt động trung gian. 在 70B 参数、128K 上下文下, mỗi quá trình.

**Type:** Build
**Languages:** Python (with numpy, optional torch)
**Prerequisites:** 阶段 10 第 04 课（预训练 Mini-GPT）、阶段 10 第 05 课（扩展与分布式）
**Time:** 约 70 分钟

## 问题(Vấn đề)

训练 Transformer 时, mỗi tầng đều lưu trữ ngược hướng dẫn cần thiết các hoạt động nhập: chú ý nhập √Q/K/V 投影、softmax 输出、前网络(Feed-Forward Network,FFN)输入、归结输出和残差流(Refundal Stream) 隐藏维度`d`、序列长度 `L`、 lượng `B`n, mỗi tầng `12 * B * L * d`个浮点数.

Trong `d=8192, L=8192, B=1`Trong khi đó, có khoảng 8.05 tỷ đô la, BF16 dưới mỗi tầng khoảng 1.6 GB, 64 tầng mô hình kích hoạt khoảng 103 GB.`L^2`), cũng không có kế hoạch vào 张量并行的部分副本.

成本来自两面:BF16 权重加优化器状态可能装入80GB,但激活会使总量超限──梯度检查点(Gradient Checkpointing), còn được gọi là激活重计算(Activation Recomputation), là giải pháp tiêu chuẩn: bỏ đi phần lớn hoạt động, ngược thời gian làm lại và chuyển tiếp để phục hồi nó──代价 là FLOP bổ sung, lợi nhuận là giảm tỷ lệ trong lưu trữ theo kiểm tra điểm phân đoạn so với tổng số lớp.

朴素检查点每步增加约33% 前向FLOPs──若采用Korthikanti等人的智能选择进行选择性检查点(Selective Checkpointing), có thể thấp hơn 5% FLOP 开销节省 5 倍内存──配合FP8 矩阵乘法、FSDP 卸载和专家并行 MoE,这一点尤其重要:内存和费的计算都不负担浪起──

## 概念(The Concept)

### 反向实际需要什么(What Backward Actually Needs)

`output = layer(input)`❖ ngược lại nhu cầu `grad_input`和 `grad_params`, tính toán chúng cần:

- `input`, Lớp tính sử dụng nó tính toán`grad_params = input.T @ grad_output`
- 部分激活导数中量,ReLU/GELU/softmax 的导数取决于激活值──

前向自动在自动求导图(Autograd Graph) 中保存这些内容──每次`tensor.retain_grad()`, cũng như mỗi hoạt động cần nhập, tất cả sẽ giữ lại các trích dẫn.

### 朴素全量检查点(Naive Full Checkpointing)

Để mạng bị phá hủy`N`段──前向只保存各段的*输入*──反向需要中间量时,重新运行该段前向,将中间量重新物化(Rematerialization),再求导──

Ví dụ: 32 tầng Transformer 拆为 32 tầng, mỗi tầng 1 tầng.

- 内存:32 个层输入(小), đối với 32 *((
- 额外计算: mỗi giai đoạn nhiều lần tiến về phía trước, tổng tiến về phía trước FLOP tăng khoảng 33%; vì ngược tiến về phía trước là hai lần, bước tập luyện hoàn chỉnh từ 1 + 2 = 3 đơn vị biến thành 1 + 1 + 2 = 4 đơn vị.

Đây là Chen 等人 2016 năm nguyên thủy: mỗi `sqrt(L)`Lớp một điểm kiểm tra, cân bằng trong trí nhớ với tính toán.$L=64$时为 8 个检查点.

### 选择性检查点(Sự kiểm soát chọn lọc,Korthikanti 2022)

Các hoạt động khác nhau.`B*L*L*heads`,随序列长度*二次*增长;FFN 隐藏激活为 `B*L*4d`,线性增长──长序列下软max 占主导──

选择性检查点保留存储便宜的激活,如线性投影、残差, chỉ重算存储昂贵的注意力激活;; chỉ trả một số lượng nhỏ重算 FLOPs,就能省下$O(L^2)$Nội dung:

Megatron-Core sẽ thực hiện nó để chọn tính năng tích cực tính toán.

### 卸载(Offload)

Một giải pháp thay thế cho tính toán trọng là: chuyển hoạt động đến bộ xử lý trung ương giữa phía trước và phía ngược. Nó cần PCIe 带宽,空带宽 so với chi phí tái vật lý hóa đủ thuận lợi khi có lợi.

完全分片数据并行第二版(Full Sharded Data Parallel 2,FSDP2) sẽ được gỡ bỏ như một phần mềm gốc.

### 重计算成本模型 (đơn giản là mô hình chi phí tính toán lại)

Trong `L`层中每 `k`层设置朴素检查点, mỗi bước FLOPs 为:

```
flops_fwd_normal = L * f_layer
flops_bwd_normal = 2 * L * f_layer
flops_total_normal = 3 * L * f_layer

flops_fwd_ckpt = L * f_layer
flops_recompute = L * f_layer  # one extra forward per layer in the segment
flops_bwd_ckpt = 2 * L * f_layer
flops_total_ckpt = 4 * L * f_layer
overhead = 4 / 3 - 1 = 0.33 = 33%
```

选择性检查点只重算注意力内核(Kernel), không重算 toàn层:

```
flops_recompute_selective = L * f_attention ~= L * f_layer * 0.15
overhead_selective = (3 + 0.15) / 3 - 1 = 0.05 = 5%
```

### 内存节省模型(Mô hình tiết kiệm trí nhớ)

Mỗi tầng hoạt động`A``L`层总激活内存为 `L * A`

全量检查点(分段大小 1) chỉ lưu giữ `L * input_volume`, Standard Transformer 约为 `L * 1/10 A`, tiết kiệm `9 * L * A * 1/10`

Mỗi`k`层一个检查点:保存 `L/k * A`,加上当前活动段内 `k-1`层的激活──

Khi đó`k = sqrt(L)`,内存 và tính toán nặng đều theo`sqrt(L)`缩放, là cân bằng tốt nhất của các tầng chi phí cùng một lúc.

### 何时不做检查点 (Khi không đến điểm kiểm soát)

- 已在执行流水线阶段最内层,它们无论如何都必须完成──
- Nếu giai đoạn đầu tiên của các hệ thống tính toán, thì không có điểm kiểm tra nào.
- 已使用 FlashAttention 的注意力内核── Flash 已快速重算软max,额外层级检查点新增收益很少──

### 实现模式(Tình mẫu thực hiện)

1. **函数包装（Function Wrapper）：**用 `torch.utils.checkpoint.checkpoint(fn, input)`包装分段──PyTorch 只保存 `input`, nội dung khác đang ngược lại trọng lượng:.

2. **装饰器方式（Decorator-Based）：**Đánh dấu lớp để kiểm tra điểm, do huấn luyện viên quyết định bao bì bao bì trong quá trình sắp xếp.

3. **手动显式重算（Manual Explicit Recompute）：**tự编写反向传播,调用自定义 `recompute_forward`, dùng để lưu trữ của nhập nhập重复前向。

3⁄4 kết quả của chức năng giống nhau, bao bì là tiêu chuẩn sử dụng thông thường.

### Với TP / PP / FP8 的交互(Tương tác với TP / PP / FP8)

- **张量并行（Tensor Parallelism，TP）：**Đánh giá thời gian kiểm tra điểm nhập phải thu thập hoặc phân tán lại, cần phải xử lý chi phí giao thông.
- **流水线并行（Pipeline Parallelism，PP）：**Thông thường đối với các giai đoạn dòng nước, hãy đặt các điểm kiểm tra phía trước, để các thứ tự nhỏ được sử dụng nhiều lần để kích hoạt bộ nhớ.
- **FP8 重计算（FP8 Recompute）：**Trong thời gian tính toán mới, các nền tảng lịch sử phải phù hợp với các nền tảng ban đầu, nếu không, FP8 sẽ được thu nhỏ hơn.

```figure
activation-recompute
```

## 动手实现(Construit It)

### 步骤 1:分段玩具模型(Step 1: Một mô hình đồ chơi với các phân đoạn)

```python
import numpy as np


def linear_forward(x, w, b):
    return x @ w + b


def relu(x):
    return np.maximum(x, 0)


def layer_forward(x, w1, b1, w2, b2):
    h = relu(linear_forward(x, w1, b1))
    return linear_forward(h, w2, b2)


def model_forward(x, params):
    activations = [x]
    h = x
    for w1, b1, w2, b2 in params:
        h = layer_forward(h, w1, b1, w2, b2)
        activations.append(h)
    return h, activations
```

### 步骤 2: cần tất cả kích hoạt của đơn giản ngược向(Bước 2: Thâm phẳng trở lại cần tất cả các hoạt động)

```python
def model_backward(grad_output, activations, params):
    grads = [None] * len(params)
    g = grad_output
    for i in range(len(params) - 1, -1, -1):
        w1, b1, w2, b2 = params[i]
        x_in = activations[i]
        h_pre = linear_forward(x_in, w1, b1)
        h = relu(h_pre)
        gh = g @ w2.T
        gw2 = h.T @ g
        gb2 = g.sum(axis=0)
        g_pre = gh * (h_pre > 0)
        gx = g_pre @ w1.T
        gw1 = x_in.T @ g_pre
        gb1 = g_pre.sum(axis=0)
        grads[i] = (gw1, gb1, gw2, gb2)
        g = gx
    return g, grads
```

### 步骤 3: Mỗi k 层检查点的内存(Step 3: Checkpoint-Every-k Memory)

```python
def model_forward_checkpointed(x, params, k=4):
    saved_inputs = [x]
    h = x
    for i, (w1, b1, w2, b2) in enumerate(params):
        h = layer_forward(h, w1, b1, w2, b2)
        if (i + 1) % k == 0:
            saved_inputs.append(h)
    return h, saved_inputs


def model_backward_checkpointed(grad_output, saved_inputs, params, k=4):
    grads = [None] * len(params)
    g = grad_output
    segments = [(j * k, min((j + 1) * k, len(params))) for j in range(len(saved_inputs))]
    for seg_idx in range(len(saved_inputs) - 1, -1, -1):
        start, end = segments[seg_idx]
        if start >= end:
            continue
        x_in = saved_inputs[seg_idx]
        _, seg_acts = model_forward(x_in, params[start:end])
        g, seg_grads = model_backward(g, seg_acts, params[start:end])
        for j, gr in enumerate(seg_grads):
            grads[start + j] = gr
    return g, grads
```

### 步骤 4: Cost Model (Phát 4: Mô hình chi phí)

```python
def checkpoint_cost(n_layers, segment_size, flops_per_layer=1.0):
    fwd = n_layers * flops_per_layer
    recompute = n_layers * flops_per_layer
    bwd = 2 * n_layers * flops_per_layer
    return {
        "fwd": fwd,
        "recompute": recompute,
        "bwd": bwd,
        "total": fwd + recompute + bwd,
        "overhead_vs_no_ckpt": (fwd + recompute + bwd) / (fwd + bwd) - 1.0,
    }


def selective_checkpoint_cost(n_layers, attention_fraction=0.15,
                              flops_per_layer=1.0):
    fwd = n_layers * flops_per_layer
    recompute = n_layers * attention_fraction * flops_per_layer
    bwd = 2 * n_layers * flops_per_layer
    return {
        "fwd": fwd,
        "recompute": recompute,
        "bwd": bwd,
        "total": fwd + recompute + bwd,
        "overhead_vs_no_ckpt": (fwd + recompute + bwd) / (fwd + bwd) - 1.0,
    }
```

### 步骤 5:内存估算器(Step 5: Memory Estimator)

```python
def activation_memory_mb(n_layers, hidden=8192, seq=8192,
                        batch=1, bytes_per_value=2):
    per_layer = 12 * batch * seq * hidden * bytes_per_value
    return n_layers * per_layer / 1e6


def memory_after_checkpoint(n_layers, segment_size, hidden=8192,
                           seq=8192, batch=1, bytes_per_value=2):
    n_seg = max(1, n_layers // segment_size)
    saved = (n_seg + segment_size) * 1 * batch * seq * hidden * bytes_per_value
    return saved / 1e6
```

### 步骤 6: 最佳分段大小(Step 6: Size Segment tối ưu)

```python
def optimal_segment(n_layers):
    return int(round(np.sqrt(n_layers)))
```

### 步骤 7: chọn性检查点决策(Bước 7: Quyết định điểm kiểm soát chọn lọc)

```python
def should_recompute(layer_type, activation_bytes, recompute_flops_ratio):
    if layer_type == "attention" and activation_bytes > 100 * 1e6:
        return True
    if layer_type == "ffn" and activation_bytes > 500 * 1e6:
        return recompute_flops_ratio < 0.1
    return False
```

## 使用方法( Sử dụng nó)

- **torch.utils.checkpoint**- Có thể là:`from torch.utils.checkpoint import checkpoint`,PyTorch's standard packaging apparatus── gói hàm, chỉ lưu vào, ngược ngược thời gian tính toán──
- **Megatron-Core 激活重计算（Activation Recomputation）**:支持 `selective``full``block`模式, là tiêu chuẩn lựa chọn của đào tạo tiên phong từ năm 2024
- **FSDP2 卸载（Offload）**- Có thể là:`module.to_empty(device="cpu")`配合 FSDP2 của `offload_policy`, sẽ kích hoạt phân đoạn vào CPU, chứ không phải tính lại.
- **DeepSpeed ZeRO-Offload**:将优化器状态和激活卸载到CPU,补充检查点策略──

## 交付成果(Ship It)

本课产 出 `outputs/prompt-activation-recompute-policy.md`,提示词接收模型配置(层数、隐藏维度、序列长度、批量) và sẵn dùng GPU 内存,输出 từng tầng重计算策略(không có / chọn lọc / đầy đủ / tải) 👇

## 练习(Các bài tập)

1. 验证正确性──比较 `model_forward`+ `model_backward`(完整激活) với `model_forward_checkpointed`+ `model_backward_checkpointed`(分段) ◊ Các thành phần của thang độ phải giống nhau trong phạm vi độ chính xác của máy.

2. Sẽ phân đoạn lớn `k`Từ 1 扫描 đến `L`, vẽ FLOP 开销和内存曲线, tìm ra điểm quay

3. 实现选择性检查点:保存注意力模块输入,但不保存中间量── đối với 32 tầng mô hình của seq=8192, đo lường đối với toàn tầng kiểm tra điểm của FLOP 开销──

4. 增加卸载──将分段输入保存到模拟的CPU 缓冲区(独立列表)──按字节/时间测量PCIe 带宽, tìm thấy 卸载与重算的亏平衡点──

5. Đối với thực sự PyTorch Transformer  mở và đóng`torch.utils.checkpoint`Làm chuẩn bị thử nghiệm.`torch.cuda.max_memory_allocated`测内存,同时测每步时间──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 梯度检查点（Gradient Checkpointing） | “重做前向以省内存” | 只保存分段输入，反向重算中间量，得到梯度所需张量 |
| 激活重计算（Activation Recomputation） | “就是检查点” | 同一技术在高性能计算（High-Performance Computing，HPC）中的称呼 |
| 分段大小 k（Segment Size） | “每检查点多少层” | 一同丢弃并重新物化中间量的层数 |
| 选择性检查点（Selective Checkpointing） | “Korthikanti 的技巧” | 只重算存储昂贵的激活，如注意力 softmax，保留便宜的 |
| 全量检查点（Full Checkpointing） | “朴素版本” | 重算每段每层的中间量 |
| 块检查点（Block Checkpointing） | “粗粒度” | 对整个 Transformer 块设置检查点，粒度最大 |
| FLOP 开销（FLOP Overhead） | “计算税” | 每步额外 FLOPs = (recompute FLOPs) / (fwd + bwd FLOPs)；朴素为 33%，选择性为 5% |
| 激活卸载（Activation Offload） | “送到 CPU” | 前向到反向期间将激活转移到 CPU 内存，替代重计算 |
| sqrt-L 规则（sqrt-L Rule） | “经典最优值” | 各层成本相同时，最佳检查点间隔为 $\sqrt{L}$ 层 |
| 注意力 softmax 体积（Attention-Softmax Volume） | “O(L^2) 问题” | $L^2 \cdot \text{heads} \cdot \text{batch}$ 个浮点数，长上下文下主导激活内存 |

## 延伸阅读(Vì tiếp tục đọc)

- [Chen 等人，2016：以次线性内存成本训练深度网络](https://arxiv.org/abs/1604.06174): chính thức đề xuất gradiente checkpoint của bài luận ban đầu
- [Korthikanti 等人，2022：减少大型 Transformer 模型的激活重计算](https://arxiv.org/abs/2205.05198): chọn tính trọng tính và phân tích chi phí hình thức hóa.
- [Pudipeddi 等人，2020：使用新执行算法以恒定内存训练大型神经网络](https://arxiv.org/abs/2002.05645): Thông qua phương thức ngược lại tái vật lý hóa để thực hiện các thay thế của bộ nhớ cố định.
- [Ren 等人，2021：ZeRO-Offload，让十亿级模型训练普及](https://arxiv.org/abs/2101.06840): kích hoạt và tháo dỡ quy mô lớn
- [PyTorch torch.utils.checkpoint 文档](https://pytorch.org/docs/stable/checkpoint.html):标准应用程序接口(Application Programming Interface,API)
- [Megatron Bridge 激活重计算文档](https://docs.nvidia.com/nemo/megatron-bridge/latest/training/activation-recomputation.html)-- 选择性、全量和分块模式──
