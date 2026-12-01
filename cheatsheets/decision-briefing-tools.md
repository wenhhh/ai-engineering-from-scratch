---
id: decision-briefing-tools
title: 决策权衡、变更简报与教程评测工具
code: DT
subtitle: 四类证据导向工具：多准则决策打分、网页变更简报、API 教程校验与本地模型评测对比。
hue: 205
sources: projects/decision-tradeoff-explorer, projects/web-change-brief, projects/api-tutorial-runner, projects/local-model-eval-harness
source_hash: cf0781ab463ff34a
---

## 四个项目横向对比
type: comparison
span: 3
from: projects/decision-tradeoff-explorer/README.md, projects/decision-tradeoff-explorer/solution/cli.ts, projects/web-change-brief/README.md, projects/web-change-brief/solution/main.go, projects/api-tutorial-runner/README.md, projects/api-tutorial-runner/solution/cli.ts, projects/local-model-eval-harness/README.md, projects/local-model-eval-harness/solution/cli.py

| 对比维度 | 决策权衡浏览器 | 网页变更简报 | API 教程运行器 | 本地模型评测框架 |
|---|---|---|---|---|
| 实现语言 | Node 22.18+ | Go 1.22 及以上 | Node 22.18 及以上 | Python 3.10+ |
| 输入内容 | `criteria`、`options` | 两份 HTML 快照，或基线与 URL | `tutorial`、`fixture` 或 `endpoint` | `manifest`、`source`、`labels`、`records` |
| 输出文件 | `criteria.csv`、`decision-record.json`、`index.html` | `index.html`、`changes.json`、`baseline.json` | `requests.json`、`results.json`、`junit.xml`、`report.html` | `scorecard.json`、`reliability.html` |
| 门禁规则 | 所选方案必须符合准入条件 | `--accept` 替换基线 | 访问真实接口需 `--allow-network` | 低于 `--min-accuracy` 时 exit 2 |
| 明确不做 | 替用户拍板做决定 | 执行 JavaScript 或抓取外链资源 | 负载压力测试 | 下载或启动模型服务 |

## 运行参考实现
type: command-table
span: 2
from: projects/decision-tradeoff-explorer/README.md, projects/web-change-brief/README.md, projects/api-tutorial-runner/README.md, projects/local-model-eval-harness/README.md

| 命令 | 作用 |
|---|---|
| `node --experimental-strip-types cli.ts fixtures/exhibition.json /tmp/decision-board` | 生成交互式决策看板页面 |
| `python3 -m http.server 8123 --directory /tmp/decision-board` | 在 localhost:8123 提供预览；用毕请关闭 |
| `go run . --before fixtures/before.html --after fixtures/after.html --url <url> --out ./web-change-output` | 比对两份已保存的页面快照 |
| `go run . --fetch <url> --baseline ./web-change-output/baseline.json --out ./next-report` | 抓取线上页面并与基线对比 |
| `node cli.ts sample.json output` | 基于回环测试桩运行教程 |
| `python3 cli.py samples/input.json --output scorecard.json --html reliability.html` | 对示例评测记录打分 |
| `python3 scripts/project_test.py <project> --all --solution --strict` | 严格评分校验参考实现 |

## 决策打分规则
type: concepts
from: projects/decision-tradeoff-explorer/solution/main.ts, projects/decision-tradeoff-explorer/README.md

- **收益项（Benefit）**：`(v - c.min) / (c.max - c.min)`。
- **成本项（Cost）**：`(c.max - v) / (c.max - c.min)`。
- **总分计算（Score）**：各项归一化得分乘以权重后求和，再除以总权重。
- **缺失值处理（Missing value）**：方案立即判定为不合格，哪怕对应权重为 0 亦然。
- **硬性上限/下限（Limit）**：成本超过上限或收益低于下限即淘汰。
- **同分排序（Ties）**：得分相同时按方案 id 字典序排列。
- **被支配方案（Dominated）**：若另一方案在所有准则上均不劣且至少一项更优，则该方案被支配。
- **敏感度分析（Sensitivity）**：按 `steps` 步长将单项权重从 0 扫描至 1。

## 网页变更简报架构
type: architecture
from: projects/web-change-brief/solution/main.go, projects/web-change-brief/README.md

```arch
node | in | 1,1 | before.html, after.html | 或 --fetch 单一 URL | client
node | ex | 2,1 | ExtractBlocks() | 提取可读文本块 | process
node | snap | 3,1 | NewSnapshot() | 规范化 URL 与哈希 | process
node | cmp | 3,2 | Compare() | 新增、删除与未变项 | process
node | exp | 2,2 | ExportBrief() | index.html, changes.json | store
node | base | 1,2 | SaveSnapshot() | baseline.json | store
edge | in | ex | HTML
edge | ex | snap | 文本块
edge | snap | cmp | 双快照
edge | cmp | exp | 简报
edge | exp | base | 变更后
```

## 教程请求代码块示例
type: annotated-code
lang: text
from: projects/api-tutorial-runner/solution/sample.json, projects/api-tutorial-runner/solution/main.ts

```text
# 教程在请求代码块中内嵌 JSON 请求定义
{"id": "create-loan", "method": "POST", "path": "/loans",
 "status": 201,  # 预期状态码，范围 100..599
 "capture": {"loanId": {"path": "id", "type": "number"}}}  # 带类型校验的捕获
{"id": "read-loan", "method": "GET",
 "path": "/loans/{{loanId}}",  # 仅允许使用已声明变量
 "status": 200,
 "assert": {"bookName": "Neighborhood Trees"}}  # 过时字段名，断言失败
```

## API 教程运行步骤
type: flow
from: projects/api-tutorial-runner/solution/main.ts, projects/api-tutorial-runner/solution/cli.ts

1. **extractRequests**：读取文档中的各个请求代码块，单份教程最多允许 20 步。
2. **CLI**：未指定 `endpoint` 时，根据 `fixture` 自动拉起本地回环服务。
3. **runTutorial**：用前序步骤的捕获值填充 `{{name}}`，遇到未声明变量直接失败。
4. **runTutorial**：禁用重定向发送请求，并严格执行超时与响应字节数上限。
5. **runTutorial**：校验状态码及各条 `assert` 路径，随后保存新的捕获变量。
6. **runTutorial**：一旦某一步失败，后续步骤全部跳过且不再发起网络请求。
7. **exportResults**：输出 JUnit 报告、HTML 页面及包含修复建议的 `corrections.json`。

## 录制并对比本地模型评测
type: annotated-code
lang: bash
from: projects/local-model-eval-harness/README.md, projects/local-model-eval-harness/solution/record.py, projects/local-model-eval-harness/solution/cli.py

```bash
python3 record.py samples/cases.json \  # 仅允许访问本地回环 HTTP 接口
  --endpoint http://127.0.0.1:11434/v1/chat/completions \
  --model <model> --revision <rev> --hardware <hw> \
  --output measured.json  # 输出含 manifest、source、labels、records
python3 cli.py measured.json --baseline samples/input.json \
  --output compared.json  # 若数据集标签不同则拒绝对比
python3 cli.py <recording> --min-accuracy <n>  # 低于门禁阈值时以 exit 2 退出
```

## 评分卡核心字段
type: concepts
from: projects/local-model-eval-harness/solution/main.py, projects/local-model-eval-harness/solution/cli.py, projects/local-model-eval-harness/README.md

- **accuracy**：经大小写折叠与空白规整后，精确匹配的答案占全部标签的比例。
- **coverage**：有效预测条数除以总标签数。
- **ece**：各置信度分桶内的准确率差距按样本数加权求平均。
- **p50_ms, p95_ms**：基于最近秩法计算的延迟百分位数。
- **dataset_sha256**：标签集合的哈希摘要，与基线对比时必须完全一致。
- **manifest**：必须包含 `model`、`model_revision`、`prompt_revision`、`hardware` 与 `confidence_method`。

## 默认值与限制
type: defaults
from: projects/web-change-brief/solution/main.go, projects/api-tutorial-runner/solution/main.ts, projects/local-model-eval-harness/solution/main.py, projects/local-model-eval-harness/solution/cli.py, projects/decision-tradeoff-explorer/solution/main.ts

| 配置项 | 默认值 | 说明 |
|---|---|---|
| `--out` | `web-change-output` | 网页变更简报默认输出目录 |
| `MaxHTMLBytes` | `2_000_000` | 单页 HTML 上限 2 MB |
| `timeoutMs` | 1500 | 单次请求超时毫秒数（范围 1 至 30000） |
| `maxBytes` | 65536 | 单次响应体字节数上限 |
| 请求步数上限 | 20 | 每份教程最多包含的步骤数 |
| `bins` | 5 | 校准误差统计的分桶数量 |
| `--min-accuracy` | 0 | 低于该准确率阈值时返回退出码 2 |
| 敏感度 `steps` | 10 | 权重扫描步数（范围 1 至 100） |

## 报错信息与处理方式
type: troubleshooting
from: projects/decision-tradeoff-explorer/solution/main.ts, projects/web-change-brief/solution/main.go, projects/web-change-brief/README.md, projects/api-tutorial-runner/solution/main.ts, projects/api-tutorial-runner/README.md, projects/local-model-eval-harness/solution/cli.py

| 现象 | 原因 | 处理方式 |
|---|---|---|
| 报错 `chosen option must be eligible` | 所选方案存在缺失值或违反硬约束 | 改选具备完整评分的合格方案 |
| 报错 `value outside declared range` | 指标值超出 declared `min` 与 `max` | 修正数据值或扩大范围声明 |
| 报错 `Snapshots must refer to the same canonical URL` | 两份快照来自不同 URL | 仅对同一网页的快照执行对比 |
| 报错 `Live fetch requires --baseline JSON` | 使用 `--fetch` 时未提供基线文件 | 先用本地文件模式生成初始基线 |
| 报错 `Baseline checksum mismatch` | 基线 JSON 文件遭到手工修改 | 重新运行并生成新的合法基线 |
| 报错 `Network endpoint requires explicit allowNetwork` | 目标地址非本地回环接口 | 显式传入 `--allow-network` 参数 |
| 报错 `Earlier step failed; no request sent` | 前置步骤失败导致链路中断 | 先修复首个失败的教程步骤 |
| 报错 `cannot compare different datasets` | 待测记录与基线的数据标签不一致 | 基于同一套测试用例重新录制评测 |

## 实战示例解析
type: qa
from: projects/decision-tradeoff-explorer/solution/fixtures/exhibition.json, projects/decision-tradeoff-explorer/solution/main.ts, projects/api-tutorial-runner/README.md, projects/api-tutorial-runner/solution/sample.json, projects/local-model-eval-harness/README.md

- **exhibition 示例中哪个方案胜出？** `pods` 以 0.68 分胜出，`open` 为 0.67 分。
- **为什么 `archive` 没有参与排名？** 它的 `flow` 指标为 null，因此被判定为不合格。
- **`open` 方案在什么情况下反超胜出？** 在 `access` 权重敏感度扫描中，当权重达到 0.6 及以上时胜出。
- **为什么 `read-loan` 步骤会失败？** 它断言了已经过时的字段 `bookName`。
- **评测示例样本的得分是多少？** 准确率为 2/3，覆盖率 100%，p95 延迟为 200 ms。

## 实用建议
type: tips
from: projects/web-change-brief/README.md, projects/decision-tradeoff-explorer/README.md, projects/local-model-eval-harness/README.md, projects/api-tutorial-runner/README.md

- 对前后两份快照保持相同的过滤策略，随意调整过滤词会掩盖真实页面变更。
- 除非显式传入 `--accept`，否则基线快照文件不会被覆盖修改。
- 准则权重表达的是主观偏好取舍，而非概率分布。
- 模型汇报的置信度属于自评结果，ECE 会随分桶数与样本量变化而波动。
- 教程命令在写完证据产物后会正常退出，请以实际回执文件为准。
