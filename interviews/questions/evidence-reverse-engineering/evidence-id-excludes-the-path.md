---
id: evidence-id-excludes-the-path
title: 两台机器得出同一 ID，删掉一行后导入却被拒
card: evidence-reverse-engineering
kind: concept
level: 2
roles: [agentic-ai-engineer, ai-evaluation-reliability-engineer, ai-data-engineer]
rounds: [screen, debugging]
tags: [reverse-engineering, evidence, content-hash, canonical-json, integrity]
minutes: 8
lessons: [phases/13-tools-and-protocols/35-evidence-confidence-and-unknowns]
manuals: [reverse-engineering-101#s-the-evidence-record, reverse-engineering-101#s-ref-errors]
practice: []
cheatsheet: [reverse-engineering]
related: [evidence-reverse-engineering/observed-derived-inferred]
updated: 2026-11-03
---

两台机器在不同文件夹中分析同一个目标文件，得到了完全相同的 `ev_` ID。一名同事复制了其中一条记录并删掉了一句局限性说明以精简篇幅，结果该文件再也无法导入。后来一份由旧版工具写出、未经任何修改的证据包也以同样的方式失败了。请依据 ID 生成规则解释这三种结果。

## Short answer

每份证据条目的标识符本质上是内容哈希：它是由前缀 `ev_` 加上对记录投影做 RFC 8785 规范化 JSON 后的 SHA-256 摘要，该投影保留目标的 `digest`、`format` 与 `architecture`，丢弃 `name` 与 `local_path`，并对包括 `raw_result` 和所有局限性说明在内的其余全部字段计算哈希。因此移动文件路径后 ID 保持不变，删减一条局限性说明会改变内容导致校验器以「Evidence semantic identifier does not match its record」拒绝导入，而旧版证据包失败则是因为 ID 计算规则本身升级了：旧版把值为 `null` 的 `relationship_coverage` 排除在哈希之外，而当前版本会将其纳入哈希，所以第一条带 `null` 覆盖率的记录就会触发 `evidence_integrity_mismatch`。已保存的证据不做迁移，必须用当前运行的版本重新生成。

## Full answer

### 计算配方

规范化 JSON（Canonical JSON）会对对象键排序、剔除多余空白并统一数字和字符串的表示形式。对于数值全为整数的记录，使用标准库 `json.dumps` 配合按键排序和紧凑分隔符就能产出完全一致的字节序列，这也是用几行 Python 或 Node 代码就能重算每条采集记录 ID 的原因。浮点数在哈希前会被拒绝，因为规范化格式与各语言运行时的打印表现可能存在差异。分析配置摘要则单独对 `{provider, parameters}` 计算 SHA-256，若配置中的 provider 与记录中的不一致也会被拒绝。

### 哪些在哈希内，哪些在哈希外

`subject` 中的路径处于哈希之外。其他任何位置出现的路径则都在哈希之内：两份采集文件曾因采集套件在 `normalized_result` 和 `locations` 内对目录做了脱敏替换而无法匹配，这意味着如果记录在那些字段里写入了宿主机路径，每台机器算出的 ID 都会不同。在你自己构建的记录中务必把路径排除在结果和位置字段之外。局限性说明之所以刻意纳入正文哈希，是因为删掉一条局限性会让记录显得比事实依据更强，且后续读者无法察觉并修复，因此必须让 ID 校验失效。

### 不重算哈希的重绑定

记录可以通过重新绑定（Rebind）在新路径下展示，只要 digest、format 或 architecture 不同就会拒绝。快照重放把当前打开目标的新路径写入已存记录时同理：`evidence_id` 不会改变，因为路径本来就不参与哈希。

### 标准错误信封

每条错误都带有相同的结构字段：`code`、`category`、`message`、`retryable`、`remediation.action` 以及可选的 `details`。被拒绝的证据包会按索引指明出错的记录以及失败字段。`invalid_request` 在修正参数后可重试，而 `evidence_integrity_mismatch` 不可重试。

## Follow-ups

- **Level 2:** 为什么要把文件路径彻底排除在哈希之外？ Expected: 对同一批字节的相同观测应当在任何机器、任何目录下都拥有唯一一致的 ID；身份标识属于内容本身，而不是文件存放在哪里。
- **Level 3:** 某个生产者在 `locations` 里写入了绝对路径，当同事导入该证据包时会发生什么？ Expected: 未经修改的包依然能导入，因为存入的路径哈希与存入的 ID 吻合；但在同事机器上重新观测同一目标会带上对方的路径从而产生不同 ID，任何试图脱敏掩盖路径的编辑都会破坏 ID。位置信息（locations）只应存放地址与相对产物路径，不能放宿主机路径。
- **Level 3:** 为什么局限性说明要作为实质内容纳入哈希，而不是当作注释忽略？ Expected: 缺少局限性说明会让记录宣称超出分析引擎实际能力范围的结论，而下游消费者无从分辨。
- **Level 4:** 遇到旧版本导出的证据包该如何处理？ Expected: 用当前运行的版本重新生成，因为规则已经变更且旧 ID 不支持迁移；绝不能手工修改 ID 字段。

## Wrong answers

- "ID 只是写入时分配的随机标识符。" 它是内容哈希，正因如此两台机器才能独立算出相同的 ID。
- "删减局限性说明可以节省上下文词元。" 每一条局限性都参与哈希。删减后沿用旧 `evidence_id` 会直接被拒，同时读者也会失去事实边界信息。
- "手动改一下 ID 字段就能让证据包导入。" 校验器会根据内容重新计算哈希，手工修补的 ID 依然会触发不匹配错误。

## Taught in

[证据记录章节](../../../manuals/reverse-engineering-101/sections/5-1-the-evidence-record.md)给出了字段投影与重算 ID 的脚本，[错误参考章节](../../../manuals/reverse-engineering-101/sections/r-3-errors.md)展示了被拒证据包示例，而[证据课程](../../../phases/13-tools-and-protocols/35-evidence-confidence-and-unknowns/)用 Python 重算了每一条录制的哈希。
