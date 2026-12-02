# 提示词缓存与语义缓存经济性(Tầm Caching và Kinh tế Caching ngữ nghĩa)

> **定价快照日期：2026-04。**Các giá trị số sau đây được lấy từ bảng giá trị dịch vụ của các nhà tuyển dụng khi phát hành bài học này; đối với các nguồn dẫn trước, nên dựa trên các tài liệu kiểm tra liên kết.

> 缓存有两层──L2 是服务商级提示词/前缓存,复用重复前的注意力 KV──Anthropic 文档宣称长提示词成本最多降低90%、延迟降低85%;Claude 3.5 Sonnet 缓存读取$0.30/M，新输入 $3.00/M,TTL cho 5 phút, 1 giờ TTL  chọn viết tiền thưởng dựa trên giá 2 lần so với giá trị cơ bản(docs.anthropic.com,2026-04)。OpenAI đối với ≥1024 词元提示词自动缓存,缓存输入 so với đầu vào mới giảm giá khoảng 90%(platform.openai.com,2026-04), các mô hình chính xác tỷ lệ phí thực hiện tỷ lệ phí thực hiện ◦L1 là ứng dụng cấp ngữ nghĩa缓存(Semantic caching), cài đặt hoàn toàn vượt quá LLM.

**Type:** Learn
**Languages:** Python (标准库，简化双层缓存模拟器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）、阶段 17 · 06（SGLang RadixAttention）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 区分 L2 提示词/前缓存,即服务商 KV 复用,与 L1 语义缓存,即相似提示词绕过 LLM。
- 解释  Antropic 的`cache_control`显式标记,以及 5 分钟、1 小时两种 TTL 和价格倍数──
- 根据命中率、提示词/响应比例和词元价格,计算预期月度节省。
-  chỉ ra việc tăng trưởng tài khoản 5-10 lần so với mô hình đồng hóa, cũng như tỷ lệ sụp đổ trong nhiệm vụ

## 问题背景 (vấn đề)

RAG 服务加提示词缓存,账单不变――测得命中率只有7%――提示词看似静态,实际系统提示词含精确到分钟的日期、请求 ID,以及为了多样性随机重排的例子――每个请求都写新条目,读取为零――

Một tình huống khác là máy tính thông minh cho mỗi người dùng và thực hiện 10 lần điều chỉnh công cụ, 10 lần trong lần đầu tiên ghi nhớ trước khi hoàn thành và đến với nhà cung cấp dịch vụ.

缓存 là một bộ thỏa thuận, chứ không phải là một open; hai tầng đối phó với hai kiểu cố định.

## 核心概念 (Phái niệm)

### L2: dịch vụ商提示词/前缓存(L2  dịch vụ prompt/prefix caching)

服务商保存可缓存前的注意力 KV,下个匹配请求复用──你支付一次写入费,后续读取接近免费──

**Anthropic（Claude 3.5 / 3.7 / 4 系列）**: request中显式设置 `cache_control`,标记可缓存块──TTL 为 5 分钟时写入费 1.25 倍,1 小时时 2 倍──Claude 3.5 Sonnet 缓存读取 $0.30/M，对比新输入 $3.00/M,便宜 10倍(docs.anthropic.com,截至2026-04)。Opus/Haiku 等模型费率单独发布,必须核对实时定价页。

**OpenAI**Đối với ≥1024 词元提示词自动缓存(platform.openai.com,2026-04), không cần mở rộng rõ ràng.`usage.cached_tokens`- Đánh giá kết quả của mình.

**Google（Gemini）**: thông qua API hiển nhiên  tiến hành trên thư mục lưu trữ, 1M 词元上下文让 thư mục lưu trữ hơn lập kế hoạch.

**自托管（vLLM、SGLang）**:阶段 17 · 06 的 RadixAttention là mô hình giống nhau, chỉ sử dụng tính năng của riêng mình.

### L1: ứng dụng级语义缓存(L1  ứng dụng cấp độ lưu trữ ngữ nghĩa)

调用 LLM 前,先对提示词计算哈希和嵌入,查找相似缓存请求,余弦相似度通常要求 0.95 以上──命中就返回缓存响应,未命中才调用 LLM 并缓存结果──

Open Source scheme có Redis Vector Similarity GPTCache Qdrant, thương mại scheme có Portkey Cache Helicone Cache 

服务商准确率指返回缓存响应在语义上是否合适,而非命中频率──生产命中率:

-                                                                                                                                                                                                                                                               
- 结构化 FAQ / 客服: 40-70%
- 代码问题:20-30%,小变化也会破坏命中──
- 语音智能体重复提示词:50-80%,语音归一化为固定集合──

### 并行化反模式 (Đối diện chống mô hình song song)

智能体并行发发 10次工具调用, có cùng 4K 词元系统提示词――Anthropic 缓存按请求写入,服务商看到提示词约300 ms 后第一次写入完成――请求 2-10 在同一毫秒窗口到达,均未命中,付出 10次写入溢价,没有读取折扣――

修复采用先串行一个,再并行展开:单独发请求 1,等它填好缓存,再发 2-10──首个工具调用增加300 ms,但避免账单膨胀 5-10 倍──

### 动态内容反模式(The động nội dung chống mô hình)

系统提示词如下:

```
你是一个乐于助人的助手。当前时间为 14:32:17。
用户 ID：abc123。今天是星期二……
```

Mỗi yêu cầu đều độc đáo, mỗi yêu cầu đều được viết vào,零命中──

修复 là chuyển nội dung thực sự tĩnh vào cache trước, thêm nội dung động sau biên giới cache:

```
[cacheable]
你是一个乐于助人的助手。[规则、示例、指令]
[/cacheable]
[dynamic, not cached]
当前时间：14:32:17。用户：abc123。
```

ProjectDiscovery sẽ tăng tỷ lệ dự án từ 7% lên 74%, và công bố phân tích quy trình.

### Đêm tải tải tải tải tải và lưu trữ

批处理 API(阶段 17 · 15) với 24 小时周转 cung cấp 50% giảm giá, lưu trữ nhập nhập lại mang lại khoảng 10 lần lợi nhuận.

### 应记住的数值(Các con số bạn nên nhớ)

定价于 2026-04 从链接服务商文档采集,每隔几个月可能变化,使用前重新核对──

- Anthropic Claude 3.5 Sonnet 缓存读取 $0.30/M,约比新输入便宜 10倍(docs.anthropic.com)
- Nhân văn 写入溢价:5 分钟 TTL 为 1.25 倍,1 小时 TTL 为 2 倍──
- OpenAI tự động lưu trữ có thể sử dụng ≥1024 词元, hiện tại tỷ lệ phí biểu hiện lưu trữ输入约为新输入价格的10% (platform.openai.com) ⋅
- 社区报告语义缓存命中中率: mở聊约10%,结构化 FAQ最高约70%, cố định提示词汇集上的语音智能体为50-80%,不是服务商文档基线――
- Dự án Phát hiện:移出动态前后, tỷ lệ命中 7% → 74%
- Và thực hiện phản mô hình:N 个并行请求错过第一次缓存写入, điển hình báo cáo kế toán tăng 510 倍.

```figure
semantic-cache-hit
```

## 实际应用( Sử dụng nó)

`code/main.py`Trong tải hỗn hợp mô phỏng L1 + L2 缓存, báo cáo tỷ lệ dự định, kế toán,并 hiển thị giá cả đồng hành hóa.

## 交付成果(Ship It)

本课产 出 `outputs/skill-cache-auditor.md`❖ Theo lời khuyên từ mô hình và lưu lượng, kiểm toán có thể lưu trữ và đề nghị tái tổ chức.

## 练习(Các bài tập)

1. 运行 `code/main.py`, chuyển đổi và chuyển đổi, tính toán thay đổi bao nhiêu?
2. 系统提示词含日期,将其移出,展示修改前后的命中率计算──
3. Theo yêu cầu của mình, tính toán 1 小时 TTL(写入 2倍) so với 5 分钟 TTL(1.25倍) của 亏平衡点。
4. 语义缓存值 0.95 时命中 20%, giảm xuống 0.85 时命中 50%, nhưng xuất hiện sai lầm缓存响应──选择正确值并论证──
5. Mỗi người dùng có vấn đề và xử lý 10 câu hỏi, viết lại cho dự trữ thân thiện, đồng thời không tăng từ cuối đến cuối trì hoãn.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| L2 提示词缓存（L2 prompt cache） | “前缀缓存” | 服务商为重复前缀保存 KV |
| `cache_control` | “Anthropic 缓存标记” | 显式标记可缓存块的属性 |
| 缓存写入溢价（Cache write premium） | “写入税” | 首次未命中写缓存的额外费用，1.25 倍或 2 倍 |
| L1 语义缓存（L1 semantic cache） | “嵌入缓存” | 调用 LLM 前在应用层计算哈希与嵌入 |
| GPTCache | “LLM 缓存库” | 常用开源 L1 缓存库 |
| 缓存命中率（Cache hit rate） | “命中/总数” | 从缓存提供服务的请求比例 |
| 并行化反模式（Parallelization anti-pattern） | “N 次写入陷阱” | N 个并行请求发生 N 次未命中 |
| 动态内容陷阱（Dynamic content trap） | “提示词内时间陷阱” | 前缀中的动态字节破坏命中率 |
| RadixAttention | “副本内缓存” | SGLang 前缀缓存实现 |

## 延伸阅读(Vì tiếp tục đọc)

- [Anthropic 提示词缓存](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching):官方 `cache_control`语义与 TTL。
- [OpenAI 提示词缓存](https://platform.openai.com/docs/guides/prompt-caching): tự động lưu trữ hành vi và điều kiện ứng dụng
- [TianPan：生产 LLM 语义缓存](https://tianpan.co/blog/2026-04-10-semantic-caching-llm-production)
- [ProjectDiscovery：通过提示词缓存降低 59% LLM 成本](https://projectdiscovery.io/blog/how-we-cut-llm-cost-with-prompt-caching)
- [DigitalOcean / Anthropic：提示词缓存](https://www.digitalocean.com/blog/prompt-caching-with-digital-ocean)
