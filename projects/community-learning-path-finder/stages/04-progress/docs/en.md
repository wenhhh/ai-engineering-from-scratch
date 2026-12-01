# 导出可编辑的学习地图与集成契约

第 4 阶段，共 4 阶段。导出学习地图并校验完成凭据。

## 构建运行机制

将基础标为已完成会在保留原计划的同时减少剩余分钟数。在未完成采集的情况下将发布标为已完成会被拒绝。

```figure
pj-community-learning-path-finder-4
```

调整控件，预测中间结果，并将其与计算得到的凭据对比。交互图用于解释本阶段机制；评分会执行你的 Python 函数。

## 精确契约

输入 JSON 包含 resources、goals、budget 以及可选的 completed ID 列表。输出包括 learning-map.html、path.json 和 unmet-prerequisites.json。编辑 HTML 中的进度 JSON 并下载 decisions.json，然后使用 --decisions decisions.json 重新运行。课程平台按数组顺序导入 path.json 中的 path 条目，并保留 id、prerequisites、minutes 与 completed 字段。

请阅读 [API.md](../../../API.md)，包括返回字段和失败行为。首个起始工作区提供了文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。保持早期函数通过测试，因为后续阶段会组合调用它们。

## 验证实现

```bash
python3 scripts/project_test.py community-learning-path-finder --stage 4 --path learning-artifacts/community-learning-path-finder --strict
```

各阶段测试包含独立于演示之外的保留输入、边界情况、格式错误的数据以及一个对抗性用例。在修改规则前先检查失败的断言信息。

## 失效边界与扩展

HTML 中的编辑代表学习者自我申报的进度。导入器校验依赖一致性与指纹，不验证学习者身份或测评成绩。

完成全部四个阶段后，在你的学习者工作区中运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为你自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游使用方。
