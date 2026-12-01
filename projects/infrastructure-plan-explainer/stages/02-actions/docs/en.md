# 分类创建、更新、替换与删除操作

第 2 阶段，共 4 阶段。将替换操作与普通原地更新区分开。

## 构建机制

["delete","create"] 与 ["create","delete"] 都会替换资源。它们的原始操作序列仍会保留，以便检查执行顺序。

```figure
pj-infrastructure-plan-explainer-2
```

调整控件，预测中间结果，并与计算出的证据对比。可视化图表用于解释本阶段机制；评分器将执行你的 Python 函数。

## 精确契约

实现 classify(actions)；遇到不支持的操作序列时直接拒绝，而非猜测其含义。

阅读 [API.md](../../../API.md)，了解返回字段与失败行为。第一阶段的起始代码已提供文件 I/O 与 HTML 展示；请在 `main.py` 中实现领域函数。确保此前阶段的函数持续通过测试，因为后续阶段会组合调用它们。

## 验证实现

```bash
python3 scripts/project_test.py infrastructure-plan-explainer --stage 2 --path learning-artifacts/infrastructure-plan-explainer --strict
```

阶段测试包含独立于演示的留存输入、边界条件、畸形数据及一个对抗测试用例。修改规则前，请先检查失败的断言。

## 失败边界与扩展

forget 表示 Terraform 停止管理某个对象，它并不等价于删除远程对象。

完成全部四个阶段后，在学习者工作区中运行 `python3 cli.py samples/input.json --output my-output`。将样本路径替换为你自己的 JSON 文档，检查生成的文件，并将导出的产物提供给项目 README 中说明的下游使用方。
