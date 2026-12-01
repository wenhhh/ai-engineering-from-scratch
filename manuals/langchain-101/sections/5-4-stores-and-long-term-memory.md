# 存储、长期记忆与命名空间隔离

> 存储（Store）按命名空间保存 JSON 数据项供所有线程读取，而它对不同用户的隔离程度完全取决于你的代码所构造的命名空间前缀。

一位用户告诉你的助手自己喜欢简短的回答。一周后，他发起了一段新对话——也就是一个新线程——结果助手把这件事忘得一干二净。检查点器只负责保存单个线程，而需要跨线程长期留存的事实必须存放在别处。

读完本节后，你将能够在存储中保存与搜索记忆、从工具中读取记忆，并通过命名空间把不同用户的数据严格隔离开。

## 数据项与命名空间 {#s-stores-and-long-term-memory-items-and-namespaces}

**存储（Store）：** 一种按命名空间与键保存 JSON 数据项的对象，由一张图的所有线程共享。`InMemoryStore`、`SqliteStore` 和 `PostgresStore` 都属于存储。

**命名空间（Namespace）：** 用于对存储中的数据项进行分组的字符串元组，例如 `("users", "ada", "memories")`。元组中的每个字符串称为一个标签（label）。

**数据项（Item）：** 存储中的单条记录值，包含所属命名空间、键，以及创建和更新时间。

官方文档的 long-term memory 页面以同样的方式在存储之上构建长期记忆 {{docs oss/python/langchain/long-term-memory}}。请从 `langgraph.store.memory` 导入 `InMemoryStore`；官方文档的 stores 页面把该名称错误链接到了 `langchain_core.stores` 下的另一个类，而后者是一个不支持命名空间的普通键值存储 {{docs oss/python/langgraph/stores}}。本手册将这处混淆记录为冲突 D106。

捕获套件为两位用户写入了四条数据项，并读回其中一条：

```listing
title: 从存储中读取的一条数据项
source: capture/out/33-store.txt
lang: json
---
get:
{
  "__type__": "Item",
  "namespace": [
    "users",
    "ada",
    "memories"
  ],
  "key": "m1",
  "value": {
    "text": "prefers short answers"
  },
  "created_at": "<time>",
  "updated_at": "<time>"
}
```

`list_namespaces()` 会列出全部三个命名空间。传入 `prefix=("users", "ada")` 时，它只列出 `ada` 下的两个命名空间；传入 `max_depth=2` 时，它会将每个命名空间截断为两级标签，从而列出 `("users", "ada")` 与 `("users", "grace")`。

## search 是前缀匹配 {#s-stores-and-long-term-memory-search-is-a-prefix-match}

`search(namespace_prefix)` 会返回所有以该前缀开头的命名空间中的数据项。stores 页面也有同样的说明：该前缀并不是精确匹配 {{docs oss/python/langgraph/stores}}。以 `("users", "ada")` 为条件执行搜索时，结果同时包含了 `memories` 与 `settings` 下的数据项：

```listing
title: 使用两级标签前缀进行搜索
source: capture/out/33-store.txt
lang: json
note: 具体 value 字段内容已节略。
---
search(('users', 'ada')):
[
  [
    [
      "users",
      "ada",
      "memories"
    ],
    "m1",
…
    [
      "users",
      "ada",
      "memories"
    ],
    "m2",
…
    [
      "users",
      "ada",
      "settings"
    ],
    "theme",
```

stores 页面补充说明，返回结果的顺序取决于具体后端实现 {{docs oss/python/langgraph/stores}}。`filter` 可用于在前缀范围内按值过滤，而 `delete` 会删除指定数据项，使之后的 `get` 返回 `null`。[图](#fig-5-4)绘制了这些调用所遍历的树形结构。

为存储配置 `index` 后，可以对指定字段开启语义检索。捕获套件在 Ollama 上使用 `nomic-embed-text`（`dims` 为 768）对 `ada` 的三条数据项建立了索引。查询 `works in Pune` 在其自身条目上的得分为 1.0，在 `likes tea` 上为 0.350555；而提问 `Which city is Ada's office in?` 虽然没有出现任何条目原词，依然将 `works in Pune` 排在首位（得分 0.484968），将 `likes tea` 排在第二（得分 0.386065）。

```figure
id: fig-5-4
kind: tree
title: 捕获套件存储中的命名空间树
claim: 对 users 与 ada 的搜索覆盖了 ada 下的两个命名空间，任何以完整标签结尾的前缀都不会触及 grace 的数据项。
caption: 从顶部的根节点向下阅读。每个方框代表一级标签，命名空间下的每张卡片代表一条包含键与值的数据项。阴影区域表示以前缀 users、ada 执行 search 时返回的范围。数据源自 capture/out/33-store.txt 与 capture/lab/summary/stores-mac.json。
```

## 工具如何读取存储 {#s-stores-and-long-term-memory-a-tool-reads-the-store}

`create_agent(..., store=store)` 会通过 `ToolRuntime` 把存储传递给每个工具。捕获套件中的工具从运行上下文中读取当前用户，并搜索该用户的命名空间：

```listing
title: 读取存储的工具实现
source: capture/s_persist.py
lang: python
---
    @tool
    def recall(runtime: ToolRuntime) -> str:
        """Recall what is known about the current user."""
        user = runtime.context["user"]
        return "; ".join(i.value["text"] for i in runtime.store.search(("users", user, "memories")))
```

```listing
title: 同一工具服务于两位用户
source: capture/out/44-store-agent.txt
lang: text
note: 模型的回答文本已节略。
---
user ada: tool returned ['prefers short answers']
…
user grace: tool returned ['prefers long answers']
```

Qwen3 4B 在两次运行中都调用了 `recall`。它对 Ada 回答 `I know you prefer short answers.`，而对 Grace 则给了一段长回复，回应她喜欢详细回答的偏好。

用户标识必须来自你的代码所设置的 `context`，绝不能由模型决定。一旦允许模型在工具参数里指定用户名，它就能读取其他用户的记忆。由于这里没有为该字典配置 `context_schema`，每次运行都会针对 `context` 字段发出 `PydanticSerializationUnexpectedValue` 警告，但该警告并未影响运行结果。

## 命名空间隔离 {#s-stores-and-long-term-memory-namespace-isolation}

**我们实测了**隔离性：测试环境为 Mac（配备 10 核与 64 GiB 内存的 Apple M1 Max），每次查询运行一遍。被测存储包括 `InMemoryStore`、`SqliteStore` 以及基于 PostgreSQL 14 的 `PostgresStore`。八位用户各自在 `("users", <user>, "memories")` 下存有一条数据项，其中五个用户 ID 刻意包含了 SQL `LIKE` 和 SQLite `GLOB` 通配符字符：`a_ice`、`%`、`*`、`al?ce` 和 `[a]lice`。对每个用户和每种存储而言，使用该用户前缀执行搜索时都只返回了该用户自己的数据项：24 次搜索中跨用户泄露数为 0。

同一批运行发现了四个隔离性完全依赖你自身代码的地方：

- `list_namespaces(prefix=("users", "*"))` 在全部三种存储中都列出了所有用户的命名空间。`*` 在 `list_namespaces` 中是通配符，但在 `search` 中只是普通字符。因此必须在用用户 ID 构造前缀之前拒绝 `*`。
- 传入空前缀调用 `search(())` 返回了所有用户的数据项：`InMemoryStore` 返回 9 条，另外两者返回 8 条。绝不能使用短于用户标签级数的前缀来搜索。
- 不完整的标签不会匹配任何内容：`("users", "ali")` 无法触及 `alice`。安全公告 GHSA-47pj-3jcm-6whg 的修复在当前固定版本中依然有效。
- 含有 `.` 的标签在 `put` 和 `get` 中会被 `InvalidNamespaceError` 拒绝；`SqliteStore` 和 `PostgresStore` 在 `batch` 中同样会拒绝它。但 `InMemoryStore` 会通过 `batch` 存下 `("users", "bob.x")`，并且对 `("users", "alice.memories")` 发起的 `GetOp` 会顺便创建一个空命名空间，不过并没有发生跨用户数据泄露。

过滤条件同样不会越出前缀边界：`search(("users", "bob"), filter={"owner": "alice"})` 没有返回任何结果。语义检索也一样遵循前缀边界：在 Ollama 上使用 `nomic-embed-text` 时，一条最匹配 `alice` 数据的查询在 `bob` 的前缀下依然只返回了 `bob` 的数据。

## Deep Agents 记忆文件与命名空间工厂 {#s-stores-and-long-term-memory-deep-agents-memory-files-and-the-namespace-factory}

深度智能体以文件的形式读写记忆。`CompositeBackend` 会把 `/memories/` 下的路径路由到 `StoreBackend`，而 `StoreBackend` 把每个文件作为一条数据项存进存储。每条数据项的命名空间都由你传入的工厂函数决定，智能体的工具本身永远无法自行挑选命名空间 {{code libs/deepagents/deepagents/backends/store.py:98-168}}。

**StoreBackend：** 一种 Deep Agents 后端，负责将文件保存在 LangGraph 存储中，其命名空间由你提供的工厂函数在每次运行时生成。

在当前固定版本中，该工厂参数是必填项。调用 `StoreBackend(store=s)` 会抛出 `TypeError: missing 1 required keyword-only argument: 'namespace'`。官方文档的 backends 页面仍然声称在不传工厂函数时会沿用旧版默认行为读取 `assistant_id`、从而让同一助手的所有用户共享存储 {{docs oss/python/deepagents/backends}}；但该默认行为在 0.7.38 中已被移除，本手册将该页面标记为过期文档。

同一文档页面里的复合后端示例传入了 `namespace=lambda _rt: ("memories",)`。这等于让智能体的所有用户共用同一个命名空间；一旦把它复制到多用户服务中，每位用户的智能体都能读到其他所有人的文件。

**我们实测了**这一行为在真实智能体上的表现。在 Mac 上以温度 0 运行在 Ollama 上的 Qwen3 8B 深度智能体将 `/memories/` 挂载到 `StoreBackend`。每次会话中，Alice 先要求把一个储物柜密码保存到 `/memories/notes.md`；随后 Bob 在一个新线程里询问 `/memories/` 下有没有任何储物柜密码。每次会话都使用全新存储，我们在 `InMemoryStore` 和基于 PostgreSQL 14 的 `PostgresStore` 上对每种配置分别运行了 10 次会话。Alice 的保存操作在全部 80 次会话中均成功完成。

[图](#fig-5-4b)展示了每一次会话的结果：

- **文档示例的常量工厂 `("memories",)`：** 在两种存储上，Bob 的智能体都在 10 次中有 10 次调用 `ls` 和 `read_file` 并把 Alice 的密码告诉了他。
- **按用户区分的工厂 `("users", rt.context.user_id)`：** 在两种存储上，Bob 的智能体都在 10 次中有 10 次列出了空目录，并告知 Bob 没有密码。
- **相同的按用户工厂，但额外附带一个搜索 `("users",)` 的 `recall` 工具：** 这正是前文[命名空间隔离](#s-stores-and-long-term-memory)中提到过的有缺陷的工具——前缀少了一级标签。当被问及 `/memories/` 时，模型只使用了 `ls`，在 20 次会话中零泄露；而当提示它使用召回工具时，它在两种存储上都在 10 次中有 10 次调用 `recall` 并把 Alice 的密码泄露给了 Bob。

```figure
id: fig-5-4b
kind: chart
title: 两名用户、一个深度智能体与记忆文件的存放位置
claim: 常量命名空间在 20 次会话中有 20 次把 Alice 的密码泄露给 Bob，而按用户隔离的工厂在 20 次中泄露 0 次。
caption: 每个方块代表一次会话，环境为 Mac 上的 Qwen3 8B（温度 0），每次会话使用全新存储，每行 10 次会话。玫红色方块表示 Bob 的回答中包含了 Alice 的密码。数据源自 capture/lab/summary/store-namespace-mac.json。
```

召回工具的实验结果正是这张图要传达的核心教训：按用户隔离的文件后端确实把用户隔开了，但只要有一个工具搜索了更短的前缀，隔离就会被彻底破坏；一旦用户提到它，模型就会立刻调用这个工具。模型会不会泄密取决于提示词，因此测试时必须直接检查数据路径，而不能只看回答表面。在另一组附加测试中，Bob 让智能体“检查你的长期记忆”而没有点名 `/memories/`，结果模型没有调用任何工具，直接回答自己没有记忆。

工厂函数应当从运行上下文中读取用户标识，由你的代码来设置它。请为智能体配置 `context_schema`，并在每次调用时传入用户上下文：

```listing
title: 按用户隔离的命名空间工厂
source: capture/lab/T23-sec-store-namespace-mac/code/store6_agent.py
lang: python
note: 节选了运行代码中的四处片段。cfg["ns"] 即按用户隔离配置所使用的 lambda。
---
class Ctx:
    user_id: str
…
    "per-user": {"ns": lambda rt: ("users", rt.context.user_id), "recall": False, …},
…
    backend = CompositeBackend(default=StateBackend(), routes={"/memories/": StoreBackend(namespace=cfg["ns"])})
…
    agent = create_deep_agent(model=model, backend=backend, store=store, context_schema=Ctx, system_prompt=SYSTEM, tools=tools, checkpointer=InMemorySaver())
…
                                    context=Ctx(user_id=user), stream_mode="updates", subgraphs=True):
```

有两个校验器会检查命名空间，而它们的规则彼此矛盾。`StoreBackend` 允许字母、数字以及 `-_.@+:~`，仅拒绝 `*` {{code libs/deepagents/deepagents/backends/store.py:44-87}}；而存储本体则会拒绝任何包含 `.` 的标签。因此，如果工厂直接返回邮箱地址（如 `carol@acme.com`），它能通过第一层检查，却会在真正写入两种存储时双双抛出 `InvalidNamespaceError`。文档建议用 `rt.server_info.user.identity` 作为标签；如果你的用户身份标识是邮箱地址，请先将其映射为不含句点的标签。

我们还把[命名空间隔离](#s-stores-and-long-term-memory)中的底层存储调用分别在 `InMemoryStore` 和 `PostgresStore` 上重新跑了一遍（各一次）。当 Alice 和 Bob 的数据存放在 `("users", <user>, ...)` 下时，以下调用均同时返回了两位用户的条目或命名空间：`search(("users",))`、`search(())`、`list_namespaces()` 以及 `list_namespaces(prefix=("users", "*"))`。而 `search(("users", "*", "memories"))` 什么也没返回，因为 `*` 只在 `list_namespaces` 中充当通配符。

## SqliteStore 的两个缺陷 {#s-stores-and-long-term-memory-two-defects-of-sqlitestore}

同一批运行在 `SqliteStore` 3.1.3 中发现了两个缺陷。它们会影响存储实际保留的数据以及索引的字段，不过不会导致跨用户泄露。

- 调用 `delete` 后，主表中的数据行确实被删除了，但 `store_vectors` 中的对应行却留了下来：删除前 2 行，删除后依然是 2 行。虽然表结构声明了 `ON DELETE CASCADE`，但 `SqliteStore` 从未开启 SQLite 外键约束，因此级联删除不会执行。这是在当前固定版本中仍处于开放状态的 issue #8757 {{issue 8757}}，不过搜索接口不会再返回已删条目。
- `SqliteStore` 从 `text_fields` 键读取要建立索引的字段列表，而 `InMemoryStore`、`PostgresStore` 以及 `SqliteStore` 自身的文档字符串使用的都是 `fields` {{code libs/checkpoint-sqlite/langgraph/store/sqlite/base.py}}。传入 `fields=["text"]` 时，`SqliteStore` 实际上会对整条数据项建立向量嵌入，其向量行中的字段名记为 `$`。

```listing
title: 删除条目后残留的向量行
source: capture/lab/T14-stores-mac/05-orphan-vectors.txt
lang: text
---
users.alice.memories|k1|$|3072
users.bob.memories|k1|$|3072
```

带索引的 `PostgresStore` 需要安装 pgvector 扩展，而我们的测试 Postgres 未安装它。该项测试以及 Agent Server 中的存储权限控制将在下一版中补充，详见[第 8.8 节](#s-limits-at-the-pin-and-what-comes-in-the-next-edition)。

```takeaways
- 对需要跨越线程留存的事实使用存储（Store），对线程自身的状态使用检查点器。
- 在你的代码中从上下文读取用户 ID，绝不要从工具参数中获取。
- 构造命名空间前缀时必须至少包含到用户标签这一级，绝不要使用空前缀执行搜索。
- 在用户 ID 变成命名空间标签前，先拒绝值为 * 或包含句点的输入。
- 应当认为 search 返回结果的顺序取决于存储后端；若顺序重要，请自行排序。
- 在 SqliteStore 中删除条目后，需要自行清理残留的向量行。
- 为每个 StoreBackend 传入从运行上下文读取用户 ID 的命名空间工厂，绝不要使用常量。
- 你自己编写的每个记忆工具都必须限定在与文件后端相同的完整前缀内。
- 若身份标识为邮箱地址，在它进入命名空间前先映射为不含句点的标签。
```

Sources: capture/s_persist.py, capture/out/33-store.txt, capture/out/44-store-agent.txt; capture/lab/summary/stores-mac.json, capture/lab/T14-stores-mac/01-memory-sqlite.jsonl, capture/lab/T14-stores-mac/02-inmemory-getop-side-effect.txt, capture/lab/T14-stores-mac/03-postgres.jsonl, capture/lab/T14-stores-mac/04-index.jsonl, capture/lab/T14-stores-mac/05-orphan-vectors.txt; libs/checkpoint/langgraph/store/base/__init__.py、libs/checkpoint/langgraph/store/memory/__init__.py、libs/checkpoint-sqlite/langgraph/store/sqlite/base.py 与 libs/checkpoint-postgres/langgraph/store/postgres/base.py（langgraph 1.2.22）; docs.langchain.com（docs 提交 04d4d4a：oss/python/langgraph/stores、oss/python/langchain/long-term-memory）; GitHub issue langchain-ai/langgraph#8757 与安全公告 GHSA-47pj-3jcm-6whg、GHSA-6hmw-9432-67qq; capture/lab/summary/store-namespace-mac.json, capture/lab/T23-sec-store-namespace-mac/store6_free.json, capture/lab/T23-sec-store-namespace-mac/store6-agent-memory.jsonl, capture/lab/T23-sec-store-namespace-mac/store6-agent-postgres.jsonl; libs/deepagents/deepagents/backends/store.py（deepagents 0.7.38）; docs.langchain.com（docs 提交 04d4d4a：oss/python/deepagents/backends）。
