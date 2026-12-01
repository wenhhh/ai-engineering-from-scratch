# 贡献指南（Contributing）

欢迎贡献课程、手册、速查表、练习题、项目、译文、修复和交付物（Artifact）。每个拉取请求（Pull Request，PR）只处理一项贡献，有助于缩短审查时间，也便于准确统计贡献次数并记录署名。

[AGENTS.md](AGENTS.md) 是本仓库面向开发者与 AI 智能体的完整操作手册。发起首个拉取请求前请先阅读。本页是简明索引：你可以添加哪些内容、更详细的规范在哪里，以及推送前需要运行哪些命令。

## 重要：README 和 ROADMAP 是网站的数据来源

`site/build.js` 解析 `README.md`、`ROADMAP.md` 和 `glossary/terms.md`，生成 `site/data.js`。修改这些文件的拉取请求必须保留下列格式：

- 阶段标题使用 `### Phase N: Name \`X lessons\``，或者
  `<details><summary><b>Phase N ...</b> ... <code>X lessons</code> ... <em>Description</em></summary>`。新增阶段时请复制既有标题行。
- 课程表格的列结构为 `| # | Lesson | Type | Lang |`；综合实践（Capstone）表格使用 `| # | Project | Combines | Lang |`。`Lang` 列支持纯文本（`Python, TypeScript`）或原有的语言图标（`🐍 🟦 🦀 🟣 ⚛️`），解析结果相同。
- 课程行链接到课程目录：`[Title](phases/NN-phase/MM-lesson/)`。网站从该链接中提取课程 URL。
- ROADMAP 的阶段标题和课程行中保留状态符号（`✅`、`🚧`、`⬚`）。不要将它们替换成文字，因为解析器依赖这些确切字符。

修改后运行 `node site/build.js`。如果修改没有破坏结构，`git diff site/data.js` 应只出现时间戳变化。随后执行 `git checkout -- site/data.js` 还原它：CI 会在每次推送到 main 时重新构建该文件，因此绝不将其提交进拉取请求。

## 代码块（Code blocks）

每个围栏代码块都需要语言标签。标签决定网站如何展示代码块以及“复制（Copy）”按钮会复制什么内容：

| 标签 | 适用内容 | 页面展示方式 |
|---|---|---|
| `bash`、`python`、`json` 及其他语言 | 读者可运行或粘贴的命令或代码 | 带复制按钮的高亮代码 |
| `console` | 终端会话：每条命令以 `$ ` 开头，输出行无提示符 | 提示符、命令与输出采用不同颜色区分；复制按钮只复制命令 |
| `text` | 程序输出、日志和纯文本 | 无复制按钮的纯输出 |
| `ansi` | 保留 ANSI 颜色转义码的日志 | 无复制按钮的彩色输出 |

不要在 `bash` 代码块中放入 `$ ` 提示符；终端会话请使用 `console`，或者去掉提示符。练习页、速查表和手册会在构建时由 `site/lib/code.js` 完成高亮；课程页面则在浏览器端高亮，但采用相同的块级标记结构。

## 贡献方式（Ways to Contribute）

### 1. 添加新课程

每课位于 `phases/NN-phase-name/MM-lesson-name/`：

| 路径 | 内容 |
|---|---|
| `docs/en.md` | 课程文档（必需） |
| `code/` | Languages 字段中列出的每种语言对应的 `main.<lang>` |
| `code/tests/` | 5 个及以上测试，使用对应语言的标准库测试运行器执行 |
| `quiz.json` | 6 道题：1 道课前题（pre）、3 道检查题（check）、2 道课后题（post） |
| `notebook/` | 用于实验的 Jupyter 笔记本（可选） |
| `outputs/` | 本课产出的提示词、技能或智能体（如适用） |

`scripts/scaffold-lesson.sh <phase-dir> <lesson-slug> "<Title>"` 会创建所需目录与 `docs/en.md` 骨架。[LESSON_TEMPLATE.md](LESSON_TEMPLATE.md) 给出了固定章节顺序（The Problem、The Concept、Build It、Use It、Ship It、Exercises）。AGENTS.md 中的[课程契约（Lesson contract）](AGENTS.md#lesson-contract)规定了完整的元数据头（`**Type:**`、`**Languages:**`、`**Prerequisites:**`、`**Time:**`）、`quiz.json` 模式以及 `code/` 目录规范。

然后：

- 将课程行添加到 `README.md`，并在 `ROADMAP.md` 添加状态行。
- 将本课添加到 `cheatsheets/topics.yaml` 中的某个主题下。若有课程未归属任何主题，速查表检查会失败（详见[速查表](#4-cheat-sheets)）。
- 当一个术语被多节课程使用时，将其补充到 `glossary/terms.md`。

测验要求：使干扰选项的长度与正确选项相近，并将正确答案分散分布在不同位置。CI 中由 `python3 scripts/check_quiz_bias.py --check` 和 `python3 scripts/debias_quizzes.py --check` 对这两项设门禁。

数学公式：在正文（代码块之外）使用 LaTeX 书写公式（行内 `$...$`，块级 `$$...$$`）。`python3 scripts/find_plain_math.py --phase NN --list` 可列出可转为 LaTeX 的纯文本数学公式。`node scripts/check_lesson_math.js --katex <path to katex.min.js> NN` 会使用 `site/lesson.html` 锁定的 KaTeX 版本渲染该阶段的所有公式，CI 中会运行 `node --test site/test_lesson_math.js`。

### 2. 课程图表（Figures for lessons）

图表只使用 Mermaid 或 SVG，绝不使用 ASCII 或方框字符图。课程通过 `figure` 围栏代码块嵌入已注册的图表：

````text
```figure
ctc-collapse
```
````

图表 ID 在 `site/figures-*.js` 文件中通过 `LF.register` 注册。跟随 Build It 步骤逐步演进的等距视图机器对应 `site/figures-iso.js` 中 `MACHINES` 的一个条目，嵌入方式如下：

````text
```figure
iso-machine {"machine":"self-attention"}
```
````

`node --test site/test_lesson_walkthrough.js` 覆盖步骤同步测试。`node scripts/audit_lesson_figures.js` 会在 Chrome 中按桌面端与手机端宽度逐一挂载每张课程图表，并必须输出 `TOTAL 0`：不允许标签彼此重叠或超出画布，不允许任何文字渲染尺寸小于 9 px（允许 0.5 px 舍入误差），也不允许在桌面端宽度下出现横向滚动条。运行该检查需要配置 `CHROME_PATH` 并在 `NODE_PATH` 中提供 `puppeteer-core`；`--only <name>` 可单测一张图表，`--shots <dir>` 会为每张失败图表保存截图。`skills/` 目录下的技能文档说明了统一的视觉规范：`blueprint-figure` 用于静态 SVG，`motion-figure` 用于动画与交互图表，`isometric-explainer` 用于完整机器演示页，`course-style` 用于配色令牌与行文规范。

### 3. 编写或扩展 101 手册

`manuals/<id>/` 下的手册围绕一个固定版本深入讲解单一主题。[manuals/AUTHORING.md](manuals/AUTHORING.md) 是编写契约，涵盖手册与章节结构、Markdown 子集、图表类型与配色、离线采集套件及篇幅限制。简要流程如下：

- 每个代码列表都裁剪自采集文件。按 `manual.json` 中的声明，在手册目录下运行 `python3 capture/run.py` 执行离线采集，并运行 `python3 capture/run.py --check` 检查是否存在漂移。
- 图表使用图表套件 `manuals/_shared/figkit.js` 绘制。将源码保存为 `figures/src/<figure-id>.js` 并运行 `node manuals/_shared/figkit.js build manuals/<id>`。如果提交的 SVG 与其源码构建结果不一致，审计将会失败。
- `manual.json` 中的 `status` 取值为 `draft` 或 `ready`。草稿版会生成在 `/manual-<id>.html`（带 `noindex` 且不列入索引）；就绪版手册会列入手册总览页、随每次发布生成 PDF，并且必须包含 `manuals/<id>/README.md`。
- 构建流程会生成手册页、`/manual-<id>/` 下的各分节页面、手册索引以及 `site/manuals-data.js`。这些产物均在部署时生成，绝不提交入库。

```bash
node --test site/test_manuals.js
node site/build-manuals.js --drafts
node scripts/audit_manuals.js --manual <id>    # must report TOTAL 0
```

`skills/` 中的 `write-manual` 技能也引导完成同一契约。

### 4. 速查表（Cheat sheets）

每份速查表对应 `cheatsheets/<id>.md` 中的一个主题，并在 `cheatsheets/evidence/<id>.md` 保存证据文件、在 `cheatsheets/topics.yaml` 中登记条目。[cheatsheets/AUTHORING.md](cheatsheets/AUTHORING.md) 说明了块类型、事实依据规则与质量评分标准。

```bash
node --test site/test_cheatsheets.js site/test_cheatsheet_topics.js scripts/cheatsheets/test_generate.js
node site/build-cheatsheets.js --check            # coverage, facts, evidence, links, page count
node site/build-cheatsheets.js --check-quality    # quality rubric on every sheet
node site/build-cheatsheets.js --status           # missing and stale sheets
```

大多数速查表由生成器编写。`Cheat sheets generate` 工作流每周运行一次，通过 `scripts/cheatsheets/generate.js` 生成缺失或过时的主题、运行全部门禁，并提交拉取请求供审阅。该流程带有成本限制：默认使用 Haiku（允许升级一次至 Sonnet），仅手动触发时可使用 Opus，CI 每次运行最多处理 5 个主题、上限 600,000 个词元，且在已有其他速查表 PR 打开时不触发定时运行。如需在本地生成单份速查表，请设置 `ANTHROPIC_API_KEY`、安装 `@anthropic-ai/sdk`，并运行 `node scripts/cheatsheets/generate.js <id>`；可传入 `--limit` 和 `--token-budget` 限制本地运行成本。

### 5. 练习题与项目（Practice problems and projects）

- 练习题位于 `practice/<id>/`。阅读 [practice/AUTHORING.md](practice/AUTHORING.md)，然后运行 `python3 scripts/practice/validate.py <id> --write` 和 `python3 scripts/practice/validate.py`。`Practice problems generate` 工作流可在手动触发时依据课程路径起草练习题，其模型选择和词元预算参数与速查表生成器相同。
- 项目位于 `projects/<id>/`。阅读 [projects/AUTHORING.md](projects/AUTHORING.md)，然后运行 `python3 scripts/project_test.py <id> --all --solution --strict` 和 `node site/build-projects.js --strict`。尚未构建的选题构想记录在 `projects/roadmap.json` 的 `planned` 下。

### 6. 翻译（Translations）

英文为权威源版本。翻译前请先阅读 [docs/i18n.md](docs/i18n.md)。

- **课程译文绝不提交到 `main`。** 它们保存在 `translations` 分支的 `i18n/<lang>/phases/<phase>/<lesson>/docs/<lang>.md`。切勿在 `docs/en.md` 同级目录下新增 `zh.md` 或其他语言文件。
- **自动翻译语言**在 `languages.json` 中标记为 `ci: true`。每当推送到 main 修改了 `docs/en.md`，`translate` 工作流（`.github/workflows/translate.yml`）就会在运行器内使用 NLLB-200 自动更新译文。不要手工修改这些自动生成的文件；应直接改进英文原文。
- **贡献者维护的语言**标记为 `site: true`，例如 `zh-TW`。请将审校后的课程译文通过 PR 提交到 `translations` 分支；当英文发生变化时，工作流会保留这些文件而不会覆盖它们。
- 每次翻译运行摘要中的**新鲜度表（freshness table）**列出了每种语言的最新、过期、缺失和孤立课程数量。对于贡献者维护的语言，过期行即为英文修正后需要同步更新的译文清单。本地可执行 `git fetch origin translations:refs/remotes/origin/translations && python3 scripts/translation_freshness.py` 查看。
- **README 译文**作为完整文档提交在 `main` 分支的 `i18n/<lang>/README.md`。修改英文 README 后，须同步更新全部语言版本并运行 `python3 scripts/build_readme_i18n.py --check` 和 `python3 scripts/test_audit_readme_locales.py`。
- **提议新增语言**时，请按[添加语言](docs/i18n.md#add-a-language)说明提交 PR，在 `languages.json` 中加入条目及其 FLORES-200 `nllb` 代码。新增的 README 语言必须是完整译文，并加入 `scripts/audit_readme_locales.py` 的 `FULL_LOCALES`。若不确定该语言应设为自动翻译还是贡献者维护，请先提 Issue 讨论。

认证课程和手册仍保持仅提供英文。

### 7. 添加交付物

如果课程需要产出可复用的提示词（Prompt）、技能（Skill）、智能体（Agent）或模型上下文协议（Model Context Protocol，MCP）服务器：

1. 在该课的 `outputs/` 目录中创建交付物
2. 在顶层 `outputs/` 索引中添加引用

**提示词格式：**

```markdown
---
name: prompt-name
description: 说明这个提示词的用途
phase: 14
lesson: 01
---

[在此填写系统提示词或模板]
```

**技能格式：**

```markdown
---
name: skill-name
description: 说明这个技能教授的内容
version: 1.0.0
phase: 14
lesson: 01
tags: [agents, loops]
---

[在此填写技能内容]
```

### 8. 站点开发（Site work）

网站为纯静态站点。推送前请构建并运行测试：

```bash
npm install --no-audit --no-fund
node site/build.js
node --test site/test_*.js
```

`npm install` 会安装 `package.json` 中锁定的构建工具：用于代码高亮的 Shiki 和用于搜索索引的 Pagefind。即使不安装它们，构建仍可运行：代码块会回退为正则高亮，搜索索引也会跳过。不要提交 `package-lock.json`。`node site/build-search.js` 会在手册构建完成后将搜索索引写入 `site/pagefind/`。

`site/build.js` 还会使用 esbuild 打包 Playground。`site/playground/` 下的源码会编译输出到 `site/playground/dist/`（每个文件名都带有内容哈希），同时生成 `site/playground-map.json`，记录每课的代码文件、是否支持浏览器运行（来自 `scripts/playground/compat.json`）以及包文件名。课程页面读取该映射，仅在学习者选择“在浏览器中运行”时才加载对应脚本包。若环境中没有 esbuild，构建会跳过这两步，课程页面仅显示本地运行命令。`node site/build-playground.js --budget-kb=250` 可单独构建 Playground，当主包超出 gzip 体积预算时会报错失败。

修改课程代码的拉取请求还会触发 `.github/workflows/playground.yml` 中的 Playground 运行时检查。它会在 Node.js 上使用 Pyodide 运行每节课程，并将结果与 `scripts/playground/compat.json` 比对。若检查提示该文件已过期，请在 Node.js 24 或更高版本下运行你修改过的课程，写入新结果并提交 `compat.json`：

```bash
npm install --no-audit --no-fund
node scripts/playground/verify.mjs --check --only 'phases/03-deep-learning-core/06-optimizers'
node scripts/playground/verify.mjs --write --only 'phases/03-deep-learning-core/06-optimizers'
```

校验器会从 cdn.jsdelivr.net 下载课程导入的 Python 包，并缓存在 `~/.cache/pyodide-packages`。

`site/build.js` 会写入 `site/data.js` 及许多其他生成文件（站点地图、`site/langs.js`、智能体页面、专题页等；完整列表见 `.gitignore`）。绝不提交 `site/data.js`；CI 会在每次推送到 main 时重新生成它。新增静态页面时，须按[社交分享卡片](AGENTS.md#social-cards)说明在 `lib/og-cards.js` 的 `PAGES` 中注册条目。

### 9. 修复缺陷或改进已有课程

- 修复无法运行的代码
- 改进解释
- 补充更易理解的图表
- 更新过时信息

## 编写要求（Guidelines）

- **代码必须能运行。** 安装列出的依赖后，每个代码文件都应执行无误。
- **代码中不添加行内注释。** 唯一的注释是文件顶部指明课程文档与规范来源的简短头部注释，解释请写在文档中。
- **优先使用标准库。** 只使用[依赖白名单](AGENTS.md#dependencies)中允许的依赖。
- **选择适合任务的语言。** 如果 TypeScript 或 Rust 更合适，不要强行使用 Python。
- **先从零实现。** 展示框架版本前，先从基本原理出发实现概念。
- **以实践为中心。** 理论为实践服务，而不是反过来。
- **拒绝空泛的 AI 生成内容。** 用自然、直接的语言写作，删除无实质信息的套话。

## 提交前检查（Checks before you push）

根据你修改的范围运行对应检查，CI 执行的也是相同命令。

```bash
python3 scripts/audit_lessons.py                  # every lesson; add --phase N for one phase
python3 scripts/run_lesson_tests.py --phase NN-phase-name   # each lesson's own tests
python3 scripts/audit_certifications.py           # when certifications/ changes
node --test site/test_manuals.js && node scripts/audit_manuals.js --manual <id>   # manuals
node site/build-cheatsheets.js --check && node site/build-cheatsheets.js --check-quality   # cheat sheets
node site/build.js && node --test site/test_*.js  # site
```

`run_lesson_tests.py` 会跳过需要你尚未安装的科学计算依赖的课程，并运行其余课程的测试。

## 拉取请求流程（Pull Request Process）

赞助信息的变更不接受贡献者通过拉取请求提交。赞助商名称、标识、链接与赞助等级由维护者管理。赞助咨询请参阅 [SPONSORS.md](SPONSORS.md)。

1. 创建派生仓库（Fork）
2. 创建功能分支（`git checkout -b add-lesson-phase3-gradient-descent`）
3. 完成修改
4. 针对修改范围运行[提交前检查](#checks-before-you-push)
5. 提交拉取请求，并写清楚改动内容

### 提交（Commits）

按判断合理划分提交，而不是按固定数量拆分。小型修复用 1 到 2 次提交；大型改动拆分为若干逻辑清晰的提交，每一步都能让审阅者独立阅读。使用不超过 72 个字符的约定式提交标题，例如 `feat(phase-NN/MM): <slug>`、`feat(manual/<id>): <section slug>` 或 `fix(site): <what>`，正文用于说明改动原因。

当分支存在尚未解决的审阅评论时，不要执行强制推送（force-push），否则会使评论脱离原代码位置。需要同步 main 时，执行合并即可：`git fetch origin main && git merge --no-edit origin/main`。

### 审阅机器人（Review bots）

CodeRabbit 和 Devin 会审阅每一个拉取请求。请回复它们开启的每一条讨论：修复问题并说明改动内容，或者回复说明不适用的原因，然后解决（Resolve）该讨论。存在未回复机器人讨论的拉取请求尚未准备好供维护者审阅。

## 行为准则（Code of Conduct）

请参阅 [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)。尊重他人，提供帮助，提出建设性意见。

## 写作风格（Style）

- 直接表达，删除套话。保持技术手册的语气，不写营销文案。
- 标题不使用装饰性表情图标。语言列中的图标是唯一例外，因为解析器需要将它们映射为语言名称。
- 安装课程列出的依赖后，代码应无需改动即可运行。
- 先从零实现，再介绍框架。
