# 导出可复用的修复配方与清洗后表格

第 4 阶段，共 4 阶段。重放配方并校验人工单元格裁决。

## 构建运行机制

只有针对匹配的输入与配方指纹，对第 2 行 date=2026-04-03 的裁决才会被接受。每条已接受的编辑都会记入变更账本。

```figure
pj-csv-repair-workbench-4
```

调整控件，预测中间结果，并将其与计算得到的凭据对比。交互图用于解释本阶段机制；评分会执行你的 Python 函数。

## 精确契约

JSON 输入包含 csv 文本、aliases 和 date_columns。输出包括 cleaned.csv、recipe.json、receipt.json 和 review.html。从 HTML 下载 decisions.json，向 cells 中添加 {row,column,value} 条目，然后通过 --decisions decisions.json 运行同一命令。使用 --recipe recipe.json 可在另一份兼容表格上重放导出的配方。下游使用方通过 csv.DictReader 读取 cleaned.csv。

请阅读 [API.md](../../../API.md)，包括返回字段和失败行为。首个起始工作区提供了文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。保持早期函数通过测试，因为后续阶段会组合调用它们。

## 验证实现

```bash
python3 scripts/project_test.py csv-repair-workbench --stage 4 --path learning-artifacts/csv-repair-workbench --strict
```

各阶段测试包含独立于演示之外的保留输入、边界情况、格式错误的数据以及一个对抗性用例。在修改规则前先检查失败的断言信息。

## 失效边界与扩展

仅识别斜杠日期与 ISO 日期。审阅用于解决待定日期单元格；不宣称具备区域设置或语义推断能力。

完成全部四个阶段后，在你的学习者工作区中运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为你自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游使用方。
