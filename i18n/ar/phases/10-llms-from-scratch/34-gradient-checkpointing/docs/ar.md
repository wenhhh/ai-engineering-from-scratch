# 梯度检查点与激活重计算 (تحديد نقاط التفتيش والتنشيط)

> في 70B 参数、128K 上下文下, كل عملية                                                                                                                                                                                                                                                       

**Type:** Build
**Languages:** Python (with numpy, optional torch)
**Prerequisites:** 阶段 10 第 04 课（预训练 Mini-GPT）、阶段 10 第 05 课（扩展与分布式）
**Time:** 约 70 分钟

## مشكلة (المشكلة)

訓練                                                                                                                                                                                                                                                              `d`、序列长度 `L`、 الكمية `B`كل طبقة`12 * B * L * d`个浮点数──

في`d=8192, L=8192, B=1`时,有约8.05亿(805M) 个值,BF16 下每层约1.6GB,64层模型激活约103GB──这还没有乘小批量大小,没有加重注意软max 中间量(每头`L^2`), لا تنظر أيضا في جزء من حجم الموازاة.

تم تحديد النقاط المختلفة من:BF16  الحالة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة المثقلة

朴素检查点每步增加约 33% 前向FLOPs──若采用Korthikanti等人的智能选择进行选择性检查点(Selective Checkpointing), يمكن أن تكون أقل من 5% من FLOP 开销节省 5 倍内存──配合FP8 矩阵乘法、FSDP 卸载和专家并行 MoE, هذا الأمر مهم بشكل خاص:内存和费的计算都不起负担浪浪──

## مفهوم (المفهوم)

### 反向实际需要什么(ما يحتاجه الخلف في الواقع)

`output = layer(input)` في المقابل`grad_input`和 `grad_params`، كمهمة:

- `input`، وطبقة حاسوبية`grad_params = input.T @ grad_output`.
- 部分激活导数中量,ReLU/GELU/softmax 的导数依赖激活值──

قبل أن تتحرك في تحركات التلفزيونية`tensor.retain_grad()`وكل عملية تحتاج إلى إدخال، سوف تحتفظ بالعنوان

### 朴素全量检查点(سواء التفتيش الكامل)

سوف تتم تفكيك الشبكة`N`段──前向 فقط حفظ كل المراحل*输入*──反向需要中间量时,重新运行该段前向,将中间量重新物化(Rematerialization),再求导──

على سبيل المثال: 32 طبقة المحول 拆为 32 段,每段 1 层──

- 内存:32 个层输入(小),对比 32 *(每层激活量)
- 额外计算: في كل فصل مرة أخرى إلى الأمام، مجموع المواجهات إلى الأمام ارتفع حوالي 33%؛ نظراً إلى أن المواجهة إلى الأمام تضاعف مرتين، فإن خطوة التدريب الكاملة تتغير من 1 + 2 = 3 وحدة إلى 1 + 1 + 2 = 4 وحدة.

هذا هو Chen 等人 2016 سنة الأساسية:`sqrt(L)`層一检查点,平衡内存与计算──$L=64$时为 8 个检查点.

### 选择性检查点(تعيين المراقبة، كورثيكانتي 2022)

تكلفة تنشيط مختلفة.`B*L*L*heads`,随序列长度*二次*增长;FFN 隐藏激活为 `B*L*4d`, , 线性增长──长序列下软max 占主导──

选择性检查点保留存储便宜的激活,如线性投影、残差,只重算存储昂贵的注意力激活;;只支付少量重算FLOPs,就能省下$O(L^2)$.إلى الحفظ

سيتم تنفيذها لـ اختيارية تنشيط الاحتسابات‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

### 卸载(Offload)

البديل للحساب الزمني هو: في المقابل والعكس بين المقبل والمرور إرسال التشغيل إلى المعالجة المركزية (الوحدة المركزية للمعالجة، وحدة المعالجة المركزية) النخبة.

完全分片数据并行第二版(Full Sharded Data Parallel 2,FSDP2) سيتم إزالتها كمنطقة أساسية.

### 重计算成本模型(تعديل نموذج التكلفة)

في`L`层中每 `k`层设置朴素检查点,每步FLOPs 为:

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

选择性检查点 فقط重算注意力内核(Kernel) ، لا重算整层:

```
flops_recompute_selective = L * f_attention ~= L * f_layer * 0.15
overhead_selective = (3 + 0.15) / 3 - 1 = 0.05 = 5%
```

### نموذج الحفاظ على الذاكرة)

كل مستوى من الحركات`A`.`L`层总激活内存为 `L * A`.

                                                                                                                                                                                                                                                              `L * input_volume`, Standard Transformer 约为 `L * 1/10 A`, الحفاظ على القانون`9 * L * A * 1/10`.

كل`k`层一个检查点: حفظ `L/k * A`,加上 `k-1`層的激活──

عندما`k = sqrt(L)`, الحفظ والتكلفة الثقيلة`sqrt(L)`缩放,是各层成本相同时的最佳权衡──

### 何时不做检查点 ((عندما لا تذهب إلى نقطة المراقبة)

- في مرحلة التدفق على المياه، يجب أن يتم إنجازها على أي حال.
- إذا كان المرحلة الأولى من المرحلة الرئيسية هي الحساب، فإنها لا تعمل على نقطة الاختبار.
- 已使用FlashAttention的注意力内核──Flash 已快速重算软max,额外层级检查点新增收益很少──

### 实现模式(أنماط التنفيذ)

1. **函数包装（Function Wrapper）：**استخدام`torch.utils.checkpoint.checkpoint(fn, input)`الحزمة المعدنية`input`,المحتويات الأخرى في المقابل

2. **装饰器方式（Decorator-Based）：**وضع علامة على الصفحة للتحقق من النقاط، ويقرر المدربون في التصميم ما هي المكونات التي يتم تعبئةها.

3. **手动显式重算（Manual Explicit Recompute）：**أنفسنا نكتب ضد التنشر،调用自定义 `recompute_forward`, باستخدام حفظ النقل

نتيجة نفسها، المعدات المعبأة هي القانون المعتاد.

### مع TP / PP / FP8

- **张量并行（Tensor Parallelism，TP）：**يجب جمع أو إعادة توزيع نقاط المراقبة عند إدخالها، ويتطلب معالجة تكاليف الاتصالات.
- **流水线并行（Pipeline Parallelism，PP）：**عادة على كل مرحلة من مراحل التدفقات المائية، والتي تسمح للترتيبات المتكررة.
- **FP8 重计算（FP8 Recompute）：**يجب أن يتوافق التاريخ مع الأصل السابق، وإلا فإن البرنامج الأولي الثامن يُكثر من التنقل.

```figure
activation-recompute
```

## 动手实现(بنيها)

### 步骤 1:分段玩具模型(خطوة 1: نموذج لعبة مع قطع)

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

### الخطوة الثانية: تحتاج إلى جميع التفعيلات البسيطة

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

### الخطوة 3: كل خطوة من النقاط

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

### 步骤 4: نموذج التكلفة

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

### 步骤 5:内存估算器(خطوة 5: مقياس الذاكرة)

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

### 步骤 6:最佳分段大小(خطوة 6: حجم القطاع المثالي)

```python
def optimal_segment(n_layers):
    return int(round(np.sqrt(n_layers)))
```

### الخطوة 7: اختيارية اختبار نقطة قرار

```python
def should_recompute(layer_type, activation_bytes, recompute_flops_ratio):
    if layer_type == "attention" and activation_bytes > 100 * 1e6:
        return True
    if layer_type == "ffn" and activation_bytes > 500 * 1e6:
        return recompute_flops_ratio < 0.1
    return False
```

## استخدامها)

- **torch.utils.checkpoint**:`from torch.utils.checkpoint import checkpoint`,PyTorch's standard packaging apparatus── غلاف الملفات، فقط حفظ الإدخال، في المقابل
- **Megatron-Core 激活重计算（Activation Recomputation）**:支持 `selective`.`full`.`block`模式, هي معيار اختيار للتدريب على الطريق الأول من عام 2024
- **FSDP2 卸载（Offload）**:`module.to_empty(device="cpu")`配合 FSDP2 `offload_policy`, سوف تقوم بتشغيل الجزء إلى CPU , وليس الاحتساب
- **DeepSpeed ZeRO-Offload**:将优化器状态和激活卸载到CPU,补充检查点策略──

## 交付成果(شحن ذلك)

本课产出 `outputs/prompt-activation-recompute-policy.md`,提示词接收模型配置(层数、隐藏维度、序列长度、批量) و GPU可用内存,输出层次重计算策略(没有 /选择性 /满载/脱载) 👇

## 练习(تمارين)

1. 验证正确性。比较 `model_forward`+ `model_backward`(完整激活) مع `model_forward_checkpointed`+ `model_backward_checkpointed`(分段)  يجب أن يكون الدرجة المحددة على حد سواء في حد دقة الجهاز

2. ستفصل`k`من 1  مسح إلى `L`, رسم FLOP 开销和内存曲线, تحديد نقطة التحول

3. 实现选择性检查点: حفظ الاهتمام 模块输入,但不保存中间量──对 seq=8192 的 32层模型,测量对整层检查点的 FLOP 开销──

4. 增加卸载──将分段输入保存到模拟的CPU 缓冲区(独立列表)──按字节/时间测量PCIe 带宽,找到卸载与重算的亏平衡点──

5. لتحويل مصابيح بيتورش الحقيقية`torch.utils.checkpoint`القيام بتجربة`torch.cuda.max_memory_allocated`测内存,同时测每步时间──

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [Chen 等人，2016：以次线性内存成本训练深度网络](https://arxiv.org/abs/1604.06174): رسمياً طرحت درجة الاختبار
- [Korthikanti 等人，2022：减少大型 Transformer 模型的激活重计算](https://arxiv.org/abs/2205.05198): اختيارية حسابات ثقيلة وتحليل التكلفة المشكلية
- [Pudipeddi 等人，2020：使用新执行算法以恒定内存训练大型神经网络](https://arxiv.org/abs/2002.05645): من خلال الوضع المُعادِل لإعادة التَمَتُّع لتحقيق البدائل لـ الحِمْدَ الحُدّيد
- [Ren 等人，2021：ZeRO-Offload，让十亿级模型训练普及](https://arxiv.org/abs/2101.06840): تحميل الحمولة الكبيرة
- [PyTorch torch.utils.checkpoint 文档](https://pytorch.org/docs/stable/checkpoint.html):标准应用程序接口(تواصل برمجة التطبيقات،API)
- [Megatron Bridge 激活重计算文档](https://docs.nvidia.com/nemo/megatron-bridge/latest/training/activation-recomputation.html)-- 选择性、全量和分块模式──
