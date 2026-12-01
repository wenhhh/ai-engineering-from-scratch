# 音频语言模型: desde el susurro hasta el audio flamingo 3 的演进(Modelos de audio-linguego: el susurro hasta el audio flamingo 3 arc)

> Whisper(Radford 等人,2022 12 月) resolvió el reconocimiento de idiomas: 680k 小时弱监督多语种语音、 un simple codificador-descodificador cambia de voz, así como un hacer que después de esto cada vez se haga un reconocimiento automático de idiomas.

**Type:** Build
**Languages:** Python（标准库，对数梅尔频谱图 + 音频 Q-former 骨架）, TypeScript
**Prerequisites:** 阶段 6（语音与音频），阶段 12 · 03（Q-Former）
**Time:** ~180 分钟

## 学习目标 (Objetivos de aprendizaje)

- Desde la forma de la onda se calcula a la frecuencia de la onda.
- Compare los tipos de codificadores:Búsqueda 编码器、BEATs、AF-Búsqueda 混合编码器──说明各自何时占优──
- 构建音频 Q-former:N 个可学习查询对频谱图像块执行交叉注意力──
- 解释级联式(先 Whisper 后 LLM)与端到端音频大语言模型(LLM) Entrenamiento: por qué端到端在推理上更容易扩展──

## 问题(El problema)

El susurro  resolvió el reconocimiento de los idiomas. La OCR ya es una capacidad general. Pero esta capacidad general se detiene a la grabación. Si el modelo no puede entender el tiempo, la conversación, el sentimiento, la estructura musical y el sonido ambiental, solo la grabación puede ayudar a la función del producto.

Hay tres líneas claras:

1. 级联:Whisper 转录,LLM 对转录文本推理──适用于纯语音场景──不适用于音乐、环境音频、多说话人重叠和情绪──

2. 端到端音频 LLM:音频编码器将音频词元直接输入 LLM,跳过转录──保留声学信息(情绪、说话人、环境)── necesita nuevos datos de entrenamiento──

3. 混合:音频编码器 + 既能转录又能推理的文本解码器──Qwen-Audio 和 Audio Flamingo 选择这条路线──

## 概念(El concepto)

### Para el número de veces de la frecuencia gráfica:输入特征(Log-Mel espectrograma: la función de entrada)

Cada equipo de edición de sonido se inicia con una misma característica:

1. Se puede medir hasta 16 kHz.
2. Usando 25ms  windout  10ms                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   
3. 取 FFT 结果的幅值──
4. 应用梅尔波器组 (normalmente se ejecuta en 0-8000 Hz para 80 波器 de distribución intermedia), mapeado hasta la frecuencia de percepción.
5.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              $(\log(1 + x))$处理动态范围──

结果:形状为 (T, 80) 的二维数组,T 为时间数──对率为 100 Hz 的 30 秒片段,形状为 (3000, 80)──

### El codificador de susurros

Whisper 编码器 es un cambio de formato de 12 niveles ViT, que se aplicará a la secuencia de tiempo de procesamiento de la secuencia de tiempo.

Para ASR, el Whisper es un cambio de atención de la información, para que el codificador pueda emitir palabras para generar textos.

对于音频语言模型(ALM,即音频 LLM), necesita将编码器输出作为另一个LLM的输入──模式为:结

### BEATs 与音频专用编码器(BEATs y codificadores de audio específicos)

El susurro se entrena en datos basados en el lenguaje, por lo que es menos fuerte en la música y el ambiente.

BEATs(Chen 等人,2022) es un dispositivo de autocontrol de cambios de audio.

AF-Whisper(Audio Flamingo 3 的编码器): desde Whisper-large-v3 编码器起步, en语音、声音和音乐继续联合训练, por lo que un solo编码器就能同时承载语言信号和声学信号──.

### 音频 Q-ex-Audio Q-ex)

Con BLIP-2 de la visión Q-ex 模式相同── un número fijo de preguntas que se pueden aprender (normalmente 32 o 64) sobre el código de audio para emitir y ejecutar el intercambio de atención── las preguntas cambian para LLM.

训练对齐阶段: sólo entrenar Q-former, en el audio频-文本对(AudioCaps、Clotho) en el uso de la comparación de pérdida con la descripción de la generación de pérdida;; instrucción

### 演进: SALMONN、Qwen-Audio、AF3(El arco  SALMONN, Qwen-Audio, AF3)

SALMONN(Tang 等人,2023):Susurro + BEATs + Q-ex + LLaMA。

Qwen-Audio(Chu 等人,2023): Arquitectura similar, en más rico de datos en el entrenamiento, dirigido a varias rondas de diálogo调优──MMAU 约为0.60──

LTU,即听、思考、理解(Escucha, Piensa, Entend, Gong 等人,2023): uso de datos de reflexión de forma clara, enfocado en el vídeo de la serie.

Audio Flamingo 3(Goel 等人,2025年7月):当前开放模型最佳水平──7B LLM 骨干网络──Qwen2.5-7B)、基于Whisper-large-v3 构建的AF-Whisper 音频编码器、接入LLM的小型适配器层,在1M+ 音频-文本指令对上训练──MMAU为0.72,在部分子任务上匹敌专有前沿模型──

AF3 también introdujo el sistema de reflexión de la frecuencia: el modelo puede ser elegido en la respuesta final antes de la salida de palabras de reflexión.

### 级联与端到端(Cascado vs final a final)

级联流水线:

1. Susurro 将音频转录为文本.
2. El LLM en la filosofía del texto

                                                                                                                                                                                                                                                              
- ¿Qué es esta canción? ¿Qué es esta canción? ¿Qué es esta canción?
- ¿Quién está hablando, Alice o Bob?
- ¿La explosión ocurrió en los segundos?
- ¿Es verdadero o es un sonido de producción?

端到端保留声学信号──Qwen-Audio 和 AF3 原生处理音乐、环境和情绪──

### 2026 年生产配方 (recepta de producción 2026)

对于新音频理解产品:

- Si el objetivo es la traducción, no se trata de música y emociones, uso de la clase de la comunicación.
- Si se trata de música, sentimientos, muchas palabras o un discurso complejo, utiliza la serie AF3 / Qwen-Audio ⋅

级联更便宜,更简单,更简单,更强的能力.

### MMAU:音频推理基准(MMAU  el punto de referencia del razonamiento de audio)

MMAU (en inglés: Massive Multimodal Audio Understanding) es el proyecto de audio de 2024-2025.

- 10.000 音频-文本问答对,覆盖语音、音乐和环境声音──
- 覆盖分类、时间推理、因果推理和开放式问答──
- 测试级联流水线系统性遗漏的内容──

开放模型最佳水平(AF3) es de 0,72;专有前沿模型约为 0.78(Gemini 2.5 Pro、Claude Opus 4.7)。差距小于VideoMME的开放与闭源差距,说明音频LLM 正在成熟──

```figure
audio-text-ctc
```

## 动手使用(Use It)

`code/main.py`¿Qué es esto ?

- Con el estándar de aplicación de la serie de frecuencias de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de la computadora de.
- 音频 Q-ex 骨架:给定编码器输出,计算 Q、K、V、注意力,并输出 N 个词元。
- En la simplificación de tareas comparar el nivel de la conexión con el final de la terminación.

## 交付成果(Envío)

本课产 出  `outputs/skill-audio-llm-pipeline-picker.md`◊ dado un determinado número de tareas de audio, se escogerá el nivel de conexión, el extremo de AF3 o el esquema de mezcla.

## 练习(Ejercicios)

1. 计算 30 秒片段在 16kHz、25ms 窗口、10ms 移、80 个梅尔频带下对数梅尔频谱图维度──改为48kHz 后如何变化?

2. ¿Por qué el susurro en la música es menos exitoso? ¿Qué son los rasgos de susurro que no captan?

3. 音频 Q-ex Uso de 64 consultas y 32 consultas Entre: ¿Cuál es la complejidad de las tareas? ¿Cuál es el valor de 64?

4. 阅读AF3 第4节关于按需思考的内容──提出三大最能从思维链的频频任务──

5. Utiliza AF3 para lograr la menor cantidad de palabras que se desprenden de la línea de flujo. ¿Cómo se puede marcar la variación de palabras?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 对数梅尔频谱图（Log-Mel spectrogram） | “梅尔特征” | 经过梅尔滤波器组后，包含对数幅值的二维（时间、频率）数组 |
| 音频 Q-former（Audio Q-former） | “音频 Perceiver” | 将音频编码器输出转换为送入 LLM 的定长查询的交叉注意力瓶颈 |
| 级联（Cascaded） | “先 ASR 后 LLM” | Whisper 转录、文本 LLM 推理的流水线；丢失声学信息 |
| 端到端（End-to-end） | “音频 LLM” | 音频特征通过 Q-former 直接进入 LLM；保留声学信号 |
| BEATs | “AudioSet 音频编码器” | 在 AudioSet 上训练的自监督学习（SSL）变换器；擅长音乐和环境声音 |
| MMAU | “音频推理基准” | 覆盖语音、音乐、环境的 10k 问答对；2024 年评估标准 |
| 按需思考（On-demand thinking） | “音频思维链（CoT）” | 模型可选择在最终答案前输出推理词元，将准确率提高 3-5 分 |

## 延伸阅读(Lea más)

- [Radford 等人：Whisper（arXiv:2212.04356）](https://arxiv.org/abs/2212.04356)
- [Chu 等人：Qwen-Audio（arXiv:2311.07919）](https://arxiv.org/abs/2311.07919)
- [Goel 等人：Audio Flamingo 3（arXiv:2507.08128）](https://arxiv.org/abs/2507.08128)
- [Tang 等人：SALMONN（arXiv:2310.13289）](https://arxiv.org/abs/2310.13289)
- [Gong 等人：LTU（arXiv:2305.10790）](https://arxiv.org/abs/2305.10790)
