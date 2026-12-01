# 以稳定的源标识符导入两份目录

第 1 阶段，共 4 阶段。保留稳定的 ID 与原始目录字段。

## 构建运行机制

left:map-1 和 right:r-7 可能描述同一本地图集，但两条源记录均不会被丢弃。

```figure
pj-catalog-record-linker-1
```

调整控件，预测中间结果，并将其与计算得到的凭据对比。交互图用于解释本阶段机制；评分会执行你的 Python 函数。

## 精确契约

实现 import_catalog(text, source)；要求包含 id,title 列并保留 source/source_id 字段。

请阅读 [API.md](../../../API.md)，包括返回字段和失败行为。首个起始工作区提供了文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。保持早期函数通过测试，因为后续阶段会组合调用它们。

## 验证实现

```bash
python3 scripts/project_test.py catalog-record-linker --stage 1 --path learning-artifacts/catalog-record-linker --strict
```

各阶段测试包含独立于演示之外的保留输入、边界情况、格式错误的数据以及一个对抗性用例。在修改规则前先检查失败的断言信息。

## 失效边界与扩展

重复的 ID 会导致决策产生歧义。在生成候选配对前就应将其拒绝。

完成全部四个阶段后，在你的学习者工作区中运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为你自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游使用方。
