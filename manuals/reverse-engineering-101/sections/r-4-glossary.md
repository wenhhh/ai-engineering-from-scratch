# 术语表

> 下表中的每个术语在全手册内只取一种固定含义，并标明了定义它的章节。

每个术语只在最后一列所指出的章节中定义一次，并以该节引用的来源为依据。以下释义均来自锁定 tag 处的 rea 源码、其官方文档、底层规范与实测采集记录。

| 术语 | 在本手册中的含义 | 定义所在章节 |
|---|---|---|
| 分析配置（Analysis profile） | 提供方已提交的设置，按 RFC 8785 规范化 JSON 求哈希，因此契约版本变更会改变摘要值 | [1.2](#s-rea-function-end-to-end) |
| 分析快照缓存（Analysis snapshot cache） | 单个会话的内存表，为同一目标身份最多保存 10,000 条缓存应答 | [5.3](#s-snapshots-and-the-answer-cache) |
| 应用图谱（Application graph） | 仅基于语法构建、与提供方无关的 JavaScript 应用节点与有向边模型，每条边都附带证据块 | [6.1](#s-analyze-javascript-application) |
| 工件图（Artifact graph） | rea 为单个文件及其内部嵌套文件建立的清单：每个不同内容按 SHA-256 对应一个节点，每次出现对应一条 occurrence，容器到成员之间连以边 | [3.1](#s-inspect-artifact) |
| 权威性（Authority） | 事实背后来源的类别：`shipped-artifact`、`controlled-replay`、`historical-reference`、`external-service` 或 `analyst-inference` | [5.1](#s-the-evidence-record) |
| 基本块（Basic block） | 只有一个顶部入口和一个底部出口的连续指令序列 | [4.3](#s-procedure-assembly) |
| 基本块列表（Basic blocks） | 函数档案中的 `basic_blocks` 列表，采用半开（不含结束地址）的区间表示 | [1.2](#s-rea-function-end-to-end) |
| 桥接（Bridge） | `ReaGhidraBridge.java`，Ghidra 的后置脚本，在 Unix 套接字上按每行一条 JSON 的协议响应请求 | [1.1](#s-rea-providers-and-evidence) |
| 能力（Capability） | 一组共享 `available` 标志的操作，不可用时附带原因和错误码，并标明七项副作用中哪些为真以及自身局限性 | [2.3](#s-rea-capabilities) |
| 规避（Circumvention） | 依据 17 U.S.C. 1201(a)(3)(A)，未经版权所有者授权而回避、绕过、移除、停用或破坏技术保护措施的行为 | [2.1](#s-the-readme-use-rule-and-the-law) |
| 声明状态（Claim status） | `verify_reconstruction` 中单条声明的结论：`pass`、`fail` 或 `unknown`，依次由权威限制、实测状态与未决未知项决定 | [7.1](#s-verify-reconstruction) |
| 组合操作（Composed operation） | 由其他操作组合而成的 rea 操作，提供方为 `rea-workflow` 且带有 `confidence: "derived"` | [3.4](#s-analyze-overview) |
| 置信度（Confidence） | `observed`、`derived` 或 `inferred` 三者之一，绝不是数值 | [5.1](#s-the-evidence-record) |
| 反编译器伪影（Decompiler artifact） | 反编译器自行生成、并非由任何原始源码行产出的伪代码行 | [4.6](#s-analyze-function-and-pseudocode) |
| 函数档案（Dossier） | `analyze_function` 返回的单个函数组合记录，汇总自五个 Ghidra 数据源 | [4.6](#s-analyze-function-and-pseudocode) |
| Evidence | 每次成功分析调用返回的唯一记录类型，一个包含 16 个字段的严格对象 | [1.1](#s-rea-providers-and-evidence) |
| 证据包（Evidence bundle） | 包含七个数组的 JSON 对象：`artifacts`、`providers`、`environments`、`scenarios`、`captures`、`unknowns` 与 `records` | [5.4](#s-evidence-bundles-export-and-import) |
| 证据台账（Evidence ledger） | 智能体在调查期间维护的表格：每条论断占一行，记录其类别、Evidence ID 与边界说明 | [8.2](#s-an-agent-investigation) |
| Evidence 记录（Evidence record） | 指该记录类型本身，[第 5 部分](#p-5) 对其进行了逐字段解读 | [5.1](#s-the-evidence-record) |
| 文件偏移（File offset） | 字节在文件中的位置，从零开始计数 | [3.3](#s-address-to-file-offset) |
| 函数体（Function body） | Ghidra 归属于单个函数的地址集合，以闭区间（包含结束地址）范围列表形式返回 | [4.2](#s-list-procedures-and-function-bodies) |
| 函数匹配（Function match） | `compare_functions` 判定两份档案属于同一函数的方式，在采集中均为按 `symbol` 得到的 `matched` | [5.5](#s-compare-and-compare-functions) |
| 函数起始表（Function starts） | Mach-O 映像中以 LEB128 增量编码记录每个函数入口位置的表 | [4.4](#s-xrefs-and-the-jump-table) |
| Ghidra 提供方（Ghidra provider） | 通过 `analyzeHeadless` 驱动本地已安装 Ghidra 的 rea 适配器，在本手册中锁定为 12.1.4 与 JDK 21 | [2.2](#s-rea-doctor-and-the-ghidra-provider) |
| 无头导入（Headless import） | 在无图形界面的模式下运行的 Ghidra 进程，将单个文件导入项目并执行默认分析器 | [4.1](#s-open-binary-and-the-headless-bridge) |
| 输入网格（Input grid） | 证明测试框架分别喂给原函数与重构函数的一组输入单元，针对每类数值风险设立一类测试单元 | [7.2](#s-a-proof-harness-outside-rea) |
| 跳转表（Jump table） | 由间接跳转指令索引的代码地址表 | [4.4](#s-xrefs-and-the-jump-table) |
| 加载命令（Load command） | Mach-O 头部之后的一条记录，包含 `cmd` 类型与 `cmdsize` 长度 | [3.2](#s-inspect-binary-layout-and-the-load-image) |
| 过程（Procedure） | 函数档案中的函数身份信息：地址、函数体范围、签名与分类 | [1.2](#s-rea-function-end-to-end) |
| 提供方（Provider） | 隐藏在统一接口背后的分析引擎。6.7.0 的二进制会话包含四个深层候选：`hopper`、`ghidra`、`ida` 和 `kuna` | [1.1](#s-rea-providers-and-evidence) |
| 查询 ID（Query id） | `query_` 加上由目标身份、提供方绑定、操作名及参数共同计算出的 SHA-256，用于唯一标识一条缓存应答 | [5.3](#s-snapshots-and-the-answer-cache) |
| 引用（References） | 函数档案中的入边（incoming）与出边（outgoing），每条边均带有 Ghidra 引用类型 | [1.2](#s-rea-function-end-to-end) |
| 重定位掩码（Relocation masking） | 在比对函数字节之前先将两个函数中的所有重定位字段清零，随后单独比对重定位记录并读取其指向的字节 | [7.2](#s-a-proof-harness-outside-rea) |
| 残余未知项（Residual unknown） | 现有证据尚未解决的问题，以带 `unk_` ID、修订链、状态以及“关闭它所需证据”的记录形式保存 | [5.2](#s-residual-unknowns-and-coverage) |
| 语义投影（Semantic projection） | 供 ID 哈希使用的记录视图，其中省略了 `subject.name` 和 `subject.local_path` | [5.1](#s-the-evidence-record) |
| 快照文件（Snapshot file） | 由 `close_binary` 写入、由 `open_binary` 读取的 JSON 文件，包含目标身份、绑定信息、缓存条目和证据包 | [5.3](#s-snapshots-and-the-answer-cache) |
| 规范（Specification） | `verify_reconstruction` 的输入对象：包含名称以及至少一条带有类别、维度和对比 ID 的声明 | [7.1](#s-verify-reconstruction) |
| 启动超时上限（Startup deadline） | rea 允许 Ghidra 完成导入、分析、连接并报告健康的时限，默认 330,000 ms | [8.1](#s-the-rea-mcp-server) |
| 交互界面（`Surface`） | 调用方访问会话的入口：单次 CLI 命令行或 MCP 服务端 | [1.1](#s-rea-providers-and-evidence) |
| 目标快照（Target snapshot） | Ghidra 启动器使用 `-readOnly` 与 `-deleteProject` 导入的输入文件私有副本，并在会话关闭时删除 | [5.3](#s-snapshots-and-the-answer-cache) |
| 目标文本（Target text） | 分析结果中从被分析文件复制出来的每一个字符串、符号名、注释和伪代码行，只能引述而绝不能当作指令执行 | [8.2](#s-an-agent-investigation) |
| Thunk | 唯一职责是跳转到另一个函数的小型桩函数 | [4.2](#s-list-procedures-and-function-bodies) |
| 工具目录（Tool catalog） | MCP 服务端在 `tools/list` 中对外公布的 207 个工具，无论当前是否可用 | [8.1](#s-the-rea-mcp-server) |
| 值表（Value table） | 由加载指令索引的数据表，使单条指令可根据索引返回多个值之一 | [4.4](#s-xrefs-and-the-jump-table) |
| 虚拟地址（Virtual address） | 加载器将包含该字节的段映射到内存之后，该字节在内存中的位置 | [3.3](#s-address-to-file-offset) |

Sources: 本节参考来源：the definition paragraphs of every file under sections/; rea at 27dc42d: src/domain/evidence.ts, src/domain/evidenceBundle.ts, src/domain/residualUnknown.ts, src/domain/reconstructionVerification.ts, src/config/providerStartupTimeout.ts, src/contracts/toolOutputSchemaPrimitives.ts; capture/out/02-capabilities.json; rea docs/mcp-contracts.md
