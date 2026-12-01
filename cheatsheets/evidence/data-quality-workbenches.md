# Evidence: cheatsheets/data-quality-workbenches.md

缩写: L09 = phases/00-setup-and-tooling/09-data-management (d = docs/en.md, u = code/data_utils.py). CR = projects/csv-repair-workbench, CQ = projects/csv-sql-question-workbench, CG = projects/dataset-contract-gate, SA = projects/dataset-split-auditor, MR = projects/database-migration-rehearsal. s = solution.

## 各门禁工具的核心产物 (comparison, 6 rows)
- 核心产物: CR/README.md:3, CG/README.md:3, SA/README.md:3, MR/README.md:3
- 输入内容: CR/README.md:31, CG/README.md:21, SA/README.md:44, MR/README.md:31
- 输出文件: CR/README.md:31, CG/README.md:38, SA/README.md:21, MR/README.md:31
- 通过信号: CR/README.md:37 (待人工确认单元格), CG/API.md:41, SA/s/main.py:68 via SA/README.md:38, MR/README.md:31
- 门禁退出码: CR/API.md:3, CG/API.md:41, SA/README.md:44, MR/API.md:3
- 适用局限: CR/README.md:37, CG/README.md:42, SA/README.md:46, MR/API.md:19

## 运行与评分命令 (command-table, 8)
- --init 首次运行失败: CG/README.md:12, 16
- --all --solution --strict: CR/README.md:25, CG/README.md:27
- cli.py samples/input.json --output demo-output: CR/README.md:27, MR/README.md:27
- cli.py sample.csv --question "sum units by region": CQ/README.md:13
- cli.py samples/input.jsonl --contract samples/contract.json: CG/README.md:29
- cli.py samples/input.json --output split-audit.json --html split-audit.html: SA/README.md:33
- --train train.jsonl --test test.jsonl --check: SA/README.md:62
- python code/data_utils.py: L09/d:230-233

## 只读 CSV 问答流程 (architecture, 6 nodes)
- sample.csv，UTF-8 且小于 2 MB: CQ/s/main.py:13-14
- load_csv 识别 REAL 或 TEXT: CQ/s/main.py:12, 50
- plan_question 提问语法: CQ/s/main.py:55-77, CQ/README.md:45
- --model 根据模式与提问生成 SQL: CQ/s/cli.py:17, 49, CQ/README.md:45
- run_query 授权器、query_only 与指令步数预算: CQ/s/main.py:80, 102, 107-124
- report.html 附带含 sourceSha256 与 sql 的 .json 回执: CQ/s/cli.py:60-62, CQ/s/main.py:130-131

## 数据库迁移演练步骤 (flow, 7)
1. 只读连接并备份进内存: MR/API.md:11, MR/s/main.py:45-58
2. 表结构、行数、SHA-256 哈希与序列: MR/API.md:11
3. 仅对内存副本执行迁移: MR/API.md:19
4. 禁止 ATTACH、DETACH、PRAGMA、虚拟表与文件函数: MR/s/main.py:73-86, MR/API.md:19
5. 在一次性副本上依次运行迁移与回滚: MR/API.md:27
6. 可逆要求无错误且 before == restored: MR/s/main.py:150-152
7. 不变量检查与 release_ready: MR/API.md:35, MR/s/main.py:216

## 使用固定种子切分数据集 (annotated-code, 8 lines)
- load_dataset imdb train: L09/d:108
- train_test_split(test_size=0.2, seed=42): L09/d:110
- train_test_split(test_size=0.125, seed=42): L09/d:111
- train_ds、val_ds、test_ds: L09/d:113-115
- to_parquet，Parquet 为最佳存储格式: L09/d:83, 95
- streaming=True: L09/d:64

## 项目核心函数 (task-table, 8)
- profile(text): CR/API.md:8
- preview(table, recipe): CR/API.md:24
- repair(table, recipe, decisions=None): CR/API.md:32
- row_issues(row, contract): CG/API.md:18
- duplicate_rows(rows, contract): CG/API.md:28
- audit(train, test): SA/API.md:12
- split_groups(records, test_fraction=0.2, seed='course'): SA/API.md:13
- run_query(data, sql, max_rows=100, max_steps=100000): CQ/s/main.py:80

## 大文件版本管理 (command-table, 5)
- git lfs track "*.safetensors": L09/d:162, 166
- dvc add data/training_set.parquet 与 .dvc 文件: L09/d:173, 178
- dvc remote add -d myremote s3://my-bucket/dvc-store: L09/d:206
- dvc push: L09/d:207
- snapshot_download("sentence-transformers/all-MiniLM-L6-v2"): L09/d:135

## 默认值与限制 (defaults, 8)
- --limit 100，max_rows 1..1000: CQ/s/cli.py:51, CQ/s/main.py:83
- max_steps 100000: CQ/s/main.py:80
- load_csv max_rows 10000，2 MB，50 列: CQ/s/main.py:12-14, 22-23
- --seed course: SA/s/cli.py:38
- 100000 行上限: CG/s/main.py:125-126
- two-second 语句超时期限: MR/README.md:37
- make_splits 种子 42，0.8 与 0.1: L09/u:80
- 本地存储约 10 GB 以内: L09/d:190

## 报错与处理方式 (troubleshooting, 8)
- ragged row: CR/s/main.py:18-19
- a <= 12 且 b <= 12 且 a != b 时报 ambiguous date: CR/s/main.py:75-81, 使用 ISO 日期替换 CR/s/main.py:127
- 指纹不匹配时报 stale review: CR/s/main.py:109-111, 119-120
- Query rejected: CQ/s/main.py:107-114, 134-135
- Aggregate column must contain finite numeric values: CQ/s/main.py:72-73
- --check 退出码 1，剔除数据属于独立决策: CG/README.md:32, 36
- 存在泄漏时 usable 为 false，用 --split 处理: SA/README.md:38, 44
- 无精确回滚时 release_ready 为 false，绝不凭空编造回滚 SQL: MR/API.md:27, 35

## 代码中的核心规则 (concepts, 8)
- trim、alias、date 执行顺序: CR/API.md:19
- 变更字段包括 row、column、before、after: CR/API.md:27
- 布尔值 true 在 integer 与 number 校验中失败: CG/API.md:23
- 包含首个出现行在内的所有冲突行: CG/API.md:31
- 仅当无隔离行且无数据集问题才放行: CG/API.md:41
- NFKC、casefold、折叠空白再 sha256: SA/s/main.py:9-10
- seed + 分组哈希除以 2**256，小于比例则划入测试集: SA/s/main.py:49-56
- Parquet、Arrow、CSV 与 JSON: L09/d:95

## 常见问答 (qa, 5)
- 仅检出规范化精确副本，而非语义改写: SA/README.md:46
- 源库绝不以可写模式打开: MR/API.md:11
- SQLite 授权器始终控制实际执行: CQ/README.md:45
- 分区是问题证据，不是直接丢弃许可: CG/API.md:43
- 相同种子给出相同切分: L09/d:120

## 实用建议 (tips, 5)
- --recipe recipe.json: CR/README.md:31
- csv.DictReader: CR/README.md:31
- 等待命令彻底执行完毕: CG/API.md:43
- 将输入保存在输出旁: SA/README.md:40
- 权重放 .gitignore，精确复现用 DVC: L09/d:186
