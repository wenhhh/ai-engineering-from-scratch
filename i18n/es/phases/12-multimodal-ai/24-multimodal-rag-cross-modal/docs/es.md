# Más información sobre la información de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de la red de datos de datos de la red de datos de datos de la red de datos de datos de la red de datos de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de red de

> 视觉原生文档检索增强生成(RAG) es sólo una parte. Producción de múltiples modelos RAG 更广,跨文本、图像、音频和视频检索, apoyo a la planificación de viajes. 帮我找到一个安静的,有自然光的纯素早餐店)  医疗分诊.  Esta foto y estos notas se relacionan con qué tipo de heridas                                                                                                                                                                                                             

**Type:** Build
**Languages:** Python（标准库，带融合的跨模态检索器 + 有据生成器）, TypeScript
**Prerequisites:** 阶段 12 · 23（ColPali），阶段 11（RAG 基础）
**Time:** ~180 分钟

## 学习目标 (Objetivos de aprendizaje)

- 设计跨模态检索:文本 → 图像、图像 → 文本、音频 → 视频等──
- Conforme a la información de la Comisión, el Consejo de Ministros de la Unión Europea ha adoptado una política de integración de la Unión Europea.
-                                                                                                                                                                                                                                                               
- 列出 2025 年三篇 经典多模态 RAG 综述及其子问题分类──

## 问题(El problema)

单模态 RAG 已是成熟模式:嵌入查询、嵌入分块、检索、填入大语言模型(LLM) ――多模态 RAG 需要:

1. Cada modelo necesita estar en un espacio de integración)
2. 融合不同模态的检索结果──
3. 跨模态引用来源的生成依据关联──
4. 覆盖跨模态信号的评估指标──

En el año 2025 se obtiene la misma clasificación.

## 概念(El concepto)

### 跨模态检索(recuperar en modo transmódico)

给定模态 A 的查询,检索模态 B 的文档──有三种模式:

1. 共享嵌入空间──CLIP 和 CLAP 在共享空间产生文本 + 图像 / 文本 + 音频嵌入──跨模态余弦相似度可直接使用──仅限 CLIP 训过的配对──

2. 逐模态编码器 + 转换──文本编码器 + 图像编码器 + 在空间之间映射的小型转换模块──包括 Gupta等人的 Sen2Sen 和其他 2024年设计──灵活,但增加复杂性──

3. 将视觉语言模型(VLM) como codificador. Utilizar VLM 隐藏状态作为检索表示. Cualquier modelo de VLM 支持都可使用.

选择:文本 + 图像用 CLIP / SigLIP 2;文本 + 音频用 CLAP; buscar en el transcurso de la línea de trabajo

### 融合策略(Estrategias de fusión)

检索到了 10 个结果:5 张图像、3 段文本、2 个音频片段──¿Cómo se puede combinar?

Por ejemplo, el modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de un modelo de

基于注意力融合──拼接所有检索项,让小型注意力网络赋权──需要训练──

MoE 融合──门控网络路由到模态专属专家── diferentes tipos de consultas adoptan diferentes rutas; problemas de visión dan a las imágenes más alto peso──

Si el A/B 测试 muestra que hay un beneficio claro en tu área, vuelve a subir a MoE。

### 生成依据关联(Terrizaje generacional)

LLM 应引用支每主张的检索项──对多模态:

- 文本来源: estándar cita `[1]`¿Qué es eso?
- 图像来源:`[img 3]`, con una breve descripción.
- 音频:`[audio 2 at 0:34]`¿Qué es eso?

Utilizando con base en datos relacionados entrenamiento generador: cada uno de los objetivos de entrenamiento están marcados por la fuente de indices.

### 2025 年综述(Las encuestas de 2025)

Abootorabi 等人(arXiv:2502.08826,以任意模态提问(Ask in Any Modality) ):多模态 RAG 分类──覆盖检索、融合、生成──覆盖面最广──

Mei 等人(arXiv:2504.08748,多模态 RAG 综述(A Survey of Multimodal RAG) ):侧重子任务基准和故障模式──对评估设计有用──

Zhao 等人(arXiv:2503.18016):面向视觉的综述──对 ColPali 系列工作介绍较强──

阅读三者可了解 Hasta el mejor nivel tecnológico de la primavera de 2025 ∼ la mayoría de los problemas siguen sin resolver―

### MuRAG:奠基论文 (MuRAG  el documento fundacional)

MuRAG (en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés MuRAG, en inglés, MuRAG, en inglés, MuRAG, en inglés, MuRAG, en inglés, MuRAG, en inglés, MuRAG, en inglés, MuRAG, en inglés, en inglés, MuRAG, en inglés, en inglés, MuRAG, en inglés, en inglés, MuRAG, en inglés, en inglés, MuRAG, en inglés, en inglés, en inglés, MuRAG en inglés, en inglés, en inglés, MuRAG en inglés, en inglés, MuRAG en inglés, en inglés, en inglés, MuRAG en inglés, en inglés, en inglés, en inglés, MuRAG en inglés, en inglés, en inglés, React, en inglés, React, en inglés, en inglés, React, en inglés, en inglés, en inglés, en inglés, en inglés, React, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, en inglés, React, en anglais, acrónisD en anglais, en anglais, acrónisled, en inglés).

### Ejemplo de 生产旅行规划器 (un ejemplo de planificador de viajes de producción)

Help me find a quiet, has natural light de pura y simple comida de la mañana.

流水线:

1. 分解查询──安静 → 音频/评论关键词;纯素早餐 → 菜单项;自然光 → 图像特征──
2. 逐模态检索:
   - En comentarios realizar un examen de texto: 纯素早餐,环境安静──
   - En el restaurante fotos realizar imágenes de búsqueda:
   - En el ambiente de la película de sonido realizar un registro de sonido: 低分贝,无音乐──
3. 融合分数── cada restaurante tiene un número de integrantes──
4. Antes de la presentación del informe, el presidente de la Comisión de Comercio y Comercio de la República de China, José Manuel Barrera, dijo que el proyecto de ley de la Unión Europea (UE) no se aplicará a la Unión Europea.

Este es un gran número de RAG. Cada modelo se completa sólo por los signos que el texto deja.

### 智能体式多模态 RAG(Agente multimodales RAG)

Más saltos: Si la primera consulta no regresa a la respuesta de alta confianza, LLM se modificará la consulta y volverá a buscar.

- 检索初始前 10 个结果 → LLM 提出太了, 选 <40 dB → 再次检索──
- 检索图像 → LLM 发现一张含有菜单 → 检索菜单文本 → 回答──

Aumenta la complejidad, pero puede procesar una sola consulta que no puede procesar.

### 评估(Evaluación)

跨模态评估 todavía no está maduro.

- Cada uno de ellos tiene un nombre.
- 融合后前 k 个结果的准确率──
- El trabajo de la gente en el campo de la investigación.
- 任务专属指标(完成的预订、发生的购买)

没有标准基准覆盖所有模态──多数论文在领域专属任务上评估──

```figure
contrastive-matrix
```

## 动手使用(Use It)

`code/main.py`¿Qué es esto ?

- Tres modelos de búsqueda de texto, imágenes y sonidos, en el lenguaje de los restaurantes de intercambio.
- Uso de configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la configuración de la cuidad.
- 输出带引用最终答案的生成器──
- 置信度较低时改写查询的简单智能体循环──

## 交付成果(Envío)

本课产 出  `outputs/skill-multimodal-rag-designer.md` especificaciones de productos, diseño de los investigadores, la integración, los generadores y la evaluación de los procesos de consulta multimodal.

## 练习(Ejercicios)

1. 提出医疗分诊多模态 RAG:查询 = 伤处照片 + 文本症状── ¿Qué modelos de qué conocimientos de la biblioteca de la investigación?

2. ¿Qué MOE fusion puede evitar el fallo?

3. 阅读Abootorabi等人的分类(第3节)。三种经典子问题是什么? ¿Cómo se proyecta el producto que elijas?

4. ¿Qué indicadores cubren la imagen llamada de vuelta, la llamada de voz y la corrección integral?

5. 智能体式多跳 RAG tiene retraso en cada vuelo y retorno. ¿Cuál es la tasa de precisión de la información?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 跨模态检索（Cross-modal retrieval） | “用一种模态查询，检索另一种” | 文本查询检索图像；图像查询检索文本；需要共享空间或转换器 |
| 分数融合（Score fusion） | “合并分数” | 对逐模态检索分数加权求和；最简单的融合 |
| MoE 融合（MoE fusion） | “按模态路由的专家” | 门控网络为每个查询选择信任哪种模态的分数 |
| 有据生成（Grounded generation） | “引用来源” | 答案中的每个主张都标注来源索引 |
| MuRAG | “首个多模态 RAG” | 奠定多模态 RAG 模式的 2022 年论文 |
| 智能体式多跳（Agentic multi-hop） | “改写并重试” | 首轮置信度较低时，LLM 重新查询检索器 |

## 延伸阅读(Lea más)

- [Abootorabi 等人：以任意模态提问（Ask in Any Modality，arXiv:2502.08826）](https://arxiv.org/abs/2502.08826)
- [Mei 等人：多模态 RAG 综述（A Survey of Multimodal RAG，arXiv:2504.08748）](https://arxiv.org/abs/2504.08748)
- [Zhao 等人：视觉 RAG 综述（Vision RAG Survey，arXiv:2503.18016）](https://arxiv.org/abs/2503.18016)
- [Chen 等人：MuRAG（arXiv:2210.02928）](https://arxiv.org/abs/2210.02928)
- [Liu 等人：REACT（arXiv:2301.10382）](https://arxiv.org/abs/2301.10382)
