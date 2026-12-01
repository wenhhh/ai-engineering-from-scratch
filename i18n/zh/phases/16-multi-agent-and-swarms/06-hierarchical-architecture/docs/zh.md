# 层级架构及其故障模式 (级架构及其失败模式)

> 层级结构 (层级结构) 是嵌套的监督者:管理智能体下设子管理者,再下设工作者―― CrewAI `Process.hierarchical`是教科书式版本:`manager_llm`动态委派任务并验证输出――长图对应形式为`create_supervisor(create_supervisor(...))`◎当任务确实呈现组织结构时,这种模式是自然的.但它也最容易陷入管理循环:管理智能体错误分配工作、误解下级输出或无法达成共识.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 05 监督者模式（Supervisor Pattern）
**Time:** ~60 分钟

## 问题(问题)

了解监督者模式后,自然会问:如果工作者本身也是监督者?团队有子团队,公司部门下有子部门.

问题在于,LLM管理员不等于人类管理员――人类对下属知道有什么稳定的先验认知――LLM管理员每轮都根据上下重新推断组织关系――上下下有点漂移,整个树就会错配工作――

## 概念(概念)

### 结构 (形状)

```
                 管理者
                 ┌─────┐
                 └──┬──┘
           ┌────────┴────────┐
           ▼                 ▼
       子管理者 A        子管理者 B
       ┌─────┐           ┌─────┐
       └──┬──┘           └──┬──┘
         ┌┴──┬──┐          ┌┴──┐
         ▼   ▼  ▼          ▼   ▼
       W1  W2  W3         W4  W5
```

每个内部节点负责规划,委托和综合,只有叶节点执行工作.

### 适用优势(它在哪里闪)

- **明确的组织映射。**如果真实任务按部门划分, 法律审核文件,财务审核文件,工程审核文件,再汇总给高管),层次关系就是显而易见的.
- **局部汇总（Local summarization）。**每个子经理先综合本团队输出,再交给顶层经理.

### 失效之处 (在它破裂的地方)

2026年复盘反复发现三种故障模式:

1. **任务分配错误（Task assignment error）。**管理者读目标时,设想分解方案,把任务交给错误子管理者――子管理者忠诚执行所收到的任务,错误直到顶层综合才显现,已经离人类原本可发现错误的位置远远一层――
2. **输出误解（Output misinterpretation）。**子管理者返回无法验证断言 X,顶层概括为断言 X未得到确认──含义在每层漂移──
3. **共识循环（Consensus loops）。**两个子管理员意见不一;顶层要求协调;它们重新向下委派;工作者重跑;子管理员回归有点不同的答案;如此循环――CrewAI的`Process.hierarchical`用步数限制防范,但限制本身又成为超参数.

### 决定性问题 (决定性问题)

串行 (线性流水线) 是层级的任务,还是一个伪装成树的线性流程?

### 角色框架实现 (角色框架实施)

机组人员的`Process.hierarchical`在专职团队上设置管理者 LLM──管理者:

- 接收顶层任务,
- 把任务分给团队,
- 评估团队输出,
- 决定接受或重新委托.

文档:https://docs.crewai.com/en/introduction（在核心概念核心概念 下查找层流程 层次流程 层次流程

### 图框架实现 (图框架实施)

长度图使用嵌套的`create_supervisor`调用――内层监督者拥有自己的图,外层把内层图视为不透明节点――调试时比CrewAI更清晰,因为可以分别单步检查每张图;但更难表达树结构的动态重塑――

参考:https://reference.langchain.com/python/langgraph-supervisor。

```figure
swarm-hierarchy-token
```

## 动手实现(建立它)

`code/main.py`运行一个3层结构:

- 顶层管理员:把任务分为工程和法务分支,
- 工程子管理者:拆为前端和后端工作者,
- 法务子管理者:一个工作者.

演示对正常路径 (各方一致) 与**扰动路径（Perturbed path）**管理员忠实执行财务工作, 管理员综合报告财务发现, 原来的法律问题没有人回答──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出并排展示两条路径中提出了什么要求与什么交付

## 实际应用 (使用它)

`outputs/skill-hierarchy-fitness.md`评估给定任务应使用层级,串行还是平监督者.输入:任务描述,组织结构,协调预算.输出:模式建议及需要防范的具体故障模式.

## 交付成果(发送它)

交付层级模式时:

- **树深度上限设为 2。**三层就会让大多数错误脱离可观测范围.
- **明确协调预算。**设置顶层管理员必须做出最终决定前最大轮数,通常为2――
- **每次综合保留来源（Provenance）。**每个节点的摘要必须引用其生成的叶节点输出.
- **分解漂移告警。**每步记录管理者分解结果,与用户查询相比.

## 练习(练习)

1. 运行`code/main.py`通过几层管理员交互,顶层输出就会完全偏离用户问题?
2. 增加第三层(顶层 → 子层 → 子子层 → 工作者) ・测量深度增加时,扰动路径自行纠正与完全偏离发生频率──
3. 在每个子管理员处实现金丝雀 (卡纳里) 工作者,始终原样接收原始用户问题――用它的答案检测分解漂移――当金丝雀答案与综合答案不同时,管理员应如何反应?
4. 阅读 机组人员的`Process.hierarchical`文档,指出一个具体的防护机制,描述它针对故障模式.
5. 如何比较嵌套的LangGraph监督者与 CrewAI层级模式?

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 层级结构（Hierarchical） | “组织结构图模式” | 监督者之上还有监督者，只有叶节点执行工作。 |
| 管理者 LLM（Manager LLM） | “老板” | 在内部节点负责分解、分配和验证的 LLM。 |
| 分解漂移（Decomposition drift） | “老板偏离了主题” | 顶层管理者的拆分不再覆盖原始问题。 |
| 协调循环（Reconciliation loop） | “无休止开会” | 子管理者有分歧，顶层重新委派，工作者重跑，循环到预算耗尽。 |
| 深度 2 上限（Depth-2 ceiling） | “别超过 2 层” | 经验防护机制：3 层及以上会摧毁可观测性。 |
| 金丝雀问题（Canary question） | “每层都有真实基准” | 始终原样接收原始查询、用于检测漂移的工作者。 |
| 来源链（Provenance chain） | “谁说了什么” | 从每次综合追溯到生成它的叶节点输出。 |

## 延伸阅读(进一步阅读)

- [CrewAI 简介：Process.hierarchical（CrewAI introduction）](https://docs.crewai.com/en/introduction)带管理者 LLM 的教科书式级别模式
- [LangGraph 监督者参考（LangGraph supervisor reference）](https://reference.langchain.com/python/langgraph-supervisor)通过`create_supervisor`嵌套监督者
- [Anthropic 工程：Research 系统（Research system）](https://www.anthropic.com/engineering/multi-agent-research-system)类型:人类为何有意选择平监督者而不是层级模式
- [Cemri 等：多智能体 LLM 系统为何失败（Why Do Multi-Agent LLM Systems Fail?）](https://arxiv.org/abs/2503.13657)结合故障章节记录分解漂移
