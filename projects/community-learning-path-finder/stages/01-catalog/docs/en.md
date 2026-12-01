# 对资源、目标与先修关系建模

第 1 阶段，共 4 阶段。对资源耗时、目标与先修依赖边建模。

## 构建运行机制

社区测绘从坐标基础开始，接着是实地采集，最后是成果发布。进阶分析还会要求一项外部统计学先修课。

```figure
pj-community-learning-path-finder-1
```

调整控件，预测中间结果，并将其与计算得到的凭据对比。交互图用于解释本阶段机制；评分会执行你的 Python 函数。

## 精确契约

实现 catalog(resources)。已知环路属于错误；未知先修条件则保持显式。

请阅读 [API.md](../../../API.md)，包括返回字段和失败行为。首个起始工作区提供了文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。保持早期函数通过测试，因为后续阶段会组合调用它们。

## 验证实现

```bash
python3 scripts/project_test.py community-learning-path-finder --stage 1 --path learning-artifacts/community-learning-path-finder --strict
```

各阶段测试包含独立于演示之外的保留输入、边界情况、格式错误的数据以及一个对抗性用例。在修改规则前先检查失败的断言信息。

## 失效边界与扩展

时长必须为正整数分钟。此精确搜索教学工具将目录上限设为 18 项资源。

完成全部四个阶段后，在你的学习者工作区中运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为你自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游使用方。
