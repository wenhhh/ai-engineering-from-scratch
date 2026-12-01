# 基础设施计划解释器（Infrastructure Plan Explainer）

为审阅拟议变更的开发者读取已保存的 Terraform 计划 JSON。保留未知值与敏感值标记，区分资源替换与原地更新，并追踪已声明的依赖关系。生成将每条说明链接到精确计划地址的审阅简报；绝不执行该计划。

实现使用 Python 3.10+ 及标准库。样本均为原创教学数据。精确的输入、输出与错误契约见 [API.md](API.md)。

## 构建自己的版本

```bash
python3 scripts/project_test.py infrastructure-plan-explainer --init learning-artifacts/infrastructure-plan-explainer
python3 scripts/project_test.py infrastructure-plan-explainer --stage 1 --path learning-artifacts/infrastructure-plan-explainer --strict
```

在实现第一项契约之前，全新的起始代码会明确报错失败。后续阶段会保留你的源码文件。随附的 CLI 与展示辅助代码仅作脚手架；所有领域决策均会调用你的实现。

```bash
python3 scripts/project_test.py infrastructure-plan-explainer --all --path learning-artifacts/infrastructure-plan-explainer --strict
cd learning-artifacts/infrastructure-plan-explainer
python3 cli.py samples/input.json --output my-output
```

## 运行参考实现与你自己的输入

```bash
python3 scripts/project_test.py infrastructure-plan-explainer --all --solution --strict
cd projects/infrastructure-plan-explainer/solution
python3 cli.py samples/input.json --output demo-output
python3 cli.py /absolute/path/to/your-input.json --output your-output
```

直接传入已保存的 Terraform JSON：terraform show -json saved.plan > input.json，然后执行 python3 cli.py input.json --output review。程序会输出 change-brief.md、resource-impact.json 与 review.html。下游使用方会加载 resource-impact.json，并沿 graph.edges 中的 from/to 关联到 resources 中的对应 id。解释既有 JSON 文件无需 Terraform 二进制文件或服务商凭据。

## 示例推演与边界限制

数据库密码会变为 [sensitive]，嵌套在数组中的密码也不例外。即使 after 对象省略了该键，其计算出的端点（endpoint）也会变为 [unknown]。

本工具绝不执行计划。它不会预测停机时长、完整执行顺序、费用或运行时依赖发现；配置引用仅作为带有明确未解析项的证据。

## 分阶段构建

1. [加载带版本的计划且不暴露敏感值](stages/01-load/docs/en.md)
2. [分类创建、更新、替换与删除操作](stages/02-actions/docs/en.md)
3. [追踪已声明的依赖关系与未知结果](stages/03-dependencies/docs/en.md)
4. [导出关联地址的审阅说明](stages/04-brief/docs/en.md)

## 一手参考资料

- [技术参考](https://developer.hashicorp.com/terraform/internals/json-format)
