# Neden çok akıllı bir vücut kullanıyorsun?

> Bir akıllı vücut (Agent) yetenek sınırına ulaştığında, akıllı bir yöntem daha büyük akıllı vücut olarak değiştirmek değil, daha fazla akıllı vücut kullanmak olacaktır.

**Type:** Learn
**Languages:** TypeScript
**Prerequisites:** Phase 14 智能体工程（Agent Engineering）
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- 识别单智能体能力上限 (单智能体能力上限) 单智能体能力上限 (单智能体能力上限) 单智能体能力上限 (单智能体能力上限) 单智能体上限 (单智能体上限) 单智能体上限 (单智能体上限)  识别单智能体上限 (单智能体上限)  识别单智能体上限 (单智能体上限)  识别单智能体上限 (单智能体上限)  识别单智能体上限)  识别单智能体上限 (单智能体上限)  识别单智能体上限 (单智能体上限)  识别多智能体上限 (多智能体分分分分分) 时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时时
- Benzetmek için düzenleme modeli: 流水线、并行扇出、监督者和层级结构,并为给定任务结构选择合适模式
- 设计具有明确角色边界、共享状态(Bütündeki devlet) 和通信契约(İletişim sözleşmesi)
- Analyze çok zeki bir vücudu karmaşıklığı (tardınlık, maliyet, denetim zorluğu) ve tek zeki bir vücudu basitliği arasındaki denge

## 问题(Problem)

14. aşamada tek bir akıllı beden oluşturur. Bu iş yapabilir: dosyaları okur, emirleri yürütür, API'yi kullanır ve sonuçları düşünerek yürütür. Sonra, gerçek bir kod kütlesini işleyebilir: 200 dosya, üç dil, altyapıya bağlı bir test ve kod yazmadan önce dış API'yi araştırmak gerekir.

智能体应付不来了──这不是因为大语言模型(Large Language Model,LLM) 愚,而是任务超越单个智能体循环(Agent loop) 的处理能力──文件内容塞满上下文窗口(Context Window)──智能体忘了40次工具调用之前读过的内容──它试图同时担任研究员,程序员和评审员,结果三项都不好──

Bu tek zekâlı bir yeteneğin sınırıdır. Eğer görev aşağıdaki taleplere sahipse, ona ulaşırsın:

- **上下文超出单个窗口的容量**:读取 50 个文件会突破 200k 词元(Token)
- **不同阶段需要不同专业能力**:ResearchNeeds of Tip Word vs. Code Generate
- **工作可以并行执行**Üç dosyayı aynı anda okuyabilsem neden devam edeyim?

## 概念(Konsep)

### 单智能体能力上限 (Bireysel ajan tavanı)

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

Üç tarafta sorun çıkıyor:

1. **上下文饱和（Context saturation）**Bu nedenle, bu süreçte, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir sürece bir sürece bir sürece, bir sürece, bir sürececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececece

2. **角色混淆（Role confusion）**Sistem Önerisi: 你是研究员,程序员,评审员和测试员,结果智能体研究做一半,代码写一半,评审始终无法完成.

3. **串行瓶颈（Sequential bottleneck）**Bilgisayarlı bir araştırmacı, bir araştırmacı ve bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmalara tanınan bir araştırmalara tanınan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmacı tarafından yapılan bir araştırmalara tanınan bir araştırmacı tarafından yapılan bir araştırmalara tanınan bir araştırmalara tanınan bir araştırmalara tanınan bir araştırmalara yapılan bir araştırmacı olarak yapılan bir araştırmacı tarafından yapılan bir araştırmalara yapılan çalışmalara yapılan çalışmalara yapılan çalışmalara yapılan çalışmalara yapılan çalışmalara yapılan çalışmalara yapılan çalışmalara yapılan çalışmalara başlık yapmalara yapılan çalışmalara başlık yapıldı.

### 多智能体解决方案 (Büyük Ajan Çözümü)

拆分工作── her akıllı beden için bir çalışma 、 bir üst aşağı penceresi, ve bu çalışma için bir sistem önerisi:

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

Her akıllı vücutta:
- 聚焦的系统提示词(你是代码评审员──你的唯一工作是找出缺陷──)
- 自己的上下文窗口( diğer akıllı vücut iş içeriği contaminated değildir)
- 明确的输入输出契约(接收研究笔记,输出代码)

### Bu şekilde gerçek sistem kullanmak

**Claude Code 子智能体（Subagent）**:Claude Kod kullan `Task`创建子智能体时,会为其有限任务范围──父智能体保持自己下文整洁,子智能体专注完成工作并回回摘要──

**Devin**:运行规划智能体、编码智能体和浏览器智能体──规划者将工作拆分成步骤,编码者编写代码,浏览器智能体研究文档──各自具有独立上下文──

**多智能体编码团队（SWE-bench）**SWE-benç Üst performans önde gelen sistem kullanımı araştırmacıları okudu kod kütüphanesi, planlayıcı tasarım, düzenleme programı, düzenleyici uygulama programı, tek akıllı sistemlerin puanları daha düşük,

**ChatGPT Deep Research**:并行创建多搜智能体,各自探索不同角度,然后综合结果──

### 复杂度谱系(Spectrum)

Çok zeki bir vücut, onun seçimi değil, bir dizi dizi dizi:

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

**单智能体（Single agent）**Bir döngü, bir ipucu, basit bir göreve uygun.

**子智能体（Subagents）**:父智能体为聚焦的子任务创建子智能体――父智能体维护计划,子智能体汇报结果――Claude Code on this method――

**流水线（Pipeline）**:智能体依次运行──智能体 A'nın输出成为 B'nin输入──适合分阶段工作流:研究 -> 编码 -> 评审 -> 测试──

**团队（Team）**Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayarlı bir grup: Bilgisayar

**群体（Swarm）**Birçok aynı veya yakın akıllı vücut ortak durumdadır, sabit düzenleyiciler yoktur.

### 四种多智能体模式 (Dört Çok Ajanlı Pattern)

#### 模式 1:流水线(Pipeline)

```
输入 ──▶ 智能体 A ──▶ 智能体 B ──▶ 智能体 C ──▶ 输出
          （研究）     （编码）     （审查）
```

Her akıllı vücut verileri aktarır ve aşağıya aktarır. Bu model anlaşılabilir. Bir aşama başarısızlık ederek diğer aşamaları engeller.

#### 模式 2:扇出 / 扇入(Fan-out / Fan-in)

```
                ┌──▶ 智能体 A ──┐
                │                │
输入 ──▶ 拆分 ──┼──▶ 智能体 B ──┼──▶ 合并 ──▶ 输出
                │                │
                └──▶ 智能体 C ──┘
```

İşleri ayırıp akıllı bedenlere ayırmak, yeniden birleşme sonucu oluşturmak.

#### 模式 3:编排者与工作者 (Orkester-Worker)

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

Hüküm yeteneğine sahip düzenleyiciler ne yapmayı karar verir, işçiye iş komisyonu gönderir,  İşçiye  işçiyi gönderir,  ve  sonuçları                                                                                                                                                                                                                                       

#### Modu 4:对等群体(Per Swarm)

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

没有中心编排者──智能体之间进行对等通信──Peer-to-peer), görüşmelerden kararlar alması △ Bu yöntem daha zor, ancak çok sayıda akıllı vücutta yayılabilir──

### 何时不应使用多智能体 (Büyük ajan kullanmamak için ne zaman)

Çok zeki bir vücut arasındaki her mesajın bir hata noktası haline gelebileceği bir durumdur.

**以下情况应继续使用单智能体：**
- 任务能放进一个上下文窗口 (şirket verileri yaklaşık 100k 词元'dan az)
- farklı aşama için farklı sistem göstergesi kelimesini kullanmak gerekmez.
- 串行执行已经足够快
- 任务足够简单, 拆分带来的开销超过价值

**复杂性的代价：**
- Her akıllı bedenin sınırı bir kez hasarlı sıkıştırma (lossy compression) olur: A'nın tamamı B'ye gönderilen mesaj olarak genel olarak ifade edilir.
- 协调逻辑(谁做什么、何时做、按什么顺序) kendiliğinden eksiklik kaynağıdır.
- 延迟增加:N 个智能体 ⇒ N 个连续LLM 调用; 需要来回交流时还会更多
- 成本成倍增加: her zeki beden bağımsız tüketim

经验法: Eğer görev 20 kezden az bir araç kullanılması gerekiyorsa ve 100k 词元'a yerleştirebilirse, tek akıllı beden kullanmaya devam et.

```figure
swarm-messages
```

## 动手实现(Build It)

### 第 1 步:过载的单智能体 (Ünlü Akıllı Ajanın Ünlü Yüklenmesi)

Aşağıdaki tek akıllı vücut her şeyi toplamaya çalışıyor. Büyük bir sistemli bir önerme kelime ve aynı zamanda araştırma, kod ve incelemeyi kapsayan bir üst-üstüne yazılı penceresi vardır:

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

Bu tür bir uygulama sorunu:
- Üst aşağıdaki penceredeki içerikler aşama aşamasıyla ilerliyor ve büyüyor.
- 系统提示词过于通用,不能针对每个阶段调校──
- Hiçbir işlem yapmadı.

### 第 2 步:专职智能体 (Özel Akıllı Ajanlar)

Şimdi iş dağıtılacak. Her akıllı insan sadece bir iş için sorumlu.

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

Her uzman akıllı vücut, odaklanmış bir ipucu sözcüğü vardır ve sadece gerekli girişlerin netleştirilmesi için aşağıdaki pencereleri içerir.

### 第 3 步: 通过消息协调 (Message yoluyla koordinasyon)

通過显式消息传递(Message passing) 连接各个专职智能体:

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

Her akıllı vücut sadece kendi mesajını alır, aşağıya bulaşmaz. Araştırmacı okuyan 50 bin kelimelik dosya asla değerlendirmeciye girmez.

### 第 4 步:Biyeriş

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

Çok zeki bir beden versiyonu daha fazla toplam kelime tüketir ((3 zeki bir beden、3 bağımsız LLM 调用), ancak her zeki bir bedenin üst üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste üste ü ü üste üste ü ü üste üste ü ü ü ü üste üste ü ü ü ü üste üste ü ü ü ü üste üste ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü ü

## 实际应用(Use It)

Bu ders, çok akıllı bir vücut kullanmanın ne zaman kullanılacağını belirlemek için tekrarlanabilir bir ipucu sözcükten çıktı.`outputs/prompt-multi-agent-decision.md`- Evet.

## 练习(Eğitimler)

1. 添加第四专职智能体:测试员接收编辑者的代码和评审员的反,然后编写测试
2. 修改流水线,评审员 सक्षमleştirmek için 修改流水线, modifiye döngüsü oluşturmak için 修改流水线, 修改流水线, 修改流水线, 修改流水线, 修改流水线, 修改流水线, 修改流水线, 修改流水线, 修改流水线, 修改流水线, 修改流水线, 修改流水线, 修改流水线, 修改流水线, 修改流水线, 修改流水线, 修改流水线, 修改流流流, 修改路, 修改流流流, 修改路, 修改路, 修改路, 修改路, 修改路, 修改路, 修改路, 修改路, 修改路, 修改路, 修改路, 修改路, 修路, 修路, 修路, 修路, 修路, 修路, 修路, 修路, 修路, 修路, 修路, 修路, 修路, 修路, 修路, 修路, 修路, 修路, 修路, 修路, 修路, 修路, 修路, 修路, 修, 修, 修路, 修, 修路, 修路, 修, 修, 修, 修, 修, 修 修, 修 修 修 修, 修 修 修 修 修路, 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 修 
3. Sızıntılı su akışı: Sızıntılı su akışı: Sızıntılı su akışı: Sızıntılı su akışı: Sızıntılı su akışı: Sızıntılı su akışı: Sızıntılı su akışı: Sızıntılı su akışı: Sızıntılı su akışı: Sızıntılı su akışı: Sızıntı akışı: Sızıntı akışı: Sızıntı akışı: Sızıntı akışı: Sızıntı akışı: Sızıntı akışı: Sızıntı akışı: Sızıntı akışı: Sızıntı akışı: Sızıntı akışı: Sızıntı akışı: Sızıntı akışı: Sızıntı akışı: Sızıntı akışı: Sızıntı akışı; Sızıntı akışı: Sızıntı akışı; Sızıntı akışı akışı: Sızıntı akışı akışı; Sızıntı akışı akışı: Sızıntı akışı akışı akışı: Sızıntı akışı akışı akışı; Sızıntı akışı akışı akışı akışı: Sızıntı akışı akışı akışı akışı: Sızıntı akışı akışı akışı akışı; Sızıntı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı akı ak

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

## 延伸阅读(Daha Fazla Okumak)

- [新兴 AI 智能体架构全景（The Landscape of Emerging AI Agent Architectures）](https://arxiv.org/abs/2409.02977):多智能体模式综述
- [AutoGen：赋能下一代 LLM 应用（AutoGen: Enabling Next-Gen LLM Applications）](https://arxiv.org/abs/2308.08155)Microsoft'un çok akıllı iletişim çerçevesini
- [Claude Code 子智能体文档（Claude Code subagents documentation）](https://docs.anthropic.com/en/docs/claude-code)Claude Code  nasıl geçiyor Görev 委派工作
- [CrewAI 文档（CrewAI documentation）](https://docs.crewai.com/): Rol Based Multi-Intelligent Body Framework
