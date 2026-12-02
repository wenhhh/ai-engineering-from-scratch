# 推理优化(Tối ưu hóa suy luận)

> Đại ngôn ngữ模型推理由两个阶段组成──预填充(Prefill)并行处理提示词,受计算限制;解码(Decode) một lần tạo một từ元,受内存限制──每次优化都针对其中一个或两个阶段──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 01-08 课（Transformer 架构、注意力）
**Time:** ~120 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 实现键值缓存(Key-value Cache,KV Cache), loại bỏ tự归词元生成过程中的重复计算
- 解释大语言模型推理的预填充和解码阶段,以及两者为什么具有不同瓶(计算限制和内存限制)
- 实现连续批处理 (Bát liên tục) với分页注意力 (PageAtention) khái niệm, trong并发请求下最大化 GPU sử dụng tỷ lệ
- 比较推理优化技术(键值缓存、推测解码、FlashAttention) và lượng dung lượng và độ trì hoãn cân bằng

## 问题(Vấn đề)

Bạn đang sử dụng 4 张 A100 GPU trên Llama 3 70B── một người dùng duy nhất nhận được khoảng 50 từ mỗi giây, trông rất nhanh── sau đó 100 người dùng cùng truy cập vào điểm kết thúc, lượng dung lượng giảm cho mỗi người dùng mỗi giây 3 từ── bạn trả phí GPU 25.000 USD mỗi tháng, trả lời tốc độ nhưng người dùng gõ cũng chậm──

Từ 1 người dùng đến 100 người dùng, mô hình tự nó không thay đổi: trọng lượng, cấu trúc và vận hành toán học đều giống nhau. Sự thay đổi là cách điều chỉnh công việc. Phong phí của các phép tính đơn giản hơn 90% của GPU có thể sử dụng.

Đây không phải là vấn đề mở rộng, mà là vấn đề điều chỉnh.$25k 还是 $5k.

vLLM trên 4 张 A100-80GB trên triển khai Llama 3 70B, thấp并发时 mỗi người dùng đạt khoảng 50 từ mỗi giây; thông qua tiếp tục xử lý với PagedAttention, dưới 100 个并发请求 vẫn có thể duy trì mỗi người dùng 15-25 từ mỗi giây (Token Per Second, TPS) ⋅ không có những ưu đãi này, cùng một phần cứng trong đó chỉ có thể cung cấp cho mỗi người dùng 5 TPS⋅ cùng một GPU, cùng một mô hình, dung lượng nhưng khác nhau 4 lần⋅

## 概念(The Concept)

### 预填充与解码(Prefill vs Decode)

Mỗi yêu cầu về mô hình ngôn ngữ lớn có hai giai đoạn khác nhau.

**预填充（Prefill）**处理完整输入提示词――所有词元都已知,因此可以在整个序列上并行计算注意力――这是大型矩阵乘法,GPU 核心保持忙碌――瓶是计算:硬件每秒能提供多少浮点运算(浮点运算 per Second,FLOPS) ・A100 的BF16 算力为 312 TFLOPS――在单张A100 上,70B 模型处理 4,096 词元提示词的预充需要400ms――

**解码（Decode）**Một lần tạo ra một từ đầu ra. Mỗi từ mới quan tâm đến tất cả các từ trước, nhưng mỗi lần chuyển tiếp chỉ tạo ra một từ. Đường trọng lượng của mô hình có kích thước tương tự như khi lấp đầy trước, chỉ là gấp đôi với mô hình đơn lẻ, thay vì gấp đôi với mô hình. GPU  lõi hoàn thành tính toán trong vòng microsecond, sau đó chờ đợi một khối lượng trọng lượng tiếp theo từ bộ nhớ đến gửi.

```mermaid
graph LR
    subgraph "预填充（Prefill，计算受限）"
        P1["全部提示词词元"] --> P2["并行注意力"]
        P2 --> P3["充分利用矩阵乘法"]
    end

    subgraph "解码（Decode，内存受限）"
        D1["一次一个词元"] --> D2["串行生成"]
        D2 --> D3["等待内存读取"]
    end

    P3 --> D1
```

**运算字节比（Ops:byte Ratio）**Cũng gọi là số liệu cường độ (Arithmetic Intensity), thể hiện loại cân nặng này. Nó đo từ trong lưu trữ tải vào mỗi phần sau khi thực hiện bao nhiêu lần vận hành.

```
ops:byte ratio = FLOPs per token / bytes read from memory
```

预填一批 4,096 个词元时, mỗi tải vào một权重,约执行 4,096 lần乘运算,比例高,因此受计算限制──批大小为 1 的解码中, mỗi tải vào một权重,约执行 1 lần运算,比例低,因此受内存限制──

核心认识是:*解码受内存限制, vì tạo ra một từ ngữ cần phải đọc toàn bộ mô hình*──以下 mỗi điều tối ưu hóa, hoặc giảm lượng đọc, hoặc tăng lượng từ ngữ được xử lý mỗi lần đọc, hoặc hoàn toàn tránh đọc──

### 键值缓存(KV Cache)

Trong chú ý tính toán, mỗi từ từ của câu hỏi(Query)关注 tất cả các từ từ trước của khóa ((Key) và giá trị ((Value) 量── không lưu trữ, tạo thứ nhất từ cần phải tính lại trước N-1 từ từ từ từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên từ đầu tiên

键值缓存保存所有前词元的键值投投影──生成第 N 个词元时,只计算第 N 个词元的键和值,再与第 1 到N-1 个词元的缓存 K/V 拼接──

```mermaid
graph TD
    subgraph "不使用键值缓存（KV Cache）"
        A1["词元 5：重算词元 1-4 的 K,V"]
        A2["词元 6：重算词元 1-5 的 K,V"]
        A3["词元 7：重算词元 1-6 的 K,V"]
    end

    subgraph "使用键值缓存（KV Cache）"
        B1["词元 5：计算 K5,V5，从缓存读取 K1-4,V1-4"]
        B2["词元 6：计算 K6,V6，从缓存读取 K1-5,V1-5"]
        B3["词元 7：计算 K7,V7，从缓存读取 K1-6,V1-6"]
    end
```

**键值缓存的内存公式（Memory Formula for KV Cache）：**

```
KV cache size = 2 * num_layers * num_kv_heads * head_dim * seq_len * bytes_per_param
```

Đối với Llama 3 70B(80 层,采用分组查询注意力 GQA 的 8 个键值头,head_dim=128,BF16):

```
每词元（Per Token）: 2 * 80 * 8 * 128 * 2 bytes = 327,680 bytes = 320 KB
4,096 词元时: 320 KB * 4,096 = 1.28 GB
128K 词元时: 320 KB * 131,072 = 40 GB
```

Llama 3 70B đơn lần 128K trên các bài viết trên cuộc hội thoại về tiêu thụ 40 GB key value cache, chiếm một nửa A100 trong bộ nhớ.

### 连续批处理(Công vụ liên tục)

静态批处理(Static Batching) chờ N 个请求到齐,再一起处理,并在*全部*完成后才接收新请求――如果一个请求需要500个词元,另一个只需要10个,那么短请求完成后,它的槽位还需要置490个解码步骤――

连续批处理也称代级批处理(Iteration-level Batching), trong任一请求完成后立即将新请求插入批中──每个解码步骤都将重新评估批次──生成 10 个词元后完成的请求会立即被等待中的请求替换──

```mermaid
sequenceDiagram
    participant GPU
    participant R1 as 请求 1（50 词元）
    participant R2 as 请求 2（10 词元）
    participant R3 as 请求 3（30 词元）
    participant R4 as 请求 4（等待中）

    Note over GPU: 静态批处理（Static Batching）
    GPU->>R1: 处理批次 [R1, R2, R3]
    Note over R2: R2 在第 10 步完成
    Note over R2: 浪费 40 步……
    Note over R3: R3 在第 30 步完成
    Note over R3: 浪费 20 步……
    GPU->>R4: 第 50 步终于开始 R4

    Note over GPU: 连续批处理（Continuous Batching）
    GPU->>R1: 处理批次 [R1, R2, R3]
    Note over R2: R2 在第 10 步完成
    GPU->>R4: 第 11 步插入 R4
    Note over R3: R3 在第 30 步完成
```

Sự cải thiện dung lượng phụ thuộc vào sự khác biệt dung lượng ra ngoài. Khi dung lượng phù hợp, tiếp tục xử lý hàng loạt tương đương với dung lượng tĩnh.

### 分页注意力(PageAttention)

Mỗi yêu cầu của key value cache là một khối bộ nhớ liên tục. Khi yêu cầu đến và kết thúc, bộ nhớ xảy ra phân mảnh, giống như RAM trong hệ điều hành.

Từ vLLM PagedAttention sẽ áp dụng hệ điều hành như ảo内存 (Virtual Memory) vào key value缓存―― nó không dành cho mỗi yêu cầu phân phối các khối liên tục, mà phân phối cố định kích thước của các trang (Page) , thường mỗi trang 16 个词元―― trang có thể nằm ở bất kỳ vị trí nào trong GPU 物理内存―― trang (Page Table) đưa vị trí của mỗi yêu cầu về logic của các dòng thứ tự được映射 vào vị trí vật lý của trang (Page Table).

```mermaid
graph TD
    subgraph "连续分配（Contiguous Allocation）"
        C1["请求 A：2GB 块"]
        C2["[空闲：0.5GB]"]
        C3["请求 B：1GB 块"]
        C4["[空闲：1.5GB，但已碎片化]"]
    end

    subgraph "PagedAttention"
        P1["页池：256 页，每页 16 个词元"]
        P2["请求 A：页 3,7,12,45,88..."]
        P3["请求 B：页 1,4,9,22,67..."]
        P4["无碎片、无浪费"]
    end
```

PagedAttention còn hỗ trợ chia sẻ**写时复制（Copy-on-write）**Nếu 50 yêu cầu chia sẻ cùng một hệ thống提示词, các hàm chứa của các từ này chỉ tồn tại một lần, bởi tất cả 50 yêu cầu引用. Chỉ có khi yêu cầu xảy ra sự phân chia, tức là thông tin của người dùng khác nhau, bạn mới có được trang của mình.

vLLM  báo cáo,PagedAttention 使内存浪费接近零,约4%,而简单分配约60-80%.

### 推测解码(Tài mã dự đoán)

解码慢是因为它串行执行: tạo một từ,反进去, tái tạo thành một từ sau. Nhưng nếu có thể ít tốn kém đoán ra 5 từ sau đó, một lần nữa kiểm chứng chúng?

推测解码用小而快的**草稿模型（Draft Model）**生成 K 个候选词元,再由大型**目标模型（Target Model）**Trong một lần tiến hành truyền thông, xử lý tất cả các ứng cử viên K, đây giống như:并行、计算受限且高效. Nếu mô hình mục tiêu đồng ý dự thảo dự đoán, hãy chấp nhận tất cả các từ K trong thời gian tiến hành truyền thông của mô hình mục tiêu. Nếu ở vị trí j không phù hợp, hãy chấp nhận từ 1 đến j-1, bỏ qua các từ còn lại.

```mermaid
graph LR
    D["草稿模型（Draft Model，1B）"] -->|"生成 5 个词元<br/>~5ms"| C["候选词元： the cat sat on the"]
    C --> T["目标模型（Target Model，70B）"]
    T -->|"一次验证全部 5 个<br/>~70ms"| V{"匹配？"}
    V -->|"5 个中 4 个匹配"| A["75ms 接受 4 个词元<br/>串行需 280ms"]
    V -->|"第 5 个位置不匹配"| R["拒绝词元 5<br/>从目标模型重新采样"]
```

加速取决于**接受率（Acceptance Rate）**,即草稿预测与目标模型一致的频率──Llama 3 8B 为 Llama 3 70B 生成草稿时, điển hình chấp nhận tỷ lệ nhiệm vụ ngôn ngữ tự nhiên là 70-85%, đối ứng 2-3 倍解码加速──

推测解码的三种方法:

| 方法 | 草稿来源 | 接受率 | 开销 |
|--------|-------------|-----------------|----------|
| 草稿与目标（Draft-target，Leviathan 等） | 独立小模型 | 70-85% | 草稿模型内存 |
| EAGLE（Li 等） | 目标模型上的轻量头 | 75-90% | 约 1% 额外参数 |
| n 元语法查找（N-gram Lookup） | 词元 n 元语法表 | 40-60% | 可忽略 |

**EAGLE**Trong mô hình mục tiêu ẩn trên trạng thái đào tạo một đầu tự quay trở nhỏ ((Autoregressive Head), sử dụng mô hình mục tiêu倒数 2层特征预测下一词元的嵌入. Vì nó sử dụng mô hình mục tiêu biểu diễn bản thân, chứ không phải biểu diễn mô hình độc lập, do đó chỉ cần rất ít dư thừa để có thể nhận được tỷ lệ chấp nhận cao hơn.

**n 元语法推测解码（N-gram Speculative Decoding）**维护一张来自当前上下文或预建语料的 n 元语法续接表―― Nếu bản thảo phù hợp với nội dung của cuộc đối thoại đã xuất hiện trước đó, ví dụ như mô hình lặp lại, mã hoặc kết cấu xuất,就能在零神经网络开销下生效――平均接受率较低, nhưng mỗi lần đề xuất cơ bản không có chi phí――

推测解码在*数学精确*, phân bố đầu ra và phân bố mô hình mục tiêu hoàn toàn giống nhau, không gần gũi.

### 前缓存(Tầm trước Caching)

Nhiều yêu cầu chia sẻ cùng một dự trữ, ví dụ như các từ đề xuất hệ thống của chat máy tính, tìm kiếm tăng cường sản xuất các khối lượng trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra trên ra.

缓存保存常见前的键值缓存,并跨请求复用──带有已知前的新请求到来时,系统复制或引用已缓存的键值条目,只计算独有的后的键值──

Nếu tất cả các yêu cầu chia sẻ 2.000 词元的系统提示词, trước缓存 có thể dành cho mỗi yêu cầu khoảng 400ms 预充── mỗi giây 100 请求时, mỗi giây có thể tiết kiệm 40 giây GPU 计算, hơn một GPU 工作量──

SGLang's RadixAttention 使用基数树(Radix Tree, còn gọi là Trie) thực hiện trước缓存, theo từ元内容索引前──匹配已存在前的请求无需计算即可获得相应键值缓存──树还支持部分前匹配: Nếu một 2,000 词元前 có 1.500 词元与缓存条目相同,就复用这 1,500 个,只重算剩余500 个.

### 推理引擎(Tầm động cơ suy luận)

生产大语言模型服务 chủ yếu được điều hành bởi ba động cơ:

| 引擎 | 关键创新 | 最适合 |
|--------|---------------|----------|
| vLLM | PagedAttention、连续批处理 | 通用服务、最高兼容性 |
| SGLang | RadixAttention（前缀缓存）、结构化生成 | 多轮聊天机器人、约束解码 |
| TensorRT-LLM | NVIDIA 内核融合、FP8 量化 | NVIDIA 硬件上的最大单 GPU 吞吐量 |

**vLLM**Nó hỗ trợ mô hình rộng rãi nhất, hoạt động trên các nhà sản xuất GPU (NVIDIA, AMD, Intel), thông qua PagedAttention và tiếp tục xử lý để đạt được lượng lớn.

**SGLang**Dựa trên cơ sở tương tự như vLLM, tăng cường sử dụng trước 缓存 của RadixAttention, cũng như sử dụng trong lĩnh vực chuyên dụng của các chương trình mô hình ngôn ngữ lớn cấu trúc (Domain-specific Language, DSL) . Nếu tải trọng công việc liên quan đến nhiều vòng trò chuyện, sử dụng công cụ hoặc giải mã ràng buộc (JSON) 输出, chính thức biểu hiện dẫn đầu), SGLang 往往可通过前 复用获得高于 vLLM 2-5 倍的性能.

**TensorRT-LLM**Nó kết hợp vận hành, đặt sự chú ý, chuyển đổi và kích hoạt trong một lõi, sử dụng FP8 trên H100, và tích hợp NVIDIA Triton Inference Server để thực hiện triển khai sản xuất. Nó đạt được dung lượng GPU đơn cao nhất trên NVIDIA Hardware, nhưng việc configure nhiều hơn, và chỉ có thể sử dụng NVIDIA GPU.

Llama 3 70B 的实际数值(4 张 A100-80GB,BF16):

| 指标 | vLLM | SGLang | TensorRT-LLM |
|--------|------|--------|---------------|
| 吞吐量（1 个用户） | ~50 TPS | ~55 TPS | ~65 TPS |
| 吞吐量（100 个用户） | 总计 ~2,500 TPS | 总计 ~3,200 TPS | 总计 ~3,000 TPS |
| 首词元时间 | ~400ms | ~300ms（前缀命中） | ~350ms |
| 最大上下文 | 128K | 128K | 128K |

### 运算字节比框架 (The Ops:Byte Framework)

Không có phép đo, không thể tối ưu hóa.

```
计算上限（Compute Roof）：GPU 峰值 FLOPS
内存上限（Memory Roof）：peak bandwidth * ops:byte ratio
```

运算字节比较低 (解码、小批次) 时,会触及内存带宽上限. 增加算力, chẳng hạn như tăng tần suất hoặc số lượng lõi, không giúp gì.

运算字节比较高 (预填充、大批次) 时,会触及计算上限――优化内存带宽没有帮助――你需要更快的GPU、内核融合 (内核融合) 或降低精度,以获得更多的FLOPS――

| 场景 | ops:byte | 瓶颈 | 优化手段 |
|----------|----------|-------|---------------|
| 预填充，batch=1 | ~4,096 | 计算 | 内核融合、FP8 |
| 解码，batch=1 | ~1 | 内存 | 量化、键值压缩 |
| 解码，batch=32 | ~32 | 内存 | 更大批次、连续批处理 |
| 解码，batch=256 | ~256 | 过渡中 | 两者都重要 |
| 解码，batch=1024 | ~1,024 | 计算 | 内核融合、张量并行（Tensor Parallelism） |

A100 của giao thông điểm khoảng: ops:byte = 156(312 TFLOPS / 2 TB/s) ⋅ thấp hơn 156 ⋅ bị hạn chế trong bộ nhớ, cao hơn 156 ⋅ bị hạn chế trong tính toán ⋅ tiếp tục xử lý hàng loạt thông qua mỗi lần ⋅代装 vào nhiều hơn từ, làm cho giải mã gần đến giao thông điểm ⋅

```figure
context-window-slide
```

## 动手实现(Construit It)

### 第 1 步: từ零实现键值缓存(Bước 1: KV Cache từ đầu)

构建多头键值缓存,按层、按头储存键值投影,并展示内存增长规律──

```python
import numpy as np

class KVCache:
    def __init__(self, num_layers, num_heads, head_dim, max_seq_len, dtype=np.float16):
        self.num_layers = num_layers
        self.num_heads = num_heads
        self.head_dim = head_dim
        self.max_seq_len = max_seq_len
        self.dtype = dtype

        self.k_cache = np.zeros(
            (num_layers, num_heads, max_seq_len, head_dim), dtype=dtype
        )
        self.v_cache = np.zeros(
            (num_layers, num_heads, max_seq_len, head_dim), dtype=dtype
        )
        self.seq_len = 0

    def update(self, layer_idx, new_keys, new_values):
        num_new = new_keys.shape[1]
        end = self.seq_len + num_new
        self.k_cache[layer_idx, :, self.seq_len:end, :] = new_keys
        self.v_cache[layer_idx, :, self.seq_len:end, :] = new_values
        return (
            self.k_cache[layer_idx, :, :end, :],
            self.v_cache[layer_idx, :, :end, :]
        )

    def advance(self, num_tokens):
        self.seq_len += num_tokens

    def memory_bytes(self):
        return self.k_cache.nbytes + self.v_cache.nbytes

    def used_bytes(self):
        per_token = 2 * self.num_layers * self.num_heads * self.head_dim * np.dtype(self.dtype).itemsize
        return per_token * self.seq_len
```

### 第 2 步:带键值缓存的注意力(Bước 2: Cảnh sát với KV Cache)

Một đơn giản hóa nhiều đầu chú ý, trong giải mã bước sử dụng key value cache.

```python
def scaled_dot_product_attention(query, keys, values):
    head_dim = query.shape[-1]
    scores = np.matmul(query, keys.transpose(0, 1, 3, 2)) / np.sqrt(head_dim)
    seq_len_q = scores.shape[-2]
    seq_len_k = scores.shape[-1]
    if seq_len_q > 1:
        mask = np.triu(np.ones((seq_len_q, seq_len_k), dtype=np.float32), k=seq_len_k - seq_len_q + 1)
        scores = scores + mask * (-1e9)
    max_scores = np.max(scores, axis=-1, keepdims=True)
    exp_scores = np.exp(scores - max_scores)
    attn_weights = exp_scores / np.sum(exp_scores, axis=-1, keepdims=True)
    return np.matmul(attn_weights, values)


class MultiHeadAttention:
    def __init__(self, d_model, num_heads):
        self.num_heads = num_heads
        self.head_dim = d_model // num_heads
        scale = np.sqrt(2.0 / d_model)
        self.W_q = np.random.randn(d_model, d_model).astype(np.float32) * scale
        self.W_k = np.random.randn(d_model, d_model).astype(np.float32) * scale
        self.W_v = np.random.randn(d_model, d_model).astype(np.float32) * scale
        self.W_o = np.random.randn(d_model, d_model).astype(np.float32) * scale

    def forward(self, x, kv_cache=None, layer_idx=0):
        batch, seq_len, d_model = x.shape
        Q = np.matmul(x, self.W_q).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)
        K = np.matmul(x, self.W_k).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)
        V = np.matmul(x, self.W_v).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)

        if kv_cache is not None:
            K_full, V_full = kv_cache.update(layer_idx, K[0], V[0])
            K = K_full[np.newaxis, :, :, :]
            V = V_full[np.newaxis, :, :, :]
            if seq_len == 1:
                kv_cache.advance(1)

        attn_out = scaled_dot_product_attention(Q, K, V)
        attn_out = attn_out.transpose(0, 2, 1, 3).reshape(batch, -1, d_model)
        return np.matmul(attn_out, self.W_o)
```

### 第 3 步:连续批处理模拟器(Bước 3: Simulator Batching liên tục)

模拟静态批处理与连续批处理调度差异

```python
import heapq

class Request:
    def __init__(self, request_id, prompt_tokens, output_tokens, arrival_step):
        self.request_id = request_id
        self.prompt_tokens = prompt_tokens
        self.output_tokens = output_tokens
        self.arrival_step = arrival_step
        self.tokens_generated = 0
        self.start_step = None
        self.end_step = None

    def is_done(self):
        return self.tokens_generated >= self.output_tokens


def simulate_static_batching(requests, batch_size):
    step = 0
    completed = []
    queue = list(requests)
    queue.sort(key=lambda r: r.arrival_step)

    while queue:
        batch = []
        while queue and len(batch) < batch_size:
            r = queue.pop(0)
            r.start_step = max(step, r.arrival_step)
            batch.append(r)

        if batch:
            step = max(step, max(r.start_step for r in batch))
            max_output = max(r.output_tokens for r in batch)
            for r in batch:
                r.tokens_generated = r.output_tokens
                r.end_step = step + max_output
            step += max_output
            completed.extend(batch)

    return completed


def simulate_continuous_batching(requests, batch_size):
    step = 0
    completed = []
    queue = sorted(requests, key=lambda r: r.arrival_step)
    queue_idx = 0
    active = []
    waiting = []

    while queue_idx < len(queue) or active or waiting:
        while queue_idx < len(queue) and queue[queue_idx].arrival_step <= step:
            waiting.append(queue[queue_idx])
            queue_idx += 1

        while waiting and len(active) < batch_size:
            r = waiting.pop(0)
            r.start_step = step
            active.append(r)

        if not active:
            if waiting:
                step += 1
                continue
            elif queue_idx < len(queue):
                step = queue[queue_idx].arrival_step
                continue
            else:
                break

        for r in active:
            r.tokens_generated += 1

        done = [r for r in active if r.is_done()]
        for r in done:
            r.end_step = step + 1
            completed.append(r)
        active = [r for r in active if not r.is_done()]

        step += 1

    return completed


def batching_stats(completed):
    latencies = [r.end_step - r.arrival_step for r in completed]
    total_time = max(r.end_step for r in completed) - min(r.arrival_step for r in completed)
    total_tokens = sum(r.output_tokens for r in completed)
    return {
        "avg_latency": np.mean(latencies),
        "p50_latency": np.median(latencies),
        "p99_latency": np.percentile(latencies, 99),
        "total_time": total_time,
        "throughput": total_tokens / total_time if total_time > 0 else 0,
    }
```

### 第 4 步:前缓存(Step 4: Prefix Cache)

基于字典树 (字典树)                                                                                                                                                                                                                                                          

```python
class TrieNode:
    def __init__(self):
        self.children = {}
        self.kv_data = None
        self.hit_count = 0


class PrefixCache:
    def __init__(self, max_entries=1000):
        self.root = TrieNode()
        self.max_entries = max_entries
        self.total_entries = 0
        self.hits = 0
        self.misses = 0

    def _walk(self, token_ids):
        node = self.root
        depth = 0
        for tid in token_ids:
            if tid not in node.children:
                break
            node = node.children[tid]
            depth += 1
        return node, depth

    def lookup(self, token_ids):
        node, depth = self._walk(token_ids)
        if depth > 0:
            self.hits += 1
            current = self.root
            for tid in token_ids[:depth]:
                current = current.children[tid]
                current.hit_count += 1
            kv_entries = []
            current = self.root
            for tid in token_ids[:depth]:
                current = current.children[tid]
                if current.kv_data is not None:
                    kv_entries.append(current.kv_data)
            return depth, kv_entries
        self.misses += 1
        return 0, []

    def insert(self, token_ids, kv_per_token):
        node = self.root
        for i, tid in enumerate(token_ids):
            if tid not in node.children:
                if self.total_entries >= self.max_entries:
                    return i
                node.children[tid] = TrieNode()
                self.total_entries += 1
            node = node.children[tid]
            if i < len(kv_per_token):
                node.kv_data = kv_per_token[i]
        return len(token_ids)

    def hit_rate(self):
        total = self.hits + self.misses
        return self.hits / total if total > 0 else 0.0
```

### 第 5 步:推测解码模拟器(Bước 5: Kỹ thuật giải mã giả định)

Ưu điểm nhận được có thể cấu hình Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm Ưu điểm

```python
class DraftModel:
    def __init__(self, vocab_size, acceptance_rate=0.8):
        self.vocab_size = vocab_size
        self.acceptance_rate = acceptance_rate

    def generate(self, context, num_tokens):
        tokens = np.random.randint(0, self.vocab_size, size=num_tokens)
        return tokens

    def get_probs(self, context, token):
        probs = np.random.dirichlet(np.ones(self.vocab_size))
        return probs


class TargetModel:
    def __init__(self, vocab_size):
        self.vocab_size = vocab_size

    def get_probs(self, context, tokens=None):
        if tokens is not None:
            return [np.random.dirichlet(np.ones(self.vocab_size)) for _ in tokens]
        return np.random.dirichlet(np.ones(self.vocab_size))


def speculative_decode(draft_model, target_model, context, num_speculative=5,
                       draft_cost=1.0, target_cost=10.0, verify_cost=12.0):
    total_tokens = 0
    total_cost = 0.0
    accepted_counts = []
    context = list(context)

    max_tokens = 100

    while total_tokens < max_tokens:
        draft_tokens = draft_model.generate(context, num_speculative)
        total_cost += draft_cost * num_speculative

        target_probs = target_model.get_probs(context, draft_tokens)
        total_cost += verify_cost

        accepted = 0
        for i, token in enumerate(draft_tokens):
            draft_p = draft_model.get_probs(context + list(draft_tokens[:i]), token)
            target_p = target_probs[i]

            r = np.random.random()
            acceptance_prob = min(1.0, target_p[token] / (draft_p[token] + 1e-10))

            if r < draft_model.acceptance_rate:
                accepted += 1
                context.append(token)
                total_tokens += 1
            else:
                new_token = np.random.choice(draft_model.vocab_size, p=target_p)
                context.append(new_token)
                total_tokens += 1
                break

        accepted_counts.append(accepted)

        if accepted == num_speculative:
            bonus_probs = target_model.get_probs(context)
            bonus_token = np.random.choice(draft_model.vocab_size, p=bonus_probs)
            context.append(bonus_token)
            total_tokens += 1

    sequential_cost = total_tokens * target_cost
    return {
        "total_tokens": total_tokens,
        "speculative_cost": total_cost,
        "sequential_cost": sequential_cost,
        "speedup": sequential_cost / total_cost if total_cost > 0 else 1.0,
        "avg_accepted": np.mean(accepted_counts),
        "acceptance_rate": np.mean(accepted_counts) / num_speculative,
    }


def compare_speculation_strategies(vocab_size=1000, num_trials=20):
    results = {}

    for name, acceptance_rate, spec_tokens in [
        ("Draft-target (8B->70B)", 0.78, 5),
        ("EAGLE", 0.85, 6),
        ("N-gram", 0.50, 4),
        ("No speculation", 0.0, 0),
    ]:
        if spec_tokens == 0:
            results[name] = {
                "speedup": 1.0,
                "acceptance_rate": 0.0,
                "avg_accepted": 0.0,
            }
            continue

        trial_results = []
        for _ in range(num_trials):
            draft = DraftModel(vocab_size, acceptance_rate=acceptance_rate)
            target = TargetModel(vocab_size)
            context = list(np.random.randint(0, vocab_size, size=10))
            result = speculative_decode(draft, target, context, num_speculative=spec_tokens)
            trial_results.append(result)

        results[name] = {
            "speedup": np.mean([r["speedup"] for r in trial_results]),
            "acceptance_rate": np.mean([r["acceptance_rate"] for r in trial_results]),
            "avg_accepted": np.mean([r["avg_accepted"] for r in trial_results]),
        }

    return results
```

### 第 6 步:键值缓存内存分析器(Step 6: KV Cache Memory Profiiler)

计算真实模型配置的关键值缓存内存需求──

```python
MODEL_CONFIGS = {
    "Llama-3-8B": {
        "num_layers": 32, "num_kv_heads": 8, "head_dim": 128,
        "model_params_b": 8, "gqa": True,
    },
    "Llama-3-70B": {
        "num_layers": 80, "num_kv_heads": 8, "head_dim": 128,
        "model_params_b": 70, "gqa": True,
    },
    "Llama-3-405B": {
        "num_layers": 126, "num_kv_heads": 8, "head_dim": 128,
        "model_params_b": 405, "gqa": True,
    },
    "Mistral-7B": {
        "num_layers": 32, "num_kv_heads": 8, "head_dim": 128,
        "model_params_b": 7, "gqa": True,
    },
    "GPT-4-est": {
        "num_layers": 120, "num_kv_heads": 96, "head_dim": 128,
        "model_params_b": 1800, "gqa": False,
    },
}


def kv_cache_memory(config, seq_len, dtype_bytes=2):
    per_token = 2 * config["num_layers"] * config["num_kv_heads"] * config["head_dim"] * dtype_bytes
    total = per_token * seq_len
    return {
        "per_token_bytes": per_token,
        "per_token_kb": per_token / 1024,
        "total_bytes": total,
        "total_mb": total / (1024 ** 2),
        "total_gb": total / (1024 ** 3),
    }


def memory_budget(config, gpu_memory_gb, model_dtype_bytes=2, kv_dtype_bytes=2):
    model_memory_gb = config["model_params_b"] * 1e9 * model_dtype_bytes / (1024 ** 3)
    overhead_gb = gpu_memory_gb * 0.1
    available_for_kv = gpu_memory_gb - model_memory_gb - overhead_gb

    if available_for_kv <= 0:
        return {"error": "Model does not fit in GPU memory", "model_memory_gb": model_memory_gb}

    per_token = 2 * config["num_layers"] * config["num_kv_heads"] * config["head_dim"] * kv_dtype_bytes
    max_tokens = int(available_for_kv * (1024 ** 3) / per_token)

    return {
        "gpu_memory_gb": gpu_memory_gb,
        "model_memory_gb": round(model_memory_gb, 1),
        "overhead_gb": round(overhead_gb, 1),
        "available_for_kv_gb": round(available_for_kv, 1),
        "max_total_tokens": max_tokens,
        "max_users_at_2k": max_tokens // 2048,
        "max_users_at_4k": max_tokens // 4096,
        "max_users_at_32k": max_tokens // 32768,
    }
```

## 实际应用( Sử dụng nó)

Sử dụng vLLM:

```python
from vllm import LLM, SamplingParams

llm = LLM(
    model="meta-llama/Meta-Llama-3-70B-Instruct",
    tensor_parallel_size=4,
    enable_prefix_caching=True,
    max_model_len=8192,
    gpu_memory_utilization=0.9,
)

params = SamplingParams(temperature=0.7, max_tokens=256)
outputs = llm.generate(["Explain inference optimization in one paragraph."], params)
```

Sử dụng SGLang 实现前缓存与结构化输出:

```python
import sglang as sgl

@sgl.function
def classify(s, text):
    s += sgl.system("You are a classifier. Output JSON only.")
    s += sgl.user(f"Classify this text: {text}")
    s += sgl.assistant(sgl.gen("result", regex=r'\{"label": "(positive|negative|neutral)"\}'))

runtime = sgl.Runtime(model_path="meta-llama/Meta-Llama-3-70B-Instruct", tp_size=4)
sgl.set_default_backend(runtime)

results = classify.run_batch([
    {"text": "This product is amazing!"},
    {"text": "Terrible experience."},
    {"text": "It was okay I guess."},
])
```

Sử dụng TensorRT-LLM:

```python
import tensorrt_llm
from tensorrt_llm.runtime import ModelRunner

runner = ModelRunner.from_dir("./llama-70b-trt-engine/", rank=0)

outputs = runner.generate(
    batch_input_ids=[tokenizer.encode("Explain KV caching.")],
    max_new_tokens=256,
    temperature=0.7,
)
```

## 交付成果(Ship It)

本课产 出:
- `outputs/skill-inference-optimization.md`: dùng để chẩn đoán và tối ưu hóa kỹ năng dịch vụ

## 练习(Các bài tập)

1.  sửa đổi giá trị kho lưu trữ phân tích, so sánh FP16、FP8 và INT4  giá trị kho lưu trữ ⋅ đối với 4K trên trên dưới đây Llama 3 70B, tính toán triệc độ ở 4 张 A100-80GB trên số lượng người dùng lớn nhất ⋅INT4  giá trị kho lưu trữ ⋅ được tăng lên gần 4 lần ⋅

2. 扩展连续批处理模拟器, theo dõi GPU sử dụng率, tức là tỷ lệ của từng bước đã được lấp đầy các dung lượng.  Sử dụng dung lượng đầu ra theo phân phối của Pareto.

3. 实现分组查询注意力(Grouped-query Attention,GQA) phiên bản của key value缓存,使 `num_kv_heads < num_query_heads`❖ Llama 3 70B có 64 đầu truy vấn, nhưng chỉ có 8 đầu khóa.

4. 构建使用最近最少使用(Last Recently Used,LRU) 淘汰的前缓存──将最大_entries 设为500,生成 1,000 个请求, trong đó 60% 共享 5 个常见前之一──测量命中率,并与无限缓存比较──良好的淘汰策略应任务中率保持在 55%以上──

5. 扩展推测解码模拟器,实现 EAGLE-2 风格的树式推测──不再生成 K 个草稿词元的单链,而是生成候选树,例如 3层、每个层 2个分支,共 8个叶候选──比较每轮验证接受的总词元数与线性推测的差异──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 预填充（Prefill） | “处理提示词” | 并行计算所有输入词元的注意力；完整矩阵乘法使 GPU 核心忙碌，因此受计算限制 |
| 解码（Decode） | “生成词元” | 每次前向传播产生一个词元，每次读取完整模型权重；计算先于下一批权重到达而结束，因此受内存限制 |
| 键值缓存（KV Cache） | “缓存注意力状态” | 存储所有先前词元的键值投影，避免每个解码步骤重算，以内存换计算 |
| 连续批处理（Continuous Batching） | “动态批处理” | 任一请求完成后立即向运行批中插入新请求，每次解码迭代评估，而不等待整批完成 |
| 分页注意力（PagedAttention） | “键值缓存的虚拟内存” | 以固定大小页而非连续块分配键值缓存，消除内存碎片，并支持共享前缀的写时复制 |
| 推测解码（Speculative Decoding） | “起草并验证” | 快速草稿模型提出多个词元，再由目标模型一次前向传播验证；数学精确，可提速 2-3 倍 |
| EAGLE | “自推测解码” | 在目标模型自身隐藏状态上训练轻量头的推测解码变体，接受率高于独立草稿模型 |
| 前缀缓存（Prefix Caching） | “复用系统提示词键值” | 保存常见前缀（系统提示词、少样本示例）的已算键值条目，跨请求复用以跳过冗余预填充 |
| 运算字节比（Ops:byte Ratio） | “算术强度” | 计算运算数与内存读取字节数之比，决定工作负载受计算限制（高比值）还是内存限制（低比值） |
| 首词元时间（Time to First Token，TTFT） | “TTFT” | 从接收请求到产生首个输出词元的延迟，长提示词时主要由预填充时间决定 |

## 延伸阅读(Vì tiếp tục đọc)

- Kwon 等, sử dụng PagedAttention 高效管理大语言模型服务的内存(2023):vLLM 论文,引入分页键值缓存管理,如今已成为推理服务的行业标准
- Leviathan 等,通过推测解码实现变压器 快速推理(2023): đặt nền tảng luận văn, chứng minh bản thảo và chứng minh推测 có thể đạt được 2-3 lần tăng tốc đồng thời, duy trì phân bố mô hình mục tiêu chính xác
- Li 等,EAGLE: 推测采样需要重新思考特征不确定性(2024): tập luyện trên các đặc điểm của mô hình mục tiêu, thay vì sử dụng mô hình bản thảo độc lập, để tăng tỷ lệ chấp nhận
- Zheng 等,SGLang:高效执行结构化语言模型程序(2024): giới thiệu cho trước 缓存的RadixAttention, cũng như nhiều lần lớn ngôn ngữ模型调用程序的编程模型
- Williams 等, Roofline: Favour towards multi-nuclear architecture's intuitive visualization performance model(2009): bài luận về mô hình nhà đầu tiên, được hình thành bằng các tính toán từ các phân tích tính toán và các khung của kho lưu trữ
