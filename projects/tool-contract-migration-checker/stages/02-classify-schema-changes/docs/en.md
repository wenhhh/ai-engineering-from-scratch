# 对受支持的 Schema 变更进行分类（Classify supported schema changes）

第 2 阶段，共 4 阶段。开始前先阅读[第 1 阶段](../../01-load-contracts-and-calls/docs/en.md)；本阶段对比两个已加载的契约。

## 本阶段的变化（What changes）

修改 AI 智能体的工具接口时，并非所有变更都会产生相同影响。添加可选参数允许现有调用方继续保持原样运行。相反，新增必填字段、移除字段、收紧允许的数值范围或缩小允许的枚举变体，会立即破坏已部署的智能体。

本阶段的边界是 `classify_changes`。

## 推演一个具体案例（Work through one concrete case）

考虑演进一个数据库搜索工具：

```figure
pj-tool-contract-migration-checker-2
```

如果第 2 版引入了必填的 `auth_token`，或将 `max_results` 从 100 限制为 50，所有依赖更宽松契约的历史智能体计划都会被拒绝。

## 实现契约（Implement the contract）

在工作区的 `main.py` 中实现 `classify_changes(old_contract, new_contract)`。

将每个检测到的变更归类为：
- `breaking`：新增必填属性、移除属性、收窄类型、收窄枚举、收紧 minimum/maximum/minLength/maxLength，或将 `additionalProperties` 从 `True` 改为 `False`。
- `compatible`：新增可选属性、放宽类型、放宽枚举、放宽边界约束，或启用 `additionalProperties`。
- `unresolved`：位于受支持子集之外的关键字（例如 `$ref`、`oneOf`、`pattern` 或 `format`）在两个版本之间的值发生了变化，或者属性内部嵌套的 `properties`、`required`、`additionalProperties` 或 `items` 发生了变化。注解字段（`title`、`description`、`default`、`examples`）会被忽略，且未发生变更的不受支持关键字不会被报告。

每个变更对象必须包含：
```python
{
    "type": "breaking" | "compatible" | "unresolved",
    "category": str,
    "property": str,
    "description": str
}
```

## 验证并检查（Verify and inspect）

```bash
python3 scripts/project_test.py tool-contract-migration-checker --stage 2 --path learning-artifacts/tool-contract-migration-checker --strict
```

## 参考资料（References）

[Semantic Versioning 2.0.0](https://semver.org/)
