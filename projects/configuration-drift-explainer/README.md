# 配置漂移解释器（Configuration Drift Explainer）

帮助开发者对比声明的默认值、环境覆盖项和观测到的 JSON 配置。保留优先级与脱敏规则，暴露被遮蔽的值，并将每条解释关联到其源文件或变量名。导出可供助手消费而不泄露密钥值的漂移报告。

仅使用标准库。共四个阶段，约八小时。评分器会直接测试 Go 实现。

## 构建项目

1. [加载具名配置层](stages/01-load-layers/docs/en.md)
2. [解析优先级并保留来源历史](stages/02-resolve-provenance/docs/en.md)
3. [对比生效配置值](stages/03-compare-effective-values/docs/en.md)
4. [导出已脱敏的持续集成凭据](stages/04-export-ci-evidence/docs/en.md)

```bash
python3 scripts/project_test.py configuration-drift-explainer --init /tmp/configuration-drift-explainer-work
python3 scripts/project_test.py configuration-drift-explainer --stage 1 --path /tmp/configuration-drift-explainer-work --strict
python3 scripts/project_test.py configuration-drift-explainer --all --solution --strict
```

在你完成实现之前，全新的起始代码会失败。运行参考解答绝不会发放学习者完成证书。

## 使用自己的配置运行

```bash
cd projects/configuration-drift-explainer/solution
go run . --input fixtures/config.json --out /tmp/drift.json
python3 -c 'import json; r=json.load(open("/tmp/drift.json")); print([c["key"] for c in r["changes"] if c["kind"] != "equal"])'
go build -o /tmp/drift-explainer .
/tmp/drift-explainer --input fixtures/config.json --check
```

输入模式为：`layers:[{name,values:{key:scalar}}]`、`observed:{key:scalar}` 以及可选的 `sensitive:[key]`。后出现的层覆盖先前的层。这一显式扁平契约不会合并嵌套对象或展开 Shell 变量。请在层名称中使用具名来源标识符，切勿使用密钥值。

第 1 版报告会记录相同、变更、缺失和意外出现的值，以及按顺序排列的优先级历史。自动脱敏会识别包含 password、secret、token、api-key 和 credential 的键名；`sensitive` 提供额外的精确键名。脱敏涵盖当前值和历史值，包括意外出现的观测键。分类判断在脱敏之前进行。这种基于命名的启发式规则无法检测藏在普通名称下的密钥；显式分类的责任由调用方承担。

编译后的二进制文件在 `--check` 检测到漂移时返回退出码 2。文件导出在创建时采用仅限所有者访问的权限。有关编码行为参见 [Go JSON](https://pkg.go.dev/encoding/json)。

## 完成凭据

```bash
python3 scripts/project_test.py configuration-drift-explainer --all --path /tmp/configuration-drift-explainer-work --strict --report /tmp/configuration-drift-explainer-result.json
```

本地报告是未签名的自我申报凭据。可编辑交互图计算的是示例数值；命令行程序运行的才是真实实现。
