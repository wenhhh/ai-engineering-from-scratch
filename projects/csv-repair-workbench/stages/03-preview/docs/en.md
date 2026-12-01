# 预览变更并审阅歧义值

第 3 阶段，共 4 阶段。展示每个变更的单元格，并隔离不确定的日期。

## 构建运行机制

14/03/2026 转为 2026-03-14。而 03/04/2026 与 04/03/2026 均保留在待定列表中，因为两种月日顺序都说得通。

```figure
pj-csv-repair-workbench-3
```

调整控件，预测中间结果，并将其与计算得到的凭据对比。交互图用于解释本阶段机制；评分会执行你的 Python 函数。

## 精确契约

实现 preview(table, recipe)，返回 rows、changes、pending 以及 SHA-256 审阅指纹。

请阅读 [API.md](../../../API.md)，包括返回字段和失败行为。首个起始工作区提供了文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。保持早期函数通过测试，因为后续阶段会组合调用它们。

## 验证实现

```bash
python3 scripts/project_test.py csv-repair-workbench --stage 3 --path learning-artifacts/csv-repair-workbench --strict
```

各阶段测试包含独立于演示之外的保留输入、边界情况、格式错误的数据以及一个对抗性用例。在修改规则前先检查失败的断言信息。

## 失效边界与扩展

像 31/02/2026 这样的日期属于无效日期，而不仅仅是存在歧义。将其保留在可见待定区，而不是强行转换。

完成全部四个阶段后，在你的学习者工作区中运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为你自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游使用方。
