# Evidence: cheatsheets/multimodal-rag.md

缩写: L23 = phases/12-multimodal-ai/23-colpali-vision-native-rag, L24 = phases/12-multimodal-ai/24-multimodal-rag-cross-modal, C04 = phases/19-capstone-projects/04-multimodal-document-qa, VEL = projects/visual-evidence-library. d = docs/en.md, c = code/main.py.

## 视觉优先文档问答流水线 (architecture, 8 nodes, 7 edges)
- PDF 页面以 180 DPI 渲染: C04/d:28, 53
- ColQwen2.5-v0.2 每页生成约 2048 个图像块: C04/d:31
- DocPruner 实现 50% 压缩: C04/d:33
- Vespa 或 Qdrant 多向量索引: C04/d:36
- 查询词元嵌入向量: C04/d:38, 72
- 基于 MaxSim 检索 top-k 页面: C04/d:38
- VLM 接收查询与 top-k 页面图像生成回答: C04/d:41-42
- 回答附带引用页码及源页框选证据区域: C04/d:45, 48

## 代码中的核心任务 (task-table, 8)
- maxsim(query_tokens, patches): L23/c:35-36
- retrieve(query, pages, k=3): L23/c:70
- doc_prune(patches, keep_fraction=0.5): C04/c:54
- build_index(prune=True): C04/c:122, 135
- fuse([t, i, a], [0.3, 0.4, 0.3]): L24/c:103
- agentic_loop(query, confidence_floor=0.8): L24/c:99
- validate_manifest(manifest, root): VEL/solution/main.py:14
- search(assets, query, limit=20): VEL/solution/main.py:87

## 运行课程与实战项目 (command-table, 8)
- python main.py 含剪枝消融实验: C04/c:9, C04/c:151-160
- npm start --demo 退出码 0: C04/code/ts/README.md:32, C04/code/ts/package.json:8
- npm run serve 监听 127.0.0.1，未设 PORT 取空闲端口: C04/code/ts/README.md:33, 36
- npm test 路由与转义测试: C04/code/ts/README.md:31, 42-44
- project_test.py --init 初始化工作区: VEL/README.md:18
- project_test.py --stage 1 --path 评测第 1 阶段: VEL/README.md:19
- main.py --manifest ... --query "return dry seeds" --out ./visual-output 生成 index.html 与 evidence.json: VEL/README.md:29, 5, 32
- python3 demo.py 演示: VEL/README.md:32-35

## MaxSim 延迟交互评分 (annotated-code, 12 lines)
- max_sim_score 双层循环: C04/c:71-83
- build_index(prune=True) 保留比例 0.5: C04/c:122-129, 135
- idx.retrieve(q, k=3) 返回 (Page, score): C04/c:97-101, 147

## 分数融合与智能体重试 (flow, 8 steps)
1. 拆解 quiet / vegan brunch / natural light: L24/d:84-88
2. text_retrieve 按关键词命中比例打分: L24/c:36-44
3. image_retrieve 匹配 natural_light、airy 标签: L24/c:47-60
4. audio_retrieve 计算 1.0 - r.ambient_db / 80.0，否则 0.5: L24/c:63-72
5. fuse 按 0.3、0.4、0.3 权重取 top_k k=3: L24/c:103-104
6. 低于 confidence_floor 时追加 " bright windows low noise": L24/c:105-110
7. 第二轮权重调整为 0.3、0.5、0.2: L24/c:113
8. grounded_generate 引用评论、图像标签与环境分贝: L24/c:89-96

## 三种方案横向对比 (comparison, 6 rows)
- 页面向量：ColPali N_p 图像块、VisRAG 单向量、Text-RAG 每块一向量: L23/d:51, 70, 25
- 评分方式：MaxSim、双编码器、余弦相似度: L23/d:53, 70, 26
- OCR：前两者无需 OCR，Text-RAG 需 OCR / pdftotext: L23/d:92, 23
- 存储：PQ 后约 15 倍、VisRAG 更小、Text-RAG 约 150 kB: L23/d:101, 70, 99
- 召回：强、较弱、丢失图表与表格: L23/d:45, 70, 29
- 适用场景：高精度对比大规模与纯文本: L23/d:72, 105

## 方案选型建议 (tips, 6)
- ColPali 适用财报、论文、合同、病历: L23/d:109
- VisRAG 索引更快、存储更小: L23/d:70-72
- Text-RAG 适用维基、聊天日志与百万页纯文本库: L23/d:105-106
- 合规要求可提取 OCR 文本: L23/d:107
- CLIP / SigLIP 2 与 CLAP 跨模态编码器: L24/d:40
- 先用分数融合，A/B 验证收益再上 MoE 融合: L24/d:52

## 核心公式与量化指标 (concepts, 8)
- MaxSim 公式: L23/d:53
- ColPali 原始约 18 MB，8x PQ 后约 2.3 MB: L23/d:98
- Text-RAG 约 150 kB: L23/d:99
- PQ 约 8 倍压缩: L23/d:149
- ViDoRe 约 80% 对比 50-60%: L23/d:82
- 每页约 2048 个 128 维图像块嵌入: C04/d:70
- DocPruner 50% 压缩精度损失 < 0.5%: C04/d:56
- 1 万页规模、2 秒内返回、送入 top-5 页面图像: C04/d:15, 74

## 默认值 (defaults, 8)
- EMB_DIM 16: C04/c:24
- keep_fraction 0.5 与 max(1, ...): C04/c:54, 59
- 检索数 k 5: C04/c:97
- confidence_floor 0.8，main 传入 0.7: L24/c:99, 139
- search 上限 20，范围 1 至 100: VEL/solution/main.py:87-89
- --query 默认 seed return: VEL/solution/main.py:313
- --model 默认 local-vision-model 配合 --vision-image: VEL/solution/main.py:315, 317
- --out 默认 visual-output: VEL/solution/main.py:314, 282, 298

## 清单与提案常见报错 (troubleshooting, 8)
- 资产 ID 非空且唯一校验: VEL/solution/main.py:26
- 图像尺寸须为不超过 20000 的正整数: VEL/solution/main.py:29-30
- 图像路径须位于清单目录内: VEL/solution/main.py:33-38
- 资产体积超过 5 MB 限制: VEL/solution/main.py:39-40
- 边界框超出图像声明尺寸: VEL/solution/main.py:63-66
- 模型提取文本索引前需 reviewed=true 人工复核: VEL/solution/main.py:71-77, VEL/README.md:49
- 视觉提取需同时传入 --provider-url、--width 与 --height: VEL/solution/main.py:322-325
- 图像魔数与文件扩展名不一致: VEL/solution/main.py:173-176

## 缩写词表 (glossary, 8)
- MaxSim 延迟交互最大相似度求和: L23/d:144
- ViDoRe 与 nDCG@5: L23/d:80
- PQ / OPQ 乘积量化: L23/d:60, 149
- VisRAG 单向量页面池化: L23/d:70
- M3DocRAG 跨文档多页检索: L23/d:76
- MoE 融合: L24/d:50
- MuRAG 2022 论文: L24/d:76
- 证据区域 bbox 定位: C04/d:131

## 常见问题 (qa, 5)
- MaxSim 优于均值的背景稀释分析: L23/c:97-99
- 混合引用格式 [1]、[img 3]、[audio 2 at 0:34]: L24/d:58-60
- 分模态 Recall@k 与融合 top-k 准确率评测: L24/d:107-108
- 证据库不执行 OCR，仅索引提供的文本框: VEL/README.md:47
- 查询覆盖率仅统计词项重叠而非置信度: VEL/README.md:47, VEL/solution/main.py:105
