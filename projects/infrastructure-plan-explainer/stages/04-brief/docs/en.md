# 导出关联地址的审阅说明

第 4 阶段，共 4 阶段。在脱敏变更证据旁发布精确的资源标识。

## 构建机制

替换操作会保留其地址与稳定的章节锚点。审阅者可以通过 id 将该章节与资源影响图关联起来。

```figure
pj-infrastructure-plan-explainer-4
```

调整控件，预测中间结果，并与计算出的证据对比。可视化图表用于解释本阶段机制；评分器将执行你的 Python 函数。

## 精确契约

直接传入已保存的 Terraform JSON：terraform show -json saved.plan > input.json，然后执行 python3 cli.py input.json --output review。程序会输出 change-brief.md、resource-impact.json 与 review.html。下游使用方会加载 resource-impact.json，并沿 graph.edges 中的 from/to 关联到 resources 中的对应 id。解释既有 JSON 文件无需 Terraform 二进制文件或服务商凭据。

阅读 [API.md](../../../API.md)，了解返回字段与失败行为。第一阶段的起始代码已提供文件 I/O 与 HTML 展示；请在 `main.py` 中实现领域函数。确保此前阶段的函数持续通过测试，因为后续阶段会组合调用它们。

## 验证实现

```bash
python3 scripts/project_test.py infrastructure-plan-explainer --stage 4 --path learning-artifacts/infrastructure-plan-explainer --strict
```

阶段测试包含独立于演示的留存输入、边界条件、畸形数据及一个对抗测试用例。修改规则前，请先检查失败的断言。

## 失败边界与扩展

本工具绝不执行计划。它不会预测停机时长、完整执行顺序、费用或运行时依赖发现；配置引用仅作为带有明确未解析项的证据。

完成全部四个阶段后，在学习者工作区中运行 `python3 cli.py samples/input.json --output my-output`。将样本路径替换为你自己的 JSON 文档，检查生成的文件，并将导出的产物提供给项目 README 中说明的下游使用方。
