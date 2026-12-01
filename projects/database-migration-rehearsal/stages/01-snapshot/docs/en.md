# 对本地数据库拍摄快照并定义不变量

第 1 阶段，共 4 阶段。从只读源捕获模式、行数与内容标识。

## 构建运行机制

源表中有两位参会者。快照会记录 CREATE TABLE 语句、行数 2 以及排序后行表示的哈希值。

```figure
pj-database-migration-rehearsal-1
```

调整控件，预测中间结果，并将其与计算得到的凭据对比。交互图用于解释本阶段机制；评分会执行你的 Python 函数。

## 精确契约

实现 snapshot(source)。使用 SQLite 备份到内存，从而在不以可写方式打开源库的前提下包含 WAL 中已提交的可见状态。

请阅读 [API.md](../../../API.md)，包括返回字段和失败行为。首个起始工作区提供了文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。保持早期函数通过测试，因为后续阶段会组合调用它们。

## 验证实现

```bash
python3 scripts/project_test.py database-migration-rehearsal --stage 1 --path learning-artifacts/database-migration-rehearsal --strict
```

各阶段测试包含独立于演示之外的保留输入、边界情况、格式错误的数据以及一个对抗性用例。在修改规则前先检查失败的断言信息。

## 失效边界与扩展

仅靠行数无法检测出“将 Ada 替换为另一个人”的变化。内容哈希能够发现行数相同但数据不同的变更。

完成全部四个阶段后，在你的学习者工作区中运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为你自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游使用方。
