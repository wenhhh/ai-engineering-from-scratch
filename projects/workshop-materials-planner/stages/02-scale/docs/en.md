# 分别按规模计算消耗品与共享器材（Scale consumables and shared equipment separately）

第 2 阶段，共 4 阶段。使用不同公式分别计算消耗品与可复用工具的需求量。

## 构建机制（Build the mechanism）

在 8 名参与者时，每人 2 张纸意味着共需 16 张。每 3 名参与者共用一把剪刀，则意味着 ceil(8/3)=3 把。

```figure
pj-workshop-materials-planner-2
```

调整交互控件，先预测中间结果，再将其与计算证据进行对比。图示用于解释本阶段机制；评分器将执行你的 Python 函数。

## 精确契约（Exact contract）

实现 scale(model,participants=None)；将精确的十进制数量保留为字符串。

阅读 [API.md](../../../API.md)，了解返回字段和失败行为。首个起始工作区已提供文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。由于后续阶段会组合前序函数，请确保前面的函数持续通过测试。

## 验证与检查（Verify it）

```bash
python3 scripts/project_test.py workshop-materials-planner --stage 2 --path learning-artifacts/workshop-materials-planner --strict
```

阶段测试包含独立于演示之外的留存测试集、边界情况、格式错误数据以及对抗用例。修改规则前请先检查失败断言。

## 失效边界与扩展（Failure boundary and extension）

9 名参与者仍然只需 3 把剪刀，但 10 名参与者就需要 4 把。应当测试这种阶梯不连续性，而不是把每种材料都按线性比例相乘。

完成全部四个阶段后，在你的学习者工作区内运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游工具使用。
