---
id: research-agent-writing
title: 论文撰写器、评审与迭代
code: PW
subtitle: 基于 UCB 调度实验，利用五维评审循环迭代草稿，并输出 LaTeX、BibTeX 与清单。
hue: 280
sources: phases/19-capstone-projects/54-paper-writer, phases/19-capstone-projects/55-critic-loop, phases/19-capstone-projects/56-iteration-scheduler, phases/19-capstone-projects/57-end-to-end-research-demo
source_hash: 68a4188a61fb9e49
---

## 端到端研究演示
type: architecture
from: phases/19-capstone-projects/57-end-to-end-research-demo/docs/en.md, phases/19-capstone-projects/57-end-to-end-research-demo/code/main.py, phases/19-capstone-projects/56-iteration-scheduler/docs/en.md

```arch
node | seed | 1,1 | 种子假设 | alpha、beta、gamma | client
node | sched | 2,1 | IterationScheduler | UCB 选择器 | process
node | slots | 3,1 | 3 个并行槽位 | asyncio 任务 | process
node | bus | 4,1 | 结果总线 | 分支奖励值 | queue
node | pick | 4,2 | pick_best_branch | 最高平均奖励 | process
node | critic | 3,2 | CriticLoop | 每轮五项评分 | model
node | writer | 2,2 | PaperWriter | tex、bib、清单 | process
node | report | 1,2 | DemoReport | stop_reason | store
edge | seed | sched |
edge | sched | slots | 派发
edge | slots | bus | Result
edge | bus | sched | UCB 统计
edge | bus | pick | paper.trigger
edge | pick | critic | MiniPaper
edge | critic | writer | mini_to_full_paper
edge | writer | report | manifest
```

## 运行课程示例
type: command-table
span: 2
from: phases/19-capstone-projects/54-paper-writer/code/main.py, phases/19-capstone-projects/55-critic-loop/code/main.py, phases/19-capstone-projects/56-iteration-scheduler/code/main.py, phases/19-capstone-projects/57-end-to-end-research-demo/code/main.py

| 命令 | 作用 |
|---|---|
| `python3 code/main.py` (54) | 向临时目录写入 `paper.tex`、`references.bib` 与 `manifest.json` |
| `python3 code/main.py` (55) | 打印评审循环结果与逐轮轨迹 |
| `python3 code/main.py` (56) | 打印 `stop_reason`、论文触发事件与分支统计 |
| `python3 code/main.py` (57) | 打印最优分支、评审状态与论文章节 |

## 代码中的核心调用
type: task-table
span: 2
from: phases/19-capstone-projects/54-paper-writer/code/main.py, phases/19-capstone-projects/55-critic-loop/code/main.py, phases/19-capstone-projects/56-iteration-scheduler/code/main.py, phases/19-capstone-projects/57-end-to-end-research-demo/code/main.py

| 任务 | 代码 |
|---|---|
| 从实验输出生成图表 | `figs = read_experiment_manifest(experiments, out_dir)` |
| 仅渲染 LaTeX 文本 | `render_latex(paper)` |
| 填充正文并写入三文件 | `manifest = PaperWriter(prose=prose).write(paper, out_dir)` |
| 构造评审与修订器配对 | `critic, reviser = make_deterministic_critic_pair()` |
| 迭代改进草稿 | `CriticLoop(critic=critic, reviser=reviser, max_rounds=6, target_score=8.0)` |
| 模拟确定性实验运行器 | `make_deterministic_runner(base_rewards, noise=0.04, delay_ms=2.0, seed=seed)` |
| 调度并等待实验完成 | `report = await sched.run(seed)` |
| 择优并提升为完整论文 | `pick_best_branch(sched_report)`，再调 `mini_to_full_paper(critic_result.paper, branch)` |

## 声明论文骨架结构
type: annotated-code
lang: python
from: phases/19-capstone-projects/54-paper-writer/code/main.py, phases/19-capstone-projects/54-paper-writer/docs/en.md

```python
paper = Paper(
    title="<title>", authors=["Lab Bot"], abstract="<abstract>",
    sections=[
        Section(id="method", title="Method", cites=["jones2021"],
                figure_refs=[figs[0].id]),     # 生成标签 sec:method
    ],
    figures=figs,                              # 生成标签 fig:<id>
    bibliography=[
        BibEntry(key="jones2021", entry_type="article",
                 fields={"title": "On loops", "author": "Jones", "year": "2021"}),
    ],
)
prose = MockProseGenerator(outlines={"method": "<outline>"})
writer = PaperWriter(prose=prose)              # 在写文件前先跑全部校验门禁
```

## 运行 UCB 调度器
type: annotated-code
lang: python
from: phases/19-capstone-projects/56-iteration-scheduler/code/main.py

```python
seed = [Hypothesis(id="h-a-1", branch="branch-a"),
        Hypothesis(id="h-b-1", branch="branch-b")]
runner = make_deterministic_runner(
    base_rewards={"branch-a": 0.85, "branch-b": 0.55},
    seed=7, delay_ms=2.0,
)                                              # 奖励等于基准值加 N(0, noise)
sched = IterationScheduler(
    runner=runner, slots=3, max_experiments=20,
    paper_threshold=0.7, prune_floor=0.25, prune_after_runs=3,
    expander=deterministic_expander,           # 高奖励时派生两个后续假设
)
report = asyncio.run(sched.run(seed))          # 返回 SchedulerReport
report.to_dict()                               # 包含 stop_reason、paper_triggers
```

## 评审轮次与停止规则
type: flow
from: phases/19-capstone-projects/55-critic-loop/docs/en.md, phases/19-capstone-projects/55-critic-loop/code/main.py

1. **Critic**: 按清晰度、新颖度、证据、方法论与相关工作五个维度打 0 到 10 分。
2. **Critic**: 对低于 8.0 的每个维度生成一条改进建议。
3. **Harness**: 五项全部达到或超过 `target_score` 时以 `target` 终止。
4. **Harness**: 连续 2 轮平均提升不超过 `plateau_epsilon` 时以 `plateau` 终止。
5. **Reviser**: 逐条执行修改，如 `expand-body` 或 `add-method-section`。
6. **Harness**: 达到 `max_rounds` 后状态记为 stopped，原因为 `budget`。
7. **优先级**: `target` 优先于 `plateau`，`plateau` 优先于 `budget`。

## 公式与评分规则
type: concepts
from: phases/19-capstone-projects/56-iteration-scheduler/docs/en.md, phases/19-capstone-projects/56-iteration-scheduler/code/main.py, phases/19-capstone-projects/55-critic-loop/code/main.py, phases/19-capstone-projects/57-end-to-end-research-demo/code/main.py

- **UCB1**: 平均奖励 + `c * sqrt(ln(total_runs) / runs)`。
- **未试分支**: `ucb_score` 返回 `float("inf")`，保证优先执行。
- **剪枝**: 在尝试 `prune_after_runs` 次后均值仍低于 `prune_floor` 则剪除。
- **论文触发**: 分支均值达到或超过 `paper_threshold`，每条分支至多触发一次。
- **清晰度**: `min(10.0, 3.0 + avg_body / 50.0)`。
- **证据度**: `min(10.0, 2.0 + 2.0 * fig_refs + 1.5 * cites)`。
- **新颖度**: `originality_tag` 为 high 时 9.0、medium 时 6.0、low 时 3.0。
- **演示原创度**: 奖励达到 0.8 及以上为 high，达到 0.6 及以上为 medium。

## 循环默认值
type: defaults
from: phases/19-capstone-projects/55-critic-loop/code/main.py, phases/19-capstone-projects/55-critic-loop/docs/en.md, phases/19-capstone-projects/56-iteration-scheduler/code/main.py, phases/19-capstone-projects/56-iteration-scheduler/docs/en.md

| 参数 | 默认值 | 说明 |
|---|---|---|
| `max_rounds` | 5 | 评审预算上限；低于 1 抛 ValueError |
| `target_score` | 8.0 | 要求每个维度达标，而非仅看均分 |
| `plateau_epsilon` | 0.1 | `plateau_window` 设为 2 轮 |
| `slots` | 3 | 并行 asyncio 任务槽位数 |
| `max_experiments` | 50 | `max_seconds` 为 30.0 |
| `exploration_c` | sqrt(2) | UCB 探索权重 |
| `paper_threshold` | 0.7 | 达到即触发 `paper.trigger` |
| `prune_floor` | 0.2 | 至少尝试 `prune_after_runs` 3 次后判断 |

## 错误与修复
type: troubleshooting
from: phases/19-capstone-projects/54-paper-writer/code/main.py, phases/19-capstone-projects/55-critic-loop/docs/en.md, phases/19-capstone-projects/56-iteration-scheduler/code/main.py, phases/19-capstone-projects/57-end-to-end-research-demo/code/main.py, phases/19-capstone-projects/57-end-to-end-research-demo/docs/en.md

| 现象 | 原因 | 修复方式 |
|---|---|---|
| `PaperValidationError`: 引用未知文献键 | 章节引用在 `bibliography` 中不存在 | 先将文献条目加入 `bibliography` |
| `PaperValidationError`: 引用未知图表 ID | `figure_refs` 指向缺失图表 | 先添加对应图表对象 |
| `NoTriggerError` | 没有分支达到 `paper_threshold` | 对照阈值检查各分支奖励分布 |
| 连续五轮分数持平并以 budget 结束 | 修改建议未能实际提高评分 | 修复评审与修订逻辑，而非草稿 |
| 分支再也未被调度 | 该分支已被剪枝 | 检查 `prune_floor` 与 `prune_after_runs` |
| 轨迹事件类型异常 | 运行器任务抛出异常 | 查看轨迹中保存的异常 `repr` 信息 |

## 常见问题
type: qa
span: 2
from: phases/19-capstone-projects/54-paper-writer/docs/en.md, phases/19-capstone-projects/55-critic-loop/docs/en.md, phases/19-capstone-projects/56-iteration-scheduler/docs/en.md, phases/19-capstone-projects/57-end-to-end-research-demo/docs/en.md

- **为何要先定义骨架?** 校验门禁会在生成任何正文前检查图表、引用与章节完整性。
- **评审器实际读取什么输入?** 读取 `manifest.json`，并不直接解析 LaTeX 源码。
- **为何选用 UCB?** 纯贪心从不探索，均匀采样从不利用。
- **为何直接导入而非复制代码?** 综合演示通过调整 `sys.path` 复用了前几课模块。
