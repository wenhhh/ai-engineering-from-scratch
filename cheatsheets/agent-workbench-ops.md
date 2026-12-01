---
id: agent-workbench-ops
title: 仓库记忆、初始化脚本与会话交接
code: RM
subtitle: 动笔改代码前先框定任务，在模式校验文件中持久化状态，启动前探测环境，会话结束时生成交接包。
hue: 30
sources: phases/14-agent-engineering/34-repo-memory-and-state, phases/14-agent-engineering/35-initialization-scripts, phases/14-agent-engineering/40-multi-session-handoff, phases/14-agent-engineering/41-workbench-for-real-repos, phases/14-agent-engineering/43-frame-the-task-before-code
source_hash: 02eda89dcde22cea
---

## 单次工作台会话流程
type: flow
from: phases/14-agent-engineering/41-workbench-for-real-repos/docs/en.md, phases/14-agent-engineering/43-frame-the-task-before-code/docs/en.md, phases/14-agent-engineering/35-initialization-scripts/docs/en.md, phases/14-agent-engineering/40-multi-session-handoff/docs/en.md

1. **任务框定**: 修改任何文件前先写清目标、事实、路径、验收标准与未知项。
2. **初始化脚本**: 探测工作台环境；任一项失败则立即中止并上抛给人工。
3. **读取状态**: 加载范围契约与 `agent_state.json`。
4. **编辑代码**: 仅修改范围允许内的文件。
5. **验收证明**: 通过反馈运行器执行验收命令。
6. **门禁裁决**: 先运行验证门禁，再交由审阅者复核。
7. **清理现场**: `clean_state.json` 中必须为空列表。
8. **完成交接**: 生成 `handoff.md` 与 `handoff.json`。

## 常用命令
type: command-table
span: 2
from: phases/14-agent-engineering/34-repo-memory-and-state/docs/en.md, phases/14-agent-engineering/35-initialization-scripts/code/main.py, phases/14-agent-engineering/40-multi-session-handoff/docs/en.md, phases/14-agent-engineering/41-workbench-for-real-repos/docs/en.md, phases/14-agent-engineering/43-frame-the-task-before-code/docs/en.md, phases/14-agent-engineering/43-frame-the-task-before-code/code/main.py

| 命令 | 作用 |
|---|---|
| `python3 code/main.py` | 运行单课示例；每课将输出文件写入脚本同级目录 |
| 第 34 课 `python3 code/main.py` | 生成 `workdir/agent_state.json` 与 `workdir/task_board.json` |
| `python3 code/main.py --no-cache` | 第 35 课：忽略 `prereqs.lock` 并重跑全部探针 |
| `python3 code/main.py --write-lkg` | 第 35 课：将当前 HEAD 标记为最近已知良好基线 |
| `git diff --name-only <baseline> HEAD` | `lkg_diff` 探针底层执行的命令 |
| 第 40 课 `python3 code/main.py` | 生成 `handoff.md` 与 `handoff.json` |
| `python3 -m unittest discover code/tests -v` | 第 43 课：测试任务框架校验器 |
| `python3 -m unittest tests.test_accounts` | 示例任务框定的验收命令 |

## 模式优先的状态管理
type: annotated-code
lang: python
from: phases/14-agent-engineering/34-repo-memory-and-state/code/main.py

```python
"required": ["schema_version", "active_task_id", "touched_files", "next_action"]
"active_task_id": {"type": ["string", "null"], "pattern": r"^(T-\d{3,}|)$"}
"status": {"enum": ["todo", "in_progress", "done", "blocked"]}
mgr = StateManager(state_path, STATE_SCHEMA)
state = mgr.load()                          # 先读取再校验模式
mgr.commit(state)                           # 先校验再原子写入
fd, tmp_name = tempfile.mkstemp(prefix=path.name + ".", dir=path.parent)
os.fsync(fh.fileno())                       # 先刷盘落盘
os.replace(tmp_name, path)                  # 原子重命名替换
```

## 初始化探针
type: concepts
from: phases/14-agent-engineering/35-initialization-scripts/code/main.py, phases/14-agent-engineering/35-initialization-scripts/docs/en.md

- **`probe_runtime`**: Python 版本低于 `REQUIRED_PYTHON` 时失败。
- **`probe_dependencies`**: 对每个依赖调用 `importlib.util.find_spec`。
- **`probe_test_command`**: 对测试命令调用 `shutil.which` 检查可执行性。
- **`probe_env`**: 缺少必需环境变量时失败。
- **`probe_state_freshness`**: 状态文件过期或缺失时发出告警。
- **`probe_lkg_diff`**: 改动文件数超出预算时失败。
- **Probe 返回格式**: 返回三元组 `(name, status, detail)`。
- **报告产物**: 输出 `init_report.json`；任一探针失败则以退出码 1 结束。

## 默认值与关键数字
type: defaults
from: phases/14-agent-engineering/35-initialization-scripts/code/main.py, phases/14-agent-engineering/34-repo-memory-and-state/code/main.py, phases/14-agent-engineering/40-multi-session-handoff/code/main.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| `REQUIRED_PYTHON` | (3, 10) | 运行时探针最低版本要求 |
| `STATE_FRESHNESS_SECONDS` | 24 * 60 * 60 | 状态超过该时长触发告警 |
| `LOCK_TTL_SECONDS` | 24 * 60 * 60 | 锁未过期时跳过探针检查 |
| `PROBE_BUDGET_SECONDS` | 3.0 | 单探针耗时超限则降级为告警 |
| `LKG_FILE_DIFF_BUDGET` | 50 | 变更文件数超出即判失败 |
| `schema_version` | 1 | 唯一允许的枚举版本号 |
| `TAIL_K` | 5 | 交接包保留的最近反馈记录条数 |
| 审阅总分阈值 | 7 | 低于该值时交接包附加告警 |

## 交接包的七个关键字段
type: concepts
from: phases/14-agent-engineering/40-multi-session-handoff/docs/en.md, phases/14-agent-engineering/40-multi-session-handoff/code/main.py

- **`summary`**: 用一段话概括已完成的工作。
- **`changed_files`**: 改动文件变更清单概览。
- **`commands_run`**: 实际执行过的命令列表。
- **`failed_attempts`**: 尝试过但失败的方案及原因。
- **`open_risks`**: 可能影响下一会话的未决风险及严重级别。
- **`next_action`**: 下一步具体行动，是最核心的承重字段。
- **`verdict_pointer`**: 指向 `outputs/verification/<task_id>.json` 与审阅结果。
- **`feedback_tail`**: 最近 `TAIL_K` 条记录及全部非零退出码执行记录。

## 纯提示词 vs 工作台引导
type: comparison
from: phases/14-agent-engineering/41-workbench-for-real-repos/code/main.py, phases/14-agent-engineering/41-workbench-for-real-repos/docs/en.md

| 结果指标 | 纯提示词 | 工作台引导 |
|---|---|---|
| `tests_actually_run` | False | True |
| `acceptance_met` | False | True |
| `files_outside_scope` | 2 | 0 |
| `handoff_quality` | missing | full packet |
| `reviewer_total` | 3 | 9 |
| 执行步骤 | 读代码、修改、声称完成 | 8 步闭环，从初始化到交接 |

## 任务框定（Task Frame）
type: annotated-code
lang: python
from: phases/14-agent-engineering/43-frame-the-task-before-code/code/main.py, phases/14-agent-engineering/43-frame-the-task-before-code/docs/en.md

```python
frame = TaskFrame(
    goal="Prevent duplicate email addresses during signup",
    allowed_paths=["app/accounts.py", "tests/test_accounts.py"],
    forbidden_paths=["migrations/**", "deploy/**"],
    acceptance=["python3 -m unittest tests.test_accounts"],
    facts=[RepositoryFact("Duplicate errors use status 409",
                          "tests/test_accounts.py:44")],  # 事实凭证
    unknowns=["Whether email comparison is case-insensitive"])
issues = validate(frame)          # 返回空列表表示 READY
render(frame)                     # 输出 Markdown，状态 READY 或 BLOCKED
```

## 未知项的四类划分
type: concepts
from: phases/14-agent-engineering/43-frame-the-task-before-code/docs/en.md

- **可发现（Discoverable）**: 仓库代码或运行系统即可给出答案，继续推进。
- **可自决（Decidable）**: 任务契约已授权智能体自行决定，继续推进。
- **需人工（Human）**: 会改变产品行为、成本、风险或公开兼容性，暂停等待确认。
- **延后（Deferred）**: 超出当前切片范围，列入非目标清单（non-goals）。

## 故障排查
type: troubleshooting
span: 2
from: phases/14-agent-engineering/34-repo-memory-and-state/docs/en.md, phases/14-agent-engineering/34-repo-memory-and-state/code/main.py, phases/14-agent-engineering/35-initialization-scripts/docs/en.md, phases/14-agent-engineering/35-initialization-scripts/code/main.py, phases/14-agent-engineering/40-multi-session-handoff/code/main.py, phases/14-agent-engineering/43-frame-the-task-before-code/code/main.py

| 症状 | 原因 | 修复 |
|---|---|---|
| 下一会话重复做已完成的工作 | 状态只留在对话里而非仓库中 | 将状态写入仓库内带模式校验的 JSON |
| 恢复会话时读到损坏的状态文件 | 使用 `write_text()` 且吞掉了异常 | 改用 `atomic_write`：`mkstemp`、`fsync`、`os.replace` |
| `T-bogus` 报错 `does not match` | 任务 ID 违反正则约束 | 使用形如 T-001 的标准 ID |
| 报 `init failed; refuse to launch agent` | 至少一项探针状态为 fail | 先修复失败探针，不要强行启动智能体 |
| `lkg_diff` 失败且变更文件超预算 | 自上次良好基线以来修改超 50 个文件 | 由人工核准后执行 `--write-lkg` 更新基线 |
| 探针通过但带 `slow:` 告警 | 探针耗时超过 3 秒预算 | 移出初始化阶段或缓存其检查结果 |
| 报 `no next_action recorded; needs human` | 状态缺少 `next_action` | 交接前务必设置 `next_action` |
| 任务框架显示 `Status: BLOCKED` | `validate` 检出阻塞问题 | 逐条修复 Blocking issues 下的清单项 |

## 常见问题
type: qa
from: phases/14-agent-engineering/34-repo-memory-and-state/docs/en.md, phases/14-agent-engineering/35-initialization-scripts/docs/en.md, phases/14-agent-engineering/40-multi-session-handoff/docs/en.md, phases/14-agent-engineering/43-frame-the-task-before-code/docs/en.md

- **仓库记忆里应该存什么？** 三个月后在 CI 重跑时依然有用的数据。
- **连续运行两次初始化脚本会怎样？** 第二次基本是空操作，仅刷新时间戳。
- **没有 `next_action` 的交接文档算什么？** 那只是一份状态汇报，不是有效的会话交接。
- **`handoff.md` 与 `handoff.json` 不一致时听谁的？** 以 JSON 为准。
- **什么时候停止继续通读仓库？** 当每项决策都有证据支撑、已委派或归为待决未知项时。
- **什么时候开始收尾并交接？** 在上下文预算用到 50-75% 时，而不是拖到 95%。

## 实用提示
type: tips
from: phases/14-agent-engineering/34-repo-memory-and-state/docs/en.md, phases/14-agent-engineering/40-multi-session-handoff/docs/en.md, phases/14-agent-engineering/43-frame-the-task-before-code/docs/en.md, phases/14-agent-engineering/35-initialization-scripts/docs/en.md

- 不要把大型产出物塞进 `agent_state.json`，只记录文件路径。
- 执行工具前先把每次工具调用 ID 写入 `pending_calls.jsonl`。
- 每次变更追加到 `state.events.jsonl`，同时生成快照 `state.json`。
- 每个分支与主题仅维护一份活跃的交接文件。
- 每条仓库事实都要附带凭证：具体文件路径与行号。
- 初始化脚本严禁联网，也不得包含任何 LLM 调用。
