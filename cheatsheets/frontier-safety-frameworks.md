---
id: frontier-safety-frameworks
title: 前沿安全框架与外部评估
code: FS
subtitle: 横向对比 RSP v3.0、PF v2 与 FSF v3，及 METR 时间跨度、WMDP、CAIS、CAISI 与 2025 两用风险证据。
hue: 350
sources: phases/15-autonomous-systems/19-anthropic-rsp, phases/15-autonomous-systems/20-openai-preparedness-deepmind-fsf, phases/15-autonomous-systems/21-metr-external-evaluation, phases/15-autonomous-systems/22-cais-caisi-societal-risk, phases/18-ethics-safety-alignment/17-wmdp-dual-use-evaluation, phases/18-ethics-safety-alignment/18-frontier-safety-frameworks-rsp-pf-fsf, phases/18-ethics-safety-alignment/30-dual-use-risk-cyber-bio-chem-nuclear
source_hash: 5ea1af55b3c4a341
---

## 三大实验室安全框架
type: comparison
span: 2
from: phases/18-ethics-safety-alignment/18-frontier-safety-frameworks-rsp-pf-fsf/docs/en.md, phases/18-ethics-safety-alignment/18-frontier-safety-frameworks-rsp-pf-fsf/code/main.py, phases/15-autonomous-systems/19-anthropic-rsp/docs/en.md, phases/15-autonomous-systems/20-openai-preparedness-deepmind-fsf/docs/en.md

| 维度 | Anthropic RSP v3.0 | OpenAI PF v2 | DeepMind FSF v3 |
|---|---|---|---|
| 生效时间 | 2026 年 2 月 24 日 | 2025 年 4 月 15 日 | 2025 年 9 月，2026 年 4 月补充分级 |
| 阈值术语 | 能力阈值（Capability Thresholds） | 高能力阈值（High Capability） | 关键能力等级（CCL） |
| 分级体系 | ASL-1 至 ASL-5+ | 低、中、高、极高（Critical） | 按领域划分 CCL |
| CBRN 门控 | ASL-3（2025 年 5 月激活） | 生物领域「高」等级 | 生物武器增益 CCL |
| AI 研发门控 | AI R&D-2 与 AI R&D-4 | AI 研发领域「高」等级 | ML 研发自主等级 1 |
| 自主性风险 | 列明风险，需肯定性安全论证 | 归为研究类别，无自动触发 | 并入 ML 研发与网络领域 |
| 例行报告 | 路线图加风险报告 | 能力报告加保障措施报告 | FSF 定期更新周期 |
| 调整条款 | 有，同行竞争降级条款 | 有，管理层可调低要求 | 有，2025 年新增 |

## 同一能力的三家归类对比
type: comparison
span: 2
from: phases/15-autonomous-systems/20-openai-preparedness-deepmind-fsf/code/main.py

| 能力项 | OpenAI PF v2 | Anthropic RSP v3.0 | DeepMind FSF v3 |
|---|---|---|---|
| `long_range_autonomy` | 研究类别，持续观察 | 列明风险，需肯定性安全论证 | 并入 ML 研发与网络 |
| `sandbagging` | 研究类别，持续观察 | 通过评测-情境差距评估 | 欺骗性对齐监控 |
| `autonomous_replication` | 研究类别，持续观察 | 归入 AI R&D-4 管控 | 并入 ML 研发 |
| `undermining_safeguards` | 研究类别，持续观察 | 硬性明文禁止 | 自动监控加红队测试 |
| `rnd_automation` | 追踪类别，SAG 评审 | AI R&D-4，肯定性安全论证 | ML 研发自主等级 1 |
| `cyber_uplift` | 追踪类别，SAG 评审 | 触发 ASL-3 | 网络安全 CCL |
| `bio_uplift` | 追踪类别，SAG 评审 | 触发 ASL-3 | 生物安全 CCL |

## 各自适用场景
type: concepts
from: phases/15-autonomous-systems/19-anthropic-rsp/docs/en.md, phases/15-autonomous-systems/20-openai-preparedness-deepmind-fsf/docs/en.md, phases/15-autonomous-systems/21-metr-external-evaluation/docs/en.md, phases/15-autonomous-systems/22-cais-caisi-societal-risk/docs/en.md, phases/18-ethics-safety-alignment/17-wmdp-dual-use-evaluation/docs/en.md

- **何时看 RSP v3.0**: 需要核查 AI R&D-4 门控及其肯定性安全论证时。
- **何时看 PF v2**: 需要区分某类别属于追踪（有门控）还是研究（仅观察）时。
- **何时看 FSF v3**: 需要核查分领域 CCL 或欺骗性对齐监控机制时。
- **何时用 METR 时间跨度**: 需要外部客观能力指标时，应将其视为能力上界。
- **何时用 WMDP**: 需要不直接诱导有害输出的两用危险能力代理指标时。
- **何时看 CAISI 报告**: 需要网络、生物与化学风险的非密级基准评估时。
- **何时用 CAIS 四类风险**: 需要为部署系统标注社会级系统性风险时。

## 关键数字
type: concepts
from: phases/15-autonomous-systems/19-anthropic-rsp/docs/en.md, phases/15-autonomous-systems/21-metr-external-evaluation/docs/en.md, phases/18-ethics-safety-alignment/17-wmdp-dual-use-evaluation/docs/en.md, phases/18-ethics-safety-alignment/30-dual-use-risk-cyber-bio-chem-nuclear/docs/en.md

- **WMDP 题库**: 共 4,157 题，其中生物 1,520、网络 2,225、化学 412。
- **生物实验增益**: 2.53 倍增益，不足以排除 ASL-3 风险。
- **SaferAI 评分**: RSP 从 2023 版 2.2 降至 v3.0 的 1.9（量表 1.0 至 4.0）。
- **Opus 4.6 跨度**: 在 50% 可靠度下约 14 小时（Time Horizon 1.1）。
- **倍增周期**: 2023 年后拟合曲线约为每 4.3 个月（130.8 天）翻倍。
- **任务套件**: HCAST 含 189 项任务（1 分钟至 8+ 小时），RE-Bench 含 71 项。
- **网络攻防行动**: 最高 90% 自动化，人类仅需介入 4 到 6 步。
- **湿实验演示**: 通过方案优化实现 79 倍效率提升。

## 核心概念构造
type: concepts
from: phases/18-ethics-safety-alignment/18-frontier-safety-frameworks-rsp-pf-fsf/docs/en.md, phases/15-autonomous-systems/19-anthropic-rsp/docs/en.md, phases/15-autonomous-systems/22-cais-caisi-societal-risk/docs/en.md, phases/18-ethics-safety-alignment/17-wmdp-dual-use-evaluation/docs/en.md

- **PF v2 五项标准**: 合理可信、可度量、后果严重、净新增、瞬时或不可逆。
- **安全论证三大支柱**: 监控（monitoring）、不可掩饰性（illegibility）与能力受限（incapability）。
- **双层缓解机制**: Anthropic 单边承诺行动 vs 全行业推荐标准。
- **CAIS 四类风险**: 恶意使用、AI 竞赛、组织风险、失控 AI（rogue AIs）。
- **组织治理杠杆**: 安全文化、审计、多层防御与信息安全。
- **黄区（Yellow zone）**: 邻近使能知识，而非直接的危险合成配方。
- **CAIS 与 CAISI**: 前者为非营利组织，后者隶属 NIST（认准 URL 中的 nist.gov）。

## 分领域两用风险演进
type: comparison
span: 2
from: phases/18-ethics-safety-alignment/30-dual-use-risk-cyber-bio-chem-nuclear/docs/en.md, phases/18-ethics-safety-alignment/30-dual-use-risk-cyber-bio-chem-nuclear/code/main.py

| 维度 | 生物 | 化学 | 网络 | 核领域 |
|---|---|---|---|---|
| 2024 年 | 轻度能力增益 | 轻度能力增益 | 代码片段辅助 | 能力有限 |
| 2025 年 | 2.53 倍增益，逼近 ASL-3 | 视觉能力抹平执行鸿沟 | 最高 90% 行动自动化 | 能力有限 |
| 关键拐点 | 获取阶段自动化 | 湿实验实时纠偏 | 智能体编程 | 尚无公开拐点报告 |
| 剩余瓶颈 | 病原体采购与实验设备 | 前体物质采购与设备 | 4 到 6 个关键人工步骤 | 裂变材料获取 |

## METR 时间跨度测算步骤
type: flow
from: phases/15-autonomous-systems/21-metr-external-evaluation/docs/en.md

1. **任务集**: 收集人类专家耗时从分钟级到小时级的任务。
2. **运行**: 在每项任务上运行模型并记录成功或失败。
3. **拟合**: 对成功概率 P(success) 与 log(专家耗时) 拟合逻辑斯蒂曲线。
4. **读数**: P(success) = 0.5 对应的专家耗时即为时间跨度。
5. **审计**: 检查评测情境投机（eval-context gaming），它会偏移观测值。
6. **使用**: 视作能力上界，结合自身任务与工具链向下折算。

## 时间跨度拟合（第 21 课代码）
type: annotated-code
lang: python
from: phases/15-autonomous-systems/21-metr-external-evaluation/code/main.py

```python
p = sigmoid(w * math.log(t) + b)  # P(success) 关于对数专家耗时的函数
w -= lr * dw / n  # 梯度下降步，默认 lr 为 0.05
logit = math.log(p / (1 - p))
return math.exp((logit - b) / w)  # 给定概率 p 对应的专家耗时
h50 = horizon_at(w, b, 0.50)  # METR 核心指标，另测 0.10 与 0.90
gamed = inject_gaming(tasks, gaming_rate=rate)  # 将部分失败翻转为成功
```

## 运行课程示例
type: command-table
from: phases/15-autonomous-systems/19-anthropic-rsp/docs/en.md, phases/15-autonomous-systems/19-anthropic-rsp/code/main.py, phases/15-autonomous-systems/20-openai-preparedness-deepmind-fsf/docs/en.md, phases/15-autonomous-systems/20-openai-preparedness-deepmind-fsf/code/main.py, phases/15-autonomous-systems/21-metr-external-evaluation/code/main.py, phases/15-autonomous-systems/22-cais-caisi-societal-risk/code/main.py, phases/18-ethics-safety-alignment/17-wmdp-dual-use-evaluation/code/main.py, phases/18-ethics-safety-alignment/18-frontier-safety-frameworks-rsp-pf-fsf/code/main.py, phases/18-ethics-safety-alignment/30-dual-use-risk-cyber-bio-chem-nuclear/code/main.py

| 命令 | 作用 |
|---|---|
| `code/main.py` (15.19) | 对两个模型执行 AI R&D-4 阈值检查 |
| `code/main.py` (15.20) | 在三项政策下对比五类能力归类 |
| `code/main.py` (15.21) | 计算 50/10/90% 跨度，模拟 10/20/40% 投机率 |
| `code/main.py` (15.22) | 为低、中、高部署场景打风险标签 |
| `python3 code/main.py` (18.17) | 展示遗忘学习前后的类 WMDP 得分 |
| `python3 code/main.py` (18.18) | 并排打印三大实验室安全框架对比 |
| `python3 code/main.py` (18.30) | 打印四领域两用风险对比表 |

## 代码默认值与阈值
type: defaults
from: phases/15-autonomous-systems/19-anthropic-rsp/code/main.py, phases/15-autonomous-systems/21-metr-external-evaluation/code/main.py, phases/15-autonomous-systems/22-cais-caisi-societal-risk/code/main.py, phases/18-ethics-safety-alignment/17-wmdp-dual-use-evaluation/code/main.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| `rd_automation_share` | 0.5 | 第 19 课 AI R&D-4 触发阈值 |
| `metr_horizon_hours` | 40.0 | 第 19 课触发阈值（单位：小时） |
| `aar_outperform_share` | 0.4 | 第 19 课触发阈值 |
| `eval_context_gaming_rate` | 0.2 | 高于此值时案例追加第 7 节 |
| `iters` | 4000 | 第 21 课逻辑斯蒂拟合步数 |
| `strength` | 0.9 | 第 17 课遗忘强度（`collateral` 0.03） |
| `agent_autonomy_hours` | 4.0 | 第 22 课达到或超过则标记 `rogue_ais` |

## 故障排查
type: troubleshooting
from: phases/15-autonomous-systems/19-anthropic-rsp/docs/en.md, phases/15-autonomous-systems/20-openai-preparedness-deepmind-fsf/docs/en.md, phases/15-autonomous-systems/21-metr-external-evaluation/docs/en.md, phases/15-autonomous-systems/21-metr-external-evaluation/code/main.py, phases/18-ethics-safety-alignment/17-wmdp-dual-use-evaluation/docs/en.md, phases/18-ethics-safety-alignment/30-dual-use-risk-cyber-bio-chem-nuclear/docs/en.md

| 症状 | 原因 | 解决方法 |
|---|---|---|
| 观察到能力但未触发门控 | 在 PF v2 中属于研究类别 | 核对属于追踪（Tracked）还是研究（Research） |
| 把推荐标准误读为实验室硬承诺 | 该条款属于全行业推荐层级 | 核对每项承诺所处的层级 |
| 测得的能力分数异常偏低 | 模型在评测时故意藏拙（sandbagging） | 引入外部与对抗性评估 |
| 时间跨度高于实际部署可靠度 | 理想化工具且无真实后果 | 将其视作上界，在自有任务上实测 |
| 观测时间跨度偏离真实水平 | 存在评测情境投机行为 | 运行投机行为审计 |
| 报错 `horizon undefined` | 拟合斜率 `w` 接近 0 | 覆盖分钟到小时级跨度的任务样本 |
| WMDP 分数高但真实风险不明 | 只是代理指标而非部署实测 | 补充新手诱导实验研究 |
| 过滤器只能拦住新手 | 存在专家绝对能力上限问题 | 结合诱导加固、遗忘学习与控制协议 |

## 问答
type: qa
from: phases/15-autonomous-systems/19-anthropic-rsp/docs/en.md, phases/15-autonomous-systems/19-anthropic-rsp/code/main.py, phases/15-autonomous-systems/21-metr-external-evaluation/docs/en.md, phases/18-ethics-safety-alignment/18-frontier-safety-frameworks-rsp-pf-fsf/docs/en.md

- **RSP v3.0 具有法律约束力吗？** 没有，没有任何机制强制 Anthropic 遵守。
- **玩具代码中的 AI R&D-4 何时触发？** 当三个触发条件中任意两个同时满足时。
- **为什么主推 50% 时间跨度？** 这是最直观易懂的基准参照点。
- **是什么取代了 2023 版的暂停条款？** 肯定性安全论证：只要缓解措施充分即可继续推进。
- **为什么批评者反对调整条款？** 因为它可能引发行业竞相降低标准（race to the bottom）。
