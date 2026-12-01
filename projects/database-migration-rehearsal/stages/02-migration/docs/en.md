# 仅在一次性副本上应用迁移

第 2 阶段，共 4 阶段。在一次性的内存副本上运行提供的 SQL。

## 构建运行机制

执行 ALTER TABLE attendees ADD COLUMN city TEXT 只会改变副本。随后读取原文件，返回的依然是原始的模式与行数据。

```figure
pj-database-migration-rehearsal-2
```

调整控件，预测中间结果，并将其与计算得到的凭据对比。交互图用于解释本阶段机制；评分会执行你的 Python 函数。

## 精确契约

实现 rehearse(source,migration)，即使多语句脚本部分成功随后报错，也要保留已发生的凭据。

请阅读 [API.md](../../../API.md)，包括返回字段和失败行为。首个起始工作区提供了文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。保持早期函数通过测试，因为后续阶段会组合调用它们。

## 验证实现

```bash
python3 scripts/project_test.py database-migration-rehearsal --stage 2 --path learning-artifacts/database-migration-rehearsal --strict
```

各阶段测试包含独立于演示之外的保留输入、边界情况、格式错误的数据以及一个对抗性用例。在修改规则前先检查失败的断言信息。

## 失效边界与扩展

ATTACH 和危险的 PRAGMA 会破坏“仅修改副本”的行为约束。必须拒绝它们以及扩展/文件函数。该策略并非操作系统级沙箱。

完成全部四个阶段后，在你的学习者工作区中运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为你自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游使用方。
