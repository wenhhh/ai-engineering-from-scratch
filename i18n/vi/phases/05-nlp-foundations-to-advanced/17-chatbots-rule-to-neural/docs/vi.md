# 聊天机器人: từ quy tắc đến mạng thần kinh,再到 LLM 智能体(Chatbots  Rule-Based to Neural to LLM Agents)

> ELIZA 用模式匹配回应──DialogFlow 映射意图──GPT Từ trọng lượng trả lời──Claude 运行工具并验证──每个时代都解决了上一代最严重失败──

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 13（问答 Question Answering）、阶段 5 · 14（信息检索 Information Retrieval）
**Time:** 约 75 分钟

## 问题(Vấn đề)

Người dùng nói:我想改变签航班. Hệ thống phải hiểu người dùng muốn làm gì.

Đối với hệ thống học máy, cuộc hội thoại rất khó khăn. Việc nhập là mở, việc ra ra phải liên tục, hệ thống cũng có thể cần phải hành động đối với thế giới thực, ví dụ như thay đổi chuyến bay hoặc thanh toán.

聊天机器人架构经历了四种范式, xuất hiện của mỗi kiểu mới là do thất bại của kiểu trên quá rõ ràng.

## 概念(The Concept)

![聊天机器人演进：规则 → 检索 → 神经网络 → 智能体](../assets/chatbot.svg)

### 脚本主导的半个世纪,19502001 (The Scripted Half-Century)

Một kiểu hình thức duy trì không phải là năm năm, mà là năm thập kỷ. Việc hiểu được đường mòn phát triển của nó là rất quan trọng, bởi vì mỗi hệ thống trong đó là một máy tính: phù hợp nhập, ra ngoài, dự đoán đáp ứng, nâng cấp số lượng ít trạng thái.

**1950 年。**Turing đã đưa ra một vấn đề thay thế có thể vận hành: Nếu người hỏi qua điện truyền打字 không thể phân biệt giữa máy tính và con người, vấn đề triết học sẽ mất ý nghĩa.

**1956 年。**Nữ danh xuất hiện: Hội thảo mùa hè của Dartmouth đề xuất  trí tuệ nhân tạo (AI), suy đoán rằng mỗi đặc điểm của trí tuệ có thể được mô tả chính xác, để cho máy móc mô phỏng nó.

**1966 年。**ELIZA đã thực hiện các kỹ thuật phản xạ bạn sẽ xây dựng trong bước 1: phân chia quy tắc từ nhập và lấy đoạn, tái cấu trúc quy tắc sẽ đoạn như một câu trả lời vấn đề.

**1972 年。**Stanford phát triển PARRY để mô phỏng偏执, nó bổ sung phần thiếu hụt của ELIZA: trạng thái nội bộ. Bị sợ, tức giận và không tin vào các biến số của các biến số mỗi lần cập nhật, và kiểm soát tiếp theo kích hoạt bất kỳ kịch bản nào, do đó, các đầu vào tương tự sẽ tạo ra phản ứng khác nhau dựa trên cuộc đối thoại trước đó. Trong cuộc đối thoại ghi chép mù quáng, các bác sĩ tâm thần phân biệt PARRY và hành vi của bệnh nhân thực sự với phỏng đoán tự nhiên.

**1995 年。**ALICE thông qua AIML đã mở rộng quy mô của ELIZA. AIML là một ngôn ngữ XML được sử dụng để đối tác mô hình và mô hình. Khoảng 40.000 loại viết tay đã mang lại ba lần giải thưởng Loebner. Nó chứng minh quy tắc mở rộng của hệ thống quy tắc: nhiều quy tắc có thể mở rộng diện tích, nhưng không thể mang lại tính phổ biến.

**2001 年。**SmarterChild sẽ đưa bộ sưu tập này cho 3.000.000 người dùng điện thoại tức thời, và tham gia vào các truy vấn cuối cùng, sẽ kết quả thời tiết, phiếu, phim trường, vv.

Năm mươi năm, một cơ chế tương tự, số lượng quy tắc ngày càng tăng. Phương pháp này kết thúc, không phải vì ai đó đã chứng minh nó, mà vì chi phí bảo trì của máy viết tay đã tăng lên, người dùng mong đợi tăng lên theo sản phẩm mới được nhìn thấy.

```figure
chatbot-lineage
```

**基于规则（Rule-Based：ELIZA、AIML、DialogFlow）。**Mô hình viết tay phù hợp với người dùng nhập và tạo phản ứng. 意图分类器 sẽ yêu cầu đường dẫn đến quy trình định trước,槽位填充状态机收集必要信息.

**基于检索（Retrieval-Based）。**Hệ thống như FAQ, để lập trình cho mỗi nhóm các bài thoại và phản ứng. Trong khi chạy, lập trình cho các tin nhắn của người dùng, tìm kiếm các câu trả lời đã tồn tại gần nhất. Có thể hiểu nó là chức năng tương tự của Zendesk.

**神经网络（Neural，seq2seq）。**Trong nhật ký cuộc nói chuyện, tập lập trình viên, từ zero tạo lại lại lại, nhưng dễ dàng cho ra rằng tôi không biết, và không thể ổn định được chủ đề. Đó là lý do khiến mọi người thất vọng trong năm 2016-2019 của Google, Facebook và Microsoft.

**LLM 智能体（LLM Agents）。**Để phân tích các mô hình ngôn ngữ, bạn cần phải xem xét các mô hình ngôn ngữ và các mô hình ngôn ngữ.

Các mô hình không phải là một mối quan hệ thay thế theo. Năm 2026 sản xuất chat chat 机器人 sẽ được chuyển đổi giữa bốn người: chứng nhận và các quy tắc sử dụng hoạt động phá hoại, FAQ sử dụng tìm kiếm, ngôn ngữ tự nhiên sử dụng sinh lý, hàm ý mở các yêu cầu sử dụng LLM 智能体。

## 动手实现(Construit It)

### 步骤 1: dựa trên quy tắc của mô hình匹配(Mô hình phù hợp)

```python
import re


class RulePattern:
    def __init__(self, pattern, response_template):
        self.regex = re.compile(pattern, re.IGNORECASE)
        self.template = response_template


PATTERNS = [
    RulePattern(r"my name is (\w+)", "Nice to meet you, {0}."),
    RulePattern(r"i (need|want) (.+)", "Why do you {0} {1}?"),
    RulePattern(r"i feel (.+)", "Why do you feel {0}?"),
    RulePattern(r"(.*)", "Tell me more about that."),
]


def rule_based_respond(user_input):
    for pattern in PATTERNS:
        m = pattern.regex.match(user_input.strip())
        if m:
            return pattern.template.format(*m.groups())
    return "I don't understand."
```

20 行代码实现 ELIZA──反射技巧, ví dụ:我感到难过 → 你为什么感到难过,就是Weizenbaum trong bài thuyết trình của nhà trị liệu tâm lý cổ điển năm 1966, cho đến nay vẫn còn giá trị giảng dạy──

### 步骤 2: dựa trên kiểm tra

Đây là một màn trình diễn.`pip install sentence-transformers`, nó sẽ đưa vào ngọn đuốc.`code/main.py`改用标准库实现的 Jaccard相似度, do đó các khóa học có thể không phụ thuộc vào các hoạt động của thư viện bên ngoài.

```python
from sentence_transformers import SentenceTransformer
import numpy as np


FAQ = [
    ("how do i reset my password", "Go to Settings > Security > Reset Password."),
    ("how do i cancel my order", "Go to Orders, find the order, click Cancel."),
    ("what is your return policy", "30-day returns on unused items, original packaging."),
]


encoder = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
faq_questions = [q for q, _ in FAQ]
faq_embeddings = encoder.encode(faq_questions, normalize_embeddings=True)


def faq_respond(user_input, threshold=0.5):
    q_emb = encoder.encode([user_input], normalize_embeddings=True)[0]
    sims = faq_embeddings @ q_emb
    best = int(np.argmax(sims))
    if sims[best] < threshold:
        return None
    return FAQ[best][1]
```

基于值的拒绝答是关键设计选择. Nếu phù hợp nhất không đủ gần, trả lại `None`,交由系统升级处理──

### 步骤 3: 神经生成(Neural Generation)

Sử dụng các chỉ dẫn nhỏ  giải mã器(FLAN-T5), hoặc thông qua các mô hình đối thoại 微调. Năm 2026, chúng độc lập sử dụng không thể đáp ứng yêu cầu sản xuất, sẽ xuất hiện sự mâu thuẫn, chạy vấn đề và sự thật sai lầm, nhưng vẫn là một trong những cấu trúc từ ngữ tự nhiên trong hệ thống hỗn hợp trên đường.

```python
from transformers import pipeline

chatbot = pipeline("text2text-generation", model="google/flan-t5-small")

response = chatbot("Respond politely to: Hi there!", max_new_tokens=40)
print(response[0]["generated_text"])
```

### 步骤 4:LLM 智能体循环(Agent Loop)

hình dạng trong môi trường sản xuất năm 2026:

```python
def agent_loop(user_message, tools, llm, max_steps=5):
    history = [{"role": "user", "content": user_message}]
    for _ in range(max_steps):
        response = llm(history, tools=tools)
        tool_call = response.get("tool_call")
        if tool_call:
            tool_name = tool_call.get("name")
            args = tool_call.get("arguments")
            if not isinstance(tool_name, str) or tool_name not in tools:
                history.append({"role": "assistant", "tool_call": tool_call})
                history.append({"role": "tool", "name": str(tool_name), "content": f"error: unknown tool {tool_name!r}"})
                continue
            if not isinstance(args, dict):
                history.append({"role": "assistant", "tool_call": tool_call})
                history.append({"role": "tool", "name": tool_name, "content": f"error: arguments must be a dict, got {type(args).__name__}"})
                continue
            fn = tools[tool_name]
            result = fn(**args)
            history.append({"role": "assistant", "tool_call": tool_call})
            history.append({"role": "tool", "name": tool_name, "content": result})
        else:
            return response["content"]
    return "I could not complete the task in the step budget."
```

cần xác định ba điểm: công cụ là hàm LLM có thể được调用; khi LLM trở lại với câu trả lời cuối cùng thay vì không phải công cụ được调用, vòng lặp kết thúc; bước ngân sách có thể ngăn chặn các nhiệm vụ bị mắc kẹt dẫn đến vòng lặp vô hạn.

Thực tế sản xuất cũng sẽ được thêm vào: kiểm tra ưu tiên dựa trên quan hệ, trong mỗi LLM 调用前注入相关文档; phòng ngừa quy tắc, không xác nhận quy tắc từ chối tác động phá hoại;可观测性,记录每一步;以及评估, tự kiểm tra hành vi của các cơ thể thông minh có phù hợp với quy tắc không;;

### 步骤 5:混合路由(Hybrid Routing)

```python
def hybrid_chat(user_input):
    if is_destructive_action(user_input):
        return structured_flow(user_input)

    faq_answer = faq_respond(user_input, threshold=0.6)
    if faq_answer:
        return faq_answer

    return agent_loop(user_input, tools, llm)


def is_destructive_action(text):
    danger_words = ["delete", "cancel", "charge", "refund", "transfer"]
    return any(w in text.lower() for w in danger_words)
```

模式是:破坏性操作使用确定性规则,预设 FAQ 使用检索,其余使用 LLM 智能体──这是2026年客服系统上线的方案──

## 实际应用( Sử dụng nó)

2026 năm của công nghệ:

| 用例 | 架构 |
|---------|---------------|
| 预订、支付、身份验证 | 规则状态机 + 槽位填充 |
| 客服 FAQ | 检索经过整理的答案 |
| 开放式帮助对话 | 采用 RAG + 工具调用的 LLM 智能体 |
| 内部工具 / IDE 助手 | 具备搜索、读取、写入工具调用的 LLM 智能体 |
| 陪伴 / 角色聊天机器人 | 使用角色系统提示词调优的 LLM，加上知识检索 |

Môi trường sản xuất luôn sử dụng đường hỗn hợp. Không có cấu trúc đơn lẻ có thể xử lý tất cả các yêu cầu.

## 生产中仍然存在的失败模式(Phản ứng thất bại vẫn còn tồn tại)

- **自信地编造（Confident Fabrication）。**LLM 智能体声称完成实际未完成的操作──缓解方法:验证结果、记录工具调用, không cho phép các công cụ thành công quay trở lại就不允许 LLM 声称已完成操作──
- **提示注入（Prompt Injection）。**Người dùng插入覆盖系统提示词的文本── 在 OWASP 2025年 LLM 应用十大风险中排名 LLM01──分为直接注入(粘贴到聊天中) 和间接注入(藏在智能体读取的文档、邮件或工具输出中)──

  Tỷ lệ thành công của các cuộc tấn công theo tình huống thay đổi. Trong các công cụ chung và chuẩn lập lập trình, tỷ lệ thành công thực hiện của mô hình tiền tuyến là khoảng 0,58.5%.

  缓解方法: trong toàn chu kỳ sẽ có người dùng nhập vào như không thể tin được; tool调用前进行清理;将工具输出与主提示词隔离;采用规划验证执行 (Plan-Verify-Execute,PVE)模式,智能体先规划,再将每个操作与计划核对后执行,阻止工具结果注入计划外的新操作;破坏性操作要求确认;工具权限范围遵循最小权限原则;;

  Một số kỹ thuật cũng không thể loại bỏ hoàn toàn rủi ro này.
- **范围蔓延（Scope Creep）。**工具返回旁支相关信息,导致智能体偏离任务──缓解方法: 收窄工具契约,保持系统提示词聚焦,并添加跑题率评估──
- **无限循环（Infinite Loops）。**智能体反复调用同一个工具──缓解方法:步骤预算、工具调用去重,以及通过 LLM 裁判判断是否取得进展──
- **上下文窗口耗尽（Context Window Exhaustion）。**长对话将最早的轮次挤出上下文──缓解方法:摘摘旧轮次、根据相似度检查相关历史轮次,或使用长上下文模型──

## 交付成果(Ship It)

保存为 `outputs/skill-chatbot-architect.md`- Có thể là:

```markdown
---
name: chatbot-architect
description: 为给定用例设计聊天机器人技术栈。
version: 1.0.0
phase: 5
lesson: 17
tags: [nlp, agents, chatbot]
---

给定产品背景（用户需求、合规约束、可用工具、数据量），输出：

1. 架构（Architecture）。规则、检索、神经网络、LLM 智能体或混合架构，说明各路径的去向。
2. 适用时选择 LLM。指出模型系列（Claude、GPT-4、Llama-3.1、Mixtral），匹配工具使用质量和成本要求。
3. 依据关联策略（Grounding Strategy）。RAG 数据源、检索方法（见第 14 课）、工具契约。
4. 评估计划（Evaluation Plan）。在留出对话上评估任务成功率、工具调用正确率、跑题率和幻觉率。

对于支付、账户删除、数据修改等破坏性操作，如果没有结构化确认流程，拒绝推荐纯 LLM 智能体。只要智能体对任何内容拥有写权限，就拒绝跳过提示注入审计。
```

## 练习(Các bài tập)

1. **简单。**实现上述规则响应,编写 10 模式为咖啡店点单机器人――测试重复下单、修改、取消、意图不清等边界情况――
2. **中等。**构建 FAQ + LLM 回退的混合系统──为SaaS 产品准备 50 条预设 FAQ,LLM 回退时检索文档站点──在100 个真实客服问题上测量拒答率和准确率──
3. **困难。**Thực hiện các vòng tròn thông minh trên, cung cấp tìm kiếm, đọc-người dùng dữ liệu, gửi email ba công cụ.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 意图（Intent） | 用户想做什么 | 类别标签（book_flight、reset_password），被路由到处理器。 |
| 槽位（Slot） | 一项信息 | 机器人需要的参数，例如日期、目的地。槽位填充是依次询问的过程。 |
| RAG | 检索加生成 | 检索相关文档，再为 LLM 的响应提供依据。 |
| 工具调用（Tool Call） | 函数调用 | LLM 输出包含名称和参数的结构化调用，运行时执行并返回结果。 |
| 智能体循环（Agent Loop） | 规划、行动、验证 | 控制器交替运行 LLM 调用与工具调用，直到任务完成。 |
| 提示注入（Prompt Injection） | 用户攻击提示词 | 试图覆盖系统提示词的恶意输入。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Turing（1950）：计算机器与智能（Computing Machinery and Intelligence）](https://academic.oup.com/mind/article/LIX/236/433/986238): sẽ được thiết lập cho các bài báo về cơ sở lĩnh vực
- [Weizenbaum（1966）：ELIZA：研究自然语言交流的计算机程序（ELIZA — A Computer Program For the Study of Natural Language Communication）](https://web.stanford.edu/class/cs124/p36-weizenabaum.pdf):原始规则聊天机器人论文──
- [Colby、Weber、Hilf（1971）：人工偏执（Artificial Paranoia）](https://doi.org/10.1016/0004-3702(71)90002-6):PARRY's tình cảm biến thể cấu trúc, thứ nhất có trạng thái trò chuyện机器人.
- [Thoppilan 等（2022）：LaMDA：面向对话应用的语言模型（LaMDA: Language Models for Dialog Applications）](https://arxiv.org/abs/2201.08239): Google đã xuất bản bài luận về máy tính trước khi LLM 智能体接管.
- [Yao 等（2022）：ReAct：协同语言模型的推理与行动（ReAct: Synergizing Reasoning and Acting in Language Models）](https://arxiv.org/abs/2210.03629): For智能体循环模式命名的论文──
- [Anthropic 的有效智能体构建指南](https://www.anthropic.com/research/building-effective-agents):2024 năm sản xuất chỉ dẫn,2026 năm vẫn áp dụng:
- [Greshake 等（2023）：非你所愿：利用间接提示注入攻破真实 LLM 集成应用（Not what you've signed up for: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection）](https://arxiv.org/abs/2302.12173):提示注入论文──
- [OWASP 2025 年 LLM 应用十大风险：LLM01 提示注入](https://genai.owasp.org/llmrisk/llm01-prompt-injection/): sẽ提示注入列为首要安全问题排名──
- [AWS：保护 Amazon Bedrock Agents 免受间接提示注入](https://aws.amazon.com/blogs/machine-learning/securing-amazon-bedrock-agents-a-guide-to-safeguarding-against-indirect-prompt-injections/): Phòng phòng thủ lập trình thực tế, bao gồm quy hoạch thi hành và quy trình xác nhận người dùng
- [EchoLeak（CVE-2025-32711）](https://www.vectra.ai/topics/prompt-injection): Trực tiếp gợi ý nhập dẫn đến CVE cổ điển của việc phát tán dữ liệu, giải thích tại sao một cơ thể thông minh có quyền viết cần hoạt động khi phòng thủ.
