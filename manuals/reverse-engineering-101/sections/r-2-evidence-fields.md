# Evidence 记录字段

> 6.7.0 中每条 Evidence 记录的 16 个字段，包含字段类型、允许取值，以及采集中 `_percent_change` 档案记录与验证记录的对应示例值。

Evidence Schema 是一个包含 16 个字段的严格 Zod 对象，遇到未知字段时会直接拒绝该记录。`relationship_coverage` 是第 16 个字段，每条记录都必须携带它（作为对象或 `null`），且无论何种情况都会参与计算 ID 哈希。

档案列（Dossier）的值取自 `ledger-arm64-O1` 中 _percent_change 的 `analyze_function` 记录 `ev_b492c85e`（[采集记录](manuals/reverse-engineering-101/capture/out/10-mcp-09-analyze-function-percent-change-O1.json)）；派生列（Verification）的值取自 `verify_reconstruction` 记录 `ev_ccbaea4b`（[采集记录](manuals/reverse-engineering-101/capture/out/10-mcp-22-verify-reconstruction.json)）。[第 5.1 节](#s-the-evidence-record) 对这条记录进行了逐段文本解读。

## 16 个字段 {#s-ref-evidence-fields-the-16-fields}

| 字段 | 类型 | 在 _percent_change 档案中 | 在验证记录中 |
|---|---|---|---|
| `evidence_id` | `ev_` 加上 64 位十六进制数字，语义投影的 SHA-256 | `ev_b492c85eb9570bd5f8e866f94523122c8600ea0106603d90e9ea5445cf757b2a` | `ev_ccbaea4b45697017422c68a0dcabbe574c7e1b498aa3f0f3a0b47e351b389e23` |
| `subject` | 被分析文件 `{ name, digest.sha256, format, architecture, local_path }` 或 `null` | `ledger-arm64-O1`, `01b5d08b…`, `mach-o`, `arm64`, `$CAPTURE/fixtures/ledger-arm64-O1` | `null` |
| `provider` | `{ id, name, version }`，其中 version 可为空 | `ghidra`, `Ghidra`, `12.1.4` | `rea-reconstruction-verifier`, `REA reconstruction verifier`, `1` |
| `analysis_profile` | `{ provider, parameters, digest }` 或 `null`，字段始终存在 | 25 个参数，摘要 `3fc72c9b…` | `null` |
| `predicate_type` | 非空字符串 | `rea.analysis` | `rea.reconstruction-verification` |
| `operation` | 工具名称 | `analyze_function` | `verify_reconstruction` |
| `parameters` | 调用方传入的输入对象 | `{ "procedure": "_percent_change" }` | `specification_sha256` 与四项 `claim_ids` |
| `raw_result` | 提供方原生输出值或 `null` | 包含 `procedure`、`pseudocode` 等字段的桥接返回值 | `null` |
| `normalized_result` | 阅读器使用的规范化结果 | 从 `procedure` 到 `limitations` 共 16 个键 | `status`, `specification_sha256`, `summary`, `claims`, `recommended_probes`, `evidence_links`, `limitations` |
| `confidence` | `observed`、`derived` 或 `inferred` | `observed` | `derived` |
| `authority` | 五种取值之一，见下文 | `shipped-artifact` | `analyst-inference` |
| `environment` | `{ id, platform, architecture, isolation }` 或 `null` | `null` | `null` |
| `limitations` | 字符串数组 | 10 条说明，涵盖自动分析到 macOS 反编译器限制 | 2 条说明，关于工件身份与通过规则 |
| `relationship_coverage` | `{ status, ... }`（status 为 `complete`、`partial` 或 `unknown`）或 `null` | `complete`，附带一条关于已解析调用引用的诊断信息 | `null` |
| `locations` | 五种位置形状组成的数组，见下文 | `[]` | `[]` |
| `evidence_links` | 该记录所派生依据的 `ev_` ID 列表 | `[]` | 6 个 ID：4 份档案与 2 份对比结果 |

函数档案中的 `normalized_result` 包含以下 16 个键：`procedure`、`pseudocode`、`assembly`、`comments`、`callers`、`callees`、`incoming_references`、`outgoing_references`、`unresolved_calls`、`referenced_strings`、`referenced_names`、`basic_blocks`、`native_api`、`native_value_flow`、`facet_availability` 和 `limitations`。其中 `facet_availability` 说明提供方成功提供了八个维度（facet）中的哪些；内层的 limitations 描述各个维度自身的限制，而记录顶层的 `limitations` 则描述提供方会话本身的局限性。

## 枚举值 {#s-ref-evidence-fields-the-enumerations}

| 字段 | 允许值 |
| --- | --- |
| `confidence` | `observed`, `derived`, `inferred` |
| `authority` | `shipped-artifact`, `controlled-replay`, `historical-reference`, `external-service`, `analyst-inference` |
| `environment.isolation` | `none`, `process`, `container`, `virtual-machine` |
| `locations[].kind` | `address`（带 `address`）、`address-range`（带 `start` 和 `end`）、`artifact-path`（带 `path`）、`file-offset`（带 `offset`）、`file-offset-range`（带 `start` 和 `end`） |
| `subject.format` | `hopper`, `analysis-database`, `mach-o`, `elf`, `pe`, `dos-mz`, `dos-com`, `raw-binary`, `zip`, `ipa`, `apk`, `msix`, `appx`, `hap`, `hsp`, `app-pack`, `asar`, `dmg`, `pkg`, `plist`, `javascript`, `source-map`, `directory`, `file`, `unknown`, `mach-o-universal`, `javascript-bundle`, `entitlements` |
| `subject.architecture` | `x86`, `x86_64`, `arm`, `arm64`, `mips`, `riscv`, `powerpc`, `hexagon` 或 `null`，仅当对象格式为 `raw-binary` 时还允许 `6502` 或 `m68k` |

架构的合法范围由文件格式决定。rea 认识十种指令集家族：`6502` 与 `m68k` 仅限原始二进制（raw-binary），因为文件头检测器从不会自动报告这两种架构。`raw-binary` 目标可以使用这十种架构中的任意一种，而其余所有格式都排除了这两种架构。`hexagon` 则来自 ELF 文件头解析。

## ID 计算规则 {#s-ref-evidence-fields-the-id}

ID 是对记录的语义投影（semantic projection）做哈希计算得到的。语义投影保留对象中的 `digest`、`format` 与 `architecture` 以及除 `evidence_id` 之外的所有其他字段，而故意省略对象的 `name` 与 `local_path`。因此，无论在任何机器的哪个目录下，对完全相同字节的同一次观察都会算出完全相同的 ID。采集检查会不加掩码地直接比对这些 ID（[采集说明](manuals/reverse-engineering-101/capture/README.md)）。`parseEvidence` 在读取每条记录时都会重新计算哈希，若不一致则直接拒绝。没有绑定对象的记录在创建时会被追加一条局限说明："Artifact identity is unavailable for this observation."。

语义投影同时包含 `relationship_coverage`，即便它的值是 `null` 也不例外。早期版本曾将值为 `null` 的覆盖率字段排除在哈希之外，因此旧版记录无法通过当前版本的校验。`evidence-import` 会以 `evidence_integrity_mismatch` 拒绝此类证据包（[采集记录](manuals/reverse-engineering-101/capture/out/13-evidence-import-rea-6.5.0.json)）。请使用当前运行的版本重新生成已保存的 Evidence 记录。

采集中还会出现另外两种 ID 前缀。`unk_` ID 用于标识残余未知项，它对 `{ domain, question, scope_digest }` 求哈希，若带有 `comparison_conclusion_scope` 则一并纳入（[第 5.2 节](#s-residual-unknowns-and-coverage)）。`analysis_profile.digest` 则是提供方及其参数所组成规范化 JSON 的 SHA-256；摘要不同的两条记录无法在 `compare_functions` 中进行比较。

Sources: 本节参考来源：capture/out/10-mcp-09-analyze-function-percent-change-O1.json, 10-mcp-22-verify-reconstruction.json, 13-evidence-import-rea-6.5.0.json; capture/README.md; rea at 27dc42d: src/domain/evidence.ts, src/domain/relationshipCoverage.ts, src/domain/binaryTargetTypes.ts, src/domain/elfFixedHeader.ts, src/domain/residualUnknown.ts, src/domain/analysisProfile.ts
