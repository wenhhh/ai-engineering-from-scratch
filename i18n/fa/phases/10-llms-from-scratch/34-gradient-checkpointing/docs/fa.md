# 梯度检查点与激活重计算 (در نظر گرفتن درجه بندی و بازتولید فعال سازی)

> در 70B 参数、128K 上下文下, هر فرآیند                                                                                                                                                                                                                                                       

**Type:** Build
**Languages:** Python (with numpy, optional torch)
**Prerequisites:** 阶段 10 第 04 课（预训练 Mini-GPT）、阶段 10 第 05 课（扩展与分布式）
**Time:** 约 70 分钟

## 问题(مشکل)

训练 时,每层都保存反向导所需的各操作输入:注意力输入、Q/K/V 投影、软max 输出、前网络(Feed-Forward Network,FFN)输入、归结输出和残差流(残留流) ・隐藏维度`d`、序列长度 `L`、بزرگ`B`هر طبقه و هر طبقه`12 * B * L * d`个浮点数――

در`d=8192, L=8192, B=1`时, حدود 8.05 亿(805M) ارزش,BF16 下每层约1.6 GB,64 层模型激活约103 GB──`L^2`), همچنین نمی شود به عنوان یک بخش از حجم همکار

成本来自两面:BF16 权重加优化器状态可能装入80GB,但激活会使总量超限――梯度检查点(Gradient Checkpointing),又称激活重计算(Activation Recomputation),是标准解决方案: رها کردن بیشتر فعال,反向期间重复前向恢复――代价是额外FLOPs,收益是内存按检查点分段数对总层数比例下降.

朴素检查点每步增加约 33% 前向FLOPs──若采用Korthikanti等人的智能选择进行选择性检查点(Selective Checkpointing), می تواند کمتر از 5% FLOP 开销节省 5 倍内存──配合FP8 矩阵乘法、FSDP 卸载和专家并行 MoE,这一点特别重要:内存和费的计算都不起负担──

## مفهوم

### برعکس به نیاز واقعی چیزی

`output = layer(input)` برعکس نیاز`grad_input`و`grad_params`، بهشون نیاز دارم:

- `input`، خطی با آن محاسبه می شود`grad_params = input.T @ grad_output`
- 部分激活导数中量,ReLU/GELU/softmax 的导数 بستگی به ارزش فعال دارد.

پیش رو به خودتون در خودتون جستجو کنید`tensor.retain_grad()`، و هر عملی که نیاز به وارد کردن داره،

### 朴素全量检查点(سرکش کامل ساده)

شبکه رو از هم جدا ميکني`N`段──前向 فقط حفظ هر بخش از*输入*──反向需要中间量时,重新运行该段前向,将中间量重新物化(Rematerialization),再求导──

مثلا: 32 لایه ترانسفورمر را به 32 لایه تقسیم کنید، هر لایه 1 لایه

- 内存:32 个层输入(小),对比对比 32 *((每层激活量)
- 额外计算: هر段多一次前向,总前向FLOPs 约增加 33%;由于反向是前向两倍, کامل تمرین مرحله از 1 + 2 = 3 واحد به 1 + 1 + 2 = 4 واحد.

این روش اصلی چن و دیگران در سال 2016 بود: هر`sqrt(L)`层一个检查点,平衡内存与计算――$L=64$时为8 个检查点

### 选择性检查点(بازاریابی انتخابی،کورتیکانتی 2022)

هزینه های مختلف فعال سازی متفاوت است.`B*L*L*heads`,随序列长度*二次*增长;FFN 隐藏激活为 `B*L*4d`,线性增长――长序列下软max 占主导――

选择性检查点保留存储便宜的激活,如线性投影、残差,只重算存储昂贵的注意力激活;;只支付少量重算FLOPs,就能省下$O(L^2)$.

میگاترون کور به طور کلی به عنوان یک انتخاب فعال می شود.

### 卸载(Offload)

جایگزین وزن محاسبه این است: در میان پیش و عقب، فعال کردن را به پردازنده مرکزی منتقل کنید.

完全分片数据并行第二版(Full Sharded Data Parallel 2,FSDP2) به عنوان یک گزینه اصلی برداشته خواهد شد。 وقتی GPU受内存限制、CPU-GPU 传输仍有余量时,卸载很有效。

### 重计算成本模型(نموذج هزینه های بازرس)

در`L`层中每 `k`层设置朴素检查点,每步FLOPs 为:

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

选择性检查点 فقط重算注意力内核(Kernel) ، نه重算全层:

```
flops_recompute_selective = L * f_attention ~= L * f_layer * 0.15
overhead_selective = (3 + 0.15) / 3 - 1 = 0.05 = 5%
```

### 内存节省模型(نموذج ذخیره سازی حافظه)

هر سطح فعاليت`A``L`层总激活内存为 `L * A`

                                                                                                                                                                                                                                                              `L * input_volume`, استاندارد ترانسفورمتر 约为 `L * 1/10 A`، حفظ و نگهداری`9 * L * A * 1/10`

هر`k`层一个检查点:保存 `L/k * A`,加上当前活动段内 `k-1`. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .

وقتی`k = sqrt(L)`,内存 و هزینه های محاسبه مجدد`sqrt(L)`缩放، بهترین وزن در هر سطح هزینه در یک زمان است.

### 何时不做检查点 ((وقتی به نقطه بازرسی نمیرسیم)

- در مرحله اجرا شده در داخل ترین سطح، آنها هر چند باید انجام شود.
- اگر اولین مرحله اصلی محاسبه شود، در آن زمان نمی توان بررسی را انجام داد.
- 已使用 FlashAttention 的注意力内核── Flash 已快速重算软max,额外层级检查点新增收益很少──

### 实现模式(نمونه های پیاده سازی)

1. **函数包装（Function Wrapper）：**استفاده کن`torch.utils.checkpoint.checkpoint(fn, input)`包装分段──PyTorch فقط نگه دار`input`, سایر مطالب در حال تعویض

2. **装饰器方式（Decorator-Based）：**برای مشخص کردن لایه ها برای بررسی، توسط مربی در هنگام تنظیم تصمیم می گیرد که کدام بخش بسته بندی شود.

3. **手动显式重算（Manual Explicit Recompute）：**خود编写反向传播,调用自定义 `recompute_forward`, با استفاده از حفظ کردن输入重复前向。

سه بعدی: کاراکترهای بسته بندی

### با TP / PP / FP8 تعاملات

- **张量并行（Tensor Parallelism，TP）：**در زمان ترازو، نکات بازرسی ورودی باید جمع آوری یا دوباره توزیع شوند، نیاز به پردازش هزینه های ارتباطی دارد.
- **流水线并行（Pipeline Parallelism，PP）：**معمولاً برای هر مرحله از جریان های آب، نقطه چک تنظیمات پیش رو، اجازه دهید که قسمت های کوچک تکرار شده از آن استفاده کنند.
- **FP8 重计算（FP8 Recompute）：**در زمان محاسبه جدید، تاریخ باید با پیش روانه اولیه مطابقت داشته باشد، در غیر این صورت FP8 缩放漂移――多数框架会保存缩放快照――

```figure
activation-recompute
```

## 动手实现(بنیادش کنید)

### 步骤 1:分段玩具模型( مرحله 1: یک مدل اسباب بازی با بخش ها)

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

### مرحله 2: نیاز به تمام فعال کردن ساده برعکس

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

### مرحله 3: هر مرحله از چک چک نقطه از内存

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

### 步骤 4: مدل هزینه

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

### 步骤 5:内存估算器(پای 5: حافظه تخمین دهنده)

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

### 步骤 6: بهترین分段大小(پای قدم 6: اندازه بهینه بخش)

```python
def optimal_segment(n_layers):
    return int(round(np.sqrt(n_layers)))
```

### 步骤 7:选择性检查点决策(پایۀ 7: تصمیم گیری انتخابی در نقطه بازرسی)

```python
def should_recompute(layer_type, activation_bytes, recompute_flops_ratio):
    if layer_type == "attention" and activation_bytes > 100 * 1e6:
        return True
    if layer_type == "ffn" and activation_bytes > 500 * 1e6:
        return recompute_flops_ratio < 0.1
    return False
```

## استفاده کنید

- **torch.utils.checkpoint**:`from torch.utils.checkpoint import checkpoint`,پی تورچ's standard packaging器── بسته بندی تابع, فقط ذخیره کردن输入,反向时重算──
- **Megatron-Core 激活重计算（Activation Recomputation）**: حمایت`selective``full``block`模式, ️ یک انتخاب استاندارد برای آموزش پیشرو در سال 2024 است.
- **FSDP2 卸载（Offload）**:`module.to_empty(device="cpu")`配合 FSDP2 `offload_policy`, به CPU فعال ميکنه نه دوباره حساب ميکنه
- **DeepSpeed ZeRO-Offload**:将优化器状态和激活卸载到CPU,补充检查点策略──

## 交付成果(باده اش)

本课产 出 `outputs/prompt-activation-recompute-policy.md`,提示词接收模型配置(层数、隐藏维度、序列长度、批量) و قابل استفاده GPU 内存,输出逐层重计算策略(هیچ / انتخابی / کامل / تخفیف)

## تمرینات

1. 验证正确性―比较`model_forward`+ `model_backward`(完整激活) با`model_forward_checkpointed`+ `model_backward_checkpointed`(分段) ◊ درجه ی دگرگونی باید در محدوده دقیق دستگاه یکسان باشد.

2. . جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا جدا`k`از 1 扫描 تا `L`, نقشه FLOP 开销和内存曲线 , پیدا کردن نقطه ی تغییر

3. 实现选择性检查点:保存注意力模块输入,但不保存中间量──对 seq=8192 32层模型,测量对整层检查点的 FLOP 开销──

4. 增加卸载──将分段输入保存到模拟的CPU 缓冲区(独立列表)──按字节/时间测量PCIe 带宽,找到卸载与重算的亏平衡点──

5. برای ترانسفورماتور واقعی PyTorch  افتتاح و بسته شدن`torch.utils.checkpoint`انجام دادن آزمون آماده`torch.cuda.max_memory_allocated`测内存,同时测每步时间──

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [Chen 等人，2016：以次线性内存成本训练深度网络](https://arxiv.org/abs/1604.06174): رسمی ارائه درجه چک نقطه
- [Korthikanti 等人，2022：减少大型 Transformer 模型的激活重计算](https://arxiv.org/abs/2205.05198): انتخابی وزن محاسبه و شکل گیری هزینه تجزیه و تحلیل
- [Pudipeddi 等人，2020：使用新执行算法以恒定内存训练大型神经网络](https://arxiv.org/abs/2002.05645): از طریق مدل بازتویجی کردن به منظور تحقق جایگزین های حافظه ثابت
- [Ren 等人，2021：ZeRO-Offload，让十亿级模型训练普及](https://arxiv.org/abs/2101.06840):: لشتات بزرگ
- [PyTorch torch.utils.checkpoint 文档](https://pytorch.org/docs/stable/checkpoint.html): استاندارد اپلیکیشن接口(برنامه نویسی برنامه نویسی،API)
- [Megatron Bridge 激活重计算文档](https://docs.nvidia.com/nemo/megatron-bridge/latest/training/activation-recomputation.html)-- 选择性、全量和分块模式──
