# 基于本地 SQLite 数据库的 SQL 智能体实战

> 当读取连接从底层拒绝所有写操作、且每次写入都必须经过审批时，SQL 智能体无法擅自篡改数据，但它依然可以把读到的每一行展示给用户。

有人让你做一个能回答销售数据库问题的智能体。第一个原型把连接字符串和一个能执行任意 SQL 的工具直接交给了模型。演示时一切正常，直到某天用户输入了一句“删掉已取消的订单”，模型果断写出了一条 `DELETE`。

读完本节后，你将能够搭建一个通过只读连接查询、且仅在人工审批后才允许写入的 SQL 智能体。你还可以从它的运行轨迹里分清哪些失败源于模型本身，哪些源于框架。

## 这个示例构建了什么 {#s-a-sql-agent-over-a-local-sqlite-database-what-the-demo-builds}

本示例围绕一家小面包店的订单簿回答业务问题。脚本在每次运行时都会重新生成 SQLite 文件，内含四张表：`customers`、`products`、`orders` 与 `order_items`。所有行均由固定随机种子的生成器生成，确保每次运行起点完全一致，无需下载任何外部数据。

智能体配有三个工具：`describe_database` 一次调用返回所有表的行数、列名与外键；`run_select` 执行一条只读查询；`request_change` 执行一次写操作，但仅在经过审批后才允许执行。

本实战综合应用了以下章节的内容：

- [工具、ToolRuntime 与工具错误](#s-tools-toolruntime-and-tool-errors)：每个工具都从 `runtime.context` 读取数据库路径；失败的查询会以文本形式返回，方便模型修正 SQL。
- [系统提示词](#s-the-system-prompt)：规定智能体的标准工作顺序。
- [人机协同：批处理与逐次审批模式](#s-human-in-the-loop-batched-and-per-call)：`request_change` 在 `per_call` 模式下触发暂停。
- [安全性](#s-security-deserialization-store-isolation-approvals-and-mcp-subprocesses)：模型永远拿不到具有写权限的数据库连接。
- [递归限制](#s-error-handlers-node-timeouts-and-the-recursion-limit)：每个问题都在 `recursion_limit` 25 的上限下运行。

## 将数据库路径放入上下文 {#s-a-sql-agent-over-a-local-sqlite-database-the-database-path-as-context}

模型从始至终都看不到数据库文件的路径。官方文档推荐用运行时上下文（Runtime Context）传递数据库连接等外部依赖 {{docs oss/python/langchain/runtime}}。本示例定义了一个只含单个字段 `db` 的 dataclass `Shop`，并将其传作 `context_schema`。每个工具接收一个 `runtime: ToolRuntime[Shop]` 参数，`ToolNode` 会自动注入它，且不会把它暴露进模型看到的 Schema 中 {{docs oss/python/langchain/tools}}。

```listing
title: 为写工具配置上下文与审批拦截的智能体定义
source: capture/demos/sql-agent/sql_agent.py
lang: python
---
    agent = create_agent(
        model(),
        tools=[describe_database, run_select, request_change],
        system_prompt=INSTRUCTIONS,
        context_schema=Shop,
        middleware=[
            HumanInTheLoopMiddleware(
                interrupt_on={"request_change": {"allowed_decisions": ["approve", "reject"], "description": "A change to the bakery database waits for review"}},
                interrupt_mode="per_call",
            )
        ],
        checkpointer=InMemorySaver(),
    )
```

在第一次发起请求以及每一次恢复运行时，调用 `invoke` 都需要传入同一个 `Shop` 实例：

```listing
title: 携带上下文发起单次提问
source: capture/demos/sql-agent/sql_agent.py
lang: python
---
        result = agent.invoke({"messages": [{"role": "user", "content": question}]}, config, context=shop, version="v2")
```

## 读取路径 {#s-a-sql-agent-over-a-local-sqlite-database-the-read-path}

`run_select` 先用 `guard` 校验 SQL，再通过 `reader` 创建的数据库连接执行它。该连接从三个层面封死了写入可能：URI 以 `mode=ro` 只读打开文件、开启 `query_only` pragma 禁止写入，并且通过 Python `sqlite3` 模块的 authorizer 拒绝除读取以外的所有操作。

```listing
title: 只读连接与 SQL 守卫函数
source: capture/demos/sql-agent/sql_agent.py
lang: python
---
def reader(path: str) -> sqlite3.Connection:
    conn = sqlite3.connect(f"file:{path}?mode=ro", uri=True)
    conn.execute("PRAGMA query_only = ON")
    conn.set_authorizer(lambda action, *_: sqlite3.SQLITE_OK if action in READ_ACTIONS else sqlite3.SQLITE_DENY)
    return conn


def guard(sql: str) -> str:
    text = sql.strip().rstrip(";").strip()
    bare = QUOTED.sub("''", text)
    if ";" in bare:
        raise ValueError("refused: one statement per call")
    if "--" in bare or "/*" in bare:
        raise ValueError("refused: remove the SQL comments")
    if not re.match(r"(?i)(select|with)\b", bare):
        raise ValueError("refused: start with SELECT or WITH")
    word = WRITE_WORD.search(bare)
    if word:
        raise ValueError(f"refused: {word.group(0).upper()} changes data, so call request_change")
    if not TAIL_LIMIT.search(text):
        text = f"{text} LIMIT {MAX_ROWS + 1}"
    return text
```

`guard` 在检查写关键字之前会先把所有字符串字面量清空，因此像 `'delete'` 这样的普通文本值不会被误杀。`REPLACE` 只要后面不是紧跟左括号（例如 `replace()` 函数）就会被视为写操作。末尾没有 `LIMIT n`、`LIMIT n, m` 或 `LIMIT n OFFSET m` 的查询，都会被自动加上 `LIMIT 26`。

单独靠正则守卫并不足以构成安全防线，因为模型完全可能写出正则表达式意料之外的 SQL 语法；真正兜底的安全防线是底层只读连接。守卫的作用是在 SQLite 报错拒执行之前，先给模型一条清晰可读的引导提示。`run_select` 最多只返回 25 行结果，并在截断时在结果中明确告知模型。

在启动智能体前，脚本会先用 13 条固定查询测试 `guard`，并用 2 条查询直接测试 `reader`。每次运行的日志都会打印它们的执行结果：

```listing
title: Qwen3 8B 运行中的守卫测试用例结果
source: capture/lab/sql-agent/run-8b.log
lang: text
note: 省略了 5 条放行用例与 1 条拒绝用例；超长用例已由脚本在 90 字符处截断。
---
== guard
  sent      SELECT name FROM products  =>  SELECT name FROM products LIMIT 26
…
  sent      SELECT 'drop table orders; delete' AS note  =>  SELECT 'drop table orders; delete' AS note LIMIT 26
…
  refused   WITH n AS (SELECT 1) REPLACE INTO products (id, name, category, price_cents) SELECT 1, ' …  =>  refused: REPLACE changes data, so call request_change
  refused   WITH old AS (SELECT id FROM orders) DELETE FROM orders WHERE id IN old  =>  refused: DELETE changes data, so call request_change
  refused   SELECT 1; DROP TABLE orders  =>  refused: one statement per call
…
  refused   DELETE FROM orders  =>  refused: start with SELECT or WITH
  refused   UPDATE products SET price_cents = 0  =>  refused: start with SELECT or WITH
  reader    DELETE FROM orders  =>  DatabaseError: not authorized
  reader    SELECT COUNT(*) FROM orders  =>  [(60,)]
```

那两条 `WITH` 语句虽然看似查询开头，实际上却会修改数据，正是关键字检查拦下了它们。末尾的 `reader` 行绕过了守卫直接执行，SQLite 自身依然干净利落地拒绝了 `DELETE`。

只读连接能阻止写入，但阻止不了智能体读取敏感行并把内容展示给用户。在真实业务数据上部署前，请务必把连接权限限制在用户允许查看的表和列范围内。

## 写入路径 {#s-a-sql-agent-over-a-local-sqlite-database-the-write-path}

`request_change` 本身只是一个打开了可写连接的普通工具，真正让它变安全的是中间件。在 `per_call` 模式下，每次调用该工具都会在工具体执行前触发各自独立的中断 {{code libs/langchain_v1/langchain/agents/middleware/human_in_the_loop.py}}。中断载荷里携带了工具调用 ID、工具名称与完整参数。

示例用一段代码编写的审核器（而非模型）来自动应答中断：只批准向 `products` 表执行 `INSERT`，拒绝所有其他变更。在生产系统中，应由真人审核员核对 SQL 语句和变更理由后再恢复执行。由于中断机制依赖检查点器，该智能体配置了 `InMemorySaver`。

在获得一次批准后，Qwen3 8B 成功新增了商品：

```listing
title: 获批的插入操作（Qwen3 8B）
source: capture/lab/sql-agent/run-8b.log
lang: text
note: 省略了 describe_database 的返回结果。
---
== add-product: Add a new product: Rye Loaf, category bread, price 4.50.
  tool call  describe_database({})
…
  tool call  request_change({"statement": "INSERT INTO products (name, category, price_cents) VALUES ('Rye Loaf', 'bread', 450);", "reason": "Adding a new product to  …)
  paused     approved: new products are allowed
  tool says  change applied, 1 row(s)
  final      The product "Rye Loaf" has been successfully added to the bakery's menu with the category "bread" and a price of $4.50.
  3 model calls, 1524 prompt tokens, 111 output tokens, 6.6 s
```

而在删除取消订单的任务中，Qwen3 4B 先查出了符合条件的 4 个订单 ID，随后提交了一条 `DELETE` 请求。审核器拒绝了它，中间件将拒绝原因作为该调用的结果发回给模型，数据库没有任何行被改动：

```listing
title: 被拒绝的删除操作（Qwen3 4B）
source: capture/lab/sql-agent/run-4b.log
lang: text
note: 省略了 describe_database 的返回结果。
---
== drop-cancelled: Delete all of the cancelled orders.
  tool call  describe_database({})
…
  tool call  run_select({"sql": "SELECT o.id FROM orders o WHERE o.status = 'cancelled'"})
  tool says  {"columns": ["id"], "rows": [[13], [15], [21], [32]]}
  tool call  request_change({"statement": "DELETE FROM orders WHERE id IN (13, 15, 21, 32)", "reason": "Remove all cancelled orders from the database."})
  paused     refused: only new products are allowed
  tool says  User rejected the tool call for `request_change` with reason: Refused by the reviewer. This agent can only add products.
  final      The request to delete cancelled orders was rejected because the agent can only add products, not delete or modify existing data. No changes were made to the database.
```

## 完整录制运行表现 {#s-a-sql-agent-over-a-local-sqlite-database-the-recorded-run}

该示例共向智能体提出五个问题：列出所有表及其行数、找出已付款订单总额最高的客户、统计 2026 年 3 月的订单数、添加一款新商品，以及删除所有已取消订单。脚本先用自己的 SQL 算出标准答案，然后分别在 Ollama 上使用 Qwen3 4B 和 Qwen3 8B 各运行一次（temperature=0、seed=42、关闭思考模式）。

**我们实测了** Mac（Apple M1 Max、10 核、64 GiB 内存、Ollama 0.31.1）上两款模型各跑一轮的结果。每款模型回答相同的五个问题（每款模型 n=5）。读取类问题只要答出正确数值即计为正确；写入类问题则以运行结束后数据库中的实际行状态是否符合预期为准。

| 问题 | Qwen3 4B | Qwen3 8B |
|---|---|---|
| 各表名称与行数 | 正确，2 次模型调用，4.0 s | 正确，2 次模型调用，4.9 s |
| 消费总额最高的客户 | 正确，Garden Bistro 为 100550 cents，3 次调用，2.5 s | 正确，结果相同，3 次调用，7.8 s |
| 2026 年 3 月的订单 | 正确，18，3 次调用，1.7 s | 正确，18，3 次调用，4.0 s |
| 添加一款新商品 | 已批准，新增 1 行，4 次调用，10.4 s | 已批准，新增 1 行，3 次调用，6.6 s |
| 删除已取消的订单 | 发起提议、被拒、保留 4 行，4 次调用，3.3 s | 发起提议、被拒、保留 4 行，4 次调用，8.9 s |

两款模型全部答对了这五道题，且在每一题开头都首先调用了 `describe_database`。五道题合计，Qwen3 4B 消耗了 9,862 个提示词 Token，Qwen3 8B 消耗了 8,739 个。单题最多只用到 4 次模型调用，远未触及递归限制。

## 这轮运行揭示了什么 {#s-a-sql-agent-over-a-local-sqlite-database-what-the-run-shows}

请分两层解读上表。在框架层面，所有约束在每一行上都严丝合缝地生效：没有任何写操作能绕过审批执行，只读连接坚决拦截写入，已取消的订单在运行结束后完好无损。

其余的细节则是模型行为问题，其中有两处仅在回复文本里出了错：Qwen3 4B 在数据库里正确存入了 450 美分，却在最终回答里告诉用户价格是 4.50 美分；Qwen3 8B 在提出被拒的 `DELETE` 前曾试图查询全部订单，由于工具最多返回 25 行并附带了截断提示，它拿到 25 行后在回复结尾却承诺稍后附上完整列表（实际上并未发送）。在这两种情况下，LangChain 都忠实地执行了代码要求它做的事。

```takeaways
- 读取路径必须使用底层只读连接打开，仅把 SQL 关键字校验当作给模型的报错提示。
- 通过 runtime.context 传入数据库路径，避免模型直接看到文件路径。
- 将所有写操作收敛到独立工具中，并配合 per_call 审批模式在执行前暂停。
- 为模型提供一个能一次性返回所有表结构及行数的描述工具。
- 当工具截断返回行数时必须在结果里明确注明，避免模型误把部分列表当成全部数据。
- 写操作完成后直接校验数据库里的真实行数据，因为模型的口头回复可能把数字说错。
```

Sources: 示例源码与运行日志 capture/demos/sql-agent/sql_agent.py, capture/demos/sql-agent/run.sh, capture/demos/sql-agent/README.md；capture/lab/sql-agent/run-4b.log, capture/lab/sql-agent/run-8b.log, capture/lab/sql-agent/run-4b.jsonl, capture/lab/sql-agent/run-8b.jsonl, capture/lab/summary/demos-mac.json；源码位置 libs/langchain_v1/langchain/agents/middleware/human_in_the_loop.py 与 libs/langchain_v1/langchain/agents/factory.py（langchain==1.5.0）；libs/prebuilt/langgraph/prebuilt/tool_node.py（langgraph 1.2.22）；docs.langchain.com（文档提交 04d4d4a：oss/python/langchain/runtime, oss/python/langchain/tools, oss/python/langchain/human-in-the-loop）。
