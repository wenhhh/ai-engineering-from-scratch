# 为明确的发布决策导出凭据

第 4 阶段，共 4 阶段。将模式差异、不变量与回滚结果组合成发布凭据。

## 构建运行机制

示例先新增一列，再删除一位参会者。same_rows 检查失败，且回滚无法恢复缺失的记录，因此 release_ready 保持为 false。

```figure
pj-database-migration-rehearsal-4
```

调整控件，预测中间结果，并将其与计算得到的凭据对比。交互图用于解释本阶段机制；评分会执行你的 Python 函数。

## 精确契约

输入 JSON 包含 database（相对于该 JSON 的路径）、迁移 SQL、回滚 SQL 与不变量。若未提供 database，演示模式会在输出目录内创建一个预设的 SQLite 夹具。输出包括 rehearsal.json、schema-diff.json 和 review.html。发布门禁会消费 rehearsal.json，要求 release_ready=true，同时保留每项不变量与回滚凭据供人工审阅。

请阅读 [API.md](../../../API.md)，包括返回字段和失败行为。首个起始工作区提供了文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。保持早期函数通过测试，因为后续阶段会组合调用它们。

## 验证实现

```bash
python3 scripts/project_test.py database-migration-rehearsal --stage 4 --path learning-artifacts/database-migration-rehearsal --strict
```

各阶段测试包含独立于演示之外的保留输入、边界情况、格式错误的数据以及一个对抗性用例。在修改规则前先检查失败的断言信息。

## 失效边界与扩展

本工具不会将迁移应用到原数据库，也不会自动批准部署。对于大型表，预演可能会消耗大量内存；请使用小型本地快照。两秒的 SQL 进度截止时间仅限制语句执行，不涵盖全部备份或哈希计算工作。

完成全部四个阶段后，在你的学习者工作区中运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为你自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游使用方。
