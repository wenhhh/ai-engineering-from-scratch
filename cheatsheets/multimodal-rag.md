---
id: multimodal-rag
title: 多模态与原生视觉 RAG
code: MV
subtitle: 嵌入页面图像、使用 MaxSim 评分、融合多模态并引用证据区域；含课程 Python 与 TypeScript 实现。
hue: 285
sources: phases/12-multimodal-ai/23-colpali-vision-native-rag, phases/12-multimodal-ai/24-multimodal-rag-cross-modal, phases/19-capstone-projects/04-multimodal-document-qa, projects/visual-evidence-library
source_hash: f1c3b60c3549aa6a
---

## 视觉优先文档问答流水线
type: architecture
from: phases/19-capstone-projects/04-multimodal-document-qa/docs/en.md

```arch
node | pdf | 1,1 | PDF 文档 | 页面渲染, 180 DPI | client
node | emb | 2,1 | ColQwen2.5-v0.2 | 每页约 2048 图像块 | model
node | prune | 3,1 | DocPruner | 50% 压缩率 | process
node | idx | 4,1 | 多向量索引 | Vespa 或 Qdrant | store
node | query | 1,2 | 查询 | 词元嵌入向量 | client
node | ret | 2,2 | 检索 top-k | MaxSim 评分 | process
node | vlm | 3,2 | VLM 问答器 | 查询 + 页面图像 | model
node | view | 4,2 | 查看器 | 源页框选高亮 | client
edge | pdf | emb | 页面图像
edge | emb | prune | 图像块
edge | prune | idx |
edge | query | ret |
edge | idx | ret | MaxSim
edge | ret | vlm | top-k 页面
edge | vlm | view | 引用页与区域
```

## 代码中的核心任务
type: task-table
from: phases/12-multimodal-ai/23-colpali-vision-native-rag/code/main.py, phases/19-capstone-projects/04-multimodal-document-qa/code/main.py, phases/12-multimodal-ai/24-multimodal-rag-cross-modal/code/main.py, projects/visual-evidence-library/solution/main.py

| 任务 | 代码 |
|---|---|
| 为单个页面计算得分 | `maxsim(query_tokens, patches)` |
| 对示例页面排序检索 | `retrieve(query, pages, k=3)` |
| 剪枝冗余图像块 | `doc_prune(patches, keep_fraction=0.5)` |
| 启用剪枝构建索引 | `build_index(prune=True)` |
| 融合三种模态得分 | `fuse([t, i, a], [0.3, 0.4, 0.3])` |
| 低置信度时触发重试 | `agentic_loop(query, confidence_floor=0.8)` |
| 校验资产清单文件 | `validate_manifest(manifest, root)` |
| 检索文本证据区域 | `search(assets, query, limit=20)` |

## 运行课程与实战项目
type: command-table
from: phases/19-capstone-projects/04-multimodal-document-qa/code/main.py, phases/19-capstone-projects/04-multimodal-document-qa/code/ts/README.md, phases/19-capstone-projects/04-multimodal-document-qa/code/ts/package.json, projects/visual-evidence-library/README.md
span: 2

| 命令 | 作用 |
|---|---|
| `python main.py` | 运行综合项目 MaxSim 脚手架与剪枝消融实验 |
| `npm start` | 配合 `--demo` 运行查看器自检，成功以 0 退出 |
| `npm run serve` | 在 127.0.0.1 启动 HTTP 查看器，未设 `PORT` 时使用空闲端口 |
| `npm test` | 运行夹具、HTML 转义与路由测试 |
| `python3 scripts/project_test.py visual-evidence-library --init my-visual-evidence-library` | 初始化待完成的项目工作区 |
| `python3 scripts/project_test.py visual-evidence-library --stage 1 --path my-visual-evidence-library` | 评测第 1 阶段实现 |
| `python3 main.py --manifest ./fixtures/manifest.json --query "return dry seeds" --out ./visual-output` | 生成 index.html 与 evidence.json |
| `python3 demo.py` | 在原始夹具数据上运行检索演示 |

## MaxSim 延迟交互评分
type: annotated-code
lang: python
from: phases/19-capstone-projects/04-multimodal-document-qa/code/main.py

```python
def max_sim_score(query_tokens, doc_patches):
    total = 0.0
    for q in query_tokens:            # 每个查询词元对应一个向量
        best = -1e9
        for p in doc_patches:         # 遍历页面上的所有图像块
            s = dot(q, p)
            if s > best:
                best = s
        total += best                 # 累加每个词元的最大匹配分
    return total
idx = build_index(prune=True)         # DocPruner 保留 50% 的图像块
hits = idx.retrieve(q, k=3)           # 返回 (Page, score) 列表
```

## 分数融合与智能体重试
type: flow
from: phases/12-multimodal-ai/24-multimodal-rag-cross-modal/code/main.py, phases/12-multimodal-ai/24-multimodal-rag-cross-modal/docs/en.md

1. **查询拆解**: "quiet" 路由至音频，"vegan brunch" 路由至文本，"natural light" 路由至图像。
2. **text_retrieve**: 统计评论文本中的关键词命中数，除以关键词总数。
3. **image_retrieve**: 将查询线索映射为 `natural_light`、`airy` 等图像标签。
4. **audio_retrieve**: 查询含 "quiet" 时返回 `1.0 - r.ambient_db / 80.0`，否则返回 0.5。
5. **fuse**: 按权重 0.3、0.4、0.3 加权求和，`top_k` 保留前 3 名。
6. **置信度检查**: 最高分低于 `confidence_floor` 时追加 " bright windows low noise"。
7. **第二轮检索**: 改用权重 0.3、0.5、0.2 重新融合。
8. **grounded_generate**: 每条命中均引用评论、图像标签与环境分贝值。

## 三种方案横向对比
type: comparison
from: phases/12-multimodal-ai/23-colpali-vision-native-rag/docs/en.md

| 维度 | ColPali | VisRAG | Text-RAG |
|---|---|---|---|
| 页面向量表示 | $N_p$ 个图像块向量 | 单个池化向量 | 每个文本块一个向量 |
| 评分方式 | MaxSim | 双编码器（Bi-encoder） | 文本块余弦相似度 |
| OCR 步骤 | 无需 | 无需 | 依赖 OCR / pdftotext |
| 存储开销 | PQ 压缩后约为文本 RAG 的 15 倍 | 较小 | 每 50 个文本块约 150 kB |
| 召回效果 | 极强 | 较弱 | 会丢失图表与表格信息 |
| 适用场景 | 追求高精度 | 追求大规模低成本 | 纯文本文档 |

## 方案选型建议
type: tips
from: phases/12-multimodal-ai/23-colpali-vision-native-rag/docs/en.md, phases/12-multimodal-ai/24-multimodal-rag-cross-modal/docs/en.md

- 财报、论文、合同和病历优先选用 ColPali 或 ColQwen2。
- 索引速度与存储成本比召回率更重要时选用 VisRAG。
- 维基百科、聊天记录及数百万页纯文档库选用 Text-RAG。
- 当合规审计要求必须具备可提取的 OCR 文本时选用 Text-RAG。
- 文本与图像匹配用 CLIP 或 SigLIP 2；文本与音频匹配用 CLAP。
- 先使用分数融合起步，仅在 A/B 测试证实显著收益时升级为 MoE 融合。

## 核心公式与量化指标
type: concepts
from: phases/12-multimodal-ai/23-colpali-vision-native-rag/docs/en.md, phases/19-capstone-projects/04-multimodal-document-qa/docs/en.md

- **MaxSim 公式**: 在查询词元与页面图像块之间计算 $\sum_i \max_j \cos(q_i, p_j)$。
- **ColPali 存储**: 50 * 729 * 128 * 4 字节 ≈ 18 MB 原始空间，8 倍 PQ 压缩后约 2.3 MB。
- **Text-RAG 存储**: 50 个文本块 * 768 维 * 4 字节 ≈ 150 kB。
- **乘积量化（PQ）**: 压缩约 8 倍存储空间，同时保持向量检索相似度。
- **ViDoRe 基准**: ColPali-v1 约 80% nDCG@5，Text-RAG 仅约 50-60%。
- **ColQwen 单页**: 每页约 2048 个 128 维图像块嵌入向量。
- **DocPruner**: 压缩率 50% 时精度损失低于 0.5%。
- **综合项目目标**: 1 万页规模、向 VLM 送入 top-5 页面、回答延迟低于 2 秒。

## 默认值
type: defaults
from: phases/19-capstone-projects/04-multimodal-document-qa/code/main.py, phases/12-multimodal-ai/24-multimodal-rag-cross-modal/code/main.py, projects/visual-evidence-library/solution/main.py

| 设置 | 默认值 | 说明 |
|---|---|---|
| `EMB_DIM` | 16 | 综合项目中的模拟图像块向量维度 |
| `keep_fraction` | 0.5 | `doc_prune` 至少保留 1 个图像块 |
| 检索数 k | 5 | 按 MaxSim 选出的前 k 个页面 |
| `confidence_floor` | 0.8 | `main` 中传入 0.7 |
| `search` 上限 | 20 | 必须位于 1 到 100 之间 |
| `--query` | seed return | 证据库 CLI 默认查询词 |
| `--model` | local-vision-model | 配合 `--vision-image` 使用 |
| `--out` | visual-output | 输出 index.html 与 evidence.json 的目录 |

## 清单与提案常见报错
type: troubleshooting
from: projects/visual-evidence-library/solution/main.py, projects/visual-evidence-library/README.md

| 现象 | 原因 | 修复方法 |
|---|---|---|
| Asset IDs must be nonempty and unique | `id` 为空或发生重复 | 为每个资产分配唯一非空 id |
| Image dimensions must be positive integers at most 20000 | `width` 或 `height` 非法 | 声明 20000 以内的正整数像素尺寸 |
| Asset must be an image inside the manifest directory | 路径越界或后缀不合法 | 使用根目录下的 .svg、.png、.jpg 或 .jpeg |
| Asset exceeds 5 MB | 图像文件体积过大 | 压缩或缩小图像文件 |
| Bounding box lies outside the declared image dimensions | x + w 或 y + h 超出边界 | 修正 `bbox` 坐标与宽高 |
| Model-proposed text needs explicit review before indexing | `reviewed` 不为 true | 核对图像后设置 reviewed=true |
| Vision extraction requires --provider-url, --width and --height | 缺少必需的命令行参数 | 完整传入上述三个参数 |
| Image bytes do not match the extension | PNG 或 JPEG 魔数不匹配 | 改用与文件字节匹配的扩展名 |

## 缩写词表
type: glossary
from: phases/12-multimodal-ai/23-colpali-vision-native-rag/docs/en.md, phases/12-multimodal-ai/24-multimodal-rag-cross-modal/docs/en.md, phases/19-capstone-projects/04-multimodal-document-qa/docs/en.md

- **MaxSim**: 对每个查询词元取最大相似度后求和的延迟交互评分。
- **ViDoRe**: 视觉文档检索评估基准，核心指标为 nDCG@5。
- **PQ / OPQ**: 乘积量化及优化乘积量化，用于压缩图像块向量。
- **VisRAG**: 利用 VLM 将整页文档池化为单个向量的检索方案。
- **M3DocRAG**: 跨文档检索页面以支持多页联合推理。
- **MoE 融合**: 由门控网络按查询动态路由至各模态专家。
- **MuRAG**: 2022 年开启多模态 RAG 研究的奠基论文。
- **证据区域（Evidence region）**: 源页面上用于定位答案的矩形框（bbox）。

## 常见问题
type: qa
from: phases/12-multimodal-ai/23-colpali-vision-native-rag/code/main.py, phases/12-multimodal-ai/23-colpali-vision-native-rag/docs/en.md, phases/12-multimodal-ai/24-multimodal-rag-cross-modal/docs/en.md, projects/visual-evidence-library/README.md

- **为什么用 MaxSim 而非均值相似度？** 无关的页面背景图像块会严重稀释均值。
- **如何引用混合模态来源？** 文本用 `[1]`、图像用 `[img 3]`、音频用 `[audio 2 at 0:34]`。
- **如何评测跨模态 RAG？** 分别评测各模态 Recall@k 以及融合后的 top-k 准确率。
- **视觉证据库会执行 OCR 吗？** 不会。它只索引外部提供的文本矩形框。
- **什么是查询覆盖率（Query coverage）？** 命中词数除以查询词数，不代表置信度。
