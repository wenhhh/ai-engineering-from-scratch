# 服务引擎内部机制(Serving Engine Internals):PageAttention、连续批处理与分块预填充

> Tiêu thụ của công cụ dịch vụ hiện đại dựa trên ba cơ chế mặc định tăng cường lẫn nhau, chứ không phải là một kỹ thuật đơn lẻ. Phương tiện: PageAtention 始终开启. 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连续批处理: 连`code/main.py`Trung thực hiện đơn giản hóa tiếp tục xử lý hàng, theo cách vLLM điều chỉnh trước khi lấp đầy và mã hóa.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化连续批处理调度器)
**Prerequisites:** 阶段 17 · 01（模型服务，Model Serving）、阶段 11（LLM 工程，LLM Engineering）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 将 PagedAttention  giải thích cho KV 缓存 phân phối, giải thích khối, bảng khối, và tại sao tỷ lệ sản xuất tải xuống mảnh nhỏ thấp hơn 4%
- 按代绘制连续批处理过程:完成的序列如何离开,新序列如何加入,而无需清空批次──
- Use a sentence describe分块预填充,并指出它保护的延迟标标标
- Trong khi kích hoạt tất cả các tối ưu hóa trước, đối chiếu các phiên bản sử dụng của các tính năng của vLLM.

## 问题背景 (vấn đề)

朴素 PyTorch 服务循环每次运行一个请求:分词、预填、解码直到EOS,然后返回。 Một người dùng có thể, một trăm người dùng khi đã trở thành một hàng chờ đợi kiên nhẫn。直观修复是静态批处理(static batching), nhưng nó sẽ sẽ mỗi yêu cầu được填充到窗口内最长提示词, sẽ mỗi lần giải mã được填充到最长期预期输出, toàn bộ hàng sẽ bị kéo dài nhất序列拖住。 bạn sẽ mãi mãi sử dụng không hoàn thành phí, Quick request 等待缓请求。

vLLM cùng lúc giải quyết ba vấn đề. Classic连续内存分配会让KV 缓存碎片占据60-80% GPU 显存,PagedAttention 避免这种浪费.连续批处理让请求在每次解码代之间加入和离开批次,使批次始终承担实际工作. 分块预填将32k 词元提示词切成约512 词元的片段,与解码交错执行,避免长提示词结 GPU 上所有解码词元.

Cách thức sản xuất tiêu chuẩn năm 2026 là toàn bộ. Bạn cần hiểu vai trò của chúng, vì các mô hình cố định đều xuất hiện trong điều chỉnh, chứ không phải mô hình.

## 核心概念 (Phái niệm)

### 将 PagedAttention hiểu为虚拟内存系统(PagedAttention như một hệ thống bộ nhớ ảo)

Mỗi chuỗi KV 缓存大小为 `num_layers × 2 × num_heads × head_dim × seq_len × bytes_per_element`Đối với 8192 词元 của Llama 3.3 70B,BF16 下 mỗi chuỗi là khoảng 1.25 GB. Nếu mỗi yêu cầu dự trữ 8192 位置, nhưng trung bình chỉ sử dụng 1500 词元,就浪费了约 82% dự留高带宽显存(HBM) ;;

PagedAttention 借鉴操作系统虚拟内存: KV của mỗi chuỗi 缓存不必连续,而是按固定大小的块分配,默认每块16 词元。 mỗi序列有块表(Block table),将逻辑词元位置映射到物理块 ID。序列超过已分配块时再加一块,完成时将块归回池中。

Tỷ lệ phân mảnh từ 60-80% của chương trình cổ điển giảm xuống 4% của PagedAttention dưới đây. Không cần phải mở cửa để bật PagedAttention, nó là phân phối viên duy nhất vLLM cung cấp.`--gpu-memory-utilization`,默认 0.9, nói với vLLM trong tải trọng và kích hoạt sau, cho KV khối dự trữ bao nhiêu HBM.

### 代级连续批处理(Phát liên tục ở cấp độ lặp lại)

旧式动态批处理 chờ một cửa sổ (ví dụ: 10 ms) 齐批次, sau đó thực hiện prefill và多轮解码, cho đến khi tất cả các序列 hoàn thành。快序列提前完成后, vị trí của nó置, chờ GPU 处理完慢序列。

连续批处理在每个解码步骤之间运行.`RUNNING`列表──每轮代:

1. Từ `RUNNING`移除刚达到 EOS 或 max_tokens 的序列──
2. 调度器检查等队列; nếu có một khối KV trống, hãy nhận một chuỗi mới, bao gồm cả chuỗi dự kiến lấp đầy hoặc khôi phục thực hiện.
3. Đối với hiện tại`RUNNING`Trung chuỗi thực hiện trước tính toán, mỗi chuỗi xuất một từ mới.

批次大小从不填充到固定数量――输出进度 序列共享一次融合前向计算――2026 年 vLLM sẽ gọi là `V1 scheduler`❖ Điều kiện không thay đổi chính là: điều chỉnh mỗi lần giải mã 代 chạy một lần, thay vì mỗi yêu cầu chạy một lần.

### 分块预填充保护 ITL 尾延迟(Tập trước mảnh bảo vệ đuôi ITL)

预填受计算限制──一块 H100 上,Llama 3.3 70B 处理 32k 词元提示词,仅预填就耗时约800 ms──预填运行时,批次中其他序列的解码词元都在等. 在服务循环中,一个长提示词的首词元延迟(TTFT),将变成其他数十位用户的词元间延迟(Inter-token latency,ITL) 尖峰──

Các khối dự trữ sẽ được dự trữ phân bổ thành khối cố định, mặc định 512 词元, từng khối điều chỉnh.

### 三种默认机制的交互(Ba mặc định tương tác)

Bộ xử lý hàng loạt cần được quy mô này để tránh toàn bộ bộ bộ phận được xếp lại khi nhận chuỗi mới.`RUNNING`Các quyết định được thực hiện trên danh sách, là một chiến lược điều chỉnh khác, chứ không phải là hệ thống độc lập.

Bạn không cần phải nhớ từng tham số, nhưng cần phải hiểu mục tiêu tối ưu hóa điều chỉnh: trong KV khối ngân sách,并受分块预充切约束,优化有效吞吐量(Goodput)。

### 核查兼容性矩阵

Trước khi kích hoạt nhiều chức năng, mỗi người kiểm tra bộ sưu tập hợp hợp tính tương thích của phiên bản vLLM cụ thể, vì các phiên bản khác nhau hỗ trợ các cấu trúc sẽ thay đổi. Bộ sưu tập chức năng v0.18.0 sẽ đưa ra tính tương thích với các khối dự trữ trước; các trang tính toán cũng liệt kê hai tình huống không tương thích: cho đến v0.15.0 dòng chảy, và cho đến v0.10.0 mô hình bản thảo đưa ra tính tương thích.`"method": "eagle3"`),详见阶段 17 · 05。

### 应记住的数值(Các con số bạn nên nhớ)

- Llama 3.3 70B FP8、H100 SXM5、128 并发, 三项全开:2,200-2,400 tok/s。
- 同一模型,默认 vLLM(无分块预填充): khoảng 1.800 tok/s。
- Đồng mô hình, đơn giản PyTorch 前向循环: khoảng 600 tok/s
- 生产负载下 PagedAttention 的 KV 碎片浪费:<4%──
- 混合 tải P99 ITL: kích hoạt分块预填约15 ms,未启动约50 ms

### 调度器的样子(What the scheduler looks like)

```
while True:
    finished = [s for s in RUNNING if s.is_done()]
    for s in finished: release_blocks(s); RUNNING.remove(s)

    while WAITING and have_free_blocks_for(WAITING[0]):
        s = WAITING.pop(0)
        allocate_initial_blocks(s)
        RUNNING.append(s)

    # schedule prefill chunks + decode in one batch
    batch = []
    for s in RUNNING:
        if s.in_prefill:
            batch.append(next_prefill_chunk(s))   # e.g. 512 tokens
        else:
            batch.append(decode_one_token(s))     # 1 token

    run_forward(batch)                            # one fused GPU call
```

`code/main.py`Chính là một vòng lặp thực hiện với Python  chuẩn thư viện, sử dụng các từ hình thức và tiền hướng tính toán trì hoãn. Sau khi chạy, bạn có thể xem phân khối dự trữ làm thế nào để giải mã chuỗi tiếp tục tiến bộ trong thời gian dự trữ dài.

```figure
tensor-parallel
```

## 实际应用( Sử dụng nó)

`code/main.py`模拟支持功能开关的 vLLM 式调度器──运行它,观察:

- `NAIVE`模式: một lần một yêu cầu, không xử lý.
- `STATIC`模式:填充并等待,即经典批处理──
- `CONTINUOUS`模式: mỗi lần 代 thực hiện nhận và giải phóng
- `CONTINUOUS + CHUNKED`模式:预填充片段与解码交错执行──

输出展示总吞吐量(每虚拟秒词元数) 、平均 TTFT 和 P99 ITL──混合流量下,`CONTINUOUS + CHUNKED`Đây là một đường nên chiếm ưu thế.

## 交付成果(Ship It)

本课产 出 `outputs/skill-vllm-scheduler-reader.md` Cài đặt dịch vụ nhập khẩu, bao gồm số lượng lớn, KV  hiển thị sử dụng tỷ lệ, dự kiến đầy đủ khối lượng lớn và dự đoán phân giải mã, đó là có được chẩn đoán điều chỉnh, chỉ ra những trong ba cơ chế giả định cấu thành các chai, cũng như nên điều chỉnh những gì.

## 练习(Các bài tập)

1. 运行 `code/main.py`◊ trong dài hạn yêu cầu hỗn hợp tải trọng làm việc`STATIC`Với`CONTINUOUS`❖ Sự khác biệt dung lượng từ hiệu quả prefill, hiệu quả giải mã, hay hậu quả chậm?
2. 修改简化调度器, tăng `--max-num-batched-tokens`H100 上运行 Llama 3.3 70B FP8 时,正确值是多少?提示: nó phụ thuộc vào KV khối 块大小和空块数, chứ không phải là nguyên thủy HBM 容量。
3. 重读 vLLM v0.18.0 发行说明,列出互斥参数组合──
4. Đối với 1.000 个请求的轨迹计算 KV 缓存碎片浪费:平均输出 1,500 词元,标准差 600 词元――比较(a) Mỗi yêu cầu theo tối đa 8192 连续分配,(b) PagedAttention Mỗi khối 16 词元――
5. 用一段话解释为何分块预填充改善P99 ITL, nhưng sử dụng đơn lẻ không làm tăng dung lượng.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| PagedAttention | “KV 技巧” | KV 缓存固定大小块分配器，碎片率 <4% |
| 块表（Block table） | “页表” | 每序列从逻辑词元位置到物理 KV 块的映射 |
| 连续批处理（Continuous batching） | “正确的动态批处理” | 每次解码迭代都做出接纳与释放决策 |
| 分块预填充（Chunked prefill） | “拆分预填充” | 将长预填充分成 512 词元片段，与解码交错执行 |
| 首词元延迟（TTFT） | “首个词元时间” | 预填充、排队与网络耗时之和，长提示词下由预填充主导 |
| 词元间延迟（ITL） | “词元之间的延迟” | 相邻解码词元的时间间隔，主要受批次大小影响 |
| 有效吞吐量（Goodput） | “满足 SLO 的吞吐量” | 仍能达到 TTFT 和 ITL 目标的请求/秒（阶段 17 · 08 将其报告为满足要求的请求占比） |
| V1 调度器 | “新调度器” | vLLM 在 2026 年使用的调度器；通过分块预填充执行连续批处理 |
| `--gpu-memory-utilization` | “显存旋钮” | 加载权重和激活后，为 KV 块预留的 HBM 比例 |

## 延伸阅读(Vì tiếp tục đọc)

- [vLLM 文档：推测解码](https://docs.vllm.ai/en/latest/features/spec_decode/):分块预填充与推测解码兼容性的官方资料──
- [vLLM 发行说明（NVIDIA）](https://docs.nvidia.com/deeplearning/frameworks/vllm-release-notes/index.html):2026 năm phát hành节奏和版本特定行为──
- [vLLM 博客：PagedAttention](https://blog.vllm.ai/2023/06/20/vllm.html): ban đầu介绍文章, cho đến nay vẫn xác định cách hiểu về phân phối này.
- [PagedAttention 论文（arXiv:2309.06180）](https://arxiv.org/abs/2309.06180): phân tích mảnh vỡ và thiết kế điều chỉnh
- [Aleksa Gordic：深入 vLLM](https://www.aleksagordic.com/blog/vllm):附火焰图的 V1 调度器详解──
