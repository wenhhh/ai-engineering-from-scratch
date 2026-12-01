# 计算聚合结果并选择图表语法

第 2 阶段，共 4 阶段。计算绘制数据并暴露缺失的时间段。

## 构建运行机制

第 1 周总计 18 人，平均 9 人。提供第 1 至第 4 周后，会将第 3 周作为显式缺失时间段加入结果。

```figure
pj-chart-storyboard-builder-2
```

调整控件，预测中间结果，并将其与计算得到的凭据对比。交互图用于解释本阶段机制；评分会执行你的 Python 函数。

## 精确契约

实现 aggregate(table,reducer="sum",periods=None,grammar="bar")。空分组返回 null，绝不捏造零值。

请阅读 [API.md](../../../API.md)，包括返回字段和失败行为。首个起始工作区提供了文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。保持早期函数通过测试，因为后续阶段会组合调用它们。

## 验证实现

```bash
python3 scripts/project_test.py chart-storyboard-builder --stage 2 --path learning-artifacts/chart-storyboard-builder --strict
```

各阶段测试包含独立于演示之外的保留输入、边界情况、格式错误的数据以及一个对抗性用例。在修改规则前先检查失败的断言信息。

## 失效边界与扩展

不要接受会丢弃已观测数据的 periods 列表。柱状图与折线图的坐标轴都包含零点。

完成全部四个阶段后，在你的学习者工作区中运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为你自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游使用方。
