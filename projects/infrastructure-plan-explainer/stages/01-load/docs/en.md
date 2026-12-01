# 加载带版本的计划且不暴露敏感值

第 1 阶段，共 4 阶段。保留未知值与敏感值标记，同时丢弃原始计划字段。

## 构建机制

数据库密码会变为 [sensitive]，嵌套在数组中的密码也不例外。即使 after 对象省略了该键，其计算出的端点也会变为 [unknown]。

```figure
pj-infrastructure-plan-explainer-1
```

调整控件，预测中间结果，并与计算出的证据对比。可视化图表用于解释本阶段机制；评分器将执行你的 Python 函数。

## 精确契约

实现 load_plan(document)。仅接受主版本号为 1 的格式；忽略无关字段，仅保留脱敏后的资源证据与依赖引用。

阅读 [API.md](../../../API.md)，了解返回字段与失败行为。第一阶段的起始代码已提供文件 I/O 与 HTML 展示；请在 `main.py` 中实现领域函数。确保此前阶段的函数持续通过测试，因为后续阶段会组合调用它们。

## 验证实现

```bash
python3 scripts/project_test.py infrastructure-plan-explainer --stage 1 --path learning-artifacts/infrastructure-plan-explainer --strict
```

阶段测试包含独立于演示的留存输入、边界条件、畸形数据及一个对抗测试用例。修改规则前，请先检查失败的断言。

## 失败边界与扩展

已保存的计划可能包含机密信息。应读取导出的脱敏产物；切勿将原始变量或 prior_state 复制到简报中。

完成全部四个阶段后，在学习者工作区中运行 `python3 cli.py samples/input.json --output my-output`。将样本路径替换为你自己的 JSON 文档，检查生成的文件，并将导出的产物提供给项目 README 中说明的下游使用方。
