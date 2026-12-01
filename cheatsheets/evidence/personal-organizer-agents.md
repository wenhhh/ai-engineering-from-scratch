# Evidence: cheatsheets/personal-organizer-agents.md

缩写: BP = projects/bookmark-path-organizer. CF = projects/calendar-focus-planner. DF = projects/download-folder-sort-desk. FN = projects/field-notes-map-builder. CR = projects/catalog-record-linker.

## 元数据头
- id、title 与 sources: cheatsheets/topics.yaml:1558-1566

## Node 项目横向对比 (comparison)
- 构建产物对比: BP/README.md:5, CF/README.md:5, FN/README.md:5
- 输入参数对比: BP/solution/cli.ts:26-28, CF/solution/cli.ts:8,11, FN/solution/cli.ts:26-27
- 输出文件对比: BP/solution/cli.ts:30,36,37. CF/solution/cli.ts:19-21. FN/solution/cli.ts:30-32
- 审阅文件对比（CF 无审阅参数，FN 下载 group-review.json）: BP/README.md:16, BP/solution/cli.ts:11,29. CF/solution/cli.ts:11. FN/solution/cli.ts:11,28, FN/solution/main.ts:201
- 严禁行为对比: BP/README.md:48. CF/README.md:45. FN/README.md:48

## Python 项目横向对比 (comparison)
- 构建产物对比: DF/README.md:3, CR/README.md:3
- 输入参数对比: DF/README.md:31, DF/solution/cli.py:13,19. CR/README.md:31, CR/solution/cli.py:12-14
- 输出文件对比: DF/solution/cli.py:23-24,31. CR/solution/cli.py:22-23,31
- 审阅文件对比: DF/README.md:31, CR/README.md:31
- 严禁行为对比: DF/README.md:37. CR/README.md:37

## 运行参考实现 (command-table)
- node cli.ts sample.json output: BP/README.md:13, FN/README.md:13
- 审阅文件作为第三个参数: BP/README.md:16, BP/solution/cli.ts:13
- node cli.ts sample.ics tasks.json 2026-10-14 output 10 与缓冲参数: CF/README.md:13, CF/solution/cli.ts:8,11
- python3 cli.py samples/input.json --output demo-output: DF/README.md:27, CR/README.md:27
- --decisions decisions.json: DF/README.md:31, CR/README.md:31
- --all --solution --strict: BP/README.md:45, CF/README.md:42, DF/README.md:25, CR/README.md:25, FN/README.md:45

## 日历规划器步骤 (flow)
- 09:00 至 17:00 UTC 工作窗口: CF/solution/cli.ts:13, CF/README.md:45
- 校验 UID、DTSTART、DTEND 并跳过 CANCELLED 与 TRANSPARENT: CF/solution/main.ts:46, 51
- 添加缓冲、合并重叠并列出空闲槽位: CF/solution/main.ts:75-93
- 按优先级再按 id 排序: CF/solution/main.ts:105
- 放入最早足够长的槽位: CF/solution/main.ts:106-110
- 记录未排期任务与原因: CF/solution/main.ts:107
- exportCalendar 导出至 focus.ics: CF/solution/cli.ts:19, CF/README.md:5

## 下载整理台架构 (architecture)
- input.json 中的 folder 与 occupied: DF/solution/samples/input.json:2-5, DF/solution/cli.py:13,19
- inventory() 提取 path、size、sha256: DF/solution/main.py:20-27
- categorize() 计算得分与证据: DF/solution/main.py:51-55
- plan_moves() 生成目标路径与 duplicate_groups: DF/solution/main.py:71-85
- review_plan() 校验指纹与 approved: DF/solution/main.py:94-121
- 导出 moves.json 供文件管理器使用: DF/solution/cli.py:23, DF/API.md:39

## 评分与聚类规则 (concepts)
- 标题加 3 分、备注加 1 分: BP/solution/main.ts:107-109
- 去除片段保留查询字符串: BP/solution/main.ts:65,79, BP/README.md:48
- 扩展名加 3 分、workshop/handout 加 1 分: DF/API.md:19
- 冲突避让追加 -2、-3 且不区分大小写: DF/API.md:27
- 标题 Jaccard 0.8 加创作者 0.2: CR/API.md:19
- distanceMeters 采用球面半径 6371008.8: FN/solution/main.ts:58-74, FN/README.md:48
- 半径内合并为连通分量: FN/solution/main.ts:86-97, FN/README.md:48

## 默认值与上限 (defaults)
- 缓冲默认 10 分钟，范围 0 至 120: CF/solution/cli.ts:11, CF/solution/main.ts:74
- 默认输出目录 focus-output: CF/solution/cli.ts:11
- 最大任务 100、时长 5 至 480 分钟、优先级 1 至 5: CF/solution/main.ts:97,100
- threshold 0.25 位于 [0,1]: CR/API.md:16,19
- 目录嵌套上限 32: BP/solution/main.ts:29
- 半径范围 0..1000000: FN/solution/main.ts:80-85
- approved 默认 False: DF/solution/main.py:77
- schema_version 为 1: DF/solution/main.py:80, CR/solution/main.py:145

## 错误消息与修复 (troubleshooting)
- Expand recurrence and timezone values...: CF/solution/main.ts:60
- Event needs UID, DTSTART and DTEND，不支持 DURATION: CF/solution/main.ts:46, CF/README.md:45
- stale approval...: DF/solution/main.py:97-98
- output must be outside the input folder: DF/solution/cli.py:15-16
- Progress order must contain every current id exactly once，第三个参数可选: BP/solution/main.ts:140-150, BP/solution/cli.ts:11,17-19
- one-to-one match violated: CR/solution/main.py:87-88

## 编写审阅文件 (task-table)
- 拆分地图分组 keep-separate: FN/solution/main.ts:134,141
- 保留地图分组 keep-group: FN/solution/main.ts:134
- 保存阅读顺序 order 与 completed: BP/solution/main.ts:19-23
- 批准文件移动 approved 路径数组: DF/README.md:31
- 接受目录配对 match 与 values: CR/API.md:27
- Node 审阅版本 schemaVersion 1: FN/solution/main.ts:124, BP/solution/main.ts:142

## 示例演练问答 (qa)
- 09:30-10:15 与 10:00-11:00 事件重叠并加缓冲后在 09:20-11:10 忙碌: CF/solution/sample.ics:5-6,11-12, CF/solution/main.ts:78
- 120 分钟的 deep 任务因无足够槽位而未排期: CF/solution/tasks.json:5, CF/solution/main.ts:107
- map-1 与 map-2 规范化后 URL 相同: BP/solution/sample.json:9,15, BP/solution/main.ts:61-66
- documents/handout.txt 被占用故重命名为 -2: DF/solution/samples/input.json:4, DF/API.md:27
- left:map-1 与 right:r-7 仅在批准后合并: CR/README.md:35

## 实用提示 (tips)
- DTEND;VALUE=DATE 为排他边界，结束于 20261015: CF/README.md:45
- 移动前重新校验身份，计划非事务: DF/README.md:37
- ready 含义说明: CR/README.md:37
- 经度在前纬度在后顺序: FN/README.md:48
- 读取 JSON 文件夹树而非浏览器 HTML: BP/README.md:48
- 集成前用新输入测试: CF/README.md:47
