# 对比生效配置值

> 区分相同、变更、缺失与意外出现的键。

**Type:** Build
**Languages:** Go
**Stage:** 3 of 4
**Prerequisites:** 掌握基础函数、集合、JSON，以及适用的前置阶段。
**Time:** ~2 小时

## 构建目标

将预期的解析值与观测到的标量映射进行对比。为并集中的每个键输出一行按序排列的结果。缺失的键不同于存在的 null。在脱敏之前判断相等性，这样两个不同的密钥值仍会报告为已变更。

## 推演示例

生效的 timeout 为 5，但观测到的 timeout 为 30，因此 kind 为 changed。api_token 也发生了变更，但展示的两个值以及每条历史值都会变成 [REDACTED]。region 保持 equal。

```figure
pj-configuration-drift-explainer-3
```

## 实现契约

`Compare(in Input) Report` 返回 `schemaVersion:1`、`drift:boolean` 以及排序后的 `changes`。每一行包含 `key`、`kind`、`expected`、`observed`、`history` 和 `redacted`。敏感键按不区分大小写的方式匹配 password/secret/token/api-key/credential 或显式的 sensitive 列表。

在生成部分交付物之前先拒绝格式错误的输入。测试包含独立于演示夹具之外的保留记录。

## 运行你的实现

```bash
python3 scripts/project_test.py configuration-drift-explainer --init /tmp/configuration-drift-explainer-work
python3 scripts/project_test.py configuration-drift-explainer --stage 3 --path /tmp/configuration-drift-explainer-work --strict
```

初始化会复制累计脚手架而不会覆盖你的已有改动。请在第 1 阶段起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段测试后，请针对你自己的输入运行 README 中的命令。

## 检查与扩展

为持续集成使用方添加一份显式允许列表（allowlist），使其仅将选定的漂移行视为阻塞项。

[Go 标准库](https://pkg.go.dev/std)与 [Node 标准库](https://nodejs.org/api/)。所有测试夹具与实现均为原创。
