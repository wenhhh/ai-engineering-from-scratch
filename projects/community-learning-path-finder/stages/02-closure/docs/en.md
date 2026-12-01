# 寻找可行路径并暴露缺失的先修条件

第 2 阶段，共 4 阶段。将目标展开为先修优先的有序序列。

## 构建运行机制

发布依赖于采集，采集依赖于基础。若基础已完成，则路线包含采集然后是发布。

```figure
pj-community-learning-path-finder-2
```

调整控件，预测中间结果，并将其与计算得到的凭据对比。交互图用于解释本阶段机制；评分会执行你的 Python 函数。

## 精确契约

实现 path_for(index,target,completed=None)，将缺失的先修条件与已知步骤分开返回。

请阅读 [API.md](../../../API.md)，包括返回字段和失败行为。首个起始工作区提供了文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。保持早期函数通过测试，因为后续阶段会组合调用它们。

## 验证实现

```bash
python3 scripts/project_test.py community-learning-path-finder --stage 2 --path learning-artifacts/community-learning-path-finder --strict
```

各阶段测试包含独立于演示之外的保留输入、边界情况、格式错误的数据以及一个对抗性用例。在修改规则前先检查失败的断言信息。

## 失效边界与扩展

缺失的先修条件不能被静默跳过。显式标明已完成的外部 ID 可以满足它。

完成全部四个阶段后，在你的学习者工作区中运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为你自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游使用方。
