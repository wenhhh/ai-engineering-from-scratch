# 工具契约迁移检查器（Tool Contract Migration Checker）

找出提议的 Schema 变更会破坏哪些已保存的工具调用。

需要 Python 3.10+，以及字典操作、Schema 解析与生成式测试基础。核心部分仅使用 Python 标准库，无任何外部依赖。

## 构建并运行自己的版本（Build and run your version）

从仓库根目录初始化一次：

```bash
python3 scripts/project_test.py tool-contract-migration-checker --init learning-artifacts/tool-contract-migration-checker
python3 scripts/project_test.py tool-contract-migration-checker --stage 1 --path learning-artifacts/tool-contract-migration-checker --strict
```

逐阶段完成实现，再运行累计评分器和 CLI 驱动程序：

```bash
python3 scripts/project_test.py tool-contract-migration-checker --all --path learning-artifacts/tool-contract-migration-checker --strict
cd learning-artifacts/tool-contract-migration-checker
python3 cli.py --old samples/catalog_v1.json --new samples/catalog_v2.json --calls samples/saved_calls.json --output report.json
```

## 单独检查参考实现（Inspect the reference separately）

从仓库根目录执行：

```bash
python3 scripts/project_test.py tool-contract-migration-checker --all --solution --strict
cd projects/tool-contract-migration-checker/solution
python3 cli.py --old samples/catalog_v1.json --new samples/catalog_v2.json --calls samples/saved_calls.json --output report.json
```

## 观察变化（Observe the change）

演示会将 `catalog_v1.json` 与 `catalog_v2.json` 进行对比。提议的 Schema 新增了必填字段 `api_key`，收窄了允许的 `category` 枚举范围，将 `limit` 的最大值降至 50，并拒绝未声明的属性。回放五条历史调用记录会揭露四起破坏性失败，并合成具体的反例载荷。

## 集成方式与限制（Integration and limits）

基线实现支持扁平对象上的 `properties`、`required`、`additionalProperties`、`type`、`enum`、`minimum`、`maximum`、`minLength`、`maxLength`、`minItems` 和 `maxItems`。`title`、`description`、`default` 和 `examples` 等注解不会改变有效性，因此会被忽略。任何其他关键字（例如 `$ref`、`oneOf`、`pattern` 或 `format`）在两个版本之间发生变化时都会被报告为未解析变更。嵌套对象或数组 Schema 内部的变更同样会被报告为未解析变更。存在未解析变更时报告会判定为不兼容，因此 `--strict` 会失败，而不会放行无法检查的变更。

## 分阶段构建（Stages）

1. [加载带版本的工具契约与历史调用](stages/01-load-contracts-and-calls/docs/en.md)
2. [对受支持的 Schema 变更进行分类](stages/02-classify-schema-changes/docs/en.md)
3. [生成并回放破坏性调用反例](stages/03-generate-and-replay-counterexamples/docs/en.md)
4. [导出迁移测试夹具与兼容性门禁](stages/04-export-fixtures-and-ci-gate/docs/en.md)

## 一手参考资料（Primary references）

[JSON Schema 2020-12](https://json-schema.org/draft/2020-12/json-schema-validation)
[Semantic Versioning 2.0.0](https://semver.org/)
