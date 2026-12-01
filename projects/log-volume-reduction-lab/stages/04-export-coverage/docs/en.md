# 导出紧凑上下文与覆盖率

> 衡量哪些诊断模板在压缩后得以保留。

**Type:** Build
**Languages:** Rust, Python
**Stage:** 第 4 阶段，共 4 阶段
**Prerequisites:** 基础函数、集合、JSON，以及适用的前置阶段。
**Time:** 约 2 小时

## 构建目标

Rust 紧凑输出为每个保留下来的模板发射一个 JSON 对象，其中的计数来自完整来源日志流。Python 对照原始来源校验导出的分组，并计算稀有模板覆盖率。任何 JSONL 使用方都可以读取该上下文。

## 示例推演

均匀采样输出只保留一个模板，代表 199 条来源记录；rareCoverage 为 0。稀有度采样输出保留两个模板，代表全部 200 条记录；rareCoverage 为 1。这衡量的是模板覆盖情况，而非词元节省量或因果理解。

```figure
pj-log-volume-reduction-lab-4
```

## 实现契约

Rust 的 `compact(&[Record],&[Record])->String`；JSONL 字段为 `schemaVersion,level,template,count,firstLine,lastLine,example`。Python 的 `coverage(source:str,compact:str,rare_max:int=2)->dict` 会拒绝未知分组、重复项、计数不匹配以及无效定位器。

在生成部分产物之前先拒绝畸形输入。测试包含独立于演示夹具的留存记录。

## 运行你的实现

```bash
python3 scripts/project_test.py log-volume-reduction-lab --init /tmp/log-volume-reduction-lab-work
python3 scripts/project_test.py log-volume-reduction-lab --stage 4 --path /tmp/log-volume-reduction-lab-work --strict
```

初始化会复制累计脚手架，而不会覆盖你的已有工作。请在第一阶段的起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段后，请使用 README 中的命令运行你自己的输入。

## 检查与扩展

修改 rare_max 并对比召回率。另外单独增加字节大小指标；一条很长的示例消息可能使更少的行数反而占用比预期更大的体积。

[Rust 集合](https://doc.rust-lang.org/std/collections/)与 [Python JSON](https://docs.python.org/3/library/json.html)。
