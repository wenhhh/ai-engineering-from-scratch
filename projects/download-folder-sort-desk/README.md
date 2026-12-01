# 下载文件夹整理台（Download Folder Sort Desk）

结合文件元数据、内容哈希和可解释的分类评分，帮助用户整理本地下载内容。生成无冲突的目标路径提案与重复文件分组，然后导出 HTML 审阅台以及可供其他文件管理器消费的 JSON 移动计划。

实现使用 Python 3.10+ 和标准库。示例均为原创教学数据。请阅读 [API.md](API.md) 了解精确的输入、输出和错误契约。

## 构建你自己的版本

```bash
python3 scripts/project_test.py download-folder-sort-desk --init learning-artifacts/download-folder-sort-desk
python3 scripts/project_test.py download-folder-sort-desk --stage 1 --path learning-artifacts/download-folder-sort-desk --strict
```

在你实现第一个契约之前，全新的起始代码会清晰地报错失败。后续阶段会保留你的源文件。随附的 CLI 和展示辅助函数属于脚手架；所有领域决策均会调用你的实现。

```bash
python3 scripts/project_test.py download-folder-sort-desk --all --path learning-artifacts/download-folder-sort-desk --strict
cd learning-artifacts/download-folder-sort-desk
python3 cli.py samples/input.json --output my-output
```

## 运行参考实现与自己的输入

```bash
python3 scripts/project_test.py download-folder-sort-desk --all --solution --strict
cd projects/download-folder-sort-desk/solution
python3 cli.py samples/input.json --output demo-output
python3 cli.py /absolute/path/to/your-input.json --output your-output
```

输入 JSON 包含相对于 JSON 文件的 folder 路径以及可选的 occupied 目标路径字符串列表。输出包括 moves.json、duplicates.json 和 review.html。下载并编辑包含保留指纹和源路径 approved 数组的 decisions.json，然后传入 --decisions decisions.json 重新运行。文件管理器导入 review_plan(folder, json.load(open("moves.json")), decisions)，并在检查目标可用性后仅执行获批准的移动操作。

## 推演示例与限制

handout.txt 与 duplicate.txt 包含相同的字节内容。它们的文件名不同，但 SHA-256 哈希值一致。

本项目中不会实际移动任何文件。文件管理器必须在执行移动前预占目标位置并立即复核源标识；此规划门禁并非事务或操作系统级沙箱。

## 分阶段构建

1. [盘点文件并计算内容标识](stages/01-inventory/docs/en.md)
2. [根据可见文件特征为分类评分](stages/02-score/docs/en.md)
3. [规划目标路径并暴露命名冲突](stages/03-destinations/docs/en.md)
4. [为文件管理器导出经审阅的归档计划](stages/04-review/docs/en.md)

## 一手参考资料

- [技术参考](https://docs.python.org/3/library/)
