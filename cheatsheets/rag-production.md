---
id: rag-production
title: 生产级 RAG 聊天机器人与时效性
code: PC
subtitle: 过滤、融合、缓存、防护并附引用。保持索引新鲜并评估每次排序变更。
hue: 160
sources: phases/19-capstone-projects/02-rag-over-codebase, phases/19-capstone-projects/08-production-rag-chatbot, projects/doc-qa-with-citations, projects/rag-freshness-pipeline, projects/semantic-notes-search, projects/retrieval-evaluation-lab
source_hash: ce31382d60cbd54a
---

## 单轮合规对话流程
type: architecture
from: phases/19-capstone-projects/08-production-rag-chatbot/code/main.py, phases/19-capstone-projects/08-production-rag-chatbot/docs/en.md

```arch
node | q | 1,1 | 查询 | 角色 + 辖区 | client
node | guard | 2,1 | 输入防护 | BLOCKED_PATTERNS | process
node | filter | 3,1 | 权限过滤 | 角色或公开、标签匹配 | process
node | fuse | 4,1 | 混合检索 | 稠密 + BM25，RRF 60 | store
node | layout | 4,2 | PromptLayout | 系统、策略、上下文 | process
node | cache | 3,2 | PromptCache | cache_key 命中与否 | store
node | synth | 2,2 | 生成回答 | 带引用或表明存疑 | model
node | scrub | 1,2 | PII 脱敏 | 隐藏邮箱与 SSN | process
edge | q | guard |
edge | guard | filter | 通过
edge | filter | fuse | 有权访问
edge | fuse | layout | top 3
edge | layout | cache | sha256 前缀
edge | cache | synth |
edge | synth | scrub | 回答
```

## 运行、评分与检查
type: command-table
span: 2
from: projects/doc-qa-with-citations/README.md, projects/rag-freshness-pipeline/README.md, projects/semantic-notes-search/README.md, projects/retrieval-evaluation-lab/README.md, phases/19-capstone-projects/02-rag-over-codebase/code/main.py, phases/19-capstone-projects/02-rag-over-codebase/code/ts/README.md

| 命令 | 作用 |
|---|---|
| `python3 scripts/project_test.py <project> --init learning-artifacts/<project>` | 初始化工作区；初始模板会故意失败 |
| `python3 scripts/project_test.py <project> --stage 1 --path learning-artifacts/<project>` | 对代码的指定阶段进行评分 |
| `python3 scripts/project_test.py <project> --all --solution --strict` | 校验参考解答 |
| `python3 cli.py samples/docs "When does cache expire?" --output answer.json --html answer.html` | 生成 JSON 与 HTML 引用回执 |
| `cli.py query orchard-index.json tokens --now 210 --max-age 60` | 查询时效性快照 |
| `cli.py <notes> "release replicas" --aliases <aliases.json> --out matches.json` | 检索 Markdown 笔记目录 |
| `cli.py <baseline> <candidate> <judgments> --out retrieval-diff.json` | 逐查询对比两套排序运行结果 |
| `python main.py` | 离线运行综合项目脚手架 |

## 缓存感知的对话轮次
type: annotated-code
lang: python
from: phases/19-capstone-projects/08-production-rag-chatbot/code/main.py

```python
ok, reason = llama_guard_input(query)          # 先匹配正则拦截列表
hits = retrieve(query, role, jurisdiction, corpus, k=3)
context = [f"[{c.anchor()}] {c.text}" for c, _ in hits]
layout = PromptLayout(system=SYSTEM_PROMPT,   # 系统前缀非常稳定
    policy=f"role={role} jurisdiction={jurisdiction}",
    context=context, question=query)          # 用户问题不参与缓存
cache_hit = cache.check(layout.cache_key())   # 前缀 sha256 的 16 位十六进制
answer = presidio_scrub(answer)               # 脱敏 [email] 与 [ssn]
cache.hit_rate()                              # hits / (hits + misses)
```

## 代码库混合检索
type: annotated-code
lang: python
from: phases/19-capstone-projects/02-rag-over-codebase/code/main.py

```python
tokens = (tokenize(chunk.symbol) * 4 +        # 符号名权重 4
          tokenize(chunk.summary) * 2 +       # 摘要权重 2
          tokenize(chunk.body))               # 正文权重 1
dense_hits = dense.search(query, k=10)
sparse_hits = bm25.search(query, k=10)
fused = rrf(dense_hits, sparse_hits)          # k_rrf: int = 60
top = rerank(query, fused, top_k=5)           # 符号 0.3，摘要 0.1
citations = [c.anchor() for c, _ in top]      # repo/path:start-end
```

## 项目核心函数
type: task-table
from: projects/doc-qa-with-citations/API.md, projects/doc-qa-with-citations/solution, projects/rag-freshness-pipeline/solution, projects/semantic-notes-search/solution/main.py, projects/retrieval-evaluation-lab/solution/main.py

| 任务 | 代码 |
|---|---|
| 加载带 SHA-256 的文本 | `load_documents(root)` |
| 记录偏移量切分 | `chunk_document(doc, size=200, overlap=30)` |
| 校验模型引用答案 | `answer(question, chunks, model)` |
| 计算索引变更计划 | `diff(previous, incoming)` |
| 提交新快照版本 | `commit(path, documents, expected_version)` |
| 过滤过期证据 | `retrieve(documents, query, now, max_age=3600, k=3)` |
| 构建 TF-IDF 索引 | `build_index(documents, aliases=None)` |
| 对比两套检索系统 | `compare_systems(systems, judgments, k)` |

## 时效性入库与查询
type: flow
from: projects/rag-freshness-pipeline/solution, projects/rag-freshness-pipeline/README.md

1. **normalize**: 做 NFC 规范化、CRLF 转 LF、去首尾空白，再计算正文 SHA-256。
2. **diff**: 新增文档 ID 归入 `insert`。
3. **diff**: 哈希变化归入 `update`；仅 `updated` 时间戳变化归入 `refresh`。
4. **diff**: 完整语料中不再存在的 ID 归入 `delete`。
5. **commit**: 加 flock 锁、校验 `expected_version`、写临时文件、fsync 并 `os.replace`。
6. **retrieve**: 文档年龄小于 0 或大于 `max_age` 时跳过。
7. **retrieve**: 得分等于命中词数除以查询词数，按得分、年龄与 ID 排序。

## 项目输入、输出与检查对比
type: comparison
from: projects/doc-qa-with-citations/README.md, projects/doc-qa-with-citations/solution/cli.py, projects/rag-freshness-pipeline/README.md, projects/rag-freshness-pipeline/solution/cli.py, projects/semantic-notes-search/README.md, projects/semantic-notes-search/solution/cli.py, projects/retrieval-evaluation-lab/README.md, projects/retrieval-evaluation-lab/solution/cli.py

| 维度 | 文档问答 | 时效性流水线 | 笔记搜索 | 检索评测实验室 |
|---|---|---|---|---|
| 构建目标 | 引用回执 | 新鲜快照索引 | 词法 TF-IDF 搜索 | 回归差异报告 |
| 输入 | `.txt` 目录 | 全量语料 JSON | `.md` 目录 | 3 个 JSON 文件 |
| 输出 | answer.json, answer.html | 快照与变更集 | matches.json | retrieval-diff.json |
| 核心字段 | start, end, sha256 | version, age, hash | score, matched | delta_ndcg |
| 状态 | answered, abstained | insert 到 delete | 前 k 条匹配 | 回归计数 |
| 保护检查 | needs_review | 过期版本错误 | k 必须为正数 | `--fail-on-regression` |

## 默认值与关键数字
type: defaults
from: projects/doc-qa-with-citations/API.md, projects/rag-freshness-pipeline/solution/cli.py, projects/semantic-notes-search/solution/cli.py, projects/retrieval-evaluation-lab/solution/main.py, phases/19-capstone-projects/08-production-rag-chatbot/docs/en.md, phases/19-capstone-projects/02-rag-over-codebase/docs/en.md

| 参数 | 默认值 | 说明 |
|---|---|---|
| 文档问答切分 `size` | 200 | `overlap` 为 30 |
| `--max-age` | 3600 | 超龄证据会被跳过 |
| `--k` | 3 | 时效性、笔记与评测 CLI 共用 |
| 笔记大小上限 | 100 KB | 超出大小限制会报错 |
| 相关性分级 | 0..3 | 仅限整数 |
| 重排候选池 | top-20 | 前 5 项送入生成阶段 |
| 缓存命中目标 | 60-80% | 稳定前缀优先放前面 |
| 漂移告警阈值 | 5% | 每周检索质量下跌幅度 |

## 故障排查
type: troubleshooting
from: projects/doc-qa-with-citations/solution, projects/doc-qa-with-citations/README.md, projects/rag-freshness-pipeline/solution, projects/rag-freshness-pipeline/README.md, projects/semantic-notes-search/solution/cli.py, phases/19-capstone-projects/08-production-rag-chatbot/docs/en.md, phases/19-capstone-projects/02-rag-over-codebase/docs/en.md

| 现象 | 原因 | 修复方式 |
|---|---|---|
| `"unsupported model answer"` | 原文引用不在所指块内 | 返回精确偏移区间及对应块 ID |
| `state` 为 needs_review | 引用句不含查询词项 | 人工判定相关性 |
| `state` 为 abstained | 未检索到任何文本块 | 对离题查询属于预期行为 |
| `"stale index version"` | 其他写入者先一步提交 | 重新读取快照并传入最新版本 |
| `"duplicate document id"` | 传入文档中存在重复 ID | 确保所有文档 ID 唯一 |
| 已编辑策略仍被旧内容引用 | 索引更新滞后于源文档 | 重新摄取完整语料快照 |
| `"symlink notes are not supported"` | 笔记是符号链接 | 在目录中使用普通文件 |
| 生成代码污染检索结果 | 语料包含大量样板代码 | 标记为 `"generated"` 并降权 |

## 代码中的排序指标
type: concepts
from: projects/retrieval-evaluation-lab/solution/main.py, projects/semantic-notes-search/solution/main.py, projects/doc-qa-with-citations/solution/retrieval.py

- **Precision@k**: 前 k 项中的相关命中数除以 k。
- **Recall@k**: 相关命中数除以全部评分大于 0 的文档数。
- **RR**: 首个相关文档排名倒数（1 / rank），未命中则为 0。
- **nDCG**: 以 `2 ** grade - 1` 为增益的 DCG 除以理想 IDCG。
- **Unjudged**: 前 k 项中未标注的文档，默认记零增益。
- **笔记搜索 IDF**: `math.log((1 + len(terms)) / (1 + count)) + 1`。
- **文档问答得分**: 对 `(1 + math.log(bag[t]))` 乘以 IDF 项求和。

## 常见问题
type: qa
from: phases/19-capstone-projects/08-production-rag-chatbot/docs/en.md, phases/19-capstone-projects/02-rag-over-codebase/docs/en.md, projects/doc-qa-with-citations/README.md, projects/rag-freshness-pipeline/README.md

- **为何先按角色过滤?** 访问控制策略必须在任何打分前生效。
- **为何把问题放在提示词最后?** 系统提示与上下文构成可复用的缓存前缀。
- **重索引会更新哪些部分?** 仅更新文本有变化的块；仅在导入关系变更时更新图边。
- **有效引用就能证明答案正确吗?** 不能。引用依然可能不相关或已过时。
- **refresh 等同于重写文档吗?** 不是。内容不变而时间更新时只更新时间戳。

## 实用技巧
type: tips
from: phases/19-capstone-projects/08-production-rag-chatbot/docs/en.md, phases/19-capstone-projects/02-rag-over-codebase/docs/en.md

- 标注 100 道跨仓库问题并给出精确的 `file:line` 标准答案。
- 维护 200 条问答黄金集和 50 条对抗性提示词。
- 拒绝对缺乏 `(repo/path:start-end)` 锚点的结论放行。
- 确保 50 个文件的推送变更可在 60 秒内完成重索引。
