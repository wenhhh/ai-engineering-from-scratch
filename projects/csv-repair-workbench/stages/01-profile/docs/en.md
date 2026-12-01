# 剖析列并保留原始单元格

第 1 阶段，共 4 阶段。在统计缺失值与唯一值的同时保留精确的源单元格。

## 构建运行机制

示例包含 North Garden、north garden 和 N. Garden。在修改任何内容之前，保留它们的原始拼写和行号。

```figure
pj-csv-repair-workbench-1
```

调整控件，预测中间结果，并将其与计算得到的凭据对比。交互图用于解释本阶段机制；评分会执行你的 Python 函数。

## 精确契约

实现 profile(text)：rows 保留原始字符串，且 profile 将纯空白单元格计为缺失。

请阅读 [API.md](../../../API.md)，包括返回字段和失败行为。首个起始工作区提供了文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。保持早期函数通过测试，因为后续阶段会组合调用它们。

## 验证实现

```bash
python3 scripts/project_test.py csv-repair-workbench --stage 1 --path learning-artifacts/csv-repair-workbench --strict
```

各阶段测试包含独立于演示之外的保留输入、边界情况、格式错误的数据以及一个对抗性用例。在修改规则前先检查失败的断言信息。

## 失效边界与扩展

引号内的逗号属于同一个单元格。拒绝重复表头和列宽不一致的行。

完成全部四个阶段后，在你的学习者工作区中运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为你自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游使用方。
