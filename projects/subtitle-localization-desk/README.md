# 字幕本地化工作台（Subtitle Localization Desk）

帮助课程作者通过术语表、可选的真实翻译服务商以及显式审阅步骤，本地化所提供的 WebVTT 字幕。保留字幕条目的标识和时间戳，标记超出所选阅读速率预算的文本，并导出经过审阅的字幕及双栏对照的 HTML 工作台。

本实现使用 Python 3.10+ 和标准库。示例均为原创教学数据。精确的输入、输出与错误契约请阅读 [API.md](API.md)。

## 构建自己的版本（Build your version）

```bash
python3 scripts/project_test.py subtitle-localization-desk --init learning-artifacts/subtitle-localization-desk
python3 scripts/project_test.py subtitle-localization-desk --stage 1 --path learning-artifacts/subtitle-localization-desk --strict
```

在实现第一个契约前，全新的起始代码会清晰地报错失败。后续阶段会保留你的源文件。随附的 CLI 和展示辅助函数属于脚手架；所有领域决策都会调用你的实现。

```bash
python3 scripts/project_test.py subtitle-localization-desk --all --path learning-artifacts/subtitle-localization-desk --strict
cd learning-artifacts/subtitle-localization-desk
python3 cli.py samples/input.json --output my-output
```

## 运行参考实现并传入自定义输入（Run the reference and your own input）

```bash
python3 scripts/project_test.py subtitle-localization-desk --all --solution --strict
cd projects/subtitle-localization-desk/solution
python3 cli.py samples/input.json --output demo-output
python3 cli.py /absolute/path/to/your-input.json --output your-output
```

输入 JSON 包含 vtt、translations、glossary 和可选的 cps。输出为 review.html 和 translation-decisions.json。下载 decisions.json，编辑字幕文本和 approved 标志，然后使用 --decisions decisions.json 重新运行。只有当所有字幕条目都已批准时才会生成 reviewed.vtt；超出阅读预算的字幕条目还需要设置 override_budget=true。可使用 parse_vtt 或支持 WebVTT 轨道的视频播放器来读取 reviewed.vtt。

## 推演示例与限制（Worked example and limits）

字幕条目 map 在 00:00.000 开始，并在 00:03.000 结束。在每一次翻译过程中，它这三秒的时间窗口都会完整保留。

离线核心仅使用传入的翻译映射，不会调用在线翻译服务商。可选的服务商适配器可以填充相同的 translations 映射；但每条结果仍需人工审阅。语义质量取决于双语审阅者。

## 分阶段构建（Stages）

1. [解析字幕条目并保留时间轴](stages/01-cues/docs/en.md)
2. [将术语表应用于翻译候选](stages/02-glossary/docs/en.md)
3. [检查字幕长度、术语与语义](stages/03-reading-budget/docs/en.md)
4. [导出本地化字幕及其审阅决策](stages/04-review-export/docs/en.md)

## 一手参考资料（Primary references）

- [技术参考资料](https://www.w3.org/TR/webvtt1/)
