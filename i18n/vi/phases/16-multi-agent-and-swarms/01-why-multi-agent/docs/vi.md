# Tại sao sử dụng nhiều thông minh?

> Một cơ thể thông minh (Agent) gặp phải giới hạn năng lực, cách thức của trí tuệ không phải thay đổi thành cơ thể thông minh lớn hơn, mà sử dụng nhiều cơ thể thông minh hơn.

**Type:** Learn
**Languages:** TypeScript
**Prerequisites:** Phase 14 智能体工程（Agent Engineering）
**Time:** ~60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 识别单智能体能力上限 (tối đa năng lực của một người), bao gồm trên, dưới,溢出, chuyên môn năng lực混杂和串行瓶,并说明 khi nào thích hợp để chia thành nhiều năng lực thông minh
- So sánh mô hình sắp xếp: dòng nước, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường dây, đường đường đường đường đường đường đường đường đường đường đường, đường đường đường đường đường đường đường đường, đường đường đường đường đường đường đường đường đường đường đường đường đường, đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường đường
- 设计具有明确角色边界、共享状态 (shared state) 和通信契约 (通信契约) ở hệ thống đa năng
- Phân tích sự phức tạp của nhiều cơ thể thông minh (tạm dịch: delay, cost, adjustment difficulty) và sự đơn giản của một cơ thể thông minh

## 问题(Vấn đề)

Bạn trong giai đoạn 14 xây dựng một cơ thể thông minh đơn lẻ. Nó có thể làm việc: đọc các tài liệu, chạy lệnh, điều chỉnh API, và suy luận về kết quả.

智能体应付不来了──这不是因为大语言模型(Large Language Model,LLM) 愚,而是任务超越单个智能体循环(Agent loop) 的处理能力──文件内容塞满上下文窗口(Context Window)──智能体忘记了40次工具调用之前读的内容──它试图同时担任研究员,程序员和评审员,结果三项都不好──

Đó là giới hạn của khả năng của một người thông minh. Nếu nhiệm vụ có những yêu cầu sau đây, bạn sẽ gặp phải nó:

- **上下文超出单个窗口的容量**:读取 50 个文件会突破 200k 词元(Token)
- **不同阶段需要不同专业能力**: nghiên cứu cần các lời khuyên từ và mã tạo khác nhau
- **工作可以并行执行**Có thể đọc cùng lúc ba tài liệu, tại sao lại cần phải đọc cùng nhau?

## 概念(The Concept)

### 单智能体能力上限 (The Single-Agent Ceiling)

单智能体只有一个循环、一个上下文窗口和一个系统提示词(System prompt) ――如下图所示:

```
┌─────────────────────────────────────────┐
│          单智能体（SINGLE AGENT）        │
│                                         │
│  ┌───────────────────────────────────┐  │
│  │      上下文窗口（Context Window） │  │
│  │                                   │  │
│  │  研究笔记                         │  │
│  │  + 代码文件                       │  │
│  │  + 测试输出                       │  │
│  │  + 审查反馈                       │  │
│  │  + API 文档                       │  │
│  │  + ...                            │  │
│  │                                   │  │
│  │  ██████████████████████ 已满 ███   │  │
│  └───────────────────────────────────┘  │
│                                         │
│  一个系统提示试图覆盖                   │
│  研究 + 编码 + 审查 + 测试              │
│                                         │
│  结果：每个方面都表现平庸               │
└─────────────────────────────────────────┘
```

Ba vấn đề:

1. **上下文饱和（Context saturation）**Các thông tin liên tục tích lũy: đến vòng 30, nội dung tài liệu, lệnh xuất và dự đoán trước đã chiếm 150k từ.

2. **角色混淆（Role confusion）**Hệ thống gợi ý từ nói rằng bạn là nhà nghiên cứu, lập trình viên, thẩm phán và kiểm tra viên, kết quả của nghiên cứu của trí thông minh là một nửa, viết một nửa mã, kiểm tra luôn luôn không thể hoàn thành.

3. **串行瓶颈（Sequential bottleneck）**:智能体先读文件 A,再读 B,再读 C──三次串行 LLM 调用、三次串行工具执行,没有并行──

### 多智能体解决方案 (Điều giải pháp đa đại lý)

拆分工作── phân bổ một công việc cho mỗi cơ thể thông minh, một cửa sổ trên và dưới, cũng như một hệ thống gợi ý cho việc này:

```
┌──────────────────────────────────────────────────────────┐
│                  编排器（ORCHESTRATOR）                  │
│                                                          │
│  “构建用于用户管理的 REST API”                           │
│                                                          │
│         ┌──────────┬──────────┬──────────┐               │
│         │          │          │          │               │
│         ▼          ▼          ▼          ▼               │
│   ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐     │
│   │  研究者  │ │  编码者  │ │  审查者  │ │  测试者  │     │
│   │          │ │          │ │          │ │          │     │
│   │ 阅读     │ │ 根据     │ │ 检查     │ │ 运行     │     │
│   │ 文档，   │ │ 研究     │ │ 代码     │ │ 测试，   │     │
│   │ 寻找     │ │ 和规范   │ │ 质量，   │ │ 报告     │     │
│   │ 模式     │ │ 编写     │ │ 发现     │ │ 结果     │     │
│   │          │ │ 代码     │ │ 缺陷     │ │          │     │
│   └─────┬────┘ └────┬─────┘ └────┬─────┘ └────┬─────┘     │
│         │           │            │            │          │
│         └───────────┴────────────┴────────────┘          │
│                          │                               │
│                       合并结果                           │
└──────────────────────────────────────────────────────────┘
```

Mỗi cơ thể thông minh đều có:
- 聚焦的系统提示词(你是代码评审员──你的唯一工作是找出缺陷──)
- 自己的上下文窗口( không bị nhiễm độc nội dung của công việc của người khác)
- 明确的输入输出契约(接收研究笔记,输出代码)

### 采用这种方式的真实系统(System thực sự làm điều này)

**Claude Code 子智能体（Subagent）**:Claude Code 使用 `Task`Khi tạo ra một cái trí thông minh, sẽ dành cho phạm vi nhiệm vụ hạn chế của nó.

**Devin**:运行规划智能体、编码智能体和浏览器智能体──规划者将工作拆分成步骤,编码者编写代码,浏览器智能体研究文档──各自具有独立上下文──

**多智能体编码团队（SWE-bench）**:SWE-bench 上表现领先系统使用研究员读取代码库、规划者设计修方案、编码者实现方案──单智能体系统的分数较低──

**ChatGPT Deep Research**:并行创建多搜智能体, mỗi người khám phá các góc độ khác nhau, sau đó tổng hợp kết quả.

### 复杂度谱系(The Spectrum)

Nhiều năng lực không phải là sự lựa chọn của mình, mà là một hệ thống truyền thống liên tục:

```
简单 ──────────────────────────────────────────────── 复杂

 单个         子智能体      流水线         团队         群体
 智能体

 ┌───┐       ┌───┐        ┌───┐───┐    ┌───┐───┐    ┌─┐┌─┐┌─┐
 │ A │       │ A │        │ A │ B │    │ A │ B │    │ ││ ││ │
 └───┘       └─┬─┘        └───┘─┬─┘    └─┬─┘─┬─┘    └┬┘└┬┘└┬┘
               │                │        │   │       ┌┴──┴──┴┐
             ┌─┴─┐          ┌───┘───┐    │   │       │ 共享  │
             │ a │          │ C │ D │  ┌─┴───┴─┐    │ 状态  │
             └───┘          └───┘───┘  │  消息  │    └───────┘
                                       │  总线  │
 1 个循环    父任务 +     逐阶段        │        │    N 个对等体，
 1 个上下文  子任务       执行          └────────┘    涌现行为
                                        显式角色
```

**单智能体（Single agent）**: một vòng, một lời khuyên, phù hợp với đơn giản nhiệm vụ.

**子智能体（Subagents）**:父智能体为聚焦的子任务创建子智能体――父智能体维护计划,子智能体汇报结果――Claude Code 就采用这种方式――

**流水线（Pipeline）**:智能体依次运行──智能体 A 的输出成为 B 的输入──适合分阶段工作流:研究 -> 编码 -> 评审 -> 测试──

**团队（Team）**Thông điệp bus)并行运行,各有角色,由编排者,由编排者,由管弦乐团主持人,协调者,协调者,适应同时需要不同技能的情况,

**群体（Swarm）**: Nhiều trạng thái chia sẻ thông minh tương tự hoặc gần như, không có người sắp xếp cố định.

### 四种多智能体模式 (Những mô hình đa đại lý)

#### 模式 1:流水线(Hành ống)

```
输入 ──▶ 智能体 A ──▶ 智能体 B ──▶ 智能体 C ──▶ 输出
          （研究）     （编码）     （审查）
```

Mỗi cơ thể thông minh chuyển đổi dữ liệu và chuyển tiếp sang vòng tiếp theo.

#### 模式 2: 扇出 / 扇入(Fan-out / Fan-in)

```
                ┌──▶ 智能体 A ──┐
                │                │
输入 ──▶ 拆分 ──┼──▶ 智能体 B ──┼──▶ 合并 ──▶ 输出
                │                │
                └──▶ 智能体 C ──┘
```

Hãy phân chia công việc cho một cơ thể thông minh, kết quả tái hợp.

#### 模式 3:编排者与工作者 (Nhạc sĩ nhạc công)

```
                    ┌──────────┐
                    │  编排器  │
                    └──┬───┬───┘
                  任务 │   │ 任务
                 ┌─────┘   └─────┐
                 ▼               ▼
           ┌──────────┐   ┌──────────┐
           │ 工作者 A │   │ 工作者 B │
           └──────────┘   └──────────┘
```

 có khả năng phán đoán, người tổ chức quyết định làm gì, sẽ được ủy nhiệm làm việc cho người lao động),并综合结果── người tổ chức cũng là một thể thông minh, có công cụ của người tạo việc──

#### 模式 4: đối với các nhóm khác nhau

```
         ┌───┐ ◄──── 消息 ───▶ ┌───┐
         │ A │                  │ B │
         └─┬─┘                  └─┬─┘
           │                      │
      消息 │    ┌───────────┐     │ 消息
           └───▶│   共享    │◄────┘
                │   状态    │
           ┌───▶│  / 队列   │◄────┐
           │    └───────────┘     │
      消息 │                      │ 消息
         ┌─┴─┐                  ┌─┴─┐
         │ C │ ◄──── 消息 ───▶ │ D │
         └───┘                  └───┘
```

Không có trung tâm lập trình viên. Có thể mở rộng đến rất nhiều cơ thể thông minh.

### 何时不应使用多智能体 ((Khi KHÔNG sử dụng Multi-Agent)

Nhiều thông minh tăng độ phức tạp. Mỗi thông tin trong một cơ thể thông minh có thể trở thành điểm cố.

**以下情况应继续使用单智能体：**
- 任务能放进一个上下文窗口 (năm việc làm ít hơn khoảng 100k 词元)
- Không cần phải dùng từ khác nhau cho giai đoạn khác nhau
- 串行执行已经足够快
- 任务足够简单, chia ra chi phí mang lại vượt quá giá trị

**复杂性的代价：**
- Mỗi giới hạn của cơ thể thông minh đều là một lần bị mất nén: A của toàn bộ trên các bản dưới đây được tổng hợp thành thông điệp gửi cho B của
- 协调逻辑(谁做什么、何时做、按什么顺序) tự nó là nguồn thiếu sót
- 延迟增加:N 个智能体 nghĩa là ít nhất N lần liên tục LLM 调用; cần đến lại trao đổi khi còn sẽ nhiều hơn
- 成本成倍增加: mỗi bộ phận thông minh tự do tiêu thụ từ

经验法则: Nếu nhiệm vụ cần ít hơn 20 lần sử dụng công cụ, và có thể đưa vào 100k 词元, hãy tiếp tục sử dụng đơn thông minh.

```figure
swarm-messages
```

## 动手实现(Construit It)

### 第 1 步:过载的单智能体 (Đội ngũ nhân viên đơn bị quá tải)

Các đơn vị thông minh dưới đây cố gắng tổ chức mọi thứ. Nó có một hệ thống lớn, cũng như một cửa sổ văn bản trên cùng với nghiên cứu, mã và đánh giá:

```typescript
type AgentResult = {
  content: string;
  tokensUsed: number;
  toolCalls: number;
};

async function singleAgentApproach(task: string): Promise<AgentResult> {
  const systemPrompt = `You are a full-stack developer. You must:
1. Research the requirements
2. Write the code
3. Review the code for bugs
4. Write tests
Do ALL of these in a single conversation.`;

  const contextWindow: string[] = [];
  let totalTokens = 0;
  let totalToolCalls = 0;

  const research = await fakeLLMCall(systemPrompt, `Research: ${task}`);
  contextWindow.push(research.output);
  totalTokens += research.tokens;
  totalToolCalls += research.calls;

  const code = await fakeLLMCall(
    systemPrompt,
    `Given this research:\n${contextWindow.join("\n")}\n\nNow write code for: ${task}`
  );
  contextWindow.push(code.output);
  totalTokens += code.tokens;
  totalToolCalls += code.calls;

  const review = await fakeLLMCall(
    systemPrompt,
    `Given all previous context:\n${contextWindow.join("\n")}\n\nReview the code.`
  );
  contextWindow.push(review.output);
  totalTokens += review.tokens;
  totalToolCalls += review.calls;

  return {
    content: contextWindow.join("\n---\n"),
    tokensUsed: totalTokens,
    toolCalls: totalToolCalls,
  };
}
```

Vấn đề về việc làm:
- Nội dung trong cửa sổ trên tiếp theo phát triển theo từng giai đoạn tiến hành.
- 系统提示词 quá phổ biến, không thể nhắm đến từng giai đoạn调校.
- Không có bất kỳ hành động nào được thực hiện.

### 第 2 步:专职智能体(Các đặc vụ chuyên nghiệp)

Bây giờ sẽ có một công việc được giải tán, mỗi cơ thể thông minh chỉ chịu trách nhiệm một công việc:

```typescript
type SpecialistAgent = {
  name: string;
  systemPrompt: string;
  run: (input: string) => Promise<AgentResult>;
};

function createSpecialist(name: string, systemPrompt: string): SpecialistAgent {
  return {
    name,
    systemPrompt,
    run: async (input: string) => {
      const result = await fakeLLMCall(systemPrompt, input);
      return {
        content: result.output,
        tokensUsed: result.tokens,
        toolCalls: result.calls,
      };
    },
  };
}

const researcher = createSpecialist(
  "researcher",
  "You are a technical researcher. Read documentation, find patterns, and summarize findings. Output only the facts needed for implementation."
);

const coder = createSpecialist(
  "coder",
  "You are a senior TypeScript developer. Given requirements and research notes, write clean, tested code. Nothing else."
);

const reviewer = createSpecialist(
  "reviewer",
  "You are a code reviewer. Find bugs, security issues, and logic errors. Be specific. Cite line numbers."
);
```

Mỗi chuyên nghiệp có một tập trung các từ, và chỉ có chứa các mục nhập cần thiết trên cửa sổ dưới đây.

### 第 3 步: thông qua消息协调 (Tích phối thông qua Tin nhắn)

通过显式消息传递(Message passing) 连接各个专职智能体:

```typescript
type AgentMessage = {
  from: string;
  to: string;
  content: string;
  timestamp: number;
};

async function multiAgentApproach(task: string): Promise<AgentResult> {
  const messages: AgentMessage[] = [];
  let totalTokens = 0;
  let totalToolCalls = 0;

  const researchResult = await researcher.run(task);
  messages.push({
    from: "researcher",
    to: "coder",
    content: researchResult.content,
    timestamp: Date.now(),
  });
  totalTokens += researchResult.tokensUsed;
  totalToolCalls += researchResult.toolCalls;

  const coderInput = messages
    .filter((m) => m.to === "coder")
    .map((m) => `[From ${m.from}]: ${m.content}`)
    .join("\n");

  const codeResult = await coder.run(coderInput);
  messages.push({
    from: "coder",
    to: "reviewer",
    content: codeResult.content,
    timestamp: Date.now(),
  });
  totalTokens += codeResult.tokensUsed;
  totalToolCalls += codeResult.toolCalls;

  const reviewerInput = messages
    .filter((m) => m.to === "reviewer")
    .map((m) => `[From ${m.from}]: ${m.content}`)
    .join("\n");

  const reviewResult = await reviewer.run(reviewerInput);
  messages.push({
    from: "reviewer",
    to: "orchestrator",
    content: reviewResult.content,
    timestamp: Date.now(),
  });
  totalTokens += reviewResult.tokensUsed;
  totalToolCalls += reviewResult.toolCalls;

  return {
    content: messages.map((m) => `[${m.from} -> ${m.to}]: ${m.content}`).join("\n\n"),
    tokensUsed: totalTokens,
    toolCalls: totalToolCalls,
  };
}
```

Mỗi cơ thể thông minh chỉ nhận được thông điệp của mình, sẽ không bị ô nhiễm trên nội dung.

### 第 4 步:Bài lường

```typescript
async function compare() {
  const task = "Build a rate limiter middleware for an Express.js API";

  console.log("=== Single Agent ===");
  const single = await singleAgentApproach(task);
  console.log(`Tokens: ${single.tokensUsed}`);
  console.log(`Tool calls: ${single.toolCalls}`);

  console.log("\n=== Multi-Agent ===");
  const multi = await multiAgentApproach(task);
  console.log(`Tokens: ${multi.tokensUsed}`);
  console.log(`Tool calls: ${multi.toolCalls}`);
}
```

Nhiều phiên bản thông minh tiêu thụ nhiều hơn tổng từ元(三个智能体、三次独立 LLM调用), nhưng mỗi phiên bản trên mỗi hệ thống thông minh vẫn giữ nguyên.

## 实际应用( Sử dụng nó)

本课产出了一个可复用提示词, được sử dụng để đánh giá khi nào sử dụng nhiều năng lượng.`outputs/prompt-multi-agent-decision.md`

## 练习(Các bài tập)

1. Thêm thêm 4 chuyên nghiệp trí tuệ: kiểm tra viên nhận mã của biên tập viên và phản của thẩm phán, sau đó biên soạn bài kiểm tra
2. 修改流水线,让评审员能够把反发回编码者, hình thành chu kỳ sửa đổi (最多 2轮)
3. Việc chuyển đổi dòng chảy nước thành nguồn: đồng hành vận hành nghiên cứu viên và  nhu cầu phân tích viên  thông minh, hợp tác xuất khẩu sau đó chuyển giao lại cho biên tập viên

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 群体（Swarm） | “AI 智能体的集体意识” | 一组共享状态、没有固定领导者的对等智能体。行为由局部交互涌现。 |
| 编排者（Orchestrator） | “老板智能体” | 工具包括创建和管理其他智能体的智能体。它负责规划与委派，但未必亲自执行工作。 |
| 协调器（Coordinator） | “交通警察” | 按规则在智能体之间路由消息的非智能体组件（通常只是代码，而非 LLM）。 |
| 共识（Consensus） | “智能体达成一致” | 要求多个智能体先达成一致才能继续的协议，用于解决输出冲突。 |
| 涌现行为（Emergent behavior） | “智能体自己想明白了” | 由智能体交互产生、未经显式编程的系统级模式，可能有益，也可能有害。 |
| 扇出 / 扇入（Fan-out / fan-in） | “智能体的映射归约” | 把任务拆给并行智能体（扇出），再合并它们的结果（扇入）。 |
| 消息传递（Message passing） | “智能体相互交流” | 智能体间的通信机制：从一个智能体向另一个发送结构化数据，取代共享上下文窗口。 |

## 延伸阅读(Vì tiếp tục đọc)

- [新兴 AI 智能体架构全景（The Landscape of Emerging AI Agent Architectures）](https://arxiv.org/abs/2409.02977):多智能体模式综述
- [AutoGen：赋能下一代 LLM 应用（AutoGen: Enabling Next-Gen LLM Applications）](https://arxiv.org/abs/2308.08155): Microsoft's multi-smartphone dialog framework
- [Claude Code 子智能体文档（Claude Code subagents documentation）](https://docs.anthropic.com/en/docs/claude-code)Claude Code 如何通过任务委派工作
- [CrewAI 文档（CrewAI documentation）](https://docs.crewai.com/): dựa trên vai trò của nhiều cơ thể thông minh
