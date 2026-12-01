# ColPali y el documento RAG de la visión nativo)

> 传统检索增强生成(RAG) va a resolver PDF 解析为文本、切断块、嵌入这些块并存储向量──每一步都会丢失信号:OCR 丢失图表数据,分块断表格行,文本嵌入忽略图片──ColPali(Faysse 等,2024年7月) planteó una pregunta más simple: por qué también extraer texto? directamente a través de PaliGemma 嵌入页面图像, utilizando ColBERT 风格后期交交互Late interacción)

**Type:** Build
**Languages:** Python（标准库，多向量索引器 + MaxSim 评分器）, TypeScript
**Prerequisites:** 阶段 11（LLM 工程：RAG 基础），阶段 12 · 05（LLaVA）
**Time:** ~180 分钟

## 学习目标 (Objetivos de aprendizaje)

- 解释双编码器检索(每个文档一个向量) y posterior交互检索(每个文档多个向量) de la diferencia.
- Describir la mayor similitud de ColBERT con el cálculo de MaxSim, así como cómo ColPali lo promovió de la palabra en texto a un bloque de imágenes.
- 构建微型类型 ColPali 索引:页面 → 图像块嵌入 → 对查询词嵌入执行 MaxSim → 前 k 个页面──
- En el caso de los informes financieros, comparación entre el producto de la empresa de producción de la empresa de producción de la empresa de producción de la empresa de producción de la empresa de producción de la empresa de producción de la empresa de producción de la empresa de producción de la empresa de producción de la empresa de producción de la empresa de producción de la empresa de producción de la empresa de producción de la empresa de producción de la empresa de producción de la empresa de producción de la empresa de producción de la empresa de producción de la empresa de producción de la empresa de producción de la empresa de producción de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca.

## 问题(El problema)

Para PDF, el uso de textos RAG se deshacerá de la mayor parte del contenido de los archivos. El aumento de ingresos del tercer trimestre del informe financiero se encuentra normalmente en el gráfico.

文本 RAG 流水线:

1. PDF → 通过 OCR / pdftotext 得到文本──
2. 文本 → 300-500 词元分块。
3. 分块 → 双编码器嵌入(一个向量) 』
4. Usuario consulta → 嵌入 → 余弦相似度 → 前 k 个分块──
5. 分块 + 查询 → 大语言模型 (LLM)

五有损步骤──图片未被捕,表格被分块断断,多布局被展平,图片标签消失──图片标签消失,图片标签消失,图片标签消失,图片标签消失,图片标签消失,图片标签消失,图片标签消失,图片标签消失,图片标签消失,图片标签消失,图片标签消失,图片标签消失,图片标签消失,图片标签消失,图片标签消失,图片标签消失,图片标签消失,图片标签消失,图片标签消失,图片标签消失,图片标签消失,图片标签消失,图片标标标被被被截断,图片标签被截断,图片标签被截断,图片标签被截断,图片标签被截断,图片标签被截断,图片被截断,图片标签被截断,图片被截断,图片被截断,图片被截断,图片被截断,图片被截断,图片被截截截

Solución de ColPali: saltar OCR, directamente en la imagen de la página. Usar la búsqueda de interacción de última fase de ColBERT, para que el modelo pueda centrarse en la pequeña dimensión de los bloques de imágenes.

## 概念(El concepto)

### El proyecto de ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la

ColBERT(Khattab 和 Zaharia,arXiv:2004.12832) es un método de búsqueda de textos.

- 查询词元获得各自嵌入($N_q$个向量) ⋅
- 文档词元获得嵌入($N_d$个向量, normalmente缓存)
- Porcentaje = para cada palabra de consulta que tenga su mayor resonancia con la palabra de archivo, requiere y:$\sum_i \max_j \cos(q_i, d_j)$¿Qué es eso?

Esto es MaxSim 运算. Cada palabra de consulta se selecciona con el documento más adecuado.

优点:召回率高,处理词项级语义──缺点: cada documento tiene $N_d$个向量, almacenamiento costoso

### ColPali(ColPali)

ColPali(Faysse  et al.,arXiv:2407.01449) va a utilizar ColBERT 模式 para imágenes

- Cada página de PaliGemma(ViT + 语言)编码为图像块嵌入:每页 $N_p$¿Qué es esto?
- Cada usuario pregunta (文本) codificar para preguntar palabras$N_q$¿Qué es esto?
- 分数 = $\sum_i \max_j \cos(q_i, p_j)$, es decir, para hacer preguntas en el texto de la palabra y la página de la imagen de bloques de ejecución MaxSim.
- Según la página de la revista.

文档摄取时: Usando PaliGemma 嵌入每页, almacenar todas las imágenes bloques嵌入──查询时:嵌入查询词元,对全部已存储页面嵌入计算MaxSim,返回前 k 个页面──

优点: en el archivo de vídeo rico, el rendimiento de extremo a extremo de texto RAG es de 20-40% superior.

缺点: cada página $N_p$个图像块 × 4 字节浮点数 × $D$维向量, almacenamiento crece rápidamente.

### ColQwen2 y ColSmol

ColQwen2(illuin-tech,2024-2025) va a PaliGemma 换成 Qwen2-VL──基础编码器更好,检索也更好──

ColSmol es un pequeño variante de escenario local / marginal.

### VisRAG(VisRAG)

VisRAG(Yu 等人,arXiv:2410.10594) es otra variante: no se ejecuta en el bloque de imágenes MaxSim, sino que primero se utiliza VLM para que cada página se pique en un solo vector, luego se realiza un doble codificador de búsqueda.

质量与成本的权衡: calidad prioridad elegir ColPali, tamaño prioridad elegir VisRAG。

### El objetivo de la Comisión es garantizar la seguridad de los trabajadores.

M3DocRAG(Cho 等人,arXiv:2411.04952) va a extenderse a varias páginas, varias páginas de archivos, varias páginas de archivos, varias páginas de archivos, para VLM  organización

### ViDoRe:基准(ViDoRe  el índice de referencia)

Este es el primer plano de ColPali, es decir, la evaluación de la recuperación de documentos visuales.

ColPali-v1 en ViDoRe 上's nDCG@5 约为 80%; en el mismo archivo, el texto RAG 约为 50-60%──

### 端到端 RAG 流水线(El oleoducto de RAG de extremo a extremo)

视觉原生 RAG 流程:

1. 摄取:PDF → 页面图像 → PaliGemma 编码 → 存储全部图像块嵌入──
2. 查询: usuario文本 → 查询词元嵌入 → 对所有已索引页面执行 MaxSim → 前 k 个页面──
3. 生成:前 k 个页面图像 + 查询 → VLM(Qwen2.5-VL 或 Claude)→ 答案。

No hay ningún OCR. Las imágenes, gráficos, caracteres y diseños participan en la generación de respuestas.

### 存储计算(Matemática de almacenamiento)

Un informe financiero de 50 páginas, por página 729 bloques de imágenes, embebidos en 128 dimensiones:

- ColPali:50 * 729 * 128 * 4 bytes = aproximadamente 18 MB de almacenamiento inicial, 8x PQ 后约 2.3 MB。
- 文本 RAG:50 trozos * 768-dim * 4 bytes = aproximadamente 150 kB。

ColPali El almacenamiento original de cada archivo es de aproximadamente 120x. En una situación de gran escala, 8x OPQ / PQ se reducirá a aproximadamente 15x, normalmente aceptable.

### 文本 RAG 何时仍然胜出 ((Cuando el texto-RAG todavía gana)

- 没有布局信号的纯文本文档(维基文章、聊天日志) ――文本 RAG 更简单,存储更便宜──
- El costo de almacenamiento ocupa el número de páginas principales.
-  estrictas exigencias de supervisión 

 Para todos los demás escenarios de 2026, incluidos los informes financieros, los artículos científicos, los contratos legales, los registros médicos, los documentos de experiencia de los usuarios, la RAG 胜出.

```figure
mm-maxsim
```

## 动手使用(Use It)

`code/main.py`¿Qué es esto ?

- 简化图像块编码器:将页面(特征向量组成的小网格) se proyecta en el conjunto de imágenes.
- MaxSim 评分器:计算查询词元嵌入集合与页面图像块集合之间的 ColBERT 风格分数──
- Indicación 5 páginas simplificadas, 3 consultas, retorno con el número de resultados anteriores.

## 交付成果(Envío)

本课产 出  `outputs/skill-vision-rag-designer.md`△给定文档 RAG 项目,选择 ColPali / ColQwen2 / VisRAG / 文本 RAG,并估算储备──

## 练习(Ejercicios)

1. 200 páginas de periódico anual, por página 729 个图像块,128 维嵌入,4 字节浮点数──计算原始存储和PQ 压缩(8x)后的存储──

2. MaxSim es$\sum_i \max_j \cos(q_i, p_j)$¿Qué es lo que no captura la búsqueda y la captura de la simple similitud media?

3. ColPali va a enumerar la página para el conjunto de bloques de imágenes. Si se cambia a la palabra clase de índice, ¿qué ocurrirá? ¿Qué ponderan?

4. Por 1M páginas de contenido de diseño de extremo a extremo de flujo de agua, cada consulta tiene un presupuesto de 500ms.

5. 阅读 M3DocRAG(arXiv:2411.04952)  describe multi-page attention mode, así como lo que es diferente con un solo página ColPali 检索有何不同──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 后期交互（Late interaction） | “ColBERT 风格” | 使用逐词元或逐图像块嵌入 + MaxSim 检索，而非单个文档向量 |
| 最大相似度（MaxSim） | “对图像块取最大值” | 为每个查询词元选择相似度最高的文档词元，再沿查询求和 |
| 双编码器（Bi-encoder） | “单向量” | 每个文档一个向量；更快，但丢失细粒度信息 |
| 多向量（Multi-vector） | “每文档多个向量” | 每个文档 / 页面存储 $N_p$ 个向量；存储成本增加，但召回率提高 |
| 图像块嵌入（Patch embedding） | “页面特征” | VLM 编码器为每个图像块产生一个向量，按页面缓存 |
| ViDoRe | “视觉文档基准” | ColPali 的视觉文档检索基准套件 |
| PQ 量化（PQ quantization） | “乘积量化” | 保持向量相似度、同时将存储缩小约 8x 的压缩 |

## 延伸阅读(Lea más)

- [Faysse 等人：ColPali（arXiv:2407.01449）](https://arxiv.org/abs/2407.01449)
- [Khattab 与 Zaharia：ColBERT（arXiv:2004.12832）](https://arxiv.org/abs/2004.12832)
- [Yu 等人：VisRAG（arXiv:2410.10594）](https://arxiv.org/abs/2410.10594)
- [Cho 等人：M3DocRAG（arXiv:2411.04952）](https://arxiv.org/abs/2411.04952)
- [illuin-tech/colpali 的 GitHub 仓库](https://github.com/illuin-tech/colpali)
