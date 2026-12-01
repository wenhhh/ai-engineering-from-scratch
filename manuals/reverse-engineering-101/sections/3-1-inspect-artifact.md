# inspect-artifact

> inspect-artifact 将文件作为容器读取、计算哈希、识别格式，并返回一条 Evidence 记录，告诉你下一步该运行哪个工具。

你用 clang 从 `ledger.c` 和 `ledger-main.c` 构建了 `ledger-arm64-O1`。智能体即将开始分析它，你希望第一次调用开销极低、离线运行，并且如实说明自己尚未做过什么。`inspect-artifact` 正是这样的调用。它无需 Ghidra，大约一秒即可返回，而且其记录末尾会给出下一个工具的名称。

读完本节后，你可以对自己构建的文件运行 `inspect-artifact`，并读懂其中的清单（manifest）和唯一一条出现位置（occurrence）。你还可以说出为什么该记录会将 `open_binary` 指定为下一项探测操作。

## 一条命令，一条记录 {#s-inspect-artifact-one-command-one-record}

```listing
title: 命令及其退出状态
source: capture/out/00-commands.txt
lang: text
note: 摘自命令索引的两行。括号中的耗时每次运行都会变化，此处已省略。
---
$ rea inspect-artifact fixtures/ledger-arm64-O1 --format json
[exit 0] (…) -> 03-inspect-artifact.json
```

该记录来自提供器 `rea-artifact-graph`，全称为“REA safe artifact graph provider”，版本为 1。这里没有启动任何分析引擎。工具只是打开文件、计算哈希、根据文件头识别格式，并将该文件作为容器构建出一份清单。

**Artifact graph（产物图）：** rea 为单个文件及其内部包含的文件建立的清单。一个节点（node）对应一份由其 SHA-256 唯一标识的独立内容；一条出现位置（occurrence）表示该内容在逻辑路径下出现的某个位置；一条边（edge）则将容器连接到其中的成员。

```listing
title: 记录头部字段
source: capture/out/03-inspect-artifact.json
lang: json
note: substeps 数组及之后的内容已省略。捕获套件对 local_path 做了脱敏掩码。
---
{
  "evidence_id": "ev_0e878985…",
  "subject": {
    "name": "ledger-arm64-O1",
    "digest": {
      "sha256": "01b5d08b…"
    },
    "local_path": "$CAPTURE/fixtures/ledger-arm64-O1",
    "format": "mach-o",
    "architecture": null
  },
  "provider": {
    "id": "rea-artifact-graph",
    "name": "REA safe artifact graph provider",
    "version": "1"
  },
  …
  "operation": "inspect_artifact",
  "parameters": {
    "integrity_policy": "fail"
  },
  …
}
```

此处的 SHA-256 与 `00-fixtures.txt` 为该文件列出的值一致，后续关于该文件的每一条记录都会携带相同的摘要。`format` 为 `mach-o`，由魔数字节读取得到。`architecture` 为 `null`——该提供器不读取 `cputype`，[下一节](#s-inspect-binary-layout-and-the-load-image)会展示读取该字段的工具。唯一的参数是 `integrity_policy`，值为 `fail`。

## 清单与出现位置 {#s-inspect-artifact-the-manifest-and-the-occurrence}

该记录包含一个子步骤 `inventory_artifact`，带有 `status: "completed"`，内部嵌套了它自己的 Evidence 记录。其清单对整张图做了计数统计。

```listing
title: 清单、节点与出现位置
source: capture/out/03-inspect-artifact.json
lang: json
note: 从 inventory 子步骤截取至清单计数、唯一节点与唯一出现位置。
---
"manifest": {
  "manifest_id": "agm_8e2e5c4c…",
  …
  "graph_sha256": "b6c8ab6f…",
  "node_count": 1,
  "occurrence_count": 1,
  "edge_count": 0
},
"nodes": [
  {
    "artifact_id": "art_8906b5a7…",
    "format": "mach-o",
    "sha256": "01b5d08b…",
    "size": 33872,
    …
    "content_state": "materialized",
    "limitations": []
  }
],
"occurrences": [
  {
    "occurrence_id": "occ_35a9bb48…",
    …
    "logical_path": ".",
    "entry_kind": "file",
    "artifact_kind": "executable",
    "artifact_format": "mach-o",
    "declared_size": 33872,
    …
    "executable": true,
    "encrypted": false,
    "hash_status": "verified",
    …
  }
],
```

一个节点、一条出现位置、零条边。这个可执行文件自身就是容器，没有下级成员。限制说明 “Artifact has no child container entries.” 也用文字表达了同样的含义。节点报告 `size: 33872`（即 `00-fixtures.txt` 中的字节数）以及 `content_state: "materialized"`。出现位置中的 `logical_path: "."` 表示根目录，`artifact_kind: "executable"`。对于 `.asar` 或 `.zip` 归档，这里会为每个成员文件分别列出各自的节点和路径。

## 分支与下一个探测工具 {#s-inspect-artifact-branches-and-the-next-probe}

```listing
title: 检查尚未执行的部分
source: capture/out/03-inspect-artifact.json
lang: json
note: hypotheses 与 contradictions 数组均为空，连同 coverage 区块一并省略。
---
"unexplored_branches": [
  {
    "branch_id": "aib_ff20889e…",
    "reason": "format-specific-analysis-required",
    "detail": "open_binary was not run by provider-neutral artifact inspection.",
    "next_probe": {
      "operation": "open_binary",
      "rationale": "Bind one deep native provider before function-level analysis.",
      "authority": "native-analysis-provider"
    },
    …
  }
],
…
"confidence": "observed",
"authority": "shipped-artifact",
"environment": null,
"limitations": [
  "Artifact has no child container entries.",
  "Inspection derives bounded static hypotheses and next probes; it does not execute the artifact or claim format-specific semantics."
],
```

rea 为它列出的每一项后续探测都构建了一条未探索分支（unexplored branch），原因为 `format-specific-analysis-required`。第二条限制说明是同一源码文件中的常量。该记录的置信度为 `observed`，权威性为 `shipped-artifact`：rea 直接读取了你所提供文件的字节，并未从其他记录推导任何结论。`coverage` 区块报告 `complete-within-substeps`，包含 1 个子步骤、1 条观察、1 条分支、1 个探测工具，且无任何遗漏。

```figure
id: fig-3-1
kind: tree
title: ledger-arm64-O1 的 inspect-artifact 记录
claim: 一次低成本读取即可给出带哈希的主体、单节点清单，以及一条显式将 open_binary 标为下一探测的分支。
caption: 自顶向下阅读。青色方框是记录本身，绿色方框是它观察到的事实，琥珀色方框是它留给后续工具处理的部分。取自 capture/out/03-inspect-artifact.json。
```

## 这条记录不是什么 {#s-inspect-artifact-what-the-record-is-not}

这条记录不是完整的格式解析。它不包含加载命令、不包含节（section）、不包含符号，也没有入口点。要查看这些内容，[下一节](#s-inspect-binary-layout-and-the-load-image)将运行 `inspect-macho`。要深入到具体函数，[第 4 部分](#s-open-binary-and-the-headless-bridge)会用上述分支指定的 `open_binary` 工具绑定 Ghidra。整条记录共 198 行，其中大部分都在重复主体摘要。这种重复正是设计意图所在：每一条嵌套记录都可以独立成篇，同时仍明确指向同一份字节。

```takeaways
- 首先运行 `inspect-artifact`：它无需任何引擎，大约一秒即可返回。
- 在把容器当成扁平文件之前，先检查 `node_count`、`occurrence_count` 和 `edge_count`。
- 把 `unexplored_branches` 视为记录尚未运行的工具清单。
- 将主体 `sha256` 一路携带到针对同一文件的每一条后续记录中。
```

Sources: 本节来源：capture/out/00-commands.txt, capture/out/00-fixtures.txt, capture/out/03-inspect-artifact.json; rea 6.7.0 at 27dc42d: src/application/InvestigationProviders.ts, src/domain/artifactInspection.ts, src/artifacts/inventory/reader.ts
