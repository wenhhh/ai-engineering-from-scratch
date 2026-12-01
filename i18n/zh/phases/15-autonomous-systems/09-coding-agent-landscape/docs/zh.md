# 自主编程智能体版图(自主编码代理景观,2026)

> 在不到三年内,SWE-bench Verified从4%升至80.9%──同样的Claude Sonnet 4.5在SWE-agent v1上升43.2%,在Cline自主模式下获得59.8%:模型周围支框架如今与模型本身同样重要──OpenHands(原 OpenDevin) 是最活跃的MIT许可平台,其CodeAct循环直接在盒子里执行Python动作,而不是JSON工具调用──显著的数字掩盖方法问题:SWE-bench Verified的500个题中,161个题只需要修改12行;同样的前沿模型在SWE-bench Pro10行以上任务中只有2359%──

**Type:** Learn
**Languages:** Python, TypeScript（标准库，CodeAct 与 JSON 工具调用对比）
**Prerequisites:** 阶段 14 · 07（工具使用，Tool use），阶段 15 · 01（长时程智能体，Long-horizon agents）
**Time:** ~45 分钟

## 问题问题问题

应问:在符合我工作内容的任务分布上,我将使用在生产中运行的支框架,端到端可靠性是多少?

截至2026年,行业认识到支框架 (Scaffolding) 关键,包括检索层,规划器,沙箱,编辑验证循环,反格式.

另一个问题是,基准成绩接近和后,可能掩盖实际能力的退步.SWE-bench 验证已接近和,难度分布中偏简单的任务.

## 概念:概念

### 一段话理解SWE-位(SWE-位,一个段落)

通过测试套件的修补. 通过测试套件的修补. 通过测试套件的修补. 通过测试套件的修复. 通过测试套件的修复. 通过测试套件的修复. 通过测试套件的修复. 通过测试套件的修复. 通过测试套件的修复. 通过测试套件的修复. 通过测试套件的修复.

### 2022 → 2026 曲线实际展示了什么(2022 → 2026 曲线实际上显示什么)

- **2022**研究模型在原始SWE-bench上约 ~4%──
- **2024**据悉,在中国,大约有4个国家和地区的
- **2025**们在们的们中,
- **2026**据悉,在中国,中国的市场上,中国的市场上,

斜率来自三个相互累积的来源:更好的基础模型,更好的框架,更好的基准,更好的验证器循环.

### 代码Act 与 JSON 工具调用(代码Act 与 JSON 工具调用)

开手 (全手AI,arXiv:2407.16741,原OpenDevin) 采取特定架构选择:模型不输出由主机解码执行的JSON工具调用,而输出Python代码,由Jupyter 风格内核在沙箱运行.

权衡如下:

- **JSON 工具调用（JSON tool calls）**由于每次调用都经过了显而易见的校验器,
- **CodeAct**动作可以是完整的程序;可组合;需要加固沙箱;失效模式包含沙箱运行时允许的一切行为.

两种架构已投入生产. 编码Act 在开放平台上 (OpenHands、smolagents) 主导; JSON 工具调用仍主导执行器受服务商控制的托管服务.

### 2026年版图中的框架 (在2026年景观中的架子)

| 框架 | 许可证 | 执行模型 | 显著特点 |
|---|---|---|---|
| OpenHands（OpenDevin） | MIT | Docker 中的 CodeAct | 最活跃开放平台；事件流可重放 |
| SWE-agent | MIT | 智能体计算机接口（Agent-Computer Interface，ACI） | 首个端到端 SWE-bench 框架 |
| Aider | Apache-2 | 通过差异补丁编辑本地仓库 | 框架精简，较少出现能力退步 |
| Cline | Apache-2 | 带工具策略的 VS Code 智能体 | Sonnet 4.5 上得分最高的开放框架 |
| Devin（Cognition） | 专有 | 托管虚拟机 + 规划器 | 首个“AI 软件工程师”产品类别 |
| Claude Code | 专有 | 权限模式 + 例行任务 | 第 10 课详述其智能体循环 |

### 支框架为何起主导作用 (为什么架架占主导地位)

编程运行是长时程轨迹 (第1课),可靠性跨步骤累积.

1. **检索（Retrieval）**找需要读取的文件,是一个容易被忽视的瓶──SWE代理的ACI、OpenHands的文件索引、Hider的仓库映射都在解决这个问题──
2. **验证器循环（Verifier loop）**运行测试、读取堆跟踪(堆跟踪) 并重试, 在SWE-bench上能带来 10 个以上百分点的差异──
3. **故障遏制（Failure containment）**由于不良的转滚, 沙箱防止损坏积累.

### 基准和与真实分布 (基准和与真实分布)

开手作者和时代AI都指出,SWE-bench Verified 有简单任务尾部:500题中,161题只需要12 行修改.高分部分由此驱动.

根据此选择智能体,应从自己的待修缺陷列表中挑选一组难度类似Pro任务进行测试.

```figure
a5-scaffold-delta
```

## 实际应用 (使用它)

`code/main.py`在固定微型任务分布上对比两种玩具框架:

1. 每轮执行一个动作**JSON 工具调用**框架.
2. 每个动作能输出一个小段的Python.**CodeAct**框架.

两者都使用模型 (确定性规则),从而将框架差异与模型质量分离――输出展示,CodeAct 用更少轮次解决更多任务,代价是单动作影响范围 (Blast radius) 更大――

## 交付成果(发送它)

`outputs/skill-scaffold-audit.md`帮助采用框架前审计:检索质量,是否有验证器,沙箱隔离,基准与分布匹配度.

## 练习(练习)

1. 运行`code/main.py`.在同一任务集中,每一个框架需要多少轮?

2. 阅读OpenHands论文: arXiv:2407.16741) 文本认为CodeAct在复杂任务上优于JSON工具调用.

3. 从缺陷积压选一个需要跨两个文件修改 10 行以上的任务――估计前沿模型采用(a) JSON 工具调用、(b) CodeAct 时的端到端成功概率,解释差距――

4. 排行榜如何重排?

5. 阅读OpenAI介绍SWE-bench Verified,解释移除模糊任务的具体方法,并指出选会遗漏的一类任务

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| SWE-bench | “编程基准” | 带真实补丁和测试套件的真实 GitHub 问题 |
| SWE-bench Verified | “清洗后的子集” | 500 个人工筛选任务，仍含简单任务尾部 |
| SWE-bench Pro | “更难子集” | 10 行以上修改；前沿模型为 23–59% |
| CodeAct | “代码即动作（Code-as-action）” | 智能体输出 Python，Jupyter 风格内核在沙箱执行 |
| JSON 工具调用（JSON tool call） | “函数调用（Function calling）” | 每个动作是执行前校验的结构化 JSON 载荷 |
| 支撑框架（Scaffold） | “智能体框架” | 基础模型周围的检索 + 规划器 + 执行器 + 验证器循环 |
| 智能体计算机接口（ACI，Agent-Computer Interface） | “SWE-agent 的格式” | 为 LLM 易用性而非人类 shell 设计的命令集 |
| 验证器循环（Verifier loop） | “测试并重试” | 运行测试、读输出、修订补丁；模型之外最大的可靠性增益 |

## 延伸阅读(进一步阅读)

- [Jimenez 等：SWE-bench](https://www.swebench.com/)基本的基础和方法
- [OpenAI：介绍 SWE-bench Verified](https://openai.com/index/introducing-swe-bench-verified/)如何构建:
- [Wang 等：OpenHands，面向 AI 软件开发者的开放平台](https://arxiv.org/abs/2407.16741)编码:CodeAct 架构与事件流设计
- [Epoch AI：SWE-bench 排行榜](https://epoch.ai/benchmarks)实际上,
- [Anthropic：衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)长时间编程智能体可靠性框架
