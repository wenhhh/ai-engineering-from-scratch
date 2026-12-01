# 基于角色的智能体团队:角色、任务、执行过程(角色基于代理团队 角色,任务,过程)

> 四个基本元素:智能体 (智能体) 代理 (智能体) 任务 (任务) 团队 (团队) 工作人员 (团队) 执行过程 (过程) 两种顶层形态:团队 (团队) 团队 (团队) 团队 (团队) 团队 (团队) 团队 (团队) 团队 (团队) 团队 (团队) 团队 (团队) 团队) 团队 (团队) 团队 (团队) 团队 (团队) 团队) 团队 (团队) 团队 (团队) 团队) 团队 (团队) 团队 (团队) 团队) 团队 (团队) 团队 (团队) 团队) 团队 (团队) 团队 (团队) 团队) 团队 (团队) 团队 (团队) 团队) 团队 (团队) 团队 (团队) 团队) 团队 (团队) 团队 (团队) 团队) 团队 (团队) 团队 (团队) 团队 (团队) 团队) 团队 (团队) 团队 (团队) 团队 (团队) 团队) 团队 (团队) 团队 (团队) 团队) 团队 (团队) 团队 (团队) 团队) 团队 (团队) 团队 (团队) 团队 (团队) 团队 (团队) 团队) 团队 (团队) 团队 (团队) 团队 (团队) 团队) 团队 (团队) 团队 (团队) 团队 (团队) 团队) 团队 (团队) 团队 (团队) 团队 (团队) 团队) 团队 (团队) 团队 (团队) 团队 (团队) 团队) 团队 (团队) 团队) 团队 (团队) 团队 (团队) 团队 (

**Type:** Learn + Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 14 · 12（工作流模式，Workflow Patterns）、阶段 14 · 14（参与者模型，Actor Model）
**Time:** ~75 分钟

## 学习目标 (学习目标)

- 描述了机组人员的四个基本元素: 代理,任务,机组人员,过程以及各自的责任.
- 区分顺序式 (区分顺序式) 序列式 (分层式) 层式 (分层式) 层次式 (下列式) 和计划中的共识式 (共识式) 共识式 (共识式) 执行过程,为每种工作负载选择一种――
- 区分自主,基于角色的船员与事件驱动,确定性的流动,解释文档中的生产建议.
- 通过`@tool`装饰器和 `BaseTool`类接入工具,分析结构化输出与自由文本的区别
- 描述了四种机组人员的记忆类型,以及它们是什么时候值得使用.
- 通过普通Python 实现研究人员,写作者,编辑组成的三智能体团队,生成简报.
- 识别CrewAI的四种故障模式:提示词膨胀,管理者 LLM额外成本,脆弱交接,将船员直接用于生产.

## 问题问题问题

采用多智能体框架的团队总会遇到相同的障碍. 自主协作在演讲中听起来不错,但随后的客户报告缺陷,你需要确定性回放;

没有任何答案,但却失去了智能体所需的探索形式.

机组人员的分类清楚地体现了这一权力:机组人员使用基于角色协作的探索工作;流动使用事件驱动的,由代码控制和可审核的生产流程.

## 概念:概念

### 四个基本元素 (四个原始元素)

记住下列内容,其余都是配置.

- **智能体（Agent）。** `role + goal + backstory + tools + (optional) llm`◎背景故事 (背景故事) 至关重要,会影响语气,判断以及何时停止──工具是智能体可调用的函数,下文详述──
- **任务（Task）。** `description + expected_output + agent + (optional) context + (optional) output_pydantic`△可复用工作单元──`expected_output`是合约的.`context`列出输出见面传入的上游任务――`output_pydantic`强制结构化形态――
- **团队（Crew）。**容器,负责`agents`列表`tasks`列表`process`及可选`memory`其他`verbose`其他`manager_llm`设置.
- **执行过程（Process）。**执行策略,包含序列性,层次性,共识,决定运行形态,

智能体不能直接看到彼此.任务引用智能体,工作人员为任务排序,过程由谁选择下一个任务决定.

> **核验版本（Validated against）**根据具体形态前,请检查[CrewAI 执行过程文档（Processes docs）](https://docs.crewai.com/concepts/processes),我知道.

### 顺序式、分层式与共识式(序列式与等级式与共识)

- **顺序式（Sequential）。**任务按声明顺序运行――任务 N 的输出可作为 `context`供任务 N+1 使用──成本最低、最可预测,适用于顺序固定的情况──
- **分层式（Hierarchical）。**管理者智能体通过额外的LLM调用在专门智能体之间路由──根据你的 `manager_llm`配置或默认设置创建管理者──管理者每轮选择下一个任务,并可拒绝或重新路由──适用于四个或更多的专门智能体──并且顺序确实取决于前输出的情况──
- **共识式（Consensus）。**现在正在计划中,公开API尚未实现. 文件将保留这个名称,目前不要依赖于它.

单次管理员的使用量可能增加到三倍,只需要路由时才为此付费.

### 团队与流程 (团队与流程)

这是一个文档的表述框架,

- **团队（Crew）。**基于LLM的自主性,框架在运行时选择形态,适合研究,头脑风暴,初稿以及路径本身也是答案的一部分.
- **流程（Flow）。**事件由你控制的驱动图.`@start`标记入口.`@listen(topic)`标记另一个步骤发出这个主题时触发的步骤. 每一步都是普通的Python,内部可调用的船员.

文档在2026年的生产建议是:从流动开始自主性值得其成本时,在流动内部步骤中以`Crew.kickoff()`调用接入 机组――流动 提供审计轨迹,机组提供探索能力――应组合,而不是二选一――

### 工具集成 (工具集成)

给代理提供工具有三种方式――选择适用的最简单的方式――

1. **`@tool` 装饰器。**将纯函数变为工具――函数签名充当结构定义(Schema),文档字符串则是 LLM 看到的描述,最适合一次性辅助函数――

   ```python
   from crewai.tools import tool

   @tool("Search the web")
   def search(query: str) -> str:
       """Return top results for the query."""
       return run_search(query)
   ```

2. **`BaseTool` 子类。**基于类型的工具,具有显式参数结构定义,并支持异步执行和重试――当工具需要保存客户端,缓存等状态,或需要结构化参数时使用――

   ```python
   from crewai.tools import BaseTool
   from pydantic import BaseModel

   class SearchArgs(BaseModel):
       query: str
       limit: int = 10

   class SearchTool(BaseTool):
       name = "web_search"
       description = "Search the web and return top results."
       args_schema = SearchArgs

       def _run(self, query: str, limit: int = 10) -> str:
           return self.client.search(query, limit=limit)
   ```

3. **内置工具包（Built-in toolkits）。**机组人员提供第一方适配器:`SerperDevTool`,我知道.`FileReadTool`,我知道.`DirectoryReadTool`,我知道.`CodeInterpreterTool`,我知道.`RagTool`,我知道.`WebsiteSearchTool` 导入即可接入

结构化输出使用Pydantic──在任务上传入 `output_pydantic=MyModel`◎ 根据模型验证LLM 响应,再执行强制转换或重试――配合明确的`expected_output`字符串使用──自由文本输出适合草稿,结构化输出才能供下游流动 消费──

### 记忆子(记忆)

机组人员可以同时启用所有四种记忆.

> **核验版本（Validated against）**通过统一的近期版本`Memory`系统路由所有内容,该系统封装了四种存储库.下述概念模型仍然存在,但新版本的公开类接口可能被收取为单一.`Memory`进入;当前API 请查阅 [CrewAI 记忆文档（Memory docs）](https://docs.crewai.com/concepts/memory),我知道.

- **短期记忆（Short-term）。**单次运行内对话缓冲区,结束时清除──
- **长期记忆（Long-term）。**跨运行持久化,存储向量数据库,默认Chroma,可替换――根据当前任务的相似性检查――
- **实体记忆（Entity）。**每个实体事实,例如 客户 X 使用企业套餐 ──按实体而不是相似度索引,跨运行保留──
- **上下文记忆（Contextual）。**在组装时检索――代理需要时才拉取相关记忆,而不是预载――

通过船员上`memory=True`根据类型配置启用. 底层使用你配置的嵌入提供商,默认的OpenAI,可替换为本地. 相比较轻量级的框架,记忆是CrewAI体现价值的地方之一.

### 基于角色的团队何时适用 (当基于角色的团队适合)

- 三到六个智能体,具有命名角色和协作工作流,如起草,评审,规划,头脑风暴.
- 对于下一步的判断本身具有价值的路径,适用于层次性.
- 团队更愿意阅读`role + goal + backstory`而不是一个定义的场景.

### 何时不适用 (当他们没有)

- 严格排序的确定性 DAG──使用LangGraph(第13课)──图形态才是合适的抽象,CrewAI的角色表述将增加阻力──
- 亚秒级延迟预算――等级增往返,即使是序列也需要序列化包含背景故事和先前输出的提示词――
- 单智能体循环――跳过框架,智能体循环(第 1 课) 加工具注册表更短――

第28课 编排模式,乐队组合模式)并列比较这些拓──简言之,CrewAI 位于协作式、基于角色这个类──

### 根据形态 (依赖形状)

独立于LangChain,支持Python 3.10到3.13使用`uv`△星标数量参见 [crewAIInc/crewAI](https://github.com/crewAIInc/crewAI)截至2026-05年,AWS Bedrock 集成有文档;厂商基准报告,在问答工作负载上相对于LangGraph有明显的加速,但方法,包括数据集、硬件、评估指标,未公开,因此框架厂商数字只能作为指导参考.

### 这一模式会在哪里出错 (在哪里出错)

- **背景故事导致提示词膨胀（Prompt-bloat from backstories）。**在五智能体团队中,每个智能体有2000个词背景故事,将在第一次工具调用前耗尽下文预算――背景故事应少于200个词――跨智能体重复使用措辞,不要重复五次统一写作风格――
- **管理者 LLM 的词元额外成本（Manager-LLM token tax）。**管理员调用也携带完整任务列表和前输出. 除了通过依赖输出,否则转换为序列.
- **脆弱交接（Brittle handoffs）。**任务N 的`expected_output`大纲,任务N+1将其作为`context`读取,试图解析三个章节,但LLM生成四章,下游代理只好即兴应对――为任务 N 添加`output_pydantic`使任务 N+1 读取带类型对象,而不是自由文本.
- **将 Crew 直接用于生产（Crew-as-prod）。**自由形式 工作人员 没有流动 包装就交付生产,输出变动大、无法回放,值班人员无法对应失败与成功运营的差异――应使用流动 包装――

```figure
ae-crew-vs-flow
```

## 动手实现(建立它)

`code/main.py`实现两种形式的普通Python版本,以及三智能体团队――标准库以外的唯一依赖是用于模拟相似性的模拟.

结构如下:

- 与机组人员接口对应`Agent`,我知道.`Task`数据类.
- `SequentialCrew.kickoff(inputs)`按声明顺序运行任务,将输出作为`context`串联传递.
- `HierarchicalCrew.kickoff(topic)`加入管理员代理,每轮选择下一个专门智能体,直到完成时停止.
- `Flow`包含`@start`,我知道.`@listen(topic)`装饰器、小型事件循环和轨迹──
- `tool(name)`装饰器对应 机组人员的`@tool`形态
- `Memory`包含`short_term`,我知道.`long_term`,我知道.`entity`存储;模拟相似度使用 numpy。
- 模拟 LLM 响应是按角色和输入前索引的硬编码字符串――无网络,确定性运行――

具体演示:研究人员,写作者,编辑组成团队,生成关于2026年智能体工程的简报.

运行:

```bash
python3 code/main.py
```

轨迹覆盖:顺序团队通过`context`串联输出;分层团队由管理者选择研究人员,写作者,编辑,最后完成;流程以明显的主题`researched`,我知道.`drafted`,我知道.`edited`运行相同三步;工具调用通过 `@tool`路由;长期记忆跨两次启动保留──

机组人员轨迹可变,管理者原则上可以重新排序;流动轨迹固定──如何选择,就是本课的关键点──

## 实际应用 (使用它)

- **CrewAI Flow**为了生产.即使流动,只有一步调用.`Crew.kickoff()`尽管如此,它仍然提供审计边界.
- **CrewAI Crew（Sequential）**为了确定合作工作,特别是初稿和审核循环.
- **CrewAI Crew（Hierarchical）**通过路由依赖输出,并且有四个或更多的专用智能体情况.
- **LangGraph**对于显式状态机,持久恢复,严格排序而言.
- **AutoGen v0.4**(第14课) 用于参与者模型并发和故障隔离.
- **OpenAI Agents SDK**(第16课) 用于OpenAI的目的,需要交互和防护机制的产品.
- **Claude Agent SDK**需要子智能体和会话存储的产品.

## 交付成果(发送它)

`outputs/skill-crew-or-flow.md`为了选择机组或流程,并构建最小实现――严格拒绝没有背景故事的机组――没有明显的主题的流程,以及少于三个专门智能体的等级――

## 陷(陷)

- **将背景故事视为装饰（Backstory as flavor）。**它影响输出. 每个智能体测试三个变体,差异真的存在.
- **跳过 `expected_output`。**如果每个任务没有明确的契约,下游就只能接收LLM随意生成的内容.
- **记忆始终开启（Memory always-on）。**长期记忆每次运行都写入,向量数据库增长,检索噪音增长.
- **管理者提示词偏移（Manager prompt drift）。**管理者提示词是隐式的. 路由异常时,在详细模式中输出并阅读它.
- **Crew 中的工具副作用（Tool side effects in Crews）。**机组人员调用工具的次数可能超过预期.

## 练习(练习)

1. 统计哪些环节变得更可预测,并记录哪些部分可读性反而降低.
2. 为团队添加实体记忆,让客户事实跨启动保留――验证检索取正确实体――
3. 实现层次性 执行过程:写作者输出至少三个段落前,管理者拒绝路由到编辑.
4. 为模拟网页搜索接入`BaseTool`子类,与`@tool`装饰器版本比较轨迹形态
5. 为编辑任务添加`output_pydantic=Brief`在其中`Brief`包含`title`,我知道.`summary`,我知道.`sections`◎让写作任务输出一次格式错误的JSON,在轨迹中验证 CrewAI的重试行为.
6. 阅读 CrewAI 文档介绍,将玩具实现迁移到真实`crewai`标准库版本省略了什么保证?
7. 为真运行接入代理运营或长 (第24课) 标准库版本遗漏了哪些轨迹?

## 关键术语(关键条款)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 智能体（Agent） | “角色设定” | 角色 + 目标 + 背景故事 + 工具 |
| 任务（Task） | “工作单元” | 描述 + 预期输出 + 执行者 + 可选结构化输出 |
| 团队（Crew） | “智能体团队” | Agent + Task + Process 的容器 |
| 执行过程（Process） | “执行策略” | Sequential / Hierarchical / Consensus（计划中） |
| 流程（Flow） | “确定性工作流” | 事件驱动、代码掌控、可测试 |
| 背景故事（Backstory） | “角色设定提示词” | 塑造 Agent 的语气和判断 |
| `@tool` | “函数工具” | 将函数变为 Agent 可调用工具的装饰器 |
| `BaseTool` | “类工具” | 基于类的工具，具有参数结构定义（Schema），支持重试和异步执行 |
| 实体记忆（Entity memory） | “每实体事实” | 限定于客户、账户或问题的记忆 |
| 长期记忆（Long-term memory） | “跨运行记忆” | 向量支持的记忆，跨启动保留 |
| 上下文记忆（Contextual memory） | “即时检索” | Agent 需要时才拉取的记忆 |
| 管理者 LLM（Manager LLM） | “路由智能体” | Hierarchical 中额外的 LLM，负责选择下一任务 |
| `expected_output` | “任务契约” | 告诉 Agent 和审计应返回何种结构的字符串 |

## 延伸阅读(进一步阅读)

- [CrewAI 文档介绍（Docs introduction）](https://docs.crewai.com/en/introduction)概念与推生产路径
- [CrewAI 流程指南（Flows guide）](https://docs.crewai.com/en/concepts/flows)事件驱动形态`@start`,我知道.`@listen`,我知道.
- [CrewAI 工具参考（Tools reference）](https://docs.crewai.com/en/concepts/tools)其他:`@tool`,我知道.`BaseTool`、内置工具包──
- [CrewAI 记忆（Memory）](https://docs.crewai.com/en/concepts/memory)长期的记忆.
- [Anthropic，构建有效智能体（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)智能体有什么帮助,有什么没有.
- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview)状态机替代方案
