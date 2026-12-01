# 将批注附加到实际绘制的数值上

第 3 阶段，共 4 阶段。将每条批注锚定到某个计算得出的数据点。

## 构建运行机制

第 1 周的批注 "Opening event" 在求和图上会变为 "Opening event (18 people)"。

```figure
pj-chart-storyboard-builder-3
```

调整控件，预测中间结果，并将其与计算得到的凭据对比。交互图用于解释本阶段机制；评分会执行你的 Python 函数。

## 精确契约

实现 annotate(spec,requests)。只有唯一且非缺失的数据点才能添加批注。

请阅读 [API.md](../../../API.md)，包括返回字段和失败行为。首个起始工作区提供了文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。保持早期函数通过测试，因为后续阶段会组合调用它们。

## 验证实现

```bash
python3 scripts/project_test.py chart-storyboard-builder --stage 3 --path learning-artifacts/chart-storyboard-builder --strict
```

各阶段测试包含独立于演示之外的保留输入、边界情况、格式错误的数据以及一个对抗性用例。在修改规则前先检查失败的断言信息。

## 失效边界与扩展

批注只是一个标签，而不是统计显著性声明。因果表述需要独立证据支撑。

完成全部四个阶段后，在你的学习者工作区中运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为你自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游使用方。
