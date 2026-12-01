---
id: visual-explainers
title: 图表、架构图与基础设施解释器
code: DE
subtitle: 四个本地解释器项目：运行方式、输入格式、输出产物与常见错误修复指南。
hue: 262
sources: projects/chart-storyboard-builder, projects/diagram-reading-companion, projects/infrastructure-plan-explainer, projects/service-ownership-navigator
source_hash: 70da55df925b7fe1
---

## 四个项目横向对比
type: comparison
span: 3
from: projects/chart-storyboard-builder/README.md, projects/chart-storyboard-builder/solution/cli.py, projects/diagram-reading-companion/README.md, projects/diagram-reading-companion/solution/cli.ts, projects/infrastructure-plan-explainer/README.md, projects/infrastructure-plan-explainer/solution/cli.py, projects/service-ownership-navigator/README.md, projects/service-ownership-navigator/solution/cli.ts

| 维度 | 图表故事板构建器 | 图表阅读伴侣 | 基础设施计划解释器 | 服务归属导航器 |
|---|---|---|---|---|
| 语言要求 | Python 3.10+ | Node 22.18 或更新版本 | Python 3.10+ | Node 22.18 或更新版本 |
| 输入内容 | `csv`、`roles`、`periods`、`charts` | `svg`、`graph` | Terraform 计划 JSON | `catalog`、`path` |
| 输出文件 | `chart-N.svg`、`chart-specs.json`、`storyboard.html` | `graph.json`、`analysis.json`、`report.html` | `change-brief.md`、`resource-impact.json`、`review.html` | `handoff.json`、`catalog.json`、`report.html` |
| 审阅文件 | 无 | 第三个参数（已审阅阅读顺序） | 无 | 无 |
| 严禁操作 | 推断日期或因果关系 | 从 SVG 几何结构推断语义 | 执行应用计划 | 发送外部通知 |

## 运行参考实现
type: command-table
from: projects/chart-storyboard-builder/README.md, projects/infrastructure-plan-explainer/README.md, projects/diagram-reading-companion/README.md, projects/service-ownership-navigator/README.md, projects/diagram-reading-companion/solution/cli.ts

| 命令 | 作用 |
|---|---|
| `python3 cli.py samples/input.json --output demo-output` | 运行图表或基础设施示例 |
| `node cli.ts sample.json output` | 运行架构图或服务归属示例 |
| `node cli.ts <input.json> <dir> <review.json>` | 使用自定义审阅顺序运行架构图 |
| `node cli.ts --help` | 打印命令行参数说明 |
| `python3 scripts/project_test.py <project> --all --solution --strict` | 对参考实现进行严格评分 |
| `python3 scripts/project_test.py <project> --init <dir>` | 生成项目起始模板 |

## 解释真实的 Terraform 计划
type: annotated-code
lang: bash
from: projects/infrastructure-plan-explainer/README.md, projects/infrastructure-plan-explainer/solution/cli.py

```bash
terraform show -json saved.plan > input.json  # 将已保存的计划导出为 JSON
python3 cli.py input.json --output review  # 仅做分析，绝不实际应用计划
# review/change-brief.md        带本地锚点的资源地址摘要
# review/resource-impact.json   graph.edges 与资源清单
# review/review.html            变更、依赖边与未解析引用视图
```

## 计划解释器流水线
type: flow
from: projects/infrastructure-plan-explainer/API.md, projects/infrastructure-plan-explainer/solution/main.py

1. **load_plan**: 仅接受主版本号为 1 的格式，保留动作列表与脱敏后的 `before`/`after`。
2. **load_plan**: 将敏感值显示为 `[sensitive]`，将计算值显示为 `[unknown]`。
3. **classify**: 把每组精确的动作序列映射为单一的动作名称。
4. **impact_graph**: 按最长地址前缀匹配并关联引用与 `depends_on`。
5. **impact_graph**: 跳过 `var`、`local`、`path`、`count`、`each`、`terraform` 和 `self`。
6. **explain**: 输出 Markdown 报告，为每个资源地址生成锚点并列出声明依赖。

## 动作序列映射
type: command-table
from: projects/infrastructure-plan-explainer/solution/main.py, projects/infrastructure-plan-explainer/API.md

| 命令 | 作用 |
|---|---|
| `["create"]` | 新建（create） |
| `["update"]` | 原地更新（update, in place） |
| `["delete", "create"]` | 先删后建替换（replace） |
| `["create", "delete"]` | 先建后删替换（replace） |
| `["delete"]` | 删除（delete） |
| `["read"]`、`["no-op"]`、`["forget"]` | 读取、无操作、遗忘（read, no-op, forget） |
| 任意其他列表 | 报错 `unsupported action sequence` |

## 图表阅读伴侣架构
type: architecture
from: projects/diagram-reading-companion/solution/main.ts, projects/diagram-reading-companion/solution/cli.ts

```arch
node | in | 1,1 | sample.json | svg, graph | client
node | load | 2,1 | loadDiagram() | node ids must be SVG ids | process
node | an | 3,1 | analyzeGraph() | order, branches, cycles | process
node | rev | 3,2 | reviewGraph() | order, reviewed | process
node | graph | 2,2 | graph.json | 已审阅清单 | store
node | html | 1,2 | report.html | 键盘导览视图 | store
edge | in | load | svg, graph
edge | load | an | graph
edge | an | rev | order
edge | rev | graph | 保存
edge | graph | html | 渲染
```

## 图表绘制规则
type: concepts
from: projects/chart-storyboard-builder/API.md, projects/chart-storyboard-builder/solution/main.py, projects/chart-storyboard-builder/README.md

- **roles**: `group`、`value` 与 `unit` 用于指定 CSV 列名及展示单位。
- **聚合器**: 支持 `sum`、`mean` 和 `count`；计数基于非空值，单位固定为 `records`。
- **图表语法**: 分类数据使用 `bar`，有序周期数据使用 `line`。
- **空值处理**: 空白单元格视作缺失而非零值，折线图会在该处断开。
- **periods**: 决定展示顺序；未出现的周期按空值（null）绘制。
- **坐标轴**: 数值轴始终包含零刻度。
- **数据标注**: 必须指向已绘制的数据点，文本自动附带精确数值与单位。

## 服务归属匹配规则
type: concepts
from: projects/service-ownership-navigator/solution/main.ts, projects/service-ownership-navigator/README.md

- **末条优先**: 最后一条匹配的规则决定最终生效的负责人。
- **锚定匹配**: 以 `/` 开头或内部包含 `/` 的模式从根目录开始匹配。
- **通配符**: `*` 限单级目录内匹配，`**/` 跨越多级目录，`?` 匹配单个字符。
- **目录规则**: 以 `/` 结尾的模式匹配该文件夹及其下全部子路径。
- **归属服务**: 取包含目标路径的最长服务 `root`。
- **负责人格式**: 仅允许使用 `@user` 或 `@org/team` 格式名称。
- **运维手册链接**: 本地链接必须指向输入中实际提供的 runbook 文件。

## 默认值与限制
type: defaults
from: projects/chart-storyboard-builder/solution/main.py, projects/chart-storyboard-builder/solution/cli.py, projects/diagram-reading-companion/solution/main.ts, projects/service-ownership-navigator/solution/main.ts, projects/diagram-reading-companion/solution/cli.ts, projects/infrastructure-plan-explainer/solution/main.py

| 设置项 | 默认值 | 说明 |
|---|---|---|
| `reducer` | `sum` | 按 `charts` 中每张图单独生效 |
| `grammar` | `bar` | 可选 `bar` 或 `line` |
| `schema_version` | 1 | 图表规范与计划简报的版本号 |
| SVG 大小上限 | 500000 | 允许的最大字符数 |
| 规则来源名称 | `CODEOWNERS` | 证据行中展示的来源标识 |
| 输出目录 | `output` | Node CLI 的第二个位置参数 |
| 图表宽度 | 640 | 最小 SVG 像素宽度 |

## 报错信息与修复
type: troubleshooting
from: projects/infrastructure-plan-explainer/solution/main.py, projects/chart-storyboard-builder/solution/main.py, projects/diagram-reading-companion/solution/main.ts, projects/service-ownership-navigator/solution/main.ts

| 现象 | 原因 | 解决方法 |
|---|---|---|
| `unsupported Terraform JSON format major` | 输入并非 `terraform show -json` 输出 | 将已保存的计划导出为 JSON |
| `periods omit data or duplicate a group` | 数据分组未列在 `periods` 中 | 确保每个分组且仅列出一次 |
| `annotation needs a unique plotted point` | 标注指向空白或未知分组 | 改为标注有真实数值的数据点 |
| `Node missing from SVG or duplicated` | 清单节点 id 在 SVG 中缺失或重复 | 为对应 SVG 元素补全唯一 `id` |
| `Unsupported SVG element` | 使用了安全子集之外的标签 | 仅使用基本图形、文本、`g`、`title`、`desc` |
| `Review order must contain every node exactly once` | 审阅顺序过时或不完整 | 不重不漏列出每个节点 id 一次 |
| `Earlier matching rules name different owners; last matching rule wins` | 多条归属规则发生重叠 | 核对最后一条命中规则是否正确 |
| `Missing local runbook link` | 链接指向了未提供的本地文件 | 将对应文件补入 `runbooks` 列表 |

## 实例问答
type: qa
from: projects/chart-storyboard-builder/solution/samples/input.json, projects/chart-storyboard-builder/README.md, projects/infrastructure-plan-explainer/solution/samples/input.json, projects/infrastructure-plan-explainer/README.md, projects/service-ownership-navigator/solution/sample.json, projects/diagram-reading-companion/solution/sample.json

- **W1 用 sum 聚合会画出多少？** 18，因为其对应两行数据分别为 8 和 10。
- **W2 和 W3 会怎么处理？** W2 为空白、W3 缺失，两者都按缺失值绘制。
- **为什么数据库变更是替换（replace）？** 它的动作序列为先 `delete` 后 `create`。
- **密码字段在简报中显示成什么？** 显示为 `[sensitive]`，数组内部的敏感元素同样适用。
- **`services/images/cache/store.ts` 归谁负责？** 根据最后一条命中规则，归 `@fictional/cache`。
- **架构图在哪个节点发生分支？** 在 `check` 节点分支流向 `share` 与 `clarify`。

## 实用提示
type: tips
from: projects/infrastructure-plan-explainer/README.md, projects/infrastructure-plan-explainer/API.md, projects/diagram-reading-companion/README.md, projects/chart-storyboard-builder/API.md, projects/service-ownership-navigator/README.md

- 依赖图的边仅反映声明式依赖，不代表云厂商的实际执行顺序。
- 计划解释工具不会预测停机时长、费用变化或完整的执行先后次序。
- 推荐阅读顺序只是供人工审阅的候选方案，并非教学定论。
- 生成的图表 SVG 包含 `title` 和 `desc` 标签，且不含任何 JavaScript。
- 归属规则格式只是本地简化子集，并不支持完整版 CODEOWNERS 语法。
