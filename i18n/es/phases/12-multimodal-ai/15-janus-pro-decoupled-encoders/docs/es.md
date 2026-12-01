# Janus-Pro:统一多模态模型的解编码器 (Encodificadores descoplados para modelos multimodal unificados)

> 统一多模态模型存在不可避免的矛盾──理解需要语义特征,即SigLIP或DINOv2 输出、富含概念级信息的向量──生成需要便于重建编码,即能组合回原出清晰像素的向量化(VQ)词元──单个编码器无法兼容这两个目标──Janus(DeepSeek,2024年10月) 和Janus-Pro(DeepSeek,2025年1月) 认为解决办法是停止强:将两编码器解──任务之间共享变换器──Transformer) 主体,但理解课程走走 SigLIP 路径,生成了 VQ 分类搜索器路径──数量规模为7BVA 时,us- 在 GenE DALL-E                                                                                                                                                                 

**Type:** Build
**Languages:** Python, TypeScript（标准库，双编码器路由 + 共享主体信号）
**Prerequisites:** 阶段 12 · 13（Transfusion），阶段 12 · 14（Show-o）
**Time:** ~120 分钟

## 学习目标 (Objetivos de aprendizaje)

- Explicar por qué compartir un único codificador sacrificará la comprensión o la generación de calidad.
- 描述 Janus-Pro 的路由:理解任务的输入使用 SigLIP特征,生成任务的输入和输出都使用 VQ 词元。
-  Tracking ha hecho que Janus-Pro en Janus no lograra éxito en el área de la expansión de la mezcla de datos.
- Conforme a la información que se ha proporcionado en el informe, el equipo de investigación de la Universidad de San Francisco, en el que se encuentra el equipo de investigación de la Universidad de San Francisco, ha sido el primer en obtener información sobre el tema.

## 问题(El problema)

统一模型让理解与生成共享变换器主体──此前的尝试(Chameleon、Show-o、Transfusion)均在两方向使用同一个视觉分词器──这种分词器是一种折中:

- 针对重建(生成)优化:VQ-VAE 能捕获细粒度像素细节, pero los términos que se producen en el sentido de la lengua son más débiles.
- 针对语义(理解) Optimización:SigLIP 嵌入会将猫的图像聚集到猫词元附近,但无法实现良好重建──

Show-o y Transfusión por ello pagó un precio, uno de los cuales la calidad de la dirección se ve claramente perjudicada.

## 概念(El concepto)

### 解视觉编码(Encoderación visual descoplada)

La arquitectura de Janus-Pro se dividirá en dos equipos de código:

- Comprender el camino. 输入图像 → SigLIP-SO400m → 2 层多层感知机 (MLP) 变换器主体.
- 生成路径──输入图像(如果以现有图像为条件)→ VQ 分词器 → 词元 ID → 变换器主体──
- 输出生成──变换器预测的图像词元 → VQ 解码器 → 像素──

变换器主体共享──主体上游和下游的所有部分都针对各自的任务──

输入通过提示词格式区分:`<understand>`标签路由到SigLIP;`<generate>`路由到VQ── también puede determinar el camino según la tarea oculta─

### ¿qué vale? ¿Por qué funciona esto?

Comprender la pérdida de recepción SigLIP características, CLIP 风格预训已经使这些特征适合表示语义相似性――由于 los elementos de entrada son más adecuados para la tarea, el rendimiento de los modelos de percepción es superior a Show-o / Transfusión――

Productos de pérdida de producción reciben VQ 词元,分词器 ya han optimizado estos términos en la reconstrucción.

El objeto de los cambios de datos es el objeto de los cambios de datos y de los parámetros.

### Número de datos: Janus vs Janus-Pro

Janus (original, arXiv 2410.13848) introdujo información, pero la escala es menor, pero la escala es menor, 1.3B 参数,数据有限)

- 参数 aumentó hasta 7B (original: 1.3B)
- 阶段 1 (对齐) 图文对对从72M 增加到90M
- 阶段 2 (统一训练) de datos aumentó de 26M a 72M.
- 阶段 3 新增 200k 条 imágenes generando instrucciones muestreo

El resultado es: Janus-Pro-7B en MMMU arriba con LLaVA equivalente (60.3 contra aproximadamente 58), y en GenEval arriba superó DALL-E 3 (0.80 contra 0.67) ;; un modelo abierto, en las dos direcciones de la capacidad de unidad tiene competencia ;;

### JanusFlow:整流流变体(JanusFlow  la variante de flujo rectificada)

JanusFlow(arXiv 2411.07975) sustituirá el VQ 生成路径为整流流(Retified flow) generar路径(连续) 👍 Este desglose se ha convertido en un SigLIP + utilizado para entender el generar整流流──质量上限进一步提高──架构仍然是解编码器加共享主体──

### 共享主体的职责(El trabajo del cuerpo compartido)

变换器主体处理统一序列, pero face face to two kinds of input distribution── su función es:

- 对于理解:接收 SigLIP 特征 + 文本词元 → 自回归地输出文本。
- 对于生成:接收文本词元 +(可选的图像 VQ 词元)→ 自归地输出图像 VQ 词元。

Cada uno de los bloques del eje no tiene un modelo de propiedad de peso.

Es decir, esto significa que Janus-Pro 的主体 puede ser iniciado desde el pre-training LLM 初始化──Janus-Pro 确实从DeepSeek-MoE-7B初始化── Esta opción es crucial: LLM 提供了纯从头训练的统一模型难以达到的推理能力──

### Con el InternVL-U (Comparado con el InternVL-U)

El programa de trabajo de la UVL-U (InternVL-U) (第 12.10 课) es el siguiente programa para el año 2026:

- El trabajo de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de las organizaciones de la organización de la organización de las organizaciones de la organización de la organización de las organizaciones de la organización de la organización de las organizaciones de la organización de las organizaciones de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de los grupos de
- 解编码器路由(SigLIP 输入,VQ + 扩散头输出)
- 统一的理解 + 生成 + 编辑。

InternVL-U incorporó la arquitectura de Janus-Pro a un marco más amplio.

### 局限(Limites)

解编码器 aumentó la complejidad de la arquitectura. 需要训练两个分词器,维护两条输入路径,应对两组故障模式.

对于不需要理解的产品,Janus-Pro's capacity exceeds demand,应选择稳定扩散3 /流动模型──

Para los productos que necesitan ambos, Janus-Pro es hoy un referente a la arquitectura abierta.

```figure
l5-janus-decouple
```

## 动手使用(Use It)

`code/main.py`模拟 Janus-Pro 路由:

- 两个模拟编码器:类 SigLIP 编码器(生成 256 维语义向量) y类 VQ 编码器(生成整数编码)
- Una función de etiqueta de tarea seleccionar el código de la sugerencia de un código de trabajo.
- Un tema compartido (en su lugar) es que, independientemente de la secuencia de palabras que proviene de la codificadora, todos pueden procesarlas.
- Desde la fase 1 (en inglés) hasta la fase 3 (en inglés)

印打3 个示例的路由路径:图像问答、文生图(T2I) 图像编辑──

## 交付成果(Envío)

本课产 出  `outputs/skill-decoupled-encoder-picker.md` Dado que se espera que al mismo tiempo se obtenga un producto de calidad de vida y comprensión de calidad cercana, se elija entre Janus-Pro、JanusFlow y InternVL-U, y se propone una propuesta de tamaño de datos específica.

## 练习(Ejercicios)

1. Janus-Pro-7B en GenEval arriba supera a DALL-E 3 ⋅ explica por qué un modelo 7B  abierto puede ser compatible en la generación en el frente de modelo especializado, pero no puede hacerlo en el entendimiento ⋅

2. 实现路由函数:给定提示词文本,将其分类为 `understand`O `generate`¿Cómo tratar este tipo de palabras?

3. JanusFlow reemplazará el VQ  ruta por el flujo completo                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             

4. Para Janus-Pro 架构 propone la cuarta tarea, mediante la reapreciación de un despliegue 编码器来处理──例如:图像分分 (图像分) DINO 风格) 深度 (图像分) MiDaS 风格) 

5. 阅读Janus-Pro 第 4.2 节关于数据规模扩展的内容―― Comparado con Janus, ¿cuál es el paso de datos que más contribuye a mejorar la calidad de la imagen en la vida?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 解耦编码（Decoupled encoding） | “两个视觉编码器” | 每个方向使用独立的分词器或编码器：理解侧面向语义，生成侧面向重建 |
| 共享主体（Shared body） | “一个变换器” | 单个变换器处理任一编码器的输出；没有模态专属权重 |
| 用于理解的 SigLIP（SigLIP for understanding） | “语义特征” | CLIP 系列视觉塔，提供丰富的概念特征，但重建能力较弱 |
| 用于生成的 VQ（VQ for generation） | “重建编码” | 能清晰解码还原为像素的向量量化词元 |
| JanusFlow | “整流流变体” | 用连续流匹配生成头取代 VQ 的 Janus-Pro |
| 路由标签（Routing tag） | “任务标签” | 选择输入编码器的提示词标记（`<understand>` / `<generate>`） |

## 延伸阅读(Lea más)

- [Wu 等人：Janus（arXiv:2410.13848）](https://arxiv.org/abs/2410.13848)
- [Chen 等人：Janus-Pro（arXiv:2501.17811）](https://arxiv.org/abs/2501.17811)
- [Ma 等人：JanusFlow（arXiv:2411.07975）](https://arxiv.org/abs/2411.07975)
- [InternVL-U（arXiv:2603.09877）](https://arxiv.org/abs/2603.09877)
- [Dong 等人：DreamLLM（arXiv:2309.11499）](https://arxiv.org/abs/2309.11499)
