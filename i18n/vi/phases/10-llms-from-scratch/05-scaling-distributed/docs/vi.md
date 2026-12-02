# 扩展规模:分布式训练、FSDP、DeepSpeed(Scaling: Distribute Training, FSDP, DeepSpeed)

> 124M mô hình có thể được đào tạo trên GPU đơn. Hiện nay thử nghiệm 70 tỷ tham số: mô hình không được cài đặt hiển thị, dữ liệu trên máy đơn cần chạy trong một số tuần.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 04 课（预训练迷你 GPT）
**Time:** ~120 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 解释 dữ liệu, lượng, dòng chảy, và quyết định khi nào cần chúng dựa trên mô hình và quy mô tập đoàn
- Sử dụng PyTorch phân phối dữ liệu và chạy (Distributed Data Parallel, DDP) thực hiện dữ liệu và chạy tập luyện, trong nhiều GPU 间同步梯度
- Để xác định quy mô mô mô hình tính toán trọng lượng, trạng thái tối ưu hóa, thang độ, ngân sách bộ nhớ kích hoạt, xác định yêu cầu phần cứng tối thiểu
- 配置全分片数据并行(Full Sharded Data Parallel, FSDP) hoặc DeepSpeed 零冗余优化器(Zero Redundancy Optimizer, ZeRO) giai đoạn, sẽ phân chia trạng thái mô hình thành nhiều GPU, dung lượng vượt ra khỏi mô hình hiển thị đơn

## 问题(Vấn đề)

Một mô hình số 7B sử dụng 16 位浮点 số ((16 bit Floating Point,FP16), chỉ có trọng lượng cần 14GB. Adam 优化器 dành cho mỗi số số để lưu thêm hai trạng thái, tức là một giai đoạn, 2 giai đoạn ước tính, cũng cần 28GB.

Một张 NVIDIA A100 có 80GB lưu trữ

80GB đã sử dụng 56GB, chỉ còn lại 24GB 存活(Activations), đó là trước向传播计算并必须保留至反向传播的中间值──4096 维模型处理 2048 词元序列时,单层激活约占64MB──32层则每个样本需要2GB──批大小为8需要16GB,而你有24GB;批大显小为12就会爆存──

Cần có ít nhất 2 张 A100,2 x 80GB = 160GB.

Llama 3 405B trong 16,384 张 NVIDIA H100 trên đào tạo, ước tính tính tính chi phí là 1 tỷ USD. DeepSeek V3 thông qua thiết kế trên cấu trúc và hiệu quả đào tạo, với khoảng 560 triệu USD đào tạo ra mô hình có thể được mô hình; hỗn hợp chuyên gia (Mixure of Experts, MoE) làm cho mỗi từ chỉ kích hoạt một phần tham số.

Bài học này giới thiệu để làm cho việc đào tạo quy mô lớn trở nên có thể có bốn chiến lược: dữ liệu đồng hành, lượng đồng hành, dòng chảy và toàn bộ bộ bộ phận dữ liệu đồng hành. Trước khi tiếp xúc với khuôn khổ đào tạo phân tán, bạn sẽ bắt đầu sử dụng Python tinh khiết 模拟 từng quy trình, hiểu cơ chế của nó.

## 概念(The Concept)

### Tại sao cần phân phối (Why Distribution is Required)

Dưới đây là tính toán trong bộ nhớ của mô hình thực tế, mỗi số được tính toán, chứ không phải ước tính.

| 模型 | 参数量 | 权重（FP16） | Adam 状态 | 梯度（FP16） | 总计，不含激活 |
|-------|--------|----------------|-------------|------------------|----------------------|
| GPT-2 Small | 124M | 248 MB | 992 MB | 248 MB | 1.5 GB |
| Llama 3 8B | 8B | 16 GB | 64 GB | 16 GB | 96 GB |
| Llama 3 70B | 70B | 140 GB | 560 GB | 140 GB | 840 GB |
| Llama 3 405B | 405B | 810 GB | 3,240 GB | 810 GB | 4,860 GB |

Adam  trạng thái 列才是大头──Adam cho mỗi参数 lưu chuyển trung bình m 和滑动方差 v,均采用32位浮点数(32bit Floating Point,FP32)──70B 模型对应 70B x 4 bytes x 2 = 560GB, chỉ cần tối ưu hóa máy là bảy张 A100──

单张H100 có 80GB──Llama 3 405B Ít nhất cần 61张H100 để tồn tại权重、优化器和梯度,加上激活还会更多──Meta 使用 16,384张GPU, không phải vì nghĩ sử dụng, mà vì phải sử dụng──

### 数据并行(Dữ liệu song song)

Đây là chiến lược phân phối đơn giản nhất. Mỗi GPU sẽ sao chép mô hình hoàn chỉnh đến N 张 GPU, mỗi tập ban đều được phân chia thành N 份. Mỗi GPU sẽ thực hiện chuyển tiếp và ngược lại trên các phân đoạn dữ liệu của riêng mình, sau đó đạt mức trung bình đối với tất cả GPU. Mỗi GPU đều sử dụng cùng mức trung bình để cập nhật quyền tải, để tất cả các bản sao vẫn phù hợp.

**优点：**吞吐量线性扩展──N 张 GPU Mỗi bước xử lý N 倍数据, giao tiếp chỉ giới hạn ở mức trung bình, có thể được tính toán chồng chất──

**缺点：**Mỗi GPU đều lưu trữ toàn bộ mô hình, trạng thái và độ tối ưu hóa. 70B mô hình mỗi thẻ cần 840GB.

**计算：**Có hiệu quả lượng lớn = mỗi_gpu_batch_size x N。N=64 张 GPU、单卡批大小 16 时,有效批大小为 1,024。Llama 3 每步有效批大小为 1600 万词元。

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

### 张量并行(Tensor Parallelism)

Đặt một tầng chia thành nhiều GPU. Một lần矩阵乘法 chia thành nhiều GPU, kết quả tính toán của từng phần.

Trước đây, các khối lượng của các khối lượng trong khối lượng (8192, 8192) được sử dụng trong 4 khối lượng và lưu trữ, mỗi GPU được lưu trữ (8192, 2048) phân đoạn, sẽ được nhập nhân phần của mình, được kết quả, tái thông qua toàn归约 (All-reduce) hoặc toàn收集 (All-gather) 合并, hình thành toàn bộ đầu ra.

**优点：**降低单卡模型权重内存──70B 模型拆分到8张 GPU, mỗi卡保存约8.75B 参数权重──

**缺点：**Mỗi tầng đều cần GPU 间通信, mỗi矩阵乘法后的全归约会增加延迟.

**实际应用：**Megatron-LM  mở mở 张量并行──Llama 3 405B 在每个节点内部使用 8 路张量并行──

### 流水线并行(Đối tương tự đường ống)

按层拆分模型──GPU 1 运行第1-8层,GPU 2 运行第9-16层,GPU 3 运行第17-24层,GPU 4 运行第25-32层──数据沿流水线流动:GPU 1 计算自己的层并把激活发送给 GPU 2,GPU 2 计算后发送给 GPU 3,依次类推──

**优点：**GPU 间通信 rất ít, chỉ truyền kích hoạt của các cấp giới hạn, so với thang độ hoặc quyền quan trọng hơn nhiều.

**缺点：**流水线气泡 (气泡) .GPU 4 计算微批次 () .GPU 1、2、3 已完成各自部分,处于空;反向传播时顺序反过来──.简单流水线有N 个阶段时,GPU利用率只有1/N──.

**GPipe 和 PipeDream**Bằng cách phân chia các lô nhỏ để giải quyết vấn đề nấm mốc. GPU 1 hoàn thành các lô nhỏ 1 ngay lập tức bắt đầu các lô nhỏ 2, để các dòng chảy dòng nước giai đoạn tính toán chồng lên.

### 全分片数据并行(FSDP: Dữ liệu hoàn toàn chia cắt song song)

FSDP kết hợp tính mở rộng của các đường bộ dữ liệu với hiệu quả lưu trữ của các mảnh. Mỗi GPU không lưu lại mô hình hoàn chỉnh, mà chỉ lưu lại các tham số, độ và trạng thái tối ưu hóa 1/N.

Mỗi cấp trước đến truyền tải trước, FSDP  thực hiện**全收集（All-gather）**, từ toàn bộ GPU  thu thập các tham số hoàn chỉnh đến mỗi GPU trong lưu trữ.**归约散发（Reduce-scatter）**, chia phần độ, để mỗi thẻ chỉ tồn tại 1/N độ.

**70B 模型在 8 张 GPU 上的计算：**

| 组件 | 不使用 FSDP | 使用 FSDP |
|-----------|-------------|-----------|
| 权重（FP16） | 每卡 140 GB | 每卡 17.5 GB |
| Adam 状态（FP32） | 每卡 560 GB | 每卡 70 GB |
| 梯度（FP16） | 每卡 140 GB | 每卡 17.5 GB |
| **总计** | **每卡 840 GB** | **每卡 105 GB** |

Không sử dụng FSDP,70B 模型 không thể đặt vào một GPU 80GB ⋅ 8 卡 sử dụng FSDP, mỗi卡 105GB, vv, vẫn không được đặt xuống ⋅ ít nhất 16 张卡才能低于每卡 80GB, hoặc kết hợp với kích hoạt kiểm tra điểm (Activation checkpointing), trong ngược thời gian tính toán重量 kích hoạt thay vì lưu chúng ⋅

Vì trước khi mỗi tầng được thu thập, chi phí giao thông cao hơn so với các bộ dữ liệu thông thường.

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

ZeRO của DeepSpeed, tức là Zero Redundancy Optimizer, khái niệm tương tự như FSDP, nhưng được phát triển độc lập bởi Microsoft. Nó xác định ba giai đoạn, phần cấp tăng dần:

| 阶段 | 分片内容 | 内存节省 | 通信 |
|-------|--------|---------------|---------------|
| ZeRO-1 | 仅优化器状态 | 约缩小 4 倍 | 与数据并行相同 |
| ZeRO-2 | 再加梯度 | 约缩小 8 倍 | 稍多 |
| ZeRO-3 | 再加参数 | 约缩小 N 倍，N 张 GPU | 每层全收集 |

ZeRO-3 等价于 FSDP,名称不同,机制相同.

DeepSpeed cũng giới thiệu ZeRO-Offload, sẽ tối ưu hóa trạng thái giải phóng (Offload) thành CPU 内存 dễ dàng hơn, nhưng có thể giải phóng GPU 内存.

### 混合精度训练(Mối đào tạo chính xác hỗn hợp)

现代训练同时 sử dụng nhiều kiểu floating point:

- **前向传播：**FP16 hoặc bộ não浮点格式(Brain Float 16,BF16),均为16位──内存为FP32的一半,张量核心(Tensor core) trên矩阵乘法快 2倍──
- **主权重（Master weights）：**FP32,32 位──由优化器维护,保证权重更新的数值精度──
- **损失缩放（Loss scaling）：**Phản hướng sẽ làm giảm lỗ nhân với số thường lớn, ngăn chặn FP16 梯度下溢为零;

BF16 có cùng phạm vi chỉ số, trung bình là chỉ số 8 điểm, nhưng độ chính xác giảm, số cuối chỉ là 7 điểm,FP32 là 23 điểm. Vì có thể biểu thị cùng phạm vi giá trị, nó rất ít cần mất tích giảm.FP16 có chỉ số 5 điểm, 10 điểm, có thể biểu thị giá trị nhỏ hơn, nhưng ở cấp độ số cực sẽ tràn hoặc tràn xuống.

Bộ xử lý lượng lớn của Google (Tensor Processing Unit, TPU) đã sử dụng BF16──NVIDIA A100、H100 đồng thời hỗ trợ FP16 và BF16── ngành công nghiệp đã chuyển sang BF16, vì nó đã mất nhiều sự cố giảm thiểu.

**7B 模型的内存比较：**

| 精度 | 权重 | 优化器 | 梯度 | 总计 |
|-----------|---------|-----------|-----------|-------|
| 全部 FP32 | 28 GB | 56 GB | 28 GB | 112 GB |
| 混合精度，BF16 + FP32 主权重 | 14 GB | 56 GB | 14 GB | 84 GB |

混合精度为这个模型节省28GB──不管怎么样, trạng thái của máy tối ưu hóa vẫn là FP32, nó chiếm phần lớn内存──

### Megatron-LM 与三维并行(Megatron-LM và 3D Parallelism)

Thực sự tập luyện lớn sẽ kết hợp với ba loại:

- Trong các nhóm**数据并行**, mở rộng批大小
- Trong phần sử dụng**张量并行**, tháo lớp xuống 8 张 GPU
- Trong thời điểm sử dụng**流水线并行**, chia các lớp thành các máy khác nhau

Llama 3 405B 在 16,384 张 H100 上的配置:
- 节点内 8 路张量并行, mỗi节点 8 张 GPU
- 节点间 16 路流水线并行,16 个流水线阶段
- 余余维度上 128 路数据并行,16,384 / 8 / 16 = 128

Đây là một phân tích 3 chiều, 8 x 16 x 128 = 16,384, làm cho việc đào tạo có thể mở rộng đến hàng ngàn GPU. Mỗi GPU nhìn thấy các phân đoạn dữ liệu khác nhau, đó là một tập hợp dữ liệu.

DeepSeek V3 采用不同方法──其混合专家架构每个词元只激活671B 参数中的37B──因此每张GPU只需计算活跃参数,并保存相应激活──它们使用2,048张H800 训练,不到Meta GPU 数的1/8,成本为$5.6M，Meta 则估计为 $100M:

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

## 动手实现(Construit It)

### 步骤 1:模拟数据并行(Bước 1: Chơi minh sự song song dữ liệu)

Đặt các lô phân chia thành GPU mô phỏng. Mỗi thẻ trên phân đoạn của mình thực hiện trước và truyền, tái trung bình 梯度, đây sử dụng giá trị mất mô phỏng.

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

NVIDIA 集合通信库 (NVIDIA Collective Communications Library, NCCL) thực hiện vòng形 toàn归约 (Ring all-reduce): mỗi卡 gửi đến hàng xóm 1/N 梯度, từ hàng xóm khác nhận 1/N, qua N-1 步骤, mỗi卡 đạt được trung bình hoàn chỉnh x。 tổng số lượng giao tiếp là 2 giá trị gradient_size x (N-1) /N,N 很大时接近梯度大小的 2 倍.

### 步骤 2:模拟张量并行(Bước 2: Chơi Ưu điểm song song vẹn Tensor)

Đưa trọng lượng của mô hình phân chia thành nhiều GPU, mỗi bộ xử lý phần của mô hình, tái hợp kết quả.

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

误差应恰好为零,或在机器精度 (机器精度) 范围内. 张量并行在数学上是精确的,结果与单卡完整矩阵乘法相同.

列并行(Column-parallel) 线性层分分输出维度,合并时拼接;行并行(Row-parallel) 拆分输入维度,合并时求和。Transformer 前网络的第一升维线性层用列并行,第二降维层用行并行,从而避免两层之间全归约──

### 步骤 3:模拟流水线并行(Bước 3: Chơi minh sự song song đường đường ống)

Đặt mô hình lớp tách ra GPU ảo, hiển thị các vấn đề về các loại khí trong giai đoạn kế tiếp của việc tính toán.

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

4 giai đoạn ∙ 1 số lượng nhỏ, tỷ lệ nén là 75%, bất cứ lúc nào trong 4张卡 có 3张空──16 số lượng nhỏ giảm xuống khoảng 19%── loại bỏ nén là một bộ nhớ: phải giữ lại tất cả các hoạt động trong các số đó.

### 步骤 4:内存计算器(Step 4: Máy tính bộ nhớ)

精确计算训练 tùy chỉnh kích thước mô hình trong bộ nhớ cần.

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

Đây là máy tính trả lời tất cả các máy học (Machine Learning, ML) các kỹ sư đều hỏi: I need how much张 GPU?输入模型规模,看是否放下──调整分片策略,直到单卡总内存低于80GB──

### 步骤 5:混合精度模拟(Step 5: Sự giả lập chính xác hỗn hợp)

So sánh FP32、FP16 và tập luyện độ chính xác hỗn hợp chiếm lượng bộ nhớ.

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

Phần lớn người ngạc nhiên nhất là: độ chính xác hỗn hợp sẽ không làm cho bộ nhớ giảm một nửa. Không có vấn đề là độ chính xác tính toán như thế nào, trạng thái của máy tối ưu hóa của Adam luôn sử dụng FP32。7B

## 实际应用( Sử dụng nó)

### 运行全部模拟(Run All Simulations)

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

## 交付成果(Ship It)

本课产 出 `outputs/prompt-distributed-training-planner.md` Mẫu nhập nhập quy mô và phần cứng có sẵn, phần này sẽ cung cấp một kế hoạch đào tạo phân tán đầy đủ:

## 练习(Các bài tập)

1. 修改内存计算器,加入激活检查点──启用后, chỉ mỗi K 层保存激活,典型 K=1,表示全部重算──展示内存与计算的权衡:节省多少内存,训练慢多少?

2. 扩展流水线并行模拟,实现 PipeDream 使用的一前向一反向(One Forward, One Backward,1F1B)调度──对 4 阶段、8 微批次,与简单调度比气泡比例──1F1B 更早开始反向传播,因此峰值内存应更小──

3. 实现梯度累积 (tạm dịch: 梯度累积) 模拟器── không phải là mỗi khối nhỏ sau toàn归归约, mà là tập trung K 步再归约──展示如何将通信减少 K 倍,同时得到相同的最终梯度,因此训练也相同──

4. 构建成本估计器──给定模型规模、目标词元数、GPU 类型,A100 为$2/hr，H100 为 $3,50/h, cũng như các chiến lược và ước tính tập luyện tổng chi phí USD.$100M，DeepSeek V3 约 $5,6M.

5. Để tính năng bộ nhớ tham gia ZeRO-Offload. giả định mỗi node CPU bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ bộ bộ bộ nhớ bộ nhớ bộ bộ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ bộ bộ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ nhớ bộ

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

## 延伸阅读(Vì tiếp tục đọc)

- [Rajbhandari 等，2020：《ZeRO：面向万亿参数模型训练的内存优化》](https://arxiv.org/abs/1910.02054)-- 定义三个分片阶段的 DeepSpeed ZeRO 论文
- [Shoeybi 等，2020：《Megatron-LM：利用模型并行训练数十亿参数语言模型》](https://arxiv.org/abs/1909.08053)-- NVIDIA 面向变压器 的张量并行
- [Narayanan 等，2021：《使用 Megatron-LM 在 GPU 集群上高效训练大规模语言模型》](https://arxiv.org/abs/2104.04473)-- 结合数据、张量、流水线的三维并行
- [Zhao 等，2023：《PyTorch FSDP：扩展全分片数据并行的经验》](https://arxiv.org/abs/2304.11277)-- PyTorch 原生 FSDP 实现
- [Llama 3 技术报告](https://arxiv.org/abs/2407.21783)-- 16,384 张 GPU 训练和三维并行细节
- [DeepSeek-V3 技术报告](https://arxiv.org/abs/2412.19437)-- 混合专家架构如何将训练成本降低一个数量级
