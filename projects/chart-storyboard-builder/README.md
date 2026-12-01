# 图表故事板生成器（Chart Storyboard Builder）

帮助社区组织者根据列角色明确选择聚合方式和图表形式，从而解释小型数据集。将每条批注直接锚定到绘制的数值上，暴露缺失数据和坐标轴选择，并导出包含 HTML 与机器可读图表规范的 SVG 图表序列。

实现使用 Python 3.10+ 和标准库。示例均为原创教学数据。请阅读 [API.md](API.md) 了解精确的输入、输出和错误契约。

## 构建你自己的版本

```bash
python3 scripts/project_test.py chart-storyboard-builder --init learning-artifacts/chart-storyboard-builder
python3 scripts/project_test.py chart-storyboard-builder --stage 1 --path learning-artifacts/chart-storyboard-builder --strict
```

在你实现第一个契约之前，全新的起始代码会清晰地报错失败。后续阶段会保留你的源文件。随附的 CLI 和展示辅助函数属于脚手架；所有领域决策均会调用你的实现。

```bash
python3 scripts/project_test.py chart-storyboard-builder --all --path learning-artifacts/chart-storyboard-builder --strict
cd learning-artifacts/chart-storyboard-builder
python3 cli.py samples/input.json --output my-output
```

## 运行参考实现与自己的输入

```bash
python3 scripts/project_test.py chart-storyboard-builder --all --solution --strict
cd projects/chart-storyboard-builder/solution
python3 cli.py samples/input.json --output demo-output
python3 cli.py /absolute/path/to/your-input.json --output your-output
```

输入 JSON 包含 csv、roles、可选的 periods 以及 charts [{grammar,reducer,annotations}]。输出包括 chart-N.svg、chart-specs.json 和 storyboard.html。使用方加载 chart-specs.json，选择每个 charts 条目并调用 render_svg(spec)；这无需输入 CSV 即可复现可移植的可视化图表。

## 推演示例与限制

编写的出勤率表格中第 1 周的值为 8 和 10，第 2 周为空白，第 4 周的值为 12。空白表示没有数值。

本工具支持分类柱状图和带有显式时间段顺序的有序折线图。它不推断日期、因果关系或置信区间；这些分析请使用专门的统计分析工具。

## 分阶段构建

1. [剖析列并声明其角色与单位](stages/01-roles/docs/en.md)
2. [计算聚合结果并选择图表语法](stages/02-aggregate/docs/en.md)
3. [将批注附加到实际绘制的数值上](stages/03-annotations/docs/en.md)
4. [导出无障碍可视化故事板与数据凭据](stages/04-publish/docs/en.md)

## 一手参考资料

- [技术参考](https://docs.python.org/3/library/)
