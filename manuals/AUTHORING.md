# 手册编写契约（Manual Authoring Contract）

手册只讲解一个主题及其某个确切版本，从设计目的讲起，一直剖析到每一次请求与响应。课程讲解一个概念后便继续向前；而手册会一直停留在同一个系统上，直到读者能够预测它在手册未展示场景下的行为。

一本 101 手册通常为 60 到 100 页：6 到 8 个部分（Part）、约 25 节、30 到 40 张图。手册展示的每一条记录都来自真实运行，提出的每一项论断都可追溯至分级来源；无法溯源的论断一律删去。

工具链会自动校验这一契约的大部分要求。在手册合并前，`node scripts/audit_manuals.js` 必须报告 `TOTAL 0`。

## 什么是手册

- **一个主题、一个版本、一个日期。** 扉页锁定了版本号、源码提交（commit）、发布日期以及事实最后验证日期。
- **基于真实运行构建。** 采集套件（capture kit）会离线驱动目标系统并记录所见输出。清单和图表均从这些文件中截取，绝不凭记忆编写。
- **可追溯至分级来源。** 手册按权威顺序列出来源。每节末尾都列出撰写该节所依据的文件。
- **课程的配套读物。** 手册会链接到阶段课程以供深入学习，但绝不复制课程内容。
- **原创内容。** 绝不将其他指南、课程或书籍作为来源加以命名或引用。仅引用规范、源代码、论文以及目标项目自身的文档。

## 目录与文件

```text
manuals/<id>/
  manual.json                 metadata, pin, palette, part and section order
  README.md                   required before status "ready"
  front.md                    "How to read this manual"
  sections/<n>-<m>-<slug>.md  one file per section
  sections/r-<n>-<slug>.md    reference sections
  figures/<figure-id>.svg     the static figures every edition uses
  figures/src/<figure-id>.js  optional figure kit source for each figure
  capture/                    the capture kit and its output in capture/out/
  research/brief.md           the fact brief the sections were written from
  research/sources/           vendored primary sources that the research checks against, with their license
```

`<id>` 采用小写字母与连字符，例如 `a2a-101`，并与目录名保持一致。

## manual.json

| 字段 | 含义 |
|---|---|
| `id`, `title`, `subtitle`, `summary` | 唯一标识与一段话简介 |
| `audience` | 目标读者画像及其已具备的知识基础 |
| `edition` | 本版的 `YYYY.MM` 版本期号 |
| `status` | `draft` 会构建页面但不列入索引；`ready` 会列入索引并在每次发布时附带生成 PDF |
| `pin` | `subject`、`version`、`source` URL、`commit`、发布 `date`、`verified` 验证日期 |
| `outcomes` | 读完本手册后至少能掌握的三项能力 |
| `palette` | 配色表：每个 `hue` 及其在本手册中的唯一 `meaning` |
| `sources` | 分级来源列表：`name`、`path`、`usedFor` |
| `quoteSources` | 从来源键（如 `spec`）到已引入源文件（vendored file）的映射；`null` 表示声明一个无本地副本的来源键。所有引用标记都必须使用已声明的键 |
| `capture` | `run` 与 `check` 的命令行参数数组（在手册目录内执行），以及可选的检查超时秒数 `timeoutSeconds`（默认 300） |
| `front` | 前言文件 |
| `plate` | 封面插图：`figure`、`title`、`caption` |
| `parts` | 按顺序排列的部分：`number`、`title`、`thesis`、`summary`、`accent`、`sections` |
| `reference` | 参考部分：`title`、`thesis`、`accent`、`sections` |
| `related` | 仓库内供深入学习的阶段课程路径 |

[manual.schema.json](manual.schema.json) 是机器可读的 Schema，每次构建都会对照它校验清单。正文章节 ID 按顺序为 `<part>.<n>`（如 `3.2`），参考章节 ID 为 `R.<n>`。

## 手册的整体结构

**前言（Front matter）。** 单个文档 `front.md`，标题为“How to read this manual”（如何阅读本手册）。按顺序涵盖：目标读者与读完后能做什么、手册如何编写（分级来源表）、采集套件、约定、读者可离线复现的首次运行、各部分如何编排（`parts` 块）、图表配色（`palette` 块），以及教授本手册箭头与配色语法的图 0.1。以用户优先的手册也可以先从快速入门开始，再把编写方式、采集套件和约定放到名为“How this manual was made”的参考章节中，并从前言链接过去（SGLang 101 即采用这种形式）。

**第 1 部分：一页看懂主题。** 包含两节，应一次完整读完：

1. 该主题自身标准化了什么，又将什么留给各实现自行决定；
2. 一次来自采集记录的完整交互，从首个请求到最后一个响应。

**中间部分。** 为目标系统的每一层分别设立一个部分，例如发现文档、数据模型、操作、绑定以及安全与扩展规则。每节标题都命名一个读者可以在规范中找到的具体事物：对象、操作、绑定、请求头、错误或扩展。不要写关于抽象概念（如状态机或威胁）的单独章节，而应把这些内容放进拥有该机制的对象或操作所属的章节中。

**最后一部分：实现。** 使用该主题构建一个客户端和服务端，然后展示如何使用官方一致性测试工具验证两者，以及如何从上一版本迁移。

**参考（Reference）。** API 或方法汇总表、对象与字段、状态、错误、术语表、来源说明，以及图表索引（`figure-index` 块）。

## 章节的内部结构

1. `# Title`。以规范中使用的名称命名本节解释的组件，例如“CancelTask and terminal states”。
2. `> Thesis`。不超过 30 个词的一句话：本节所要证明的核心论断。
3. 开篇段落从一个具体情境切入，然后写出“When you finish this section, you can ...”。该能力目标句必须出现在前两段之内。
4. 正文：`##` 小节、以 `**Term:**` 开头的定义段、图表、清单（listing）和表格。
5. 恰好一个 `takeaways` 块，以行动项的形式总结读完本节后该怎么做。
6. 末尾一段 `Sources: ...`，列出撰写本节所依据的每一个文件。审计工具会读取它，读者视图不会渲染它。

参考章节和前言需要主旨句（thesis）与来源行（Sources），但不需要能力目标句或 takeaways 块。

## Markdown 子集

渲染器只接受一个精简子集，以确保各版本渲染效果一致。

| 结构 | 语法 |
|---|---|
| 标题 | `# Title`，仅限第一行 |
| 主旨句 | `> one sentence`，紧接在标题下方 |
| 二三级标题 | `##` 和 `###`，可带可选 `{#anchor}` |
| 段落、列表 | 普通段落、`-` 或 `1.` 列表，仅限单层 |
| 表格 | 带表头行的管道表格 |
| 强调 | `**bold**`、`*italic*`、行内代码 |
| 引用标记 | `{{spec §4.1}}` 保留在源文件中供核验，渲染时隐藏 |
| 交叉引用 | `[the effect](#s-5-3)` 或 `[figure](#fig-5-3)`；打印版会自动加上页码 |
| 仓库链接 | `[the lesson](phases/13-tools-and-protocols/19-a2a-protocol)` |
| 代码 | 带语言标签的代码围栏块 |

原始 HTML、水平分隔线、嵌套列表、深于 `###` 的标题，以及主旨句以外的引用块都会导致构建失败。章节锚点格式为 `s-<id>`，其中的点号替换为连字符，例如 `s-1-4` 和 `s-r-2`。

## 围栏块

图表（figure）：

````text
```figure
id: fig-4-1
kind: state
title: the task lifecycle
claim: A task ends in one of four terminal states and never leaves one.
caption: Read left to right. Dashed borders are interrupted states. From capture/out/task-states.txt.
```
````

清单（listing），截取自采集文件。正文每一行都必须原样出现在源文件中。删节处用单独一行或行内的 `…` 标出，并在说明（note）中说明删去了什么：

````text
```listing
title: the task after the second message
source: capture/out/07-book-turn-2.http
lang: json
note: The history array is cut after the first message.
---
{
  "id": "task-0003",
  …
}
```
````

源自规范或文档的规则（rule），用自己的话复述。`source` 键必须在 `quoteSources` 中声明：

````text
```rule
label: the core rule
source: spec §3.1
---
The server must reply with a task.
```
````

要点（takeaways），包含两条或更多行动建议：

````text
```takeaways
- Read the card before you send a message.
- Treat every remote agent as opaque.
```
````

自动生成块不接受正文内容：`parts`、`palette`、`figure-index` 和 `contents`。

代码块和清单在构建时会进行语法高亮。清单的 `lang` 与代码块的标签遵循 [CONTRIBUTING.md](../CONTRIBUTING.md#code-blocks) 中的约定：命令使用 `bash`，带 `$ ` 提示符的终端会话使用 `console`，输出与日志使用 `text`，彩色日志使用 `ansi`。`text` 或 `ansi` 类型的清单不显示复制按钮；`console` 块仅复制其中的命令部分。

## 图表

### 十种图表类型

| 类型 | 适用场景 |
|---|---|
| `sequence` | 生命线上的多个参与方，时间向下推移，带编号的交互消息 |
| `structure` | 单个记录、对象或 Schema 的内部剖析 |
| `flow` | 数据流经的各个阶段，标明写入方与读取方 |
| `comparison` | 针对同一问题的两种回答，并排对比 |
| `timeline` | 沿着提交序号或时间等编号轴展开的多条轨道 |
| `tree` | 所有权、包含关系或委派层级 |
| `state` | 状态机及其状态转移 |
| `decision` | 在何处失败以及每种结果代表什么 |
| `layers` | 分层架构栈以及每一层各自归属的组件 |
| `chart` | 绘制在坐标轴上的实测运行数据：参数扫描、分布以及多次重复运行的离散范围 |

[_shared/templates](_shared/templates) 中的模板展示了这十种图表各一例，均使用 figure kit 绘制。`chart` 类型在 figure kit 之上使用 [_shared/chart.js](_shared/chart.js)，直接从采集套件写入的汇总文件读取数值，使图表与数据绝不脱节。

### 配色

每本手册在 `manual.json` 中维护一张配色表，同一种色调（hue）在该手册的每一张图中都具有完全相同的含义。以下四种含义在所有手册中保持固定：

| 色调 | 固定含义 |
|---|---|
| `rose` | 失败：错误、崩溃、中止、丢失的工作 |
| `grey` | 目标系统之外：宿主环境、操作者、超出范围的部分 |
| `amber` | 生命周期：任务、阶段、状态机 |
| `teal` | 持久状态：存储与已提交的记录 |

其余六种色调（`blue`、`violet`、`green`、`plum`、`olive`、`indigo`）按各手册需要自行分配。

### 箭头样式

每本手册都使用相同的八种箭头样式绘制交互。每本手册的图 0.1 会讲解其用到的样式。

| 样式 | 含义 |
|---|---|
| solid ink（实线深墨） | 调用或请求 |
| dashed ink（虚线深墨） | 响应或回复 |
| solid teal（实线青绿） | 持久化写入 |
| dashed amber（虚线琥珀） | 状态变更 |
| solid plum（实线梅红） | 模型调用或计算 |
| dashed olive（虚线橄榄） | 系统外部的副作用 |
| dotted indigo（点线靛蓝） | 流或事件 |
| dashed rose（虚线玫瑰红） | 失败 |

### 图表必须展示什么

- 使用真实名称的真实系统：来自采集记录的真实 ID、字段名、方法名和序号。绝不使用“Component A”、统计卡片或进度条之类的泛化占位框。
- 单一论断。图注以加粗的该论断开头（一句话，不超过 28 个英文词），接着说明如何阅读该图，最后注明数据来源。
- 绝不拿当前版本与早期构建做前后对比，而应对比当前主题自身的两种行为。

### 可读性

- 在 640 单位宽度下，字号至少为 11 单位（屏幕上相当于 11 像素，打印中约 8 磅）。
- 标签中不得出现省略号，不得出现文字叠压文字、文字落在斜线填充上，或线条穿过文字的情况。
- 放不下的标签应借助引出线移到框外，或改用编号图例，绝不缩小字号。
- 箭头标签放置在带有 `class="m-knock"` 标记、与面板同色的小块遮罩上，以隐藏穿过的背景线条。检查工具仅认可该遮罩块或绘制在线条之后的不透明矩形作为合法遮挡。遮罩块绝不视为标签必须落入其中的容器框。
- 审计工具会逐一测量每个标签，违反上述任一项即判定失败。

### 技术规范

- 根节点设置 `viewBox="0 0 640 H"`（其中 H 不超过 760）、`role="img"` 以及 `aria-labelledby="<id>-title <id>-desc"`。
- 直接子元素包含 `<title>` 和不少于 40 个字符的 `<desc>`。
- 所有 `id` 都必须以图表 id 开头，因为整本手册的所有图表会渲染到同一个页面中。
- 颜色只能写成 `var(--m-<token>, #hex)` 形式，其中的十六进制颜色值为 [_shared/tokens.css](_shared/tokens.css) 中对应的浅色模式值。
- 仅允许使用 figure kit 会输出的元素与属性。禁止 `style`、脚本、事件处理器、链接与图片。单图体积不超过 40 KB。
- 变换（transform）仅允许在 `<g>` 上使用 `translate()`。每行文本使用一个独立的 `<text>`。

### Figure Kit

[_shared/figkit.js](_shared/figkit.js) 通过简短脚本绘制图表，上述语法规则均已内置其中。它会使用与审计工具相同的度量方式测量每个标签，若标签超出容器框则会直接报错。

```javascript
const { figure } = require('../../../_shared/figkit.js');

module.exports = figure('fig-1-2', {
  height: 220,
  title: 'One delegated request',
  desc: 'A client agent sends one message to a remote agent, which answers with a task that the client follows to completion.',
}, f => {
  const client = f.box({ x: 20, y: 30, w: 180, h: 44, hue: 'violet', title: 'client agent', sub: 'planner' });
  const remote = f.box({ x: 440, y: 30, w: 180, h: 44, hue: 'blue', title: 'remote agent', sub: 'travel-agent' });
  f.arrow(client.right(), [remote.x - 1, client.cy], { style: 'call', label: 'SendMessage', note: 'one JSON-RPC request' });
});
```

将其保存为 `figures/src/fig-1-2.js` 并运行 `node manuals/_shared/figkit.js build manuals/<id>`。如果已提交的 SVG 与其源码不一致，审计会报错失败。没有源码文件的图表则按手写 SVG 规则检查。

### 对象造型与项目徽标

两个共享模块用于绘制能直观表意的对象造型：[_shared/forms.js](_shared/forms.js) 存放造型组件，[_shared/marks.js](_shared/marks.js) 存放项目徽标。它们可用于封面插图和架构图，绝不要用于折线/柱状图（chart）、时间线或决策图。

- 造型必须直观表达对象类型，例如终端、带端口的网关、服务器塔或数据库圆柱体。
- 承载面表示包含关系。地砖表示命名空间等分组，平台平板表示宿主机；开放边框表示 Pod，带围墙的外壳表示沙箱。
- 分层堆叠表示工作负载及其状态层；虚线变体表示已停止或挂起的工作负载。
- 每个造型函数接收图表实例、等轴测视图、坐标、色调以及可选徽标，并返回供箭头和标签挂接的锚点。
- 每个造型在 `forms.flat` 下都有扁平正视图变体，尺寸约为 28 到 44 单位，适用于纵深会干扰数据表达的时序图、流程图、结构图和分层图。

徽标（mark）是真实项目的官方标志。figure kit 的 `mark` 方法会以单一调色板颜色将其绘制为一条路径。

- 徽标必须且只能取自项目的官方图形资产，绝不凭记忆绘制。
- `marks.js` 记录每个徽标的来源以及许可证或商标声明；新增徽标时需同步补齐这两项。
- 每个徽标可返回绘制在等轴测表面、地面或扁平平面上的路径。
- 当当前尺寸下徽标难以辨识时应省略不画，仅保留文字标签也是完全正确的。
- 手册的来源说明页须注明各徽标归其各自所有者所有。

```javascript
const forms = require('../../../_shared/forms.js');

const view = forms.isoView(f, { ox: 250, oy: 160, angle: 'true' });
const router = forms.gateway(f, view, [-28, -28, 0], 'indigo', { mark: 'envoy' });
f.leader([120, 40], router.top);
forms.flat.tower(f, 420, 16, 'blue', { mark: 'substrate' });
```

请将这两个共享模块放在 `figures/src` 之外，因为构建脚本会把该目录下的每个文件都视为一张图。

## 清单与采集套件

- JSON、HTTP、SSE 或 JSONL 代码块必须写成带 `source` 的 `listing`。若存在非清单形式的 `json` 代码块，审计会报错失败。
- 采集套件位于 `capture/` 目录下，离线运行、无需网络与密钥，并遵守仓库依赖白名单。
- 唯一例外：讲解某个库的手册可以在采集套件自己的环境中安装该库及其锁定版本的配套包，并在 `capture/requirements.txt` 中列出精确版本号；其实验脚本与演示也可使用它们。其余所有内容均须遵守白名单，且当这些包未安装时，套件的 `check` 应打印 `skipped` 及原因并退出 0。
- 若目标系统是专有二进制程序或托管服务、无法在 CI 中离线运行，则由作者在已安装锁定版本二进制的机器上录制采集结果。其 `check` 在对动态字段掩码后比对已保存输出；当目标程序未安装时，打印 `skipped` 及原因并退出 0。前言须说明以该方式录制的采集文件以及录制所用的机器环境。
- `capture.run` 将输出写入 `capture/out/`。`capture.check` 将输出写入临时目录，并在掩码时间戳、随机生成的 ID 等每次运行会变化的值后，与 `capture/out/` 比对。审计工具会运行 `capture.check`，发现漂移即判定失败。
- 清单在 `source:` 字段中注明源文件路径，以便构建和审计工具校验摘录内容。读者视图只展示标题和语言，不显示文件路径。

## 来源与引文

- `manual.json` 中的 `sources` 按权威顺序排列。当两个来源冲突时，以权威更高者为准，并在正文中明确说明。
- 仅在许可证允许的情况下将来源副本存放在 `research/sources/` 下，并在同处保留其许可证文件。
- 手册呈现的是我们自己的研究，因此每项论断都必须用自己的话写出。不要直接引用规范、文档、Issue、博文或代码注释中的原文段落；涉及规范中的 MUST、SHOULD 或 MAY 约束时，用“必须”“应该”或“允许”保持其约束力度。
- 引号仅用于字面量字符串：日志行、报错信息、CLI 输出、字段值以及报告标题。凡是可行的地方，都把字面量输出放入行内代码字体中。
- 仅在展示其他团队的研究或测量结果时，在普通叙述中点名提及一次，例如“SemiAnalysis measured ...”。
- 所有来源标记（如 `{{spec §4.1}}`）和所有 `rule` 块都必须使用已在 `quoteSources` 中声明的键。遇到未声明的 `rule` 键或缺失文件时构建会失败，审计工具也会标记未声明的标记键。
- 审计工具会标记紧邻来源标记、长度不少于 24 个字符的引号引文，以及以引号开头的 rule 块。
- 引用标记、`Sources:` 行以及清单源文件路径保存在 Markdown 源文件中用于核验，绝不会渲染到正文章节中。读者在正文里看不到仓库文件路径、采集文件名、commit 或引用角标。
- 证据以链接提供，绝不直接打印路径。带 `source:` 的清单会在 GitHub 上获得一个指向该文件的“Full log”链接。以 **We measured** 开头的段落会获得一个“Raw runs”链接：指向该段落或其标题所提及机器的汇总文件，或在节末 `Sources:` 行列出时指向采集目录；若该行列出多个 `capture/lab/summary` 下的文件，则链接到同一标题下某张图所引用的那个文件，或链接到汇总目录；若 `Sources:` 行没有证据路径，则不生成链接。` ```lab-runs``` ` 块会为 `capture/gpu/summary/` 中的每组参数扫描渲染一行。若被链接的路径不存在，构建会失败。
- 图注末尾可以附带一句以“From”开头、说明数据来源的句子，读者视图会自动去掉这一句。
- 参考部分的来源说明页是读者唯一能看到事实出处的页面。请面向人阅读来撰写：说明来源类型（如源码与文档、实测运行记录、Issue 与 PR、论文），以及外部报告的标题与日期，不要在那里罗列仓库内部文件路径。

## 行文规范

以第二人称面向一位读者讲解内部机制。从读者曾遇到过的具体情境出发。保持段落简短。每个术语只定义一次，全文保持同一用法，并将其加入术语表。

审计工具强制检查以下简化技术英语（Simplified Technical English）限制：

- 单句不超过 25 个词，主旨句不超过 30 个词，图表论断不超过 28 个词；
- 不使用分号、缩写词（如 it's）、长破折号或短破折号；
- 不使用作动词的“may”：改用“can”或直接说明条件；
- 每条 takeaway 行动项不超过 20 个词，每段不超过 6 句话；
- 不使用比喻或俚语：写“the HTTP request”或“the stream”，绝不写“the wire”；
- 不把技术名词当作动词使用，例如“gate”“ship”或“surface”；
- 不使用常见 AI 套话词汇，例如“robust”“seamless”“crucial”或“leverage”；
- 不使用填充式强调词或“not X but Y”句式。

禁用词表见 `scripts/audit_manuals.js` 中的 `LEXICON`，每一项都指明了应改用的朴素词汇。

代码、字面量字符串以及来源标记不受上述限制约束。

## 构建与检查

```bash
node --test site/test_manuals.js
node site/build-manuals.js
node scripts/audit_manuals.js --manual <id>
node site/build-manuals.js --print dist/manuals
npx --yes pagedjs-cli@0.4.3 dist/manuals/<id>/print.html -o dist/manuals/aiefs-manual-<id>.pdf
```

`site/build-manuals.js` 会生成 `site/manual-<id>.html`、索引页 `site/manuals.html` 以及 `site/manuals-data.js`。这三者均在部署时生成，绝不提交进版本库。索引页默认只列出状态为 `ready` 的手册；本地预览时可加上 `--drafts` 一并列出草稿。PDF 由 CI 构建并作为 `aiefs-manual-<id>.pdf` 附在每次发布中。如需为已有发布重新附带 PDF，可手动触发 Manuals 工作流并指定发布标签。

## 状态与提交

- `draft` 状态的手册会构建到 `/manual-<id>.html`（带 `noindex`），但不会列入手册索引页。
- `ready` 状态的手册会列入手册页，必须包含 `README.md`，并在每次发布时生成对应的 PDF。
- 按合理粒度拆分提交。一节连同其图表与新增采集构成一个良好的提交单元：`feat(manual/<id>): <section slug>`；跨多节的小幅修复可合并为一次提交。
