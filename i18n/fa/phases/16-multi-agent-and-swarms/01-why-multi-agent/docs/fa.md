# چرا استفاده از多智能体 ((چرا Multi-Agent))

> وقتی یک جسم هوشمند (Agent) به مرز توانایی ها می رسد، روش هوشمند تبدیل به یک جسم هوشمند بزرگتر نیست، بلکه استفاده از بیشتر بدن هوشمند است.

**Type:** Learn
**Languages:** TypeScript
**Prerequisites:** Phase 14 智能体工程（Agent Engineering）
**Time:** ~60 分钟

## 学习目标 (هدف های یادگیری)

- 识别单智能体能力上限 (حد بالای ظرفیت یک عامل) ، شامل بالا و پایین溢出、专业能力混杂和串行瓶،并说明何时适合分为多个智能体
- مقایسه با الگوی تنظیم: (مجموعه ساز): (مجموعه ساز): (مجموعه ساز): (مجموعه ساز): (مجموعه ساز): (مجموعه ساز): (مجموعه ساز): (مجموعه ساز): (مجموعه ساز): (مجموعه ساز): (مجموعه ساز): (مجموعه ساز): (مجموعه ساز) (مجموعه ساز): (مجموعه ساز): (مجموعه ساز) (مجموعه ساز): (مجموعه ساز): (مجموعه ساز) (مجموعه ساز): (مجموعه ساز): (مجموعه ساز) (مجموعه ساز): (مجموعه ساز) (مجموعه ساز): (مجموعه ساز) (مجموعه ساز): (مجموعه ساز) (مجموعه ساز) (مجموعه ساز) (مجموعه ساز) (مجموعه ساز) (مجموعه ساز) (مجموعه ساز) (مجموعه ساز) (مجموعه ساز) (مجموعه ساز) (مجموعه ساز) (مجموعه ساز) (مجموعه ساز) (مجموعه ساز) (مجموعه ساز) (مجموعه ساز) (مجموعه ساز) (مجموعه ساز) (مجموعه ساز) (مجموعه ساز) (مجموعه ساز) (مجموعه ساز) (مجموعه ساز) (مجموعه ساز) (مجموعه ساز) (مجموعه ساز) (مجموعه) (مجموعه) (مجموعه) (م:):):):):):): (مجموعه:
- 设计具有明确角色边界、共享状态(دولت مشترک) و ارتباطات契约(عقد ارتباطات)
-  تحلیل پیچیدگی چند ارگان هوشمند (( تاخیر ٬ هزینه ٬ دشواری آزمایش) و تراز بین سادگی یک ارگان هوشمند

## 问题(مشکل)

شما در مرحله 14 یک واحد هوشمند بسازید. آن می تواند کار کند: فایل ها را بخوانید، دستورات اجرا کنید، API را تنظیم کنید و نتایج را بررسی کنید. سپس، شما آن را به یک کتابخانه کد واقعی: 200 فایل، سه زبان، تست زیرساخت های وابسته می کنید و قبل از نوشتن کد نیز نیاز به تحقیق در API های خارجی دارد.

智能体应付不来了──这不是因为大语言模型(大语言模型,LLM)愚,而是任务超越单个智能体循环(代理循环) 处理能力──文件内容塞满上下文窗口(Context Window)──智能体忘了40次工具调用之前读的内容──它试图同时担任研究员,程序员和评审员,结果三项都不好──

این حد توانایی تک ذکیه است. تا زمانی که وظیفه ای به این نیازها نیاز داشته باشد، به آن دست می دهی:

- **上下文超出单个窗口的容量**:读取 50 个文件会突破 200k 词元(Token)
- **不同阶段需要不同专业能力**: تحقیق نیاز به پیشنهاد کلمات و کد تولید متفاوت
- **工作可以并行执行**. با هم در حال خواندن سه پرونده، چرا باید هم در حال خواندن باشد؟

## مفهوم

### 单智能体能力上限 (تکلیف با یک عامل)

单智能体只有一个循环、一个上下文窗口和一个系统提示词(系统提示) ――如下图所示:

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

سه جنبه سوال می پرسد:

1. **上下文饱和（Context saturation）**: ابزار نتایج مداوم جمع آوری شده است. تا سی و سهمین دور، محتوای فایل، دستورات صادرات و پیش فرض ها به طور کامل 150 هزار کلمه را در اختیار گرفته است.

2. **角色混淆（Role confusion）**: سیستم提示词说你是研究员,程序员,评审员和测试员,结果智能体研究做一半,代码写一半,评审始终无法完成.

3. **串行瓶颈（Sequential bottleneck）**: هوشیار اول خواندن پرونده A,再读 B,再读 C.

### 多智能体解决方案 ((حل چند عامل)

拆分工作── برای هر یک از افراد هوشمند یک کار٬ یک پنجره فوق و پایین و همچنین یک سیستم راهنمایی برای این کار:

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

هر جسم باهوشي داره:
- 聚焦的系统提示词(你是代码评审员──你的唯一工作是找出缺陷──)
-  خود را  上下文窗口( بدون سایر هوشمند体 工作内容污染)
- 明确的输入输出契约(接收研究笔记,输出代码)

### 采用这种方式的真实系统(نظام های واقعی که این کار را انجام می دهند)

**Claude Code 子智能体（Subagent）**:Claude کد استفاده `Task`创建子智能体时,会为其有限任务范围;;父智能体保持自身下文整洁,子智能体专注完成工作并回回摘要;;

**Devin**:运行规划智能体、编码智能体和浏览器智能体──规划者将工作拆成步骤,编码者编写代码,浏览器智能体研究文档──各自具有独立上下文──

**多智能体编码团队（SWE-bench）**:SWE-bench 上表现领先的系统使用研究员读取代码库、规划者设计修方案、编码者实现方案――单智能体系统的分数较低――

**ChatGPT Deep Research**:并行创建多个搜索智能体,各自探索不同角度,然后综合结果──

### 复杂度谱系 ((اسپکتروم)

چند ذهانت نیست که انتخاب او باشد، بلکه یک سلسله سلسله سلسله است:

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

**单智能体（Single agent）**: یک چرخه ∙ یک پیشنهاد کلمه,适合简单任务――

**子智能体（Subagents）**: پدر هوشمند برای تمرکز بر زیرمهمات ایجاد فرزند هوشمند.

**流水线（Pipeline）**: هوش مصنوعی به دنبال اجرا است. ∙ هوش مصنوعی A: ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙ ∙   ∙ ∙ ∙    ∙                        ∙                                                                                                                                                                                                          

**团队（Team）**:智能体通过共享消息总线(رسال بس)并行运行,各有角色,由编排者(オーケストラ)协调──适合同时需要不同技能的情况──

**群体（Swarm）**: بسیاری از حالت مشترک یا نزدیک به هوش، هیچ تنظیم کننده ثابت ندارد.

### چهار طرح چند عامل (چاره الگوی چند عامل)

#### 模式 1:流水线(خط لوله)

```
输入 ──▶ 智能体 A ──▶ 智能体 B ──▶ 智能体 C ──▶ 输出
          （研究）     （编码）     （审查）
```

هر یک از بدن های هوشمند داده ها را به یک حلقۀ بعدی منتقل می کنند. این الگوی آسان است که درک شود. یک مرحله شکست می دهد که دیگر مراحل را متوقف می کند.

#### 模式 2:扇出 / 扇入(فان-آو / فان-ان)

```
                ┌──▶ 智能体 A ──┐
                │                │
输入 ──▶ 拆分 ──┼──▶ 智能体 B ──┼──▶ 合并 ──▶ 输出
                │                │
                └──▶ 智能体 C ──┘
```

به کار های خود را به یک کار هوشمند تقسیم کنید، دوباره به یک کار هوشمند تقسیم کنید.

#### 模式 3:编排者与工作者 (سازنده و کارکن)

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

                                                                                                                                                                                                                                                              

#### 模式 4:对等群体(تراهم همسال)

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

没有中心编排者──智能体之间进行对等通信(Peer-to-peer),决策 از交互中涌现──这种模式更难调试,但可扩展到大量智能体──

### 何时不应使用多智能体 ((وقتی نباید از چند عامل استفاده کنیم)

چندان هوشیار در بدن پیچیده تر می شود. هر خبر در بدن هوشمند می تواند به نقطه ی故障 تبدیل شود.

**以下情况应继续使用单智能体：**
- 任务能放进一个上下文窗口 (工作数据少于约100k词元)
- 没有需要为不同阶段使用不同系统提示词
- 串行执行已经足够快
- 任务 کافی ساده است، تقسیم درآمد از هزینه بیش از ارزش

**复杂性的代价：**
- هر مرز بدن هوشمند یک بار ضغط ضخیم است:A کامل به B ارسال می شود
- 协调逻辑(谁做什么、何时做、按什么顺序) خودشون هم منبع نقص هستند
- 延迟增加:N 个智能体 به معنای حداقل N دفعه متوالی LLM 调用; نیاز به بازگشت به交流时还会更多
- 成本成倍增加: هر یک از افراد هوشمند مستقل مصرف کلمات

经验法: اگر وظیفه نیاز به کمتر از 20 بار ابزار调用 داشته باشد و بتواند به 100k کلمه وارد شود، به استفاده از یک بدن هوشمند ادامه دهید.

```figure
swarm-messages
```

## 动手实现(بنیادش کنید)

### 第1 步:过载的单智能体 (کارگر تک تک بارنده)

در زیر، یک واحد هوشمند سعی می کند همه چیز را انجام دهد. این یک پنجره بزرگ از سیستم های راهنمایی و همچنین یک پنجره زیر برای مطالعه، کد و بررسی را در اختیار دارد:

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

این نوع مسائل:
- محتوای پنجره بالا و پایین به عنوان مرحله پیشرفت و رشد می کند.
- 系统提示词过于通用,无法针对每个阶段调校.
- هیچ کاری انجام نداده

### 第2 步:专职智能体 (مختصین مامورین)

حالا کار رو از بین میبرم، هر یک از افراد هوشمند فقط به یک کار مسئول هستند:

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

هر یک از افراد ذکیفیک دارای یک عبارت متمرکز است و فقط شامل ورود لازم است.

### 第3 步:通过消息协调 (برابرابر پیام ها هماهنگی)

通过显式消息传递(رسال عبور) 连接各个专职智能体:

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

هر ارگانیسم هوشمند فقط به پیام خود می فرستد، نمی شود آلوده به زیرنویس.

### 第4 步:比较(با هم مقایسه کنید)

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

نسخه چندان هوشمند است که مصرف بیشتر کلیه کلمات است، اما هر یک از آنها به طور کامل طراحی شده است.

## 实际应用(استفاده کنید)

در این دوره یک نکته قابل تکرار منتشر شده است که برای قضاوت در مورد استفاده از چند ذهانت استفاده می شود.`outputs/prompt-multi-agent-decision.md`

## تمرینات

1. 添加第四专职智能体:测试员接收编辑者的代码和评审员的反,然后编写测试
2. 修改流水线,让评审员能够把反发回编码者,形成修改循环(最多2轮)
3. به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور: به عنوان فانور:

## 关键术语(شهرهای کلیدی)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 群体（Swarm） | “AI 智能体的集体意识” | 一组共享状态、没有固定领导者的对等智能体。行为由局部交互涌现。 |
| 编排者（Orchestrator） | “老板智能体” | 工具包括创建和管理其他智能体的智能体。它负责规划与委派，但未必亲自执行工作。 |
| 协调器（Coordinator） | “交通警察” | 按规则在智能体之间路由消息的非智能体组件（通常只是代码，而非 LLM）。 |
| 共识（Consensus） | “智能体达成一致” | 要求多个智能体先达成一致才能继续的协议，用于解决输出冲突。 |
| 涌现行为（Emergent behavior） | “智能体自己想明白了” | 由智能体交互产生、未经显式编程的系统级模式，可能有益，也可能有害。 |
| 扇出 / 扇入（Fan-out / fan-in） | “智能体的映射归约” | 把任务拆给并行智能体（扇出），再合并它们的结果（扇入）。 |
| 消息传递（Message passing） | “智能体相互交流” | 智能体间的通信机制：从一个智能体向另一个发送结构化数据，取代共享上下文窗口。 |

## 延伸阅读( ادامه مطلب)

- [新兴 AI 智能体架构全景（The Landscape of Emerging AI Agent Architectures）](https://arxiv.org/abs/2409.02977):多智能体模式综述
- [AutoGen：赋能下一代 LLM 应用（AutoGen: Enabling Next-Gen LLM Applications）](https://arxiv.org/abs/2308.08155): چارچوب گفتگوی چندان هوشمند مایکروسافت
- [Claude Code 子智能体文档（Claude Code subagents documentation）](https://docs.anthropic.com/en/docs/claude-code)کلوید کد  چگونه از طریق کار
- [CrewAI 文档（CrewAI documentation）](https://docs.crewai.com/): چارچوب چندان هوشمندانه مبتنی بر نقش
