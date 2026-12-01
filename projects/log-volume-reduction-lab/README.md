# 日志减量实验室（Log Volume Reduction Lab）

帮助工程师为助手构建紧凑的日志上下文。学习有界模板分组、计数与代表样本抽取，随后在人工编写的故障夹具上对比均匀采样（uniform）与稀有度感知采样（rarity-aware sampling）。最终导出压缩后的 JSONL 与覆盖率报告，展示哪些重要事件被遗漏。

仅使用标准库。共四个阶段，约八小时。评分器将验证 Rust 与 Python 实现。

## 构建步骤

1. [解析并限制日志记录](stages/01-parse-bounded-logs/docs/en.md)
2. [使用源码定位器分组重复模板](stages/02-group-templates/docs/en.md)
3. [在稀有事件上对比采样策略](stages/03-compare-samplers/docs/en.md)
4. [导出紧凑上下文与覆盖率](stages/04-export-coverage/docs/en.md)

```bash
python3 scripts/project_test.py log-volume-reduction-lab --init /tmp/log-volume-reduction-lab-work
python3 scripts/project_test.py log-volume-reduction-lab --stage 1 --path /tmp/log-volume-reduction-lab-work --strict
python3 scripts/project_test.py log-volume-reduction-lab --all --solution --strict
```

在完成实现之前，全新的起始代码会报错失败。运行参考解答永远不会授予学习者结业证书。

## 运行你自己的日志

```bash
cd projects/log-volume-reduction-lab/solution
rustc --edition 2021 main.rs -o /tmp/log-context
/tmp/log-context fixtures/burst.log 8 rarity /tmp/context.jsonl
python3 main.py fixtures/burst.log /tmp/context.jsonl --out /tmp/coverage.json
python3 demo.py
```

输入格式为 UTF-8 编码的 `LEVEL<TAB>message`，每行一条记录。Rust 工具会将连续的 ASCII 数字串替换为 `#`，按日志级别加模板进行分组，并在采样记录预算内保留代表分组。它会输出 schema-version-1 的 JSONL，其中包含全量来源计数以及首尾行号定位器。Python 消费端会独立对照原始来源校验分组标识与计数，随后报告稀有模板的覆盖率（默认频率不超过 2）。

人工编写的 200 行夹具在第 138 行包含一条磁盘已满（disk-full）事件。预算为 8 时，均匀采样会遗漏它；稀有度采样则会保留它。规范化可能会合并无关的消息，且行号范围也不是完整的来源标识列表。本工具既不脱敏敏感日志文本，也不证明保留了每一条因果线索。将上下文发送给助手前，请预先脱敏输入数据。有界核心最多接受 1 MiB、10,000 行以及每行 4096 字节。

演示程序会编译并执行实际的 Rust 实现，并将生成的两份 JSONL 文件都输入 Python 覆盖率实现中。[Rust 字符串文档](https://doc.rust-lang.org/std/string/struct.String.html)说明了 UTF-8 行为。

## 完成凭据

```bash
python3 scripts/project_test.py log-volume-reduction-lab --all --path /tmp/log-volume-reduction-lab-work --strict --report /tmp/log-volume-reduction-lab-result.json
```

本地报告属于未签名的自报凭据。可编辑交互图用于计算演示数值；CLI 则运行你的实际实现。
