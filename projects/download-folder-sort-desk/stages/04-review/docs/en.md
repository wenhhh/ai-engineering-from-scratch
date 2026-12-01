# 为文件管理器导出经审阅的归档计划

第 4 阶段，共 4 阶段。在消费选定的移动操作前校验源标识。

## 构建运行机制

选中 handout.txt 会为该文件生成 approved=true。如果其内容在盘点之后发生变化，校验会拒绝整个计划。

```figure
pj-download-folder-sort-desk-4
```

调整控件，预测中间结果，并将其与计算得到的凭据对比。交互图用于解释本阶段机制；评分会执行你的 Python 函数。

## 精确契约

输入 JSON 包含相对于 JSON 文件的 folder 路径以及可选的 occupied 目标路径字符串列表。输出包括 moves.json、duplicates.json 和 review.html。下载并编辑包含保留指纹和源路径 approved 数组的 decisions.json，然后传入 --decisions decisions.json 重新运行。文件管理器导入 review_plan(folder, json.load(open("moves.json")), decisions)，并在检查目标可用性后仅执行获批准的移动操作。

请阅读 [API.md](../../../API.md)，包括返回字段和失败行为。首个起始工作区提供了文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。保持早期函数通过测试，因为后续阶段会组合调用它们。

## 验证实现

```bash
python3 scripts/project_test.py download-folder-sort-desk --stage 4 --path learning-artifacts/download-folder-sort-desk --strict
```

各阶段测试包含独立于演示之外的保留输入、边界情况、格式错误的数据以及一个对抗性用例。在修改规则前先检查失败的断言信息。

## 失效边界与扩展

本项目中不会实际移动任何文件。文件管理器必须在执行移动前预占目标位置并立即复核源标识；此规划门禁并非事务或操作系统级沙箱。

完成全部四个阶段后，在你的学习者工作区中运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为你自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游使用方。
