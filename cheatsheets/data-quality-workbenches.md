---
id: data-quality-workbenches
title: 数据质量与数据集门禁
code: DQ
subtitle: 使用随机种子加载切分数据、修复 CSV 单元格、按契约门禁校验行记录、审计数据泄漏并演练迁移。
hue: 30
sources: phases/00-setup-and-tooling/09-data-management, projects/csv-repair-workbench, projects/csv-sql-question-workbench, projects/dataset-contract-gate, projects/dataset-split-auditor, projects/database-migration-rehearsal
source_hash: 6c2b1ac3adce3387
---

## 各门禁工具的核心产物
type: comparison
span: 2
from: projects/csv-repair-workbench/README.md, projects/csv-repair-workbench/API.md, projects/dataset-contract-gate/README.md, projects/dataset-contract-gate/API.md, projects/dataset-split-auditor/README.md, projects/database-migration-rehearsal/README.md, projects/database-migration-rehearsal/API.md

| 对比维度 | CSV 修复台 | 契约门禁 | 切分审计器 | 迁移演练 |
|---|---|---|---|---|
| 核心产物 | 清洗后的表格与修复配方 | 放行行与隔离区行 | 逐条记录的泄漏审计报告 | 演练回执单 |
| 输入内容 | csv 文本、别名、date_columns | JSONL 数据与 contract.json | {train,test} 或 {records} | 数据库、迁移脚本、回滚脚本与不变量 |
| 输出文件 | cleaned.csv、recipe.json | accepted.jsonl、quarantine.jsonl | split-audit.json | rehearsal.json、schema-diff.json |
| 通过信号 | 无待人工确认单元格 | `passed` 为 true | `usable` 为 true | `release_ready` 为 true |
| 门禁退出码 | 失败时返回非零 | 规则违规 exit 1，输入错误 exit 2 | 不可用时 exit 2 | 失败时返回非零 |
| 适用局限 | 仅支持斜杠与 ISO 日期 | 不检验业务语义真实性 | 仅抓精确重复，不含语义改写 | 属 SQLite 策略隔离而非 OS 级隔离 |

## 运行与评分命令
type: command-table
span: 2
from: projects/csv-repair-workbench/README.md, projects/csv-sql-question-workbench/README.md, projects/dataset-contract-gate/README.md, projects/dataset-split-auditor/README.md, projects/database-migration-rehearsal/README.md, phases/00-setup-and-tooling/09-data-management/docs/en.md

| 命令 | 作用 |
|---|---|
| `python3 scripts/project_test.py <project> --init <workspace>` | 初始化练习工作区；首次运行测试会失败 |
| `python3 scripts/project_test.py <project> --all --solution --strict` | 校验参考答案实现 |
| `python3 cli.py samples/input.json --output demo-output` | 运行 CSV 修复或数据库迁移演练 |
| `python3 cli.py sample.csv --question "sum units by region" --output output/report.html` | 回答 CSV 提问并输出审计回执 |
| `python3 cli.py samples/input.jsonl --contract samples/contract.json --output demo-output` | 将数据拆分写入放行集与隔离区 |
| `python3 cli.py samples/input.json --output split-audit.json --html split-audit.html` | 审计训练集与测试集切分 |
| `python3 cli.py --train train.jsonl --test test.jsonl --check --output split-audit.json` | 在 CI 中审计 JSONL 分区文件 |
| `python code/data_utils.py` | 加载、转换、切分数据并生成指纹 |

## 只读 CSV 问答流程
type: architecture
from: projects/csv-sql-question-workbench/solution/main.py, projects/csv-sql-question-workbench/solution/cli.py, projects/csv-sql-question-workbench/README.md

```arch
node | csv | 1,1 | sample.csv | UTF-8，小于 2 MB | store
node | load | 2,1 | load_csv | 按列推断 REAL 或 TEXT | process
node | plan | 3,1 | plan_question | 轻量提问语法解析 | process
node | model | 3,2 | --model | 根据模式生成 SQL | model
node | run | 4,1 | run_query | 授权器、query_only、步数预算 | process
node | out | 4,2 | report.html | 附带 .json 回执 | client
edge | csv | load |
edge | load | plan | 提问
edge | load | model | 模式
edge | plan | run | SQL
edge | model | run | SQL
edge | run | out | sha256 与 SQL
```

## 数据库迁移演练步骤
type: flow
from: projects/database-migration-rehearsal/API.md, projects/database-migration-rehearsal/solution/main.py, projects/database-migration-rehearsal/README.md

1. **快照（snapshot）**：以只读模式打开源库，并将其备份至内存数据库中。
2. **快照（snapshot）**：记录表结构、各表行数、行内容 SHA-256 哈希与自增序列。
3. **演练（rehearse）**：仅对内存副本执行迁移脚本。
4. **演练（rehearse）**：禁止 ATTACH、DETACH、PRAGMA、虚拟表与文件函数。
5. **回滚测试（test_rollback）**：在一次性内存副本上依次执行迁移与回滚。
6. **可逆性校验（reversible）**：全过程零错误且还原后的快照与演练前完全一致。
7. **回执生成（receipt）**：逐项核验不变量；`release_ready` 要求所有不变量与回滚同时通过。

## 使用固定种子切分数据集
type: annotated-code
lang: python
from: phases/00-setup-and-tooling/09-data-management/docs/en.md

```python
dataset = load_dataset("stanfordnlp/imdb", split="train")
split = dataset.train_test_split(test_size=0.2, seed=42)
train_val = split["train"].train_test_split(test_size=0.125, seed=42)
train_ds = train_val["train"]                # 占总行数的 70%
val_ds = train_val["test"]                   # 占 10%
test_ds = split["test"]                      # 占 20%
dataset.to_parquet("imdb_train.parquet")     # 首选存储格式
load_dataset("wikimedia/wikipedia", "20231101.en", split="train", streaming=True)
```

## 项目核心函数
type: task-table
from: projects/csv-repair-workbench/API.md, projects/dataset-contract-gate/API.md, projects/dataset-split-auditor/API.md, projects/database-migration-rehearsal/API.md, projects/csv-sql-question-workbench/solution/main.py

| 任务 | 代码 |
|---|---|
| 分析 CSV 各列画像 | `profile(text)` |
| 预览单元格修改计划 | `preview(table, recipe)` |
| 应用已审核修复 | `repair(table, recipe, decisions=None)` |
| 检查单条记录问题 | `row_issues(row, contract)` |
| 查找重复记录分组 | `duplicate_rows(rows, contract)` |
| 审计两个切分分区 | `audit(train, test)` |
| 按分组哈希切分 | `split_groups(records, test_fraction=0.2, seed='course')` |
| 执行有界只读查询 | `run_query(data, sql, max_rows=100, max_steps=100000)` |

## 大文件版本管理
type: command-table
from: phases/00-setup-and-tooling/09-data-management/docs/en.md

| 命令 | 作用 |
|---|---|
| `git lfs track "*.safetensors"` | 使用指针跟踪文件，大文件存放在 Git 之外 |
| `dvc add data/training_set.parquet` | 生成轻量的 `.dvc` 指针元数据文件 |
| `dvc remote add -d myremote s3://my-bucket/dvc-store` | 配置 DVC 远程对象存储 |
| `dvc push` | 将受管数据上传至远程仓库 |
| `snapshot_download("sentence-transformers/all-MiniLM-L6-v2")` | 缓存完整的模型仓库 |

## 默认值与限制
type: defaults
from: projects/csv-sql-question-workbench/solution/main.py, projects/csv-sql-question-workbench/solution/cli.py, projects/dataset-split-auditor/solution/cli.py, projects/dataset-contract-gate/solution/main.py, projects/database-migration-rehearsal/README.md, phases/00-setup-and-tooling/09-data-management/docs/en.md, phases/00-setup-and-tooling/09-data-management/code/data_utils.py

| 配置项 | 默认值 | 说明 |
|---|---|---|
| `--limit` | 100 | 默认返回行数，最高不超过 1000 |
| `max_steps` | 100000 | SQLite 指令步数预算 |
| `load_csv` 行数 | 10000 | 文件小于 2 MB，最多 50 列 |
| `--seed` | course | `--split` 使用的分组哈希种子 |
| 契约校验行数 | 100000 | API 单次输入上限 |
| SQL 超时期限 | two-second | 限制单条语句执行时间，不含备份 |
| `make_splits` 种子 | 42 | 训练集 0.8，验证集 0.1 |
| 本地存储上限 | 10 GB | 超过该规模改用云存储 |

## 报错与处理方式
type: troubleshooting
from: projects/csv-repair-workbench/solution/main.py, projects/csv-sql-question-workbench/solution/main.py, projects/dataset-contract-gate/README.md, projects/dataset-split-auditor/README.md, projects/database-migration-rehearsal/API.md

| 现象 | 原因 | 处理方式 |
|---|---|---|
| 报错 `"ragged row"` | 某一行列数与表头不一致 | 修正源数据中的异常行 |
| 待确认 `"ambiguous date"` | 日期两部分均小于等于 12 且互不相同 | 在人工决策中指定标准 ISO 日期 |
| 报错 `"stale review"` | 审核后表格或配方发生变化 | 重新生成并审核新的预览结果 |
| 报错 `"Query rejected: "` | SQL 越出了只读安全边界 | 仅编写针对 `data` 表的单条 SELECT |
| 报错 `"Aggregate column must contain finite numeric values"` | 被聚合列类型为 TEXT | 改对 REAL 数值列执行聚合 |
| 契约 `--check` 退出码为 1 | 存在进入隔离区的异常行 | 查看 review.html 并独立决策这些行 |
| 切分审计 `usable` 为 false | 存在内容重复或同组跨集泄漏 | 使用 `--split` 按分组进行重新切分 |
| `release_ready` 为 false | 回滚未做到精确还原 | 编写能完整还原数据的回滚 SQL |

## 代码中的核心规则
type: concepts
from: projects/csv-repair-workbench/API.md, projects/dataset-contract-gate/API.md, projects/dataset-split-auditor/solution/main.py, phases/00-setup-and-tooling/09-data-management/docs/en.md

- **配方执行顺序**：每列依次执行去空白（trim）、别名映射（alias）与日期标准化（date）。
- **变更明细**：每条变更记录精确标注行号、列名、修改前与修改后值。
- **不做隐式强转**：布尔值 true 在整数与数值校验中一律判定失败。
- **全量报告重复行**：所有冲突成员行都会被报告，包括首次出现的那一行。
- **门禁放行标准**：仅当无任何隔离行且无数据集级问题时才判定通过。
- **文本指纹计算**：先做 NFKC 规范化、casefold 与空白折叠，再计算 SHA-256。
- **分组哈希切分**：将种子与分组 ID 的 SHA-256 除以 `2**256`，小于比例阈值即划入测试集。
- **数据格式选择**：落盘存储用 Parquet，内存处理用 Arrow，跨系统交换用 CSV 与 JSON。

## 常见问答
type: qa
from: projects/dataset-split-auditor/README.md, projects/database-migration-rehearsal/API.md, projects/dataset-contract-gate/API.md, projects/csv-sql-question-workbench/README.md, phases/00-setup-and-tooling/09-data-management/docs/en.md

- **文本规范化能查出语义改写重复吗？** 不能。它仅能捕获规范化后完全一致的副本。
- **迁移演练会修改源数据库吗？** 不会。源数据库全程不以可写模式打开。
- **模型生成的 SQL 可以任意执行吗？** 不行。SQLite 授权器始终严格控制实际执行权限。
- **能直接把隔离区里的行全删了吗？** 不行。分区输出是问题证据，而非直接丢弃数据的许可。
- **为什么要固定随机种子？** 相同的随机种子可确保每次跑出完全一致的数据切分结果。

## 实用建议
type: tips
from: projects/csv-repair-workbench/README.md, projects/dataset-contract-gate/API.md, projects/dataset-split-auditor/README.md, phases/00-setup-and-tooling/09-data-management/docs/en.md

- 使用 `--recipe recipe.json` 可在另一张结构相同的表上重放修复配方。
- 下游消费程序使用 `csv.DictReader` 读取清洗后的 cleaned.csv。
- 务必等待门禁命令完整退出后再读取其产物文件。
- 将输入数据保存在输出目录旁，方便他人复现结果。
- 用 `.gitignore` 将模型权重排除在 Git 之外，借助 DVC 复现实验。
