# 解析优先级并保留来源历史

> 在选用最后声明的值的同时保留所有被遮蔽的设置。

**Type:** Build
**Languages:** Go
**Stage:** 2 of 4
**Prerequisites:** 掌握基础函数、集合、JSON，以及适用的前置阶段。
**Time:** ~2 小时

## 构建目标

基于已校验的配置层实现 `Resolve`。后一层覆盖前一层。按顺序为每个键保留所有来源名称与值。解析属于内部操作，其中可能包含密钥；只有脱敏后的报告才可安全导出。

## 推演示例

timeout 的历史记录为 [(defaults.json,30),(env:TIMEOUT,5)]，生效值为 5。不相关的 region 值保留在局部。显式的 null 会替换先前的值，而不是删除该键。

```figure
pj-configuration-drift-explainer-2
```

## 实现契约

`Resolve(layers []Layer) map[string]Effective`，其中 `Effective{Value any, History []Source}` 且 `Source{Layer string, Value any}`。空层列表会生成空映射。

在生成部分交付物之前先拒绝格式错误的输入。测试包含独立于演示夹具之外的保留记录。

## 运行你的实现

```bash
python3 scripts/project_test.py configuration-drift-explainer --init /tmp/configuration-drift-explainer-work
python3 scripts/project_test.py configuration-drift-explainer --stage 2 --path /tmp/configuration-drift-explainer-work --strict
```

初始化会复制累计脚手架而不会覆盖你的已有改动。请在第 1 阶段起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段测试后，请针对你自己的输入运行 README 中的命令。

## 检查与扩展

比较显式 null、缺失键与空字符串。它们代表三种不同的生效配置状态。

[Go 标准库](https://pkg.go.dev/std)与 [Node 标准库](https://nodejs.org/api/)。所有测试夹具与实现均为原创。
