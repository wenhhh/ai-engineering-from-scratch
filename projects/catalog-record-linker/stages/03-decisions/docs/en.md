# 审阅匹配项并解决冲突字段

第 3 阶段，共 4 阶段。要求显式的一对一链接及字段裁决。

## 构建运行机制

审阅者将两条图集记录关联起来，并选定正确的出版年份。未解决的年份作为冲突保留在选定的左侧值旁。

```figure
pj-catalog-record-linker-3
```

调整控件，预测中间结果，并将其与计算得到的凭据对比。交互图用于解释本阶段机制；评分会执行你的 Python 函数。

## 精确契约

实现 reconcile(left,right,decisions)，保留源记录与未匹配的记录。

请阅读 [API.md](../../../API.md)，包括返回字段和失败行为。首个起始工作区提供了文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。保持早期函数通过测试，因为后续阶段会组合调用它们。

## 验证实现

```bash
python3 scripts/project_test.py catalog-record-linker --stage 3 --path learning-artifacts/catalog-record-linker --strict
```

各阶段测试包含独立于演示之外的保留输入、边界情况、格式错误的数据以及一个对抗性用例。在修改规则前先检查失败的断言信息。

## 失效边界与扩展

拒绝两个已接受的匹配共享同一条记录。多对一实体消歧需要单独的策略。

完成全部四个阶段后，在你的学习者工作区中运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为你自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游使用方。
