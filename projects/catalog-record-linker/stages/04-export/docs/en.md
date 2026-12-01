# 导出对照表与合并目录

第 4 阶段，共 4 阶段。导出保留原始来源的对照表和经审阅的实体。

## 构建运行机制

使用 csv.DictReader 读取 crosswalk.csv，将其 source_id 关联到原始目录，并在 merged-catalog.json 中定位对应的结果实体。

```figure
pj-catalog-record-linker-4
```

调整控件，预测中间结果，并将其与计算得到的凭据对比。交互图用于解释本阶段机制；评分会执行你的 Python 函数。

## 精确契约

输入包含 left_csv、right_csv 以及可选的 threshold。输出包括 crosswalk.csv、merged-catalog.json 和 review.html。下载 decisions.json，在 pairs 中添加 {left,right,match,values} 条目，然后传入 --decisions decisions.json。指纹校验会拒绝针对不同源输入的审阅文件。

请阅读 [API.md](../../../API.md)，包括返回字段和失败行为。首个起始工作区提供了文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。保持早期函数通过测试，因为后续阶段会组合调用它们。

## 验证实现

```bash
python3 scripts/project_test.py catalog-record-linker --stage 4 --path learning-artifacts/catalog-record-linker --strict
```

各阶段测试包含独立于演示之外的保留输入、边界情况、格式错误的数据以及一个对抗性用例。在修改规则前先检查失败的断言信息。

## 失效边界与扩展

任何相似度都不会自动合并记录。ready 表示所有已接受的合并都已解决字段冲突，并不代表每个候选项都已被检查。

完成全部四个阶段后，在你的学习者工作区中运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为你自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游使用方。
