# 计算物资缺口并审阅不确定换算（Compute shortages and review uncertain conversions）

第 3 阶段，共 4 阶段。在不猜测未知换算关系的前提下核对库存。

## 构建机制（Build the mechanism）

12 名参与者需要 24 张纸；手头现有 20 张，还缺少 4 张。对于胶水，通过显式换算因子 1000 可将 0.1 升换算为 100 毫升。

```figure
pj-workshop-materials-planner-3
```

调整交互控件，先预测中间结果，再将其与计算证据进行对比。图示用于解释本阶段机制；评分器将执行你的 Python 函数。

## 精确契约（Exact contract）

实现 shortages(model,participants=None)。存在无法换算的库存条目时，available 和 shortage 均保持为 null。

阅读 [API.md](../../../API.md)，了解返回字段和失败行为。首个起始工作区已提供文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。由于后续阶段会组合前序函数，请确保前面的函数持续通过测试。

## 验证与检查（Verify it）

```bash
python3 scripts/project_test.py workshop-materials-planner --stage 3 --path learning-artifacts/workshop-materials-planner --strict
```

阶段测试包含独立于演示之外的留存测试集、边界情况、格式错误数据以及对抗用例。修改规则前请先检查失败断言。

## 失效边界与扩展（Failure boundary and extension）

“瓶”不是标准体积单位。请在其 conversions 中添加声明的容量大小，或者将该不确定条目留待人工审阅。

完成全部四个阶段后，在你的学习者工作区内运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游工具使用。
