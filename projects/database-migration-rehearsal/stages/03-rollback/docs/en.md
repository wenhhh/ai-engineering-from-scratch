# 演练回滚并检测数据丢失

第 3 阶段，共 4 阶段。执行声明的逆向操作，并对比所有捕获的状态。

## 构建运行机制

删除第 2 位参会者再删掉新增列，并不能把那位参会者恢复回来。语法上执行成功的回滚依然无法通过可逆性检查。

```figure
pj-database-migration-rehearsal-3
```

调整控件，预测中间结果，并将其与计算得到的凭据对比。交互图用于解释本阶段机制；评分会执行你的 Python 函数。

## 精确契约

实现 test_rollback(source,migration,rollback)。将模式、内容哈希、行数以及序列值同原始快照对比。

请阅读 [API.md](../../../API.md)，包括返回字段和失败行为。首个起始工作区提供了文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。保持早期函数通过测试，因为后续阶段会组合调用它们。

## 验证实现

```bash
python3 scripts/project_test.py database-migration-rehearsal --stage 3 --path learning-artifacts/database-migration-rehearsal --strict
```

各阶段测试包含独立于演示之外的保留输入、边界情况、格式错误的数据以及一个对抗性用例。在修改规则前先检查失败的断言信息。

## 失效边界与扩展

本检查针对当前输入快照验证所提供的回滚脚本，并不证明所有生产数据集都可恢复，也不保留连接级配置。

完成全部四个阶段后，在你的学习者工作区中运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为你自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游使用方。
