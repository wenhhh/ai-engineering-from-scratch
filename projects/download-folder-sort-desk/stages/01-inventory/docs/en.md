# 盘点文件并计算内容标识

第 1 阶段，共 4 阶段。对字节计算哈希并保留相对于根目录的文件标识。

## 构建运行机制

handout.txt 与 duplicate.txt 包含相同的字节内容。它们的文件名不同，但 SHA-256 哈希值一致。

```figure
pj-download-folder-sort-desk-1
```

调整控件，预测中间结果，并将其与计算得到的凭据对比。交互图用于解释本阶段机制；评分会执行你的 Python 函数。

## 精确契约

实现 inventory(folder)，流式读取常规文件并拒绝符号链接。

请阅读 [API.md](../../../API.md)，包括返回字段和失败行为。首个起始工作区提供了文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。保持早期函数通过测试，因为后续阶段会组合调用它们。

## 验证实现

```bash
python3 scripts/project_test.py download-folder-sort-desk --stage 1 --path learning-artifacts/download-folder-sort-desk --strict
```

各阶段测试包含独立于演示之外的保留输入、边界情况、格式错误的数据以及一个对抗性用例。在修改规则前先检查失败的断言信息。

## 失效边界与扩展

符号链接可能会逃逸所选根目录。盘点过程会拒绝它；文件内容绝不会被执行。

完成全部四个阶段后，在你的学习者工作区中运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为你自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游使用方。
