# 加载具名配置层

> 在对比环境之前先拒绝存在歧义的配置。

**Type:** Build
**Languages:** Go
**Stage:** 1 of 4
**Prerequisites:** 掌握基础函数、集合、JSON，以及适用的前置阶段。
**Time:** ~2 小时

## 构建目标

为最大 1 MiB 的 JSON 对象实现 `Load`，其中包含有序的 `layers`、必需的 `observed` 以及可选的 `sensitive` 精确键名列表。层名称必须唯一。本工具使用扁平的标量键；使用前应显式将嵌套配置扁平化。

## 推演示例

夹具在 defaults.json 中声明了 timeout 为 30，随后在 env:TIMEOUT 中声明了 timeout 为 5。两个值在输入解析后都会保留下来。嵌套的 timeout 对象会被拒绝，因为本契约不隐含深度合并策略。

```figure
pj-configuration-drift-explainer-1
```

## 实现契约

`Load(data []byte) (Input, error)` 返回带类型的 `Layer{Name, Values}` 记录。拒绝未知的顶层/层字段、尾部多余 JSON、null 映射、重复名称以及空白键名。标量可以是 null、字符串、布尔值或数值。

在生成部分交付物之前先拒绝格式错误的输入。测试包含独立于演示夹具之外的保留记录。

## 运行你的实现

```bash
python3 scripts/project_test.py configuration-drift-explainer --init /tmp/configuration-drift-explainer-work
python3 scripts/project_test.py configuration-drift-explainer --stage 1 --path /tmp/configuration-drift-explainer-work --strict
```

初始化会复制累计脚手架而不会覆盖你的已有改动。请在第 1 阶段起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段测试后，请针对你自己的输入运行 README 中的命令。

## 检查与扩展

添加一个独立的 JSON 扁平化适配器，并明确规定数组是否应视为原子值。

[Go 标准库](https://pkg.go.dev/std)与 [Node 标准库](https://nodejs.org/api/)。所有测试夹具与实现均为原创。
