# لماذا تستخدم多智能体 ((لماذا Multi-Agent؟)

> عندما يصل الوكيل إلى حدود القدرة، فإن ممارسة الذكاء ليست لتغييرها إلى جسم ذكي أكبر، بل استخدام المزيد من الجهاز ذكي.

**Type:** Learn
**Languages:** TypeScript
**Prerequisites:** Phase 14 智能体工程（Agent Engineering）
**Time:** ~60 分钟

## 學习目標 (تعليم أهداف)

- 识别单智能体能力上限(حد السقف للوكيل الواحد) ، بما في ذلك 下文溢出、专业能力混杂和串行瓶،并说明何时适合分为多个智能体
- تقارن نمط ترتيب: نمط ترقيع: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات: تدفقات:
- 设计具有明确角色边界、共享状态(شاطر الدولة) و الاتصالات契约(عقد الاتصالات)
- تحليل تعقيدات متعددة الذكاء (التأخير، التكلفة، صعوبة التدريب) وموازنة بين سهولة الذكاء الواحد

## مشكلة (المشكلة)

في المرحلة 14 ، تقوم ببناء جسم ذكي واحد. يمكنه العمل: قراءة الملفات ، تشغيل الأوامر ، استخدام API ، ومحاكاة النتائج. ثم ، يمكنك جعله يعالج قاعدة كود حقيقية: 200 ملفات ، ثلاث لغات ، اختبار الاعتماد على البنية التحتية ، ويحتاج إلى دراسة كود خارجية قبل كتابة API.

智能体应付不来了──这不是因为大语言模型(大语言模型,LLM) 愚,而是任务超越单个智能体循环(代理循环) 的处理能力──文件内容塞满上下文窗口(背景窗口)──智能体忘了40次工具调用之前读的内容──它试图同时担任研究员,程序员和评审员,结果三项都不好──

هذا هو الحد الأقصى للقدرة الذكية الوحيدة.

- **上下文超出单个窗口的容量**:读取 50 个文件会突破 200k 词元(Token)
- **不同阶段需要不同专业能力**: معهد الحاجة إلى النصوص
- **工作可以并行执行**ويمكنك قراءة ثلاث وثائق في وقت واحد لماذا يجب عليك قراءة وثائق أخرى؟

## مفهوم (المفهوم)

### 单智能体能力上限 (السقف الوحيد للعميل)

单智能体只有循环一个,一个上下文窗口和一个系统提示词 (→ 单智能体只有循环一个,一个上下文窗口和一个系统提示词)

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

ثلاثة جوانب ستظهر مشكلة:

1. **上下文饱和（Context saturation）**وخلال المرحلة الثلاثين، تم تذكير المعلومات المختلفة عن الملفات، والتي تمت إرسالها إلى الموقع.

2. **角色混淆（Role confusion）**النظام يخبرك أنك محققة، ومبرمج، ومحاكم ومختبر، ونتيجة لذلك، فإن دراسة الذكاء تقوم بنصفها، وكتب نصفها، والحكم لا يمكن إنجازه أبدا.

3. **串行瓶颈（Sequential bottleneck）**: الذكاء البشري أولاً قراءة الملفات A،再读 B،再读 C──三次串行 LLM 调用、三次串行工具执行,没有并行──

### 多智能体解决方案 ((حل الوكيل المتعدد)

拆分工作── لتوزيع عمل واحد لكل جهاز ذكي٬ ونفذة واحدة فوق ونفذة واحدة تحتها، وكذلك نظام نصيحة للعمل المناسب:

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

كل جسم ذكي لديه:
- 聚焦的系统提示词 ((你是代码评审员──你的唯一工作是找出缺陷──)
- 自己的上下文窗口( لا تتلوث محتويات عمل الآخرين الذكي)
- 明确的输入输出契约(接收研究笔记,输出代码)

### 采用这种方式的真实系统(أنظمة حقيقية تفعل هذا)

**Claude Code 子智能体（Subagent）**:Claude Code استخدام `Task`创建子智能体时,会为其有限任务范围──父智能体保持自己下文整洁,子智能体专注完成工作并回回摘要──

**Devin**:运行规划智能体、编码智能体和浏览器智能体──规划者将工作拆分成步骤,编码者编写代码,浏览器智能体研究文档──各自具有独立上下文──

**多智能体编码团队（SWE-bench）**:SWE-bench 上表现领先的系统使用研究员读取代码库、规划者设计修方案、编码者实现方案──单智能体系统的分数较低──

**ChatGPT Deep Research**:并行创建多个搜索智能体,各自探索不同角度,然后综合结果──

### 复杂度谱系 ((المتصفح)

الكمية الذكية ليست مجرد اختيار ، بل سلسلة سلسلة:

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

**单智能体（Single agent）**: حلقة ∙ كلمة تلميح، تناسب المهمة البسيطة

**子智能体（Subagents）**: الأب الذكي للتركيز على المهام الفرعية إنشاء الأب الذكي.

**流水线（Pipeline）**: الذكاء على التنفيذ. . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . .

**团队（Team）**: الذكاء الجسم من خلال المشاركة الإخبارات总线(رسالة حافلة)并行运行,各有角色,由编排者(اورقستراتور)协调──适合同时需要不同技能的情况──

**群体（Swarm）**: العديد من نفس أو تقريبة حالة المشاركة الذكية، لا يوجد منتج ثابت.

### 四种多智能体模式 ((الأربعة أنماط متعددة الوكلاء)

#### 模式 1:流水线(خط الأنابيب)

```
输入 ──▶ 智能体 A ──▶ 智能体 B ──▶ 智能体 C ──▶ 输出
          （研究）     （编码）     （审查）
```

كل جهاز ذكي يحول البيانات إلى الحلقة التالية. هذا النموذج سهل الفهم.

#### 模式 2:扇出 / 扇入(مُعجب / مُعجب)

```
                ┌──▶ 智能体 A ──┐
                │                │
输入 ──▶ 拆分 ──┼──▶ 智能体 B ──┼──▶ 合并 ──▶ 输出
                │                │
                └──▶ 智能体 C ──┘
```

وضع العمل في المجموعة الذكية، وإعادة المجموعة النتيجة.

#### 模式 3:编排者与工作者 (منظمة أوركسترا-العامل)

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

المُعدّل ذو القدرة الحاكمة يقرر ما يفعله، سيتم تعيين المُوظّف إلى المُوظّف، ويتمّ التّأثير الكليّ.

#### 模式 4:对等群体(مجموعة أقرانه)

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

没有中心编排者──智能体之间进行对等通信(Peer-to-peer), القرارات من الظهور في التواصل── هذا النموذج أكثر صعوبة في التدريب، ولكن يمكن توسيعه إلى كميات كبيرة من الذكاء──

### 何时不应使用多智能体 ((عندما لا تستخدم متعددة الوكلاء)

تعدد المعلومات المتعلقة بالذكاء المتعددة في الكونغرس يتزايد تعقيدها.

**以下情况应继续使用单智能体：**
- 任务能放进一个上下文窗口(工作数据少于约100k 词元)
- لا حاجة لمرحلة مختلفة استخدام مختلف النظام
- 串行执行已经足够快
- المهمة بسيطة جداً، التكاليف التي تجلبها تتجاوز القيمة

**复杂性的代价：**
- كل حافة من الجسم الذكي هي ضغط معفاة: A كاملة على نطاق ما يلي
- المنسقة المنظرية ((من يفعل ماذا؟
- 延迟增加:N 个智能体 يعني على الأقل N 次串行 LLM 调用; تحتاج إلى الوصول مرة أخرى للتبادل
- 成本成倍增长: كل جسم ذكي مستقل استهلاك الكلمات

 تجربة قانون: إذا كانت المهمة تحتاج إلى أقل من 20 مرة استخدام الأدوات، ويمكن أن تضع في 100،000 كلمة، على الاستمرار في استخدام واحد الذكية جسم.

```figure
swarm-messages
```

## 动手实现(بنيها)

### 第 1 步: تم حمل واحد ذكي جسد

يحتوي على نظام كبير من المعلومات، فضلا عن نافذة أعلى من المعلومات التي تتضمن البحث والرمز والتحقق:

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

هذه المشكلة:
- المحتويات في النوافذ العليا تتطور وتزداد مع تقدم المرحلة.
- 系统提示词过于通用,不能针对每阶段调校──
- لا يوجد أي عمل يتم تنفيذه

### 第2 步:专职智能体(وكلاء متخصصون)

الآن ستفتح العمل، كل ذكي يتحمل وظيفة واحدة فقط:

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

كل جهاز ذكي خاص لديه كلمة محورية، والحصول على فقط يحتوي على المعلومات المطلوبة للدخول على النوافذ التالية.

### 第 3 步: من خلال المعلومات المنسقة

通過显式消息传递(رسائل تمرير) 连接各个专职智能体:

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

كل جسم ذكي يتلقى فقط رسائل لنفسه، لن تلوث على النص.

### 第4 步:بيلقوا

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

العديد من النسخة الذكية تستغرق المزيد من الكلمات العامة ((ثلاثة أنواع الذكية  ثلاث مرات مستقلة 调用) ، ولكن كل أنواع الذكية على متنها تحتفظ بالكامل.

## 实际应用(استعمل ذلك)

هذا المنتج يقدم نصيحة قابلة للتكرار، لتحديد متى تستخدم الكمبيوترات الذكية.`outputs/prompt-multi-agent-decision.md`.

## 练习(تمارين)

1. إضافة الرابع خاصة الذكاء: اختباري استلام كود المحرر ومراجعة المراجعة
2. 修改流水线,让评审员能够把反发回编码者,形成修改循环(最多 2轮)
3. ستقوم بتغيير خط التدفقات المياه إلى إصدار: موازنة المشاريع الباحثين و تحليلات الطلبات المشاركين في المشاريع الذكية، المشاركة في المخرجات و بعد ذلك إعادة تسليمها إلى المُعدين

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 群体（Swarm） | “AI 智能体的集体意识” | 一组共享状态、没有固定领导者的对等智能体。行为由局部交互涌现。 |
| 编排者（Orchestrator） | “老板智能体” | 工具包括创建和管理其他智能体的智能体。它负责规划与委派，但未必亲自执行工作。 |
| 协调器（Coordinator） | “交通警察” | 按规则在智能体之间路由消息的非智能体组件（通常只是代码，而非 LLM）。 |
| 共识（Consensus） | “智能体达成一致” | 要求多个智能体先达成一致才能继续的协议，用于解决输出冲突。 |
| 涌现行为（Emergent behavior） | “智能体自己想明白了” | 由智能体交互产生、未经显式编程的系统级模式，可能有益，也可能有害。 |
| 扇出 / 扇入（Fan-out / fan-in） | “智能体的映射归约” | 把任务拆给并行智能体（扇出），再合并它们的结果（扇入）。 |
| 消息传递（Message passing） | “智能体相互交流” | 智能体间的通信机制：从一个智能体向另一个发送结构化数据，取代共享上下文窗口。 |

## 延伸阅读(تعالي القراءة)

- [新兴 AI 智能体架构全景（The Landscape of Emerging AI Agent Architectures）](https://arxiv.org/abs/2409.02977):多智能体模式综述
- [AutoGen：赋能下一代 LLM 应用（AutoGen: Enabling Next-Gen LLM Applications）](https://arxiv.org/abs/2308.08155): Microsoft's متعدد الذكاء إطار حوار
- [Claude Code 子智能体文档（Claude Code subagents documentation）](https://docs.anthropic.com/en/docs/claude-code)كلويد كود  كيف تمرير مهمة 委派工作
- [CrewAI 文档（CrewAI documentation）](https://docs.crewai.com/): إطار متعدد الذكاء على أساس الأدوار
