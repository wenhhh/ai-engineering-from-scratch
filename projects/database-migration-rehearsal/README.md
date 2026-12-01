# 数据库迁移预演器（Database Migration Rehearsal）

让开发者或编程智能体针对一次性数据库副本提出 SQLite 迁移方案。记录迁移前后的模式（schema）与行数不变量、测试声明的回滚步骤，并暴露不可逆的变更。在不触及源数据库的前提下，导出机器可读的预演凭据和审阅页面。

实现使用 Python 3.10+ 和标准库。示例均为原创教学数据。请阅读 [API.md](API.md) 了解精确的输入、输出和错误契约。

## 构建你自己的版本

```bash
python3 scripts/project_test.py database-migration-rehearsal --init learning-artifacts/database-migration-rehearsal
python3 scripts/project_test.py database-migration-rehearsal --stage 1 --path learning-artifacts/database-migration-rehearsal --strict
```

在你实现第一个契约之前，全新的起始代码会清晰地报错失败。后续阶段会保留你的源文件。随附的 CLI 和展示辅助函数属于脚手架；所有领域决策均会调用你的实现。

```bash
python3 scripts/project_test.py database-migration-rehearsal --all --path learning-artifacts/database-migration-rehearsal --strict
cd learning-artifacts/database-migration-rehearsal
python3 cli.py samples/input.json --output my-output
```

## 运行参考实现与自己的输入

```bash
python3 scripts/project_test.py database-migration-rehearsal --all --solution --strict
cd projects/database-migration-rehearsal/solution
python3 cli.py samples/input.json --output demo-output
python3 cli.py /absolute/path/to/your-input.json --output your-output
```

输入 JSON 包含 database（相对于该 JSON 的路径）、迁移 SQL、回滚 SQL 与不变量。若未提供 database，演示模式会在输出目录内创建一个预设的 SQLite 夹具。输出包括 rehearsal.json、schema-diff.json 和 review.html。发布门禁会消费 rehearsal.json，要求 release_ready=true，同时保留每项不变量与回滚凭据供人工审阅。

## 推演示例与限制

源表中有两位参会者。快照会记录 CREATE TABLE 语句、行数 2 以及排序后行表示的哈希值。

本工具不会将迁移应用到原数据库，也不会自动批准部署。对于大型表，预演可能会消耗大量内存；请使用小型本地快照。两秒的 SQL 进度截止时间仅限制语句执行，不涵盖全部备份或哈希计算工作。

## 分阶段构建

1. [对本地数据库拍摄快照并定义不变量](stages/01-snapshot/docs/en.md)
2. [仅在一次性副本上应用迁移](stages/02-migration/docs/en.md)
3. [演练回滚并检测数据丢失](stages/03-rollback/docs/en.md)
4. [为明确的发布决策导出凭据](stages/04-receipt/docs/en.md)

## 一手参考资料

- [技术参考](https://docs.python.org/3/library/)
