# 导出无障碍可视化故事板与数据凭据

第 4 阶段，共 4 阶段。生成可移植的 SVG 图表与机器可读凭据。

## 构建运行机制

折线图在第 2 周和第 3 周附近断开。该断点在 SVG 和导出的 null 值中都保持可见。

```figure
pj-chart-storyboard-builder-4
```

调整控件，预测中间结果，并将其与计算得到的凭据对比。交互图用于解释本阶段机制；评分会执行你的 Python 函数。

## 精确契约

输入 JSON 包含 csv、roles、可选的 periods 以及 charts [{grammar,reducer,annotations}]。输出包括 chart-N.svg、chart-specs.json 和 storyboard.html。使用方加载 chart-specs.json，选择每个 charts 条目并调用 render_svg(spec)；这无需输入 CSV 即可复现可移植的可视化图表。

请阅读 [API.md](../../../API.md)，包括返回字段和失败行为。首个起始工作区提供了文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。保持早期函数通过测试，因为后续阶段会组合调用它们。

## 验证实现

```bash
python3 scripts/project_test.py chart-storyboard-builder --stage 4 --path learning-artifacts/chart-storyboard-builder --strict
```

各阶段测试包含独立于演示之外的保留输入、边界情况、格式错误的数据以及一个对抗性用例。在修改规则前先检查失败的断言信息。

## 失效边界与扩展

本工具支持分类柱状图和带有显式时间段顺序的有序折线图。它不推断日期、因果关系或置信区间；这些分析请使用专门的统计分析工具。

完成全部四个阶段后，在你的学习者工作区中运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为你自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游使用方。
