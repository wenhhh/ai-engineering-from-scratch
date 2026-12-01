# 根据可见文件特征为分类评分

第 2 阶段，共 4 阶段。根据扩展名与文件名凭据解释分类结果。

## 构建运行机制

workshop-handout.csv 获得 tables=3 和 documents=2，因此 tables 胜出，同时两个分数均保持可见。

```figure
pj-download-folder-sort-desk-2
```

调整控件，预测中间结果，并将其与计算得到的凭据对比。交互图用于解释本阶段机制；评分会执行你的 Python 函数。

## 精确契约

实现 categorize(record)。文件名属于弱凭据；识别出的扩展名可获得 3 分。

请阅读 [API.md](../../../API.md)，包括返回字段和失败行为。首个起始工作区提供了文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。保持早期函数通过测试，因为后续阶段会组合调用它们。

## 验证实现

```bash
python3 scripts/project_test.py download-folder-sort-desk --stage 2 --path learning-artifacts/download-folder-sort-desk --strict
```

各阶段测试包含独立于演示之外的保留输入、边界情况、格式错误的数据以及一个对抗性用例。在修改规则前先检查失败的断言信息。

## 失效边界与扩展

这是一种透明的归档启发式规则，并非 MIME 校验或恶意软件分析。如需格式探测请单独添加。

完成全部四个阶段后，在你的学习者工作区中运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为你自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游使用方。
