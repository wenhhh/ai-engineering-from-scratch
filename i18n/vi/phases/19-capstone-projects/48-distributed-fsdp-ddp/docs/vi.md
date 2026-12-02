# Từ零实现分布式数据并行与FSDP (Distributed Data Parallel and FSDP from Scratch)

> Việc tập luyện nhiều quá trình là hai loại truyền thông tập hợp và một quy tắc: tham số phát sóng khi khởi động, độ trung bình sau khi truyền tải ngược, không bao giờ để cho các quá trình tạo ra sự phân biệt đối với các bước hiện tại.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 42 至 45 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Sử dụng `gloo`后端,在 N 个进程编号(Rank)间建立进程组(Process group),无需特殊硬件──
- 实现最小分布式数据并行(Distributed Data Parallel,DDP) 包装器,构建时广播参数,反向传播后全归约梯度──
- 证明 từng trình độ của toàn bộ kết quả kết quả phù hợp với các kết quả của các trình độ đơn trên các đầu vào.
- 实现全分片数据并行(Full Sharded Data Parallel,FSDP)参数分片示意: mỗi quá trình có đoạn,前向传播时收集完整张量,后释──

## 问题(Vấn đề)

模型能放进一个设备,数据集却不能――优化预算要求每秒看N 倍样本――第一手段是数据并行: mỗi进程使用同一模型处理批次的不同片段,优化器更新前平均梯度――第二手段是FSDP:模型也放进一个设备时,每个进程持有各参数的一部分,前向传播逐层重建完整张量――

难点是状态管理――参数在进程间漂移,运行会静默损坏―― chỉ có mức độ trung bình không trung bình mất,看板就会误导――集合通信后端无法就拓达成一致,运行会永久挂起―― giải pháp là viết một lần集合通信,不再信任自己无法复现的包装器――

本课在 CPU 运行,不假定 CUDA──`gloo`后端随每 PyTorch 构建提供,可使用 `torch.multiprocessing`工作进程;多 GPU 节点上切为 `nccl`, cấu trúc không thay đổi.

## 概念(The Concept)

```mermaid
flowchart TB
  init[rank 0 进程] --> seed[在 rank 0 按种子初始化模型]
  init --> spawn[启动 ranks 1..N-1]
  spawn --> pg[init_process_group: backend, world_size, master_addr, master_port]
  pg --> bcast[从 rank 0 广播模型参数]
  bcast --> loop[每进程训练循环]
  loop --> shard[每进程：自己的批次切片]
  shard --> fwd[本地前向 + 反向传播]
  fwd --> ar[all_reduce 梯度，除以 world_size]
  ar --> step[各进程用同一梯度执行 optimizer.step]
  step --> loop
```

### 关键的两种集合通信(Hai tập thể quan trọng)

| 集合通信 | 作用 | 时机 |
|------------|--------------|------|
| `broadcast` | 将一个进程的张量复制到其他全部进程 | 参数初始化、调度器状态、任意一对多同步 |
| `all_reduce` | 跨所有进程对张量求和、均值或最大值，每进程得到结果 | 反向传播后平均梯度 |
| `all_gather` | 各进程贡献一个张量，每进程得到拼接结果 | 逻辑值收集、FSDP 参数解除分片 |

DDP 契约是构造时`broadcast`, ngược lại truyền `all_reduce`❖ FSDP biểu tình gia tăng mỗi tầng trước`all_gather`

### 梯度平均匹配单进程梯度(Tỷ lệ trung bình của gradient phù hợp với gradient của một quá trình)

N 个进程 b 样本批次训练, phải tạo ra cùng thang tự với một quá trình N*B 批次训练.`max-abs-diff < 1e-3`

### FSDP示意(FSDP phác thảo)

```mermaid
flowchart LR
  param[完整参数] --> split[拆为 N 个等长扁平分片]
  split --> r0[rank 0 持有分片 0]
  split --> r1[rank 1 持有分片 1]
  split --> rN[rank N-1 持有分片 N-1]
  r0 --> gather[前向传播前 all_gather]
  r1 --> gather
  rN --> gather
  gather --> full[每进程持有完整张量]
  full --> fwd[经过本层前向传播]
  fwd --> drop[释放完整张量，只留分片]
```

Trong khi đó, các công trình được phát triển bởi các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, các nhà sản xuất, và các nhà sản xuất, và các nhà sản xuất, và các nhà sản xuất, và các nhà sản xuất, và các nhà sản xuất.

### CPU 与 gloo 后端(CPU và hậu kết)

Mục tiêu sản xuất là CUDA, nhưng trên CPU có cùng một đường mã.`gloo`là CPU 集合通信后端, so với GPU trên `nccl`慢多数级,API 却相同.`backend="gloo"`                          `torch.multiprocessing`Không`torchrun` khởi động quá trình; 两者最终调用相同 `torch.distributed` Nhiều GPU 节点 chỉ cần được thay đổi`backend="nccl"`、 thiết bị 张量, cũng như sử dụng `torchrun`n khởi động

```figure
cg-allreduce-ring
```

## 动手实现(Construit It)

`code/main.py`Đó là một giao dịch.

### 第 1 步:建立进程组(Stup 1: đưa ra nhóm quá trình)

```python
os.environ["MASTER_ADDR"] = "127.0.0.1"
os.environ["MASTER_PORT"] = str(port)
dist.init_process_group(backend="gloo", rank=rank, world_size=world_size)
```

`MASTER_ADDR`和 `MASTER_PORT`是聚点(Rendezvous): Mỗi quá trình kết nối cùng một端口 của cùng một máy chủ.

### 第 2 步:构造时广播(Bước 2: phát sóng trong quá trình xây dựng)

`MinimalDDP.__init__`遍历 tất cả các tham số và缓冲区,调用 `dist.broadcast(tensor, src=0)` Giá trị của thứ 0 trở thành tiêu chuẩn khởi nghiệp. Không có bước này, mỗi quá trình bắt đầu theo giống của riêng mình, từ bước đầu tiên đến phân biệt.

### 第 3 步:反向传播后全归约梯度(Bước 3: giảm tất cả các gradient sau khi ngược)

```python
def all_reduce_grads_(module, world_size):
    for p in module.parameters():
        if p.grad is None:
            p.grad = torch.zeros_like(p.data)
        dist.all_reduce(p.grad.data, op=dist.ReduceOp.SUM)
        p.grad.data.div_(world_size)
```

Mỗi quá trình cuối cùng đạt được cùng một mức độ trung bình.

### 第 4 步: chứng minh等价(Bước 4: chứng minh sự tương đương)

`manual_all_reduce_matches_single_process`Trong thứ hạng 0  xây dựng mô hình tương tự, sẽ hoàn toàn kết hợp thang sau với các quy trình đơn với các thang so sánh của việc tính toán nhập nhập, sự khác biệt tuyệt đối lớn nhất là khoảng 1e-8。

### 第 5 步:FSDP 往返(Bước 5: chuyến đi về FSDP)

`fsdp_round_trip_sketch`Để các tham số được chuẩn 填充`world_size`Số lượng nhiều hơn, cắt, thu thập hoàn toàn, xóa đi. Kết quả xây dựng lại của mỗi quá trình tương đương với giá trị ban đầu.

运行:

```bash
python3 code/main.py
```

默认进程总数为 2――两个 CPU 进程启动,通过 `gloo`通信,以零退出──`outputs/ddp-demo.json`记录 từng quy trình tham số và 完全归归后梯度范数 FSDP 往返结果 手工与参考梯度差──

## 实际应用( Sử dụng nó)

生产训练调用相同基本操作──PyTorch `DistributedDataParallel`增加: để toàn bộ quy mô với ngược chiều truyền tải 子, sẽ nhiều nhỏ quy mô tổng hợp một tập hợp giao tiếp phân桶 toàn bộ quy mô, cũng như 46 课使用`no_sync`上下文.

PyTorch FSDP 增加: mỗi tầng平参数视图,让每个进程拥有连续缓冲区; 下层解除分片与当前层计算重叠;以及可选的分片 CPU 卸载(Offload) ・・・

形式不变: khởi động时广播, ngược向后归约,参数放不下时分片──

## 交付成果(Ship It)

`outputs/skill-distributed-fsdp-ddp.md`Ứng dụng: CPU `gloo`、GPU dùng `nccl`建立进程组, sử dụng cấu trúc 广播、反向后归约的DDP外层包装模型,可选地根据FSDP示意的全部_集 模式分片参数──

## 练习(Các bài tập)

1. 用 `--world-size 4`运行, xác nhận các quá trình khác biệt của toàn bộ quá trình thấp hơn 1e-3。
2. 用 `dist.all_reduce(op=dist.ReduceOp.AVG)`替换手工平均,计时比较.
3. 给 DDP 包装器添加反向传播后子,让全归约与剩余反向计算重叠,测量实际耗时改善──
4. 实现 FSDP 重新分片: 前向传播后以本地分片取代完整张量, xác nhận mỗi quá trình内存下降──
5. Trong CUDA 机器上切后端为 `nccl`, ghi lại những thay đổi môi trường thay đổi, những gì không thay đổi.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 后端（Backend） | “gloo 或 nccl” | 实现集合通信的库，gloo 用于 CPU，nccl 用于 GPU |
| 进程总数（World size） | “总 rank 数” | 组内进程数，组是集合通信操作单位 |
| 进程编号（Rank） | “工作进程 ID” | 组内进程标识，从零编号 |
| 全归约（All-reduce） | “梯度求和” | 跨所有进程对张量求和，每进程得到相同结果 |
| 解除分片（Unshard） | “收集参数” | 通过 all_gather 从各进程切片重建完整张量 |

## 延伸阅读(Vì tiếp tục đọc)

- PyTorch `torch.distributed`文档:本课依赖的集合通信语义──
- `gloo`库的集合通信列表: 与 CUDA `nccl`基本操作形式相同──
- 阶段 19 第 46 课: dùng`no_sync`包裹 DDP 全归约的梯度累积模式──
- 阶段 19 第 47 课: áp dụng cho các hoạt động của DDP và FSDP
- PyTorch FSDP 文档:
