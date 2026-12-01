# 使用源码定位器分组重复模板

> 统计重复次数，同时不丢弃其来源行范围。

**Type:** Build
**Languages:** Rust, Python
**Stage:** 第 2 阶段，共 4 阶段
**Prerequisites:** 基础函数、集合、JSON，以及适用的前置阶段。
**Time:** 约 2 小时

## 构建目标

按二元组 (level, template) 进行分组。每个分组包含总计数、首尾来源行号以及首次遇到的原始消息。对分组键排序可使序列化结果稳定。数字规范化只是一种启发式规则，并不代表语义等价。

## 示例推演

200 行的突发日志包含 199 条 WARN 重试日志与 1 条位于第 138 行的 ERROR 磁盘已满消息。其重试分组跨越第 1 行至第 200 行；磁盘分组则满足 firstLine=lastLine=138。

```figure
pj-log-volume-reduction-lab-2
```

## 实现契约

`group(&[Record])->Vec<Group>`；`Group{level,template,count,first,last,example}`。按 level/template 的字典序返回分组。来源范围包含中间空隙，并不代表区间内的每一行都属于该分组。

在生成部分产物之前先拒绝畸形输入。测试包含独立于演示夹具的留存记录。

## 运行你的实现

```bash
python3 scripts/project_test.py log-volume-reduction-lab --init /tmp/log-volume-reduction-lab-work
python3 scripts/project_test.py log-volume-reduction-lab --stage 2 --path /tmp/log-volume-reduction-lab-work --strict
```

初始化会复制累计脚手架，而不会覆盖你的已有工作。请在第一阶段的起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段后，请使用 README 中的命令运行你自己的输入。

## 检查与扩展

构造两条折叠为同一数字模板的不同消息，并讨论这种合并丢失了哪些诊断证据。

[Go 标准库](https://pkg.go.dev/std)与 [Node 标准库](https://nodejs.org/api/)。所有夹具和实现均为原创。
