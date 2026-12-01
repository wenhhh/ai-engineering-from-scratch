# 加载带版本的工具契约与历史调用（Load versioned tool contracts and saved calls）

第 1 阶段，共 4 阶段。开始前先阅读[项目先修要求](../../../README.md)；本阶段为 Schema 对比奠定基础。

## 本阶段的变化（What changes）

当 AI 工具契约演进时，我们必须将旧 Schema 和提议的新 Schema 都解析为规范化的内部表示，并依据这些契约验证已记录的历史智能体调用。

本阶段的边界是 `load_contract`、`load_calls` 和 `validate_call`。

## 推演一个具体案例（Work through one concrete case）

工具契约规定了必填参数、属性类型以及 `enum`、`minimum` 和 `maximum` 等校验关键字。

```figure
pj-tool-contract-migration-checker-1
```

一次有效调用会提供符合声明类型的必填参数。如果某次历史调用遗漏了必填属性或违反了约束，`validate_call` 会检测出不匹配并返回结构化的问题消息。

## 实现契约（Implement the contract）

在工作区的 `main.py` 中实现 `load_contract`、`load_calls` 和 `validate_call`。

- `load_contract(raw)` 校验 `raw` 是否为包含 `type: "object"` 的字典，并返回规范化后的字典。
- `load_calls(raw)` 接收一个对象列表，其中每个对象包含一个 `arguments` 字典。
- `validate_call(contract, args)` 对照声明的属性评估调用，检查必填字段、属性类型、数值边界和枚举成员资格。

## 验证并检查（Verify and inspect）

从仓库根目录初始化一次：

```bash
python3 scripts/project_test.py tool-contract-migration-checker --init learning-artifacts/tool-contract-migration-checker
python3 scripts/project_test.py tool-contract-migration-checker --stage 1 --path learning-artifacts/tool-contract-migration-checker --strict
```

## 参考资料（References）

[JSON Schema 2020-12 校验规范](https://json-schema.org/draft/2020-12/json-schema-validation)
