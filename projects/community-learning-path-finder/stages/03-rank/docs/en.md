# 在明确的时间预算下对备选方案排序

第 3 阶段，共 4 阶段。在给定时间预算内最大化目标覆盖率。

## 构建运行机制

当一条 45 分钟的快速地图路线与一条 90 分钟的完整路线覆盖相同的既定地图目标时，前者会胜出。覆盖的不同目标数量优先级高于节省的时间。

```figure
pj-community-learning-path-finder-3
```

调整控件，预测中间结果，并将其与计算得到的凭据对比。交互图用于解释本阶段机制；评分会执行你的 Python 函数。

## 精确契约

实现 rank_paths(index,goals,budget,completed=None)。组合先修闭合路线、对共享先修项的并集去重，然后按目标覆盖率、分钟数和 ID 排序。

请阅读 [API.md](../../../API.md)，包括返回字段和失败行为。首个起始工作区提供了文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。保持早期函数通过测试，因为后续阶段会组合调用它们。

## 验证实现

```bash
python3 scripts/project_test.py community-learning-path-finder --stage 3 --path learning-artifacts/community-learning-path-finder --strict
```

各阶段测试包含独立于演示之外的保留输入、边界情况、格式错误的数据以及一个对抗性用例。在修改规则前先检查失败的断言信息。

## 失效边界与扩展

排序仅反映显式目标与估算分钟数，不代表教学质量或掌握程度的保证。

完成全部四个阶段后，在你的学习者工作区中运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为你自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游使用方。
