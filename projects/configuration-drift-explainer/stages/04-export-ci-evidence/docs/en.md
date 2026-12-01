# 导出已脱敏的持续集成凭据

> 生成可供助手消费而不接收密钥值的报告。

**Type:** Build
**Languages:** Go
**Stage:** 4 of 4
**Prerequisites:** 掌握基础函数、集合、JSON，以及适用的前置阶段。
**Time:** ~2 小时

## 构建目标

在 CLI 中组合各阶段逻辑。将 JSON 输出到标准输出，并可选写入权限为 0600 的文件。报告是唯一导出的数据结构。`--check` 在存在漂移时以 2 退出，完全一致时以 0 退出，输入无效或 I/O 失败时以 1 退出。

## 推演示例

运行 README 中的命令并使用 Python 加载报告：schemaVersion 为 1，变更的键为 api_token 和 timeout。在序列化字节中搜索夹具里的任一令牌都不会有任何结果。

```figure
pj-configuration-drift-explainer-4
```

## 实现契约

`Export(in Input) ([]byte,error)` 仅序列化 `Compare(in)` 的结果。CLI：`go run . --input PATH --out PATH [--check]`。go run 会包装子进程退出码，因此检查精确的退出码 2 时请先编译生成二进制文件。

在生成部分交付物之前先拒绝格式错误的输入。测试包含独立于演示夹具之外的保留记录。

## 运行你的实现

```bash
python3 scripts/project_test.py configuration-drift-explainer --init /tmp/configuration-drift-explainer-work
python3 scripts/project_test.py configuration-drift-explainer --stage 4 --path /tmp/configuration-drift-explainer-work --strict
```

初始化会复制累计脚手架而不会覆盖你的已有改动。请在第 1 阶段起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段测试后，请针对你自己的输入运行 README 中的命令。

## 检查与扩展

将构建出的二进制文件集成到持续集成中，并将已脱敏的 JSON 作为附件提供给助手。来源名称与非敏感值仍保持可见；请审慎挑选敏感键。

[Go 标准库](https://pkg.go.dev/std)与 [Node 标准库](https://nodejs.org/api/)。所有测试夹具与实现均为原创。
