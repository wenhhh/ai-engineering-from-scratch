# 端到端分布式训练 (Tập trình phân phối từ cuối đến cuối)

> Chương 76 đến 80  Các bài học xây dựng một phần, đây sẽ tập hợp chúng: trong 4 模拟级 上训练微型 GPT, sử dụng DDP 同步梯度、ZeRO-1 分片优化器状态, và trong khi đó lưu giữ 分片检查点──演示运行 20 步后自行结束,打印损失曲线和内存分析,写出可恢复检查点──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 路线 C 第 42–49 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Để tạo ra một vòng tròn tập luyện, bạn sẽ có thể làm việc với các chuyên gia chuyên môn.
- Trong các ngôn ngữ nhỏ,跨 4 个模拟级 训练两层 Transformer 语言模型 20 步──
- 印逐步损失表、逐级内存分析,以及在相同的世界尺寸 恢复后逐字节相同的检查点清单──
- 论证组合:前课各部分可独立测试,本课证明它们能够组合──

## 问题(Vấn đề)

综合实践(Capstone) chứng minh各部分能配合──第 76 课实现集合通信,第 77 课包装为DDP,第 78 课用减少_散分优化器状态,第 79 课分析流水线,第 80 课保存分片检查点──每课独立并有自己的测试──真实训练同时使用所有原语;组合错误会导致损失发散、检查点无法恢复,或逐级内存应降却增长──

本课运行端到端演示,验证四个不变量: a) 20 步损失在浮点噪音内单调下降; b) Mỗi bước cấp 参数范数相同; c) Mỗi cấp 优化器内存等于 ZeRO-1 公式 12P/N 字节; d) 第 10 步检查点重启后加载逐字节相同;;演示自行结束:20 步单命令、退出码 0。

## 概念(The Concept)

```mermaid
flowchart TB
  A[启动 4 个 rank] --> B[广播 GPT 初始参数]
  B --> C[循环 20 步：rank 本地批次前向 + 反向]
  C --> D[ZeRO-1 更新：reduce_scatter 梯度 + 分片 Adam + allgather 参数]
  D --> E[第 10 步：保存分片检查点]
  E --> F[继续到第 20 步]
  F --> G[内存分析 + 恢复验证 + 退出 0]
```

### 微型 GPT(The mini GPT)

模型刻意小:2 个 Transformer 块、嵌入维度 32、4 个注意力头、词表 64、序列长 16、批大小 4, chỉ có vài ngàn参数──又足够大,可检查所有连接决策:多头注意力走向标准掩码路径,LayerNorm 有需要同步的权重,语言模型头是投影回词表的独立线性层──同时小到4 CPU级 跑20步只需几秒──

### 组合规则(Các quy tắc cấu thành)

| 课程部分 | 负责内容 | 留给循环的工作 |
|--------------|--------------|----------------------------|
| DDP 广播 | 初始参数同步 | 构造时调用一次 |
| ZeRO-1 更新 | 梯度同步、主副本更新、参数广播 | 每步调用一次，替代 optimiser.step |
| 分片检查点 | 持久化逐 rank 状态，带 sha256 清单 | 通过 allgather 收集状态后，在 rank 0 调用 |
| 训练循环 | 前向、反向、损失日志 | 按顺序调用上述三者 |

循环不需要知道减少_scatter或聚文件──ZeRO与检查点模块暴露于狭接口,由循环组合──

### 为何微型 GPT而非 MLP(Tại sao là một GPT nhỏ hơn là chỉ một MLP)

第 77 课 MLP 足以验证梯度同步。微型 GPT 增加三点:覆盖词表的独立语言模型头本课为清晰不共享权重;完整 GPT 通常与词元嵌入共享);softmax+交叉损失(比 MSE 有更多数值边界);不对称前向(嵌入后,每层注意力再会 MLP)。综合实践若坚持 MLP,掩盖组合是否正确处理 LayerNorm或嵌入层梯度形状──

### 自行结束 nghĩa là rút khỏi 0(Tự kết thúc nghĩa là thoát ra 0)

循环固定运行 20 步后退出──无 `while True`, không có người can thiệp, không được phục hồi từ trạng thái bên ngoài. Có thể có người có giá trị để làm việc.

```figure
ci-distributed-assembly
```

## 动手实现(Construit It)

`code/main.py`实现:

- `MiniGPT`: 2 tầng Transformer,带掩码自注意力和独立语言模型头――
- `make_corpus(seed, total_tokens)`: xác định性 下一词元预测数据──
- `_train_worker`: Mỗi cấp độ  khởi động;广播初始参数、运行循环、调用 ZeRO 更新,在第10步写分片检查点──
- `verify_resume`: trong quá trình tải lại bước 10 kiểm tra, đoạn bảo quản phần chủ cùng với đoạn ghi nhớ nhanh mỗi chữ.
- `main`: sắp xếp toàn bộ trình bày, in mất biểu đồ, trong bộ nhớ phân tích và xác minh kết quả.

运行:

```bash
python3 code/main.py
```

输出:20 行损失表、4 行逐级 内存分析、检查点清单,成功时输出 RESUM VERIFIED──

## 真实生产模式(Phần thức sản xuất trong tự nhiên)

三种模式使组合适用于 thực hành.

**每 K 分钟而非每 K 步保存。**步时随序列长度和微批次数变化──10 分钟保存周期不论模型大小都覆盖相同计算时间──本课为简单按步,生产按实际时间──

**尽早检测发散。**生产在反向后加入 NaN 防护和损失突增检测; bước mất nhảy lên hơn 2 lần, ngay trên vòng quay trên điểm kiểm tra, không cho phép tối ưu hóa tiếp tục vào trạng thái suy giảm.

**跨 rank 聚合内存分析。**Thực hành trong các cấp trong lưu trữ khác nhau, ví dụ: cấp độ lớn nhất dòng chảy dòng nước ở đó có nhiều hoạt động hơn.

## 实际应用( Sử dụng nó)

生产模式:

- **DeepSpeed。**Một cấu trúc dưới组合 DDP、ZeRO、流水线和激活检查点──本课是其结构缩影──
- **PyTorch FSDP。**Định nghĩa của phương pháp ứng phó`ShardingStrategy.SHARD_GRAD_OP`của `FullyShardedDataParallel`Đối phó với ZeRO-2:
- **NeMo 和 Megatron-LM。**Để mô hình lớn nhất tăng 张量并行, phần còn lại của cấu trúc giống nhau.

## 交付成果(Ship It)

本路線到此结束──六课合起来,是真实团队采用 DeepSpeed 前会构建的分布式训练子系统;抽象已对照全体验,失效模式也已检查──阶段 17(基础设施与生产) chịu trách nhiệm đưa nó đến thực tế集群──

## 练习(Các bài tập)

1. Để tập trung vào các phân đoạn, kiểm tra mất tích với các cấp độ đơn 基线一致── hai cấp độ mỗi người có một nửa đầu, tập trung vào các kết quả giảm tất cả──
2. 跨 4 微批次累积梯度, chứng minh bằng một批次大梯度.
3. 加入真正从第十步恢复训练到第二十步的路径,最终损失与原运行相同.
4. sẽ chỉ định 损失 梯度范数 步时) dẫn ra JSONL, cung cấp sau sự kiện可视化.
5. 加入损失突增时回滚上检查点的 NaN 防护,通过单步学习率乘强增数,检查回滚──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 端到端（End-to-end） | “全部连起来” | 一次运行组合各部分，而非逐部分单元测试 |
| 内存分析（Memory profile） | “每 rank GB” | 各 rank 参数、梯度、优化器状态所占字节 |
| 恢复契约（Resume contract） | “保存和加载” | 检查点往返后逐 rank 状态逐字节相同 |
| 自行结束（Self-terminating） | “有界运行” | 固定步数，完成退出 0，无人在回路 |

## 延伸阅读(Vì tiếp tục đọc)

- [DeepSpeed 端到端训练（End-to-end training）教程](https://www.deepspeed.ai/getting-started/)
- [PyTorch FSDP 高级（Advanced）教程](https://pytorch.org/tutorials/intermediate/FSDP_advanced_tutorial.html)
- [Megatron-LM 训练脚本（Training script）参考](https://github.com/NVIDIA/Megatron-LM)
- 阶段 19 第 7680 课:本课组合的各部分
- 阶段 17: 将组合迁移到真实集群
