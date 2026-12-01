---
id: personal-organizer-agents
title: 个人整理智能体项目集
code: PO
subtitle: 五个本地整理工具项目：构建产物、运行方式、输入输出、审阅文件与校验规则。
hue: 152
sources: projects/bookmark-path-organizer, projects/calendar-focus-planner, projects/download-folder-sort-desk, projects/field-notes-map-builder, projects/catalog-record-linker
source_hash: 4017cd6c40080599
---

## Node 项目横向对比
type: comparison
span: 2
from: projects/bookmark-path-organizer/README.md, projects/bookmark-path-organizer/solution/cli.ts, projects/calendar-focus-planner/README.md, projects/calendar-focus-planner/solution/cli.ts, projects/field-notes-map-builder/README.md, projects/field-notes-map-builder/solution/cli.ts

| 维度 | 书签路径整理器 | 日历专注规划器 | 野外笔记地图构建器 |
|---|---|---|---|
| 构建产物 | 阅读路径页面 | 专注计划与 ICS 提案 | GeoJSON 与示意地图 |
| 输入 | `bookmarks` 树、`topics` | `sample.ics`、`tasks.json`、日期 | `observations`、`radiusMeters` |
| 输出 | `bookmarks.json`, `progress.json`, `report.html` | `focus.ics`, `plan.json`, `plan.html` | `observations.geojson`, `groups.json`, `report.html` |
| 审阅文件 | 第三个参数 `progress.json` | 无 | 第三个参数 `group-review.json` |
| 严禁行为 | 联网抓取链接 | 修改线上账户日历 | 下载照片或地图瓦片 |

## Python 项目横向对比
type: comparison
from: projects/download-folder-sort-desk/README.md, projects/download-folder-sort-desk/solution/cli.py, projects/catalog-record-linker/README.md, projects/catalog-record-linker/solution/cli.py

| 维度 | 下载目录整理台 | 目录记录关联器 |
|---|---|---|
| 构建产物 | 归档计划与重复文件组 | 对照映射表与合并目录 |
| 输入 | `folder`, `occupied` | `left_csv`, `right_csv`, `threshold` |
| 输出 | `moves.json`, `duplicates.json`, `review.html` | `crosswalk.csv`, `merged-catalog.json`, `review.html` |
| 审阅文件 | `--decisions decisions.json` | `--decisions decisions.json` |
| 严禁行为 | 实际移动磁盘文件 | 仅凭相似度自动合并 |

## 运行参考实现
type: command-table
span: 2
from: projects/bookmark-path-organizer/README.md, projects/calendar-focus-planner/README.md, projects/calendar-focus-planner/solution/cli.ts, projects/download-folder-sort-desk/README.md, projects/catalog-record-linker/README.md, projects/field-notes-map-builder/README.md

| 命令 | 作用 |
|---|---|
| `node cli.ts sample.json output` | 运行书签整理器或野外笔记地图构建器 |
| `node cli.ts <input.json> <dir> <review.json>` | 携带下载的审阅文件再次运行 |
| `node cli.ts sample.ics tasks.json 2026-10-14 output 10` | 生成带 10 分钟缓冲的日历规划 |
| `python3 cli.py samples/input.json --output demo-output` | 运行下载整理台或目录关联器 |
| `python3 cli.py <input.json> --output <dir> --decisions decisions.json` | 应用人工审批决策 |
| `python3 scripts/project_test.py <project> --all --solution --strict` | 严格评测指定项目参考实现 |

## 日历规划器步骤
type: flow
from: projects/calendar-focus-planner/solution/main.ts, projects/calendar-focus-planner/solution/cli.ts, projects/calendar-focus-planner/README.md

1. **CLI**: 将指定日期的工作窗口设为 09:00 至 17:00 UTC。
2. **parseCalendar**: 校验 `UID`、`DTSTART` 与 `DTEND`，跳过已取消与透明事件。
3. **availableSlots**: 在事件前后加入缓冲、合并重叠时段并列出空闲槽位。
4. **schedule**: 先按优先级排序任务，再按 id 排序。
5. **schedule**: 将每项任务放入满足时长的最早空闲槽位。
6. **schedule**: 无法塞入任何槽位的任务列为未排期并附带原因。
7. **exportCalendar**: 将日程提案写入 `focus.ics` 供人工手动导入。

## 下载整理台架构
type: architecture
from: projects/download-folder-sort-desk/solution/main.py, projects/download-folder-sort-desk/solution/cli.py, projects/download-folder-sort-desk/API.md

```arch
node | in | 1,1 | input.json | folder, occupied | client
node | inv | 2,1 | inventory() | 路径、大小、sha256 | process
node | cat | 3,1 | categorize() | 得分与证据 | process
node | plan | 3,2 | plan_moves() | 目标路径、重复组 | process
node | rev | 2,2 | review_plan() | 指纹、已批准 | process
node | out | 1,2 | moves.json | 供文件管理器读取 | store
edge | in | inv | folder
edge | inv | cat | 记录
edge | cat | plan | 分类
edge | plan | rev | 计划
edge | rev | out | 已批准移动
```

## 评分与聚类规则
type: concepts
from: projects/bookmark-path-organizer/solution/main.ts, projects/download-folder-sort-desk/API.md, projects/catalog-record-linker/API.md, projects/field-notes-map-builder/solution/main.ts, projects/field-notes-map-builder/README.md

- **书签主题得分**: 标题命中关键词加 3 分，备注命中加 1 分。
- **书签去重**: 剥离 URL 片段标识符（#）后完全相同即判重，查询字符串保留参与比对。
- **文件分类得分**: 命中已知扩展名加 3 分，包含 workshop 或 handout 为文档类加 1 分。
- **文件冲突避让**: 目标路径已占用时在扩展名前追加 `-2`、`-3`，不区分大小写。
- **目录配对得分**: 标题 Jaccard 相似度乘以 0.8 加创作者 Jaccard 相似度乘以 0.2。
- **邻近观测点**: `distanceMeters()` 基于半径 6371008.8 米的球面地球模型计算距离。
- **地图分组**: 彼此距离在半径阈值内的观测点合并为同一连通分量。

## 默认值与上限
type: defaults
from: projects/calendar-focus-planner/solution/cli.ts, projects/calendar-focus-planner/solution/main.ts, projects/catalog-record-linker/API.md, projects/bookmark-path-organizer/solution/main.ts, projects/field-notes-map-builder/solution/main.ts, projects/download-folder-sort-desk/solution/main.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| 日历缓冲分钟数 | 10 | 允许范围 0 到 120 |
| 日历输出目录 | `focus-output` | CLI 第四个位置参数 |
| 最大任务数 | 100 | 时长 5 到 480 分钟，优先级 1 到 5 |
| `threshold` | 0.25 | 有限浮点数，范围 0 到 1 |
| 目录最大嵌套深度 | 32 | 更深的书签树将校验失败 |
| 地理半径 | 0..1000000 | 单位为米 |
| `approved` | `False` | 每条计划移动默认均处于未批准状态 |
| `schema_version` | 1 | 写入 `moves.json` 与 `merged-catalog.json` |

## 错误消息与修复
type: troubleshooting
from: projects/calendar-focus-planner/solution/main.ts, projects/calendar-focus-planner/README.md, projects/download-folder-sort-desk/solution/main.py, projects/download-folder-sort-desk/solution/cli.py, projects/bookmark-path-organizer/solution/main.ts, projects/catalog-record-linker/solution/main.py, projects/field-notes-map-builder/solution/main.ts

| 现象 | 原因 | 修复方法 |
|---|---|---|
| `Expand recurrence and timezone values to UTC before importing` | ICS 中含 `RRULE` 或 `TZID` | 先在导出器中将重复与时区展开为 UTC |
| `Event needs UID, DTSTART and DTEND` | 缺少显式结束时间或用了 `DURATION` | 写入显式 `DTEND` 字段 |
| `stale approval: source content or destination plan changed` | 审阅后文件或移动计划发生了变更 | 重新生成并使用最新的 `decisions.json` |
| `output must be outside the input folder` | 输出目录位于被扫描输入目录内部 | 改选输入目录之外的输出路径 |
| `Progress order must contain every current id exactly once` | 下载后书签集合已变动 | 去掉第三个参数重新运行 |
| `one-to-one match violated` | 同一条记录被批准匹配了两次 | 确保每条记录只在一组配对中被接受 |

## 编写审阅文件
type: task-table
from: projects/field-notes-map-builder/solution/main.ts, projects/bookmark-path-organizer/solution/main.ts, projects/download-folder-sort-desk/README.md, projects/catalog-record-linker/API.md

| 任务 | 代码 |
|---|---|
| 拆分地图分组 | `"decisions": {"<id>": "keep-separate"}` |
| 保留地图分组 | `"decisions": {"<id>": "keep-group"}` |
| 保存阅读顺序 | `"order": [...], "completed": [...]` |
| 批准文件移动 | `"approved": ["<path>"]` |
| 接受目录记录配对 | `"match": true, "values": {}` |
| 标注 Node 审阅版本 | `"schemaVersion": 1` |

## 示例演练问答
type: qa
from: projects/calendar-focus-planner/solution/sample.ics, projects/calendar-focus-planner/solution/tasks.json, projects/calendar-focus-planner/solution/main.ts, projects/bookmark-path-organizer/solution/sample.json, projects/download-folder-sort-desk/README.md, projects/download-folder-sort-desk/solution/samples/input.json, projects/catalog-record-linker/README.md

- **为什么样例在 09:20 到 11:10 显示忙碌？** 两个事件发生重叠，加上前后 10 分钟缓冲后连成整段。
- **哪个任务无法排期？** `deep` 需要 120 分钟，没有任何空闲槽位足够长。
- **为什么 `map-1` 和 `map-2` 会被分到一组？** 两个 URL 在规范化后指向同一份文档。
- **`handout.txt` 会被移动到哪里？** `documents/handout.txt` 已被占用，因此重命名为 `-2`。
- **`left:map-1` 和 `right:r-7` 会自动合并吗？** 不会，只有在你批准该配对后才合并，且不会丢弃任何记录。

## 实用提示
type: tips
from: projects/calendar-focus-planner/README.md, projects/download-folder-sort-desk/README.md, projects/catalog-record-linker/README.md, projects/field-notes-map-builder/README.md, projects/bookmark-path-organizer/README.md

- 全天事件的 `DTEND;VALUE=DATE` 为排他边界，10 月 14 日结束于 `20261015`。
- 文件管理器在执行移动前必须重新校验文件身份，移动计划不具备事务原子性。
- `ready` 仅表示已接受的合并没有未决冲突，不代表每对记录都已被人工查阅。
- GeoJSON 坐标采用经度在前、纬度在后的顺序。
- 书签导入器读取的是 JSON 文件夹树，而非浏览器导出的 HTML。
- 将工具集成到工作流前，至少使用一条你自己构造的新输入测试一遍。
