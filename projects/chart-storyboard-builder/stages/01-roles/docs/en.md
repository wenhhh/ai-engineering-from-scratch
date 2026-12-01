# 剖析列并声明其角色与单位

第 1 阶段，共 4 阶段。声明列含义，并将空白值与零区分开。

## 构建运行机制

编写的出勤率表格中第 1 周的值为 8 和 10，第 2 周为空白，第 4 周的值为 12。空白表示没有数值。

```figure
pj-chart-storyboard-builder-1
```

调整控件，预测中间结果，并将其与计算得到的凭据对比。交互图用于解释本阶段机制；评分会执行你的 Python 函数。

## 精确契约

实现 parse_table(csv_text, roles)，要求包含 group、value 和 unit。

请阅读 [API.md](../../../API.md)，包括返回字段和失败行为。首个起始工作区提供了文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。保持早期函数通过测试，因为后续阶段会组合调用它们。

## 验证实现

```bash
python3 scripts/project_test.py chart-storyboard-builder --stage 1 --path learning-artifacts/chart-storyboard-builder --strict
```

各阶段测试包含独立于演示之外的保留输入、边界情况、格式错误的数据以及一个对抗性用例。在修改规则前先检查失败的断言信息。

## 失效边界与扩展

NaN 和无穷大不属于坐标轴范围。在聚合之前就应拒绝它们。

完成全部四个阶段后，在你的学习者工作区中运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为你自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游使用方。
