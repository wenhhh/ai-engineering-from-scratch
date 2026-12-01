# 数据集契约门禁（Dataset Contract Gate）

定义一份小型带版本号的数据契约，检查字段类型与上下界、找出重复分组中的所有行，并将合格记录与隔离区（quarantine）分开导出。CLI 退出码用于门禁把关，而带源码行号的报告负责解释失败原因。

需要 Python 3.12 或更高版本。不需要模型凭据或任何第三方依赖。

## 构建你自己的版本

从仓库根目录执行：

```bash
python3 scripts/project_test.py dataset-contract-gate --init learning-artifacts/dataset-contract-gate
python3 scripts/project_test.py dataset-contract-gate --stage 1 --path learning-artifacts/dataset-contract-gate --strict
```

在你实现第 1 阶段之前，首次运行会有意失败。随附的 CLI 和 HTML 渲染器属于脚手架，它们会调用你的函数。请逐阶段实现，不要用参考实现替换你的工作区。

```bash
python3 scripts/project_test.py dataset-contract-gate --all --path learning-artifacts/dataset-contract-gate --strict --report completion.json
cd learning-artifacts/dataset-contract-gate
python3 cli.py samples/input.jsonl --contract samples/contract.json --output demo-output
```

## 运行参考实现

```bash
python3 scripts/project_test.py dataset-contract-gate --all --solution --strict
cd projects/dataset-contract-gate/solution
python3 cli.py samples/input.jsonl --contract samples/contract.json --output demo-output
```

在本地打开 `demo-output/review.html`。将示例输入路径替换为你自己的 JSONL 文件即可在演示之外使用本工具。[API 契约](API.md)定义了接受的输入和输出结构。

## 预期结果与集成

示例文件包含四行。第一行被接受，第二行的词元数为负数，而 id 为 sample-c 的两行均被隔离。因此凭据报告 1 行通过、3 行隔离。对于该结果，--check 会以退出码 1 退出。剔除坏行与让原始数据集通过门禁是两个独立的决策。

导出的交付物包括 `accepted.jsonl, quarantine.jsonl, receipt.json and review.html`。提供的夹具均为专门编写的示例。测试层面的保留用例会使用不同的数值和格式错误输入；仅演示运行成功不足以认定完成项目。

## 范围说明

第 1 版契约是一种原创的教学格式，并非 JSON Schema 或 Open Data Contract Standard。它支持扁平 JSON 对象、四种标量类型、必填字段、数值边界、枚举、单列唯一性以及行数上下界。缺失的可选唯一字段不会发生碰撞。重复检测使用的内存与批次大小成正比；API 将输入上限设为十万行。它不检查语义真实性或跨表外键。隔离区包含原始记录，必须保存在合适的本地位置。

## 分阶段构建

1. [校验显式质量契约](stages/01-validate-contract/docs/en.md)
2. [在不做隐式转换的前提下检查每条记录](stages/02-check-records/docs/en.md)
3. [找出重复分组中的所有行](stages/03-check-uniqueness/docs/en.md)
4. [导出分区并强制执行数据集门禁](stages/04-quarantine-and-gate/docs/en.md)

## 一手参考资料

- [Python JSON API](https://docs.python.org/3/library/json.html)
- [JSON 规范，RFC 8259](https://www.rfc-editor.org/rfc/rfc8259.html)
