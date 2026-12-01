# 检查字幕长度、术语与语义（Review cue length, terminology and meaning）

第 3 阶段，共 4 阶段。在不移动时间戳的前提下计算阅读压力。

## 构建机制（Build the mechanism）

一条 3 秒长的字幕在每秒 12 个字符的速率下拥有 36 个非空白字符的预算。超出该长度的字幕会被标记为需要修改。

```figure
pj-subtitle-localization-desk-3
```

调整交互控件，先预测中间结果，再将其与计算证据进行对比。图示用于解释本阶段机制；评分器将执行你的 Python 函数。

## 精确契约（Exact contract）

实现 inspect(proposals,cps=17)，在统计可见非空白码位前先剥离字幕标签。

阅读 [API.md](../../../API.md)，了解返回字段和失败行为。首个起始工作区已提供文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。由于后续阶段会组合前序函数，请确保前面的函数持续通过测试。

## 验证与检查（Verify it）

```bash
python3 scripts/project_test.py subtitle-localization-desk --stage 3 --path learning-artifacts/subtitle-localization-desk --strict
```

阶段测试包含独立于演示之外的留存测试集、边界情况、格式错误数据以及对抗用例。修改规则前请先检查失败断言。

## 失效边界与扩展（Failure boundary and extension）

码位计数是一种透明的近似指标，并不等同于特定语言的实际阅读速度。术语表检查也不能证明语义正确。

完成全部四个阶段后，在你的学习者工作区内运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游工具使用。
