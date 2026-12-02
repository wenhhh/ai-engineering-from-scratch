# 扩展规模:分布式训练、FSDP、DeepSpeed(Scaling: Distributed Training, FSDP, DeepSpeed)

> 124M modeller tek bir GPU üzerinde eğitim alabilir. Şimdi 70 milyar parametre denemek: modeller yüklenmiyor, veri tek bir makine üzerinde çalışmak için birkaç hafta sürüyor.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 04 课（预训练迷你 GPT）
**Time:** ~120 分钟

## 学习目标(Eğitim hedefleri)

- DATA、张量、流水线三类并行, ve ne zaman ihtiyaçları olduğunu model ve grup boyutuna göre karar vermek
- PyTorch dağıtılmış veri işlemleri (Distributed Data Parallel, DDP) gerçekleştirmek için, bir çok GPU 间同步梯度
- Model boyutunu belirlemek için, ağırlık hesaplamak, optimizer durumunu, seviyesini, aktif bellek bütçesini belirlemek, en az donanım gereksinimlerini belirlemek
- 配置全分片数据并行(Full Sharded Data Parallel, FSDP) veya DeepSpeed 零冗余优化器(Zero Redundancy Optimizer, ZeRO) aşamasında, model durumunu bir çok GPU'ya bölünmüş, bir tek kartın görünümünü oluşturan modeller halinde

## 问题(Problem)

Bir 7B 参数 modeli 16 位浮点数 ((16 bit yüzen nokta,FP16) kullanır) sadece ağırlık 14GB gerekir. Adam 优化器 her parametre ekstra保存两份状态,即一阶、二阶矩估算,又需要28GB──反向传播的梯度再加14GB──还没有存活任何活活,已占用56GB──

Bir NVIDIA A100'in 80 GB'sı var.

80GB 56GB'yi kullanmış, sadece 24GB 存活活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激活激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激激

Tekrar deney 70B 参数。FP16 权重就有140GB,单卡放不下。仅存权重就至少需要2张A100,2 x 80GB = 160GB。加上优化器状态和梯度,需要更多:至少3张以上,实际根据分片策略往往需要8-16张。

Llama 3 405B, 16.384 张 NVIDIA H100 上训练, tahmin hesaplama maliyeti 1 milyar dolar.

Bu ders, büyük ölçekli eğitim için dört stratejiyi mümkün kılmaya yardımcı olur: veri paralelliği, 张量 paralelliği, 流水线 paralelliği ve tüm parçalardaki veri paralelliği.

## 概念(Konsep)

### Neden dağıtım gerekiyor?

Aşağıda gerçek modelin kaydedilmiş hesaplamaları bulunur. Her sayı tahmin değil, hesaplama yapılır.

| 模型 | 参数量 | 权重（FP16） | Adam 状态 | 梯度（FP16） | 总计，不含激活 |
|-------|--------|----------------|-------------|------------------|----------------------|
| GPT-2 Small | 124M | 248 MB | 992 MB | 248 MB | 1.5 GB |
| Llama 3 8B | 8B | 16 GB | 64 GB | 16 GB | 96 GB |
| Llama 3 70B | 70B | 140 GB | 560 GB | 140 GB | 840 GB |
| Llama 3 405B | 405B | 810 GB | 3,240 GB | 810 GB | 4,860 GB |

Adam  durumu Bu sırada sadece büyük bir başlıktır. Adam için her parametre kaydetmek için 32 bit浮点数 (s) kullanılır.

单张H100 有80GB──Llama 3 405B 至少需要61张H100 才能存下权重、优化器和梯度,加上激活还会更多──Meta 使用 16,384张GPU,不是因为想用,而是因为必须用──

### 数据并行(Veriler paralelliği)

Bu en basit dağıtım stratejisi. Tüm modelleri N 张 GPU'ya kopyalamak, her eğitim bölümü N 份 olarak bölmek. Her GPU kendi veri parçalarında ileriye ve geriye doğru yayılmak için, ardından tüm GPU'ların derecesine ortalama sağlamak için çalışmaktadır.

**优点：**吞吐量线性扩展──N 张 GPU Her adım N 倍数据,通信 sadece gradient ortalamasıyla sınırlıdır, hesaplama ile üst üste olabilir──

**缺点：**Her GPU tam bir modelyi koruyor, optimizer durumunu ve seviyesini 70B  Model her kart 840GB gerektirir  Veri ve işlem tek kart kaydını azaltmaz, sadece eğitim süresini kısaltır 

**计算：**有效批大小 = per_gpu_batch_size x N。N=64 张 GPU、单卡批大小 16 时,有效批大小为 1,024。Llama 3 每步有效批大小为 1600万词元。

```mermaid
graph TD
    subgraph DataParallel["数据并行（N=4 张 GPU）"]
        B["完整批次\n(1024 个样本)"] --> S["拆分"]
        S --> G1["GPU 1\n完整模型副本\n256 个样本"]
        S --> G2["GPU 2\n完整模型副本\n256 个样本"]
        S --> G3["GPU 3\n完整模型副本\n256 个样本"]
        S --> G4["GPU 4\n完整模型副本\n256 个样本"]
        G1 --> AR["全归约（AllReduce）\n平均梯度"]
        G2 --> AR
        G3 --> AR
        G4 --> AR
        AR --> U["更新\n（所有 GPU 相同）"]
    end

    style B fill:#1a1a2e,stroke:#e94560,color:#fff
    style G1 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style G2 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style G3 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style G4 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style AR fill:#1a1a2e,stroke:#51cf66,color:#fff
    style U fill:#1a1a2e,stroke:#51cf66,color:#fff
```

### 张量并行(Tensor paralelliği)

Tek katmanı birden fazla GPU'ya ayırmak. Bir kez bir matrajı çarpma, her bir GPU'ya ayırmak.

Daha önce 层中形状 (8192, 8192) 权重矩阵为例──采用4 路张量并行时,每张 GPU 保存 (8192, 2048) 分片,将输入乘以自己的分片得到部分结果,再通过全归约 (bütün kısımları) 全归约 (bütün kısımları) 全集合 (bütün toplamalar) 合并,形成完整输出──

**优点：**降低单卡模型权重内存──70B 模型分解到8张 GPU,每卡保存约8.75B 参数权重──

**缺点：**Her katman sonra hızlı GPU 间通信, her matç çarpma sonrası tüm dönüşüm tarzı artış gecikmesi.

**实际应用：**Megatron-LM 张量并行を開設した。 Llama 3 405B her bir noktada 8 路张量并行を内部使用する。

### 流水线并行(Pipeline paralelliği)

按层拆分模型──GPU 1 运行第 1-8层,GPU 2 运行第 9-16层,GPU 3 运行第 17-24层,GPU 4 运行第 25-32层──数据沿流水线流动:GPU 1 计算自己的层并把激活发发送给 GPU 2,GPU 2 计算后发送给 GPU 3,依次类推──

**优点：**GPU 间通信 çok az, sadece aşama sınırlarının etkinleştirilmesi, 梯度 veya hak ile karşılaştırıldığında daha çok daha önemlidir.

**缺点：**流水线气泡 (pipeline balon) ⋅GPU 4 计算微批次 (微批次) ⋅Micro-batch) ⋅1 ⋅GPU 1、2、3 ⋅已完成各自部分,处于空;反向传播时顺序反过来──简单流水线有N 个阶段时,GPU ⋅1 ⋅ 2 ⋅ 3 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1 ⋅ 1

**GPipe 和 PipeDream**通过把批次拆分成微批次气泡问题――GPU 1 完成微批次 1 的前向后立即开始微批次 2,使各流水线阶段计算重叠――有M个微批次、N个阶段时,气泡比例降至 (N-1) /M──M=16、N=4 时,空比例为3/16 = 18.75%――

### 全分片数据并行(FSDP: Tamamen parçalanmış Veriler paralel)

FSDP, verilerin paralelliklerinin genişletilmesi ile parçacıkların bellek verimliliğini birleştirir.

Her aşama, FSDP  yürütülür**全收集（All-gather）**, tüm GPU'dan  tam parametre toplamak için her GPU'nun 内存中中〜前向終了後, atmak için doğayı olmayan parametre¬leri 反向時再全集合, 計算梯度で重建参数;反向終了後実行**归约散发（Reduce-scatter）**, bölük bölük, her kartın sadece 1/N 梯度 olması için.

**70B 模型在 8 张 GPU 上的计算：**

| 组件 | 不使用 FSDP | 使用 FSDP |
|-----------|-------------|-----------|
| 权重（FP16） | 每卡 140 GB | 每卡 17.5 GB |
| Adam 状态（FP32） | 每卡 560 GB | 每卡 70 GB |
| 梯度（FP16） | 每卡 140 GB | 每卡 17.5 GB |
| **总计** | **每卡 840 GB** | **每卡 105 GB** |

FSDP,70B modeli kullanmadan 80GB GPU'ları birleştiremez. 8 卡 FSDP, 105GB, vb. kullanırken hâlâ bırakılmıyor.

Çünkü her katman önce toplanmalı, iletişim maliyeti sıradan veri birleştirmelerinden daha yüksek. Ama tasarruf hafızası, orijinal olarak yapılamayan eğitimlerin mümkün olmasını sağladı.

```mermaid
graph TD
    subgraph FSDP["全分片数据并行（FSDP，4 张 GPU）"]
        direction TB
        S["模型：4 层，已分片"]

        subgraph GPU1["GPU 1"]
            G1S["分片：1/4 参数\n1/4 优化器状态\n1/4 梯度"]
        end
        subgraph GPU2["GPU 2"]
            G2S["分片：1/4 参数\n1/4 优化器状态\n1/4 梯度"]
        end
        subgraph GPU3["GPU 3"]
            G3S["分片：1/4 参数\n1/4 优化器状态\n1/4 梯度"]
        end
        subgraph GPU4["GPU 4"]
            G4S["分片：1/4 参数\n1/4 优化器状态\n1/4 梯度"]
        end

        AG["全收集（All-Gather）\n（重建完整参数\n在每层之前）"]
        FW["前向传播\n（临时保存完整参数）"]
        RS["归约散发（Reduce-Scatter）\n（分发梯度分片\n在反向传播之后）"]

        S --> GPU1
        S --> GPU2
        S --> GPU3
        S --> GPU4
        GPU1 --> AG
        GPU2 --> AG
        GPU3 --> AG
        GPU4 --> AG
        AG --> FW
        FW --> RS
    end

    style G1S fill:#1a1a2e,stroke:#0f3460,color:#fff
    style G2S fill:#1a1a2e,stroke:#0f3460,color:#fff
    style G3S fill:#1a1a2e,stroke:#0f3460,color:#fff
    style G4S fill:#1a1a2e,stroke:#0f3460,color:#fff
    style AG fill:#1a1a2e,stroke:#e94560,color:#fff
    style FW fill:#1a1a2e,stroke:#51cf66,color:#fff
    style RS fill:#1a1a2e,stroke:#e94560,color:#fff
```

### DeepSpeed ZeRO

DeepSpeed'in ZeRO, yani Zero Redundancy Optimizer), konseptte FSDP ile aynıdır, ancak Microsoft tarafından bağımsız olarak geliştirilmiştir.

| 阶段 | 分片内容 | 内存节省 | 通信 |
|-------|--------|---------------|---------------|
| ZeRO-1 | 仅优化器状态 | 约缩小 4 倍 | 与数据并行相同 |
| ZeRO-2 | 再加梯度 | 约缩小 8 倍 | 稍多 |
| ZeRO-3 | 再加参数 | 约缩小 N 倍，N 张 GPU | 每层全收集 |

ZeRO-3 ATAPASYON FSDP, NAVIMEN, MEKANIS İNSAN.

DeepSpeed ayrıca ZeRO-Offload'ı da içeriyor, bu da optimizer durumunu daha uygun bir şekilde yükleyecek.

### 混合精度 training(Kışıl Precision Training)

现代训练同时使用多种浮点格式:

- **前向传播：**FP16 veya beyin浮点格式(Brain Float 16,BF16),均为16位──内存为FP32'nin yarısı,张量核心(Tensor core) üzerinde矩阵乘法快 2倍──
- **主权重（Master weights）：**FP32,32 位──由优化器维护,保证权重更新的数值精度──
- **损失缩放（Loss scaling）：**Karşı yönlü kayıplar büyük normal değerlere çarpılır, FP16 梯度 aşağı sıfırına sıfırlanır; optimizer step önü aynı normal değerlere yeniden ayrılır.

BF16 ile FP32 aynı indeks aralığı vardır, ortalama 8 puanlı bir indeks, ancak doğruluk azalır, son sayı sadece 7 puanlı,FP32 23 puanlıdır.

Google'ın 张量处理器 (Tensor Processing Unit, TPU) orijinal olarak BF16 kullanıyor.

**7B 模型的内存比较：**

| 精度 | 权重 | 优化器 | 梯度 | 总计 |
|-----------|---------|-----------|-----------|-------|
| 全部 FP32 | 28 GB | 56 GB | 28 GB | 112 GB |
| 混合精度，BF16 + FP32 主权重 | 14 GB | 56 GB | 14 GB | 84 GB |

混合精度为这个模型节省28GB──不管如何,优化器状态仍然是FP32,它占据大部分内存──

### Megatron-LM 与三维并行(Megatron-LM ve 3D paralellik)

Gerçek büyük çaplı eğitimler üç sınıfı birleştirir:

- Yapılan işlemler arasında kullanımı**数据并行**, genişletmek
- Bölüm içinde kullanın**张量并行**, katmanı 8 张 GPU'ya ayır .
- Bölümler arasında kullanımı**流水线并行**, katmanları farklı makinelere ayır

Llama 3 405B 张 H100  上的配置:
- 节点内 8 路张量并行, her节点 8 张 GPU
- 节点间 16 路流水线并行,16 个流水线阶段
- 余余维度上 128 路数据并行,16,384 / 8 / 16 = 128

Bu üç boyutlu parçalanma, 8 x 16 x 128 = 16,384, bu yüzden eğitim binlerce GPU'ya kadar genişletilebilir.

DeepSeek V3 farklı yöntemler kullanıyor. Her bir karma özel yapı, yalnızca 671B  параметрlerinin 37B'sini etkinleştirir.$5.6M，Meta 则估计为 $100M.

```mermaid
graph TD
    subgraph ThreeD["三维并行（Llama 3 405B）"]
        direction TB
        subgraph DP["数据并行（128 路）\n把批次拆到 128 组"]
            subgraph PP["流水线并行（16 路）\n把层拆到 16 个阶段"]
                subgraph TP["张量并行（8 路）\n把每层拆到 8 张 GPU"]
                    G1["GPU 1\n第 1-N 层的切片"]
                    G2["GPU 2\n第 1-N 层的切片"]
                    G8["GPU 8\n第 1-N 层的切片"]
                end
            end
        end
    end

    N1["总计： 8 x 16 x 128 = 16,384 GPUs"]

    style G1 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style G2 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style G8 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style N1 fill:#1a1a2e,stroke:#e94560,color:#fff
```

```figure
paged-kv-cache
```

## 动手实现(Build It)

### 步骤 1:模拟数据并行(Adım 1: Verilerin Paralelismesini Simüle Et)

Bu yüzden, her bir kartın kendi parçalarında bir parça olarak, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha, bir daha,

```python
import numpy as np

def simulate_data_parallelism(data, num_gpus, model_fn):
    batch_size = len(data)
    shard_size = batch_size // num_gpus
    remainder = batch_size % num_gpus

    gpu_losses = []
    gpu_gradients = []

    offset = 0
    for gpu_id in range(num_gpus):
        extra = 1 if gpu_id < remainder else 0
        shard = data[offset:offset + shard_size + extra]
        offset += shard_size + extra

        loss, grad = model_fn(shard)
        gpu_losses.append(loss)
        gpu_gradients.append(grad)

    avg_loss = np.mean(gpu_losses)
    avg_gradient = np.mean(gpu_gradients, axis=0)

    return avg_loss, avg_gradient
```

NVIDIA Toplu İletişim Kütüphanesi, NCCL) tarafından gerçekleştirilen tüm dönüşüm: Her bir komşu komşuya gönderilen 1/N 梯度, diğer komşu tarafından alınan 1/N, N-1 步di geçiren, her bir komşu tam ortalama x-ın toplam iletişim hacmi 2 değer gradient_size x (N-1) /N,N 很大时接近梯度大小的2倍.

### 步骤 2:模拟张量并行(Adım 2: Tensor Paralellizmini Simüle Et)

Güç ağırlığı bir dizi GPU'ya ayırmak, her birini gerçekleştirmek, bir daha bir araya gelmek ve sonuçları oluşturmak.

```python
def simulate_tensor_parallelism(input_data, weight_matrix, num_gpus):
    d_in, d_out = weight_matrix.shape
    assert d_out % num_gpus == 0, f"d_out {d_out} not divisible by num_gpus {num_gpus}"
    shard_size = d_out // num_gpus

    partial_results = []
    for gpu_id in range(num_gpus):
        start = gpu_id * shard_size
        end = start + shard_size
        weight_shard = weight_matrix[:, start:end]

        partial = input_data @ weight_shard
        partial_results.append(partial)

    full_output = np.concatenate(partial_results, axis=-1)

    direct_output = input_data @ weight_matrix
    error = np.abs(full_output - direct_output).max()

    return full_output, error
```

误差恰好为零,或在机器精度 (机器精度) 范围内──张量并行在数学上是精确的,结果与单卡完整矩阵乘法相同──沿输出维度分离后,每卡产生不同列块,拼接即可重建完整结果──

列并行(Column-parallel) Linear Layer ayrıştırılır输出维度,合并时拼接;行并行(Row-parallel) Linear Layer ayrıştırılır输入维度,合并时求和和。Transformer 前网络的第一升维线性层用列并行,第二降维层用行并行,从而避免两层之间全归约──

### 步骤 3:模拟流水线并行(Adım 3: Pipeline Paralelismini Simüle Et)

Model katmanını virtual GPU'ya ayırarak, son aşama hesaplama zaman ön aşama boşluk problemini göstermek.

```python
def simulate_pipeline_parallelism(num_layers, num_stages, num_microbatches):
    layers_per_stage = num_layers // num_stages

    timeline = {}
    clock = 0

    for mb in range(num_microbatches):
        for stage in range(num_stages):
            start_time = max(
                timeline.get((stage, mb - 1, "fwd"), (0, 0))[1] if mb > 0 else 0,
                timeline.get((stage - 1, mb, "fwd"), (0, 0))[1] if stage > 0 else 0,
            )
            end_time = start_time + layers_per_stage
            timeline[(stage, mb, "fwd")] = (start_time, end_time)

    last_fwd_end = max(v[1] for v in timeline.values())

    for mb in range(num_microbatches - 1, -1, -1):
        for stage in range(num_stages - 1, -1, -1):
            deps = [last_fwd_end]
            if mb < num_microbatches - 1 and (stage, mb + 1, "bwd") in timeline:
                deps.append(timeline[(stage, mb + 1, "bwd")][1])
            if stage < num_stages - 1 and (stage + 1, mb, "bwd") in timeline:
                deps.append(timeline[(stage + 1, mb, "bwd")][1])
            start_time = max(deps)
            end_time = start_time + layers_per_stage
            timeline[(stage, mb, "bwd")] = (start_time, end_time)

    total_time = max(v[1] for v in timeline.values())
    compute_time = num_microbatches * num_stages * layers_per_stage * 2
    bubble_fraction = 1.0 - compute_time / (total_time * num_stages)

    return timeline, total_time, bubble_fraction
```

4 aşama ∼ 1 küçük toptaki zaman, buhur oranı %75'dir, herhangi bir zamanda dört çan kartın üç boşluğu ∼16 küçük toptaki zaman yaklaşık %19'a düşer. Buhurun giderilmesi için bir anlık bir kayda sahip olmak gerekir.

### 步骤 4:内存计算器(Adım 4: Hatıra Hesaplayıcı)

精确计算训练任意规模模型的内存需求──

```python
def memory_calculator(
    params_billions,
    precision_bytes=2,
    optimizer="adam",
    num_gpus=1,
    sharding="none",
    sequence_length=2048,
    batch_size_per_gpu=1,
    hidden_dim=None,
    num_layers=None,
):
    params = params_billions * 1e9

    weight_memory = params * precision_bytes

    if optimizer == "adam":
        optimizer_memory = params * 4 * 2
    elif optimizer == "sgd":
        optimizer_memory = params * 4
    else:
        optimizer_memory = 0

    gradient_memory = params * precision_bytes

    total_no_activation = weight_memory + optimizer_memory + gradient_memory

    if hidden_dim and num_layers:
        activation_per_layer = (
            sequence_length * batch_size_per_gpu * hidden_dim * precision_bytes * 4
        )
        activation_memory = activation_per_layer * num_layers
    else:
        activation_memory = params * precision_bytes * 0.5

    if sharding == "fsdp" or sharding == "zero3":
        weight_memory /= num_gpus
        optimizer_memory /= num_gpus
        gradient_memory /= num_gpus
    elif sharding == "zero2":
        optimizer_memory /= num_gpus
        gradient_memory /= num_gpus
    elif sharding == "zero1":
        optimizer_memory /= num_gpus

    per_gpu_total = weight_memory + optimizer_memory + gradient_memory + activation_memory

    return {
        "params_billions": params_billions,
        "weights_gb": weight_memory / 1e9,
        "optimizer_gb": optimizer_memory / 1e9,
        "gradients_gb": gradient_memory / 1e9,
        "activations_gb": activation_memory / 1e9,
        "per_gpu_total_gb": per_gpu_total / 1e9,
        "total_across_gpus_gb": per_gpu_total * num_gpus / 1e9,
        "fits_on_80gb": per_gpu_total / 1e9 <= 80,
        "num_gpus": num_gpus,
        "sharding": sharding,
    }
```

Bu hesaplayıcı tüm makinelerle öğrenilmeye cevap verir. Mühendisler hep soru sorarlar: I need how much 张 GPU? input model size, see if it put it down.

### 步骤 5:混合精度模拟(Adım 5: Karışık Kesinlik Simülasyonu)

FP32、FP16 ve karışık kesinlik eğitimi ile karşılaştırın.

```python
def mixed_precision_comparison(params_billions):
    params = params_billions * 1e9

    fp32_weights = params * 4
    fp32_optimizer = params * 4 * 2
    fp32_gradients = params * 4
    fp32_total = fp32_weights + fp32_optimizer + fp32_gradients

    fp16_weights = params * 2
    fp16_master = params * 4
    fp16_optimizer = params * 4 * 2
    fp16_gradients = params * 2
    fp16_total = fp16_weights + fp16_master + fp16_optimizer + fp16_gradients

    mixed_weights = params * 2
    mixed_optimizer = params * 4 * 2
    mixed_gradients = params * 2
    mixed_total = mixed_weights + mixed_optimizer + mixed_gradients

    return {
        "fp32_total_gb": fp32_total / 1e9,
        "fp16_with_master_gb": fp16_total / 1e9,
        "mixed_bf16_gb": mixed_total / 1e9,
        "savings_vs_fp32": 1 - mixed_total / fp32_total,
    }
```

Çoğu insan için en şaşırtıcı olan: karışık doğruluk, kaydı yarıya düşürmez. Adam'ın m、v  optimizer durumu her zaman FP32 kullanır.

## 实际应用(Use It)

### 运行全部模拟(Tüm Simülasyonları Çalıştır)

```python
def run_all_demos():
    print("=" * 70)
    print("DATA PARALLELISM SIMULATION")
    print("=" * 70)

    np.random.seed(42)
    data = np.random.randn(64, 32)
    weight = np.random.randn(32, 16)

    def model_fn(batch):
        output = batch @ weight
        loss = np.mean(output ** 2)
        grad = 2 * batch.T @ (batch @ weight) / len(batch)
        return loss, grad

    for n_gpus in [1, 2, 4, 8]:
        loss, grad = simulate_data_parallelism(data, n_gpus, model_fn)
        print(f"  {n_gpus} GPUs: loss={loss:.4f}, grad_norm={np.linalg.norm(grad):.4f}")

    print()
    print("=" * 70)
    print("TENSOR PARALLELISM SIMULATION")
    print("=" * 70)

    x = np.random.randn(4, 8192)
    W = np.random.randn(8192, 8192)

    for n_gpus in [1, 2, 4, 8]:
        output, error = simulate_tensor_parallelism(x, W, n_gpus)
        print(f"  {n_gpus} GPUs: output_shape={output.shape}, max_error={error:.2e}")

    print()
    print("=" * 70)
    print("PIPELINE PARALLELISM SIMULATION")
    print("=" * 70)

    for n_mb in [1, 4, 8, 16, 32]:
        _, total_t, bubble = simulate_pipeline_parallelism(32, 4, n_mb)
        print(f"  {n_mb:2d} micro-batches: total_time={total_t:4d}, bubble={bubble:.1%}")

    print()
    print("=" * 70)
    print("MEMORY CALCULATOR")
    print("=" * 70)

    configs = [
        (7, "none", 1),
        (7, "fsdp", 8),
        (70, "none", 1),
        (70, "fsdp", 8),
        (70, "fsdp", 16),
        (405, "fsdp", 64),
        (405, "fsdp", 128),
    ]

    print(f"  {'Model':>8} {'Sharding':>8} {'GPUs':>5} {'Per-GPU':>10} {'Fits 80GB':>10}")
    print("  " + "-" * 50)
    for params, shard, gpus in configs:
        result = memory_calculator(params, num_gpus=gpus, sharding=shard)
        fits = "Yes" if result["fits_on_80gb"] else "No"
        print(f"  {params:>6}B {shard:>8} {gpus:>5} {result['per_gpu_total_gb']:>8.1f}GB {fits:>10}")

    print()
    print("=" * 70)
    print("MIXED PRECISION COMPARISON")
    print("=" * 70)

    for params_b in [7, 13, 70, 405]:
        result = mixed_precision_comparison(params_b)
        print(f"  {params_b}B: FP32={result['fp32_total_gb']:.0f}GB, "
              f"Mixed BF16={result['mixed_bf16_gb']:.0f}GB, "
              f"Savings={result['savings_vs_fp32']:.0%}")
```

## 交付成果(Gemiş Yap)

本课产 出 `outputs/prompt-distributed-training-planner.md` Giriş modelinin büyüklüğü ve kullanılabilir donanım, bu bölümde ️Prompt) tam bir dağıtımlı eğitim planı verilir:

## 练习(Eğitimler)

1. 修改内存计算器,加入激活检查点──启用后,仅每第 K 层保存激活,典型 K=1,表示全部重算──展示内存与计算的权衡:节省多少内存,训练慢多少?完整检查点大约增加 33% 计算──

2. 扩展流水线并行模拟,实现 PipeDream 使用 一前向一反向(One Forward, One Backward,1F1B)调度──对 4 阶段、8 微批次,与简单调度比气泡比例──1F1B 更早开始反向传播,因此峰值内存应更小──

3. 实现梯度累积 (gradyen birikimi) 模拟器── not in each micro batch 次次后全归归约, but in the local cumulation K 步再归约── demonstrate how will communication reduce K 倍, simultaneously get the same final gradient, therefore training is also the same──

4. 构建成本估算器──给定模型规模、目标词元数、GPU 类型,A100 为$2/hr，H100 为 $3.50/saat, ve birlikte yürütme stratejisi, tahmin eğitim toplam dolar maliyeti── bilinen maliyetle çekim:$100M，DeepSeek V3 约 $5.6M.

5. ZERO-Offload.de dahil olmak için. 512GB ∞ NVMe 2TB ∞.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 数据并行（Data parallelism） | “每卡复制模型” | 每卡处理不同数据分片，每步后通过全归约平均梯度 |
| 张量并行（Tensor parallelism） | “把一层拆到多个 GPU” | 划分权重矩阵，每卡计算部分矩阵乘法，需要快速 NVLink 互连 |
| 流水线并行（Pipeline parallelism） | “把层拆到多个 GPU” | 每卡运行不同层组，数据通过微批次流经流水线，减少气泡 |
| 全分片数据并行（Fully Sharded Data Parallel，FSDP） | “全部分片” | 每卡保存权重、梯度、优化器状态的 1/N，计算前全收集 |
| 零冗余优化器（Zero Redundancy Optimizer，ZeRO） | “DeepSpeed 版 FSDP” | 三个阶段依次分片优化器状态、再加梯度、再加参数 |
| 全归约（All-reduce） | “跨 GPU 求平均” | 集合操作，每卡最终得到所有 GPU 输入之和或平均值，通常采用环形全归约 |
| 全收集（All-gather） | “从所有 GPU 收集” | 集合操作，每卡最终得到全部 GPU 数据的拼接，FSDP 用它重建完整参数 |
| 归约散发（Reduce-scatter） | “求和并分发” | 先归约求和，再把不同块散发到不同 GPU，FSDP 用它分片梯度 |
| 混合精度（Mixed precision） | “半精度训练” | 前向、反向采用 FP16/BF16，优化器状态采用 FP32；节省约 25% 而非 50% 内存，因为优化器占主导 |
| 流水线气泡（Pipeline bubble） | “流水线空闲时间” | GPU 等待前一阶段数据的空闲时间占比，可用更多微批次降低 |

## 延伸阅读(Daha Fazla Okumak)

- [Rajbhandari 等，2020：《ZeRO：面向万亿参数模型训练的内存优化》](https://arxiv.org/abs/1910.02054)-- 定义三个分片阶段的DeepSpeed ZeRO 论文
- [Shoeybi 等，2020：《Megatron-LM：利用模型并行训练数十亿参数语言模型》](https://arxiv.org/abs/1909.08053)-- NVIDIA 面向变压器 的张量并行
- [Narayanan 等，2021：《使用 Megatron-LM 在 GPU 集群上高效训练大规模语言模型》](https://arxiv.org/abs/2104.04473)-- 结合数据、张量、流水线的三维并行
- [Zhao 等，2023：《PyTorch FSDP：扩展全分片数据并行的经验》](https://arxiv.org/abs/2304.11277)-- PyTorch 原生 FSDP 实现
- [Llama 3 技术报告](https://arxiv.org/abs/2407.21783)-- 16,384 张 GPU 训练和三维并行细节
- [DeepSeek-V3 技术报告](https://arxiv.org/abs/2412.19437)-- 混合专家架构 混合专家架构 混合专家架构 混合专家架构 混合专家架构 混合专家架构 混合专家架构 混合专家架构 混合专家架构 混合专家架构 混合专家架构 混合专家架构 混合专家架构 混合专家架构 混合专家架构 混合专家架构 混合专家架构 混合专家架构 混合专家架构 混合专家架构 混合专家架构 混合专家架构 混合专家架构 混合专家架构 混合专家架构 混合专家架构 混合架构 如何将培训成本 如何降低量级
