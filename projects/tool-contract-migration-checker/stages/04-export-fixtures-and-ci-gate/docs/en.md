# 导出迁移测试夹具与兼容性门禁（Export migration fixtures and a compatibility gate）

第 4 阶段，共 4 阶段。开始前先阅读[第 3 阶段](../../03-generate-and-replay-counterexamples/docs/en.md)；本阶段将契约检查集成到可复用的 CI 门禁中。

## 本阶段的变化（What changes）

在现代 AI 智能体部署中，Schema 变更必须在持续集成中自动校验。本阶段构建一份完整的报告生成器、导出可复现的回归测试夹具，并提供一个在检测到破坏性 Schema 变更或回放调用失败时令 CI 构建失败的 CLI 门禁。

本阶段的边界是 `build_report`、`export_fixtures` 以及 `cli.py` 入口。

## 推演一个具体案例（Work through one concrete case）

某个 CI 拉取请求提议收紧工具参数：

```figure
pj-tool-contract-migration-checker-4
```

运行 `cli.py --old schema_v1.json --new schema_v2.json --strict` 会以状态码 `1` 退出，阻止合入，直到开发者放宽契约以恢复向后兼容性。

## 实现契约（Implement the contract）

在工作区的 `main.py` 中实现 `build_report` 和 `export_fixtures`。

- `build_report(old_contract, new_contract, changes, counterexamples, replay_result)` 生成包含 Schema 版本、工具名称、兼容性状态和各项计数的结构化摘要。
- `export_fixtures(output_path, counterexamples, broken_calls)` 写入一个结构清晰的 JSON 夹具文件，包含反例与受损调用以便回归测试。
- 随附的 `cli.py` 驱动程序将你累计完成的函数接入命令行参数。

## 验证并检查（Verify and inspect）

```bash
python3 scripts/project_test.py tool-contract-migration-checker --all --path learning-artifacts/tool-contract-migration-checker --strict
cd learning-artifacts/tool-contract-migration-checker
python3 cli.py --old samples/catalog_v1.json --new samples/catalog_v2.json --calls samples/saved_calls.json --output report.json
```

## 参考资料（References）

[持续集成与 Schema 演进](https://martinfowler.com/articles/evodb.html)
