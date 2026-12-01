# 评估与协调基准 (评估和协调基准)

> 五个2025年2026年基准覆盖多智能体评估领域――**MultiAgentBench / MARBLE**通过" 评价星形 / 链形 / 树形 / 图拓"的指标,**图拓扑最适合研究**认知规划的成绩率增加了3%.**COMMA**评估多模态非对称信息协调;包括GPT-4o中最先进的模型都难以击败随机基线――**MedAgentBoard**医疗任务的四类,常发现多智能体不优于单个LLM.**AgentArch**企业智能体架构的编排和使用**SWE-bench Pro**([arXiv:2509.16941](https://arxiv.org/abs/2509.16941)) 包含41个仓库中1865个问题,包括商业应用,B2B服务和开发人员工具;前沿模型在Pro上约23%,在Verified上超过70%,为数据污染提供现实检验.根据报告,Claude Opus 4.7(2026年4月) 采用显式智能体团队协调,在Pro上达到**64.3%**据了解,在"智能体支架"中,**76.1% pass@1**([Verdent 技术报告](https://www.verdent.ai/blog/swe-bench-verified-technical-report)**AAAI 2026 Bridge Program WMAC**(https://multiagents.org/2026/）是2026年社区焦点──本课基于 MARBLE 指标,遍历拓与指标组合,并建立仅通过SWE-bench验证不构成泛化证证的原则──

**Type:** Learn
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 15 投票与辩论拓扑（Voting and Debate Topology）, Phase 16 · 23 失败模式（Failure Modes）
**Time:** ~75 分钟

## 问题(问题)

论文声称我们的多智能体系统更好时,应问:比谁好在哪些任务上如何测量?20232024多智能体评估非常混乱,每个人都选择自己的指标,基线和任务集.

没有共享基准,就无法有意义地比较两个多智能体系统. 更糟糕的是,没有留下基准,前沿模型可能发生数据污染.

本课列举2026年五个典型基准,指出各自的测量内容,并教你谨慎阅读基准主张.

## 概念(概念)

### 许多代理商位:ACL 2025

在研究编码和规划任务中评估四种协调拓 (星形,链形,树形,图) 基于里程碑的KPI 追踪部分进展,而不仅仅看待最终成功.

测量结果:

- **图（Graph）**拓最适合研究场景,支持任意节点间相互批评.
- **链形（Chain）**最适合逐步精确编码任务.
- **星形（Star）**最适合快速事实汇总.
- 图拓超过4个智能体后,会出现**协调税（Coordination tax）**,我知道.
- **认知规划（Cognitive planning）**在各个领域中,实现目标率增加了3%.

适用场景:希望在同样的条件下比较协调拓──MARBLE 仓库https://github.com/ulab-uiuc/MARBLE）提供评估器。

### :多模态非对称信息

覆盖智能体具有不同的观察模式,必须在无法完整共享信息的条件下协调任务.报告结果令人不安:包括GPT-4o在内的前沿模型,在COMMA的智能体间协作上难以击败**随机基线（random baseline）**                                                                                                                                                                                                                                                              

适用场景:系统涉及多模态或非对称信息协调──COMMA的无显著效果结果提醒我们:先测量,再做主张──

### 机:领域压力测试 (域压力测试)

医疗任务:诊断,治疗规划,报告生成,患者沟通,多个智能体,单个法学和传统规则系统.

发现:多智能体在大多数类别上并不优于单个LLM. 其优势范围有限:子任务可以明确分离时,任务分解有帮助;协调开销超过专业化收益时,则有害.

适用场景:你的领域有明确的单一的LLM基线.

### 企业架构 (企业架构)

基准隔离各层贡献:增加工具帮助多少?增加记忆?增加多智能体编排?

适用场景:你正在设计企业智能体技术,需要证明每个层次的必要性.

### 现实检验 (现实检验)

专业化技术,业务应用,B2B服务和开发人员工具.**未受污染（uncontaminated）**前沿模型在Pro上约为23%,在Verified上是70%以上.

时间:2026 年 4 月分数:
- 克劳德·奥普斯 4.7 在职业上:**64.3%**(据报告采用显式智能体团队协调;尚无人类 一手来源发布,应视为初步结果)
- 据证实,**76.1% pass@1**([技术报告](https://www.verdent.ai/blog/swe-bench-verified-technical-report)
- 没有使用智能体支架时,前沿模型在Pro上原始分数约为2335%([SWE-bench Pro 论文](https://arxiv.org/abs/2509.16941)

启示:我们超越了SWE-bench 验证不再构建能力证据──Pro 是目前的准入测试──智能体团队支架在Pro 上带来可测量的收益 (差距约3040个百分点),是2026年支持多智能体协调的最有实力实证论文之一──

### 美国航空航天局2026 WMAC

美国智能化协会2026年桥梁项目:多智能体协调研讨会https://multiagents.org/2026/）。这是2026年多智能体 AI研究的社区焦点――录取论文和研讨会论文集是评估新方法的典型场所;在生产决策时,相比 arXiv 预印本,应优先参考 WMAC 录取的主张――

### 审慎阅读基准主张:2026年检查清单(阅读了对基准指标的疑虑 2026年检查清单)

有人声称获得多智能体结果时:

1. **哪个基准、哪个划分（Which benchmark, which split）？**证实与 支持的差异很大.
2. **污染检查（Contamination check）。**基准是否在模型训练截止时间后发布?否则谨慎观察.
3. **基线比较（Baseline comparison）。**与单个LLM随机相比,而不是与同一个系统未调整的版本相比.
4. **统计显著性（Statistical significance）。**后沿模型差较高,单次运行会误导.
5. **任务多样性（Task diversity）。**整体化对生产非常重要.
6. **成本披露（Cost disclosure）。**实际耗时的数量,以20倍的成本实现90%的方案,是商业决策,而不是能力主张.

### 这些基准都未能充分测量内容(什么没有任何基准测量良好)

- **长程协调（Long-horizon coordination）。**实际持续数天的交互.
- **对抗韧性（Adversarial resilience）。**如果智能体恶意行动或被攻击,会怎么办?
- **部署中的漂移（Drift under deployment）。**基准静态,生产分布会变化.
- **成本归一化性能（Cost-normalized performance）。**多数基准报告原始准确率,而不是每美元准确率

围绕真正关心的维度,构建自己的内部基准,往往是正确的做法.

```figure
a5-bench-gap
```

## 动手构建(建造它)

`code/main.py`是一个非交互式演示:

- 在玩具任务上模拟3个多智能体系统.
- 分别计算石风格的里程碑标志.
- 从训练集中留出任务,执行污染检查.
- 显式与随机基线比较.
- 打印基准主张评分卡.

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
```

预期输出:系统评分卡,包含原始准确率,里程碑成绩率,单任务成本,与随机基线差值以及污染检查说明.

## 实际使用(使用它)

`outputs/skill-benchmark-reader.md`阅读任何多智能体基准主张,并应用审查清单――输出:评级与限制说明――

## 交付上线(船它)

生产评估规范:

- **构建内部基准（Build an internal benchmark）**公共基准能提供信息,但不能替代它.
- 每次比较都**加入随机基线（Include a random baseline）**△协调任务中如果无法大幅超越随机,任务可能不定义.
- **报告准确率时同时报告成本（Report cost alongside accuracy）。**运维团队需要两者.
- **每季度重建基准（Rebuild the benchmark quarterly）。**生产分布会变化;过时基准会误导.
- **避免对公开基准过拟合（Avoid published-benchmark overfitting）。**如果团队专门优化SWE-bench Pro 分数,生产表现会退化.

## 练习(练习)

1. 运行`code/main.py`△找到三个模拟系统中,每个里程碑成本的系统是最优的――它是否也是原始准确率最高的系统?
2. 阅读多代理位: arXiv:2503.01935) 为了你的任务领域,判断MARBLE 会推四种拓中的哪种.
3. 阅读SWE-bench Pro论文.具体是什么让它抗污染?
4. 阅读COMMA 关于多模式协调的发现――设计一个可以加入内部基准的简单多模式协调任务――什么是有用的信号?
5. 将基准主张检查清单应用到最近多智能体论文的主要结果――你会给这个主张什么评级?

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| MARBLE | “MultiAgentBench” | ACL 2025；采用里程碑 KPI 的星形 / 链形 / 树形 / 图拓扑。 |
| COMMA | “多模态基准” | 多模态非对称信息协调；前沿模型难以超越随机。 |
| MedAgentBoard | “领域压力测试” | 四类医疗任务；常发现多智能体并不优于单 LLM。 |
| AgentArch | “企业基准” | 工具 + 记忆 + 编排层叠组合。 |
| SWE-bench Pro | “抗污染” | 1865 个问题、41 个仓库；约 23%，相较 Verified 的 70% 以上（污染信号）。 |
| 里程碑达成率（Milestone achievement） | “部分得分” | 奖励进展、而非仅奖励最终成功的基准。 |
| 污染（Contamination） | “基准泄漏进训练” | 发布后，基准逐渐进入训练语料，分数虚高。 |
| WMAC | “AAAI 2026 Bridge Program” | 多智能体协调研讨会；社区焦点。 |

## 延伸阅读(进一步阅读)

- [MultiAgentBench / MARBLE](https://arxiv.org/abs/2503.01935)采用里程碑KPI的拓基准.
- [MARBLE 仓库（repository）](https://github.com/ulab-uiuc/MARBLE)为了实现.
- [MedAgentBoard](https://arxiv.org/abs/2505.12371)压力测试:多智能体往往不占优点
- [AgentArch](https://arxiv.org/abs/2509.10769)企业智能体架构
- [SWE-bench 排行榜（leaderboards）](https://www.swebench.com/)之前的模型的验证与Pro 分数
- [AAAI 2026 WMAC](https://multiagents.org/2026/):2026 年社区焦点──
