# 公开实现契约（Public implementation contract）

`binspect` 包为每个阶段提供一个模块。每个函数都接收原始文件字节或先前函数返回的值。任何函数都不打印输出。所有地址与偏移量均为 Python 整数。遇到任何格式错误的表结构时，抛出 `ValueError` 的子类 `FormatError`，并在消息中指明偏移量或字段名。

起始代码已提供 `FormatError`、`unpack(fmt, data, offset)`、名称表以及 CLI。各阶段文档给出了推演示例与完整字段规则。

### formats（第 1 阶段）

```python
def detect_format(data: bytes) -> str
def parse_header(data: bytes) -> dict
def load_commands(data: bytes) -> list[dict]
```

`detect_format` 返回 `"elf64"`、`"coff"`、`"pe"` 或 `"macho64"`。`parse_header` 返回 `{"format", "arch", "bits", "endian", "kind", "entry", "fields"}`。`load_commands` 为每个 Mach-O 加载命令返回 `{"cmd", "name", "offset", "size"}`。

### layout（第 2 阶段）

```python
def shannon_entropy(data: bytes) -> float
def sections(data: bytes) -> list[dict]
def segments(data: bytes) -> list[dict]
def section_at_offset(section_list: list[dict], offset: int) -> dict | None
def section_at_address(section_list: list[dict], address: int) -> dict | None
```

每个节字典结构为 `{"index", "name", "segment", "type", "addr", "offset", "size", "file_size", "perms", "code", "entropy"}`。每个段字典结构为 `{"name", "addr", "size", "offset", "file_size", "perms", "max_perms", "entropy"}`。`perms` 由 `r`、`w`、`x` 和 `-` 中的三个字符组成。

### symbols（第 3 阶段）

```python
def read_cstring(data: bytes, offset: int, end: int | None = None) -> str
def demangle(name: str) -> str | None
def symbols(data: bytes) -> list[dict]
```

每个符号字典结构为 `{"index", "name", "demangled", "value", "size", "kind", "binding", "section", "defined", "table"}`。未定义的 Mach-O 符号额外包含 `library_ordinal`。

### linkage（第 4 阶段）

```python
def uleb128(data: bytes, offset: int) -> tuple[int, int]
def relocations(data: bytes) -> list[dict]
def imports(data: bytes) -> list[dict]
def exports(data: bytes) -> list[dict]
def chained_fixups(data: bytes) -> dict
```

每条重定位记录为 `{"section", "offset", "type", "symbol", "addend"}`。每条导入记录为 `{"name", "library", "slots", "hint", "ordinal"}`。每条导出记录为 `{"name", "address", "ordinal", "forwarder"}`。`chained_fixups` 返回 `{"header", "imports", "fixups"}`，且每条修正项为 `{"offset", "address", "section", "raw", "next", "kind"}` 加上 bind 或 rebase 字段。

### discovery（第 5 阶段）

```python
def extract_strings(data: bytes, section_list: list[dict], segment_list=(), min_length: int = 4) -> list[dict]
def function_starts(data: bytes) -> dict
def score_starts(found, truth) -> dict
```

每个字符串条目为 `{"offset", "text", "encoding", "section", "segment"}`。`function_starts` 在 `symbols`、`function_starts_table`、`prologues`、`call_targets`、`entry` 和 `recovered` 键下返回已排序的地址列表。`score_starts` 返回 `{"found", "truth", "true_positives", "false_positives", "missed", "precision", "recall"}`。

### report（第 6 阶段）

```python
def byte_map(data: bytes, section_list: list[dict], segment_list=(), cells: int = 128) -> list[dict]
def build_report(data: bytes, name: str = "input", truth: bytes | None = None, min_string: int = 4, cells: int = 128) -> dict
def validate_report(report) -> list[str]
def render_html(report: dict) -> str
def diff_reports(old: dict, new: dict) -> dict
def render_diff_text(diff: dict) -> str
```

报告模式名称为 `binary-inspector/report/v1`，差异模式名称为 `binary-inspector/diff/v1`。工作区中的 JSON Schema 文件为其他工具描述了报告结构。

## CLI

```bash
python3 cli.py inspect FILE [--truth UNSTRIPPED] [--json PATH] [--html PATH] [--min-string N] [--cells N]
python3 cli.py diff OLD NEW [--json PATH]
```

成功时退出码为 0。当文件缺失、不受支持或格式错误时，向标准错误输出 `error: <message>` 并以退出码 2 退出。`inspect` 命令会在写入任何文件之前先校验报告。

## 集成方式

在持续集成中对每次发布构建运行 `inspect`，并将 JSON 报告保存在构建产物旁。对照上一次发布运行 `diff`，以审阅节体积增长、移动和移除的符号以及新增导入。读取报告的脚本会先检查 `schema`，并拒绝其不识别的版本。
