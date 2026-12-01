# 百万词元上下文中的长视频理解(Comprensión de vídeo largo en el contexto de millones de palabras)

> 1 小时、24 FPS de 4K video a través de imágenes de bloques de división y emplazamiento, generará aproximadamente 6 millones de palabras. 2 horas de programación de podcasting.

**Type:** Build
**Languages:** Python（标准库，大海捞针模拟器 + 智能体式检索路由器）, TypeScript
**Prerequisites:** 阶段 12 · 17（视频时间词元）
**Time:** ~180 分钟

## 学习目标 (Objetivos de aprendizaje)

- 计算不同率和池化配置 下长视频的视觉词元总数──
- 解释四条扩展路径:直接扩大上下文(Gemini 1.5)、环形注意力(LWM)、词元压缩(LongVILA / Video-XL)、智能体式检索(VideoAgent)。
- En la actualidad, el número de usuarios de videojuegos en el mundo se ha reducido a un total de 10 millones de dólares.
- Por 30 minutos de video diseño gran mar de aguja de prueba,并测量特定分钟位置的召回率──

## 问题(El problema)

采用Qwen2.5-VL 大小的图像块,在384 原生分辨率下,单约有729个词元──使用3x3 池化后,每为81个词元──30 分钟片段按1 FPS 采样 = 1800  = 145,800个词元──2025年开放 VLM 勉强可以处理──若为2 FPS,则有291,600个词元,只有最大的下文才能容纳──

2 horas de películas en 1 FPS bajo hay 583 mil palabras.

De ahí surgieron cuatro vías de expansión:

## 概念(El concepto)

### 路径 1: directa扩大上下文(Caminado 1: contexto bruto (Gemini 1.5, Claude Opus))

Usar más hardware para resolver problemas.

Gemini 1.5 Pro 发布时支持 1M 词元; Gemini 1.5 Ultra 达到 10M; Gemini 2.5 Pro 能可靠处理数小时视频──论文(arXiv:2403.05530) registró un 99,7% de llamadas de granja en el rango de aproximadamente 9.5M 词元──

工程实现:带储层次结构 (局部 + 全局 + 稀疏) de la gestión de la gestión de datos, además de los expertos mixtos (MOE) de la gestión de datos, para mejorar la eficiencia de la gestión de datos.

### 路径 2:环形注意力(Paseo 2: Atención a los anillos (LWM, LongVILA))

环形注意力将长序列分布在设备组成的环上, cada dispositivo guarda un segmento de un bloque. 环形注意力将分块发送到下一个设备.

LWM ((Liu 等人,2024) adoptó este método para entrenar el modelo de 1M 词元上下文模型── de cada dispositivo de memoria con su gran tamaño de almacenamiento, por lo que el aumento de los dispositivos puede extenderse de manera lineal en la siguiente.

LongVILA(arXiv:2408.10188) utilizará este modelo para VLM──1400 视频、每 192 个词元 = 268k 上下文, utilizando 8 路并行的环形注意力训练──

### 路径 3:词元压缩(Paseo 3: Compresión de tokens (Video-XL, LongVA))

Más fácil es realizar una puesta en marcha de la LLM antes de ver la secuencia.

Video-XL(arXiv:2409.14485) Usando la palabra de resumen de la vista: cada fragmento contiene N   para producir una palabra de resumen, para que ese N  ejecute la atención.

LongVA 通过长上下文迁移技术将 LLM 上下文从200k 扩展到2M──先在长上下文文文上训练,再通过共享表示迁移到长上下文视频──

词元压缩以特定时间的召回率换取可扩展性──模型大致知道发生了什么,但有时会遗漏精确──

### 路径 4:智能体式检索(Caminos 4: Recuperación de agentes (VideoAgent))

No se envía el vídeo completo en el LLM, sino que se envía el vídeo como una base de datos, con el LLM  consulta.

VideoAgent ((arXiv:2403.10517):

1. LLM 阅读问题──
2. LLM Solicitación de examen herramienta de búsqueda de los segmentos relacionados
3. 工具返回匹配片段的时间──
4. LLM                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            
5. LLM  organización de respuesta, o de envío de consultas posteriores.

Esto es lo que se hace en el LLM como modelo de inteligencia.

### La Comisión de Agricultura y Desarrollo de la Agricultura (CAP)

标准长上下文测试: en el video, inserta un marcado visual o textual único, y vuelve a presentar una pregunta que necesita recordar para poder responder.

Indicador:不同视频长度和标记位置 下 Recall@k。

Gemini 2.5 Pro obtuvo un >99% de la tasa de recuperación en el video de 90 minutos.

En 2+ horas de vídeo, VideoAgent puede igualar o superar el modelo original, porque siempre que el instrumento sea lo suficientemente bueno, la búsqueda puede encontrar la raíz.

### 选择哪条路径(Qué camino elegir)

对于要求前沿准确率的15 分钟片段:开放 72B + 原生上下文通常可行──选择 Qwen2.5-VL-72B──

对于30分钟至1小时内容:开放方案使用LongVILA或Video-XL;闭源方案使用Gemini 2.5 Pro──质量门很重要,前沿要求应选闭源──

对于2+ 小时内容:使用视频Agent或类似检索模式──也可以先压缩成较小块的摘要,再输入分层摘要──

### Modelo de producción de 2026

实践中,生产长视频流水线 adopta el esquema mixto:

1. Para todo el vídeo, el porcentaje de ejecuciones se ha incrementado a 100 mil palabras.
2. 交给72B VLM 生成全局摘要──
3. Si el usuario plantea una pregunta detallada, para extraer la información, se puede realizar un examen inteligente.

Se combina con el tratamiento directo del texto siguiente para la comprensión general y la búsqueda de detalles locales.

```figure
mm-video-token-budget
```

## 动手使用(Use It)

`code/main.py`¿Qué es esto ?

- 计算不同率与池化配置下, desde 1 分钟 hasta 3 小时视频的词元预算──
- 模拟大海捞针测试: en cualquier momento插入标记, planteando problemas, calcular la tasa de recolección
- 包含智能体式检索路由模拟器, seleccionar un determinado segmento de envío a la VLM.

运行预算表,体会规模差距──

## 交付成果(Envío)

本课产 出  `outputs/skill-long-video-strategy-planner.md` Dado el tiempo de la película y la complejidad de la consulta, se escoge entre la expansión directa de la siguiente, la compresión y la consulta inteligente, y se calcula la espera de retraso y la calidad.

## 练习(Ejercicios)

1. 45 minutos de charla, 1 FPS, por cada  81 词元── ¿Cuál es el número total de palabras? ¿Qué modelos de palabras podemos incluir en el siguiente?

2. ¿Qué es el formato de la consulta?

3. En 1 小时视频上比较直接使用上下文的 Qwen2.5-VL-72B(80k 上下文) con VideoAgent(Claude 3.5 + 检索) ――¿Quién tiene un retraso más alto?¿Quién tiene un retraso más bajo?

4. El tiempo de la serie se expande a medida que el número de dispositivos se expande, mientras que el volumen de la concentración total se mantiene en segundo lugar.

5. 阅读双子座 1.5 第5节 大海捞针测试――论文 ¿Qué se ha encontrado en la tasa de recomposición de 1M y 10M 词元边界处?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 直接扩大上下文（Brute context） | “只是更多词元” | 将 LLM 上下文扩展到数百万词元，一次处理所有内容 |
| 环形注意力（Ring attention） | “LWM 式并行” | 每台设备保存分块并轮转的分布式注意力模式 |
| 词元压缩（Token compression） | “摘要词元” | 在 LLM 前通过可学习压缩器减少每片段的词元 |
| 大海捞针（Needle-in-haystack） | “NIH 测试” | 在随机位置插入独特标记，测试时要求模型回忆 |
| 智能体式检索（Agentic retrieval） | “LLM 作为查询规划器” | LLM 请求检索工具查找相关片段，通过 VLM 阅读并组织答案 |
| VideoAgent | “视频检索模式” | 典型的智能体式检索设计：问题 -> 工具 -> 片段 -> 答案 |

## 延伸阅读(Lea más)

- [Gemini 团队：Gemini 1.5（arXiv:2403.05530）](https://arxiv.org/abs/2403.05530)
- [Liu 等人：LWM / RingAttention（arXiv:2402.08268）](https://arxiv.org/abs/2402.08268)
- [Xue 等人：LongVILA（arXiv:2408.10188）](https://arxiv.org/abs/2408.10188)
- [Shu 等人：Video-XL（arXiv:2409.14485）](https://arxiv.org/abs/2409.14485)
- [Wang 等人：VideoAgent（arXiv:2403.10517）](https://arxiv.org/abs/2403.10517)
