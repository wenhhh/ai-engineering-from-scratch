# 视频语言模型:时间词元与定位(Modelos de lenguaje de vídeo: Tokens temporales y Grounding)

> 视频不是一叠照片──5 秒段包含因果序、动作动词和事件时刻,图像模型无法表达这些内容──Video-LLaMA(Zhang 等人,2023年6月) lanzó el primer modelo de video abierto con capacidad de vista audible en el mundo.

**Type:** Build
**Languages:** Python（标准库，帧采样器 + 时间定位评估器）, TypeScript
**Prerequisites:** 阶段 12 · 08（LLaVA-OneVision）
**Time:** ~180 分钟

## 学习目标 (Objetivos de aprendizaje)

- Explicar por qué el tiempo de la posición de código puede ser independiente de la calidad del programación de vídeo.
- En el punto de vista de la cantidad de palabras por segundo y la precisión de ubicación, comparación media, la tasa de movimiento y la tasa de eventos.
- 描述每片段 Q-former(Video-LLaMA) 逐池化(Video-LLaVA) 和逐词元时间对齐 M-RoPE(Qwen2.5-VL)
- 列出四个视频基准:VideoMME,TempCompass,EgoSchema,Video-MMMU, y también en el mundo de la música.

## 问题(El problema)

30 FPS de 1 minuto de vídeo tiene 1800 ──按每 196 视觉词元计算(224 分辨率的 ViT-B), en total 352k 词元, más que cualquier LLM de 2024 

Hay tres estrategias de reducción:

1. Para la evaluación de la calidad de la producción, el contenido de la producción se basa en la selección de 1 a 8 FPS.
2. Se puede realizar una fuerte acumulación de cada uno de los bloques de imágenes (con 3x3 o 4x4 双线性池化) ⋅
3. 通过 Q-former 压缩,将16 片段作为输入,输出64 个词元──

Cada tipo de peso es diferente. Disminución de tiempo, pérdida de espacio, pérdida de espacio.

时间位置编码是另一个维度:模型如何知道第5 在第6 之前?选项包括简单一维时间旋转位置编码(RoPE,Video-LLaMA) 、学习式时间嵌入(Video-LLaVA) 和时间对齐 M-RoPE(Qwen2.5-VL,完整三维) 👇

## 概念(El concepto)

### Video-LLaMA: cada片段 Q-former + 音频分支(Video-LLaMA: Q-former por clip + rama de audio)

Video-LLaMA(2023) es el primer video abierto LLM.

- Es decir, 8 segundos.
- 逐 ViT 特征 -> 在全部 16 上执行交叉注意力视频 Q-former -> 32 个可学习查询 -> LLM。
- Y行音频分支:波形 -> ImageBind 音频编码器 -> 音频 Q-former -> 32 个查询 -> LLM。

优势:视听联合推理──弱点:片段长度固定,不支持任意时间定位──

### VideoChat y Video-LLaVA

VideoChat mantiene la forma de Video-LLaMA, pero elimina el audio频并简化架构──Video-LLaVA(Lin 等人,2023) en el entrenamiento con un codificador de imágenes y vídeos (先对齐,再投影), se obtiene un acuerdo.

两者都无法处理长视频,都是8-16 系统──

### Qwen2.5-VL y tiempo en línea M-RoPE)

Qwen2.5-VL mantiene la M-RoPE de Qwen2-VL (M-RoPE), con un módulo de movimiento de tiempo en el tiempo, y se denomina posteriormente a la versión de la misma idea como TMRoPE (Time-aligned Multimodal RoPE)

Diferencias clave entre simple tiempo de inserción:

- Utiliza el tiempo absoluto, y no la indicación. El modelo que ves es en 4.2 segundos, no en 15 segundos.
- 按词元旋转,而非按片段──每视觉词元根据自己的时间独立旋转──
- 兼容动态率──如果这里按2 FPS、那里按4 FPS 采样,时间对齐 M-RoPE 原生支持这种不均间隔──

时间对齐 M-RoPE 支持猫在几秒跳起?                                                                                                                                                                                                                                                      

### 采样策略(Estrategias de muestreo de marco)

均采样: en todo el tiempo内均采样 N ──简单,但会丢失运动峰值──

动态率(Dynamic FPS): Según la intensidad del movimiento se adapta a la muestra, se realiza una muestra más intensa de la muestra.

事件驱动:运行轻量检测器, 在动作发生处增加采样──VideoAgent 使用该方式──

关键 + 上下文: 在镜头边界及其相邻的若干采样――用于电影类内容――

### 逐池化(La piscina por marco)

En el caso de los números de la serie de datos, el número de palabras de la serie de datos de la serie de datos de la serie de datos de la serie de datos de la serie de datos de la serie de datos de la serie de datos de la serie de datos de la serie de datos de la serie de datos de la serie de datos de la serie de datos de la serie de datos de la serie de datos de la serie de datos de la serie de datos de la serie de datos de la serie de datos de la serie de datos de la serie de datos de la serie de datos de la serie de datos de la serie de datos de la serie de datos de la serie de datos de la serie de datos de la serie de datos de la serie de datos de la serie de datos de datos de la serie de datos de datos de la serie de datos de datos de la serie de datos de datos de la serie de datos de datos de la serie de datos de datos de la serie de datos de datos de la serie de datos de datos de la serie de datos de datos de la serie de datos de datos de la serie de datos de datos de datos de la serie de datos de datos de la serie de datos de datos de datos de la serie de datos de datos de la serie de datos de datos de datos de la serie de datos de datos de la serie de datos de datos de la serie de datos de datos de la serie de datos de datos de la serie de datos de datos de la serie de datos de datos de la serie de datos de datos de la serie de datos de datos de la serie de datos de la serie de datos de datos de la serie de datos de la serie de datos de datos de la serie de datos de la serie de datos de datos de la serie de datos de datos de la serie de datos de datos de la serie de datos de datos de la serie de datos de la serie de datos de la serie de datos de la serie de datos de datos de la serie de datos de la serie de datos de la serie de la serie de datos de la serie de datos de la serie de la serie de datos de datos de la serie de datos de la cual se trata de datos de la cual se trata de la cual se trate de un año de la cual se trate de la cual se trate de la cual se haya registrado de la cual se haya sido publicado en cuenta de la cuenta de la cuenta de un año de un año de la cual se haya de la cual se haya de

3x3 双线性池化将每缩小至64个词元 -> 5 分钟共19200个词元──这是大多数任务的合适折中点──

对于空间细节比不重要智能体工作流,可使用更强的池化(6x6 -> 每 16个词元) ⋅

### Cuatro puntos de referencia de vídeo)

- VideoMME: comprensión de vídeo completo, cobertura短、中、长视频──
- TempCompass: 细粒度时间推理, 之前 / 后问题──
- EgoSchema:长时域第一人称视频──
- Video-MMMU:多模态、多学科视频问题──

完整的视频 VLM 评估应覆盖四者──它们强调不同维度:TempCompass 专注顺序,EgoSchema 专注 3+ 分钟推理,VideoMME 跨越多种时长──

### 定位输出格式(Formatos de salida de fondo)

时间定位的输出格式:

- Liberativtext:Kat se levanta en aproximadamente 4 segundos.
-  estructurado JSON:`{"event": "jump", "start": 4.1, "end": 4.3}`◊ Qwen2.5VL                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       
- 基于词元:特殊的 `<time>4.1</time>`词元与答案交错──部分视频模型 adopta este método; mientras que Qwen2.5VL codifica el tiempo en el ID de posición M-RoPE, y lo hace en formato de texto o JSON 作答──

基于词元的格式对下游使用最准确──Qwen2.5-VL de JSON 输出格式可以直接解析──

### 2026 年最佳实践(2026 mejores prácticas)

对于2026年的视频 VLM:

- 编码器:SigLIP 2 或原生分辨率 ViT, y en LLM 中配合时间对齐 M-RoPE(Qwen2.5-VL)
- 采样:动态率(de acuerdo con el movimiento seleccion 1-4), establecer el máximo数上限──
- 逐池化:3x3 双线性──
- 输出:包含时间和事件字段的结构化 JSON。
- 基准: tareas generales con VideoMME + TempCompass;长时域 con EgoSchema。

```figure
video-temporal-patches
```

## 动手使用(Use It)

`code/main.py`包含:

- 均与动态 率采采器──
-  simplificación del tiempo de localización evaluador: dado que ocurre en el tiempo T de  verdadera marca  eventos y modelos de salida, en el rango de capacidad de evaluación de la precisión.
- Por ejemplo, el tiempo de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de la película de

## 交付成果(Envío)

本课产 出  `outputs/skill-video-vlm-frame-planner.md` En el caso de los equipos de control, el equipo de control de datos de los equipos de control de datos de los equipos de control de datos de los equipos de control de datos de los equipos de control de datos de los equipos de control de datos de los equipos de control de datos de los equipos de control de datos de los equipos de control de datos de los equipos de control de datos de los equipos de control de datos de los equipos de control de datos de los equipos de control de datos de los equipos de control de datos de los equipos de control de datos de los equipos de control de datos de los equipos de control de datos de datos de los equipos de control de datos de datos de los equipos de control de datos de datos de datos de los equipos de control de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de cuentas de cuentas de cuentas de cuentas de datos de cuentas de datos de datos de cuentas de datos de cuentas de datos de datos de cuentas de datos de cuentas de cuentas de datos de cuentas de datos de datos de cuentas de datos de cuentas de cuentas de datos de cuentas de datos de cuentas de cuentas de datos de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas de cuentas

## 练习(Ejercicios)

1. 对于3分钟演示,选择均还是动态率采样――用词元数论证――

2. ¿Qué capacidad de simple tiempo de inserción no puede proporcionar el M-RoPE?

3. 编写 VLM 可以学习输出时间定位 JSON 模式──包含错误情况──

4. ¿Por qué es mejor entrenar entre el editor de imágenes y el editor de vídeo?

5. Según la clasificación de VideoMME, hasta 2026, ¿cuál es la diferencia entre el modelo abierto más fuerte y el modelo patentado más fuerte? ¿Cuál de ellos se debe al código de tiempo, y no a la escala de LLM básica?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 时间定位（Temporal grounding） | “带时间定位的答案” | VLM 输出事件发生的具体时间戳范围 |
| 时间对齐 M-RoPE（Time-aligned M-RoPE） | “TMRoPE” | 时间轴跟随绝对时间戳的三维旋转位置编码；Qwen2.5-VL 将其用于视频，Qwen2.5-Omni 将其音视频形式命名为 TMRoPE |
| 动态帧率（Dynamic FPS） | “运动感知采样” | 高运动片段采更多帧，静态片段采更少帧 |
| 帧池化（Frame pooling） | “逐帧空间压缩” | 在进入 LLM 前，通过双线性插值减少每帧图像块 |
| 视频 Q-former（Video Q-former） | “片段压缩器” | 将 N 帧映射为 K 个可学习查询的交叉注意力瓶颈 |
| VideoMME | “视频基准” | 全面的短、中、长视频基准，包含 2500+ 个样本 |

## 延伸阅读(Lea más)

- [Zhang 等人：Video-LLaMA（arXiv:2306.02858）](https://arxiv.org/abs/2306.02858)
- [Li 等人：VideoChat（arXiv:2305.06355）](https://arxiv.org/abs/2305.06355)
- [Lin 等人：Video-LLaVA（arXiv:2311.10122）](https://arxiv.org/abs/2311.10122)
- [Qwen 团队：Qwen2.5-VL（arXiv:2502.13923）](https://arxiv.org/abs/2502.13923)
- [Lin 等人：VILA-1.5（arXiv:2312.07533）](https://arxiv.org/abs/2312.07533)
