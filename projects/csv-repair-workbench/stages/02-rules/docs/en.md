# 提出显式的规范化规则

第 2 阶段，共 4 阶段。根据给定策略构建显式的有序配方。

## 构建运行机制

去除空白（Trim）发生在别名查找之前，因此 " North Garden " 可以映射到规范值 North Garden。不会凭空猜测并应用任何同义词。

```figure
pj-csv-repair-workbench-2
```

调整控件，预测中间结果，并将其与计算得到的凭据对比。交互图用于解释本阶段机制；评分会执行你的 Python 函数。

## 精确契约

实现 propose(table, aliases=None, date_columns=None)。每条规则都是显式的 trim、alias 或 date 操作。

请阅读 [API.md](../../../API.md)，包括返回字段和失败行为。首个起始工作区提供了文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。保持早期函数通过测试，因为后续阶段会组合调用它们。

## 验证实现

```bash
python3 scripts/project_test.py csv-repair-workbench --stage 2 --path learning-artifacts/csv-repair-workbench --strict
```

各阶段测试包含独立于演示之外的保留输入、边界情况、格式错误的数据以及一个对抗性用例。在修改规则前先检查失败的断言信息。

## 失效边界与扩展

引用未知列名属于错误。缺失值保持缺失；缺失值插补策略可作为扩展实现。

完成全部四个阶段后，在你的学习者工作区中运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为你自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游使用方。
