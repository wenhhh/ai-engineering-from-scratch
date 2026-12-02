# ColPali 与视觉原生文档检索增强生成(ColPali e o documento RAG nativo da visão)

> 传统检索增强生成(RAG) vai resolver PDF 解析为文本、切断块、嵌入这些块并存储向量──每一步都会丢失信号:OCR 丢失图表数据,分块断表格行,文本嵌入忽略图片──ColPali(Faysse 等,2024 年 7 月) colocou uma questão mais simples: por que também extrair texto? diretamente através de PaliGemma 嵌入页面图像, usando ColBERT 风格后期交交互Late interaction)

**Type:** Build
**Languages:** Python（标准库，多向量索引器 + MaxSim 评分器）, TypeScript
**Prerequisites:** 阶段 11（LLM 工程：RAG 基础），阶段 12 · 05（LLaVA）
**Time:** ~180 分钟

## Objectivos de aprendizagem)

- 解释双编码器检索(每个文档一个向量) 与后期交互检索(每个文档多个向量) 的区别──
- Descreva a maior similaridade do cálculo de ColBERT, bem como como como ColPali o faz para o fazer se tornar um bloco de imagem.
- 构建微型类型 ColPali 索引:页面 → 图像块嵌入 → 对查询词嵌入执行 MaxSim → 前 k 个页面──
- Em casos de uso de relatório financeiro, comparação ColPali + Qwen2.5-VL

## 问题(O problema)

Para PDF, o uso de textos RAG irá abandonar a maior parte do conteúdo dos documentos. O aumento de receita do terceiro trimestre do relatório financeiro é geralmente em gráficos; as descobertas do relatório médico aparecem em imagens marcadas; a assinatura de contratos legais é um facto de estrutura, e não um facto de texto.

文本 RAG 流水线:

1. PDF → 通過 OCR / pdftotext 得到文本──
2. 文本 → 300-500 词元分块。
3. 分块 → 双编码器嵌入(一个向量) 』
4. Username: User quer quer quer → 嵌入 → 余弦相似度 → 前 k 个分块──
5. 分块 + 查询 → 大语言模型 (LLM)

五有损步骤──图片未被捕,表格被分块断断,多布局被展平,图片标签消失──

Resolução do ColPali: Salta OCR, embutida diretamente em imagens de página. Utilize o ColBERT 风格的后期交互检查, para que o modelo possa concentrar-se em pequenas dimensões em blocos de imagens.

## 概念(O conceito)

### Colbert (em 2020)

ColBERT(Khattab 和 Zaharia,arXiv:2004.12832) é um método de pesquisa de texto. Não é que cada documento gerar um向量, mas sim que cada palavra gerar um向量.

- 查询词元获得各自嵌入($N_q$个向量) ⋅
- 文档词元获得嵌入($N_d$个向量, normalmente缓存)
- 分数 = para cada palavra de consulta que tenha a maior similaridade de restantes com a palavra de arquivo, recorrendo e:$\sum_i \max_j \cos(q_i, d_j)$- Não.

É o cálculo de MaxSim. Cada palavra de consulta é escolhida para cada palavra de arquivo que mais se corresponde a si mesma.

优点:召回率高,处理词项级语义──缺点:每个文档有 $N_d$- O que é isso?

### ColPali(ColPali)

ColPali(Faysse  et al., arXiv:2407.01449) vai ColBERT 模式 应用于图像──

- Cada página por PaliGemma(ViT + 语言)编码为图像块嵌入:每页 $N_p$- Não.
- Cada usuário quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer quer$N_q$- Não.
- 分数 = $\sum_i \max_j \cos(q_i, p_j)$, é executar o texto de consulta em blocos de imagens de páginas.
- Segundo o total de pesquisas.

文档摄取时: Use PaliGemma 嵌入每页,存储所有图像块嵌入──查询时:嵌入查询词元,对全部已存储页面嵌入计算MaxSim,返回前 k个页面──

优点:在视觉丰富的文档上,端到端表现比文本RAG高 20-40%──每图片块量捕获局部布局和内容──

缺点: cada página$N_p$个图像块 × 4 字节浮点数 × $D$维向量,储量增长很快──可用乘积量化 (PQ) / 优化乘积量化 (OPQ)缓解 (OPQ)

### ColQwen2 e ColSmol ((ColQwen2 e ColSmol)

ColQwen2(illuin-tech,2024-2025) vai PaliGemma 换成Qwen2-VL──基础编码器更好,检索也更好──

ColSmol é um pequeno variante de cenário local / marginal.

### VisRAG(VisRAG)

VisRAG(Yu 等人,arXiv:2410.10594) é outra variante: não se aplica a blocos de imagem executar MaxSim, mas primeiro o VLM irá enriquecer cada página em um único veículo, refazer dois revisões de codificadores.

O peso da qualidade e do custo: qualidade prioritária ColPali, dimensão prioritária VisRAG

### M3DocRAG(M3DocRAG)

M3DocRAG(Cho 等人,arXiv:2411.04952) vai ampliar o processo de pesquisa em vários documentos, para o VLM 组织多页上下文──

### ViDoRe:基准(ViDoRe  o índice de referência)

Este é o conjunto de bases do ColPali, ou seja, avaliação de revisão de documentos visuais (Visual Document Retrieval Evaluation) e as suas tarefas incluem o relatório financeiro, o estudo científico, o documento administrativo, o registro médico e o manual.

ColPali-v1 em ViDoRe 上's nDCG@5 约为 80%; no mesmo arquivo, o texto RAG 约为 50-60%──

### 端到端 RAG 流水线(O oleoduto RAG de ponta a ponta)

视觉原生 RAG 流程:

1. 摄取:PDF → 页面图像 → PaliGemma 编码 → 存储全部图像块嵌入──
2. 查询: user文本 → 查询词元嵌入 → 对所有已索引页面执行 MaxSim → 前 k 个页面──
3. 生成:前 k 个页面图像 + 查询 → VLM(Qwen2.5-VL 或 Claude)→ 答案。

Não há nenhuma OCR. Imagens, gráficos, caracteres e esquemas estão envolvidos na produção de respostas.

### 存储计算(Matemática de armazenamento)

Um relatório financeiro de 50 páginas, por página 729 blocos de imagens, embutidos em 128 dimensões:

- ColPali:50 * 729 * 128 * 4 bytes = 约18 MB 原始存储,8x PQ 后约2.3 MB。
- 文本 RAG:50 pedaços * 768-dim * 4 bytes = 约150 kB──

ColPali Cada arquivo de armazenamento original é de aproximadamente 120x. Em grande escala, 8x OPQ / PQ irá reduzir para cerca de 15x, geralmente aceitável.

### 文本 RAG 何时仍然胜出 ((quando o texto-RAG ainda vence)

- 没有布局信号的纯文本文档(维基文章、聊天日志) ――文本 RAG 更简单,存储更便宜──
- O custo de armazenamento é de milhões de páginas.
-  rigorosamente regulamentar                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        

 Para todas as outras situações de 2026, incluindo relatórios financeiros, artigos científicos, contratos legais, registros médicos, documentos de experiência do usuário,

```figure
mm-maxsim
```

## 动手使用(Use It)

`code/main.py`- Não .

- 简化图像块编码器:将页面(特征向量组成的小网格) mapeamento para um bloco de imagem embuído em um grupo de números。
- MaxSim 评分器:计算查询词元嵌入集合与页面图像块集合之间的 ColBERT 风格分数──
- Indicação 5 páginas simplificadas, execução 3 consultas, retorno com o número de resultados anteriores.

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-vision-rag-designer.md`△给定文档 RAG 项目,选择 ColPali / ColQwen2 / VisRAG / 文本 RAG,并估算储藏──

## 练习(Exercícios)

1. 200 páginas de jornal anual, por página 729 个图像块,128 维嵌,4 字节浮点数──计算原始存储和PQ 压缩(8x)后的存储──

2. MaxSim é $\sum_i \max_j \cos(q_i, p_j)$O que é que essa procura e a captura são simples semelhanças médias?

3. ColPali vai fazer o índice de página para o conjunto de blocos de imagens. Se mudar para índice de classe de palavras, como Colbert, o que acontecerá?

4. Por 1M páginas de material de design de endem até endem de fluxo de água, cada consulta atrasada orçamento é de 500ms.

5. 阅读 M3DocRAG(arXiv:2411.04952)。 descrever o modo de atenção de várias páginas, bem como as diferenças entre ele e o ColPali 检索有何有──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 后期交互（Late interaction） | “ColBERT 风格” | 使用逐词元或逐图像块嵌入 + MaxSim 检索，而非单个文档向量 |
| 最大相似度（MaxSim） | “对图像块取最大值” | 为每个查询词元选择相似度最高的文档词元，再沿查询求和 |
| 双编码器（Bi-encoder） | “单向量” | 每个文档一个向量；更快，但丢失细粒度信息 |
| 多向量（Multi-vector） | “每文档多个向量” | 每个文档 / 页面存储 $N_p$ 个向量；存储成本增加，但召回率提高 |
| 图像块嵌入（Patch embedding） | “页面特征” | VLM 编码器为每个图像块产生一个向量，按页面缓存 |
| ViDoRe | “视觉文档基准” | ColPali 的视觉文档检索基准套件 |
| PQ 量化（PQ quantization） | “乘积量化” | 保持向量相似度、同时将存储缩小约 8x 的压缩 |

## 延伸阅读(Ler mais)

- [Faysse 等人：ColPali（arXiv:2407.01449）](https://arxiv.org/abs/2407.01449)
- [Khattab 与 Zaharia：ColBERT（arXiv:2004.12832）](https://arxiv.org/abs/2004.12832)
- [Yu 等人：VisRAG（arXiv:2410.10594）](https://arxiv.org/abs/2410.10594)
- [Cho 等人：M3DocRAG（arXiv:2411.04952）](https://arxiv.org/abs/2411.04952)
- [illuin-tech/colpali 的 GitHub 仓库](https://github.com/illuin-tech/colpali)
