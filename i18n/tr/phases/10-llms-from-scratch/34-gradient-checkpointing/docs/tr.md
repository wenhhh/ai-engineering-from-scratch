# 梯度检查点与激活重计算 (Gradyen Kontrol Noktası ve Aktifasyon Yeniden Hesaplama)

> Reacting to the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the flow of information on the information on the flow of information on the information on the flow of information on the information on the information on the flow of information on the information on the information on the data on the data on the data on the data on the data on the data on the data on the data on the basis of the data on the data on the data on the data on the data on the data on the data of the data on the data on the data by the data on the data on the data of the data on the data on the data on the data to the data on the data on the data by the data on the data of the data on the data on the data on the data on the data of the data on the data on the data to the data on the other.

**Type:** Build
**Languages:** Python (with numpy, optional torch)
**Prerequisites:** 阶段 10 第 04 课（预训练 Mini-GPT）、阶段 10 第 05 课（扩展与分布式）
**Time:** 约 70 分钟

## 问题(Problem)

訓練 Transformer 时,每层都保存反向导所需的各操作输入:注意力输入、Q/K/V 投影、softmax 输出、前网络(Feed-Forward Network,FFN)输入、归结输出和残差流(Restal Stream) 』隐藏维度`d`、序列长度 `L`、Bölüm`B`Yukarıdaki kat, yukarıdaki kat.`12 * B * L * d`- Evet.

- Evet .`d=8192, L=8192, B=1`Bu, küçük miktarın büyüklüğünü, dikkat çekmeyip yumuşaklığı, ortalama miktarı,`L^2`), aynı zamanda 张量并行的部分副本にも

Yapılan işlem iki yönden oluşmaktadır:BF16 权重加优化器状态可能装入80GB,但激活会使总量超限──梯度检查点(Gradient Checkpointing), ayrıca激活重计算──激活重计算──激活重计算──激活重计算──激活重计算──激活重计算──激活重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量重量

朴素检查点每步增加约33% 前向FLOPs──若采用Korthikanti等人的智能选择进行选择性检查点(Selective Checkpointing), 5%'ten az FLOP 开销节省 5 倍内存──配合FP8 矩阵乘法、FSDP 卸载和专家并行 MoE, bu nokta özellikle önemlidir:内存和费的计算都不起负荷──

## 概念(Konsep)

### React to actual needs (Gerçekte Geriye dönüp gitmenin ne ihtiyacı var)

`output = layer(input)`❖ Geriye doğru ihtiyaç`grad_input`和 `grad_params`, hesaplamak için ihtiyaçları:

- `input`, 线性层用它计算 `grad_params = input.T @ grad_output`- Evet.
- 部分激活导数中量,ReLU/GELU/softmax'ın导数,激活值に依赖します。

Önceki yazı: Önceki yazı:`tensor.retain_grad()`, ve her giriş işleminin, tüm alıntıları saklayacağım.

### 朴素全量检查点(Naive Tam Kontrol Noktası)

Ağı dağıtacağım.`N`段──前向 sadece her bölümün* girişini*­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­

Örneğin, 32 katlı Transformer 32 katlı, her katlı 1 katlı.

- 内存:32 个层输入(小),对比 32 *(每层激活量)
- 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外计算: 额外: 额外: 额外: 额外: 额外

Bu Chen 等人 2016'nın orijinal yöntemidir:`sqrt(L)`層一检查点,内存与计算的平衡.$L=64$8 tane kontrol noktası var.

### Seçimli Kontrol Noktası,Korthikanti 2022)

Farklı aktifleştirme maliyetleri farklıdır.`B*L*L*heads`, 序列长度*二次*增长;FFN 隐藏激活为 `B*L*4d`, 線性增长──长序列下软max 占主导──

选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 选择性检查点 储量 储量 储量 储量 储量 储量 储量 储量 储量 储量 储量 储量 储量 储量 储量 储量 储量 储量 储量 储量 储量 储量 储量 储$O(L^2)$İç kaydı.

Megatron-Core, bu yöntemle 2024'te çoğu önde gelen eğitimde de kullanılacak.

### Çıkarım

Ağır hesaplama alternatifleri şunlardır: ön ve geri yön arasında aktifleştirerek merkezi işlemciye gönderilmelidir.

完全分片数据并行第二版(Full Sharded Data Parallel 2,FSDP2) olarak çıkartılacak.

### 重计算成本模型(Recompute Cost Model)

- Evet .`L`层中每 `k`层设置朴素检查点,每步 FLOPs 为:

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

选择性检查点只重算注意力内核(Kernel), tüm katı ağırlık:

```
flops_recompute_selective = L * f_attention ~= L * f_layer * 0.15
overhead_selective = (3 + 0.15) / 3 - 1 = 0.05 = 5%
```

### 内存节省模型(Hatırlama Modülü)

Her katı aktiflik`A`- Evet.`L`层总激活内存为 `L * A`- Evet.

Tüm ölçüm kontrol noktası`L * input_volume`, Standard Transformer 约为 `L * 1/10 A`, Bölüm`9 * L * A * 1/10`- Evet.

Her gün`k`层一个检查点:保存 `L/k * A`,加上 当前活动段内 `k-1`層の激活──

- Evet .`k = sqrt(L)`,内存 ve ağırlık hesaplama maliyetleri`sqrt(L)`缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 缩放, 减, 减ggggggggggggggggggggggggggggg

### 何时不做检查点 (Park noktasına gitmediğimde)

- Bu süreçler, her neyse tamamlanmalıdır.
- Eğer ilk aşamada yönetici aşama hesaplanırsa, kontrol noktası yapılmaz; Transformer'de daha az görülebilir.
- 已使用 FlashAttention 的注意力内核──Flash 已快速重算软max,额外层级检查点新增收益很少──

### 实现模式(İndirme Şablonları)

1. **函数包装（Function Wrapper）：**Kullan .`torch.utils.checkpoint.checkpoint(fn, input)`包装分段──PyTorch 只保存 `input`Diğer içerikleri tersine yüklenmektedir.

2. **装饰器方式（Decorator-Based）：**Dönemleri kontrol edilebilir bir şekilde işaretleyip, eğitmenlerin, hangi bölümleri paketleme sırasında belirlemesi gerekir.

3. **手动显式重算（Manual Explicit Recompute）：**Özönlü bir şekilde yayılmak, kendi kendini tanımlamak`recompute_forward`, using save of输入重复前向──

Üçüncü işlev sonuçları aynıdır, paketleme makinesi standart alışkanlık yöntemidir.

### TP / PP / FP8 ile etkileşim)

- **张量并行（Tensor Parallelism，TP）：**Yeniden hesaplama sırasında kontrol noktası giriş toplanması veya yeniden dağıtılması gerekir, iletişim maliyetini işleme ihtiyacı vardır.
- **流水线并行（Pipeline Parallelism，PP）：**Genellikle her su akımının aşamasında ön yön ayarlama kontrol noktası, geri dönük olarak tekrar tekrar kullanılır.
- **FP8 重计算（FP8 Recompute）：**Yenilenme süreci yeniden hesaplama döneminde, tarih, başlangıç öncesi yönüne uyumlu olmalıdır, yoksa FP8 缩放漂移──多数框架会保存缩放快照──

```figure
activation-recompute
```

## 动手实现(Build It)

### 步骤 1:分段玩具模型(Adım 1: Bölümlerle Oyuncak Modelli)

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

### 步骤 2:需要全部激活的朴素反向(Büyük adım 2: Geriye doğru akılsızca Tüm aktivasyonlara ihtiyaç duyma)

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

### 步骤 3: 每 k 层检查点的内存(Büyük 3: Kontrol Noktası-Her-k Hatıra)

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

### 步骤 4: Kosten模型(Adım 4: Maliyet Modülü)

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

### 步骤 5:内存估算器(Adım 5: Hatıra Tahminici)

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

### 步骤 6:最佳分段大小(Adım 6: Optimal Segment Boyutu)

```python
def optimal_segment(n_layers):
    return int(round(np.sqrt(n_layers)))
```

### 步骤 7:选择性检查点决策(Adım 7: Seçimçi Kontrol Noktası Kararı)

```python
def should_recompute(layer_type, activation_bytes, recompute_flops_ratio):
    if layer_type == "attention" and activation_bytes > 100 * 1e6:
        return True
    if layer_type == "ffn" and activation_bytes > 500 * 1e6:
        return recompute_flops_ratio < 0.1
    return False
```

## 使用方法(Yap)

- **torch.utils.checkpoint**- ...`from torch.utils.checkpoint import checkpoint`,PyTorch'ın standart paketleme makinesi, paketleme işlevi, sadece giriş kaydet, ters yönde ağırlık hesaplama
- **Megatron-Core 激活重计算（Activation Recomputation）**: support `selective`- Evet.`full`- Evet.`block`模式, 2024 yılında başlayan ön kenar eğitim standart seçeneği.
- **FSDP2 卸载（Offload）**- ...`module.to_empty(device="cpu")`FSDP2'nin 配合`offload_policy`, bitkileri CPU'ya aktive edecek, değil yeniden hesaplayacak.
- **DeepSpeed ZeRO-Offload**:将优化器状态和激活卸载到CPU,补充检查点策略──

## 交付成果(Gemiş Yap)

本课产 出 `outputs/prompt-activation-recompute-policy.md`,提示词接收模型配置(层数、隐藏维度、序列长度、批量) ve kullanılabilir GPU 内存,输出逐层重计算策略(no / selective / full / offload)

## 练习(Eğitimler)

1. 验证正确性──比较 `model_forward`+ `model_backward`(完整激活)  ile`model_forward_checkpointed`+ `model_backward_checkpointed`(分段) ◊ parametre 梯度, makinenin doğruluğu sınırında aynı olmalıdır.

2. Büyük bölge olacak.`k`1 扫描den `L`, FLOP'u çizmek, bir dönüş noktasını bulmak.

3. 实现选择性检查点:保存注意力模块输入,但不保存中间量──对 seq=8192 的 32 层模型,测量对整层检查点的 FLOP 开销──

4. 增加卸载──将分段输入保存到模拟的CPU 缓冲区(独立列表)──按字节/时间测量PCIe 带宽,找到卸载与重算的亏平衡点──

5. Gerçek PyTorch Transformer'a açılsın ve kapatılsın.`torch.utils.checkpoint`Yapmak için hazırlıklı testler yapın.`torch.cuda.max_memory_allocated`测内存,同时测每步时间──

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

## 延伸阅读(Daha Fazla Okumak)

- [Chen 等人，2016：以次线性内存成本训练深度网络](https://arxiv.org/abs/1604.06174)Bu nedenle, bu konuyla ilgili olarak,
- [Korthikanti 等人，2022：减少大型 Transformer 模型的激活重计算](https://arxiv.org/abs/2205.05198)Seçimsel ağır hesaplama ve biçimlendirme maliyet analizi
- [Pudipeddi 等人，2020：使用新执行算法以恒定内存训练大型神经网络](https://arxiv.org/abs/2002.05645): Geri yönlü bir modüyle yeniden maddeleşme yoluyla sabit bellek için alternatif bir çözüm elde etmek.
- [Ren 等人，2021：ZeRO-Offload，让十亿级模型训练普及](https://arxiv.org/abs/2101.06840)Büyük çapta aktiv ve yükleme
- [PyTorch torch.utils.checkpoint 文档](https://pytorch.org/docs/stable/checkpoint.html): standar applik程序接口(Uygulama Programlama Aracı,API)
- [Megatron Bridge 激活重计算文档](https://docs.nvidia.com/nemo/megatron-bridge/latest/training/activation-recomputation.html)-- 选择性、全量和分块模式──
