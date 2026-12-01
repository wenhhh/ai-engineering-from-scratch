# 解析字幕条目并保留时间轴（Parse subtitle cues and preserve their timing）

第 1 阶段，共 4 阶段。解析字幕条目标识并保留精确的时间轴字符串。

## 构建机制（Build the mechanism）

字幕条目 map 在 00:00.000 开始，并在 00:03.000 结束。在每一次翻译过程中，它这三秒的时间窗口都会完整保留。

```figure
pj-subtitle-localization-desk-1
```

调整交互控件，先预测中间结果，再将其与计算证据进行对比。图示用于解释本阶段机制；评分器将执行你的 Python 函数。

## 精确契约（Exact contract）

实现 parse_vtt(text)。支持的子集保留字幕条目 ID、设置项和多行文本；跳过 NOTE 块，并拒绝 STYLE/REGION。

阅读 [API.md](../../../API.md)，了解返回字段和失败行为。首个起始工作区已提供文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。由于后续阶段会组合前序函数，请确保前面的函数持续通过测试。

## 验证与检查（Verify it）

```bash
python3 scripts/project_test.py subtitle-localization-desk --stage 1 --path learning-artifacts/subtitle-localization-desk --strict
```

阶段测试包含独立于演示之外的留存测试集、边界情况、格式错误数据以及对抗用例。修改规则前请先检查失败断言。

## 失效边界与扩展（Failure boundary and extension）

重叠的字幕条目是合法的；开始时间递减以及零长度的时间区间不被接受。

完成全部四个阶段后，在你的学习者工作区内运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游工具使用。
