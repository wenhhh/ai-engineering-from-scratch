# 少样本、思维链与思维树 (Một vài cú, chuỗi suy nghĩ, cây suy nghĩ)

> Nói cho mô hình làm gì, là viết lời khuyên; để nó thể hiện cách suy nghĩ, là thiết kế kỹ thuật. Trên cùng mô hình, cùng nhiệm vụ, cùng dữ liệu, tỷ lệ xác thực từ khoảng cách từ 78% đến 91%, không đến từ mô hình tốt hơn, mà từ chiến lược suy luận tốt hơn.

**Type:** Build
**Languages:** Python
**Prerequisites:** 第 11.01 课（提示词工程，Prompt Engineering）
**Time:** ~45 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 选择并格式化示范样例,实现少样本提示(Quá ít cú cú đánh nhắc), càng tốt để nâng cao tỷ lệ xác định nhiệm vụ
- 运用思维链(Chain-of-Thought,CoT) 推理, nâng cao các vấn đề ứng dụng toán học và các vấn đề chính xác
- 构建思维树(Tree-of-Thought)提示词,探索多条推理路径并选择最佳路径
- Trong chuẩn chuẩn chuẩn test (BENCHMARK) trên đo lường số mẫu 0 ≠ ít mẫu và tăng tỷ lệ xác thực của COT

## 问题(Vấn đề)

Bạn xây dựng một ứng dụng hướng dẫn toán học. Bạn nghĩ đã đạt đỉnh, thực tế không có:

加上五个英文单词Let's think step by step(让我们逐步思考), tỷ lệ độ chính xác sẽ tăng lên 91%── thêm một vài ví dụ giải pháp đầy đủ, có thể đạt đến 95%──模型相同,温度相同,API 成本相同──唯一区别是你给了模型草稿纸──

Đây không phải là một cách ngẫu nhiên, mà là cách làm việc của suy luận. Con người sẽ không có một suy nghĩ nhảy vọt để giải quyết vấn đề nhiều bước, Transformer cũng như vậy. Khi bạn bắt buộc mô hình tạo ra từ giữa từ.

Nhưng suy nghĩ từng bước chỉ là điểm khởi đầu. Nếu như theo cách suy luận, hãy bỏ phiếu đa số lại. Nếu như để cho mô hình khám phá một cây khả năng, đánh giá phân chia và cắt ránh? Nếu như thay đổi sử dụng suy luận và công cụ?

## 概念(The Concept)

### 零样本与少样本:示例何时胜过指令(Zero-Shot vs Few-Shot: Khi Ví dụ đánh bại hướng dẫn)

零样本提示 (零射击提示) chỉ cho mô hình nhiệm vụ, không cung cấp nội dung khác.

Wei等(2022) đã được đo lường trên 8 cơ sở. Đối với các nhiệm vụ đơn giản như cảm xúc phân loại, sự khác biệt trong hiệu suất của 0 mẫu và ít mẫu là 2% trong trong. Đối với các nhiệm vụ phức tạp như toán học nhiều bước và tính toán ký hiệu, tỷ lệ xác thực của ít mẫu đã tăng 10-25%.

直观理解是: ví dụ là lệnh sau khi nén. Bạn trực tiếp thể hiện các định dạng xuất, không chỉ mô tả; trực tiếp thể hiện quy trình suy luận, không chỉ giải thích.

```mermaid
graph TD
    subgraph Comparison["零样本与少样本（Zero-Shot vs Few-Shot）"]
        direction LR
        Z["零样本（Zero-Shot）\n‘为这条评论分类’\n模型猜测格式\nGSM8K 准确率 78%"]
        F["少样本（Few-Shot）\n‘以下是 3 个示例……\n现在为这条评论分类’\n模型匹配模式\nGSM8K 准确率 85%"]
    end

    Z ~~~ F

    style Z fill:#1a1a2e,stroke:#e94560,color:#fff
    style F fill:#1a1a2e,stroke:#51cf66,color:#fff
```

**少样本占优的场景：**Các thuật ngữ chuyên dụng trong lĩnh vực các nhiệm vụ nhạy cảm với hình thức, phân loại, chiết xuất cấu trúc, cũng như bất kỳ nhiệm vụ nào cần mô hình phù hợp với mô hình cụ thể.

**零样本占优的场景：** đơn giản thực tế vấn đề  ví dụ sẽ hạn chế nhiệm vụ sáng tạo sáng tạo, cũng như tìm kiếm những ví dụ tốt hơn việc viết những chỉ thị tốt khó khăn hơn 

### 示例选择:相似优于随机(Còn ví dụ: Nhập trùng hợp ngẫu nhiên)

Ví dụ không hiệu quả như vậy. Trong các nhiệm vụ phân loại, chọn giống với mục tiêu nhập ví dụ, so với hiệu quả của chọn tùy chọn cao hơn 5-15% (Liu 等,2022): Có ba nguyên tắc:

1. **语义相似度（Semantic similarity）**:选择嵌入空间 (không gian nhúng) 中最接近输入的示例
2. **标签多样性（Label diversity）**: ví dụ应覆盖 tất cả các loại xuất khẩu
3. **难度匹配（Difficulty matching）**: độ phức tạp của vấn đề phù hợp với mục tiêu

Số lượng nhiệm vụ tốt nhất là 3-5 ⋅ ít hơn 3 ⋅ mô hình không có đủ mô hình lấy tín hiệu; hơn 5 ⋅ lợi nhuận bắt đầu giảm, cũng sẽ lãng phí trên các từ văn phòng bên dưới.

### 思维链:给模型草稿纸 (Chain-of-Thought: Giving Models Scratch Paper)

思维链(CoT) gợi ý của Google Brain's Wei 等(2022) được đưa ra.

```mermaid
graph LR
    subgraph Standard["标准提示（Standard Prompting）"]
        Q1["问：Roger 有 5 个球。\n他买了 2 罐，每罐 3 个。\n一共有多少个球？"] --> A1["答：11"]
    end

    subgraph CoT["思维链提示（Chain-of-Thought Prompting）"]
        Q2["问：Roger 有 5 个球。\n他买了 2 罐，每罐 3 个。\n一共有多少个球？"] --> R2["Roger 原有 5 个。\n2 罐各 3 个 = 6。\n5 + 6 = 11."] --> A2["答：11"]
    end

    style Q1 fill:#1a1a2e,stroke:#e94560,color:#fff
    style A1 fill:#1a1a2e,stroke:#e94560,color:#fff
    style Q2 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style R2 fill:#1a1a2e,stroke:#ffa500,color:#fff
    style A2 fill:#1a1a2e,stroke:#51cf66,color:#fff
```

Từ cơ chế, tại sao nó hiệu quả?Từ cơ chế, tại sao nó hiệu quả?Từ Transformer sinh ra mỗi từ thành từ sau đây. Không có CoT, mô hình phải nén toàn bộ lý thuyết để được nén lại một lần trước và đi về phía trước.

**GSM8K 基准（小学数学，8.5K 道题）：**

| 模型 | 零样本（Zero-Shot） | 零样本 CoT | 少样本 CoT |
|-------|-----------|---------------|--------------|
| GPT-4o | 78% | 91% | 95% |
| GPT-5 | 94% | 97% | 98% |
| o4-mini（推理，Reasoning） | 97% | — | — |
| Claude Opus 4.7 | 93% | 97% | 98% |
| Gemini 3 Pro | 92% | 96% | 98% |
| Llama 4 70B | 80% | 89% | 94% |
| DeepSeek-V3.1 | 89% | 94% | 96% |

**关于推理模型（Reasoning models）。**Các mô hình của OpenAI (o series) và DeepSeek-R1 sẽ được đưa vào các hệ thống tư duy bên trong trước khi phát triển.

Có hai hình thức:

**零样本 CoT（Zero-shot CoT）**Trong câu nói cuối cùng, hãy để chúng ta suy nghĩ từng bước, không cần ví dụ.

**少样本 CoT（Few-shot CoT）**: cung cấp các ví dụ về các bước suy luận. Nó hiệu quả hơn so với không có mẫu CoT, bởi vì mô hình có thể nhìn thấy các hình thức suy luận chính xác bạn mong đợi.

**CoT 反而有害的场景**: simple facts recouvenir( Pháp đầu tiên là gì?) 、 đơn bước phân loại、 tốc độ hơn tỷ lệ xác thực nhiệm vụ quan trọng hơn.

### 自一致性:多次采样,一次投票(Tự nhất quán: Ưu điểm nhiều, bỏ phiếu một lần)

Wang 等(2023) đề xuất tự nhất quán (自一致性) ⋅核心洞见是:单条 CoT 路径可能包含推理错误, nhưng nếu như mẫu N 条独立推理路径 (((使用温度 > 0), tái bỏ phiếu đa số đối với câu trả lời cuối cùng,错误就会相互抵消──

```mermaid
graph TD
    P["问题：‘商店有 48 个苹果。\n周一卖出 1/3，\n周二卖出剩余的 1/4。\n还剩多少个？’"]

    P --> Path1["路径 1：48 - 16 = 32\n32 - 8 = 24\n答案：24"]
    P --> Path2["路径 2：48 的 1/3 = 16\n剩余：32\n32 的 1/4 = 8\n32 - 8 = 24\n答案：24"]
    P --> Path3["路径 3：卖出 48/3 = 16\n48 - 16 = 32\n卖出 32/4 = 8\n32 - 8 = 24\n答案：24"]
    P --> Path4["路径 4：卖出 1/3：48 - 12 = 36\n卖出 1/4：36 - 9 = 27\n答案：27"]
    P --> Path5["路径 5：周一：48 * 2/3 = 32\n周二：32 * 3/4 = 24\n答案：24"]

    Path1 --> V["多数投票（Majority Vote）\n24：4 票\n27：1 票\n最终：24"]
    Path2 --> V
    Path3 --> V
    Path4 --> V
    Path5 --> V

    style P fill:#1a1a2e,stroke:#ffa500,color:#fff
    style Path1 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style Path2 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style Path3 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style Path4 fill:#1a1a2e,stroke:#e94560,color:#fff
    style Path5 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style V fill:#1a1a2e,stroke:#51cf66,color:#fff
```

Trong thí nghiệm PaLM 540B ban đầu, sự tự đồng nhất của N=40 đã làm cho tỷ lệ xác thực GSM8K tăng từ 56,5% (đơn lần CoT) lên 74,4% (đơn lần GPT-5 tăng lên nhỏ hơn 97% đến 98%), vì tỷ lệ xác thực cơ bản đã gần đến 和.

代价是:N 个样本意味着N 倍 API 成本和延迟―― trong thực tế,N=5 就能获得大部分收益――N=3 là số lượng phiếu bầu có ý nghĩa tối thiểu―― đối với hầu hết nhiệm vụ,N > 10 时收益递减――

### 思维树:分支探索 (Cây tư tưởng: Kýnh khám phá)

Yao 等(2023) đề xuất một cái cây tư tưởng, đểT) ・CôT 沿单条线性推理路径前进, còn đểT 探索多个分支,先评估哪些有最希望,再继续――

```mermaid
graph TD
    Root["问题"] --> B1["思路 1a"]
    Root --> B2["思路 1b"]
    Root --> B3["思路 1c"]

    B1 --> E1["评估：0.8"]
    B2 --> E2["评估：0.3"]
    B3 --> E3["评估：0.9"]

    E1 -->|继续| B1a["思路 2a"]
    E1 -->|继续| B1b["思路 2b"]
    E3 -->|继续| B3a["思路 2a"]
    E3 -->|继续| B3b["思路 2b"]

    E2 -->|剪枝| X["X"]

    B1a --> E4["评估：0.7"]
    B3a --> E5["评估：0.95"]

    E5 -->|最佳路径| Final["解答"]

    style Root fill:#1a1a2e,stroke:#ffa500,color:#fff
    style E2 fill:#1a1a2e,stroke:#e94560,color:#fff
    style X fill:#1a1a2e,stroke:#e94560,color:#fff
    style E5 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style Final fill:#1a1a2e,stroke:#51cf66,color:#fff
    style B1 fill:#1a1a2e,stroke:#808080,color:#fff
    style B2 fill:#1a1a2e,stroke:#808080,color:#fff
    style B3 fill:#1a1a2e,stroke:#808080,color:#fff
    style B1a fill:#1a1a2e,stroke:#808080,color:#fff
    style B1b fill:#1a1a2e,stroke:#808080,color:#fff
    style B3a fill:#1a1a2e,stroke:#808080,color:#fff
    style B3b fill:#1a1a2e,stroke:#808080,color:#fff
    style E1 fill:#1a1a2e,stroke:#808080,color:#fff
    style E3 fill:#1a1a2e,stroke:#808080,color:#fff
    style E4 fill:#1a1a2e,stroke:#808080,color:#fff
```

ToT có ba thành phần:

1. **思路生成（Thought generation）**: tạo nhiều ứng cử viên bước tiếp theo
2. **状态评估（State evaluation）**: cho mỗi ứng cử viên đánh giá (LLC tự làm như một đánh giá máy)
3. **搜索算法（Search algorithm）**: đối với cây để thực hiện tìm kiếm cao cấp ưu tiên bfs hoặc sâu cấp ưu tiên tìm kiếm bfs), cắt giảm phân số

Trong game 24, sử dụng các toán học vận hành hợp组 4 个数得到 24) sử dụng tiêu chuẩn提示 GPT-4 能 giải quyết 7,3% của vấn đề.

ToT 成本高──树中的每个节点都需要一次LLM调调. 分支因子为3、深度为3树最需要39次调调. 只有将它用于搜索空间大但可评估的问题:规划、解、带束的创造性问题求解──

### ReAct:思考与行动(ReAct: Nghĩ + Làm)

Yao 等(2022) 把推理轨迹(Rõ luận dấu vết) 与行动相结合──模型交替进行思考(生成推理) 和行动(调用工具、搜索、计算)

```mermaid
graph LR
    Q["问题：\n埃菲尔铁塔\n所在国家的\n人口是多少？"]
    T1["思考：需要先\n找到埃菲尔铁塔\n位于哪个国家"]
    A1["行动：搜索\n‘埃菲尔铁塔位置’"]
    O1["观察：\n法国巴黎"]
    T2["思考：现在需要\n法国的人口"]
    A2["行动：搜索\n‘法国人口 2024’"]
    O2["观察：\n6,840 万"]
    T3["思考：已得到\n答案"]
    F["答案：\n6,840 万"]

    Q --> T1 --> A1 --> O1 --> T2 --> A2 --> O2 --> T3 --> F

    style Q fill:#1a1a2e,stroke:#ffa500,color:#fff
    style T1 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style A1 fill:#1a1a2e,stroke:#e94560,color:#fff
    style O1 fill:#1a1a2e,stroke:#808080,color:#fff
    style T2 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style A2 fill:#1a1a2e,stroke:#e94560,color:#fff
    style O2 fill:#1a1a2e,stroke:#808080,color:#fff
    style T3 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style F fill:#1a1a2e,stroke:#51cf66,color:#fff
```

Trong nhiệm vụ chuyên sâu kiến thức, ReAct  vượt trội hơn đơn giản là CoT, bởi vì nó có thể giúp đưa ra lý luận dựa trên dữ liệu thực. Trong HotpotQA (một loạt các câu hỏi, trả lời nhiều câu hỏi), GPT-4 cùng với ReAct đạt tỷ lệ tương thích chính xác 35,1%, trong khi riêng lẻ CoT là 29,4%.

ReAct là nền tảng của AI 智能体 (AI) hiện đại. Mỗi một cơ thể thông minh được xây dựng trong khuôn khổ của nó.

### 结构化提示:XML 标签、分隔符与标题(Structured Prompting: XML Tags, Delimiters, Header)

Khi cấu trúc trở nên phức tạp, cấu trúc có thể ngăn chặn mô hình biến đổi các phần.

**XML 标签（XML tags）**(trong Claude 上效果最佳, trên các mô hình khác cũng đáng tin cậy):
```
<context>
你正在审查一个拉取请求（Pull request）。
代码库使用 TypeScript 和 React。
</context>

<task>
审查以下差异，查找缺陷、安全问题和风格违规。
</task>

<diff>
{diff_content}
</diff>

<output_format>
逐条列出问题，包含：文件、行号、严重程度（critical/warning/info）、描述。
</output_format>
```

**Markdown 标题（Markdown headers）**(từ tiếng Anh):
```
## 角色（Role）
金融科技公司的资深安全工程师。

## 任务（Task）
分析此 API 端点的漏洞。

## 输入（Input）
{api_code}

## 规则（Rules）
- 聚焦 OWASP Top 10
- 为每项发现评级：critical、high、medium、low
- 包含修复步骤
```

**分隔符（Delimiters）**(Thực đơn nhưng hiệu quả):
```
---INPUT---
{user_text}
---END INPUT---

---INSTRUCTIONS---
用 3 个要点总结以上内容。
---END INSTRUCTIONS---
```

### 提示词串联:顺序分解(Prompt Chaining: Sequential Decomposition)

Một số nhiệm vụ quá phức tạp, một số lời nói không thể vượt qua.

```mermaid
graph LR
    I["原始输入"] --> P1["提示词 1：\n提取\n关键事实"]
    P1 --> O1["事实"]
    O1 --> P2["提示词 2：\n分析\n事实"]
    P2 --> O2["分析"]
    O2 --> P3["提示词 3：\n生成\n建议"]
    P3 --> F["最终输出"]

    style I fill:#1a1a2e,stroke:#808080,color:#fff
    style P1 fill:#1a1a2e,stroke:#e94560,color:#fff
    style O1 fill:#1a1a2e,stroke:#ffa500,color:#fff
    style P2 fill:#1a1a2e,stroke:#e94560,color:#fff
    style O2 fill:#1a1a2e,stroke:#ffa500,color:#fff
    style P3 fill:#1a1a2e,stroke:#e94560,color:#fff
    style F fill:#1a1a2e,stroke:#51cf66,color:#fff
```

串联优于单一提示词 có ba lý do:

1. **每一步更简单**Mô hình chỉ xử lý một nhiệm vụ rõ ràng, không cần phải cùng lúc và luôn luôn nghĩ tất cả mọi thứ
2. **中间输出可检查**: có thể trong các bước giữa xác minh và sửa chữa
3. **不同步骤可用不同模型**: dùng mô hình rẻ để rút ra, dùng mô hình đắt tiền để đưa ra

### 性能比较(Sự so sánh hiệu suất)

| 技术 | 最适合 | GSM8K 准确率（GPT-5） | API 调用次数 | 词元开销 | 复杂度 |
|-----------|----------|------------------------|-----------|----------------|------------|
| 零样本 | 简单任务 | 94% | 1 | 无 | 极低 |
| 少样本 | 格式匹配 | 96% | 1 | 200-500 词元 | 低 |
| 零样本 CoT | 快速提升推理 | 97% | 1 | 50-200 词元 | 极低 |
| 少样本 CoT | 最大化单次调用准确率 | 98% | 1 | 300-600 词元 | 低 |
| 自一致性（N=5） | 高影响推理任务 | 98.5% | 5 | 5 倍词元成本 | 中 |
| 推理模型（o4-mini） | 直接替代 CoT | 97% | 1 | 隐藏（内部 2-10 倍） | 极低 |
| 思维树 | 搜索/规划问题 | N/A（24 点游戏为 74%） | 10-40+ | 10-40 倍词元成本 | 高 |
| ReAct | 有知识依据的推理 | N/A（HotpotQA 为 35.1%） | 3-10+ | 不固定 | 高 |
| 提示词串联 | 复杂多步骤任务 | 96%（流水线） | 2-5 | 2-5 倍词元成本 | 中 |

选择何种技术取决于三个因素: 准确率要求,延迟预算和承担成本能力―― đối với hầu hết các hệ thống sản xuất, ít mẫu CoT cộng với 3 mẫu cơ chế tự nhất quán, có thể phủ 90% trường hợp sử dụng――

```figure
few-shot-curve
```

## 动手实现(Construit It)

Chúng ta sẽ xây dựng một máy tìm kiếm giải pháp các vấn đề toán học, sẽ tạo ra ít mẫu gợi ý, suy nghĩ, suy nghĩ và tự đồng nhất kết hợp một dòng chảy, và tái tạo một câu hỏi khó để tham gia vào một cái cây suy nghĩ.

完整实现位于 `code/advanced_prompting.py`以下是关键组件

### 第 1 步:少样本示例库(Bước 1: Kho Ví dụ ít chụp)

Thứ nhất, các bộ phận quản lý ít mẫu ví dụ, và cho các vấn đề nhất liên quan ví dụ.

```python
GSM8K_EXAMPLES = [
    {
        "question": "Janet's ducks lay 16 eggs per day. She eats three for breakfast every morning and bakes muffins for her friends every day with four. She sells every egg at the farmers' market for $2. How much does she make every day at the farmers' market?",
        "reasoning": "Janet's ducks lay 16 eggs per day. She eats 3 and bakes 4, using 3 + 4 = 7 eggs. So she has 16 - 7 = 9 eggs left. She sells each for $2, so she makes 9 * 2 = $18 per day.",
        "answer": "18"
    },
    ...
]
```

Mỗi ví dụ có ba phần: vấn đề, chuỗi suy luận và câu trả lời cuối cùng.

### 第 2 步:思维链提示词构建器(Bước 2: Nhà xây dựng chuỗi suy nghĩ)

提示词构建器把系统消息、带推理链的少样本示例和目标问题组装成一个提示词──

```python
def build_cot_prompt(question, examples, num_examples=3):
    system = (
        "You are a math problem solver. "
        "For each problem, show your step-by-step reasoning, "
        "then give the final numerical answer on the last line "
        "in the format: 'The answer is [number]'."
    )

    example_text = ""
    for ex in examples[:num_examples]:
        example_text += f"Q: {ex['question']}\n"
        example_text += f"A: {ex['reasoning']} The answer is {ex['answer']}.\n\n"

    user = f"{example_text}Q: {question}\nA:"
    return system, user
```

格式约束( Câu trả lời là [nombre],即答案是[数字]) rất quan trọng──没有它,自一致性就无法抽取并比较不同样本的答案──

### 第 3 步:自一致性投票(Bước 3: Đánh phiếu tự nhất quán)

采样 N 条推理路径,取多数答案──

```python
def self_consistency_solve(question, examples, client, model, n_samples=5):
    system, user = build_cot_prompt(question, examples)

    answers = []
    reasonings = []
    for _ in range(n_samples):
        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": system},
                {"role": "user", "content": user}
            ],
            temperature=0.7
        )
        text = response.choices[0].message.content
        reasonings.append(text)
        answer = extract_answer(text)
        if answer is not None:
            answers.append(answer)

    vote_counts = Counter(answers)
    best_answer = vote_counts.most_common(1)[0][0] if vote_counts else None
    confidence = vote_counts[best_answer] / len(answers) if best_answer else 0

    return best_answer, confidence, reasonings, vote_counts
```

温度设为0.7 很重要. 温度设为0.0 时, tất cả các mô hình đều giống nhau, mất ý nghĩa. 您需要足够随机性来产生不同的推理路径,但又不能高到使模型胡言乱语.

### 第 4 步:思维树求解器 (Cấp 4: Tree-of-Thought Solver)

Đối với vấn đề thất bại của lý luận trực tuyến, để khám phá nhiều phương pháp, đánh giá hướng nào có nhiều hy vọng nhất.

```python
def tree_of_thought_solve(question, client, model, breadth=3, depth=3):
    thoughts = generate_initial_thoughts(question, client, model, breadth)
    scored = [(t, evaluate_thought(t, question, client, model)) for t in thoughts]
    scored.sort(key=lambda x: x[1], reverse=True)

    for current_depth in range(1, depth):
        next_thoughts = []
        for thought, score in scored[:2]:
            extensions = extend_thought(thought, question, client, model, breadth)
            for ext in extensions:
                ext_score = evaluate_thought(ext, question, client, model)
                next_thoughts.append((ext, ext_score))
        scored = sorted(next_thoughts, key=lambda x: x[1], reverse=True)

    best_thought = scored[0][0] if scored else ""
    return extract_answer(best_thought), best_thought
```

评估器本身也是一次LLM调用──你问模型:按0.0到1.0 评分,这条推理路径有多少希望解决问题?这是TT的关键洞见:模型评估自己的部分解──

### 第 5 步:完整流水线(Bước 5: Đường ống đầy đủ)

流水线通过升级策略(战略 leo thang)组合所有技术──

```python
def solve_with_escalation(question, examples, client, model):
    single_answer, _ = few_shot_cot_solve(question, examples, client, model)

    sc_answer, confidence, _, _ = self_consistency_solve(
        question, examples, client, model, n_samples=5
    )

    if confidence >= 0.8 and single_answer == sc_answer:
        return sc_answer, "self_consistency", confidence

    tot_answer, _ = tree_of_thought_solve(question, client, model)
    return tot_answer, "tree_of_thought", None
```

Ưu điểm nâng cấp là: trước tiên thử chi phí thấp hơn đơn条思维链 ((CoT) ⋅ đơn条确定性路径 không có tỷ lệ bỏ phiếu, do đó thông qua kiểm tra phù hợp của câu trả lời: nhiệt độ 0 时得到的答案必须与多条采样路径的多数答案相同. Nếu hai thứ không phù hợp, hoặc tự nhất quán độ tin thấp hơn 0.8 ((5 lần采样中不足 4次答案一致),则升级到思维树 ((ToT) ⋅ như vậy có thể cân bằng chi phí với tỷ lệ chính xác: hầu hết các vấn đề được giải quyết chi phí thấp hơn, khó khăn để có được nhiều nguồn lực tính toán hơn.

## 实际应用( Sử dụng nó)

### 模板驱动的少样本提示词(Template-Driven Few-Shot Prompts)

LangChain 内置提示词模板和输出解析支持,能简化少样本与CoT 模式:

```python
from langchain_core.prompts import FewShotPromptTemplate, PromptTemplate
from langchain_openai import ChatOpenAI

example_prompt = PromptTemplate(
    input_variables=["question", "reasoning", "answer"],
    template="Q: {question}\nA: {reasoning} The answer is {answer}."
)

few_shot_prompt = FewShotPromptTemplate(
    examples=examples,
    example_prompt=example_prompt,
    suffix="Q: {input}\nA: Let's think step by step.",
    input_variables=["input"]
)

llm = ChatOpenAI(model="gpt-4o", temperature=0.7)
chain = few_shot_prompt | llm
result = chain.invoke({"input": "If a train travels 120 km in 2 hours..."})
```

LangChain còn cung cấp `ExampleSelector`类, được sử dụng theo các ví dụ về sự tương tự

```python
from langchain_core.example_selectors import SemanticSimilarityExampleSelector
from langchain_openai import OpenAIEmbeddings

selector = SemanticSimilarityExampleSelector.from_examples(
    examples,
    OpenAIEmbeddings(),
    k=3
)
```

### 编译式提示词(Compiled Prompts)

DSPy 把提示策略视为可优化模块──你无需手工设计 CoT提示词,只需定义签名(Signature),让 DSPy 优化提示词:

```python
import dspy

dspy.configure(lm=dspy.LM("openai/gpt-4o", temperature=0.7))

class MathSolver(dspy.Module):
    def __init__(self):
        self.solve = dspy.ChainOfThought("question -> answer")

    def forward(self, question):
        return self.solve(question=question)

solver = MathSolver()
result = solver(question="Janet's ducks lay 16 eggs per day...")
```

DSPy của `ChainOfThought`tự động thêm vào đường mòn,`dspy.majority`实现自一致性:

```python
result = dspy.majority(
    [solver(question=q) for _ in range(5)],
    field="answer"
)
```

### Đối với: từ零实现与框架 (So sánh: Từ Xếp vs Quát trình)

| 功能 | 从零实现（本课） | LangChain | DSPy |
|---------|--------------------------|-----------|------|
| 提示词格式控制 | 完全控制 | 基于模板 | 自动 |
| 自一致性 | 手动投票 | 手动 | 内置（`dspy.majority`） |
| 示例选择 | 自定义逻辑 | `ExampleSelector` | `dspy.BootstrapFewShot` |
| 思维树 | 自定义树搜索 | 社区链 | 未内置 |
| 提示词优化 | 手动迭代 | 手动 | 自动编译 |
| 最适合 | 学习、自定义流水线 | 标准工作流 | 研究、优化 |

## 交付成果(Ship It)

本课产 出两份交付物品 (đồ tạo vật)

**1. 推理链提示词（Reasoning Chain Prompt）**(`outputs/prompt-reasoning-chain.md`): có thể sử dụng để sản xuất ít mẫu CoT 提示词模板, hỗ trợ tự nhất quán.

**2. CoT 模式选择技能（CoT Pattern Selection Skill）**(`outputs/skill-cot-patterns.md`): Tùy thuộc vào loại nhiệm vụ, yêu cầu tỷ lệ xác thực và chi phí, chọn khung quyết định phù hợp cho công nghệ.

## 练习(Các bài tập)

1. **测量差距**: lấy 10 đường GSM8K 题目,分别用零样本、少样本、零样本 CoT 和少样本 CoT 求解, ghi lại tỷ lệ xác thực của riêng mình.

2. **示例选择实验**Đối với cùng 10 câu hỏi, so sánh kết quả của các mẫu tự chọn tương tự với các mẫu tự chọn thủ công, đo lường sự khác biệt tỷ lệ chính xác.

3. **自一致性成本曲线**Trong 20 đường GSM8K, trên các bài đề, với N=1、3、5、7、10 运行自一致性──绘制准确率与成本──总词元数) của mối quan hệ图──曲线拐点在哪里?

4. **构建 ReAct 循环**:为流水线添加计算器工具──当模型生成数学表达式时,使用Python的 `eval()`Trong một hộp, thực hiện lại kết quả.

5. **将 ToT 用于创意任务**:将将思维树求解器改用创意写作任务:写一个既有趣又悲伤的6词故事――使用 LLM 作为评估器――分支探索是否产生更好的创意输出?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 少样本提示（Few-shot prompting） | “给它几个例子” | 在提示词中放入输入输出示范，固定模型的输出格式和行为 |
| 思维链（Chain-of-Thought） | “让它逐步思考” | 引出中间推理词元，在生成最终答案之前扩展模型的有效计算 |
| 自一致性（Self-Consistency） | “多运行几次” | 在 temperature > 0 时采样 N 条不同推理路径，再通过多数投票选择最常见的最终答案 |
| 思维树（Tree-of-Thought） | “让它探索选项” | 在推理分支上进行结构化搜索，评估每个部分解，只扩展有希望的路径 |
| ReAct | “思考 + 工具使用” | 在思考—行动—观察循环中，交替生成推理轨迹与执行外部行动（搜索、计算、API 调用） |
| 提示词串联（Prompt chaining） | “拆成步骤” | 将复杂任务分解为顺序提示词，每个输出成为下一步输入 |
| 零样本 CoT（Zero-shot CoT） | “只需加上‘逐步思考’” | 不提供示例，在提示词末尾添加推理触发语句，依靠模型潜在的推理能力 |

## 延伸阅读(Vì tiếp tục đọc)

- [思维链提示激发大语言模型的推理能力（Chain-of-Thought Prompting Elicits Reasoning in Large Language Models）](https://arxiv.org/abs/2201.11903): Wei 等,2022──Google Brain đầu tiên của CoT 论文──阅读第 2-3 节了解核心结果──
- [自一致性改善语言模型的思维链推理（Self-Consistency Improves Chain of Thought Reasoning in Language Models）](https://arxiv.org/abs/2203.11171):Wang 等,2023──自一致性论文──表 1 包含所需的全部数据──
- [思维树：用大语言模型审慎求解问题（Tree of Thoughts: Deliberate Problem Solving with Large Language Models）](https://arxiv.org/abs/2305.10601):Yao 等,2023──TôT 论文──第 4 节的24点游戏结果是亮点──
- [ReAct：协同语言模型的推理与行动（ReAct: Synergizing Reasoning and Acting in Language Models）](https://arxiv.org/abs/2210.03629):Yao 等,2022──现代 AI 智能体的基础──第 3 节解释思考行动观察循环──
- [大语言模型是零样本推理者（Large Language Models are Zero-Shot Reasoners）](https://arxiv.org/abs/2205.11916)Kojima 等,2022── đề xuất让我们逐步思考的论文── phương pháp dù đơn giản, nhưng hiệu quả là rất đáng mong đợi──
- [DSPy：将声明式语言模型调用编译为自我改进的流水线（DSPy: Compiling Declarative Language Model Calls into Self-Improving Pipelines）](https://arxiv.org/abs/2310.03714):Khattab 等,2023──将提示视为编译问题──希望超越手工提示词工程时可读──
- [OpenAI：推理模型指南（Reasoning models guide）](https://platform.openai.com/docs/guides/reasoning): cung cấp hướng dẫn,介绍思维链何时成为按词元计费的内部推理模式,而不是提示词层技巧──
- [Lightman 等：《让我们逐步验证》（Let's Verify Step by Step，2023）](https://arxiv.org/abs/2305.20050): Mô hình thưởng quy trình cho mỗi bước đánh giá trong chuỗi, mô hình thưởng quy trình, PRM), giới thiệu chỉ sau khi kết quả thưởng được đưa ra sau đó.
- [Snell 等：《最优扩展 LLM 测试时计算》（Scaling LLM Test-Time Compute Optimally，2024）](https://arxiv.org/abs/2408.03314): hệ thống nghiên cứu COT 长度、自一致性采样和蒙特卡洛树搜索 (MCTS); khi tỷ lệ xác thực quan trọng hơn so với trì hoãn, đó là sự phát triển tiến bộ của suy nghĩ từng bước.
