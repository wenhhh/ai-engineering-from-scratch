# 前缓存服务(Prefix-Cache Serving):RadixAttention 与 KV 复用

> Để sử dụng KV 缓存 như là một trong những nguồn tài nguyên có thể sử dụng được trong cây số gốc, cách điều chỉnh cũng thay đổi:缓存 cảm giác điều chỉnh không sử dụng vLLM trước tiên phục vụ, trước tiên phục vụ,FCFS), thay vì ưu tiên xử lý yêu cầu chia sẻ trước tiên dài hơn, thực tế tương đương với chiều sâu ưu tiên trải dài cây số, khiến các phân khúc nhiệt thành HBM. SGLang  quanh công cụ dịch vụ xây dựng này. Sử dụng ShareGPT 式 1K 提示词时,LOra 3.1 8B ở SGLang đạt khoảng 16.200 tok/s,vLLM khoảng 12.500, dẫn đầu khoảng 29%. Trên tải trọng công cụ cao hơn, đạt được lợi thế 6.4 lần.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化基数树缓存与缓存感知调度器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）、阶段 14（智能体式 RAG，Agentic RAG）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 绘制 RadixAttention:前如何存入基数树,同一分支下序列如何共享 KV块──
- 解释缓存感知调度(Cache-aware scheduling), cũng như tại sao FCFS không phù hợp với trước密集流量。
- 根据前缓存命中率和提示词长度分布,计算工作负载的预期加速比──
- Nói ra để 6,4 lần thu nhập không rơi không còn lời khuyên từ thứ tự quy định:.

## 问题背景 (vấn đề)

经典服务将每个请求的提示词当作不透明内容──即使5000 RAG 请求都以同样的2000 词元系统提示词和检查前导内容开头,vLLM 仍将这2,000 词元前预填5000次──GPU 反复做同样的工作──

关键 quan sát là: Smart Body và RAG 工作负载的提示词几乎总是有长共享前──系统提示词、工具模式、少样本示例、检索头、对话历史都会跨请求重复──若将该前的 KV 缓存存存一次后复用,就无需再预填──

RadixAttention 正如如此──词元以基数树索引, mỗi节点拥有从根到节点路径中词元序列的 KV块──新请求遍历树,词元匹配的节点就就复用其 KV块──预填成本变为与新增后成正比,而不是与完整提示词成正比──

难点在调度── Nếu hai yêu cầu chia sẻ 2.000 词元前, thứ ba chỉ chia sẻ 200 词元 trong số đó, bạn muốn cùng xử lý hai trước, để长前 ở lại HBM──FCFS 只是看谁先来,可能在下一个长前请求到来之前就淘汰热门分支──

## 核心概念 (Phái niệm)

### 基数树作为 KV 索引(Cây gốc như một chỉ số KV)

基数树也称压缩字典树(Compact trie), lưu trữ từ元序列── mỗi节点拥有一段词元范围及为其计算的 KV块,子节点将序列延长一个或多个词元──

```
根节点
 |- "你是一位乐于助人的助手……"      （2,000 词元，124 个 KV 块）
      |- "上下文：<doc A>……"        （500 词元，31 块）
           |- "问题：Alice……"       （80 词元，5 块）
           |- "问题：Bob……"         （95 词元，6 块）
      |- "上下文：<doc B>……"        （520 词元，33 块）
```

新请求包含系统提示词、上下文:<doc A>和问题:Carol──调度器遍历树:系统前匹配,复用 124块;doc-A 分支匹配,复用 31块;只为问题:Carol新分配 4块──预填需要处理 4块新词元,而没有树时需要160块,预填开销约节省40倍──

### 缓存感知调度(Cache-aware lập trình)

Nếu cache lặp lại đổi vào và đổi ra, sử dụng lại các cây số không có ý nghĩa.

1. **深度优先派发（Depth-first dispatch）**Từ hàng: Khi chọn một yêu cầu, chọn ưu tiên với tập hợp vận hành hiện tại nằm trong cùng một phần yêu cầu, để các phần nhiệt thành duy trì sự tồn tại.
2. **分支级 LRU，而非块级 LRU（LRU at branch level, not block level）**: loại bỏ toàn bộ phân nhánh, bắt đầu từ lá ngắn nhất trong thời gian sử dụng, thay vì một khối, làm cho hình dạng lưu trữ phù hợp với cây số cơ bản.

FCFS 违反两者──共享2000词元的请求排在仅共享50词元的请求后,为接纳后者,2,000词元分支被淘汰──

### 应记住的基准数值(Các số điểm chuẩn bạn nên ghi nhớ)

- Llama 3.1 8B、H100、ShareGPT 1K 提示词:SGLang 约 16,200 tok/s,vLLM 约 12,500,领先约 29%──
- Trước đây, các nhà nghiên cứu đã nghiên cứu về các vấn đề khác nhau trong ngành công nghiệp.
- 语音克隆工作负载:前缓存命中中率 86.4%。
- SGLang 客户生产命中率 là 50-99%, phụ thuộc vào lời khuyên từ quy định.
- Năm 2026 được triển khai lên 400.000+ khối GPU.

### 顺序陷(The order gotcha)

6.4 倍依赖一致的提示词模板顺序――如果客户端部分请求使用 `[system, tools, context, history, question]`, khác yêu cầu sử dụng `[system, context, tools, history, question]`, cây就找不到共享前──人眼看似共享前, đối với cây số cơ bản là hai thứ tự khác nhau──

Các kỹ sư có thể kiểm soát được:提示词模板就是缓存键── cố định序列,把系统提示词、工具、模式等不变内容放最前,随后放检索上下文,用户问题最后──不要把动态内容穿插到前中──

Ví dụ thực tế trong nghiên cứu: một khi chuyển nội dung động từ sự thay đổi trước khi lưu trữ, hãy để tỷ lệ lưu trữ dự phòng của một bộ phận tăng từ 7% lên 74%:

### 优势与局限的RadixAttention (Trong đó RadixAttention thắng và thua)

Có một tình huống thuận lợi:
- RAG: cùng kiểm tra trước导内容,不同问题──
- 智能体: cùng một phương tiện, khác nhau.
- 带长系统提示词的聊天──
- 首页 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航 文章导航

无优势、吞吐量 quay lại vLLM 水平的场景:
- 提示词的独特单次生成,如代码补全、无系统提示词的开放聊天──
- Mỗi yêu cầu đều được tạo ra trong các từ động tác.

### Tại sao đây là vấn đề điều chỉnh, không chỉ là vấn đề trong hạt nhân (Why this is a scheduler problem, not just a kernel problem)

KV 复用可实现为内核技巧──SGLang's洞见是: chỉ có điều chỉnh器 duy trì nhiệt门分支留,复用才有收益──简单的可用就复用策略会在混合负载下造成缓存动──基数树索引的调调度器,才将内核技巧变成29%的生产优势──

### Với vLLM (Vì tương tác với vLLM)

两者并非严格对立──2026年,vLLM 增加前缓存(`--enable-prefix-caching`(vLLC) và bộ chuyển hướng cảm nhận缓存, tức là Router vLLM thực hiện Rust  Sự khác biệt giảm nhưng chưa biến mất hoàn toàn: SGLang toàn bộ công nghệ  dựa trên cây số trước, vLLM 则 là hậu加. Trong tải trọng làm việc chủ yếu của trước, SGLang  vẫn là tùy chọn mặc định; trong các dịch vụ chung của mô hình trước, vLLM  vẫn tương đương hoặc tốt hơn.

```figure
roofline
```

## 实际应用( Sử dụng nó)

`code/main.py`实现简化基数树 KV 缓存与两种调度策略:FCFS 和缓存感知―― nó sử dụng cùng một tải trọng làm việc để chạy cả hai, báo cáo trước 缓存命中率及吞吐量差异, tái运行 顺序打乱的负载, hiển thị 6.4 倍优势如何崩──

[Inside an LLM Serving GPU](https://aiengineeringfromscratch.com/inside-an-llm-serving-gpu?workload=shared&shared=4096)Ví dụ giao tiếp cho thấy thực tế L4 运行中的基数缓存──四分组各自拥有 4,096 词的系统提示词──每组的第一请求会计算其提示词;当该提示词仍然留在缓存中时,同组后续请求只需要计算128 词的问题──关闭基数缓存后,中位首词的延迟会从479 ms 跃升到 14,706 ms──

## 交付成果(Ship It)

本课产 出 `outputs/skill-radix-scheduler-advisor.md` Theo mô tả tải trọng công việc, bao gồm: mô hình từ mẫu hình dạng, tìm kiếm mô hình, số lượng thuê nhà, đưa ra mô hình từ sắp xếp, cũng như kết luận liệu có được sử dụng SGLang hay không.

## 练习(Các bài tập)

1. 运行 `code/main.py`◊ Trong cùng tải trọng so sánh với FCFS và cảm giác lưu trữ, sự khác biệt từ dự trữ tiết kiệm, giải mã tiết kiệm hoặc xếp hàng chậm?
2. 修改负载,随机打乱提示词中 `[system, tools, context]`, tái chạy. Tỷ lệ số phận thay đổi như thế nào, vì sao?
3. 计算 Llama 3.1 8B 将 2,000 词元系统提示词作为基数树一个分支持持续存在的HBM 成本,与不复用前的16 序列批次比较──
4. 阅读 SGLang RadixAttention 论文,用三句话解释前密集负载下,树状 LRU 淘汰为何优于块状 LRU。
5. 客户报告缓存命中率 chỉ 8% 列出 ba nguyên nhân có thể, cũng như chẩn đoán thực hiện cho mỗi nguyên nhân

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| RadixAttention | “SGLang 那个机制” | 用基数树索引 KV 缓存，共享前缀复用块 |
| 基数树（Radix tree） | “压缩字典树” | 每节点拥有词元范围及其 KV 块的树 |
| 缓存感知调度器（Cache-aware scheduler） | “热门分支优先” | 优先处理共享驻留分支的请求 |
| 前缀缓存命中率（Prefix-cache hit rate） | “提示词有多少免费” | 由复用 KV 块提供的提示词词元比例 |
| 先来先服务（FCFS） | “先到先服务” | 会破坏前缀局部性的默认调度 |
| 分支级 LRU（Branch-level LRU） | “淘汰叶子” | 与基数树形状匹配的淘汰策略 |
| 提示词模板顺序（Prompt template ordering） | “缓存键” | 提示词组成部分的顺序决定树能共享什么 |
| 系统提示词固定驻留（System prompt pinning） | “驻留前缀” | 固定不变系统部分，避免反复淘汰抖动 |

## 延伸阅读(Vì tiếp tục đọc)

- [SGLang GitHub 仓库](https://github.com/sgl-project/sglang): nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn: nguồn:: nguồn: nguồn: nguồn:: nguồn:: nguồn:: nguồn::: nguồn:: nguồn:::: nguồn:: nguồn:::: nguồn:::: nguồn::::: nguồn:: nguồn:::: nguồn:::::::::::: nguồn:::::: nguồn::::::::::::::::::::::::::::::::::::::::::::::::::::::::
- [SGLang 文档](https://sgl-project.github.io/):RadixAttention 与调度细节──
- [SGLang 论文：高效编程大语言模型（arXiv:2312.07104）](https://arxiv.org/abs/2312.07104): thiết kế tham khảo:
- [LMSYS 博客：带 RadixAttention 的 SGLang](https://www.lmsys.org/blog/2024-01-17-sglang/):基准数值与调度依据
- [vLLM：前缀缓存](https://docs.vllm.ai/en/latest/features/automatic_prefix_caching/):vLLM  tự giống như thực hiện cây số, để so sánh
