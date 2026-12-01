# 将术语表应用于翻译候选（Apply a glossary to translation proposals）

第 2 阶段，共 4 阶段。将经过审阅的术语表应用于传入的翻译候选。

## 构建机制（Build the mechanism）

一份独立编写的西班牙语翻译候选写着 "Abre el map"。术语表条目 map→mapa 会把该残留术语替换为 "Abre el mapa"。

```figure
pj-subtitle-localization-desk-2
```

调整交互控件，先预测中间结果，再将其与计算证据进行对比。图示用于解释本阶段机制；评分器将执行你的 Python 函数。

## 精确契约（Exact contract）

实现 propose(cues,translations,glossary)。无需调用服务商；translations 是传入的目标语言文本，而非凭空生成的机器输出。

阅读 [API.md](../../../API.md)，了解返回字段和失败行为。首个起始工作区已提供文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。由于后续阶段会组合前序函数，请确保前面的函数持续通过测试。

## 验证与检查（Verify it）

```bash
python3 scripts/project_test.py subtitle-localization-desk --stage 2 --path learning-artifacts/subtitle-localization-desk --strict
```

阶段测试包含独立于演示之外的留存测试集、边界情况、格式错误数据以及对抗用例。修改规则前请先检查失败断言。

## 失效边界与扩展（Failure boundary and extension）

术语表无法翻译语法或完整语义。缺失翻译候选的条目将保留源文本，并带有 translation_missing 标记。

完成全部四个阶段后，在你的学习者工作区内运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游工具使用。
