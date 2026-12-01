# 生成候选配对并解释相似度

第 2 阶段，共 4 阶段。使用加权词元重叠度对可解释的配对进行排序。

## 构建运行机制

"River Atlas" 与 "Atlas" 的标题重叠度为 1/2。作者 Ada 匹配后得到 0.8×0.5+0.2×1=0.6。

```figure
pj-catalog-record-linker-2
```

调整控件，预测中间结果，并将其与计算得到的凭据对比。交互图用于解释本阶段机制；评分会执行你的 Python 函数。

## 精确契约

实现 candidates(left,right,threshold=0.25)，同时报告两个分量得分。

请阅读 [API.md](../../../API.md)，包括返回字段和失败行为。首个起始工作区提供了文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。保持早期函数通过测试，因为后续阶段会组合调用它们。

## 验证实现

```bash
python3 scripts/project_test.py catalog-record-linker --stage 2 --path learning-artifacts/catalog-record-linker --strict
```

各阶段测试包含独立于演示之外的保留输入、边界情况、格式错误的数据以及一个对抗性用例。在修改规则前先检查失败的断言信息。

## 失效边界与扩展

词元匹配只生成候选项。"River Atlas" 与 "River Atlas Junior" 可能是不同的版本。

完成全部四个阶段后，在你的学习者工作区中运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为你自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游使用方。
