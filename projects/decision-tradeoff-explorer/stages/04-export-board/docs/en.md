# 导出选定的决策场景

> 使决策看板能够生成可复用的决策记录。

**Type:** Build
**Languages:** TypeScript
**Stage:** 4 of 4
**Prerequisites:** 掌握基础函数、集合、JSON，以及适用的前置阶段。
**Time:** ~2 小时

## 构建目标

导出 criteria.csv、decision-record.json 以及交互式 HTML 看板。滑块会重新计算评分。用户选择一个符合条件的方案，并下载当前权重、来源说明和评分行。选择排名第一的方案只是默认行为，而非强制要求。

## 推演示例

提高无障碍性权重直到开放式展厅胜出，选中它并下载记录。JSON 中的权重必须与可见滑块值一致。当用户有意选择另一个符合条件的方案时，其 chosen 字段可以与 winner 不同。

```figure
pj-decision-tradeoff-explorer-4
```

## 实现契约

`record(data,weights={},chosen?):object`；`csv(data):string`；`html(data):string`。第 1 版记录保留 criteria、options、weights、scores、chosen、winner、dominated 和 assumptions。HTML 载荷会转义闭合 script 标签；CSV 会为单元格加引号并为以公式前缀开头的文本添加前缀。

在生成部分交付物之前先拒绝格式错误的输入。测试包含独立于演示夹具之外的保留记录。

## 运行你的实现

```bash
python3 scripts/project_test.py decision-tradeoff-explorer --init /tmp/decision-tradeoff-explorer-work
python3 scripts/project_test.py decision-tradeoff-explorer --stage 4 --path /tmp/decision-tradeoff-explorer-work --strict
```

初始化会复制累计脚手架而不会覆盖你的已有改动。请在第 1 阶段起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段测试后，请针对你自己的输入运行 README 中的命令。

## 检查与扩展

将下载的记录连同其 options、criteria 和 weights 传回 score 重新计算，并在将其作为审阅凭据采纳前核对每一项得分。

[Go 标准库](https://pkg.go.dev/std)与 [Node 标准库](https://nodejs.org/api/)。所有测试夹具与实现均为原创。
