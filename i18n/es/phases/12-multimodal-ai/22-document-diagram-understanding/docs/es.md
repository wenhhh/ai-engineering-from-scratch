# 文档与图示理解 (entendimiento del documento y el diagrama)

> 文档不是照片──PDF、科学论文、发票或手写表单单具有布局、表格、图示、脚注、页眉和语义结构,普通图像理解无法捕获这些内容──视觉语言模型(VLM) anterior técnica是流水线:Tesseract 光学字符识别(OCR) + LayoutLMv3 + 表格提取启发式规则──VLM 浪潮使用直接输出结构标记的免它:Donut(2022) ‧Nougat(2023) ‧DocLLM(2023) ⋅2026年课程,前沿做法将页面图像以2576px 原生分辨率输入Claude Opus 4.7,解构标签随之而出──获得输出文件输出时间三段 AI 记载

**Type:** Build
**Languages:** Python（标准库，布局感知文档解析器骨架）, TypeScript
**Prerequisites:** 阶段 12 · 05（LLaVA），阶段 5（自然语言处理）
**Time:** ~180 分钟

## 学习目标 (Objetivos de aprendizaje)

- 解释文档 AI de tres épocas:OCR 流水线、免 OCR、VLM 原生──
- 描述 LayoutLMv3 的三种输入流:文本、布局(边界框)、图像块,以及统一掩码──
- Por ejemplo, el nombre de la persona que ha sido nombrada en el documento de trabajo de la Universidad de Nueva York, en el que se encuentra el nombre de la persona que ha sido nombrada en el documento de trabajo de la Universidad de Nueva York, en el que se encuentra el nombre de la persona que ha sido nombrada en el documento de trabajo de la Universidad de Nueva York.
- Para nuevos objetivos (en inglés)

## 问题(El problema)

 Comprender este PDF es más difícil que parecer.

- 文本内容(90% 的信号)
- 布局(页眉、脚注、侧、双格式)
- 表格(行、列、合并单元格)
- 图片与图片──
- Es un libro de escritura.
- 字体与排版 字体与排版 字体与排版 字体与排版 字体与排版 字体与排版 字体与排版 字体与排版 字体与排文 字体与排文 字体与排文 字体

El sistema de envío de votos necesita saber  Total: $1,245 de la esquina derecha, y no de la esquina baja 

## 概念(El concepto)

### 时代 1:OCR 流水线,2021 年前(Era 1  OCR oleoducto (antes de 2021))

经典技术:

1. PDF → Cada página de una imagen
2. OCR) 提取文本及逐词边界框.
3. 布局分析器识别块 (en inglés)
4. 表格结构识别器解析表格──
5. 领域规则 + 正则表达式提取字段──

适用于清晰印刷文本──遇到手写、倾斜扫描、复杂表格和非英语文字就容易失效── cada tipo de fallo de los patrones requiere una configuración de los métodos de tratamiento de los errores.

### El proyecto de ley de la Unión Europea (UE) n.o 525/2014 se ha aprobado en el marco del proyecto de ley de la Unión Europea (UE) n.o 525/2014 y se ha aprobado en el marco del proyecto de ley de la Unión Europea (UE) n.o 525/2014 (UE) n.o 525/2014 (UE) n.o 525/2014 (UE) n.o 525/2014 (UE) n.o 525/2014 (UE) n.o 525/2014 (UE) n.o 525/2014 (UE) n.o 525/2014 (UE) n.o 525/2014 (UE) n.o 625/2014 (UE) n.o 625/2014 (UE) n.o 625/2014 (UE) n.o 625/2014 (UE) n.o 625/2014 (UE) n.o 625/2014 (UE) n.o 625/2014 (UE) n.o 615/2014 (UE) n.o 615/2014 (UE) n.o 615/2014 (UE) n.o 615/2014 (UE) n.o) n.o 615/2014 (UE)

TrOCR(Li 等人,arXiv:2109.10282) Usado en la síntesis con imágenes de texto real en formación de un modificador codificador-descodificador, sustituyendo a Tesseract 经典的卷积神经网络与连接时序分类(CNN-CTC) estructura── en la escritura manual y en muchas lenguas del texto.

### 时代 2: gratis OCR,2022-2023 年(Era 2  libre de OCR (2022-2023))

Primer grupo de OCR  modelo propuesto: completamente saltar a través de la inspección, directamente se proyecta la imagen de la imagen a la salida estructurada.

No hay nada que me haga pensar en eso.
- 编码器-解码器变换器,编码器为Swin-B──
- Exemplos de información: ejemplos de información, ejemplos de información, ejemplos de información, ejemplos de información, ejemplos de información, ejemplos de información, ejemplos de información, ejemplos de información, ejemplos de información, ejemplos de información, ejemplos de información, ejemplos de información, ejemplos de información, ejemplos de información, ejemplos de información, ejemplos de información, ejemplos de información, ejemplos de información, ejemplos de información, ejemplos de información, ejemplos de información, ejemplos de información, ejemplos de información, ejemplos de información, ejemplos de información, ejemplos de información, ejemplos de información, ejemplos de información, ejemplos de información, etc.
- 无OCR、无布局分析、无检测──

No, no, no, no. No, no. No, no. No, no. No.
- 专门在科学论文上训练──
- 输出 LaTeX / Marcado abajo
- 处理公式、多布局、图片──
- Cada arXiv 解析器都会调用模型──

Estos son modelos especiales, no modelos generales.

### LayoutLMv3(2022)

Este es otro camino.

- Tres tipos de entrada: OCR 文本词元、逐词元二维边界框、图像块──
- Para tres modalidades de uso de ocultamiento de la capacitación objetivo:
- Siguiente tarea:分类、实体提取、表格问答──

LayoutLMv3 es basado en el entendimiento de documentos OCR 峰──擅长表单和发票──需要上游OCR──在标准化文档基准上获得VLM 出现前最佳准确率──

### DocLLM(2023)

DocLLM(Wang 等人,arXiv:2401.00908, fue presentado el 31 de diciembre de 2023, por lo tanto, el número de números con el 1 de enero de 2024 ) es el LayoutLM de la generación de cerca.

### 时代 3:VLM 原生,2024 年起(Era 3  VLM-nativo (2024+))

En el año 2024, VLM 已足够好,能够完全替代流水线──将完整页面图像以高分辨率输入 VLM,提出问题,得到答──

- El número de unidades de la LLaVA-NeXT es 336 分块任意分辨率 (en inglés)
- Qwen2.5-VL 动态分辨率原生处理 2048+ 像素──
- Claude Opus 4.7 支持 2576px 文档。
- PaliGemma 2 ([[2024]] 12 月) está dirigida a la formación de documentación y escritura a mano.

La diferencia entre el VLM original y la OCR fluidwaterline se reducirá rápidamente.

- 场景文字(手写 + 印刷,混合文字系统)。
- 带合并单元格的复杂表格──
- 嵌入文中数学公式──
- 带文本标注的图片──

La OCR 流水线 sigue siendo victoriosa en los siguientes aspectos:

- La carga de trabajo de limpieza de gran tamaño, por página tardía es importante.
- 流水线可靠性 (con relación a la seguridad de los fallos de la línea de agua)
-  requisitos auditivos de OCR  de la salida de un entorno supervisado。

### La frontera de Claude 4.7 / GPT-5

En 2576 像素原生输入下, la comprensión de la precisión de los documentos del VLM en la vanguardia se acerca a la humanidad.

- DocVQA:Claude 4.7 约95.1,PaliGemma 2 约88.4,Nougat 约77.3,流水线布局LMv3 约83──
- CÁRTA:Cláude 4.7 约 92.2,GPT-4V 约 78──
- VisualMRC:Claude 4.7 约 94。

La diferencia entre los modelos de origen cerrado y los modelos de lenguaje basado en la resolución propia (LLM) es de 7B.

### Matemáticas y la salida de la lengua latina

El trabajo científico necesita una fórmula precisa LaTeX 输出──Nougat para este proceso de entrenamiento.

对于2026年的科学论文流水线:先用Nougat 处理 PDF,再用VLM 处理难页──

### Handwriting (Escrita de mano)

Este es el subcomitente más difícil. En el contenido de impresión y escritura a mano mezclado (en el formulario de notas de médicos, ya se ha llenado) el coste de la OCR 流水线 sigue siendo superior al VLM.

### 2026 年配方(2026 receta)

 para nuevos proyectos de IA:

- En la actualidad, el número de empresas de la industria de la información se ha reducido a un nivel de producción de productos de la industria de la información.
- 混合文档(科学 + 手写 + 表单):VLM 原生(PaliGemma 2 o Qwen2.5-VL)
- 完整 arXiv 摄取:Nougat 处理数学,VLM 处理图片──
- 监管场景:OCR 流水线 + VLM 验证器 realizar el intercambio de datos

```figure
mm-doc-layout
```

## 动手使用(Use It)

`code/main.py`¿Qué es esto ?

- 简化的布局感知分词器:给定(文本、边界框) 对,生成 LayoutLMv3 风格输入。
- Generador de tareas de modo de trabajo:表单的 JSON 模板──
- Comparar el presupuesto de OCR 流水线、Donut、Nougat 和 VLM original

## 交付成果(Envío)

本课产 出  `outputs/skill-document-ai-stack-picker.md` proporcionar documentación sobre proyectos de IA  campos  tamaño  calidad  supervisión), en OCR 流水线、免 OCR 专用模型和VLM 原生之间选择──

## 练习(Ejercicios)

1. 项目每天处理10M 张发票―― ¿Qué tecnología puede minimizar el costo por página en una tasa de precisión sin pérdida?

2. ¿Por qué el diseño de LMv3 en la presentación de preguntas y respuestas es mejor que el CLIP VLM, pero es más débil en el guión?

3. Nougat 生成 LaTeX── propone un VLM original de salida en LaTeX, mejor que el caso de prueba de Nougat, así como un caso de Nougat 胜出的──

4. 阅读 PaliGemma 2 论文(Google,2024) ――¿Qué datos clave de entrenamiento han aumentado en comparación con PaliGemma 1 para mejorar la precisión de los archivos?

5. 设计满足监管要求的混合方案:OCR 流水线为主,VLM为辅交叉核对. ¿Cómo resolver las diferencias?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| OCR 流水线（OCR pipeline） | “Tesseract 风格” | 分阶段技术栈：检测 -> OCR -> 布局 -> 规则；确定性强，但脆弱 |
| 免 OCR（OCR-free） | “Donut 风格” | 跳过显式 OCR、直接从图像到输出的单个变换器模型 |
| 布局感知（Layout-aware） | “LayoutLM” | 输入包含逐词元边界框坐标；跨模态统一掩码 |
| VLM 原生（VLM-native） | “前沿 VLM” | 直接将高分辨率页面图像输入 Claude/GPT/Qwen VLM；无流水线 |
| DocVQA | “文档基准” | 文档视觉问答标准；被引用最多的分数 |
| 标记输出（Markup output） | “LaTeX / MD” | 用结构化输出格式替代自由文本，使下游自动化成为可能 |

## 延伸阅读(Lea más)

- [Li 等人：TrOCR（arXiv:2109.10282）](https://arxiv.org/abs/2109.10282)
- [Blecher 等人：Nougat（arXiv:2308.13418）](https://arxiv.org/abs/2308.13418)
- [Huang 等人：LayoutLMv3（arXiv:2204.08387）](https://arxiv.org/abs/2204.08387)
- [Kim 等人：Donut（arXiv:2111.15664）](https://arxiv.org/abs/2111.15664)
- [Wang 等人：DocLLM（arXiv:2401.00908）](https://arxiv.org/abs/2401.00908)
