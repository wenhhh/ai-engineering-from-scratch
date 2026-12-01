---
id: ai-tutor-learning-tools
title: AI 导师与学习工具
code: AL
subtitle: 追踪知识掌握度、每张学习卡片溯源到原文、规划学习路径与物料，并基于自有语料提供补全建议。
hue: 280
sources: phases/19-capstone-projects/17-personal-ai-tutor, projects/source-grounded-study-coach, projects/community-learning-path-finder, projects/vocabulary-autocomplete-pad, projects/workshop-materials-planner
source_hash: 60b855cc1b2ee221
---

## 各实战项目构建内容对比
type: comparison
span: 2
from: projects/source-grounded-study-coach/README.md, projects/community-learning-path-finder/README.md, projects/vocabulary-autocomplete-pad/README.md, projects/workshop-materials-planner/README.md, projects/vocabulary-autocomplete-pad/solution/cli.ts, projects/vocabulary-autocomplete-pad/solution/main.ts

| 对比维度 | 学习教练（Study coach） | 路径规划器（Path finder） | 词汇补全本（Autocomplete pad） | 物料规划器（Materials planner） |
|---|---|---|---|---|
| 构建产物 | 带复习日期的练习网页 | 可行学习路径规划 | 本地写作补全本 | 装箱清单与缺料报告 |
| 运行环境 | Node.js 22.18 | Python 3.10+ | Node 22.18 | Python 3.10+ |
| 输入数据 | 卡片组 JSON 与作答事件 | 资源、目标与预算 | 含 id 与 text 的语料库 | 参与人数、物料与库存 |
| 输出文件 | index.html、progress.json | learning-map.html、path.json | report.html、vocabulary-model.json | packing-list.csv、shortages.json |
| 复习闭环 | 下载 attempts JSON | `--decisions decisions.json` | 下载 vocabulary-model.json | `--decisions decisions.json` |
| 当前局限 | 仅支持精确答案匹配 | 依赖学习者自报进度 | 仅预测下一词元，看两词上下文 | 仅支持单次并发会话 |

## 运行与评分命令
type: command-table
span: 2
from: projects/source-grounded-study-coach/README.md, projects/community-learning-path-finder/README.md, projects/vocabulary-autocomplete-pad/README.md, projects/workshop-materials-planner/README.md, phases/19-capstone-projects/17-personal-ai-tutor/code/main.py, phases/19-capstone-projects/17-personal-ai-tutor/code/ts/README.md

| 命令 | 作用 |
|---|---|
| `python3 scripts/project_test.py <project> --init <workspace>` | 创建工作区；初始第一阶段测试按预期失败 |
| `python3 scripts/project_test.py <project> --stage 1 --path <workspace> --strict` | 严格评分单个阶段 |
| `python3 scripts/project_test.py <project> --all --solution --strict` | 校验参考解答 |
| `node --experimental-strip-types main.ts --deck ./fixtures/deck.json --attempts ./fixtures/attempts.json --initial-date 2026-09-01 --date 2026-09-03 --out ./study-output` | 生成练习页面与复习计划 |
| `python3 cli.py samples/input.json --output demo-output` | 运行路径规划器或物料规划器 |
| `node cli.ts sample.json output` | 训练词汇补全模型并生成 output/report.html |
| `python main.py` | 运行模拟 AI 导师教学效果评估研究 |
| `npm run serve` | 在 :8090 端口启动导师 Web 应用 |

## 单轮导师教学流程
type: flow
from: phases/19-capstone-projects/17-personal-ai-tutor/code/main.py, phases/19-capstone-projects/17-personal-ai-tutor/docs/en.md

1. **next_concept**: 遍历 DAG，挑选首个掌握度低于 0.85 且前置均已掌握的概念。
2. **难度计算**: 基础难度 0.3，每多一个先修概念增加 0.1。
3. **上一动作调整**: 先修脚手架减 0.15，提示线索减 0.08。
4. **学习者作答**: 答对概率服从“掌握度减难度”的 sigmoid 函数。
5. **socratic_policy**: 答对且掌握度超 0.8 返回 `celebrate_and_advance`。
6. **socratic_policy**: 其余答对返回 `reinforce_and_next_question`；答错但高于 0.5 返回 `hint`。
7. **socratic_policy**: 答错且掌握度在 0.5 及以下返回 `scaffold_from_prereq`。
8. **bkt_update**: 按贝叶斯知识追踪更新掌握度，并叠加学习迁移步长。

## BKT 掌握度更新
type: annotated-code
lang: python
from: phases/19-capstone-projects/17-personal-ai-tutor/code/main.py

```python
p = BKTParams()                          # p_init、p_learn、p_slip、p_guess
if correct:
    num = mastery * (1 - p.p_slip)
    denom = num + (1 - mastery) * p.p_guess
else:
    num = mastery * p.p_slip
    denom = num + (1 - mastery) * (1 - p.p_guess)
posterior = num / max(denom, 1e-6)
return posterior + (1 - posterior) * p.p_learn   # 加上学习状态转移概率
```

## 学习教练数据闭环
type: architecture
from: projects/source-grounded-study-coach/solution/main.ts, projects/source-grounded-study-coach/README.md

```arch
node | deck | 1,1 | deck.json | 来源与学习卡片 | store
node | att | 1,2 | attempts.json | 带日期作答记录 | store
node | val | 2,1 | validateDeck | 偏移量定位答案 | process
node | prog | 2,2 | buildProgress | 每卡盒号与到期日 | process
node | exp | 3,1 | exportPractice | 写出输出文件 | process
node | page | 4,1 | index.html | 翻卡并记录作答 | client
node | json | 3,2 | progress.json | 到期卡片 | store
edge | deck | val |
edge | val | exp |
edge | att | prog | 重放
edge | prog | exp |
edge | exp | page |
edge | exp | json |
edge | page | att | 下载
```

## 项目核心函数
type: task-table
from: projects/source-grounded-study-coach/solution/main.ts, projects/community-learning-path-finder/API.md, projects/vocabulary-autocomplete-pad/README.md, projects/workshop-materials-planner/API.md

| 任务 | 代码 |
|---|---|
| 为单条输入作答评分 | `gradeAnswer(deck, cardId, response)` |
| 列出当日到期卡片 | `dueCards(progress, date)` |
| 排列先修依赖顺序 | `path_for(index, target, completed=None)` |
| 在预算内排序学习路径 | `rank_paths(index, goals, budget, completed=None)` |
| 推荐下一个候选词 | `suggest(model: Model, prefix: string, history?: string[], limit?: number)` |
| 加载已保存的模型 | `importModel(value: unknown)` |
| 按人数缩放物料清单 | `scale(model, participants=None)` |
| 计算缺料清单 | `shortages(model, participants=None)` |

## 代码中的业务规则
type: concepts
from: projects/source-grounded-study-coach/solution/main.ts, projects/community-learning-path-finder/API.md, projects/vocabulary-autocomplete-pad/solution/main.ts, projects/workshop-materials-planner/API.md

- **答案匹配**: 经 NFKC 规范化、转小写、去首尾空白及末尾标点后做精确匹配。
- **记忆盒（Box）**: 答对加 1（最高 5），答错直接清零重置为 0。
- **复习间隔**: 答对间隔 `2 ** (state.box - 1)` 天，答错间隔 1 天。
- **路径排序**: 优先覆盖最多目标，其次耗时最少，最后按 ID 字典序。
- **补全得分**: `order * 1000000 + count`，较长历史上下文优先胜出。
- **消耗品用量**: 按 `quantity*participants` 线性计算。
- **共用设备**: 按 `quantity*ceil(participants/share)` 向上取整计算。
- **未知库存**: 单位无法换算时，对应物料的缺料量保持未知。

## 默认值与关键数字
type: defaults
from: phases/19-capstone-projects/17-personal-ai-tutor/code/main.py, projects/community-learning-path-finder/API.md, projects/vocabulary-autocomplete-pad/solution/main.ts, projects/workshop-materials-planner/solution/cli.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| `p_init` | 0.2 | 概念初始先验掌握度 |
| `p_learn` | 0.12 | 每次练习后的掌握习得率 |
| `p_slip`、`p_guess` | 0.10 | 失误率 0.10，猜测率 0.15 |
| `master_threshold` | 0.85 | 超过该阈值的概念视为已掌握并跳过 |
| 资源目录规模上限 | 18 | 精确规划器允许的最大资源数 |
| `suggest` 返回上限 | 5 | 允许范围 0..50 |
| 规划器 `compare` | [8, 12] | 对比评估的参与人数列表 |
| 评估研究 `n_turns` | 60 | 每个试验组包含 10 名学习者 |

## 错误与修复
type: troubleshooting
from: projects/source-grounded-study-coach/solution/main.ts, projects/community-learning-path-finder/solution/main.py, projects/vocabulary-autocomplete-pad/solution/main.ts, projects/workshop-materials-planner/solution/main.py

| 症状 | 原因 | 修复 |
|---|---|---|
| "Canonical answer must occur in the evidence quote" | 偏移量未能框住标准答案 | 按 UTF-16 代码单元修正 `start` 与 `end` |
| "Conflicting duplicate attempt ID" | 同一 ID 对应了不同内容 | 为每次作答分配全新唯一 ID |
| "Proposal lacks verbatim answer evidence" | 模型引用不在原始来源中 | 拒绝该提案，保持原卡片组不变 |
| "prerequisite cycle" | 资源间存在循环前置依赖 | 移除其中一条前置依赖边 |
| "stale progress" | 导出进度后输入文件已变更 | 重新运行后再编辑新的决策文件 |
| "complete prerequisites first" | 进度记录跳过了前置步骤 | 先将前置资源标记为已完成 |
| "inconsistent conversion cycle" | 两条单位换算路径结果冲突 | 修正单位换算系数使其自洽 |
| "Unsupported model schema" | `schemaVersion` 不等于 1 | 加载模式版本号为 1 的模型文件 |

## 缩写词表
type: glossary
from: phases/19-capstone-projects/17-personal-ai-tutor/docs/en.md, phases/19-capstone-projects/17-personal-ai-tutor/code/ts/README.md

- **BKT**: 贝叶斯知识追踪（Bayesian Knowledge Tracing），估算每个概念的掌握概率。
- **FSRS**: 自由间隔重复调度算法，效果优于传统 SM-2。
- **DAG**: 带先修依赖边的概念有向无环图。
- **COPPA**: 美国儿童在线隐私保护法，限制收集 13 岁以下儿童数据。
- **OER**: 绑定到各个课程节点的开放教育资源。

## 常见问题
type: qa
from: phases/19-capstone-projects/17-personal-ai-tutor/docs/en.md, projects/source-grounded-study-coach/README.md, projects/workshop-materials-planner/API.md

- **当学习者直接索要答案时导师如何回应？** 不直接剧透，而是提出引导性问题启发思考。
- **什么能证明 AI 导师确实有效？** 10 名学习者持续两周的前后测分数提升对比。
- **学习教练会批改主观问答题吗？** 不会，它采用人工编写的题卡与精确匹配。
- **模型生成的卡片提案会直接写进题库吗？** 不会，会先写入 card-proposal.json 等待人工审阅。
- **物料规划器会猜测胶水体积或包装规格吗？** 不会，它从不自行推断密度或单包装容量。

## 实用提示
type: tips
from: phases/19-capstone-projects/17-personal-ai-tutor/docs/en.md, projects/source-grounded-study-coach/README.md, projects/community-learning-path-finder/README.md

- 构建包含 50-150 个概念节点的课程知识图谱。
- 在相同学习内容上与非自适应基线做对照实验。
- 按学习者 ID 隔离记忆存储，并在 1 年后自动清理过期数据。
- 将练习页导出的复习日期透传给 `--date` 参数。
- 单独保留第二套示例数据专用于离线评估。
- 下载作答记录前刷新练习网页会丢失尚未导出的新记录。
