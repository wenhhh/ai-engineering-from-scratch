# 解析并限制日志记录

> 将每一行转换为经过校验且带有位置信息的记录。

**Type:** Build
**Languages:** Rust, Python
**Stage:** 第 1 阶段，共 4 阶段
**Prerequisites:** 基础函数、集合、JSON，以及适用的前置阶段。
**Time:** 约 2 小时

## 构建目标

Rust 解析一个 UTF-8 文件，每行包含一个 LEVEL、制表符和消息正文。允许的级别为 DEBUG、INFO、WARN 或 ERROR。保留基于 1 的来源行号。有界契约最多接受 1 MiB、10,000 条记录以及每行 4096 字节。

## 示例推演

`WARN	retry request 42 after 50ms` 会变为第 1 行、级别 WARN、原始消息以及模板 `retry request # after #ms`。仅替换连续的 ASCII 数字；非 ASCII 文本保持原样。

```figure
pj-log-volume-reduction-lab-1
```

## 实现契约

`parse_logs(&str) -> Result<Vec<Record>,String>`；`Record{line:usize,level:String,message:String,template:String}`。`template(&str)->String` 将极长的连续 ASCII 数字串替换为 #。拒绝空白消息、无效级别与控制字符。

在生成部分产物之前先拒绝畸形输入。测试包含独立于演示夹具的留存记录。

## 运行你的实现

```bash
python3 scripts/project_test.py log-volume-reduction-lab --init /tmp/log-volume-reduction-lab-work
python3 scripts/project_test.py log-volume-reduction-lab --stage 1 --path /tmp/log-volume-reduction-lab-work --strict
```

初始化会复制累计脚手架，而不会覆盖你的已有工作。请在第一阶段的起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段后，请使用 README 中的命令运行你自己的输入。

## 检查与扩展

尝试输入一个 Unicode 数字。解释为什么更宽泛的数字规范化可能会意外合并本不相同的标识符。

[Go 标准库](https://pkg.go.dev/std)与 [Node 标准库](https://nodejs.org/api/)。所有夹具和实现均为原创。
