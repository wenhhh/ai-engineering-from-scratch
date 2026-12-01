---
id: ocr-documents
title: OCR 与文档理解
code: OD
subtitle: 训练 CTC OCR 模型、选择文档处理技术栈、用 MaxSim 检索页面并对照源码精确跨度审批提取字段。
hue: 165
sources: phases/04-computer-vision/19-ocr-document-understanding, phases/12-multimodal-ai/22-document-diagram-understanding, phases/12-multimodal-ai/23-colpali-vision-native-rag, phases/19-capstone-projects/04-multimodal-document-qa, projects/document-extraction-desk
source_hash: 31f050e1ba845909
---

## 经典 OCR 流水线
type: architecture
from: phases/04-computer-vision/19-ocr-document-understanding/docs/en.md

```arch
node | img | 1,1 | 图像 | | client
node | det | 2,1 | 文本检测 | DB, EAST, CRAFT | model
node | box | 3,1 | 边界框 | 词级或行级 | store
node | crop | 4,1 | 裁剪各区域 | 固定高度 | process
node | rec | 4,2 | 文本识别 | CRNN + CTC | model
node | txt | 3,2 | 文本字符串 | | store
node | lay | 2,2 | 版面排序 | 确定阅读顺序 | process
node | out | 1,2 | 顺读文本 | | client
edge | img | det |
edge | det | box |
edge | box | crop |
edge | crop | rec |
edge | rec | txt |
edge | txt | lay |
edge | lay | out |
```

## 代码中的核心任务
type: task-table
from: phases/04-computer-vision/19-ocr-document-understanding/docs/en.md, phases/04-computer-vision/19-ocr-document-understanding/code/main.py, phases/12-multimodal-ai/22-document-diagram-understanding/code/main.py, phases/12-multimodal-ai/23-colpali-vision-native-rag/code/main.py, phases/19-capstone-projects/04-multimodal-document-qa/code/main.py

| 任务 | 代码 |
|---|---|
| 计算 CTC 损失 | `ctc_loss(log_probs, targets, ...)` |
| 贪心解码 CTC 输出 | `greedy_ctc_decode(log_probs, blank=0)` |
| 文本行识别器 | `TinyCRNN(vocab_size=40, hidden=128, feat=32)` |
| 生产级 OCR 推理 | `PaddleOCR(lang="en").ocr(image_path)` |
| 构造 LayoutLMv3 输入 | `layoutlm_input(tokens)` |
| Donut 发票 JSON 模式 | `donut_schema("invoice")` |
| 按 MaxSim 检索 top-k 页 | `retrieve(query, pages, k=3)` |

## 使用 CTC 训练 CRNN
type: annotated-code
lang: python
from: phases/04-computer-vision/19-ocr-document-understanding/docs/en.md, phases/04-computer-vision/19-ocr-document-understanding/code/main.py

```python
vocab = ["_"] + list("0123456789abcdefghijklmnopqrstuvwxyz")  # 空白符置于索引 0
model = TinyCRNN(vocab_size=len(vocab))
opt = torch.optim.Adam(model.parameters(), lr=1e-3)
imgs, targets, target_lens = build_batch(strings, vocab)    # 图像高度固定为 32
log_probs = model(imgs)                                     # 形状为 (W', N, vocab)
input_lens = torch.full((8,), log_probs.size(0), dtype=torch.long)
loss = F.ctc_loss(log_probs, targets, input_lens, target_lens,
                  blank=0, reduction="mean", zero_infinity=True)
opt.zero_grad(); loss.backward(); opt.step()                # 200 步从约 3 降至约 0.2
```

## MaxSim 延迟交互评分
type: annotated-code
lang: python
from: phases/12-multimodal-ai/23-colpali-vision-native-rag/code/main.py, phases/19-capstone-projects/04-multimodal-document-qa/code/main.py

```python
def maxsim(query_tokens, patches):
    s = 0.0
    for q in query_tokens:                      # 每个查询词元对应一个向量
        best = max(cosine(q, p) for p in patches)  # 匹配度最高的页面图像块
        s += best                               # 对全部查询词元求和
    return s
scored = [(p.doc_id, maxsim(query.tokens, p.patches)) for p in pages]
scored.sort(key=lambda x: -x[1])                # 选出得分最高的 top-k 页
idx = build_index(prune=True)                   # 开启 DocPruner，保留 50% 图像块
hits = idx.retrieve(q, k=3)
```

## 常用命令
type: command-table
span: 2
from: projects/document-extraction-desk/README.md, projects/document-extraction-desk/solution/cli.py, phases/19-capstone-projects/04-multimodal-document-qa/code/ts/README.md, phases/19-capstone-projects/04-multimodal-document-qa/code/main.py

| 命令 | 作用 |
|---|---|
| `python3 cli.py sample.txt --schema schema.json --output output/review.html` | 生成 HTML 审阅台与配套 JSON 报告 |
| `--proposals <file>` | 加载外部 OCR 或模型提取的候选结果 |
| `--approve <file>` | 应用从 HTML 审阅台导出的审批决策 |
| `python3 scripts/project_test.py document-extraction-desk --all --solution --strict` | 严格评测参考实现 |
| `python main.py` | 运行综合项目 MaxSim 与 DocPruner 脚手架 |
| `npm start` | 执行一次查看器自检并以 0 退出 |
| `npm run serve` | 在 127.0.0.1 启动查看器 HTTP 服务 |

## 视觉优先文档问答流程
type: flow
from: phases/19-capstone-projects/04-multimodal-document-qa/docs/en.md

1. **摄取渲染**: 将每页 PDF 渲染为 1536x2048 PNG，保存 `{doc_id, page_num, image_path}`。
2. **页面嵌入**: 运行 ColQwen2.5-v0.2，每页生成约 2048 个 128 维图像块向量。
3. **块剪枝**: DocPruner 保留信号最强的半数图像块。
4. **查询检索**: 嵌入查询词元，计算 MaxSim 并返回 top-k 页面。
5. **答案合成**: 将查询与 top-5 页面图像交给 VLM，引用 (doc_id, page)。
6. **证据标注**: 在查看器中将引用的边界框叠加高亮渲染。
7. **OCR 回退**: 对公式密集页面回退运行 Nougat 或 dots.ocr。
8. **效果评估**: 对照先 OCR 后文本方案报告 ViDoRe v3 nDCG@5 与 M3DocVQA。

## 公式与量化指标
type: concepts
from: phases/04-computer-vision/19-ocr-document-understanding/docs/en.md, phases/12-multimodal-ai/23-colpali-vision-native-rag/docs/en.md

- **CTC 折叠**: 先合并连续重复字符再移除空白符，"h h h _ _ e e l l _ l l o _ _" 折叠为 "hello"。
- **CER**: 编辑距离除以参考文本长度；WER 同理但按词计算。
- **MaxSim**: 在查询词元 $q_i$ 与页面图像块 $p_j$ 上计算 $\sum_i \max_j \cos(q_i, p_j)$。
- **ColPali 存储**: 50 页 x 729 块 x 128 维 x 4 字节 = 约 18 MB 原始空间，8 倍 PQ 压缩后约 2.3 MB。
- **Text-RAG 存储**: 50 文本块 x 768 维 x 4 字节 = 约 150 kB；ColPali 原始约为其 120 倍，PQ 后约 15 倍。
- **ViDoRe 基准**: ColPali-v1 得分约 80% nDCG@5，Text-RAG 得分约 50-60%。

## 默认值与限制
type: defaults
from: phases/04-computer-vision/19-ocr-document-understanding/docs/en.md, phases/19-capstone-projects/04-multimodal-document-qa/docs/en.md, projects/document-extraction-desk/solution/main.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| CER 目标 | < 2% | 清晰扫描件上的字符错误率目标 |
| CRNN 输入高度 | 32 | CNN 将高度池化至 1，宽度对应时间步 |
| 页面渲染分辨率 | 180 DPI | 综合项目中 PyMuPDF 使用的 DPI |
| DocPruner | 50% | 精度损失低于 0.5% |
| 模式字段数 | 1 to 30 | 小写名称且标签必须唯一 |
| 文档体积上限 | 100000 | 最多允许的字符数 |
| 候选数上限 | 300 | 每次审阅最多允许的提案数 |

## 文档技术栈选型
type: concepts
from: phases/12-multimodal-ai/22-document-diagram-understanding/docs/en.md, phases/12-multimodal-ai/23-colpali-vision-native-rag/docs/en.md, phases/04-computer-vision/19-ocr-document-understanding/docs/en.md

- **大规模印刷发票**: LayoutLMv3 配合规则校验，性价比最高。
- **混排、手写与表单**: 原生视觉语言模型（PaliGemma 2 或 Qwen2.5-VL）。
- **arXiv 论文**: 用 Nougat 解析数学公式，用 VLM 理解插图。
- **强监管场景**: OCR 流水线搭配 VLM 校验器交叉核验。
- **固定版式票据**: 对 Donut 进行微调即可端到端抽取。
- **纯文本文档**: Text-RAG 更简单且存储占用更低。
- **视觉富文档 PDF**: 追求精度选 ColPali，追求规模选 VisRAG。

## 故障排查
type: troubleshooting
from: projects/document-extraction-desk/solution/main.py, projects/document-extraction-desk/solution/cli.py, projects/document-extraction-desk/stages/03-review-and-approve/docs/en.md, phases/12-multimodal-ai/22-document-diagram-understanding/docs/en.md, phases/12-multimodal-ai/23-colpali-vision-native-rag/docs/en.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| "Approval belongs to another document version" | 原文已变更，`sourceSha256` 不一致 | 基于新版本文档重新审阅 |
| "Proposal does not match its exact source span" | 引用文本与 `start`、`end` 不匹配 | 修正提案的字符偏移量 |
| "Use an ISO date: YYYY-MM-DD" | 日期字段文本不符合 ISO 格式 | 修正源文本中的日期格式 |
| 字段状态出现歧义 | 存在两处匹配的 Seats 引用 | 通过 `--approve` 显式选定其一 |
| Donut 在学术论文上失效 | 无 OCR 模型偏重特定版式 | 论文场景改用 Nougat |
| RAG 缺失图表中的数据 | OCR 过程丢失了图表结构信息 | 改用 ColPali 直接嵌入页面图像 |

## 缩写词表
type: glossary
from: phases/04-computer-vision/19-ocr-document-understanding/docs/en.md, phases/12-multimodal-ai/22-document-diagram-understanding/docs/en.md, phases/12-multimodal-ai/23-colpali-vision-native-rag/docs/en.md

- **CTC**: 连接时序分类，无需逐时间步对齐标签即可训练序列识别。
- **CRNN**: 卷积特征 + BiLSTM + CTC，2015 年起的经典文本行基线。
- **VLM-OCR**: 经专门训练或提示用于执行 OCR 的视觉语言模型。
- **DocVQA**: 文档视觉问答标准基准，引用率最高的评测指标。
- **ViDoRe**: 视觉文档检索评估基准，以 nDCG@5 为核心指标。
- **PQ**: 乘积量化，可将向量存储体积压缩约 8 倍。

## 常见问题
type: qa
from: phases/04-computer-vision/19-ocr-document-understanding/docs/en.md, phases/12-multimodal-ai/22-document-diagram-understanding/docs/en.md, phases/12-multimodal-ai/23-colpali-vision-native-rag/docs/en.md, projects/document-extraction-desk/README.md

- **为什么使用 CTC？** 它无需字符级精确时间对齐即可端到端训练。
- **什么时候传统 OCR 流水线依然胜出？** 超大规模扫描件、确定性故障排查及强可审计输出。
- **为什么 MaxSim 优于均值池化？** 每个查询词元只匹配最佳图像块，不会被无关背景稀释。
- **字符偏移量能证明提取值本身正确吗？** 不能。它只证明来源可溯，仍需审阅者确认字段值。
