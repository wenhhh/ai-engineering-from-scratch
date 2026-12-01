# Evidence: cheatsheets/agent-workbench-ops.md

缩写: L34 = phases/14-agent-engineering/34-repo-memory-and-state, L35 = phases/14-agent-engineering/35-initialization-scripts, L40 = phases/14-agent-engineering/40-multi-session-handoff, L41 = phases/14-agent-engineering/41-workbench-for-real-repos, L43 = phases/14-agent-engineering/43-frame-the-task-before-code. d = docs/en.md, c = code/main.py.

## 单次工作台会话流程 (flow, 8 steps)
1. 修改前先框定目标、事实、路径、验收与未知项: L43/d:12-14, 27-36, 103-110
2. 运行初始化脚本，失败即响亮报错中止: L41/d:57, L35/d:32, 49
3. 读取范围契约与状态文件: L41/d:58-59
4. 仅修改范围允许的文件: L41/d:60
5. 通过反馈运行器执行验收: L41/d:61
6. 先验证门禁再交审阅者: L41/d:62-63
7. clean_state.json 为空列表是前提条件: L40/d:65, 75
8. 生成 handoff.md 与 handoff.json: L41/d:64, L40/d:31, 55

## 常用命令 (command-table, 8 rows)
- python3 code/main.py 将输出写在脚本同目录: L34/d:83, L40/d:88, 93, L41/d:82, 87, L43/d:90, 95
- 第 34 课写入 workdir/agent_state.json 与 workdir/task_board.json: L34/d:86
- --no-cache 忽略 prereqs.lock: L35/c:190
- --write-lkg 将 HEAD 固定为最近已知良好基线: L35/c:191
- git diff --name-only baseline HEAD: L35/c:126
- 第 40 课生成 handoff.md 与 handoff.json: L40/d:88, 96
- python3 -m unittest discover code/tests -v: L43/d:96
- python3 -m unittest tests.test_accounts: L43/c:70

## 模式优先的状态管理 (annotated-code, 9 lines)
- required 必填键: L34/c:27
- active_task_id 类型与正则: L34/c:30
- status 枚举 todo、in_progress、done、blocked: L34/c:50
- StateManager(state_path, STATE_SCHEMA): L34/c:138
- load 先读取再校验: L34/c:118-121
- commit 先校验再 atomic_write: L34/c:123-125
- 在目标目录下创建 tempfile.mkstemp: L34/c:101
- os.fsync: L34/c:106
- os.replace 原子重命名: L34/c:107, L34/d:92

## 初始化探针 (concepts, 8)
- probe_runtime 对比 REQUIRED_PYTHON: L35/c:66-70
- probe_dependencies 调用 importlib.util.find_spec: L35/c:74-78
- probe_test_command 调用 shutil.which: L35/c:82-85
- probe_env 检查缺失环境变量: L35/c:89-93
- probe_state_freshness 过期或缺失时告警: L35/c:97-104
- probe_lkg_diff 超预算时失败: L35/c:108, 134-135
- 探针返回 (name, status, detail): L35/d:68, 115
- init_report.json，失败时退出 1: L35/c:216, 222-224

## 默认值与关键数字 (defaults, 8)
- REQUIRED_PYTHON (3, 10): L35/c:32
- STATE_FRESHNESS_SECONDS 24 * 60 * 60，超时告警: L35/c:36, 101-103
- LOCK_TTL_SECONDS 24 * 60 * 60，锁有效时跳过探针: L35/c:37, 206-208
- PROBE_BUDGET_SECONDS 3.0，慢速通过转为告警: L35/c:38, 58-60
- LKG_FILE_DIFF_BUDGET 50: L35/c:39, 134
- schema_version 枚举 [1]: L34/c:29
- TAIL_K 5: L40/c:16, 43
- 审阅总分低于 7 附加风险告警: L40/c:68-69

## 交接包的七个关键字段 (concepts, 8)
- summary 概括已完成工作: L40/d:39, L40/c:32
- changed_files 改动文件概览: L40/d:40, L40/c:33
- commands_run 实际执行的命令: L40/d:41, L40/c:34
- failed_attempts 失败尝试及原因: L40/d:42, L40/c:35
- open_risks 影响后续会话的风险及严重性: L40/d:43, L40/c:36
- next_action 为核心承重字段: L40/d:44, 47
- verdict_pointer outputs/verification/<task_id>.json 与审阅: L40/d:45, L40/c:87-90
- feedback_tail 最近 K 条加全部非零退出: L40/c:39, 42-53, L40/d:59

## 纯提示词 vs 工作台引导 (comparison, 6 rows)
- tests_actually_run False / True: L41/c:57, 70
- acceptance_met False / True: L41/c:58, 71
- files_outside_scope 2 / 0: L41/c:48, 54, 59, 67, 72
- handoff_quality missing / full packet: L41/c:60, 73
- reviewer_total 3 / 9: L41/c:61, 74
- 步骤：读改声称完成 vs 8 步闭环: L41/d:50-64

## 任务框定（Task Frame） (annotated-code, 11 lines)
- TaskFrame 示例 goal、allowed_paths、forbidden_paths、acceptance: L43/c:65-70
- RepositoryFact 附 tests/test_accounts.py 第 44 行凭证: L43/c:73, L43/d:38
- unknowns 大小写敏感问题: L43/c:75
- validate 返回问题列表，空表示 READY: L43/c:27-43, 48
- render 输出 Status READY 或 BLOCKED: L43/c:46-49

## 未知项的四类划分 (concepts, 4)
- 可发现：仓库或运行系统可作答: L43/d:69
- 可自决：任务契约授权智能体决定: L43/d:70
- 需人工：涉及产品行为、成本、风险或公开兼容性: L43/d:71
- 延后：超出本切片范围，入非目标清单: L43/d:72
- 可发现与已授权项继续推进，人工项暂停: L43/d:74

## 故障排查 (troubleshooting, 8)
- 下一会话重做已完成工作，仓库记忆方案: L34/d:19-21
- write_text() 静默吞异常改用 mkstemp、fsync、os.replace: L34/d:92
- T-bogus 被正则拒绝: L34/c:30, 82, 170-175. T-001 格式: L34/c:151
- init failed; refuse to launch agent: L35/c:222-224, L35/d:49
- lkg_diff 超 50 个文件需人工确认基线: L35/d:83, L35/c:134-135, --write-lkg: L35/c:191
- 慢探针转告警及 3 秒阈值: L35/c:58-60, L35/d:87
- no next_action recorded; needs human: L40/c:74
- Status BLOCKED 及 Blocking issues: L43/c:48, 59-61

## 常见问题 (qa, 6)
- 三个月后 CI 重跑仍有价值的数据: L34/d:45
- 第二次初始化除时间戳外为空操作: L35/d:53
- 无 next_action 的交接只是状态汇报: L40/d:47
- 分歧时以 JSON 为准: L40/d:55
- 每项决策均有依据、委派或归入未知项即停止探索: L43/d:61
- 在 50-75% 上下文时收尾而非 95%: L40/d:108

## 实用提示 (tips, 6)
- 大产物不进 agent_state.json，只存路径: L34/d:96
- 执行前先将调用 ID 写入 pending_calls.jsonl: L34/d:94
- 变更追加到 state.events.jsonl 并快照到 state.json: L34/d:98
- 每分支每主题保持一份活跃交接: L40/d:106
- 事实需附带路径和行号凭证: L43/d:38
- 初始化不联网、不调用 LLM: L35/d:87
