# 提示词缓存与上下文缓存(Prompt Caching và Context Caching)

> Bạn có hệ thống gợi ý từ có 4.000 个词元(Token),检索增强生成(RAG) trên 下文 có 20.000 个词元。 mỗi lần yêu cầu đều gửi cả hai phần này, cũng mỗi lần đều trả cho chúng. gợi ý từ缓存 để nhà cung cấp trên端 dịch vụ của mình giữ được bộ nhớ của trước đó, sử dụng lại theo tỷ lệ bình thường 10% 计费.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 11 · 01（提示词工程，Prompt Engineering）、阶段 11 · 05（上下文工程，Context Engineering）、阶段 11 · 11（缓存与成本，Caching and Cost）
**Time:** 约 60 分钟

## 问题(Vấn đề)

Một lập trình viên thông minh (Coding Agent) trong mỗi vòng của cuộc trò chuyện gửi cho Claude cùng một phần của 15.000 từ của hệ thống lời khuyên từ.

缩短提示词会损害质量; không gửi hoặc đi, vì mô hình mỗi vòng đều cần nó.

Đây là cách để gợi ý từ cache (Quick Caching)  Anthropic (Anthropic) ra mắt vào tháng 8 năm 2024, và ra mắt vào năm 2025 (TTL) kéo dài đến 1 giờ biến thể; OpenAI sẽ tự động hóa vào cuối năm 2024; Google (Thomes) cùng với Gemini 1.5 (Gemini) ra mắt một hàm cache trên màn hình; nay, ba trong số chúng đều sẽ sử dụng nó như một chức năng gốc của mô hình tiền tuyến.

## 概念(The Concept)

![提示词缓存：写入一次，低成本读取](../assets/prompt-caching.svg)

**工作机制。**Khi yêu cầu trước  phù hợp với yêu cầu trước  trong thời gian gần đây, nhà cung cấp sử dụng các khóa giá cache của hoạt động trước  KV-cache), thay vì tái mã hóa từ元── lần đầu tiên viết vào thanh toán một số tiền cao hơn, sau đó mỗi lần đọc đều được hưởng giảm giá lớn──

**2026 年三家供应商的方案。**

| 供应商 | API 形式 | 命中折扣 | 写入溢价 | 默认 TTL | 最小可缓存量 |
|---------|-----------|--------------|---------------|-------------|---------------|
| Anthropic | 在内容块上显式添加 `cache_control` 标记 | 输入费用减免 90% | 加收 25% | 5 分钟，可延长至 1 小时 | Sonnet/Opus 为 1,024 词元，Haiku 为 2,048 词元 |
| OpenAI | 自动检测前缀 | 输入费用减免 50% | 无 | 最长 1 小时，尽力保留 | 1,024 词元 |
| Google（Gemini） | 显式 `CachedContent` API | 存储计费；读取约为正常费用的 25% | 按词元·小时收取存储费 | 用户设置，默认 1 小时 | Flash 为 4,096 词元，Pro 为 32,768 词元 |

**不变规则。**三者都只缓存前──如果请求之间有任一词元不同,从第一个不同词元开始,后面的内容就全部未定中──将*稳定*部分放在顶部,将*可变*部分放在底部──

### 适合缓存的布局(Lay layout thân thiện với cache)

```
[系统提示词]             <-- 缓存这部分
[工具定义]               <-- 缓存这部分
[少样本示例（Few-shot）]  <-- 缓存这部分
[检索得到的文档]         <-- 会复用就缓存，否则不缓存
[对话历史]               <-- 缓存到上一轮
[当前用户消息]           <-- 从不缓存，每次都不同
```

Nếu vi phạm thứ tự này, ví dụ như đưa tin nhắn người dùng vào các từ gợi ý trước hoặc trong một vài ví dụ điển hình, cache sẽ không bao giờ được sử dụng.

### 亏平衡计算 (Làm tính toán điểm cân bằng)

25%  write in溢价 của Anthropic (tạm dịch: 25%  write in溢价) (tạm dịch: 25%  write in溢价) (tạm dịch: 25%  write in溢价) (tạm dịch: 25%  write in溢价) (tạm dịch: 25%  write in溢价) (tạm dịch: 25%  write in溢价) (tạm dịch: 5%                                                                                                                                                                                                                                                                                                                                                                                                                                      

```figure
prompt-cache-hit
```

## 动手构建(Xây dựng nó)

### 第 1 步: sử dụng显式标记实现 Anthropic提示词缓存(Anthropic prompt caching với các dấu hiệu rõ ràng)

```python
import anthropic

client = anthropic.Anthropic()

SYSTEM = [
    {
        "type": "text",
        "text": "You are a senior Python reviewer. Follow the rubric exactly.\n\n" + RUBRIC_15K_TOKENS,
        "cache_control": {"type": "ephemeral"},
    }
]

def review(code: str):
    return client.messages.create(
        model="claude-opus-4-7",
        max_tokens=1024,
        system=SYSTEM,
        messages=[{"role": "user", "content": code}],
    )
```

`cache_control`标记告诉人类将该块保存 5 分钟── 在此窗内复用会命中; 在窗后复用时,缓存已过期,需要再次写入──

**响应中的用量字段：**

```python
response = review(code_a)
response.usage
# InputTokensUsage(
#     input_tokens=120,
#     cache_creation_input_tokens=15023,   # paid at 1.25x
#     cache_read_input_tokens=0,
#     output_tokens=340,
# )

response_b = review(code_b)
response_b.usage
# cache_creation_input_tokens=0
# cache_read_input_tokens=15023           # paid at 0.1x
```

Trong suốt tập hợp (CC) trong kiểm tra hai đoạn này. Nếu nhiều yêu cầu`cache_read_input_tokens`始终为零,说明缓存键 đang di chuyển.

### 第 2 步:延长至一小时的 TTL(một giờ kéo dài TTL)

Đối với các công việc xử lý hàng trong thời gian dài, mặc định 5 phút của dự trữ sẽ được đặt trong quá trình quá hạn trong thời gian giữa công việc.`ttl`- Có thể là:

```python
{"type": "text", "text": RUBRIC, "cache_control": {"type": "ephemeral", "ttl": "1h"}}
```

Giá nhập vào 1 giờ TTL là 2 lần so với nguyên bản, tức là 50% so với chuẩn cao, chứ không phải 25%; nhưng đối với các lô hàng tái sử dụng trước hơn 5 lần, rất nhanh chóng có thể quay lại.

### 第 3 步:OpenAI tự động缓存(OpenAI tự động lưu trữ cache)

OpenAI 无需配置── bất cứ gì vượt quá 1.024 字元且与近期请求匹配的前,都都会自动享受50%折扣──

```python
from openai import OpenAI
client = OpenAI()

resp = client.chat.completions.create(
    model="gpt-5",
    messages=[
        {"role": "system", "content": SYSTEM_PROMPT},   # long and stable
        {"role": "user", "content": user_msg},
    ],
)
resp.usage.prompt_tokens_details.cached_tokens  # the discounted portion
```

Tương tự như các quy tắc quy định trên. Có hai điều sẽ phá hủy bộ nhớ của OpenAI, nhưng sẽ không phá hủy bộ nhớ của Anthropic: thay đổi`user`字段(它 là một phần của缓存键), cũng như调整工具顺序──

### 第 4 步:Tình sinh 显式上下文缓存(Tình sinh 显式上下文缓存

Gemini sẽ lưu trữ như một đối tượng có thể tạo ra và đặt tên:

```python
from google import genai
from google.genai import types

client = genai.Client()

cache = client.caches.create(
    model="gemini-3.8-flash",
    config=types.CreateCachedContentConfig(
        display_name="rubric-v3",
        system_instruction=RUBRIC,
        contents=[FEW_SHOT_EXAMPLES],
        ttl="3600s",
    ),
)

resp = client.models.generate_content(
    model="gemini-3.8-flash",
    contents=["Review this code:\n" + code],
    config=types.GenerateContentConfig(cached_content=cache.name),
)
```

Trong thời gian lưu trữ, Gemini 按词元·小时收取存储费,读取按正常输入费率约25% 计费.

### 第 5 步:测量生产环境命中率 (đánh giá tỷ lệ tấn công trong sản xuất)

参见 `code/main.py`Trung模拟三供应商的计费器, nó theo dõi ghi chép, đọc và không dự định số lần,并计算 mỗi 1K yêu cầu kết hợp.

## 2026 năm vẫn sẽ bị đưa vào sản xuất vấn đề

- **顶部出现动态时间戳。**sẽ`"Current time: 2026-04-22 15:30:02"`放在系统提示词顶部, sẽ dẫn đến mỗi yêu cầu đều không được định mệnh.
- **工具重排。**按稳定顺序序列化工具; 两次部署之间字典顺序的变化, sẽ phá hủy tất cả命中──
- **自由文本近似重复。**你乐于助人──与你是一个乐于助人的助手── 只要一个字节不同,就会完全未命中──
- **块太小。**Nhân văn  yêu cầu ít nhất 1.024 词元, Haiku 为 2,048──小块不会缓存,也不会明确报错──
- **成本仪表盘缺少区分。**Để phân chia các từ nhập vào thành hai loại: lưu trữ và không lưu trữ, nếu không lưu lượng giảm sẽ bị nhầm nghĩ về lợi ích từ lưu trữ.

## 使用方法( Sử dụng nó)

2026 năm dự trữ kỹ thuật:

| 场景 | 选择 |
|-----------|------|
| 智能体有稳定的 10k+ 词元系统提示词，且对话轮次多 | Anthropic `cache_control`，使用 5 分钟 TTL |
| 批处理作业复用同一前缀超过 30 分钟 | Anthropic，设置 `ttl: "1h"` |
| 基于 GPT-5 的无服务器（Serverless）端点，没有定制基础设施 | OpenAI 自动缓存，只需使前缀稳定且足够长 |
| 多天复用巨大的代码或文档语料库 | Gemini 显式 `CachedContent` |
| 跨供应商回退（Fallback） | 各供应商保持相同的可缓存前缀布局，使任意命中都能生效 |

Trong khi đó, các người dùng có thể sử dụng các từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ từ

## 交付成果(Ship It)

保存为 `outputs/skill-prompt-caching-planner.md`- Có thể là:

```markdown
---
name: prompt-caching-planner
description: 设计适合缓存的提示词布局，并选择合适的供应商缓存模式。
version: 1.0.0
phase: 11
lesson: 15
tags: [llm-engineering, caching, cost]
---

给定提示词（系统 + 工具 + 少样本示例 + 检索 + 历史 + 用户）和使用特征（每小时请求数、所需 TTL、供应商），输出：

1. 布局（Layout）。重新排序各部分，并标出单一缓存断点；说明哪些部分稳定，哪些容易变化。
2. 供应商模式（Provider mode）。选择 Anthropic cache_control、OpenAI 自动缓存或 Gemini CachedContent。根据 TTL 和复用模式说明理由。
3. 盈亏平衡（Break-even）。计算 TTL 内每次写入预期对应的读取次数，以及相较于无缓存的净成本。
4. 验证方案（Verification plan）。在 CI 中断言第二个相同请求的 cache_read_input_tokens > 0；仪表盘区分已缓存与未缓存词元。
5. 故障模式（Failure modes）。列出此配置下最可能导致未命中的三个原因：动态时间戳、工具重排、近似重复文本，并说明如何逐一预防。

拒绝交付将动态字段放在断点上方的缓存方案。如果复用次数不足以抵消 2 倍写入溢价，就拒绝启用 1 小时 TTL。
```

## 练习(Các bài tập)

1. **简单。**Sử dụng 5.000 词元系统提示词与Claude 进行 10 轮对话。先不使用 `cache_control`运行, rèn khởi động nó运行――分别报告输入词元账单――
2. **中等。**编写测试工具(Test Harness): given determination提示词模板和请求日志,计算每种供应商方案的预期命中率和美元节省额, bao gồm:  5 分钟、 1 小时、OpenAI 自动和双胞胎 显式缓存──
3. **困难。**构建布局优化器:给定提示词和标记为`stable=True/False`Các từ trong danh sách, trong khuôn khổ không bị mất thông tin, sẽ được viết lại các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong các từ trong thực thực sự thực của chúng sẽ được được sử dụng để được sử dụng để xác nhận được.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 提示词缓存（Prompt caching） | “让长提示词变便宜” | 对匹配前缀复用供应商侧的 KV-cache；重复输入词元享受 50–90% 费用减免。 |
| `cache_control` | “Anthropic 的标记” | 声明“到这里为止都可缓存”的内容块属性；`{"type": "ephemeral"}`。 |
| 缓存写入（Cache write） | “支付溢价” | 首次填充缓存的请求；Anthropic 按约 1.25 倍输入费率计费，OpenAI 不收额外费用。 |
| 缓存读取（Cache read） | “折扣” | 后续匹配前缀的请求；Anthropic 按 10%、OpenAI 按 50%、Gemini 按约 25% 计费。 |
| 生存时间（TTL） | “能保留多久” | 缓存保持可用的秒数；Anthropic 默认 5 分钟，可延长至 1 小时；OpenAI 尽力保留最多 1 小时；Gemini 由用户设置。 |
| 延长 TTL（Extended TTL） | “Anthropic 的 1 小时缓存” | `{"type": "ephemeral", "ttl": "1h"}`；写入溢价翻倍，但批量复用时值得。 |
| 前缀匹配（Prefix match） | “缓存为什么没命中” | 只有从开头到断点的每个词元在字节层面完全相同，才会命中。 |
| 上下文缓存（Context caching，Gemini） | “显式的那个” | Google 的命名缓存对象，按存储计费；最适合多天复用大型语料库。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Anthropic：提示词缓存（Prompt caching）](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching)- Có thể là:`cache_control`、1 小时 TTL 和 亏平衡表
- [OpenAI：提示词缓存（Prompt caching）](https://platform.openai.com/docs/guides/prompt-caching): tự động trước 匹配
- [Google：上下文缓存（Context caching）](https://ai.google.dev/gemini-api/docs/caching)- Có thể là:`CachedContent`API và giá lưu trữ:
- [Anthropic 工程：面向长上下文工作负载的提示词缓存（Prompt caching for long-context workloads）](https://www.anthropic.com/news/prompt-caching):包含延迟数据的最初发布文章──
- 阶段 11 · 05(上下文工程,Context Engineering): ở đâu có phần提示词,才能让缓存生效──
- 阶段 11 · 11(缓存与成本,Caching and Cost):将提示词缓存与用户消息层的语义缓存搭配使用──
- [Pope 等，《高效扩展 Transformer 推理》（Efficiently Scaling Transformer Inference，2022）](https://arxiv.org/abs/2211.05102):提示词缓存向用户暴露的KV-cache内存模型;解释为什么重新读取缓存前比重新计算便宜约10倍──
- [Agrawal 等，《SARATHI：通过分块预填充搭载解码实现高效 LLM 推理》（SARATHI: Efficient LLM Inference by Piggybacking Decodes with Chunked Prefills，2023）](https://arxiv.org/abs/2308.16369):预填充(Prefill) là giai đoạn của sự nhảy lỡ của từ缓存;本文 giải thích tại sao缓存命中会大幅 giảm thời gian từ đầu (TTFT), nhưng không ảnh hưởng đến thời gian từ đầu (TPOT) ⋅
- [Leviathan 等，《通过推测解码加速 Transformer 推理》（Fast Inference from Transformers via Speculative Decoding，2023）](https://arxiv.org/abs/2211.17192):提示词缓存与推测解码(Sự giải mã đầu cơ) 、Flash Attention、MQA/GQA 都是降低推理成本的手段;阅读本文以了解其他三者──
