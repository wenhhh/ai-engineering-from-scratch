# Jamba:SSM 与变压器 混合架构(Hybrid SSM-Transformer)

> 状态空间模型,SSM) với Transformer 追求的侧重点不同.Transformer 以二次复杂性的注意换取质量;SSM 通过递推推 (Recurrence)实现线性时间推理和恒定内存,但质量落后.AI21 的Jamba(2024 年 3 月) 和Jamba 1.5 月) sẽ được đưa vào cùng một mô hình: mỗi 7 tầng Mamba 配 1层 Transformer,隔块应用混合专家(Mích hợp các chuyên gia,MoE),256k trên cửa sổ cài đặt một khối 80GB GPU.Mamba课-3ICLR 2026) thông qua trạng thái không gian và nhiều đầu vào nhiều đầu ra Multi-Input Multi-Output,MIMO) SSM 增强.

**Type:** Learn
**Languages:** Python (stdlib, layer-mix calculator), Rust
**Prerequisites:** 阶段 10 · 14（开放模型架构）、阶段 10 · 17（原生稀疏注意力）
**Time:** 约 60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Giải thích ba thành phần cơ bản của khối Jamba: Transformer layer m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m m
- Từ các mô tả cao cấp về hình thức chuyển tiếp SSM, và tại sao có thể thực hiện các quy định trong bộ nhớ cố định.
- 计算 Jamba 在 256k 上下文 下键值缓存(Key-Value Cache,KV Cache) chiếm đóng, với Pure Transformer 比较──
- Nói出 Mamba-3 的三项创新:指数梯形离散化 (指数梯形离散化)                                                                                                                                                                                                                                                  

## 问题(Vấn đề)

Sự phức tạp của sự chú ý theo chiều dài thứ hai tăng lên, mô hình không gian trạng thái là tính tuyến tính. Sự khác biệt này sẽ tích lũy tăng lên: 256k từ trong mỗi đầu.

纯SSM 模型(Mamba、Mamba-2) trong bối rối quy mô nhỏ                                                                                                                                                                                                                                                     

Giải pháp trực tiếp là hai phần và sử dụng: xác định nhớ vị trí quan trọng sử dụng Transformer layer, vị trí khác sử dụng SSM layer, tái điều chỉnh tỷ lệ. Jamba lần đầu tiên phát hành được quy mô sản xuất: tổng tham số 52B, kích hoạt tham số 12B, 256k 上下文、单块 80GB GPU. Jamba 1.5家族 sẽ mở rộng đến tổng tham số 398B, kích hoạt tham số 94B, Mamba-3 ((ICLR 2026) là cơ sở tốt nhất hiện tại của SSM, có thể được xây dựng lại mô hình hỗn hợp.

本课阅读三篇论文, hình thành选择正确比例的思考框架──

## 概念(The Concept)

### Một trang hiểu SSM một SSM trong một trang)

 trạng thái không gian mô hình thông qua cố định `h`处理序列 `x_1, ..., x_N`- Có thể là:

```math
\begin{aligned}
h_t &= A h_{t-1} + B x_t \\
y_t &= C h_t
\end{aligned}
```

Mỗi bước, trạng thái thông qua đường động lực học (Linh động học)`A`演化,接收输入 `B x_t`, Xuất khẩu`C h_t``A, B, C`可以学习──关键性质是:计算 `y_t`Chỉ cần`h_{t-1}`和 `x_t`, không cần sớm hơn `x`内存恒定, mỗi từ đơn giản$O(1)$

建模质量的关键是 `A`Các nhà máy có thể sử dụng các hệ thống cấu trúc cao, tập luyện thời gian có thể làm như long卷积 (Long Convolution)`A, B, C`换为数据依赖参数,这就是选择性(Selektive) 的来源──Mamba-2(2024) tiếp tục đơn giản hóa cấu trúc,Mamba-3(2026)

关键性质: Đối với giải mã器大语言模型(Large Language Model,LLM),SSM 层 có thể trực tiếp thay thế chú ý tầng, sử dụng mỗi tầng cố định của trạng thái lớn thay thế ngày càng tăng KV 缓存。

### Jamba 块(Bộ Jamba)

Jamba 块 theo hai tầng sắp xếp:

- `l`: chú ý với tỷ lệ của Mamba.`l = 8`,即每7层 Mamba配 1层变压器,每组 7 Mamba + 1注意力 = 8层。
- `e`: MoE 频率。 Jamba 使用 `e = 2`, tức là một lớp ứng dụng MoE

块内层序列:

```
M  M  M  M  M  M  M  A    （7 层 Mamba + 1 层注意力（Attention））
|  M  |  M  |  M  |  M    （| 表示该位置应用 MoE）
```

Mỗi khối Jamba chứa 8 tầng. Sắp xếp 4 khối.

### Tại sao sử dụng 1:7 ví dụ:

AI21  đã thực hiện thử nghiệm tiêu hóa (消融实验) (Ablation): What attention with Mamba, for example, can simultaneously obtain the best unit parameter confusion and up below in memory ability in the long on down below assessment?

- 注意力过多(1:1): chất lượng tăng lên, nhưng bộ nhớ và tốc độ thay đổi.
- 注意力过少(1:15):内存表现好,但上下文内检索失败──
- Ưu điểm tốt nhất là 1: 7 hoặc 1: 8

直观理解:Tầng biến đổi chịu trách nhiệm xác định nhớ và trạng thái theo dõi, Mamba tầng thấp chi phí hoàn thành phần lớn xử lý.

### 位置编码(Tài mã vị trí)

Mamba Layer thông qua chuyển tiếp vị trí cảm nhận của mình. Ban đầu dựa trên mô hình hỗn hợp của Mamba, tầng chú ý của nó không sử dụng vị trí xoay nhúng (Rotary Position Embedding, RoPE), vì SSM Layer đã cung cấp thông tin vị trí.

### 内存预算 (Budget bộ nhớ)

Đối với hình dạng của Jamba-1: 32 tầng 28 Mamba + 4 chú ý, ẩn số 4096,32 个 chú ý đầu):

- KV 缓存(仅注意力层):256k、BF16 下为 `2 * 4 * 32 * 128 * 256k * 2 = 16 GB`, chỉ có 4 tầng chú ý đóng góp lưu trữ. Jamba đã được phát hành sử dụng 8 tầng của GQA của KV, do đó sẽ giảm xuống còn 4 GB, tức là số trong bài báo Jamba.
- SSM  trạng thái: mỗi词元前为 `28 * hidden * state_size`, nhưng mỗi trạng thái tầng lớn, không theo thứ tự tăng trưởng độ dài.`28 * 4096 * 16 * 2 = 3.7 MB`

Đối với cùng một kích thước ẩn 32 tầng 32 đầu hoàn toàn nhiều đầu chú ý`2 * 32 * 32 * 128 * 256k * 2 = 128 GB`△KV 缓存缩小8 倍──即使对比大多数 2024 年模型采用分组查询注意力(Grouped-Query Attention,GQA)(8) 基线(`2 * 32 * 8 * 128 * 256k * 2 = 32 GB`), có 32 đầu KV 1: 7 混合模型(16 GB) vẫn giảm 2 lần.

Đó là điều AI21 nói:  một khối 80GB GPU  hỗ trợ 256k 上下文── toàn bộ MHA 纯变压器 KV 缓存装不下; ngay cả GQA 基线 cũng không có không gian để lại cho quyền trọng lượng và kích hoạt, còn Jamba có thể──

### Mamba-3:2026 年的纯SSM 基线(Mamba-3: đường cơ sở của纯SSM vào năm 2026)

Mamba-3(ICLR 2026,arXiv:2603.15569) vì đơn thuần SSM 引入三项创新:

1. **指数梯形离散化（Exponential-Trapezoidal Discretization）。**Sử dụng biểu hiện lực mạnh hơn để thay thế Mamba-2 của 欧拉法离散化 (Euler-Method Discretization) .`x_t`Làm việc bên ngoài.

2. **复数状态更新（Complex-Valued State Update）。**Trước đây Mamba 系列将状态矩阵从复数(S4) đơn giản hóa thành thực đối角矩阵(Mamba),再简化 thành缩小单位矩阵(Mamba-2) ・・・Mamba-3 重新引入复数,等价格等价格等价格状态数据依赖旋转嵌入,恢复了先前实数简化损失状态跟踪能力──

3. **多输入多输出投影（Multi-Input Multi-Output，MIMO）。**Sử dụng mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô hình mô mô hình mô hình mô mô mô mô hình mô hình mô hình mô mô mô hình mô hình mô mô mô hình mô hình mô mô mô mô hình mô hình mô mô mô mô mô hình mô mô mô mô mô hình mô mô mô mô mô mô hình mô mô mô mô mô hình mô hình mô mô mô hình mô hình mô mô mô mô hình mô hình mô mô mô hình mô mô mô mô mô mô mô mô mô mô mô mô hình mô mô mô mô mô mô mô mô mô mô mô mô mô hình mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô mô

Trong 1.5B, tỷ lệ chính xác trung bình của Mamba-3 cao hơn Gated DeltaNet 0,6 个百分点; MIMO 变体 tăng lại 1,2 个点, tổng cộng tăng 1,8 个点.

Mamba-3 chưa được sử dụng để sản xuất mô hình hỗn hợp quy mô lớn, nhưng rõ ràng là ứng cử viên của phần SSM trong mô hình Jamba của thế hệ sau.

### 何時选择混合模型 ((Khi nào để đạt được một lai)

混合模型在以下情况占优:

- 上下文足够长(64k以上), làm cho KV của Pure Transformer 缓存 trở thành负担。
- 任务同时涉及短程结构 (short程结构) 适合SSM) 和长程回忆 (长程回忆) 需要变压器 (Transformer) 
- Hương vọng trong một GPU trong bộ nhớ trong ngân sách, trong khi KV 缓存 của đơn biến động tự nó là chưa có.

混合模型在以下情况不占优:

- 上下文短(小于 16k),SSM 开销没有价值,纯变压器即可──
- 任务 cần sự chú ý giữa tất cả các vị trí, ví dụ như suy luận sâu và qua văn bản, tập trung vào các mô hình hỗn hợp.
- 扩展至万亿参数前沿模型──目前纯变压器 + MLA + MoE(DeepSeek-V3 式) trong cạnh tranh năng lực.

### 竞争格局(Tình cảnh cạnh tranh)

| 模型 | 家族 | 规模 | 独特主张 |
|-------|--------|------|-------------|
| Mamba-2 | 纯 SSM | 3B | 线性时间、恒定内存 |
| Jamba | 混合 | 52B/12B | 80GB 上支持 256k |
| Jamba 1.5 Large | 混合 | 398B/94B | 企业级长上下文 |
| Mamba-3 | 纯 SSM | 1.5B（论文） | 恢复状态跟踪 |
| DeepSeek-V3 | 纯 Transformer + MoE | 671B/37B | 前沿能力 |

2026 格局: Pure Transformer MoE 主导前沿能力,混合模型则占占据 256k以上以上下文的细分领域──Mamba-3 trạng thái theo dõi tiến bộ có thể làm cho tỷ lệ hỗn hợp của thế hệ tiếp theo giảm thêm, tức là nhiều hơn SSM、 ít hơn sự chú ý──

```figure
swiglu-ffn
```

## 使用方法( Sử dụng nó)

`code/main.py`Đây là bộ máy tính bộ nhớ cấu trúc hỗn hợp.

- 目标上下文的 KV 缓存──
- SSM  trạng thái内存。
- Nhiều hình dạng mô hình trên dưới N dưới trong tổng lưu trữ.

计算器支持:

- 纯变压器 基线,KV 缓存随 N 增长。
- Jamba 式 1:7 混合──
- 纯SSM, hoàn toàn không có KV 缓存。

Ưu điểm số của hình dạng đã được phát hành trực tiếp từ Jamba-1 và Jamba-1.5 论文, giả tưởng biến thể được thông qua ngoại推得到──

Thực sự triển khai của Trung Quốc:

- 多数生产推理服务(vLLM、SGLang) hỗ trợ Jamba 和 Mamba, nhưng cần kiểm tra phiên bản cụ thể。
- 256k 上下文下,Jamba's内存优势体现为并发请求吞吐量──同样显存(Video RAM,VRAM)能容纳更多Jamba 序列──
- Mamba-3 chưa được sử dụng để sản xuất, hiện đang là 1,5B quy mô nghiên cứu dự kiến.

## 交付成果(Ship It)

本课产 出 `outputs/skill-hybrid-picker.md` Giới thiệu về các phương pháp phân phối và lưu trữ trong các mô hình biến đổi và các phương pháp phân phối.

## 练习(Các bài tập)

1. 运行 `code/main.py`,计算 32 层纯变压器 (隐藏维度 4096、32头) cùng hình dạng Jamba-1 混合模型在 256k 上下文的 KV 缓存――验证 AI21 论文声称的约8倍内存缩减――

2. 修改计算器,模拟 1:3 混合(4 Mamba: 1 Attention) 和 1:15 混合(14 Mamba: 1 Attention) ・・・ vẽ KV 缓存随比例变曲线──what proportion below KV 缓存等于SSM 状态内存?

3. 阅读 Jamba 论文(arXiv:2403.19887) 第 3 节──解释为何 Mamba-2 更快,AI21 却采用 Mamba-1──提示:混合架构消融部分记录原因──

4. 计算 Jamba 1.5 Lớn( tổng参数 398B、 kích hoạt参数 94B) chia tầng sử dụng MoE của các参数开销── với DeepSeek-V3(37B/671B) của tỷ lệ kích hoạt so sánh, giải thích tại sao Jamba 架构使激活比例更高──

5. 阅读 Mamba-3 论文(arXiv:2603.15569) 第 3 节──用三句话解释复数状态更新为何等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 状态空间模型（State Space Model，SSM） | “固定状态递推” | 使用可学习递推 `h_t = A h_{t-1} + B x_t` 的层，每词元内存恒定 |
| 选择性 SSM（Selective SSM） | “Mamba 的技巧” | 数据依赖的 A、B、C 参数，以线性时间提供类似门控的选择性 |
| 注意力与 Mamba 比例（Attention-to-Mamba Ratio） | “多少注意力层” | Jamba 中 `l = 8` 表示每 7 层 Mamba 配 1 层注意力 |
| Jamba 块（Jamba Block） | “8 层组” | 1 层注意力 + 7 层 Mamba，交替位置应用 MoE |
| SSM 状态（SSM State） | “隐藏缓冲区” | 每层固定大小状态，在 Mamba 层替代 KV 缓存 |
| 256k 上下文（256k Context） | “Jamba 的代表性数字” | Jamba-1 可在单块 80GB GPU 容纳的序列长度，纯 Transformer 在此规模做不到 |
| Mamba-3 | “2026 年纯 SSM” | 当前最佳纯 SSM 架构，采用复数状态与 MIMO，可作为重建混合模型的基线 |
| 多输入多输出（Multi-Input Multi-Output，MIMO） | “多输入多输出” | Mamba-3 用矩阵值投影替代逐特征标量投影的创新 |
| 指数梯形离散化（Exponential-Trapezoidal Discretization） | “Mamba-3 递推” | 更有表达力的递推，涵盖 Mamba-2 欧拉法离散化 |
| 混合架构（Hybrid Architecture） | “混合注意力与 SSM” | 交错排列 Transformer 和 SSM 层的模型，Jamba 是生产范例 |

## 延伸阅读(Vì tiếp tục đọc)

- [Lieber 等人：Jamba，一种混合 Transformer-Mamba 语言模型（arXiv:2403.19887）](https://arxiv.org/abs/2403.19887):原始 Jamba 论文、比例消融、256k 上下文主张。
- [AI21：Jamba 1.5，大规模混合 Transformer-Mamba（arXiv:2408.12570）](https://arxiv.org/abs/2408.12570): mở rộng后的家族,公开 398B/94B 和 12B/52B 版本──
- [Gu、Dao：Mamba，以选择性状态空间实现线性时间序列建模（arXiv:2312.00752）](https://arxiv.org/abs/2312.00752)Jamba 所 dựa trên lựa chọn SSM
- [Dao、Gu：Mamba-2（arXiv:2405.21060）](https://arxiv.org/abs/2405.21060): đơn giản hóa cấu trúc trạng thái không gian hậu
- [Lahoti 等人：Mamba-3（arXiv:2603.15569，ICLR 2026）](https://arxiv.org/abs/2603.15569):复数状态、MIMO 和 2026 năm纯SSM 前沿──
- [Gu 等人：用结构化状态空间高效建模长序列（arXiv:2111.00396）](https://arxiv.org/abs/2111.00396):S4 论文,LLM 中 SSM 谱系的起点──
