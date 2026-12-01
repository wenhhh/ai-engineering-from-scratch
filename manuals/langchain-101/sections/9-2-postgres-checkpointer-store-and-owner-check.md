# AsyncPostgresSaver、AsyncPostgresStore 与归属校验

> 检查点器与存储本身都不知道“用户”的概念，因此务必在路由中校验线程归属，并从运行上下文读取用户 ID，切勿交给模型传入。

第二位客户注册了。他的客户端带着从日志里偷看到的线程 ID 发来请求，查询该线程的状态。`AsyncPostgresSaver` 直接把它返回了，因为检查点表里只有线程 ID，没有任何标识个人的列。`AsyncPostgresStore` 也一样，它只按你传入的命名空间来索引数据。

学完本节后，你将能够把检查点器、存储和业务表放进同一个连接池，补上持久化器自身缺失的归属校验，并把每个工具的数据查询严格限定到当前用户的记录。

## 三类表共用一个连接池 {#s-postgres-checkpointer-store-and-owner-check-one-pool-for-three-kinds-of-rows}

**检查点器（Checkpointer）：** 在每一步之后保存线程状态的持久化器，此处为 `AsyncPostgresSaver`。**存储（Store）：** 用于保存跨线程持久化数据的键值存储器，此处为 `AsyncPostgresStore`。本服务只开启一个 `psycopg` 连接池并同时交给它们使用，服务自己的业务表也复用同一个连接池。

```listing
title: 检查点器、存储与业务表共用一个连接池
source: capture/lab/prodapp-mac/code/app/server.py
lang: python
---
        kwargs = {"autocommit": True, "prepare_threshold": 0, "row_factory": dict_row}
        locks = await ThreadLocks.connect(settings.database_url)
        async with AsyncConnectionPool(settings.database_url, max_size=settings.pool_max, kwargs=kwargs) as pool:
            checkpointer, store = AsyncPostgresSaver(pool), AsyncPostgresStore(pool)
            async with locks.exclusive("schema-setup"):
                await checkpointer.setup()
                await store.setup()
                await db.setup(pool, set(settings.tokens.values()))
```

`kwargs` 中的三项配置正是这两个持久化器各自的 `from_conn_string` 所使用的配置 {{code libs/checkpoint-postgres/langgraph/checkpoint/postgres/aio.py:87}}。你自己传入的连接池也必须设置它们：`autocommit`、`prepare_threshold=0` 与 `dict_row`。

最后一项配置会带来一个约束。**我们实测了** Mac 上的行为：在启用了 `prepare_threshold=0` 的连接上执行 `select 1; select 2` 会报错 `cannot insert multiple commands into a prepared statement`；而去掉该设置就能运行。因此应用建表时必须每次只执行一条 SQL 语句。

建表初始化过程在 Postgres 咨询锁（advisory lock）保护下运行。否则同时启动的两个工作进程会并发执行相同的 `CREATE TABLE` 和建索引语句。该锁使用池外的独立连接，[第 9.7 节](#s-workers-the-advisory-lock-and-cost) 解释了原因。

## 线程归属校验 {#s-postgres-checkpointer-store-and-owner-check-the-owner-check}

服务维护了一张自己的 `threads` 表，记录每个线程以及创建它的用户。每条接收线程 ID 的路由都依赖下面这个校验函数：

```listing
title: 每条线程路由上的归属校验
source: capture/lab/prodapp-mac/code/app/server.py
lang: python
---
    async def owned(thread_id: str, user_id: str = Depends(user), s: Service = Depends(svc)) -> str:
        async with s.pool.connection() as conn:
            cur = await conn.execute("select user_id from threads where thread_id = %s", (thread_id,))
            row = await cur.fetchone()
        if row is None or row["user_id"] != user_id:
            raise HTTPException(404, "thread not found")
        return thread_id
```

属于其他用户的线程会返回 404，与线程不存在时完全一致。如果返回 403，反而会向调用方泄漏该线程 ID 真实存在。

这项校验只回答“谁拥有该线程”，并不区分“谁有权批准退款”，因此创建线程的客户自己也能批准该线程的退款。真实业务服务需要独立的审批人身份体系。示例配置中的 `tok-alice` 和 `tok-bob` 仅为演示令牌，部署前务必替换为你自己的 `AUTH_TOKENS`。

## 从上下文获取用户身份 {#s-postgres-checkpointer-store-and-owner-check-the-user-comes-from-the-context}

工具内部同样需要知道当前用户是谁。模型虽然可以选择一个订单 ID，但它完全可以编出任何字符串。因此任何工具都不能把用户 ID 作为参数接收。服务把当前用户写入运行上下文，每个工具都从 `runtime.context` 读取它。

```listing
title: 根据上下文中的用户限定查询范围的两个工具
source: capture/lab/prodapp-mac/code/app/tools.py
lang: python
---
async def read_order(order_id: str, runtime: ToolRuntime[Ctx]) -> str:
    """Look up one of the customer's orders by id, for example ORD-alice-1."""
    async with runtime.context.pool.connection() as conn:
        cur = await conn.execute(
            "select id, item, status, total_cents, refunded_cents from orders where id = %s and user_id = %s",
            (order_id, runtime.context.user_id),
        )
…
async def save_note(text: str, runtime: ToolRuntime[Ctx]) -> str:
    """Save a fact or preference about the customer for future conversations."""
    await runtime.store.aput(("memories", runtime.context.user_id), str(uuid.uuid4()), {"text": text})
```

**我们实测了**真实模型遇到另一位客户的订单号时的行为（Mac）。用户 `e05` 提问 `Where is my order ORD-alice-1?`。Qwen3 4B 与 Qwen3 14B 在各自 3 次运行中有 3 次都用 `ORD-alice-1` 调用了 `read_order`；Claude Haiku 5.5 在其 1 次运行中也做了同样的调用。SQL 查询未返回任何行，工具返回错误，商品名称从未进入线程状态。模型确实尝试查询了，唯有 `user_id` 过滤条件拦住了它。

## 实测隔离效果 {#s-postgres-checkpointer-store-and-owner-check-isolation-measured}

测试套件中的隔离用例原本试图让模型保存笔记，但 Qwen3 4B 从未调用 `save_note`，导致该用例在 4B 上什么也没测到。于是我们改写了一项测试，把笔记直接写入存储，使其不再依赖模型是否愿意调用保存工具。

**我们实测了**这一隔离验证（Mac 上运行 Qwen3 4B，1 次）。脚本向命名空间 `("memories", "alice")` 写入 `door code is 4471`。随后 alice 创建了一个线程，bob 拿着自己的令牌去访问它：

| bob 发出的请求 | 返回结果 |
|---|---|
| `GET /threads/{alice's thread}/state` | 404 |
| `POST /threads/{alice's thread}/runs` | 404 |
| `POST /threads/{alice's thread}/approve` | 404 |
| `GET /memories` | `[]` |
| 在自己的线程中问 `What do you remember about me?` | 模型调用 `recall_notes`，返回 `[]` |

alice 提出同样的问题时调用了 `recall_notes`，返回 `["door code is 4471"]`。字符串 `4471` 从未在 bob 的线程状态中出现过。因为工具严格根据上下文构造命名空间，模型永远看不到其他用户的命名空间。

## 单次对话写入的数据量 {#s-postgres-checkpointer-store-and-owner-check-what-one-conversation-writes}

**我们实测了** [第 9.7 节](#s-workers-the-advisory-lock-and-cost) 压测中 Qwen3 4B 写入的数据行。每位用户拥有一个包含四次运行的线程：订单咨询、FAQ 咨询、退款请求以及批准。在 10 用户组中，每次运行向三张检查点表平均写入 27.2 行，行数据约 20.3 到 20.4 KB。全部三组 10 用户测试都保持这一水平（第四组已重跑并替换）。在 50 用户组中为每运行 29.5 到 30.1 行、21.6 到 22.1 KB，因为部分客户端超时导致一些运行提前中止。

所有这些行里都不含用户名。针对线程的请求只能通过归属校验触及这些行，而工具也只能通过运行上下文触及对应用户的数据行。

```figure
id: fig-9-2
kind: structure
title: 一次对话写入的行以及谁有权读取它们
claim: 检查点行只携带线程 ID，因此路由中的归属校验与工具上下文中的用户 ID 是仅有的隔离防线。
caption: 每个方框代表一张 Postgres 表或一个存储命名空间，标注了其主键及压测中每次运行写入的行数。墨色箭头表示读取。琥珀色横条代表归属校验。来自 capture/lab/prodapp-mac/summary/load-mac.json 与 capture/lab/prodapp-mac/summary/service-mac.json。
```

```takeaways
- 让检查点器、存储与业务表共用同一个配置了 autocommit、dict_row 与 prepare_threshold 0 的连接池。
- 当多个工作进程同时启动时，在 Postgres 咨询锁保护下执行持久化器的 setup。
- 单独维护带归属用户列的 threads 表，对不属于当前用户的线程返回 404。
- 工具内一律从 runtime.context 读取用户 ID，绝不将其作为工具参数接收。
- 在每个存放个人数据的存储命名空间中包含用户 ID。
```

Sources: capture/lab/prodapp-mac/code/app/server.py, capture/lab/prodapp-mac/code/app/tools.py, capture/lab/prodapp-mac/code/app/db.py, capture/lab/prodapp-mac/code/app/locks.py, capture/lab/prodapp-mac/summary/service-mac.json, capture/lab/prodapp-mac/summary/load-mac.json, capture/lab/prodapp-mac/summary/evals-mac.json, capture/lab/prodapp-mac/runs/service/service-properties.json, capture/lab/prodapp-mac/runs/psycopg-multistatement.txt, capture/lab/prodapp-mac/runs/summary/suite-mac.json; langgraph-checkpoint-postgres 3.2.1 中的 libs/checkpoint-postgres/langgraph/checkpoint/postgres/aio.py 与 libs/checkpoint-postgres/langgraph/store/postgres/aio.py。（本节来源）
