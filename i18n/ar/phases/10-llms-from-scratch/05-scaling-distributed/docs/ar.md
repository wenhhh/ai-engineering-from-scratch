# 扩展规模:分布式训练、FSDP、DeepSpeed(توسيع الحجم: تدريب مُوزع، FSDP، DeepSpeed)

> 124M 模型能在单张GPU上训练――现在试试70亿参数:模型装不进显存,数据在单机上需要运行数周―― بعد توسيع الحجم، التدريب الموزع ليس خيارًا، بل هو الطريق الوحيد للخروج――

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 04 课（预训练迷你 GPT）
**Time:** ~120 分钟

## 學习目標 (تعليم أهداف)

- 解释数据、张量、流水线三类并行,并根据模型和集群规模判断何时需要它们
- استخدام PyTorch 分布式数据并行(موزع البيانات متوازية، DDP) لتحقيق تدريبات المعلومات并行، في العديد من GPU 间同步梯度
- لتحديد حجم النموذج حساب الوزن والحالة المعدل التحسينية التدريجية الميزانية النشطة الذاكرة، تحديد الحد الأدنى من متطلبات الأجهزة
- 配置全分片数据并行(Full Sharded Data Parallel,FSDP) أو DeepSpeed 零冗余优化器(Zero Redundancy Optimizer,ZeRO) في مرحلة، سوف تقوم النموذج بتقسيم الحالة إلى العديد من GPU، وتحمل ما يزيد عن خيارات البيانات الواحدة

## مشكلة (المشكلة)

نموذج 7B 参数模型 يستخدم 16 位浮点数(16-bit Floating Point,FP16), فقط الوزن يحتاج إلى 14GB。 آدم 优化器 لإنقاذ كل参数 إضافي في حالتين، أي 1阶段、二阶矩估算, ويحتاج إلى 28GB。 تراجعة الانتشار المضادة 14GB── لا يوجد أي نشاط، فقد استغرق 56GB。

نيفيديا A100 مع 80 جيجابايت

80GB لقد استغرق 56GB ، تبقى فقط 24GB 存活(Activations) ، أي قبل التوسع الحسابي و يجب أن يتم الاحتفاظ به حتى المتوسط للالتوسع الوسطى.

مرة أخرى تجربة 70B 参数。FP16 权重就有140GB,单卡放不下。 فقط الحفاظ على الوزن على الحاجة إلى 2 张 A100,2 x 80GB = 160GB。加上优化器状态和梯度,需要更多: على الأقل 3 张以上,根据实际分片策略往往需要 8-16 张。

إلاما 3 405B في 16,384 张 NVIDIA H100 上训练,估计计算成本为 1 亿美元.

هذا الدروس تعريف جعل التدريب على نطاق واسع ممكنة أربعة استراتيجيات: بيانات المزدوج 张量并行 流水线并行 流水线并行 流水线并行 流水线并行 流水线并行 流水线并行 流水线并行 流水线并行 流水线并行 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流水 流 流 流水 流水 流 流水 流 流水 流 流水 流 流水 流 流水 流 流 流水 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流 流

## مفهوم (المفهوم)

### لماذا تحتاج إلى توزيع

فيما يلي حسابات الحفظ في النموذج الحقيقي، كل رقم يتم تحديده، وليس تقديرها.

| 模型 | 参数量 | 权重（FP16） | Adam 状态 | 梯度（FP16） | 总计，不含激活 |
|-------|--------|----------------|-------------|------------------|----------------------|
| GPT-2 Small | 124M | 248 MB | 992 MB | 248 MB | 1.5 GB |
| Llama 3 8B | 8B | 16 GB | 64 GB | 16 GB | 96 GB |
| Llama 3 70B | 70B | 140 GB | 560 GB | 140 GB | 840 GB |
| Llama 3 405B | 405B | 810 GB | 3,240 GB | 810 GB | 4,860 GB |

أدام حالة هذا الصف هو فقط كبير.

单张H100 有 80GB──Llama 3 405B على الأقل تحتاج إلى 61 张H100 才能存下权重、优化器和梯度,加上激活还会更多──Meta 使用 16,384 张GPU, ليس لأنها تريد استخدامها, ولكن لأنها يجب استخدامها──

### 数据并行 ((موازية البيانات)

هذه هي الأسهل من أسهل استراتيجيات التوزيع. سيتم نسخ النموذج الكامل إلى N 张 GPU، كل فئة تدريبية تُقسم إلى N 份.

**优点：**吞吐量线性扩展──N 张 GPU كل خطوة معالجة N 倍数据, الاتصالات محدودة فقط إلى متوسط التدرج, يمكن أن تتداخل مع الحسابات.

**缺点：**كل جهاز GPU يحفظ نموذج كامل  حالة ومعدل المحافظات‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

**计算：**有效批量大小 = لكل_gpu_batch_size x N。N=64 张 GPU、单卡批量大小 16 时,有效批量大小为 1,024。Llama 3 每步有效批量大小为 1600 万词元。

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

### 张量并行(تنسور الموازية)

تقسيم الطبقة الواحدة إلى عدة جيبيوات.

قبل层中形状 (8192, 8192) 权重矩阵为例──采用 4 路张量并行时,每张 GPU 保存 (8192, 2048) 分片,将输入乘以自己的分片得到部分结果,再通过全归约(全归约) أو全收集(全集合) 合并,形成完整输出──

**优点：**降低单卡模型权重内存──70B 模型拆到8张GPU,每卡保存约8.75B 参数权重──

**缺点：**بعد كل طبقة تحتاج إلى GPU 间通信 سريعة، كل مرة يتم ضربها بعد كل مرة يتم زيادة التعود إلى التأخير.

**实际应用：**Megatron-LM  افتتحت 张量并行── لاما 3 405B في كل نقطة داخل استخدام 8 路张量并行──

### 流水线并行(موازية خط الأنابيب)

按层拆分模型──GPU 1 运行第 1-8层,GPU 2 运行第 9-16层,GPU 3 运行第 17-24层,GPU 4 运行第 25-32层──数据沿流水线流动:GPU 1 计算自己的层并把激活发给 GPU 2,GPU 2 计算后发给 GPU 3,依次类推──

**优点：**إنّ معدل الاتصال بين الجيوبيوات منخفض، ويتمّ تنشيطها فقط على الحدود، وذلك في حين أنّ معدل التواصل بين الجيوبيوات أو الجيوبيوت هو أقلّ من الحدود.

**缺点：**流水线气泡 ()                                                                                                                                                                                                                                                           

**GPipe 和 PipeDream**通過 تفرقة المجموعات إلى مجموعات صغيرة لحل مشكلة الفقاعات.  GPU 1  إتمام المجموعات الصغيرة 1  إعداد المجموعات الصغيرة 1                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       

### 全分片数据并行(FSDP: الموازاة المقطوعة بالكامل)

يجمع FSDP بين التوسع المتميز لمواجهة البيانات وكفاءة الذاكرة في المجزأة. لا يحتفظ كل GPU بعد الآن بالنموذج الكامل، بل يحفظ فقط 1 N من الحالة العادية والمتعددة والتحسين.

كلّ مرحلة،**全收集（All-gather）**، من جميع الجيبو  جمع العناصر الكاملة إلى كل جيبو  في الاحتفاظ بها.**归约散发（Reduce-scatter）**,فقطة من التسلسلات ,فقطة من التسلسلات

**70B 模型在 8 张 GPU 上的计算：**

| 组件 | 不使用 FSDP | 使用 FSDP |
|-----------|-------------|-----------|
| 权重（FP16） | 每卡 140 GB | 每卡 17.5 GB |
| Adam 状态（FP32） | 每卡 560 GB | 每卡 70 GB |
| 梯度（FP16） | 每卡 140 GB | 每卡 17.5 GB |
| **总计** | **每卡 840 GB** | **每卡 105 GB** |

لا يمكن وضع ماڊل 70B في واحد 80GB GPU. 8 كارت باستخدام FSDP، 105GB، وما إلى ذلك، لا يزال لا يزال لا يزال لا يزال.

لأن كل طبقة يجب جمعها قبل ذلك، تكلفة الاتصال أعلى من المعلومات العادية. ولكن حفظ الذاكرة يجعل التدريبات التي لم يتم تنفيذها من قبل ممكنا.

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

### ديبسيبيد زرو

ZeRO DeepSpeed ، أي صفر冗余优化器 (Zero Redundancy Optimizer) ، على النحو المعتبر مماثل لFSDP ، ولكن تم تطويره بشكل مستقل من قبل Microsoft.

| 阶段 | 分片内容 | 内存节省 | 通信 |
|-------|--------|---------------|---------------|
| ZeRO-1 | 仅优化器状态 | 约缩小 4 倍 | 与数据并行相同 |
| ZeRO-2 | 再加梯度 | 约缩小 8 倍 | 稍多 |
| ZeRO-3 | 再加参数 | 约缩小 N 倍，N 张 GPU | 每层全收集 |

زرو-3 等价于 FSDP,名称不同,机制相同. بعد مفهوم التحقق من التحقق من التسجيل العميق، انضمت PyTorch إلى FSDP الأصلي.

كما أطلقت DeepSpeed ZeRO-Offload، وسوف تحميل حالة المحركات المعدنية إلى مخزن CPU أكثر تكلفة، ولكن يمكن أن يطلق الحرارة من GPU.

### 混合精度训练(التدريب الدقيق المختلط)

现代训练同时使用多种浮点格式:

- **前向传播：**FP16 أو دماغ浮点格式(Brain Float 16,BF16),均为16位──内存为FP32的一半,张量核心(Tensor core) على矩阵乘法快 2倍──
- **主权重（Master weights）：**FP32,32 位── بواسطة تحسينات الجهاز، ضمان حق الاصلاحات الثنائية
- **损失缩放（Loss scaling）：**المُعكس إلى الأمام سوف يُضاعف الخسارة إلى العيار الثابت الكبير، ومنع FP16 التدفق إلى الصفر؛

BF16 و FP32 لديها نفس نطاق المؤشر، متوسطها 8 نقاط، ولكن الدقة تقل، عدد النهائي فقط 7 نقاط،FP32 هو 23 نقاط.

معالجة الكمية (Tensor Processing Unit,TPU) في جوجل (NVIDIA A100、H100 مع الوقت مع FP16 و BF16── الصناعة الكبيرة قد تحول إلى BF16, لأنها لم تكن لديها خسائر معدودة المشكلة──

**7B 模型的内存比较：**

| 精度 | 权重 | 优化器 | 梯度 | 总计 |
|-----------|---------|-----------|-----------|-------|
| 全部 FP32 | 28 GB | 56 GB | 28 GB | 112 GB |
| 混合精度，BF16 + FP32 主权重 | 14 GB | 56 GB | 14 GB | 84 GB |

الاختلاط الدقيق لهذا النموذج توفير 28GB. بغض النظر عن كيفية، حالة المحفزات لا تزال FP32.

### الميجاترون-إم 与三维并行(ميجاترون-إم و التوازي الثلاثي الأبعاد)

التدريبات الكبيرة الحقيقية تتضمن ثلاثة فئات:

- في الحلقة**数据并行**, توسيع批大小
- في الحلقة**张量并行**، قم بتفريق الطبقة إلى 8 张 GPU
- في الحلقة**流水线并行**، قم بتقسيم الطابور إلى آلات مختلفة

إلاما 3 405B في 16 384 张 H100 上的配置:
- 节点内 8 路张量并行, لكل节点 8 张 GPU
- 节点间 16 路流水线并行,16 个流水线阶段
- 余余度上 128 路数据并行,16,384 / 8 / 16 = 128

هذا التقسيم ثلاثي الأبعاد، 8 × 16 × 128 = 16,384، مما يجعل التدريب يمكن توسيعه إلى آلاف الجيبو.

DeepSeek V3 采用不同方法──其混合专家架构每个词元只激活671B 参数中的37B──因此 كل GPU فقط بحاجة إلى حساب العناصر النشطة،并保存相应激活──它们 تستخدم 2,048 张 H800 训练,不到 Meta GPU 数的1/8,成本为$5.6M，Meta 则估计为 $100 مليون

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

## 动手实现(بنيها)

### 步骤 1:模拟数据并行(خطوة 1: محاكاة الموازاة البيانات)

وضع المجموعة في المثاليات الجبيو. كل كارة على شرائحها تنفيذها إلى الأمام والنشر، وإعادة متوسط 梯度، هنا باستخدام خسارة القيمة المثاليات.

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

التوصيل الكامل، أي التسعير المتوسط، هو البيانات ومسير الاتصال الوحيد. عملي على NVIDIA GPU 上 استخدام NVIDIA 集合通信库(NVIDIA Collective Communications Library,NCCL) لتحقيق التوصيل الكامل: كل كارت إلى الجوار إرسال 1/N 梯度، من الجوار الآخر استقبال 1/N، عبر N-1 步步، كل كارت يحصل على متوسط كامل x¬.

### 步骤 2:模拟张量并行(خطوة 2: محاكاة التوازي المضغوط)

وضع الوزن على عدة GPU، كل عمل يقوم بإجراء جزء من الموجة ضربا، وإعادة التجمع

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

误差应恰好为零,或在机器精度 (机精度) 机精度 (机精度) 机精度 (机精度) 机精度 (机精度) 机精度 (机精度) 机精度 (机精度) 机精度 (机精度) 机精度 (机精度) 机精度 (机精度) 机精度 (机精度) 机精度 (机精度) 机精度 (机精度) 机精度 (机精度) 机精度 (机精度) 机精度 (机精度) 机精度 (机精度) 机精度 (机精度) 机精度 (机精度) 机精度 (机精度) 机精度 (机精度) 机精度 (机精度) 机精度 (机精度) 机精度 (机精度) 机精度 (机精度) 机精度 (机精度) 机精度 (机精度) 机精度 (机精度) 机精度 (机精度) 机精度 (机精度) 机精度 (机精度) 机精度 (机精度) 机精度机精度 (机精度机精度)  机精度 (机精度机精度) 机精度     机精度  机精度

列并行(مدح الموازي) خطي الطبقة الانفصال输出维度,合并时拼接;行并行(Row-parallel) الانفصال输入维度,合并时求和和。Transformer 前网络的第一升维线性层用列并行,第二降维层用行并行,从而避免两层之间的全归约──

### 步骤 3:模拟流水线并行(خطوة 3: محاكاة التوازي للخطوط الأنابيبية)

وضع نموذج الطبقة إلى GPU افتراضي، عرض بعد مرحلة الحساب عندما مرحلة الأولى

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

4 مراحل ∙ 1 دفعة صغيرة، نسبة الفقاعات هي 75%، في أي وقت من أربعة أوقات ∙ 16 دفعة صغيرة وقت انخفاض إلى حوالي 19% ∙ القضاء على الفقاعات الصغيرة هو التخزين: يجب أن تحتفظ في نفس الوقت جميع النشاطات في طريق ∙

### 步骤 4:内存计算器(خطوة 4: محاسبة الذاكرة)

精确计算训练 أي حجم نموذج من الحفاظ على الذاكرة الحاجة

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

هذا الحاسب يجيب على جميع الآلات التعلم ((التعلم الآلي،ML) المهندسين سوف تسأل:  أحتاج إلى كم عدد الجيبو؟ حجم النموذج المدخل، انظر ما إذا وضعتها إلى أسفل.

### الخطوة 5: اختلاط الدقة المختلطة

مقارنة FP32、FP16 ومجموعة تدريبات الدقة المختلطة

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

أكثر الكثير من الناس مُتفاجأة هي: الدقة المختلطة لن تُقلل من النصف من الـ内存.

## 实际应用(استعمل ذلك)

### 运行全部模拟(إشغال جميع المحاكاة)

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

## 交付成果(شحن ذلك)

本课产出 `outputs/prompt-distributed-training-planner.md` حجم النموذج المدخل والجهاز المتاحة، هذه النصيحة 

## 练习(تمارين)

1. 修改内存计算器,加入激活检查点──启用后,只每第 K 层保存激活,典型 K=1,表示全部重算──展示内存与计算的权衡:节省多少内存,训练慢多少?完整检查点大约增加 33% 计算──

2. 扩展流水线并行模拟,实现 PipeDream 使用 一前向一反向(One Forward, One Backward,1F1B)调度──对 4 阶段、8 微批次,与简单调度比气泡比例──1F1B 更早开始反向传播,因此峰值内存应更小──

3. 实现梯度累积((درجة التراكم)模拟器── ليس كل قطعة صغيرة بعد التراكم، بل بل على الارض جمع K 步再归归约── عرض كيف سيتم تقليل الاتصال K 倍, في نفس الوقت الحصول على نفس التراكم النهائي, لذلك التدريب أيضا نفسها──

4. 构建成本估算器──给定模型规模、目标词元数、GPU 类型,A100 为 $2/hr，H100 为 $3.50/ساعة، فضلا عن استراتيجيات المشاركة، وتقديرات التدريب إجمالي تكلفة الدولارات.$100M，DeepSeek V3 约 $5.6 م

5. لـ "معدل الـ " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " "

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [Rajbhandari 等，2020：《ZeRO：面向万亿参数模型训练的内存优化》](https://arxiv.org/abs/1910.02054)-- 定义三个分片阶段的DeepSpeed ZeRO 论文
- [Shoeybi 等，2020：《Megatron-LM：利用模型并行训练数十亿参数语言模型》](https://arxiv.org/abs/1909.08053)-- NVIDIA 面向变压器 的张量并行
- [Narayanan 等，2021：《使用 Megatron-LM 在 GPU 集群上高效训练大规模语言模型》](https://arxiv.org/abs/2104.04473)-- 结合数据、张量、流水线的三维并行
- [Zhao 等，2023：《PyTorch FSDP：扩展全分片数据并行的经验》](https://arxiv.org/abs/2304.11277)-- PyTorch 原生 FSDP 实现
- [Llama 3 技术报告](https://arxiv.org/abs/2407.21783)-- 16,384 张 GPU  تدريب و ثلاث مرات
- [DeepSeek-V3 技术报告](https://arxiv.org/abs/2412.19437)-- 混合专家架构 كيف يمكن أن تخفض تكاليف التدريب إلى مستوى كمي
