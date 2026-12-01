# Evidence: cheatsheets/ai-tutor-learning-tools.md

缩写: L17 = phases/19-capstone-projects/17-personal-ai-tutor (c = code/main.py, d = docs/en.md, tsr = code/ts/README.md). SC = projects/source-grounded-study-coach, PF = projects/community-learning-path-finder, VP = projects/vocabulary-autocomplete-pad, WM = projects/workshop-materials-planner. s = solution.

## 各实战项目构建内容对比 (comparison, 6 rows)
- 构建产物: SC/README.md:3-5, PF/README.md:3, VP/README.md:3-5, WM/README.md:3
- 运行环境: SC/README.md:9, PF/README.md:5, VP/README.md:9, WM/README.md:5
- 输入数据: SC/README.md:5, PF/README.md:31, VP/s/main.ts:29-31, WM/README.md:31
- 输出文件: SC/s/main.ts:375-378, PF/README.md:31, VP/s/cli.ts:22-24, WM/README.md:31
- 复习闭环: SC/README.md:32-37, PF/README.md:31, VP/s/main.ts:175 配合 VP/README.md:40, WM/README.md:31
- 当前局限: SC/README.md:55, PF/README.md:37, VP/README.md:48, WM/README.md:37

## 运行与评分命令 (command-table, 8)
- --init 且第一阶段失败: PF/README.md:10, 14, VP/README.md:21, 26
- --stage 1 --path --strict: PF/README.md:11, VP/README.md:22
- --all --solution --strict: SC/README.md:20, PF/README.md:25, WM/README.md:25
- node --experimental-strip-types main.ts ... --out ./study-output: SC/README.md:29
- python3 cli.py samples/input.json --output demo-output: PF/README.md:27, WM/README.md:27
- node cli.ts sample.json output 生成 output/report.html: VP/README.md:13, 16
- python main.py 模拟教学效果研究: L17/c:9, 184
- npm run serve 运行在 :8090: L17/tsr:29

## 单轮导师教学流程 (flow, 8)
1. next_concept 以 master_threshold 0.85 且先修已满足为条件: L17/c:87-94
2. 难度 0.3 + 每个先修 0.1: L17/c:140
3. 脚手架 -0.15、提示 -0.08: L17/c:142-145
4. sigmoid(knowledge - difficulty): L17/c:119-122
5. 答对且 m > 0.8 返回 celebrate_and_advance: L17/c:103-104
6. 答对返回 reinforce_and_next_question，m > 0.5 返回 hint: L17/c:105-108
7. 其余返回 scaffold_from_prereq: L17/c:109
8. bkt_update 叠加学习转移: L17/c:154, 38-40

## BKT 掌握度更新 (annotated-code, 9 lines)
- BKTParams 四个字段: L17/c:24-28
- 答对分支: L17/c:32-34
- 答错分支: L17/c:35-37
- 用 max(denom, 1e-6) 计算后验: L17/c:38
- 学习状态转移: L17/c:40

## 学习教练数据闭环 (architecture, 7 nodes)
- deck.json 默认路径: SC/s/main.ts:466
- attempts.json 默认路径: SC/s/main.ts:473
- validateDeck 要求答案出现在证据引文中: SC/s/main.ts:30, 72-73
- buildProgress 计算盒号与到期日: SC/s/main.ts:128, 164-186
- exportPractice 写出 progress.json 与 index.html: SC/s/main.ts:350, 375-378
- index.html 翻卡与记录作答: SC/s/main.ts:328, SC/README.md:32
- 页面下载 attempts.json: SC/s/main.ts:300, SC/README.md:32-37

## 项目核心函数 (task-table, 8)
- gradeAnswer(deck, cardId, response): SC/s/main.ts:92
- dueCards(progress, date): SC/s/main.ts:190
- path_for(index, target, completed=None): PF/API.md:16
- rank_paths(index, goals, budget, completed=None): PF/API.md:24
- suggest 函数签名: VP/README.md:36
- importModel(value: unknown): VP/README.md:38
- scale(model, participants=None): WM/API.md:16
- shortages(model, participants=None): WM/API.md:24

## 代码中的业务规则 (concepts, 8)
- normalizeAnswer 经 NFKC、转小写、去空白与末尾标点: SC/s/main.ts:83-90, 精确匹配 98-100
- box 取 Math.min(5, box + 1) 或归 0: SC/s/main.ts:179
- 间隔 2 ** (state.box - 1) 或 1 天，86400000 ms: SC/s/main.ts:180-181
- 路径排序规则: PF/API.md:27
- 补全得分 order * 1000000 + count: VP/s/main.ts:74, 排序 80-86
- quantity*participants: WM/API.md:19
- quantity*ceil(participants/share): WM/API.md:19
- 无法换算库存时缺料量保持未知: WM/API.md:27

## 默认值与关键数字 (defaults, 8)
- p_init 0.2: L17/c:25
- p_learn 0.12: L17/c:26
- p_slip 0.10, p_guess 0.15: L17/c:27-28
- master_threshold 0.85: L17/c:88
- 最多 18 个资源: PF/API.md:11
- suggest limit = 5，范围 0..50: VP/s/main.ts:53-56
- compare [8, 12]: WM/s/cli.py:15
- n_turns 60, n_learners 10: L17/c:189-190

## 错误与修复 (troubleshooting, 8)
- Canonical answer must occur in the evidence quote: SC/s/main.ts:72-73, UTF-16 偏移 SC/README.md:55
- Conflicting duplicate attempt ID: SC/s/main.ts:153-155
- Proposal lacks verbatim answer evidence: SC/s/main.ts:425-428, 绝不静默添加 SC/README.md:57
- prerequisite cycle: PF/s/main.py:29-30
- stale progress，指纹绑定输入: PF/s/main.py:147-160
- complete prerequisites first: PF/s/main.py:164-166
- inconsistent conversion cycle: WM/s/main.py:28-30
- Unsupported model schema: VP/s/main.ts:122

## 缩写词表 (glossary, 5)
- BKT: L17/d:143
- FSRS 优于 SM-2: L17/d:144
- DAG 概念图: L17/d:145, L17/tsr:14
- COPPA 13 岁以下: L17/d:148
- 每节点 OER: L17/d:81

## 常见问题 (qa, 5)
- 引导性提问: L17/d:19, 142
- 10 名学习者、两周、前后测: L17/d:23, 119
- 人工编写题卡与精确匹配: SC/README.md:55
- card-proposal.json 待审阅: SC/README.md:57
- 不推断密度或包装规格: WM/API.md:27

## 实用提示 (tips, 6)
- 50-150 个概念节点: L17/d:81
- 非自适应基线对照: L17/d:23
- 1 年后自动清理，按学习者 ID 隔离: L17/d:87, 93
- 复习日期传给 --date: SC/README.md:40
- 保留第二套评估示例: SC/README.md:63
- 刷新页面丢失未导出作答: SC/README.md:32
