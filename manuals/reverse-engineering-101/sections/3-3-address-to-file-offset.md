# address-to-file-offset

> address-to-file-offset 将一个虚拟地址映射到 Ghidra 加载到该处的字节在文件中的位置，而段加载命令让你可以手工验算这个答案。

`inspect-macho` 显示 `_grade` 导出于 `0x100000518`。你想在十六进制查看器中打开 `ledger-arm64-O1` 并直接读取这些字节，因此需要知道该地址对应的文件偏移量。一条 rea 命令就能回答这个问题，而 Mach-O 加载命令也让你不用 rea 就能算出完全相同的数字。

读完本节后，你可以用 `rea address-to-file-offset` 将虚拟地址转换为文件偏移量，能用 `LC_SEGMENT_64` 字段完成同样的算术计算，并说出两者何时会产生分歧。

## 命令本身 {#s-address-to-file-offset-the-command}

```listing
title: 命令及其退出状态
source: capture/out/00-commands.txt
lang: text
note: 摘自命令索引的两行。括号中的耗时每次运行都会变化，此处已省略。
---
$ rea address-to-file-offset fixtures/ledger-arm64-O1 0x100000518 --provider ghidra --format json
[exit 0] (…) -> 08-address-to-file-offset.json
```

在捕获所用 Mac 上，该调用耗时 7 到 9 秒。因为每条需要 Ghidra 的一次性 CLI 调用都会把目标导入一个新的无头工程。[第 4.1 节](#s-open-binary-and-the-headless-bridge)会详细介绍这项开销；而在已打开的 MCP 会话中，同一个问题只需不到 100 毫秒。

```listing
title: 答案及其背后的规则
source: capture/out/08-address-to-file-offset.json
lang: json
note: 截取自记录。subject、provider、analysis_profile 区块以及六条限制中的五条已省略。
---
"operation": "address_to_file_offset",
"parameters": {
  "address": "0x100000518"
},
"raw_result": {
  "address": "0x100000518",
  "file_offset": 1304
},
"normalized_result": {
  "address": "0x100000518",
  "file_offset": 1304
},
"confidence": "observed",
"authority": "shipped-artifact",
…
"limitations": [
  …
  "Offsets come from Ghidra source-byte mappings, not virtual-address arithmetic. Uninitialized memory, missing mappings and ambiguous mappings fail explicitly.",
  …
],
```

答案是 1304。记录的置信度为 `observed`：Ghidra 报告了它加载到该地址的是文件中的哪一个字节，而 rea 原样传回了该数字。

## 通过加载命令手算 {#s-address-to-file-offset-the-arithmetic-from-the-load-command}

**File offset（文件偏移）：** 某个字节在文件中的位置，从零开始计数。**Virtual address（虚拟地址）：** 加载器将包含该字节的段映射到内存后，该字节在内存中的位置。一个段会将从 `fileoff` 开始的 `filesize` 字节映射到从 `vmaddr` 开始的 `vmsize` 字节，因此在同一个段内部，这两个位置相差一个常数。

根据[上一节](#s-inspect-binary-layout-and-the-load-image)，`__TEXT` 的 `vmaddr` 为 `0x100000000`，`fileoff` 为 0。该段内任意字节的换算规则都是 `offset = address - vmaddr + fileoff`。对于 `_grade`，就是 `0x100000518 - 0x100000000 + 0`，结果是 `0x518`，也就是十进制的 1304。

节（section）信息提供了第二种验算方式。`__text` 的 `address` 为 `0x100000500`，`file_offset` 为 1280。该函数从节起点向后偏移 `0x18` 字节（24 字节），所以它的文件偏移是 `1280 + 24`，同样是 1304。打开夹具文件的第 1304 字节，你会看到 `e8 cc 8c 52`——这正是[第 4.3 节](#s-procedure-assembly)中 `_grade` 第一条指令 `mov w8, #0x6667` 的小端序编码。

| 方法 | 输入 | 结果 |
|---|---|---|
| 段规则 | `vmaddr` `0x100000000`，`fileoff` 0 | `0x100000518 - 0x100000000 + 0` = 1304 |
| 节规则 | `address` `0x100000500`，`file_offset` 1280 | `1280 + (0x518 - 0x500)` = 1304 |
| 搭配 Ghidra 使用 rea | 该虚拟地址 | `file_offset: 1304` |

```figure
id: fig-3-4
kind: structure
title: 从 0x100000518 到文件偏移 1304
claim: 段规则、节规则与 Ghidra 的源字节映射给出了完全相同的字节位置 1304，而该字节正是 _grade 第一条指令的起点。
caption: 每行自左向右阅读。绿色方框是加载命令中的事实，灰色方框是你的手工算术，紫色方框是 Ghidra 的回答。取自 capture/out/04-inspect-macho.json、08-address-to-file-offset.json 与夹具字节。
```

ELF 的规则结构相同：对于可加载段为 `offset = address - p_vaddr + p_offset`，对于节则直接取 `sh_offset`。[第 32 课](phases/13-tools-and-protocols/32-program-anatomy-elf-from-scratch)在 `ledger-x86_64-O1.o` 上做了这套算术。可重定位目标文件没有程序头表，因此没有任何段将其摆放到内存中。当[第 3.4 节](#s-analyze-overview)把该目标文件的 `.text` 显示在 `0x100000` 时，那个数字是 Ghidra 自行选择的放置基址，而非文件本身记载的事实。

## Ghidra 的实际做法 {#s-address-to-file-offset-what-ghidra-does-instead}

桥接器并不靠公式推算。`addressToFileOffset` 会向 Ghidra 查询该地址所在的内存块，并要求该块必须是已初始化的。否则它就会以 `invalid_request` 失败，报错消息为 "Address has no initialized file-backed memory"。随后它会遍历该内存块的源映射（source mappings），仅保留 `FileBytes` 起始于文件偏移 0 且原始字节 SHA-256 与所接收目标一致的映射。它要求必须恰好存在一条这样的映射，并且拒绝大于 2^53 - 1 的偏移量。

返回结果仅包含 `address` 和 `file_offset`。rea 的输出模式还允许 `provider_file_offset`、`image_base_file_offset` 和 `source_path`，而 6.7.0 版本的 Ghidra 提供器省略了这些字段。

三个地址展示了三种可能的结果。捕获套件仅实际运行了第一行，其余两行则由上述桥接器代码推导得出。

| 地址 | 所在位置 | 结果 |
|---|---|---|
| `0x100000518` | `__text`，已初始化，单条 `FileBytes` 映射 | `file_offset` 1304 |
| `0x0` | `__PAGEZERO`，`filesize` 为 0，无文件字节 | `invalid_request`，无已初始化的文件后备内存 |
| `EXTERNAL:0x1` | Ghidra 为导入函数创建的外部空间 | `invalid_request`，完全没有文件字节 |

这就是为什么限制说明强调偏移量并非来自虚拟地址算术。对于 `__TEXT`、`__DATA_CONST` 以及 `__LINKEDIT` 中已使用的 1104 字节，你的公式与 Ghidra 的映射完全一致。二者的分歧出现在你的公式依然能算出数字、但 Ghidra 明确拒绝的地方：包括 `__PAGEZERO` 的 4 GiB 空间、第 33872 字节之后的填充区，以及[第 4.2 节](#s-list-procedures-and-function-bodies)中的 `EXTERNAL` 块。

```takeaways
- 向 Ghidra 提问前，先用所在段的 `address - vmaddr + fileoff` 算一遍，再对照结果。
- 用节的 `file_offset` 做第二次验算：`1280 + 0x18` 等于 1304。
- 对 `__PAGEZERO`、`EXTERNAL` 以及存在两条映射的地址，预期会收到 `invalid_request`。
- 当你向他人指出十六进制查看器中的具体字节位置时，请引用文件偏移量。
```

Sources: 本节来源：capture/out/00-commands.txt, capture/out/04-inspect-macho.json, capture/out/08-address-to-file-offset.json, capture/fixtures/ledger-arm64-O1; rea 6.7.0 at 27dc42d: bridge/ghidra/ReaGhidraBridge.java, src/contracts/toolOutputSchemaGroups.ts
