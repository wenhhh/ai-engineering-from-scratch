# 导出本地化字幕及其审阅决策（Export localized captions and their review decisions）

第 4 阶段，共 4 阶段。在生成本地化 WebVTT 前要求显式审阅。

## 构建机制（Build the mechanism）

审阅者缩短了一段过长的西班牙语字幕，批准每一条字幕并下载决策文件。导出的时间戳和字幕条目标识与原始文件一致。

```figure
pj-subtitle-localization-desk-4
```

调整交互控件，先预测中间结果，再将其与计算证据进行对比。图示用于解释本阶段机制；评分器将执行你的 Python 函数。

## 精确契约（Exact contract）

输入 JSON 包含 vtt、translations、glossary 和可选的 cps。输出为 review.html 和 translation-decisions.json。下载 decisions.json，编辑字幕文本和 approved 标志，然后使用 --decisions decisions.json 重新运行。只有当所有字幕条目都已批准时才会生成 reviewed.vtt；超出阅读预算的字幕条目还需要设置 override_budget=true。可使用 parse_vtt 或支持 WebVTT 轨道的视频播放器来读取 reviewed.vtt。

阅读 [API.md](../../../API.md)，了解返回字段和失败行为。首个起始工作区已提供文件 I/O 和 HTML 展示；请在 `main.py` 中实现领域函数。由于后续阶段会组合前序函数，请确保前面的函数持续通过测试。

## 验证与检查（Verify it）

```bash
python3 scripts/project_test.py subtitle-localization-desk --stage 4 --path learning-artifacts/subtitle-localization-desk --strict
```

阶段测试包含独立于演示之外的留存测试集、边界情况、格式错误数据以及对抗用例。修改规则前请先检查失败断言。

## 失效边界与扩展（Failure boundary and extension）

离线核心仅使用传入的翻译映射，不会调用在线翻译服务商。可选的服务商适配器可以填充相同的 translations 映射；但每条结果仍需人工审阅。语义质量取决于双语审阅者。

完成全部四个阶段后，在你的学习者工作区内运行 `python3 cli.py samples/input.json --output my-output`。将示例路径替换为自己的 JSON 文档，检查输出文件，并将导出的交付物提供给项目 README 中说明的下游工具使用。
