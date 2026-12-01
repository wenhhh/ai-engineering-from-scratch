# Evidence: cheatsheets/ocr-documents.md

缩写: L0419 = phases/04-computer-vision/19-ocr-document-understanding, L1222 = phases/12-multimodal-ai/22-document-diagram-understanding, L1223 = phases/12-multimodal-ai/23-colpali-vision-native-rag, C04 = phases/19-capstone-projects/04-multimodal-document-qa, DESK = projects/document-extraction-desk. d = docs/en.md, c = code/main.py.

## 经典 OCR 流水线 (architecture, 8 nodes, 7 edges)
- 输入图像: L0419/d:35
- 文本检测（DB、EAST、CRAFT）: L0419/d:35
- 词级或行级边界框: L0419/d:36
- 裁剪各区域至固定高度: L0419/d:37, 49
- 文本识别（CRNN + CTC）: L0419/d:38
- 识别出的文本字符串: L0419/d:39
- 版面排序与阅读顺序: L0419/d:40, 50
- 按阅读顺序输出的文本: L0419/d:41

## 代码中的核心任务 (task-table, 7 rows)
- ctc_loss(log_probs, targets, input_lengths, target_lengths, blank=0): L0419/c:10, L0419/d:99
- greedy_ctc_decode(log_probs, blank=0): L0419/c:15
- TinyCRNN(vocab_size=40, hidden=128, feat=32): L0419/d:136
- paddleocr.PaddleOCR(lang="en").ocr(image_path): L0419/d:220
- layoutlm_input(tokens, patch_grid=(16, 16)): L1222/c:34
- donut_schema("invoice"): L1222/c:44, 92
- retrieve(query, pages, k=3): L1223/c:70

## 使用 CTC 训练 CRNN (annotated-code, 9 lines)
- "_" 置首且 blank 位于索引 0 的词表: L0419/d:192, 101
- TinyCRNN(vocab_size=len(vocab)) 与 Adam lr=1e-3: L0419/d:202-203
- build_batch(strings, vocab), H = 32: L0419/d:179, 207
- log_probs 形状 (W', N, vocab): L0419/d:156, 208
- input_lens 使用 torch.full: L0419/d:209
- F.ctc_loss 指定 blank、reduction="mean"、zero_infinity=True: L0419/d:106-107
- opt.zero_grad(); loss.backward(); opt.step(): L0419/d:211
- 200 步内损失从约 3 降至约 0.2: L0419/d:214

## MaxSim 延迟交互评分 (annotated-code, 10 lines)
- maxsim 循环对图像块取最大余弦再求和: L1223/c:35-42
- 含 p.doc_id 与 maxsim 的得分列表: L1223/c:71
- 按 -score 降序排列: L1223/c:72
- build_index(prune=True) 保留 50% 图像块: C04/c:122, 135, 134
- idx.retrieve(q, k=3): C04/c:147

## 常用命令 (command-table, 7 rows)
- python3 cli.py sample.txt --schema schema.json --output output/review.html: DESK/README.md:13
- 生成 HTML 与配套 JSON 报告: DESK/solution/cli.py:24-25
- --proposals 加载外部候选: DESK/solution/cli.py:13
- --approve 应用 HTML 审阅台决策: DESK/solution/cli.py:14
- python3 scripts/project_test.py document-extraction-desk --all --solution --strict: DESK/README.md:42
- python main.py: C04/c:9
- npm start 单次自检以 0 退出: C04/code/ts/README.md:32
- npm run serve 在 127.0.0.1 启动 HTTP 服务: C04/code/ts/README.md:33

## 视觉优先文档问答流程 (flow, 8 steps)
1. 渲染为 1536x2048 PNG 并持久化 {doc_id, page_num, image_path}: C04/d:68
2. ColQwen2.5-v0.2 生成每页约 2048 个 128 维图像块嵌入: C04/d:70
3. DocPruner 保留信号最高的一半: C04/d:70
4. 查询塔、MaxSim 与 top-k 页面: C04/d:72
5. Qwen3-VL-30B 读取 top-5 页面图像并引用 (doc_id, page): C04/d:74
6. 叠加渲染边界框: C04/d:76
7. 公式密集页回退至 Nougat 或 dots.ocr: C04/d:78
8. 对比 OCR-then-text 基线报告 ViDoRe v3 nDCG@5 与 M3DocVQA: C04/d:80

## 公式与量化指标 (concepts, 6 bullets)
- CTC 合并重复并去除空白的 "hello" 示例: L0419/d:54, 57-58
- CER 编辑距离除以参考长度及词级 WER: L0419/d:80-81
- MaxSim 公式 sum_i max_j cos(q_i, p_j): L1223/d:53
- 50 x 729 x 128 x 4 字节原始约 18 MB，8x PQ 后约 2.3 MB: L1223/d:96-98
- 50 块 x 768 x 4 字节约 150 kB，原始约 120 倍、PQ 后约 15 倍: L1223/d:99, 101
- ColPali-v1 约 80% nDCG@5 对比 text-RAG 约 50-60%: L1223/d:82

## 默认值与限制 (defaults, 7 rows)
- 清晰扫描件 CER 目标 < 2%: L0419/d:80
- 输入高度 32，CNN 将高度池化至 1、宽度为时间步: L0419/d:179, 159
- PyMuPDF 180 DPI: C04/d:53
- DocPruner 50%，精度损失 < 0.5%: C04/d:33, 56
- 模式需 1 至 30 个字段，小写名且标签唯一: DESK/solution/main.py:10-11, 15, 25
- 文档最多 100000 字符: DESK/solution/main.py:33-34
- 最多 300 条候选: DESK/solution/main.py:67

## 文档技术栈选型 (concepts, 7 bullets)
- 大规模纯印刷发票选 LayoutLMv3 + 规则: L1222/d:125
- 混合文档选原生视觉 PaliGemma 2 或 Qwen2.5-VL: L1222/d:126
- arXiv 论文用 Nougat 解公式、VLM 看插图: L1222/d:127
- 合规场景用 OCR 流水线加 VLM 校验器: L1222/d:128
- 固定版式票据微调 Donut: L0419/d:233
- 纯文本文档用 text-RAG 更简单低成本: L1223/d:105
- 重质量选 ColPali、重规模选 VisRAG: L1223/d:72

## 故障排查 (troubleshooting, 6 rows)
- 'Approval belongs to another document version' 校验 sourceSha256: DESK/solution/main.py:69-73
- 'Proposal does not match its exact source span': DESK/solution/main.py:84-85
- 'Use an ISO date: YYYY-MM-DD': DESK/solution/main.py:59-60
- 两处 Seats 引用产生歧义需审阅者选定: DESK/stages/03-review-and-approve/docs/en.md:25, DESK/solution/main.py:107-108
- Donut 在学术论文上失效: L1222/d:63
- OCR 丢弃图表数据而 ColPali 嵌入页面图像: L1223/d:3

## 缩写词表 (glossary, 6 bullets)
- CTC 连接时序分类: L0419/d:13, 253
- CRNN 卷积循环神经网络: L0419/d:254
- VLM-OCR 视觉语言模型 OCR: L0419/d:259
- DocVQA 文档视觉问答基准: L1222/d:166
- ViDoRe 与 nDCG@5: L1223/d:80
- PQ 约 8 倍压缩: L1223/d:149

## 常见问题 (qa, 4 bullets)
- CTC 无需字符级对齐即可训练: L0419/d:54
- OCR 流水线在规模、可靠性与可审计输出上占优: L1222/d:95-99
- MaxSim 对比均值池化可避免无关图像块稀释: L1223/c:97-99, L1223/d:43
- 偏移量证明来源可溯，仍需审阅者确认: DESK/README.md:45, DESK/solution/main.py:119
