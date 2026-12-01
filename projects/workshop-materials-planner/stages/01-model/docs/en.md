# 为参与者、材料与库存单位建模（Model participants, materials and inventory units）

第 1 阶段，共 4 阶段。校验数量、单位与显式共享规则。

## 构建机制（Build the mechanism）

8 名参与者需要每人一份纸张，以及每 3 人一组一把剪刀。除非你显式提供换算关系，否则一瓶胶水并没有已知的毫升数。

```figure
pj-workshop-materials-planner-1
```

调整交互控件，先预测中间结果，再将其与计算证据进行对比。图示用于解释本阶段机制；评分器将执行你的 Python 函数。

## 精确契约（Exact contract）

实现 validate(document)。换算因子表示 1 个源单位等于多少个目标单位。

阅读 [API.md](../../../API.md)，了解返回字段和失败行为。首个起始工作区已提供文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。由于后续阶段会组合前序函数，请确保前面的函数持续通过测试。

## 验证与检查（Verify it）

```bash
python3 scripts/project_test.py workshop-materials-planner --stage 1 --path learning-artifacts/workshop-materials-planner --strict
```

阶段测试包含独立于演示之外的留存测试集、边界情况、格式错误数据以及对抗用例。修改规则前请先检查失败断言。

## 失效边界与扩展（Failure boundary and extension）

拒绝负数量、重复的材料 ID、零人共享分组以及不一致的换算环路。

完成全部四个阶段后，在你的学习者工作区内运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游工具使用。
