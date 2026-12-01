# Evidence: cheatsheets/rag-production.md

缩写: L02 = phases/19-capstone-projects/02-rag-over-codebase, L08 = phases/19-capstone-projects/08-production-rag-chatbot, DQ = projects/doc-qa-with-citations, RF = projects/rag-freshness-pipeline, SN = projects/semantic-notes-search, RE = projects/retrieval-evaluation-lab. c = code/main.py, d = docs/en.md, s = solution.

## 架构：单轮合规对话流程（8 个节点）
- 带角色与辖区的查询: L08/c:179-180, L08/d:39
- 基于 BLOCKED_PATTERNS 的输入防护: L08/c:154-165, 181-183
- 权限过滤（角色或 public、辖区或 any）: L08/c:82-85
- 混合检索（稠密 + BM25，RRF 60）: L08/c:88-95
- 取前 3 项写入上下文: L08/c:185-186
- PromptLayout（系统、策略、上下文）: L08/c:108-123, 188-193
- PromptCache（cache_key sha256 前缀）: L08/c:125-127, 130-143, 194
- 生成回答（引用或表明存疑）: L08/c:197-202, 103-104
- PII 脱敏邮箱与 SSN: L08/c:168-172, 204

## 运行、评分与检查（command-table，8 项）
- --init learning-artifacts，初始模板失败: DQ/README.md:9, 12
- --stage 1 --path: SN/README.md:15, RF/README.md:15
- --all --solution --strict: DQ/README.md:31, RF/README.md:42
- cli.py samples/docs "When does cache expire?" --output answer.json --html answer.html: DQ/README.md:21, 33
- cli.py query orchard-index.json tokens --now 210 --max-age 60: RF/README.md:32
- notes CLI 使用 "release replicas" --aliases --out matches.json: SN/README.md:30
- baseline candidate judgments --out retrieval-diff.json: RE/README.md:30
- python main.py: L02/c:10

## 缓存感知的对话轮次（annotated-code，9 行）
- llama_guard_input: L08/c:181
- retrieve(..., k=3): L08/c:185
- 上下文锚点格式: L08/c:186
- PromptLayout 字段与策略字符串（稳定性注释见 L08/c:114-118）: L08/c:188-193
- cache.check(layout.cache_key()) 与 sha256 hexdigest()[:16]: L08/c:194, 127
- presidio_scrub 脱敏 [email] 与 [ssn]: L08/c:170-171, 204
- hit_rate hits / total: L08/c:145-147

## 代码库混合检索（annotated-code，8 行）
- 字段权重 symbol x4、summary x2、body x1: L02/c:114-117
- dense.search k=10 与 bm25.search k=10: L02/c:184-185
- rrf 与 k_rrf: int = 60: L02/c:149-150, 186
- rerank top_k=5，symbol 0.3，summary 0.1: L02/c:167-174, 187
- 引用锚点 repo/path:start-end: L02/c:35-36, 188

## 项目核心函数（task-table，8 项）
- load_documents(root) 计算 sha256: DQ/API.md:23, DQ/s/documents.py:12-29
- chunk_document(doc, size=200, overlap=30): DQ/API.md:24
- answer(question, chunks, model): DQ/API.md:17
- diff(previous, incoming): RF/s/changes.py:11
- commit(path, documents, expected_version): RF/s/snapshot.py:27
- retrieve(documents, query, now, max_age=3600, k=3): RF/s/retrieve.py:11
- build_index(documents, aliases=None): SN/s/main.py:20
- compare_systems(systems, judgments, k): RE/s/main.py:49

## 时效性入库与查询（flow，7 步）
1. NFC、CRLF 转 LF、去空白、sha256: RF/s/fingerprint.py:17, 24
2. 新增 id 归入 insert: RF/s/changes.py:28-31
3. 哈希变更归 update，仅 updated 更新归 refresh: RF/s/changes.py:32-35, RF/README.md:5
4. 缺失 id 归入 delete（全量语料说明见 RF/README.md:39）: RF/s/changes.py:22
5. flock、版本比较、mkstemp、fsync、os.replace: RF/s/snapshot.py:31-43
6. age < 0 或 age > max_age 跳过: RF/s/retrieve.py:17-19
7. 得分 len(found)/len(terms)，按 score、age、id 排序: RF/s/retrieve.py:24, 29

## 项目输入、输出与检查对比（comparison，6 行）
- 构建目标: DQ/README.md:3, RF/README.md:3, SN/README.md:37, RE/README.md:3
- 输入格式: DQ/s/documents.py:17 (.txt), RF/README.md:39, SN/s/cli.py:13 (.md), RE/s/cli.py:34
- 输出产物: DQ/s/cli.py:76-77, RF/s/cli.py:14-19, SN/README.md:30, RE/README.md:30
- 核心字段: DQ/s/answer.py:36-38, DQ/s/cli.py:62, RF/s/retrieve.py:23-27, RF/s/cli.py:17, SN/s/main.py:59-63, RE/s/cli.py:15
- 状态流转: DQ/s/answer.py:13, 41, RF/s/changes.py:19-23, SN/s/main.py:65, RE/s/cli.py:27
- 保护检查: DQ/s/cli.py:58-59, RF/s/snapshot.py:34, SN/s/main.py:41-42, RE/README.md:37

## 默认值与关键数字（defaults，8 项）
- size 200 与 overlap 30: DQ/API.md:24
- --max-age 3600: RF/s/cli.py:46
- --k 3: RF/s/cli.py:47, SN/s/cli.py:33, RE/s/cli.py:36
- 100 KB 上限: SN/s/cli.py:16-17
- 分级 0..3: RE/s/main.py:13-17
- top-20 送入重排，top-5 送入生成: L08/d:81
- 60-80% 缓存命中率: L08/d:83
- 5% 质量漂移告警: L08/d:91

## 故障排查（troubleshooting，8 项）
- unsupported model answer 报错: DQ/s/answer.py:28-30
- needs_review 与无有效查询词需人工判别: DQ/s/cli.py:56-59
- 无块时返回 abstained（例如 zebras）: DQ/s/answer.py:12-13, DQ/README.md:38
- stale index version 报错: RF/s/snapshot.py:33-34, RF/s/cli.py:13
- duplicate document id 报错: RF/s/changes.py:15-16
- 索引滞后源文档（L08/d:15）与全量语料要求: RF/README.md:39
- symlink notes are not supported 报错: SN/s/cli.py:14-15
- 标记 generated 并降权: L02/d:121

## 代码中的排序指标（concepts，7 项）
- precision hits / k: RE/s/main.py:24-25
- recall 统计评分大于 0 文档: RE/s/main.py:23, 25
- rr 首个相关项 1/(i+1) 否则 0.0: RE/s/main.py:30-33
- dcg 增益 2 ** grade - 1 比理想值: RE/s/main.py:34-46
- unjudged 计数记零增益: RE/s/main.py:58, RE/README.md:37
- 笔记搜索 idf 公式: SN/s/main.py:28
- 文档问答得分 (1 + math.log(bag[t])): DQ/s/retrieval.py:21-25

## 常见问题（qa，5 项）
- 访问控制策略优先: L08/c:82, L08/d:81
- 稳定前缀与非缓存后缀: L08/d:23, 83
- 仅重嵌文本变更块，导入变化时改边: L02/d:23, 85
- 有效引用仍可能无关或过时: DQ/README.md:46
- refresh 并非文档重写: RF/README.md:5

## 实用技巧（tips，4 项）
- 100 道跨仓库问题配标准 file:line: L02/d:87
- 200 条问答黄金集与 50 条对抗提示: L08/d:86, 89
- 拒绝缺乏 (repo/path:start-end) 锚点的结论: L02/d:83
- 50 个文件推送 60 秒内完成重索引: L02/d:85
