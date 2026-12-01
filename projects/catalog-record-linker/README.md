# 目录记录关联器（Catalog Record Linker）

帮助图书管理员或整理者协调来自两份 CSV 导出文件中的不一致条目记录。利用规范化字段与词元相似度生成候选配对、收集明确的匹配决策，并导出保留原始来源的对照表（crosswalk）以及经过审阅的合并目录。

实现使用 Python 3.10+ 和标准库。示例均为原创教学数据。请阅读 [API.md](API.md) 了解精确的输入、输出和错误契约。

## 构建你自己的版本

```bash
python3 scripts/project_test.py catalog-record-linker --init learning-artifacts/catalog-record-linker
python3 scripts/project_test.py catalog-record-linker --stage 1 --path learning-artifacts/catalog-record-linker --strict
```

在你实现第一个契约之前，全新的起始代码会清晰地报错失败。后续阶段会保留你的源文件。随附的 CLI 和展示辅助函数属于脚手架；所有领域决策均会调用你的实现。

```bash
python3 scripts/project_test.py catalog-record-linker --all --path learning-artifacts/catalog-record-linker --strict
cd learning-artifacts/catalog-record-linker
python3 cli.py samples/input.json --output my-output
```

## 运行参考实现与自己的输入

```bash
python3 scripts/project_test.py catalog-record-linker --all --solution --strict
cd projects/catalog-record-linker/solution
python3 cli.py samples/input.json --output demo-output
python3 cli.py /absolute/path/to/your-input.json --output your-output
```

输入包含 left_csv、right_csv 以及可选的 threshold。输出包括 crosswalk.csv、merged-catalog.json 和 review.html。下载 decisions.json，在 pairs 中添加 {left,right,match,values} 条目，然后传入 --decisions decisions.json。指纹校验会拒绝针对不同源输入的审阅文件。

## 推演示例与限制

left:map-1 和 right:r-7 可能描述同一本地图集，但两条源记录均不会被丢弃。

任何相似度都不会自动合并记录。ready 表示所有已接受的合并都已解决字段冲突，并不代表每个候选项都已被检查。

## 分阶段构建

1. [以稳定的源标识符导入两份目录](stages/01-import/docs/en.md)
2. [生成候选配对并解释相似度](stages/02-candidates/docs/en.md)
3. [审阅匹配项并解决冲突字段](stages/03-decisions/docs/en.md)
4. [导出对照表与合并目录](stages/04-export/docs/en.md)

## 一手参考资料

- [技术参考](https://docs.python.org/3/library/)
