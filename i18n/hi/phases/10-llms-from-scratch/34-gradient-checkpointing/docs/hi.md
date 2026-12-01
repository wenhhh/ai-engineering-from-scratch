# 梯度检查点与激活重计算 (ग्रेडिएंट चेकपोइंटिंग और सक्रियण पुनः गणना)

> प्रतिवर्तन प्रसारण) प्रतिवर्तन सक्रियण (बैकप्रपॉग) प्रतिवर्तन सक्रियण (बैकप्रपॉग) प्रतिवर्तन सक्रियण (बैकप्रपॉग) प्रतिवर्तन सक्रियण (बैकप्रपॉग) प्रतिवर्तन सक्रियण (बैकप्रपॉग) प्रतिवर्तन सक्रियण (बैकप्रपॉग) प्रतिवर्तन सक्रियण (बैकप्रपॉग) प्रतिवर्तन सक्रियण (बैकप्रपॉग) प्रतिवर्तन सक्रियण (बैकप्रपॉग) प्रतिवर्तन सक्रियण (बैकप्रपॉग) प्रतिवर्तन सक्रियण (बैकप्रपॉग) प्रतिवर्तन सक्रियण (बैकप्रपॉग) प्रतिवर्तन सक्रियण (बैकप्रपॉग) प्रतिवर्तन) प्रतिवर्तन सक्रियण (बैकप्रपॉग) प्रतिवर्तन) प्रतिवर्तन (बैकप्रवर्तन) प्रतिवर्तन) प्रतिवर्तन (बैकप्रवर्तन) प्रतिवर्तन) प्रतिवर्तन (बैकप्रवर्तन) प्रतिवर्तन) प्रतिवर्तन (बैकप्रवर्तन) प्रतिवर्तन) प्रतिवर्तन) प्रतिवर्तन (बैकप्रवर्तन) प्रतिवर्तन) प्रतिवर्तन) प्रतिवर्तन (बैकप्रवर्तन) प्रतिवर्तन) प्रतिवर्तन) प्रतिवर्तन (बैकप्रवर्तन) प्रतिवर्तन) प्रतिवर्तन (बैकवर्तन) प्रतिवर्तन) प्रतिवर्तन) प्रतिवर्तन (बैकवर्तन) प्रतिवर्तन) प्रतिवर्तन) प्रतिवर्तन (बैकवर्तन) प्रतिवर्तन) प्रतिवर्तन (बैकवर्तन) प्रतिवर्तन) प्रतिवर्तन) प्रतिवर्तन (बृणणणणणणणणणणणणणणणणणण) प्रतिवर्णणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणणण

**Type:** Build
**Languages:** Python (with numpy, optional torch)
**Prerequisites:** 阶段 10 第 04 课（预训练 Mini-GPT）、阶段 10 第 05 课（扩展与分布式）
**Time:** 约 70 分钟

## 问题(प्रश्न)

 प्रशिक्षण ट्रांसफार्मर 时, प्रत्येक स्तर में प्रतिवर्ती मांग के लिए आवश्यक प्रत्येक ऑपरेशन का संरक्षण किया जाता है`d`、序列长度 `L`、 मात्रा `B`                                                                                                                                                                                                                                                              `12 * B * L * d`个浮点数──

`d=8192, L=8192, B=1`时, लगभग 8.05 亿(805M) 个值,BF16 下每层约1.6 GB,64 层模型激活约103 GB──这还没有乘微批量大小,没有加重软max 中间量(每头`L^2`), न ही चान मात्रा के साथ-साथ भागों में भाग लेने की योजना बनाई गई है।

                                                                                                                                                                                                                                                              

朴素检查点每步增加约33% 前向FLOPs──若采用科尔蒂坎蒂等人的智能选择进行选择性检查点(选择性检查点), 5% से कम का FLOP 开销节省 5 倍内存──配合FP8 矩阵乘法、FSDP 卸载和专家并行 MoE, यह विशेष रूप से महत्वपूर्ण हैः内存和费的计算都不起负担――

## 概念(कन्सेप्ट)

### 反向实际需要什么(क्या वास्तव में पीछे की जरूरत है)

`output = layer(input)` विपरीत आवश्यकता `grad_input`和 `grad_params`, उन्हें गणना करने की आवश्यकता हैः

- `input`, लाइनर लेयर इसे गणना `grad_params = input.T @ grad_output`
- 部分 सक्रिय导数中量,ReLU/GELU/softmax के导数 पर निर्भर सक्रिय मूल्य

पूर्ववर्ती स्वचालित में स्वचालित खोज निर्देश चित्र (अटोग्राफ)`tensor.retain_grad()`, तथा प्रत्येक आवश्यकताओं के लिए एक ऑपरेशन, हम उद्धरण को बनाए रखेंगे

### 朴素全量检查点(नहीं पूरा चेकपोइंटिंग)

नेटवर्क को तोड़ने के लिए`N`段──前向 केवल प्रत्येक खंड के*输入*──反向需要中量时,重新运行该段前向,将中量重新物化(Rematerialization),再求导──

उदाहरण के लिए, 32 层 ट्रांसफार्मर 拆为 32 段,每段 1 层──

- 内存:32 个层输入(小),对比对比 32 *(每层激活量)
- 额外计算: प्रति段多一次前向,总前向 FLOPs 约增加 33%;由于反向是前向两倍, पूर्ण प्रशिक्षण चरण 1 + 2 = 3 单位变为 1 + 1 + 2 = 4 单位──

यह Chen 等人 का 2016 का मूल तरीका हैः प्रति `sqrt(L)`层一个检查点,内存与计算的平衡.$L=64$时为8 个检查点──

### 选择性检查点(निर्णयात्मक चेकपोइंटिंग,कोर्टिकान्टी 2022)

विभिन्न सक्रियण लागतें भिन्न हैं। ध्यान softmax 输出大小为 `B*L*L*heads`, क्रम लम्बाई* द्वितीय* वृद्धि;FFN 隐藏激活为 `B*L*4d`,线性增长──长序列下软max 占主导──

选择性检查点保留储存便宜的激活,如线性投影、残差, केवल重算储存昂贵的注意力激活―― केवल FLOPs का कम मात्रा में重算 भुगतान करें,就能省下$O(L^2)$内存

मेगाट्रॉन कोर ने इसे चुनावी रूप से सक्रिय करने के लिए अपनाया है।

### 卸载(ऑफलोड)

भार गणना का वैकल्पिक उपाय यह हैः पूर्ववर्ती और विपरीतवर्ती के बीच केंद्रीय प्रसंस्करण इकाई (CPU) में सक्रियण भेजें।

完全分片数据并行第二版(पूर्ण रूप से Sharded Data Parallel 2,FSDP2) को मूल जीवन के रूप में उतार दिया जाएगा── जब GPU को内存 सीमाएँ प्राप्त हों、CPU-GPU 传输 अभी भी अवशेष है, तो उतारना बहुत प्रभावी है──

### 重计算成本模型(रिकंप्यूटिंग कॉस्ट मॉडल)

`L`层中每 `k`层设置朴素检查点, प्रत्येक चरण FLOPs 为:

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

选择性检查点只重算注意力内核(Kernel),重算全层:

```
flops_recompute_selective = L * f_attention ~= L * f_layer * 0.15
overhead_selective = (3 + 0.15) / 3 - 1 = 0.05 = 5%
```

### 内存节省模型(मेमोरी बचत मॉडल)

प्रत्येक स्तर सक्रिय मात्रा के लिए`A``L`层总激活内存为 `L * A`

全量检查点(分段大小 1) केवल सहेजें `L * input_volume`, मानक ट्रांसफार्मर 约为 `L * 1/10 A`, बचत `9 * L * A * 1/10`

प्रत्येक`k`层一个检查点:保存 `L/k * A`,加上当前活动段内 `k-1`層的激活──

`k = sqrt(L)`,内存 एवं重计算 लागत सभी साथ हैं`sqrt(L)`缩放, ️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️

### 何時不做检查点 (जब चेकपॉइंट नहीं जाता)

- प्रवाह लाइन के चरण के भीतर से चरणों में, जो भी हो, उन्हें पूरा करना होगा
- यदि प्रथम स्तरीय प्रमुख चरण गणना, तो उसके लिए नहीं किया जा रहा जांच बिंदु; ट्रांसफार्मर मध्य कम देखना.
- 已使用FlashAttention的注意力内核──Flash 已快速重算软max,额外层级检查点新增收益很少──

### 实现模式(अनुपादन पैटर्न)

1. **函数包装（Function Wrapper）：**उपयोग `torch.utils.checkpoint.checkpoint(fn, input)`包装分段──PyTorch 只保存 `input`, अन्य सामग्री विपरीत दिशा में है।

2. **装饰器方式（Decorator-Based）：**लेयर को जाँच योग्य अंकन के लिए चिह्नित करना, प्रशिक्षक द्वारा तैनाती के दौरान तय किया जाता है कि कौन से भाग पैक किए जाते हैं।

3. **手动显式重算（Manual Explicit Recompute）：**स्वयं编写反向传播,调用自定义 `recompute_forward`, using保存的输入重复前向──

तीनों कार्य समान हैं, पैकेजिंग यंत्र मानक उपयोग विधि है।

### टीपी / पीपी / एफपी8 के साथ बातचीत

- **张量并行（Tensor Parallelism，TP）：**पुनः गणना के समय चेक पॉइंट इनपुट को इकट्ठा या फिर से वितरित करना होगा, संचार लागत को संसाधित करने की आवश्यकता होगी।
- **流水线并行（Pipeline Parallelism，PP）：**सामान्यतः प्रत्येक धारा के चरण के पूर्ववर्ती सेटिंग चेकपॉइंट पर, अनुक्रम के क्रम में सक्रियण में उपयोग की जाने वाली संख्याओं को दोहराएं।
- **FP8 重计算（FP8 Recompute）：**भारगणना के दौरान अद्यतन का इतिहास मूल पूर्व की ओर से संगत होना चाहिए, अन्यथा एफपी8 缩放漂移──多数框架会保存缩放快照──

```figure
activation-recompute
```

## 动手实现(यह निर्माण)

### 步骤 1:分段玩具模型(चरण 1: एक खिलौना मॉडल सेगमेंट्स के साथ)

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

### 步骤 2: जरूरत है सभी सक्रियण की सरल उलट向(चरण 2: साफ़ करना सभी सक्रियण की जरूरत है)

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

### 步骤 3: प्रत्येक k 层检查点的内存(चरण 3: चेकपॉइंट-प्रत्येक-k मेमोरी)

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

### 步骤 4: लागत मॉडल(चरण 4: लागत मॉडल)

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

### 步骤 5:内存估算器(चरण 5: स्मृति अनुमानक)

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

### 步骤 6: सर्वोत्तम分段大小(चरण 6: इष्टतम खंड आकार)

```python
def optimal_segment(n_layers):
    return int(round(np.sqrt(n_layers)))
```

### 步骤 7:选择性检查点决策(चरण 7: चयनात्मक चेकपॉइंट निर्णय)

```python
def should_recompute(layer_type, activation_bytes, recompute_flops_ratio):
    if layer_type == "attention" and activation_bytes > 100 * 1e6:
        return True
    if layer_type == "ffn" and activation_bytes > 500 * 1e6:
        return recompute_flops_ratio < 0.1
    return False
```

## उपयोग विधि (उपयोग करें)

- **torch.utils.checkpoint**:`from torch.utils.checkpoint import checkpoint`,PyTorch का मानक पैकेजिंग यंत्र── पैकेजिंग फ़ंक्शन, केवल सहेजें输入,反向时重算──
- **Megatron-Core 激活重计算（Activation Recomputation）**: समर्थन `selective``full``block`模式, is 2024 से आगे की प्रशिक्षण के मानक विकल्प
- **FSDP2 卸载（Offload）**:`module.to_empty(device="cpu")`配合 FSDP2 का `offload_policy`, CPU में भागों को सक्रिय करेगा, और नहीं पुनः गणना करेगा
- **DeepSpeed ZeRO-Offload**:将优化器状态和激活卸载到CPU,补充检查点策略──

## 交付成果(जहाज यह)

本课产 出 `outputs/prompt-activation-recompute-policy.md`,提示词接收模型配置(层数、隐藏维度、序列长度、批量) तथा उपलब्ध GPU内存,输出逐层重计算策略(नहीं / चयनात्मक / पूर्ण / अपलोड) 👇

## 练习(अनुশীলन)

1. 验证正确性──比较 `model_forward`+ `model_backward`(完整激活)`model_forward_checkpointed`+ `model_backward_checkpointed`(分段) ️ तत्वों की तरंगें मशीन की सटीकता के दायरे में समान होनी चाहिए

2. 分段大小 `k`से 1 扫描 तक `L`, FLOP 开销和内存曲线, खोजें

3. 实现选择性检查点:保存注意力模块输入,但不保存中间量──对 seq=8192 के 32 परत मॉडल,测量对整层检查点的 FLOP 开销──

4. 增加卸载──将分段输入保存到模拟的CPU 缓冲区(独立列表)──按字节/时间测量PCIe 带宽,找到卸载与重算的亏平衡点──

5. वास्तविक PyTorch ट्रांसफार्मर के लिए  चालू और बंद `torch.utils.checkpoint`             `torch.cuda.max_memory_allocated`测内存,同时测每步时间──

## 关键术语(की शर्तें)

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

## 延伸阅读( आगे पढ़ना)

- [Chen 等人，2016：以次线性内存成本训练深度网络](https://arxiv.org/abs/1604.06174): औपचारिक रूप से प्रस्तावित梯度检查点 के मूल निबंध
- [Korthikanti 等人，2022：减少大型 Transformer 模型的激活重计算](https://arxiv.org/abs/2205.05198): चयनात्मक भार गणना तथा औपचारिक लागत विश्लेषण
- [Pudipeddi 等人，2020：使用新执行算法以恒定内存训练大型神经网络](https://arxiv.org/abs/2002.05645): प्रतिवर्ती मोड के माध्यम से पुनः वस्तुगतकरण के माध्यम से निरंतर内存 के प्रतिस्थापन को प्राप्त करना।
- [Ren 等人，2021：ZeRO-Offload，让十亿级模型训练普及](https://arxiv.org/abs/2101.06840): बड़े पैमाने पर सक्रिय ढोना
- [PyTorch torch.utils.checkpoint 文档](https://pytorch.org/docs/stable/checkpoint.html): मानक अनुप्रयोग接口(अनुप्रयोग प्रोग्रामिंग इंटरफ़ेस,API)
- [Megatron Bridge 激活重计算文档](https://docs.nvidia.com/nemo/megatron-bridge/latest/training/activation-recomputation.html)-- 选择性、全量和分块模式──
