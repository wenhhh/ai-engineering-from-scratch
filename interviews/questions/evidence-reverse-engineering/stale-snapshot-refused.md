---
id: stale-snapshot-refused
title: 工具升级与函数重命名后快照被拒
card: evidence-reverse-engineering
kind: debug
level: 2
roles: [agentic-ai-engineer, ai-evaluation-reliability-engineer, ai-data-engineer]
rounds: [debugging, system-design]
tags: [reverse-engineering, cache, snapshot, analysis-profile, invalidation]
minutes: 8
lessons: [phases/13-tools-and-protocols/35-evidence-confidence-and-unknowns]
manuals: [reverse-engineering-101#s-snapshots-and-the-answer-cache]
practice: []
cheatsheet: [reverse-engineering]
related: [evidence-reverse-engineering/evidence-id-excludes-the-path]
updated: 2026-11-03
---

在一次逆向分析工具版本升级之后，携带先前已保存的快照文件调用 `open_binary` 时返回了 `profile_mismatch`，尽管目标文件的 SHA-256 与分析提供方都没有变化。当天上午同事还重命名了一个函数，随后带快照路径调用 `close_binary` 时报错「Analysis snapshots are unavailable because analysis metadata may have changed」。请解释这两次拒绝的原因，并说明快照究竟是什么、又不是什么。

## Short answer

在只读分析数据库中所使用的缓存键由固定的前缀字符串 `query_` 加上目标身份、绑定信息、操作名和参数的 SHA-256 组成，其中绑定信息包含对 25 个参数版本字符串计算的分析配置摘要；工具升级改动了其中两个版本号，导致配置摘要发生变化，没有任何旧缓存条目能匹配，因此导入阶段直接报 `profile_mismatch`。重命名属于变更调用，会话会在派发调用之前就清空缓存并置位脏标记，即使该调用返回失败也不例外，因为失败响应无法证明写入从未触达后端分析引擎，所以导出快照被拒绝；脱困方法是先导出证据包、不带快照关闭会话，然后重新打开目标。快照只是存有历史精确问答及其证据包的缓存文件，而不是保存下来的分析引擎数据库。

## Full answer

### 被称作快照的三样不同事物

目标快照（Target snapshot）是启动器以只读方式导入并在关闭时删除的私有副本；分析过程不会跨会话保留，每次新会话都会重新导入目标文件。内存分析快照缓存最多为一个目标身份保存 10,000 条记录。而快照文件则是 `close_binary` 写出、`open_binary` 读回的文件，包含目标身份、引擎绑定信息、缓存条目以及当前会话的证据包。只有满足条件的精确查询才能复用缓存结果，任何新查询或实时查询依然会拉起分析引擎。

### 什么查询符合条件，命中长什么样

当一次调用的操作不是有状态的、明确指定了隐含的文档或地址、未声明任何产物变更且携带 `snapshot` 缓存策略时，才符合缓存条件。命中时无需触碰后端引擎即可直接返回，并在记录中追加一条局限性说明：「Loaded from a local REA analysis snapshot; this call did not re-run the provider.」。重放的记录会重新绑定到当前打开目标的路径，同时保持其 `evidence_id` 不变，因为文件路径本来就不在哈希之内。课程中的实测数据清楚展示了这一点：首次查询因触发全新导入耗时 8.6 s，针对同一快照发起的不同查询因未命中耗时 8.5 s，而重复同一查询仅耗时 2.1 s 并返回了连 ID 都完全一致的记录。

### 加载快照时的全量校验

加载时所有条目必须按规范 ID 排序，每条查询 ID 都会重算并必须吻合，不得出现重复 ID，且每条缓存条目都必须在证据包中拥有相同分析配置与结果的对应证据记录。只要证据包里混入了一条属于其他目标的记录，整个快照文件都会被拒绝。写入过程采用原子写且仅限所有者访问。

### 为什么失效顺序至关重要

当前版本采用先失效缓存再调用分析提供方的顺序；更早的版本则在调用成功之后才清理缓存。文档明确规定了这一原则：元数据写操作即使在返回失败时也必须清空活跃会话的缓存，因为后端提供方完全可能已经实际应用了这次写入。

## Follow-ups

- **Level 2:** 你缓存了某个函数的 `analyze_function` 结果，随后查询另一个函数，为什么没有命中？ Expected: 因为调用参数是缓存键的一部分，只有完全相同的问题才能触发重放。
- **Level 3:** 为什么不在变更调用返回成功之后再让缓存失效？ Expected: 失败响应无法证明后端已经回滚，若失败后仍保留缓存，就可能继续重放基于已变更数据库的过期答案。
- **Level 3:** 读者如何区分一条记录是快照重放的还是新鲜分析出来的？ Expected: 通过记录中追加的局限性说明，该说明明确写明本次调用并未重新运行分析提供方。
- **Level 4:** 升级被拒之后正确的处理动作是什么？ Expected: 在新的分析配置下重新运行分析，同时将旧证据包作为旧契约下的历史证据保留；绝不能篡改配置摘要来强行匹配。

## Wrong answers

- "快照就是一个保存下来的分析项目，直接重新打开就行。" 它只存着过去问答的结果，底层的工程项目在关闭会话时就已经被删除了。
- "修改一下分析配置摘要让旧条目强行匹配。" 配置摘要标明了产出这批答案所依据的工具契约；强行匹配相当于拿旧契约下的结果冒充新契约。
- "重命名只是元数据操作，因此已缓存的答案依然有效。" 重命名属于变更调用；派发前就会清空缓存并禁止后续导出快照。

## Taught in

[快照与答案缓存章节](../../../manuals/reverse-engineering-101/sections/5-3-snapshots-and-the-answer-cache.md)给出了缓存键构成、命中条件与失效顺序，而[证据课程](../../../phases/13-tools-and-protocols/35-evidence-confidence-and-unknowns/)亲手构建了同一套缓存并拒绝了版本号递增的配置。
