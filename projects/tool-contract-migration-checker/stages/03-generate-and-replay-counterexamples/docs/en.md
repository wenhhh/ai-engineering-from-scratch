# 生成并回放破坏性调用反例（Generate and replay breaking-call counterexamples）

第 3 阶段，共 4 阶段。开始前先阅读[第 2 阶段](../../02-classify-schema-changes/docs/en.md)；本阶段将分类后的变更转化为具体的失败调用夹具。

## 本阶段的变化（What changes）

静态 Schema 差异只在抽象层面上展示改动，但开发者需要具体的反例：一个能够通过旧契约却无法通过新契约的精确载荷。此外，通过两个校验器运行已记录的生产环境工具调用，可以揭示实际历史用法是否受到破坏。

本阶段的边界是 `generate_counterexamples` 和 `replay_calls`。

## 推演一个具体案例（Work through one concrete case）

当引入新的必填字段 `session_id` 时：

```figure
pj-tool-contract-migration-checker-3
```

合成器创建一个省略 `session_id` 的最小载荷（满足旧契约），并验证它在新契约下因 `"missing required property: session_id"` 错误而失败。

## 实现契约（Implement the contract）

在工作区的 `main.py` 中实现 `generate_counterexamples(old_contract, new_contract)` 和 `replay_calls(old_contract, new_contract, calls)`。

- `generate_counterexamples` 会尝试为每项破坏性变更构造一个最小载荷：新增必填字段、移除属性、收窄或新引入的枚举、收窄类型、收紧边界以及封闭 Schema。只有在确认该载荷能够通过旧契约且无法通过新契约后才会保留；若没有任何候选满足条件，则不对该变更输出错误反例。
- `replay_calls` 将已保存的历史调用划分为：
  - `preserved`：在旧契约和新契约下均有效。
  - `broken`：在旧契约下有效，但被新契约拒绝。
  - `already_invalid`：在旧契约下即被拒绝。
  - `breaking_rate`：`len(broken) / (len(preserved) + len(broken))`（若分母为空则为 0.0）。

## 验证并检查（Verify and inspect）

```bash
python3 scripts/project_test.py tool-contract-migration-checker --stage 3 --path learning-artifacts/tool-contract-migration-checker --strict
```

## 参考资料（References）

[基于属性的生成式测试](https://hypothesis.works/)
