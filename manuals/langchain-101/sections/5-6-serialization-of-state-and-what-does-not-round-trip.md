# 状态的序列化与哪些类型无法原样往返

> 检查点器使用 msgpack 存储状态，因此大多数 Python 值能够原样还原，但元组、元组构成的集合、字典子类以及时区信息在读回时会发生变化。

你的节点向状态中放入了一个 `Counter`，并在下一步对它执行累加。在同一轮运行中代码一切正常，可一旦从检查点恢复线程就抛出了异常——因为从检查点读回来的值变成了一个普通的 `dict`。经过检查点后你能读到的状态，仅仅是序列化器有能力重建的状态。

读完本节后，你将能够预测哪些数据类型能够完好穿越检查点、选择可安全序列化的数据类型，并防止被篡改的检查点行在反序列化时执行恶意代码。

## JsonPlusSerializer 序列化器 {#s-serialization-of-state-and-what-does-not-round-trip-jsonplusserializer}

**序列化器（Serializer）：** 负责把状态值编码为字节流交给检查点器、并在读取时解码还原的对象。默认实现为 `langgraph.checkpoint.serde.jsonplus` 中的 `JsonPlusSerializer`。

**往返序列化（Round trip）：** 将一个值写入检查点后再读回来的完整过程。只有当读回来的值类型不变且数值相等时，才算完成了一次完好的往返。

`JsonPlusSerializer` 主要使用 msgpack 写出数据，并为每个值标注类型标签，如 `msgpack`、`bytes` 或 `null`。checkpointers 页面提到它使用 ormsgpack 和 JSON，且在显式开启时也允许 pickle 回退模式 {{docs oss/python/langgraph/checkpointers}}。[第 5.2 节](#s-checkpointers-and-threads)中 SQLite 文件的每一行类型都是 `msgpack`。消息、Pydantic 模型、dataclass 和枚举等已知类型都会一并记录所属模块名和类名，以便加载器在读回时重新构建它们。

## 读回来时发生改变的值 {#s-serialization-of-state-and-what-does-not-round-trip-what-comes-back-changed}

**我们实测了** 29 种数据类型：环境为 Mac（配备 10 核与 64 GiB 内存的 Apple M1 Max），版本为 `langgraph-checkpoint` 4.3.2，每种类型运行一次。每个值都依次经过 `dumps_typed`/`loads_typed`，以及基于 `SqliteSaver` 的单节点图配合 `get_state` 读取。两条路径对所有 29 个值给出了完全一致的结果。其中 20 个值实现了完好往返：

- `str`、`int`、`float`、`bool`、`None`、`list` 与 `bytes`
- 整数键的 `dict`、整数元素的 `set` 与 `frozenset`
- `Decimal`、`UUID`、`Path`、`date`、`timedelta` 以及 UTC 时区的 `datetime`
- `Enum`、dataclass、Pydantic 模型与 `AIMessage`

其余九个值在读回时发生了改变，或者根本无法保存。[图](#fig-5-6)对它们进行了分类整理。

```figure
id: fig-5-6
kind: decision
title: 九种数据类型在经过检查点后返回的结果
claim: 元组与元组集合会变回列表，字典子类会变回普通字典，时区会变成固定偏移量，而普通自定义类根本无法保存。
caption: 每一行对应实测中的一个值。先看左侧的原始值，再看右侧通过 get_state 读回来的结果。琥珀色行表示类型发生了变化，玫红色行表示在写入检查点前就直接抛出异常。数据源自 capture/lab/summary/serde-mac.json。
```

| 原始值 | 读回的结果 | 值是否仍相等 |
|---|---|---|
| `(1, 2)` | `[1, 2]`（`list`） | 否 |
| `{(1, 2), (3, 4)}` | `[[1, 2], [3, 4]]`（`list`） | 否 |
| `frozenset({(1, 2)})` | `[[1, 2]]`（`list`） | 否 |
| `defaultdict(list, ...)` | 不带默认工厂的普通 `dict` | 相等 |
| `Counter("abca")` | 普通 `dict` | 相等 |
| `OrderedDict(...)` | 普通 `dict` | 相等 |
| `Asia/Kolkata` 时区的 `datetime` | 带固定 `+05:30` 偏移量的同一时刻 | 相等 |
| `America/New_York` 时区且 `fold=1` 的 `datetime` | 固定偏移量，`fold` 变为 0 | 否 |
| 普通自定义类的实例 | `TypeError: Type is not msgpack serializable: Plain` | 未保存 |

由于元组集合无法重建为集合类型，加载器直接返回了底层原始数据并打印一条日志：

```listing
title: 往返序列化过程中的日志输出
source: capture/lab/T13-serde-mac/04-round-trip-log.txt
lang: text
note: Point 与 Card 的对应日志行已节略。
---
Could not reconstruct builtins.set from checkpoint (TypeError); returning its serialized data instead.
Could not reconstruct builtins.frozenset from checkpoint (TypeError); returning its serialized data instead.
Deserializing unregistered type __main__.Color from checkpoint. This will be blocked in a future version. Set LANGGRAPH_STRICT_MSGPACK=true to block now, or add to allowed_msgpack_modules to allow explicitly: [('__main__', 'Color')]
…
```

有三个公开 issue 报告过这些情况。issue #8388 称元组集合会变成 `None` {{issue 8388}}，而在当前固定版本下它变成了列表的列表。issue #8184 报告了字典子类的问题，issue #8826 报告了时区与 `fold` 的问题 {{issue 8184}} {{issue 8826}}，这两者在当前固定版本中均稳定复现。

虽然 `ZoneInfo` 时间变成固定偏移量后在比较运算上仍然相等，但一旦跨过下一次夏令时切换，其本地时间就会出错。

因此请把状态保持在能够完好往返的类型中：时间请存为 UTC `datetime` 并另配一个字符串保存时区名称；`Counter` 或 `defaultdict` 请以普通 `dict` 存储并在节点内部按需重建；用列表代替元组，用二维列表代替元组集合；自定义类请改用 Pydantic 模型或 dataclass。

## 自定义类型与严格 msgpack 模式 {#s-serialization-of-state-and-what-does-not-round-trip-your-own-types-and-strict-msgpack}

上面的日志里还出现了第二条警告：你自己模块中定义的枚举、dataclass 或 Pydantic 模型属于未注册类型。加载器目前仍会构造它，但会警告未来版本将拦截这种行为。只要设置 `LANGGRAPH_STRICT_MSGPACK=true`，加载器就会立即拦截并仅返回原始字段字典。日志也给出了修复办法：把你的模块与类名加入 `JsonPlusSerializer` 的 `allowed_msgpack_modules` 白名单中。

同一机制也是防止恶意修改检查点行的安全防线。由于数据库行里写明了模块与类名，加载器会直接导入并实例化对应的类。

**我们实测了**加载器在 Mac 上允许加载哪些类型（每组一次运行）。实验类在被实例化时会向磁盘写入一个标记文件。在默认配置下，26 个测试用例中有 5 个成功触发了实例化：其中两个是显式开启了 `allowed_json_modules=True` 和 `pickle_fallback=True`，另外两个是直接指定了实验类的 msgpack 数据，第五个则是我们手工篡改了 `SqliteSaver` 检查点行中的类名后、仅调用 `get_state` 就完成了实例化。而开启 `LANGGRAPH_STRICT_MSGPACK=true` 后，只有那两个显式开启的选项才会构造该类，被篡改的数据库行只返回了普通字典。

也就是说，在当前固定版本下，任何能往检查点数据库写入数据行的人都能让你的进程导入并构造任意指定的类。`JsonPlusSerializer` 的文档字符串对此已有警告 {{code libs/checkpoint/langgraph/checkpoint/serde/jsonplus.py}}。请务必设置 `LANGGRAPH_STRICT_MSGPACK=true`、显式注册自己的模块，并只允许运行图的服务本身拥有检查点数据库的写入权限。[第 8.4 节](#s-security-deserialization-store-isolation-approvals-and-mcp-subprocesses)将进一步讨论 `load()` 以及这些案例背后的安全公告。

`PostgresSaver` 使用同一套序列化器，此处未单独复测。`EncryptedSerializer` 以及关于它接受明文行的 issue #8938 将在下一版中补充，详见[第 8.8 节](#s-limits-at-the-pin-and-what-comes-in-the-next-edition)。

```takeaways
- 将状态保持在能够完好往返的类型中：字典、列表、字符串、数字、Pydantic 模型与 dataclass。
- 将时间存为 UTC，并把时区名作为独立字符串保存。
- 在数据进入状态前，先把元组、元组集合与字典子类转换掉。
- 设置 LANGGRAPH_STRICT_MSGPACK=true，并把自己的模块加入 allowed_msgpack_modules。
- 严格限制检查点数据库的写入权限，因为数据行中的名字决定了加载器会实例化哪个类。
```

Sources: capture/out/29-checkpoint-sqlite.txt; capture/lab/summary/serde-mac.json, capture/lab/T13-serde-mac/01-serde-default.jsonl, capture/lab/T13-serde-mac/02-serde-strict-msgpack.jsonl, capture/lab/T13-serde-mac/03-round-trip.jsonl, capture/lab/T13-serde-mac/04-round-trip-log.txt, capture/lab/T13-serde-mac/t13_roundtrip.py; libs/checkpoint/langgraph/checkpoint/serde/jsonplus.py 与 libs/checkpoint/langgraph/checkpoint/serde/_msgpack.py（langgraph 1.2.22）; docs.langchain.com（docs 提交 04d4d4a：oss/python/langgraph/checkpointers）; GitHub issues langchain-ai/langgraph#8388、#8184、#8826、#8938 与安全公告 GHSA-g48c-2wqr-h844、GHSA-fjqc-hq36-qh5p。
