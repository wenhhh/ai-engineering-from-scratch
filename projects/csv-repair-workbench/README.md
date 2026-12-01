# CSV 修复工作台（CSV Repair Workbench）

帮助电子表格所有者通过一组显式转换序列修复不一致的标签、日期与缺失值。预览每一个发生变更的单元格、将存在歧义的情况保留供人工审阅，并导出清洗后的 CSV、可复用的转换配方以及 HTML 前后对比报告。

实现使用 Python 3.10+ 和标准库。示例均为原创教学数据。请阅读 [API.md](API.md) 了解精确的输入、输出和错误契约。

## 构建你自己的版本

```bash
python3 scripts/project_test.py csv-repair-workbench --init learning-artifacts/csv-repair-workbench
python3 scripts/project_test.py csv-repair-workbench --stage 1 --path learning-artifacts/csv-repair-workbench --strict
```

在你实现第一个契约之前，全新的起始代码会清晰地报错失败。后续阶段会保留你的源文件。随附的 CLI 和展示辅助函数属于脚手架；所有领域决策均会调用你的实现。

```bash
python3 scripts/project_test.py csv-repair-workbench --all --path learning-artifacts/csv-repair-workbench --strict
cd learning-artifacts/csv-repair-workbench
python3 cli.py samples/input.json --output my-output
```

## 运行参考实现与自己的输入

```bash
python3 scripts/project_test.py csv-repair-workbench --all --solution --strict
cd projects/csv-repair-workbench/solution
python3 cli.py samples/input.json --output demo-output
python3 cli.py /absolute/path/to/your-input.json --output your-output
```

JSON 输入包含 csv 文本、aliases 和 date_columns。输出包括 cleaned.csv、recipe.json、receipt.json 和 review.html。从 HTML 下载 decisions.json，向 cells 中添加 {row,column,value} 条目，然后通过 --decisions decisions.json 运行同一命令。使用 --recipe recipe.json 可在另一份兼容表格上重放导出的配方。下游使用方通过 csv.DictReader 读取 cleaned.csv。

## 推演示例与限制

示例包含 North Garden、north garden 和 N. Garden。在修改任何内容之前，保留它们的原始拼写和行号。

仅识别斜杠日期与 ISO 日期。审阅用于解决待定日期单元格；不宣称具备区域设置或语义推断能力。

## 分阶段构建

1. [剖析列并保留原始单元格](stages/01-profile/docs/en.md)
2. [提出显式的规范化规则](stages/02-rules/docs/en.md)
3. [预览变更并审阅歧义值](stages/03-preview/docs/en.md)
4. [导出可复用的修复配方与清洗后表格](stages/04-export/docs/en.md)

## 一手参考资料

- [技术参考](https://docs.python.org/3/library/)
