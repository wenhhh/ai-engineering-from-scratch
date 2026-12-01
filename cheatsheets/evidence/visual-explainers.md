# Evidence: cheatsheets/visual-explainers.md

缩写: CS = projects/chart-storyboard-builder. DR = projects/diagram-reading-companion. IP = projects/infrastructure-plan-explainer. SO = projects/service-ownership-navigator.

## 前置元数据
- `id`、`title`、`sources`: cheatsheets/topics.yaml:1568-1575

## 四个项目横向对比 (comparison)
- 语言要求: CS/README.md:5, DR/README.md:9, IP/README.md:5, SO/README.md:9
- 输入内容: CS/README.md:31, DR/solution/cli.ts:25, IP/README.md:31, SO/solution/cli.ts:20-21
- 输出文件: CS/solution/cli.py:32-33,39. DR/solution/cli.ts:28-30. IP/solution/cli.py:14-15,23. SO/solution/cli.ts:22-24
- 审阅文件: CS/solution/cli.py:6-9 (无 review 参数). DR/solution/cli.ts:10,16-18,27. IP/solution/cli.py:6-9. SO/solution/cli.ts:11-13,20-21 (读取但未使用)
- 严禁操作: CS/README.md:37. DR/README.md:48. IP/README.md:37. SO/README.md:48

## 运行参考实现 (command-table)
- `python3 cli.py samples/input.json --output demo-output`: CS/README.md:27, IP/README.md:27
- `node cli.ts sample.json output`: DR/README.md:13, SO/README.md:13
- 第三个参数作为审阅顺序: DR/solution/cli.ts:10,12
- `--help` 打印参数格式: DR/README.md:16
- `--all --solution --strict`: CS/README.md:25, DR/README.md:45
- `--init`: CS/README.md:10, DR/README.md:21

## 解释真实的 Terraform 计划 (annotated-code)
- `terraform show -json saved.plan > input.json; python3 cli.py input.json --output review`: IP/README.md:31
- 绝不实际应用计划: IP/README.md:37
- `change-brief.md`、`resource-impact.json`、`review.html`: IP/solution/cli.py:14-23, IP/README.md:31
- 本地锚点: IP/API.md:35；`graph.edges`: IP/README.md:31

## 计划解释器流水线 (flow)
- 主版本号 1 格式要求: IP/solution/main.py:42-44
- 保留动作与脱敏 `before/after`: IP/API.md:11, IP/solution/main.py:63-69
- `[sensitive]` 与 `[unknown]`: IP/solution/main.py:4-8, IP/README.md:35
- 精确动作序列分类: IP/solution/main.py:107-122
- 最长地址前缀与 `depends_on`: IP/API.md:27, IP/solution/main.py:95,160-162
- 跳过前缀 `var, local, path, count, each, terraform, self`: IP/solution/main.py:137-146
- Markdown 锚点与声明依赖: IP/solution/main.py:186,191,204-208

## 动作序列映射 (command-table)
- `create` 动作: IP/solution/main.py:110
- `update` 动作: IP/solution/main.py:111
- 先 delete 后 create 为替换: IP/solution/main.py:113
- 先 create 后 delete 为替换: IP/solution/main.py:114
- `delete` 动作: IP/solution/main.py:112
- `read`、`no-op`、`forget` 动作: IP/solution/main.py:115-117, IP/API.md:19
- 原地更新说明: IP/README.md:3
- `unsupported action sequence` 错误: IP/solution/main.py:122

## 图表阅读伴侣架构 (architecture)
- `sample.json` 含 `svg, graph`: DR/solution/sample.json:2-3, DR/solution/cli.ts:25
- `loadDiagram` 要求节点 id 必须等于 SVG id: DR/solution/main.ts:104-107
- `analyzeGraph` 计算 `order, branches, cycles`: DR/solution/main.ts:5-10,164-171
- `reviewGraph` 处理 `order, reviewed`: DR/solution/main.ts:173-216
- `graph.json` 清单输出: DR/solution/cli.ts:28
- `report.html` 键盘导览视图: DR/solution/cli.ts:30, DR/README.md:3

## 图表绘制规则 (concepts)
- `roles` 中的 `group, value, unit`: CS/API.md:11
- 聚合器 `sum, mean, count` 与单位 `records`: CS/API.md:19, CS/solution/main.py:42,55-56,76
- `bar` 与 `line` 语法: CS/solution/main.py:42, CS/README.md:37
- 空值视作缺失并断开折线: CS/README.md:35, CS/API.md:35
- `periods` 排序与缺失置 null: CS/API.md:19
- 坐标轴包含零值: CS/API.md:19, CS/solution/main.py:70-71
- 标注需指向绘制点并附加数值与单位: CS/API.md:27, CS/solution/main.py:101

## 服务归属匹配规则 (concepts)
- 最后一条匹配规则生效: SO/solution/main.ts:143,175
- 开头或中间带 `/` 则从根目录锚定: SO/solution/main.ts:116,133
- `*`、`**/`、`?` 通配规则: SO/solution/main.ts:122-129
- 末尾 `/` 匹配目录及其下全部文件: SO/solution/main.ts:117,133
- 最长服务 `root`: SO/solution/main.ts:139-141
- `@user` 或 `@org/team` 格式要求: SO/solution/main.ts:46-49
- 本地 runbook 链接必须存在: SO/solution/main.ts:228-230

## 默认值与限制 (defaults)
- `reducer` 默认 `sum`: CS/solution/cli.py:25, CS/solution/main.py:40
- `grammar` 默认 `bar`: CS/solution/cli.py:27, CS/solution/main.py:40
- `schema_version` 为 `1`: CS/solution/main.py:73, IP/solution/main.py:211
- SVG 字符上限 500000: DR/solution/main.ts:16-17
- 规则来源固定为 `CODEOWNERS`: SO/solution/main.ts:54
- 输出目录默认为 `output`: DR/solution/cli.ts:10
- 图表宽度最小 640: CS/solution/main.py:121

## 报错信息与修复 (troubleshooting)
- `unsupported Terraform JSON format major`: IP/solution/main.py:44
- `periods omit data or duplicate a group`: CS/solution/main.py:48-49
- `annotation needs a unique plotted point`: CS/solution/main.py:91-97
- `Node missing from SVG or duplicated`: DR/solution/main.ts:106-107
- `Unsupported SVG element` 及允许标签白名单: DR/solution/main.ts:18-32,68
- `Review order must contain every node exactly once`: DR/solution/main.ts:186-194
- `Earlier matching rules name different owners...`: SO/solution/main.ts:168-176
- `Missing local runbook link`: SO/solution/main.ts:230

## 实例问答 (qa)
- W1 两行数值 8 与 10 求和得 18: CS/solution/samples/input.json:2,17, CS/README.md:35
- W2 空白与 W3 缺失: CS/solution/samples/input.json:2,8-13, CS/API.md:19
- 数据库先 delete 后 create: IP/solution/samples/input.json:6-11
- 密码字段及数组内的 `[sensitive]`: IP/README.md:35
- `services/images/cache/store.ts` 命中末条规则 `@fictional/cache`: SO/solution/sample.json:27,33
- `check` 节点分支至 `share` 与 `clarify`: DR/solution/sample.json:32-41

## 实用提示 (tips)
- 边为声明式依赖而非执行顺序: IP/API.md:35
- 不预测停机时长、成本或执行顺序: IP/README.md:37
- 阅读顺序仅为待审阅候选方案: DR/README.md:48
- SVG 含 `title` 与 `desc` 且无 JavaScript: CS/API.md:35
- 仅支持本地简化子集而非完整 CODEOWNERS: SO/README.md:48
