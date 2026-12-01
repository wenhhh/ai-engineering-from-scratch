# Qwen-VL Familia与动态率视频(Qwen-VL Familia y Dinámica-FPS Video)

> Qwen-VL Familia incluye Qwen-VL(2023)、Qwen2-VL(2024)、Qwen2.5-VL(2025)、Qwen3-VL(2025), es el modelo de lenguaje visual abierto más influyente de 2026 ̇ Cada generación toma una decisión de arquitectura, los demás miembros del ecosistema abierto siguen en 12 meses: a través de M-RoPE ̇ logran una resolución de los modos de vida en tiempo completo ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ 

**Type:** Learn
**Languages:** Python, TypeScript（标准库，M-RoPE 编码器 + 动态 FPS 采样器）
**Prerequisites:** 阶段 12 · 06（分块打包，Patch-n'-pack）
**Time:** ~120 分钟

## 学习目标 (Objetivos de aprendizaje)

- 計算 M-RoPE's three axis rotation (tempo, altura, ancho), explica por qué los tres factores faltan.
- Por ejemplo, el número de palabras en un segundo es el número de palabras en un segundo.
- 按顺序说出Qwen-VL de cuatro generaciones de mejoras y sus respectivas habilidades.
- 接入 Qwen2.5 VL 式 JSON 智能体输出格式, de VLM 回答中解析结构化工具调用──

## 问题(El problema)

Qwen-VL 于 2023 年 8 月发布,直接回应 LLaVA-1.5 和 BLIP-2──Qwen 团队针对三个缺口:分辨率、视频、结构化输出──

La resolución:LLaVA-1.5 运行在 336x336,适合照片,却无法胜任中文发票或密集电子表格截图;; La primera innovación de Qwen-VL es 448x448, así como la salida de un marco de frontera basado, para que el modelo pueda señalar la posición del objeto;;

视频:Video-LLaMA 堆叠逐编码器,再送入LLM── se adapta a cortos, pero no se adapta al tiempo que es el señal de la mayoría de los minutos de vídeo──Qwen 团队希望使用单个编码器理解时间──

 Structured output:LLaVA 输出自由文本, mientras que el cuerpo inteligente necesita JSON──Qwen-VL                                                                                                                                                                                                                                                

Qwen-VL Cada generación se expandió en una de estas tres direcciones.

## 概念(El concepto)

### Qwen-VL(2023 年 8 月)

Primera generación utiliza OpenCLIP ViT-bigG/14 编码器(2.5B 参数) 兼容 LLama's Q-Former(1 步、256 查询) y Qwen-7B 基座── Contribuciones incluyen:

- 448x448 de resolución, entonces el nivel más avanzado en el VLM abierto.
- Según el cuadro de referencia: Using带显式坐标词元输出图文对训练──猫位于 <box>(112, 204), (280, 344)</box>──
- Desde el principio, se ha adoptado el chino + inglés en varios idiomas.

El primer grupo de la organización fue el grupo de expertos de la industria de la industria de la energía.

### Qwen2-VL(2024 年 9 月):M-RoPE 与原生分辨率(Qwen2-VL (septiembre 2024)  M-RoPE y resolución nativa)

Qwen2-VL Utilizando original vivo 编码器取代固定分辨率 + Q-Former 系统── principal variación:

- Originalidad de la imagen: H, W, H, W, H, W, H, W, H, W, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H y H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H, H y H, H, H, H, H, H, H, H, H, H y H, y H, H, y H, H, H, y H, y H, y H, y H, y H, y H, y H, y H, y H, y H, y H, y H, y H, y H, y H, y H, y y y H, y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y y
- M-RoPE (多模态 RoPE) 』, cada palabra lleva tres dimensiones (t, h, w), en lugar de una dimensiones.
- MLP 投影器── eliminar Q-Former,对合并后的图像块词元使用两层 MLP──
- 动态 FPS 视频──默认按1-2 FPS 采样,但模型接受任意数──

Resultado:Qwen2-VL-7B en varios modelos alcanzó el GPT-4o 水平, y en DocVQA arriba superó a ella(94.5 a 88.4)

### Qwen2.5-VL(2025 年 2 月):动态 FPS + 绝对时间(Qwen2.5-VL (febrero 2025)  FPS dinámico + tiempo absoluto)

La nueva tecnología de la tecnología de la información (FPS) se ha desarrollado en el mundo de la información y la información.

- 位置 ID 中的绝对时间 (绝对时间)                                                                                                                                                                                                                                                         
- 动态 FPS──缓慢画面使用 1 FPS,动作使用 4+ FPS──由用户或训练者选择,M-RoPE 随之适配──
- ViT 窗口注意力 (Vídeo) △ Espacio de atención limitada en la ventana (Vídeo) △ Bloque dentro de la sección), para aumentar la capacidad de desgaste; cada uno de los varios niveles ejecuta la atención de la sección completa.
- 显式 JSON 输出格式──使用工具调用数据训练:{\"herramienta\": \"clic\", \"cordes\": [380, 220]}──开箱即可用于智能体──
- MRoPE-v2 缩放──位置随最大输入尺寸缩放,使10分钟视频不会超出频率范围──

基准方面:Qwen2.5-VL-72B 在多数视频基准上超过GPT-4o, en el archivo alcanzó Gemini 2.0 水平,并创下开放模型 GUI De acuerdo con el mejor nivel relacionado(ScreenSpot 准确率 84%,GPT-4o 为 38%)

### Qwen3-VL(2025 年 11 月)

Qwen3-VL es un aumento de la mejora de la cantidad de datos que se genera en la integración y no en la reconstrucción: mayor red de formación LLM 骨干网络 (Qwen3-72B)  mayor información de entrenamiento  mejor OCR, así como una mejor teoría que viene de la forma de pensar de Qwen3  ViT y M-RoPE  mantenimiento  El enfoque del ensayo es la mejora de datos y entrenamiento, no la estructura 

El resultado del esquema es que, hasta 2025, la estructura de la Qwen-VL se ha estabilizado.

### Forma matemática de M-RoPE (M-RoPE matemáticamente)

经典 RoPE 使用成对坐标,按位置 `m`旋转维度为 `d`            `q`¿Qué es esto ?

```math
\begin{aligned}
q_{\text{rot}}[2i] &= q[2i] \cos(m \theta_i) - q[2i+1] \sin(m \theta_i) \\
q_{\text{rot}}[2i+1] &= q[2i] \sin(m \theta_i) + q[2i+1] \cos(m \theta_i) \\
\theta_i &= 10000^{-2i/d}
\end{aligned}
```

M-RoPE se va a ocultar la dimensión dividida en tres secciones.`d = 96`, tiempo, altura, ancho de cada uno distribuye 32 dimensiones. Cada sección se desplaza por su propio eje.`R_t(5)`¿Qué es esto?`R_h(10)`¿Qué es esto?`R_w(20)`¿Qué es eso?

文本词元使用 `t = text_index, h = 0, w = 0`(o algún tipo de selección) mantener兼容; vídeos使用 `t = frame_time, h = row, w = col`;单张图像使用 `t = 0`¿Qué es eso?

优势是同一个位置编码无需分支代码或不同位置表,就能处理文本、图像和视频──

### 动态 FPS 采样逻辑(Lógica de muestreo dinámico-FPS)

给定时长为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `T`秒的视频, así como el objetivo `B`¿Qué es esto ?

1. 计算可承担的最大FPS:`fps_max = B / (T * tokens_per_frame)`¿Qué es eso?
2. Desde`{1, 2, 4, 8}`选择满足   Cómo hacer`fps <= fps_max`El objetivo de la FPS:
3. Si el movimiento es mayor, se puede elegir un FPS más alto; si el movimiento es menor, se puede elegir un valor más bajo.
4. Para seleccionar FPS 均采样, según el tiempo de cada 以秒为单位设置其M-RoPE 时间 ID──

Qwen2.5-VL en el entrenamiento ocultamente aprender esta lógica;`fps`参数控制──60 秒动作片段,4 FPS, por cada  81 词元 = 19440 词元,32k 上下文可以容纳──

### 结构化智能体输出(producción de agente estructurado)

El entrenamiento de inteligencia Qwen2.5VL está orientado a la estructuración de herramientas:

```
{
  "tool": "mouse_click",
  "coords": [1024, 512],
  "button": "left",
  "modifier": null
}
```

解析是确定性的:对模型输出执行 JSON.parse──相比之下,自由文本点击 (1024, 512)需要正则表达式和歧义处理──这个转变使Qwen2.5VL's ScreenSpot 分数从Qwen2-VL's 55% 跃升至84%.──

```figure
mm-mrope-axes
```

## 实际应用(Use It)

`code/main.py` realización:

- Para la combinación de texto, imágenes y vídeos, el número de páginas en el formato M-RoPE 位置
- 动态 FPS 采样器:给定 (tiempo, presupuesto, movimiento_nivel), seleccionar FPS 并输出时间──
- 玩具 Qwen2.5-VL JSON 输出解析器,处理带坐标字段的工具调用答案──

运行它,再把 5 分钟视频的固定 FPS 换成动态 FPS,体会差异──

## 交付成果(Envío)

本课交付                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `outputs/skill-qwen-vl-pipeline-designer.md`△ dado un determinado video tarea(monitoreo、智能体、动作识别、无障碍), que produce Qwen2.5VL 配置( presupuesto、FPS 策略、 ventana señal de atención、 modo de salida de los cuerpos inteligentes) y la demora de la estimación― cada vez que se utiliza para el producto de vídeo Qwen-VL Familia modelo ⋅

## 练习(Ejercicios)

1. Para calcular la posición (t=3, h=5, w=7) del bloque de imagen, usando el tamaño oculto 48( por sección 16, base de la theta para 10000) M-RoPE 旋转──给出每区段前三对坐标的旋转角──

2. 10 minutos de seguridad de la cámara de vídeo en 1 FPS ¿Cuánto generar? 384 resolución ∼ 3 veces acumulado, ¿cuánto palabras?

3. Por 30 segundos, el circuito de la red, 30 segundos, la presentación de la dieta, 30 segundos, la interfaz de usuario, el cuerpo inteligente, la selección de imágenes, FPS, según el modo en que se ejecuta la función de la red, la lógica, la explicación de la razón, etc.

4. Qwen2.5VL  completamente eliminar Q-Former―¿Por qué simple MLP en 2025 válida, y en 2023 no?

5. ¿Cuál es el error en el formato JSON? ¿Qué es el error en el formato JSON?

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| M-RoPE | “多模态 RoPE” | 三维旋转位置嵌入，在隐藏维度中划分时间、高度、宽度区段 |
| 动态 FPS（Dynamic FPS） | “智能采样” | 根据运动、时长和词元预算逐视频选择帧采样率 |
| 绝对时间编码（Absolute time encoding） | “时间对齐的 M-RoPE” | 根据每帧的时间戳设置时间位置 ID，让模型看到实际秒数而非帧索引，且不增加额外词元 |
| 窗口注意力（Window attention） | “局部注意力” | 将空间自注意力限制在小窗口以提速，定期加入全局注意力 |
| 结构化智能体输出（Structured agent output） | “JSON 模式” | 通过训练数据监督，让 VLM 输出包含坐标和工具名的可解析 JSON |
| min_pixels / max_pixels | “分辨率边界” | Qwen2.5-VL 逐请求控制参数，限制总像素数，从而限制词元数 |
| 依据关联（Grounding） | “指出它” | 将边界框坐标作为文本词元输出，从 Qwen-VL v1 起使用 |

## 延伸阅读(Lea más)

- [Bai 等人：Qwen-VL（arXiv:2308.12966）](https://arxiv.org/abs/2308.12966)
- [Wang 等人：Qwen2-VL（arXiv:2409.12191）](https://arxiv.org/abs/2409.12191)
- [Qwen 团队：《Qwen2.5-VL 技术报告（Technical Report）》（arXiv:2502.13923）](https://arxiv.org/abs/2502.13923)
- [Qwen 团队：Qwen3-VL（arXiv:2511.21631）](https://arxiv.org/abs/2511.21631)
- [Zhu 等人：InternVL3（arXiv:2504.10479）](https://arxiv.org/abs/2504.10479)
