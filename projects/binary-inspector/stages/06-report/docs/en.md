# JSON 报告、HTML 字节分布图与构建差异

第 6 阶段，共 6 阶段。本阶段将第 1 至 5 阶段组合为三份交付物：带版本号的 JSON 报告、独立 HTML 页面以及两次构建之间的差异对比。第 [32](../../../../../phases/13-tools-and-protocols/32-program-anatomy-elf-from-scratch/docs/en.md) 课与第 [40](../../../../../phases/13-tools-and-protocols/40-linking-loading-and-stripped-binaries/docs/en.md) 课在实验里手工对比构建结果；本阶段让这一对比成为一条命令。

## 本阶段构建内容

你需要在 `report` 模块中编写六个函数：

- `byte_map(data, section_list, segment_list=(), cells=128)` 将文件划分为等长切片并为每个切片贴上标签。
- `build_report(data, name="input", truth=None, min_string=4, cells=128)` 返回完整报告。
- `validate_report(report)` 返回问题列表；报告有效时返回空列表。
- `render_html(report)` 返回一个独立的 HTML 页面。
- `diff_reports(old, new)` 对比两份报告。
- `render_diff_text(diff)` 逐行打印差异结果。

随附的 CLI 会调用它们：

```bash
python3 cli.py inspect FILE [--truth UNSTRIPPED] [--json PATH] [--html PATH] [--min-string N] [--cells N]
python3 cli.py diff OLD NEW [--json PATH]
```

成功时退出码为 0；当文件不可读或不受支持时，向标准错误输出 `error: ...` 并以退出码 2 退出。

## 为什么重要

只能打印到终端的报告无法接入持续集成或代码评审讨论。JSON 报告包含模式名称，因此后续脚本能够拒绝它不识别的报告版本。HTML 页面展示字节分布在何处：在字节分布图中，大段零填充区域、高熵数据块或体积增大的代码节都能一目了然。页面中的每个字符串都来自二进制文件本身，因此页面会对全部字符串进行转义。即使二进制文件是你自己编译的，它也属于你无法完全信任的输入。

## 推演一个具体案例

已剥离的 arm64 构建大小为 50,264 字节。划分为 128 个单元时，第 *i* 个单元覆盖 `[i × 50264 // 128, (i + 1) × 50264 // 128)`：

| 单元 | 范围 | 区域 | 熵 |
|---|---|---|---|
| 0 | 0 至 392 | `headers` | 2.1376 |
| 3 | 1178 至 1570 | `__text` | 3.4159 |
| 5 | 1963 至 2356 | `__text` | 5.9288 |
| 6 | 2356 至 2748 | `__cstring` | 2.4591 |
| 7 | 2748 至 3141 | `__TEXT` | 0.0 |
| 127 | 49871 至 50264 | `__LINKEDIT` | 5.9962 |

区域命名规则：重叠字节最多的节胜出。第 3 号单元与 `__text`（起始于 1512）重叠 58 字节，且不与其他节重叠，因此标记为 `__text`。若某个单元不与任何节重叠且在首个节之前或恰好止于首个节起点，则标记为 `headers`。否则由重叠最多的段命名；若也不与任何段重叠，则标记为 `unmapped`。第 7 号单元就是 `__TEXT` 末尾的零填充。各单元长度之和等于文件大小，且每个单元紧接上一个单元末尾开始。

HTML 页面为每个单元绘制一个方块。色相来自区域名称，不透明度为 `0.25 + 0.75 × entropy / 8`，因此第 7 号单元颜色很淡，而第 5 号单元十分明亮。

`-O0` 与 `-O2` 构建的差异对比如下：

```text
tally-arm64-O0 -> tally-arm64-O2
section __TEXT,__text: 848 -> 768 (-80)
section __TEXT,__unwind_info: 104 -> 96 (-8)
symbol _tally_sum: 0x10000075c -> 0x100000740
...
recovered function starts: 6 -> 6
```

优化器移除了 80 字节代码，因此 `main` 之后的每个函数都发生了地址移动，而导入列表保持不变。未剥离与已剥离构建之间的差异列出了 8 个被移除的导出：strip 将可执行文件的导出 trie 树改写为只剩 `__mh_execute_header`。

```figure
pj-binary-inspector-6
```

在交互实验中设置文件大小、单元数量与某个节的范围。实验会计算每个单元的范围、重叠量以及规则选出的区域。

## 实现契约

`byte_map(...) -> list[dict]`：当 `cells` 小于 1 时抛出 `ValueError`。使用 `min(cells, len(data))` 个单元，且至少为 1。每一项为 `{"index", "offset", "length", "region", "entropy"}`。

`build_report(...) -> dict` 严格包含以下顶层键：

| 键 | 值 |
|---|---|
| `schema` | `"binary-inspector/report/v1"` (`REPORT_SCHEMA`) |
| `file` | `{"name", "size", "sha256"}` |
| `header` | `parse_header` |
| `sections`、`segments` | 第 2 阶段 |
| `symbols` | 第 3 阶段 |
| `imports`、`exports`、`relocations` | 第 4 阶段 |
| `fixups` | `chained_fixups` 中的 `fixups` 列表 |
| `strings` | 第 5 阶段，传入 `min_string` |
| `function_starts` | 第 5 阶段。提供 `truth` 字节时，添加 `truth`（真值文件的 `symbols` 方法结果）与 `scores`（每种方法对应的 `score_starts`） |
| `byte_map` | 传入 `cells` |
| `summary` | 各项计数：`format`、`arch`、`kind`、`sections`、`segments`、`symbols`、`defined_functions`、`imports`、`exports`、`relocations`、`fixups`、`strings`、`recovered_starts`、`file_entropy` |

报告必须能在不使用自定义编码器的情况下通过 `json.dumps`。工作区随附的 JSON Schema 文件为其他工具描述了相同结构。

`validate_report(report) -> list[str]`：对非字典输入返回 `["report must be an object"]`。否则检查 `REPORT_FIELDS` 中的每个键（消息为 `missing key <key>` 与 `<key> must be <type>`）、`ITEM_FIELDS` 中的每个列表元素（消息为 `<key>[<i>] missing <field>`）、`file` 的三个字段，以及 `header` 中的 `format`、`arch`、`kind`。

`render_html(report) -> str`：以 `<!doctype html>` 开头。包含摘要与字节分布图，且每个单元恰好对应一个带有 `class="cell"` 的元素。依次为节、段、函数起始地址与评分、符号、导入、导出、重定位、修正与字符串各添加一个表格。使用 `html.escape` 转义每一个值。不加载外部脚本、样式或字体。

`diff_reports(old, new) -> dict`：任一报告未通过 `validate_report` 时抛出 `ValueError`。返回：

```python
{"schema": "binary-inspector/diff/v1", "old": {...}, "new": {...}, "identical": bool,
 "header_changes": {key: [old, new]},
 "sections": {"added", "removed", "changed": [{"name", "old_size", "new_size", "delta", "old_entropy", "new_entropy"}]},
 "symbols": {"added", "removed", "moved": [{"name", "old", "new"}]},
 "imports": {"added", "removed"}, "exports": {"added", "removed"}, "strings": {"added", "removed"},
 "function_starts": {"old", "new"}}
```

Mach-O 节命名为 `segment,section`。将同名节的大小相加，因为 COFF 目标文件包含六个名为 `.rdata` 的节。仅对比已定义符号，排除 section 与 file 符号。

`render_diff_text(diff) -> str`：第一行为 `old -> new`，随后依次输出 `section NAME: OLD -> NEW (+/-DELTA)`、`symbol NAME: 0xOLD -> 0xNEW`、`+ kind name` 与 `- kind name` 行，最后一行为 `recovered function starts: OLD -> NEW`。

## 验证并检查

```bash
python3 scripts/project_test.py binary-inspector --all --path learning-artifacts/binary-inspector --strict
cd learning-artifacts/binary-inspector
python3 cli.py inspect fixtures/tally-arm64-O2.stripped --truth fixtures/tally-arm64-O2 --json report.json --html report.html
python3 cli.py diff fixtures/tally-arm64-O0 fixtures/tally-arm64-O2 --json diff.json
```

集成测试会在保留测试程序上运行你的 CLI 并校验其写出的 JSON，同时检查传入 C 源码文件时的退出码。

## 探查失效边界

- 在可执行文件副本中将字符串 `unknown bucket` 替换为 `<script>x</b>&` 并渲染页面。页面必须将其显示为纯文本，且不执行任何脚本。
- 请求的单元数大于文件字节数。每个单元仍必须至少包含一个字节。
- 将缺少某个键的报告传入 `diff_reports`。它必须拒绝该报告并指明第一个问题。
- 对比字节完全相同的两个文件。`identical` 为 true，且所有差异列表均为空。

## 扩展练习

- 为 CI 添加 `--fail-on` 规则，例如“禁止同时可写与可执行的节”或“禁止新增导入”。
- 将差异报告渲染为带有两个并排字节分布图的 HTML 页面。
- 添加一个可选运行器：当系统已安装 `llvm-objdump -h` 时，将你的节表与其输出对比；未安装时跳过。

## 参考资料

- [JSON Schema 2020-12](https://json-schema.org/draft/2020-12/json-schema-core)
- [Python html.escape](https://docs.python.org/3/library/html.html#html.escape) 与 [json](https://docs.python.org/3/library/json.html)
- [OWASP 跨站脚本防护速查表](https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html)
