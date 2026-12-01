# Evidence: cheatsheets/localization-workbenches.md

缩写: L = phases/05-nlp-foundations-to-advanced/18-multilingual-nlp. SD = projects/subtitle-localization-desk. UI = projects/ui-string-localization-workbench. GH = projects/glossary-hovercard-publisher.

## 前置元数据（Front matter）
- id, title, sources: cheatsheets/topics.yaml:1549-1556

## 三大项目并排对比 (comparison)
- 构建产物: SD/project.json:23, UI/README.md:5, GH/README.md:5
- 开发语言: SD/README.md:5, UI/README.md:9, GH/README.md:9
- 输入字段: SD/README.md:31, SD/solution/cli.py:13,18. UI/solution/cli.ts:25-26,33. GH/solution/cli.ts:20-21
- 输出文件: SD/solution/cli.py:22,26,53. UI/solution/cli.ts:28-32. GH/solution/cli.ts:22-24
- 审校文件: SD/README.md:31. UI/solution/cli.ts:10,16-18,30. GH/solution/cli.ts:20-21 (11-13 行读取了审校参数但未向下传递)
- 硬性门禁: SD/README.md:31. UI/solution/main.ts:126-134. GH/README.md:48

## 运行参考实现 (command-table)
- python3 cli.py samples/input.json --output demo-output: SD/README.md:27
- 自定义输入: SD/README.md:28
- node cli.ts sample.json output: UI/README.md:13, GH/README.md:13
- 第三个参数传入审校文件: UI/solution/cli.ts:10,12
- --help: UI/README.md:16, UI/solution/cli.ts:11-12

## 构建与评测你的实现 (task-table)
- --init: SD/README.md:10, UI/README.md:21, GH/README.md:21
- --stage 1 --path --strict: SD/README.md:11, UI/README.md:22
- --all --path --strict: SD/README.md:17, UI/README.md:23
- --report completion.json: UI/README.md:23, GH/README.md:23
- --all --solution --strict: SD/README.md:25, UI/README.md:45, GH/README.md:45

## 字幕工作台流水线 (flow)
- parse_vtt、cue-N、保留时间戳: SD/API.md:11, SD/solution/main.py:27-28
- propose、最长短语优先替换: SD/API.md:19, SD/solution/main.py:86-91
- inspect、budget=floor(duration*cps): SD/API.md:27, SD/solution/main.py:111-113
- 译文草案与 cps 的 SHA-256 指纹: SD/solution/main.py:137-139, SD/API.md:35
- 编辑 decisions.json 后带 --decisions 重跑: SD/README.md:31
- 仅全部获批后生成 reviewed.vtt: SD/solution/cli.py:25-28, SD/README.md:31

## 字幕输入示例 (samples/input.json) (annotated-code)
- 含 map 条目 00:00.000 --> 00:03.000 的 vtt: SD/solution/samples/input.json:2
- "map": "Abre el map.": SD/solution/samples/input.json:4. 术语替换: SD/solution/main.py:86-91
- label 条目 00:12.000 --> 00:14.000 (2 s), cps 12, floor(2*12)=24: SD/solution/samples/input.json:2,8,15, SD/solution/main.py:113
- glossary 中的 map/marker: SD/solution/samples/input.json:11-14
- cps 可选，默认 17: SD/README.md:31, SD/API.md:24

## UI 字符串工作台流程 (architecture)
- sample.json 消息与译文草案: UI/solution/sample.json:3,22
- readCatalog 键与占位符: UI/solution/main.ts:21-43
- proposeTranslations 问题与 needsContext: UI/solution/main.ts:45-78
- reviewTranslations approve, reject, pending: UI/solution/main.ts:89-146
- locale.json 词表: UI/solution/cli.ts:28
- unresolved-strings.json: UI/solution/cli.ts:29

## 术语表发布器规则 (concepts)
- Term id 正则与唯一性: GH/solution/main.ts:23-24
- 禁止重复短语（小写键判重）: GH/solution/main.ts:30-33
- 最长优先与词边界匹配: GH/solution/main.ts:43-57
- 跳过 pre, code, a 标签内文本: GH/solution/main.ts:143-146
- 允许的属性及 href 仅限 a 标签: GH/solution/main.ts:128-132
- href 协议限制: GH/solution/main.ts:133-134
- 带 aria-expanded 的按钮与 role="note": GH/solution/main.ts:157

## 报错信息与修复方法 (troubleshooting)
- stale review: SD/solution/main.py:141-142. 从 review.html 导出 decisions: SD/solution/cli.py:53-59
- 解决术语遗漏或确认阅读预算超限: SD/solution/main.py:169-173
- STYLE 与 REGION 不受支持: SD/solution/main.py:25-26. 忽略 NOTE: SD/solution/main.py:23-24
- Placeholder multiset changed: UI/solution/main.ts:72-73
- Stale or invalid translation decision: UI/solution/main.ts:119-124
- 批准前解决译文问题或上下文确认: UI/solution/main.ts:127-134
- Ambiguous repeated phrase: GH/solution/main.ts:32
- Unsupported HTML element: GH/solution/main.ts:107

## 默认值与限制 (defaults)
- cps 17（正有限数）: SD/solution/main.py:103,107-108, SD/solution/cli.py:18
- schema_version 1: SD/solution/main.py:202
- approved False: SD/solution/main.py:149, SD/solution/cli.py:57
- override_budget False: SD/solution/main.py:178
- 草案上限 2000 字符: UI/solution/main.ts:68-69
- schemaVersion 1: UI/solution/main.ts:101
- 输出目录 output: UI/solution/cli.ts:10
- 退出码 2: UI/solution/cli.ts:53-55

## 选择多语言模型 (task-table)
- XLM-R-base: L/docs/en.md:154
- joeddav/xlm-roberta-large-xnli: L/docs/en.md:155
- facebook/nllb-200-distilled-600M: L/docs/en.md:157
- XLM-V 或相近语系微调: L/docs/en.md:159
- num_train_epochs=5: L/docs/en.md:130,139
- learning_rate=2e-5: L/docs/en.md:131,139
- byte_fallback=True: L/docs/en.md:173

## 源语言选择 (qa)
- 语言相似度胜过语料规模: L/docs/en.md:48
- 马拉地语场景下印地语优于英语: L/code/main.py:23-26,50
- 100 到 500 条样本可达 95% 到 98%: L/docs/en.md:28
- 对齐坍缩: L/docs/en.md:139
- 分词膨胀率达 3 到 5 倍: L/docs/en.md:167

## 实用建议 (tips)
- 按语言统计准确率: L/docs/en.md:143
- 检查分词膨胀率: L/docs/en.md:173
- 必须人工审校: SD/README.md:37, UI/README.md:48
- 仅支持简单占位符，不支持 ICU: UI/README.md:48
- 短语匹配不跨元素或实体边界: GH/README.md:48
- 本地运行 HTML，不向第三方发数据: UI/README.md:40, GH/README.md:40
