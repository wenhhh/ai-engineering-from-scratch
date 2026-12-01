# 规划目标路径并暴露命名冲突

第 3 阶段，共 4 阶段。在规划下一个文件前先预占每个目标路径。

## 构建运行机制

两个 note.txt 文件分别规划为 documents/note.txt 与 documents/note-2.txt。已存在的占用路径也参与同一个冲突检测集合。

```figure
pj-download-folder-sort-desk-3
```

调整控件，预测中间结果，并将其与计算得到的凭据对比。交互图用于解释本阶段机制；评分会执行你的 Python 函数。

## 精确契约

实现 plan_moves(records, occupied=None)；分组中包含共享同一内容摘要的每一个源文件。

请阅读 [API.md](../../../API.md)，包括返回字段和失败行为。首个起始工作区提供了文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。保持早期函数通过测试，因为后续阶段会组合调用它们。

## 验证实现

```bash
python3 scripts/project_test.py download-folder-sort-desk --stage 3 --path learning-artifacts/download-folder-sort-desk --strict
```

各阶段测试包含独立于演示之外的保留输入、边界情况、格式错误的数据以及一个对抗性用例。在修改规则前先检查失败的断言信息。

## 失效边界与扩展

对目标路径进行大小写折叠以避免常见的大小写不敏感文件系统冲突。重复字节文件仅作报告，绝不删除。

完成全部四个阶段后，在你的学习者工作区中运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为你自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游使用方。
