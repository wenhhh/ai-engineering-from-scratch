# analyze-javascript-application 与应用图

> rea 无需运行程序即可解析 ledger-desk 的六个文件，并返回一条派生记录，其中的应用图包含 42 个节点和 59 条各自标明权威性的边。

你手头有一个小型 Electron 风格的应用，位于 `capture/fixtures/js-app/` 下的六个文件中。你想在逐行阅读代码前先看清全局结构：哪个渲染进程（renderer）与哪个主进程（main-process）处理程序通信，以及有哪些数据会离开本机。这项分析无需 Ghidra，也无需执行应用中的任何一行代码即可给出答案。学完本节后，你将能运行该分析、读懂结果记录及其应用图，并能用 `inspect-analysis-view` 分页浏览大型结果。

## 命令与记录 {#s-analyze-javascript-application-the-command-and-the-record}

对应的 CLI 命令是 `rea analyze-javascript-application PATH`。普通的 `rea analyze PATH` 也会走入同一套代码：当你既不指定 `--provider` 也不指定 `--snapshot` 时，它会自动为目录或 `.asar` 文件选择该工作流 {{cli Run a command}}。

输入参数包括 `input_path`、`format`（可选 `auto`、`asar` 或 `directory`）以及 `integrity_policy`。可选参数 `source_paths` 用于指定已编目的精确文件子集；指定后 rea 仅分析这些文件，其余文件的关联关系则保持为未知。

此外还有四个可选的资源上限：`max_heap_mb` 默认为 1024 MiB，`analysis_timeout_ms` 默认为 300,000 ms，`max_semantic_nodes` 默认为 100,000，`max_semantic_nodes_per_file` 默认为 20,000。通过 MCP 调用时，还可以将 `detail` 设为 `complete` 或 `summary`。解析器采用 `@babel/parser`，开启了 `errorRecovery` 模式且不挂载注释节点。

```listing
title: analyze_javascript_application 记录的头部
source: capture/out/15-js-app.json
lang: json
note: 捕获工具使用 --filter-output 保留了不含 graph 和 semantic_graph 的记录，后续紧跟结果字段。
---
{
  "evidence_id": "ev_14bd1d1e…",
  "subject": {
    "name": "js-app",
    "digest": {
      "sha256": "bb9f726c…"
    },
    "local_path": "$CAPTURE/fixtures/js-app",
    "format": "directory",
    "architecture": null
  },
  "provider": {
    "id": "rea-javascript-application",
    "name": "REA JavaScript application analyzer",
    "version": "1"
  },
  "analysis_profile": null,
  "predicate_type": "rea.javascript-application-analysis",
  "operation": "analyze_javascript_application",
  "parameters": {
    "format": "auto",
    "integrity_policy": "fail"
  },
```

这是一条与第 5 部分中相同的 Evidence 记录，相比 Ghidra 档案有三点不同：提供方是 rea 自身（`rea-javascript-application` 版本 `1`）；置信度为 `derived`（因为 rea 是基于语法计算出的关联关系），而权威性为 `shipped-artifact`（因为磁盘上的六个文件就是源码）；目标对象是整个目录，其摘要为目录清单的 SHA-256 `bb9f726c…`。`normalized_result` 包含十一个字段：`input_path`、`format`、`root_artifact_sha256`、`inventory_manifest_id`、`inventory_graph_sha256`、`integrity_contradictions`、`graph`、`summary`、`statistics`、`limitations` 和 `semantic_graph`。仅当请求指定了 `source_paths` 时，才会出现第十二个字段 `source_selection`。

```listing
title: ledger-desk 的摘要与统计信息
source: capture/out/15-js-app.json
lang: json
note: 省略了均为零的 utility-process 和 native-addon 计数。
---
"summary": {
  "browser_windows": 1,
  "explicit_web_preferences": 3,
  "preload_entrypoints": 1,
  "context_bridge_apis": 1,
  "exposed_api_members": 3,
  "ipc": {
    "operations": 6,
    "literal_channels": 3,
    "dynamic_channel_operations": 0,
    "renderer_transmissions": 3,
    "renderer_listeners": 0,
    "main_handlers": 3,
    "paired_renderer_transmissions": 3,
    "ambiguous_renderer_transmissions": 0,
    "unpaired_literal_renderer_transmissions": 0
  },
  …
},
"statistics": {
  "relevant_files": 6,
  "nested_asar_containers": 0,
  "text_bytes_read": 2888,
  "invalid_utf8_files": 0,
  "parsed_javascript_files": 4,
  "skipped_javascript_files": 0,
  "visited_ast_nodes": 424,
  "findings": 25,
  "modules": 0,
  "parse_failures": 0
},
```

对照 `capture/fixtures/js-app/` 中的源码核对这些数字：`main.js` 创建了一个 `BrowserWindow`，显式配置了三项 `webPreferences`（`preload`、`contextIsolation` 和 `nodeIntegration`）；`preload.js` 暴露了一个 `contextBridge` API `ledger`，包含三个成员；六次 IPC 操作分别是 `preload.js` 中的两次 `invoke` 与一次 `send`，以及 `main.js` 中的两次 `handle` 与一次 `on`，它们使用三个字面量通道且全部完成配对。

六个文件中有四个是 JavaScript，共访问了 424 个 AST 节点，没有任何文件解析失败。`skipped_javascript_files` 为 0，表示没有 JavaScript 文件因体积过大或触及资源上限而被跳过；只要该计数大于 0，应用图就是不完整的，计数值则标明了漏掉的文件数。`modules` 统计打包器模块数，本应用没有打包产物故为 0。在命令运行期间，rea 向 stderr 写入了十九条进度事件，覆盖从清单盘点到记录最终哈希的全过程。这些事件也体现了文件处理的分工：rea 仅从 `index.html` 和 `package.json` 提取元数据，而真正解析了四个 JavaScript 文件。

```listing
title: 十九条进度事件中的五条
source: capture/out/00-commands.txt
lang: text
note: 展示首次 analyze-javascript-application 调用的第 1、3、4、5 和 19 条事件，省略了其余十四条。
---
[stderr] {"rea_progress":{"phase":"analyze_javascript_application","completed":0,"total":1,"message":"Inventorying and parsing application artifacts","sequence":1}}
…
[stderr] {"rea_progress":{"phase":"parse_javascript_sources","completed":0,"total":1,"message":"Processing 6 selected application files","sequence":3}}
[stderr] {"rea_progress":{"phase":"process_javascript_artifact_metadata","completed":0,"total":1,"message":"Processing metadata for index.html (1/6)","sequence":4}}
[stderr] {"rea_progress":{"phase":"parse_javascript_source","completed":0,"total":1,"message":"Parsing and projecting ledger.js (2/6)","sequence":5}}
…
[stderr] {"rea_progress":{"phase":"analyze_javascript_application","completed":1,"total":1,"message":"Application graph and Electron boundaries reconstructed","terminal":true,"sequence":19}}
```

## 应用图 {#s-analyze-javascript-application-the-graph}

**应用图（Application graph）:** 以节点和有向边表示应用程序的提供方无关模型，且每条边都带有证据块。文档规定了两条规则：该图完全基于语法构建——不读取运行时文件、不发起 CDP 调用、不执行 JavaScript；同时也不为单个应用硬编码专有节点类型 {{jsgraph JavaScript Application Graph}}。

边采用一组固定的有向关系：`contains`、`loads`、`imports`、`maps_to`、`exposes`、`sends`、`invokes`、`handles`、`calls`、`persists_to`、`observed_as` 和 `changed_from` {{jsgraph Entities and relationships}}。

`15-js-app-graph.json` 中 ledger-desk 的应用图包含 42 个节点和 59 条边，其自身覆盖度为 `complete`，没有任何遗漏。四个源码模块各自记录了自身文件的 SHA-256 作为 `source_sha256`，该摘要与 `00-fixtures.txt` 为对应文件列出的摘要一致，因此你可以直接将模块匹配回磁盘字节而无需依赖目录摘要。

| 节点类型 | 数量 | 在 ledger-desk 中的实例 |
|---|---|---|
| `javascript-module` | 11 | 四个源码文件作为模块，加上它们引入的 `electron`、`node:path` 和 `./ledger` |
| `javascript-expression` | 9 | 三个桥接成员 `ledger.percentChange`、`ledger.gradeLabel` 和 `ledger.log` 各自的三步表达式（暴露、闭包、终端调用） |
| `javascript-asset` | 4 | 按内容摘要索引的 `main.js`、`preload.js`、`renderer.js`、`ledger.js` |
| `artifact` | 3 | 根目录、`package.json`、`index.html` |
| `ipc-channel` | 3 | `ledger:percent-change`、`ledger:grade-label`、`ledger:log` |
| `ipc-handler` | 3 | `main.js` 中的两个 `ipcMain.handle` 和一个 `ipcMain.on` |
| `electron-renderer` | 2 | `index.html`，分别从 `loadFile` 与 HTML 引用视角观测到 |
| `package`、`electron-main`、`browser-window`、`electron-preload`、`context-bridge-api`、`endpoint`、`storage` | 各 1 个 | `ledger-desk`、`main.js`、`BrowserWindow@8:17-16:4`、`preload.js`、`ledger`、`/api/ledger/latest`、`ledger:latest` |

| 关系 | 数量 | 边上的证据属性 |
|---|---|---|
| `contains` | 19 | 7 条来自产物字节的观测，8 条来自 AST 的观测，4 条为推断 |
| `imports` | 11 | 推断（inferred） |
| `maps_to` | 8 | 推断（inferred） |
| `loads` | 5 | 推断（inferred） |
| `calls` | 4 | 推断：一次发往端点的 `fetch`，以及三条桥接调用路径各自的步骤边 |
| `invokes` | 4 | 推断（inferred） |
| `handles` | 3 | 推断（inferred） |
| `sends`、`exposes` | 各 2 条 | 推断（inferred） |
| `persists_to` | 1 | 推断，`localStorage.setItem` |

每条边都标明了它是如何得出的。AST 事实具有 `ast-static-analysis` 权威性、`observed` 状态、`exact` 置信度以及源码位置范围；而关联关系默认具有 `static-relationship-inference` 权威性、`inferred` 状态以及 `high` 置信度，并且总是携带局限说明 `Static syntax does not prove that this relationship executes at runtime.`。文档明确了 Electron 相关边的准则：`loads`、`exposes`、`invokes`、`handles` 和 `imports` 均属于静态推断 {{jsgraph Entities and relationships}}。

```listing
title: 一条从 preload.js 指向 main.js 处理程序的 invokes 边
source: capture/out/15-js-app-graph.json
lang: json
note: 省略了产物引用、提取器、覆盖度以及该边的局限说明。
---
{
  "source_node_id": "jag_node_c239425e…",
  "target_node_id": "jag_node_36721459…",
  "relation": "invokes",
  "properties": {
    "channel": "ledger:grade-label",
    "pairing_basis": "unique-exact-literal-channel",
    "handler_path": "main.js",
    "handler_operation": "handle"
  },
  "evidence": {
    "authority": "static-relationship-inference",
    "state": "inferred",
    "confidence": "high",
    …
    "location": {
      "available": true,
      "value": {
        "kind": "source-range",
        "source": "preload.js",
        "start": {
          "line": 7,
          "column": 25
        },
        "end": {
          "line": 7,
          "column": 72
        }
      }
    },
    …
```

`preload.js` 第 7 行第 25 到 72 列正是 `ipcRenderer.invoke("ledger:grade-label", score)`。这条边将此调用与 `main.js` 中的 `ipcMain.handle` 配对，因为该通道名是一个在两端各自恰好出现一次的精确字面量。它的状态是 `inferred` 而非 `observed`，因为程序并未实际运行。如果两个处理程序使用了同一个通道，该配对就会变成 `ambiguous`；而动态通道名则完全不会生成配对边。[图 6.1](#fig-6-1) 使用捕获中的文件名与通道名绘制了这张图。

```figure
id: fig-6-1
kind: tree
title: ledger-desk 的应用图
claim: 该图将包入口点连接到三个 IPC 处理程序与一个网络端点，每条边都标明了它是已观测（observed）还是推断（inferred）。
caption: 从左上角开始阅读。橄榄绿方框是应用自身的代码，灰色方框是应用外部的网络端点，青色方框是浏览器存储。箭头上标注了关系名称。图中未画出三条桥接调用路径上的九个 `javascript-expression` 步骤节点。数据取自 capture/out/15-js-app-graph.json。
```

## 浏览大型记录的视图 {#s-analyze-javascript-application-views-over-a-large-record}

六个文件就产生了一条约 200 KB 的记录。文档提醒，对于真实应用，完整的 Evidence 记录可能达到数百兆字节 {{cli Run a command}}。

`inspect-analysis-view` 可以从已有记录中读取视图，无需重新运行分析。它的输入是一个 `source` 和一个 `view`：来源可以是内联的完整记录，也可以指向 MCP 会话保留的某条记录；视图可以是摘要、某个集合的一页，或者单个模块。本次捕获分别请求了摘要视图以及 `modules` 集合的前 32 项。

每个视图本身也是一条独立的 Evidence 记录，提供方为 `rea-analysis-view`。父记录的 id 保存在 `parameters.parent_evidence_id` 和 `evidence_links` 中，使视图到源分析的链条清晰可查。

```listing
title: 摘要视图中的 coverage 块
source: capture/out/15-js-app-view-summary.json
lang: json
note: 省略了十二个均处于部分状态的语义家族。
---
"coverage": {
  "application": {
    "status": "complete",
    "truncated": false,
    "omitted_count": 0,
    "limits": []
  },
  …
  "application_unknowns": 0,
  "semantic_unknowns": 118
},
"limitation_count": 7
```

应用图本身是完整的，但记录中的第二张图——语义图（semantic graph）却并非如此：其覆盖状态为 `unknown`，十二个家族各自均为 `partial`，并且仍有 118 个语义未知项。视图在 `unknowns` 中列出了这一事实：`semantic_graph.coverage.status is unknown`。这正是[残留未知项](#s-residual-unknowns-and-coverage)中的规则在另一种场景下的体现：明确声明自己不完整的图，远比沉默不语的图更有价值。

```listing
title: modules 分页的条目与覆盖度
source: capture/out/15-js-app-view-modules.json
lang: json
note: 十五个条目中省略了十三个。
---
"items": [
  {
    "node_id": "jag_node_0fc7e361…",
    "kind": "javascript-asset",
    "path": "main.js"
  },
  {
    "node_id": "jag_node_19e7e901…",
    "kind": "javascript-module",
    "path": "main.js"
  },
  …
"coverage": {
  "status": "page",
  "examined": 15,
  "total": 15,
  "next_offset": null,
  "exhausted": true
},
```

每一页都会说明自己覆盖了集合的多少内容：此处共 15 项中的 15 项，没有下一页偏移量。对于包含数千个模块的记录，你可以读取 `next_offset` 并继续请求下一页。最后一个细节将本节与[Evidence 记录](#s-the-evidence-record)联系起来：两份视图记录都在 `normalized_result` 和 `locations` 中携带了应用路径，因此捕获中脱敏后的 `$CAPTURE` 改变了它们的 id，你在自己机器上运行时同一视图也会得到不同的 id。

```takeaways
- 运行 `rea analyze-javascript-application PATH --format json` 并将完整记录保存到文件中。
- 在打开任何源码文件之前，先阅读 `summary.ipc` 以及 `invokes` 和 `handles` 边。
- 在通过运行或测试确认之前，将每条 `inferred` 边都视为假设。
- 使用 `inspect-analysis-view` 分页浏览大型记录，而不要一次性读取全文。
```

Sources: 本节参考来源：src/cli/electronCommands.ts, src/domain/javascript/javascriptApplicationAnalysis.ts, src/domain/javascript/javascriptAnalysisResourceControls.ts, src/domain/javascript/javascriptSourceParser.ts, src/contracts/javascript/electronToolContracts.ts, src/contracts/analysisViewToolContracts.ts, src/application/javascript/JavaScriptArtifactGraphEvidence.ts, src/domain/javascript/javascriptSourceSelection.ts at rea-agents-6.7.0 (27dc42d); rea docs/cli.md, docs/javascript-application-graph.md, docs/javascript-artifact-reconstruction.md (Select sources before analysis, What is reconstructed), docs/mcp-contracts.md; capture/README.md; capture/fixtures/js-app/main.js, preload.js, renderer.js, ledger.js, index.html, package.json; capture/out/00-commands.txt, 15-js-app.json, 15-js-app-graph.json, 15-js-app-view-summary.json, 15-js-app-view-modules.json
