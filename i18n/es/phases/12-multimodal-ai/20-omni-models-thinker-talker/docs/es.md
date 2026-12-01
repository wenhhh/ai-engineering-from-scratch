# Modelo de Omni: Qwen2.5 Omni y el Pensador-Hablante Split)

> GPT-4o en el mayo de 2024 presentación de productos por lo que tiene subversibilidad, no por el modelo de nivel inferior, sino por la forma del producto: usted a través de la interfaz de voz habla, el modelo ve la cámara, y no hasta 250ms en el interior de la apertura de respuesta.

**Type:** Build
**Languages:** Python（标准库，流式流水线延迟模拟器 + 语音活动检测循环）, TypeScript
**Prerequisites:** 阶段 12 · 19（音频大语言模型），阶段 12 · 16（任意模态互转）
**Time:** ~180 分钟

## 学习目标 (Objetivos de aprendizaje)

- Se puede decir que el proceso de elaboración de la información es un proceso de elaboración de información y de información.
- 逐组件计算对话交互的首音频字节时间 (TTFAB) presupuesto
- 描述思考器内部 TMRoPE en la posición de la codificación de tiempo en línea entre la visión, el sonido y el texto.
- 列出两种实时对话模式半双工与全双工,并解释语音活动检测(VAD)

## 问题(El problema)

El asistente de voz debe hacer muchas cosas rápidamente:

1. 听用户──实时语音词元化,通过语音活动检测(VAD) juzgar usuario何时说完──
2. Por ejemplo, el video de la cámara de la cámara de 2 a 4 FPS, con el audio de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de cámara de la cámara de cámara de la cámara de la cámara de la cámara de la cámara de cámara de la cámara de cámara de cámara de la cámara de cámara de cámara de la cámara de cámara de cámara de la cámara de cámara de la cámara de cámara de cámara de la cámara de cámara de cámara de la cámara de cámara de la cámara de la cámara de cámara de la cámara de cámara de cámara de la cámara de cámara de la cámara de la cámara de cámara de la cámara de cámara de cámara de la cámara de cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la cámara de la
3. 思考──以对话历史为条件组织响应──
4. Por ejemplo, el nombre de la voz de un usuario es el nombre de un usuario.

Cada paso aumenta el retraso. El requisito de experiencia de diálogo siempre retrasa < 500ms; por debajo de este valor, el usuario deja de notar el retraso.

Cada componente necesita un proceso de procesamiento.

## 概念(El concepto)

### 思考器与发声器 (pensador y hablante)

Qwen2.5 Omni fue desmontado:

- 思考器:7B-80B 文本生成变换器──接收交错的文本 + 图像 + 音频词元,输出表示要说什么的文本词元──
- 发声器:较小的语音生成变换器(200M-1B) ――接收思考器的文本输出词元及近来的语音上下文词元,输出离散语音词元(残差向量量化(Resudial-VQ)索引)。
- 语音解码器:流式波形解码器(SNAC、MoVQGAN 系列),实时将语音词元转换为音频采样。

Esta separación es importante. El pensador debe ser lo suficientemente grande como para ofrecer una buena reflexión. El emisor puede ser más pequeño, ya que su trabajo es local: convertir el texto en un vocabulario.

两者并行运行:

1. 思考器输出文本词元                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     $t_i$¿Qué es eso?
2. 发声器接收 $t_i$(a través del flujo),输出语音词元 $s_i, s_{i+1}, \ldots, s_{i+k}$¿Qué es eso?
3. 语音解码器随随随处理语音词元,并输出音频采样──
4. Cuando el pensador procesa hasta el texto$t_{i+3}$Cuando, el emisor ya ha sido producido.$t_0, \ldots, t_{i+2}$Por lo que se refiere a la música.

### TMRoPE: según tiempo对齐的多模态位置(TMRoPE  posiciones multimodal alineadas en el tiempo)

思考器 necesita integrar imágenes  (por ejemplo, a 4 FPS hasta) 音频 (por 50 segundos hasta) y diálogo histórico texto。

TMRoPE para cada palabra distribuye el tiempo en absoluto ⋅ .Vision words en t=2.3s, audio words en t=2.32s, usuario dice ⋅stop ⋅ de texto words en t=2.35s.

Esto es lo que hace que él una mano y una mano diga que es bueno tener una infraestructura establecida: el modelo va a video y audio como el mismo concepto de tiempo.

### 流式语音合成(Síntesis de habla en streaming)

语音词元必须流式输出──Mini-Omni(Xie 和 Wu,2024) propone语言模型能够听说,说,并同时以流式方式思考: pensador输出词元与发音机输出词元交错在同一序列中── pensador una vez que se determine el siguiente texto, el发音机 se inicia inmediatamente── no hay límite de lote──

Moshi(Défossez 等人,2024 年 10 月) es la realización abierta más rápida. Solo A100 en TTFAB para 160ms. La estructura es un único cambiador 7B, en su lugar de cambio, para la salida de texto y palabras, utilizando el flujo de pensamiento y la voz.

### VAD 与轮流发言(VAD y el cambio de turno)

语音活动检测在输入侧运行── hay dos modalidades:

- 半双工(Half-duplex): usuario dice,模型听;模型说, usuario听──通过 VAD 静音检测(约200ms)明确交接──
- Todo el mundo puede hablar a la vez. El modelo puede dar respuesta a este tipo de problemas.

Qwen2.5 Omni 默认支持半双工,通过静音值轮流发言──全双工需要应用层处理──

### Qwen3-Omni(2025 年 11 月)

Esta es la última versión. Adopta el pensador Qwen3-80B, un mayor altavoz y un mejoramiento del TMRoPE-v2 y se acerca a 250ms de la GPT-4o.

### Producción de la producción de la producción de la latencia presupuesto)

典型流式交互:

- 麦克风 -> 音频词元:40-80ms。
- 预填充(提示词 + 历史):7B 时 100-200ms,70B 时多得多──
- 首个思考器文本词元:40ms。
- 发声器处理首个文本词元:20ms。
- 首批语音词元确定:40ms。
- Restos de VQ 解码:30ms。
- 语音波形解码: 50-80ms──

总 TTFAB:7B 时 320-490ms,70B 时 600-900ms。质量前沿通常意味着70B+, por lo tanto existe una diferencia de demora del modelo del frente―

### 词元速率计算(Matemática de la tasa de token)

16kHz 语音、50 Hz 基础语音词元 significa que por segundo la salida necesita 50 语音词元。 los emisores deben producir ≥50 tok/s 才能跟上。 En H100, el típico LLM 吞吐量 es de 30-80 tok/s, pequeño(200-300M) los emisores son suficientemente rápidos; 7B los emisores se quedan atrás。

Esta es la razón por la que existen pequeños emisores especiales, y no el modelo principal de uso directo.

```figure
l5-thinker-talker
```

## 动手使用(Use It)

`code/main.py`¿Qué es esto ?

- Usar palabras de la línea de salida de velocidad de la línea de reflexión de la línea de la voz.
- Para la configuración de la escala y la tasa de la evaluación de modelos TTFAB.
- 演示基于 VAD 静音值的半双工轮流发言──

## 交付成果(Envío)

本课产 出  `outputs/skill-omni-streaming-budget.md`△ dado cierto tiempo de los productos de voz objetivo TTFAB 和功能集合(视觉输入、双语、全双工), seleccionar Qwen2.5Omni、Qwen3-Omni、Moshi o Mini-Omni, y determinar el tamaño del pensador/esponedor。

## 练习(Ejercicios)

1. 目标 TTFAB 为300ms──采用7B 思考器和300M 发声器,写出每个组件的延迟──

2. Qwen2.5-Omni utiliza TMRoPE。 para usuarios en t=1s  empezar a hablar、摄像头 en t=1.2s  captar hasta la señal de la señal de la señal, describir el contenido del modelo visto。

3. Todo el trabajo se requiere un modelo de audio de producción.

4. 阅读Moshi 论文第 4 节── describir el modo de separación del corazón único, y por qué evitó la separación del pensador-esponedor.

5.  calcular el presupuesto de la capacidad de producción: para seguir la base de 50 palabras por segundo de 16 kHz 语音, el emisor debe producir palabras de manera rápida?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 思考器（Thinker） | “推理大脑” | 生成要说的内容的大型文本生成变换器 |
| 发声器（Talker） | “生成语音的嘴” | 根据思考器文本生成离散语音词元的小型变换器 |
| TTFAB | “延迟预算” | 首音频字节时间：从用户说话结束到首个音频采样输出 |
| TMRoPE | “时间对齐 RoPE” | 在视觉、音频、文本间使用绝对时间戳的位置编码 |
| 半双工（Half-duplex） | “轮流发言” | 用户与模型交替；VAD 静音检测用户是否说完 |
| 全双工（Full-duplex） | “同时” | 模型可同时说和听；能给出回应性附和 |
| 内心独白（Inner monologue） | “Moshi 分离” | 思考流与发声流交错的单模型设计 |

## 延伸阅读(Lea más)

- [Xu 等人：Qwen2.5-Omni（arXiv:2503.20215）](https://arxiv.org/abs/2503.20215)
- [Qwen 团队：Qwen3-Omni（arXiv:2509.17765）](https://arxiv.org/html/2509.17765v1)
- [Xie 与 Wu：Mini-Omni（arXiv:2408.16725）](https://arxiv.org/abs/2408.16725)
- [Défossez 等人：Moshi（arXiv:2410.00037）](https://arxiv.org/abs/2410.00037)
- [Zeng 等人：GLM-4-Voice（arXiv:2412.02612）](https://arxiv.org/abs/2412.02612)
