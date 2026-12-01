---
id: localization-workbenches
title: 本地化与术语表工具
code: LG
subtitle: 运行、输入并检查三个审校优先的本地化项目。选择多语言模型与源语言。
hue: 28
sources: phases/05-nlp-foundations-to-advanced/18-multilingual-nlp, projects/subtitle-localization-desk, projects/ui-string-localization-workbench, projects/glossary-hovercard-publisher
source_hash: 8406a26bb6811eb3
---

## 三大项目并排对比
type: comparison
span: 2
from: projects/subtitle-localization-desk/README.md, projects/subtitle-localization-desk/project.json, projects/subtitle-localization-desk/solution/cli.py, projects/ui-string-localization-workbench/README.md, projects/ui-string-localization-workbench/solution/cli.ts, projects/glossary-hovercard-publisher/README.md, projects/glossary-hovercard-publisher/solution/cli.ts

| 维度 | 字幕本地化工作台（Subtitle Localization Desk） | UI 字符串本地化工作台 | 术语表悬浮卡发布器 |
|---|---|---|---|
| 构建产物 | 审校后的 WebVTT 与 HTML 审校台 | 审校后的区域设置 JSON 与预览页 | 带注解的 HTML 课程页 |
| 开发语言 | Python 3.10+ | Node 22.18 及以上 | Node 22.18 及以上 |
| 输入字段 | `vtt`、`translations`、`glossary`、`cps` | `locale`、`messages`、`proposals`、`values` | `glossary`、`lesson` |
| 输出文件 | `review.html`、`translation-decisions.json`、`reviewed.vtt` | `locale.json`、`unresolved-strings.json`、`report.html` | `report.html`、`glossary.json`、`coverage.json` |
| 审校文件 | `--decisions decisions.json` | 第三个参数 `locale-review.json` | 无 |
| 硬性门禁 | 仅当所有字幕条目（cue）均获批时生成 `reviewed.vtt` | 仅在无问题时允许批准 | 括号/标签平衡的 HTML 子集 |

## 运行参考实现
type: command-table
from: projects/subtitle-localization-desk/README.md, projects/ui-string-localization-workbench/README.md, projects/ui-string-localization-workbench/solution/cli.ts, projects/glossary-hovercard-publisher/README.md

| 命令 | 作用 |
|---|---|
| `python3 cli.py samples/input.json --output demo-output` | 使用示例输入运行字幕工作台 |
| `python3 cli.py <input.json> --output <dir>` | 使用自定义输入运行字幕工作台 |
| `node cli.ts sample.json output` | 运行 UI 工作台或术语表发布器 |
| `node cli.ts <input.json> <dir> <review.json>` | 附带审校文件运行 UI 工作台 |
| `node cli.ts --help` | 打印参数说明行 |

## 构建与评测你的实现
type: task-table
span: 2
from: projects/subtitle-localization-desk/README.md, projects/ui-string-localization-workbench/README.md, projects/glossary-hovercard-publisher/README.md

| 任务 | 代码 |
|---|---|
| 生成起步模板 | `python3 scripts/project_test.py <project> --init <dir>` |
| 评测单个阶段 | `python3 scripts/project_test.py <project> --stage 1 --path <dir> --strict` |
| 评测全部阶段 | `python3 scripts/project_test.py <project> --all --path <dir> --strict` |
| 保存完成报告 | `--report completion.json` |
| 评测参考实现 | `python3 scripts/project_test.py <project> --all --solution --strict` |

## 字幕工作台流水线
type: flow
from: projects/subtitle-localization-desk/API.md, projects/subtitle-localization-desk/solution/main.py, projects/subtitle-localization-desk/solution/cli.py

1. **parse_vtt**: 将 WebVTT 解析为字幕条目（cue），保留时间戳字符串，并为无 id 的条目分配 `cue-N`。
2. **propose**: 接收提供的译文，按源术语从长到短的顺序替换为术语表译文。
3. **inspect**: 统计可见字符数，并计算阅读预算 `budget=floor(duration*cps)`。
4. **export_localized**: 将审校结果绑定到译文草案与 `cps` 的 SHA-256 `fingerprint`。
5. **人工审校**: 编辑 `decisions.json`，为每条字幕设置 `approved`，随后带 `--decisions` 重新运行。
6. **CLI**: 仅当全部字幕条目均获批时，才写出 `reviewed.vtt`。

## 字幕输入示例 (samples/input.json)
type: annotated-code
lang: text
from: projects/subtitle-localization-desk/solution/samples/input.json, projects/subtitle-localization-desk/API.md

```text
{
  "vtt": "WEBVTT\n\nmap\n00:00.000 --> 00:03.000\nOpen the map.\n...",
  "translations": {
    "map": "Abre el map.",  # 术语表会将其替换为 "Abre el mapa."
    "label": "Escribe un nombre descriptivo ..."  # 时长 2 秒、cps 12，预算 24
  },
  "glossary": {"map": "mapa", "marker": "marcador"},  # 源术语到目标术语映射
  "cps": 12  # 可选参数，默认值为 17
}
```

## UI 字符串工作台流程
type: architecture
from: projects/ui-string-localization-workbench/solution/main.ts, projects/ui-string-localization-workbench/solution/cli.ts, projects/ui-string-localization-workbench/README.md

```arch
node | in | 1,1 | sample.json | 消息与译文草案 | client
node | read | 2,1 | readCatalog() | 键与占位符 | process
node | prop | 3,1 | proposeTranslations() | 问题与上下文标记 | process
node | rev | 3,2 | reviewTranslations() | 通过、驳回与待定 | process
node | loc | 1,2 | locale.json | 已批准字符串 | store
node | unr | 2,2 | unresolved-strings.json | 含原因的未解决键 | store
edge | in | read | 消息
edge | read | prop | Message[]
edge | prop | rev | Proposal[]
edge | rev | loc | 词表
edge | rev | unr | 未解决项
```

## 术语表发布器规则
type: concepts
from: projects/glossary-hovercard-publisher/solution/main.ts, projects/glossary-hovercard-publisher/README.md

- **Term id**: 小写格式，匹配 `^[a-z][a-z0-9-]*$`，且全局唯一。
- **Phrases**: 同一术语或别名不得在术语表中重复出现（不区分大小写）。
- **Matching**: `matchTerms()` 优先匹配最长短语，并要求满足词边界。
- **Skipped text**: `pre`、`code` 和 `a` 标签内的文本保持原样不替换。
- **Attributes**: 仅允许 `class`、`id`、`title`、`lang`，以及 `a` 标签上的 `href`。
- **Links**: `href` 必须以 `https://`、`http://` 或 `#` 开头。
- **Definition**: 带 `aria-expanded` 的原生按钮控制 `role="note"` span 的展开与显示。

## 报错信息与修复方法
type: troubleshooting
from: projects/subtitle-localization-desk/solution/main.py, projects/subtitle-localization-desk/solution/cli.py, projects/ui-string-localization-workbench/solution/main.ts, projects/glossary-hovercard-publisher/solution/main.ts

| 现象 | 原因 | 修复方法 |
|---|---|---|
| `stale review` | 审校后译文草案或 `cps` 发生变化 | 使用 `review.html` 导出的新版 `decisions.json` |
| `resolve glossary or acknowledge reading-budget overflow` | 已批准条目遗漏术语或超出阅读预算 | 补全术语或将 `override_budget` 设为 true |
| `STYLE and REGION are outside the supported subset` | VTT 包含 STYLE 或 REGION 块 | 删除这些块；NOTE 块会被自动忽略 |
| `Placeholder multiset changed` | 译文遗漏或新增了 `{name}` 占位符 | 完整保留源文本中的每个占位符 |
| `Stale or invalid translation decision` | 审校文件中的译文与草案不一致 | 重新下载新版 `locale-review.json` |
| `Resolve translation issues or context before approving` | 存在歧义的键尚未确认上下文 | 将 `acknowledgeContext` 设为 true |
| `Ambiguous repeated phrase` | 同一短语出现在两个术语中 | 确保每个短语只对应一个术语 |
| `Unsupported HTML element` | 使用了允许子集之外的标签 | 仅使用白名单中的 HTML 标签 |

## 默认值与限制
type: defaults
from: projects/subtitle-localization-desk/solution/main.py, projects/subtitle-localization-desk/solution/cli.py, projects/ui-string-localization-workbench/solution/main.ts, projects/ui-string-localization-workbench/solution/cli.ts

| 设置 | 默认值 | 说明 |
|---|---|---|
| `cps` | 17 | 必须为正有限数 |
| `schema_version` | 1 | 位于 `translation-decisions.json` 中 |
| `approved` | `False` | 每条字幕初始均为未批准状态 |
| `override_budget` | `False` | 批准超预算条目时需开启 |
| 译文草案长度上限 | 2000 | 每条草案最多字符数 |
| `schemaVersion` | 1 | `locale-review.json` 必填字段 |
| 输出目录 | `output` | Node CLI 的第二个位置参数 |
| 出错退出码 | 2 | Node CLI 会同步打印错误信息 |

## 选择多语言模型
type: task-table
from: phases/05-nlp-foundations-to-advanced/18-multilingual-nlp/docs/en.md

| 任务 | 代码 |
|---|---|
| 100 种语言分类 | 微调 `XLM-R-base` |
| 零样本分类 | `joeddav/xlm-roberta-large-xnli` |
| 200 种语言翻译 | `facebook/nllb-200-distilled-600M` |
| 低资源语言 | `XLM-V` 或相近语系微调 |
| 少样本训练轮数 | `num_train_epochs=5` |
| 少样本学习率 | `learning_rate=2e-5` |
| 长尾文字系统 | `byte_fallback=True` |

## 源语言选择
type: qa
from: phases/05-nlp-foundations-to-advanced/18-multilingual-nlp/docs/en.md, phases/05-nlp-foundations-to-advanced/18-multilingual-nlp/code/main.py

- **英语总是最佳源语言吗？** 不是。语言相似度比语料规模更能预测迁移效果。
- **目标语言是马拉地语时怎么选？** `rank_source_languages()` 会把印地语排在英语之前。
- **需要多少目标语言标注样本？** 100 到 500 条样本即可达到英语基线效果的 95% 到 98%。
- **为什么不能用更高的学习率？** 多语言对齐会坍缩退化为仅适用于英语的模型。
- **什么是分词膨胀税（fertility tax）？** 印地语所需的 token 数可能达到英语的 3 到 5 倍。

## 实用建议
type: tips
from: phases/05-nlp-foundations-to-advanced/18-multilingual-nlp/docs/en.md, projects/subtitle-localization-desk/README.md, projects/ui-string-localization-workbench/README.md, projects/glossary-hovercard-publisher/README.md

- 按语言分别报告准确率，总体均值会掩盖长尾语言的退化。
- 训练前先检查目标文本的分词膨胀率（fertility）。
- 每条译文都需要人工审校，工具仅负责标出潜在问题。
- UI 工作台仅支持简单的命名占位符，不支持 ICU 消息格式。
- 术语表短语匹配绝不会跨越元素边界或 HTML 实体边界。
- 生成的 HTML 审校页在本地运行，不会向第三方服务发送数据。
