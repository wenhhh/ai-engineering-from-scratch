# Emu3: para la generación de imágenes y vídeos

> Emu3(Wang 等人 de BAAI,2024 9 月) es el resultado de 2024 del debate sobre el regreso y la expansión. En el texto unificado + VQ 图像词元 + 三维 VQ 视频词表, solo se utiliza el siguiente predicción (previsión de los próximos eventos) de la formación de objetivos, la generación de imágenes supera a la SDXL, el sentido superior a la LLaVA-1.6── sin CLIP 损失, sin la expansión.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，3D视频分词器数学 + 自回归采样器框架）
**Prerequisites:** 阶段 12 · 11（Chameleon）
**Time:** ~120 分钟

## 学习目标 (Objetivos de aprendizaje)

- 解释为什么Emu3的单损失下一词元目标有效, aunque desde hace mucho tiempo se cree que la calidad de la imagen debe depender de la difusión.
- 描述三维视频分词器:时空 VQ码本是什么样子,为什么图像块跨越时间──
- Desde el entrenamiento, el cálculo de la cantidad, la estimativa de los costes, la calidad y la máxima comparación entre Emu3 y la difusión estable XL.
- Cuál es el resultado de la investigación? ¿Cómo se puede obtener la información sobre la información?

## 问题(El problema)

Hasta el año 2024, la opinión tradicional sigue considerando que la generación de imágenes necesita difundirse. El argumento es: la separación de imágenes significa perder demasiada información, no puede reconstruirse detalles; la auto-regreso de la muestra también se acumula en miles de palabras.

Emu3 正面挑战论文──其主张是: mejor visión分词器 + 足够规模 + 下一词元损失 = 超越扩散的图像生成,而且同样模型还能感知──

发表时, este juicio fue controvertido. Dos años después, la investigación de la transmisión de datos (Emu3、Show-o、Janus-Pro、Transfusion) se convirtió en un camino de investigación; el modelo de producción de la primera línea parece también adoptar algún tipo de variación.

## 概念(El concepto)

### Emu3 分词器(El tokenizer Emu3)

关键是视觉分词器──Emu3 训练定制 IBQ 类分词器(逆瓶量化器,Inverse Bottleneck Quantizer, pertenece a SBER-MoVQGAN 家族), cada palabra se reducirá en resolución 8x8──512×512 图像变成64x64 = 4096 词元,码本大小为 32768──

Este es el caso de un cameloón por 512x512 图像、K=8192 时的1024 词元在两个维度上都更大:词元数达到4倍,码本规模也达到4倍――额外容量换成更高重建质量――关键指标是重建PSNR 达到30.5 dB,可与稳定扩散 连续潜在空间的32 dB 竞争――

视频方面,三维 VQ 分词器将将一个时空图像块(4  x 8 x 8 像素)编码为一个整数──4s、8 FPS 片段有 32 ;256x256、空间缩减 8 倍、时间缩减 4 倍时,词元数为 (256/8) * (256/8) * (32/4) = 32 * 32 * 8 = 8,192──

La contribución de Emu3 está en que hemos entrenado muy bien los componentes.

### 单损失训练 (entrenamiento de pérdida única)

Emu3 utiliza un objetivo: en las palabras de texto transversal, las imágenes de dos dimensiones, las palabras de vídeo de tres dimensiones, las palabras de vídeo de tres dimensiones, las palabras de texto de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las palabras de la lengua, las cuales se pueden utilizar en el mismo, pero la misma forma de la misma forma en el mismo en el mismo en el lengua, las palabras de la lengua, las cuales se traducción de la lengua, en inglés de la lengua, en inglés de la lengua, en inglés de la lengua, en inglés de la lengua, en inglés de la lengua de inglés.

训练混合:
- Imagen generada:`<text caption> <image> image_tokens </image>`
- 图像感知:`<image> image_tokens </image> <question> text_tokens`
- 视频生成:`<text caption> <video> video_tokens </video>`
- 视频感知: similar。
- 纯文本:标准下一词元预测(NTP)。

模型从数据分布中学习何时输出图像词元、何时输出文本词元──在 `<image>`标签后预测 Imagen词元, ya se ha producido la capacidad de generación.

### 无分类器引导与温度 (Guía y temperatura sin clasificador)

推理时使用无分类器引导(CFG), auto-regreso de imágenes generación de buena mucha.

Temperatura) Es importante: demasiado alto para producir falsas sombras, demasiado bajo para provocar un desplome.

### Tres papeles, un modelo)

Emu3  ofrece tres funciones diferentes API, pero la base es un conjunto de derechos:

- Emu3-Gen: imágenes generadas,输入文本,输出图像词元──
- Emu3-Chat:VQA 和描述,输入图像词元,输出文本──
- Emu3-Etapia 2: Video generado con video VQA,输入文本或视频,输出文本或视频──

没有任务特定输出头,只是提示词模板不同──使用相同检查点──

### 基准(Mejores de referencia)

根据 Emu3 论文(2024 年 9 月):

- 图像生成:MJHQ-30K FID 超越 SDXL(5.4对5.6),GenEval 总体(0.54对0.55,统计上持平),Deep-Eval 综合指标相当──
- 图像感知: en VQAv2(75.1 contra 81.8) y MMMU(31.6 contra 35.1) sobre落后于LLaVA-1.6, pero en SEED-Bench、OCRBench 和 ChartQA 上胜出──
- 视频生成:4 秒片段 en FVD 上可与 Sora 时期 公开测试的模型竞争──

Estos números no son los primeros, y en los diferentes proyectos hay muchos errores; pero la predicción es la base de todas las necesidades, y en todos los modelos hay una base defendible.

### 计算成本 (Costos de cálculo)

Emu3 es un modelo de 8B 参数. Como referencia de la calificación, Llama-2-7B 预训练 utilizó aproximadamente 184k A100 GPU 小时, aproximadamente 21 GPU años.

推理时,Emu3 Cada图慢于SDXL:4096 个图像词元、30 tok/s, generar una张 512x512 图像约需要2分钟,而SDXL为2-5秒──推测解码(Speculative decoding) y KV 缓存优化能缩小、却无法消除差距──自归图像生成计算密集,这是持续存在的权衡──

### 重要性(Por qué importa)

Si la predicción de Emu3 puede extenderse a la generación de imágenes que corresponden a la expansión, entonces el camino del modelo unificado, es decir, una pérdida, una red de base, un modelo arbitrario, es factible.

Show-o、Janus-Pro 和 InternVL-U 都在延续或挑战这一论点──直到2025年, China实验室(BAAI、DeepSeek) en esta dirección publica más activamente que los Estados Unidos实验室──

```figure
l5-emu3-next-token
```

## 实际应用(Use It)

`code/main.py`Construir dos componentes de juguete:

- Cuantificador de números de palabras: given (resolución, parche, longitud de clip, FPS), calcula imagen y número de palabras de vídeo
- 带无分类器引导、按温度采样自归图像词元采样器──

La CFG se ha implementado siguiendo el esquema Emu3, con la ayuda de la dirección de la carga de carga mezclada con un número de unidades de carga no incluidas en el sistema de carga.

## 交付成果(Envío)

本课交付                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `outputs/skill-token-gen-cost-analyzer.md` Es decir, el producto es un producto de la producción de imágenes o vídeos, y el producto es un producto de la producción de imágenes o vídeos, y el producto es un producto de la producción de imágenes o vídeos.

## 练习(Ejercicios)

1. Emu3 en 8x8  reducción abajo, por张 512x512 图像生成 4096 词元──计算 1024x1024 和 2048x2048 的对应值──推理延迟会如何变化?

2. 阅读Emu3 第 3.3 节的视频分词器内容──描述三维 VQ 图像块形状,以及为什么它跨越4  x 8x8 像素,而不是单──

3. 无分类器引导权重 5.0 y 3.0 ¿Qué diferencia visual?`code/main.py`Proceso matemático medio:

4. 计算 Emu3(8B) en la hipótesis de 300B 词元 训练浮点运算量, con Estable Diffusion 3 比较──¿Qué entrenamiento es más caro?

5. Emu3 en FID supera a SDXL, pero VQAv2 no es como el VLM especial.

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 下一词元预测（Next-token prediction） | “NTP” | 标准自回归损失：给定 token[0..i] 预测 token[i+1]；分词后适用于每种模态 |
| IBQ 分词器（IBQ tokenizer） | “逆瓶颈量化器” | 一类码本更大（32768+）、重建优于 Chameleon 的 VQ-VAE |
| 三维 VQ（3D VQ） | “时空量化器” | 按时间、行、列索引的码本；一个词元覆盖 4 帧 x 8x8 像素 |
| 无分类器引导（Classifier-free guidance） | “CFG” | 用 gamma 权重混合有条件与无条件的未归一化分数，提升推理图像质量 |
| 统一词表（Unified vocabulary） | “共享词元” | 文本 + 图像 + 视频都来自同一整数空间，模型预测接下来任意模态的词元 |
| MJHQ-30K | “图像生成基准” | 包含 30k 提示词的 Midjourney 质量基准，Emu3 在此报告 FID |

## 延伸阅读(Lea más)

- [Wang 等人：《Emu3：下一词元预测就是全部所需（Next-Token Prediction is All You Need）》（arXiv:2409.18869）](https://arxiv.org/abs/2409.18869)
- [Sun 等人：《Emu：多模态生成式预训练（Generative Pretraining in Multimodality）》（arXiv:2307.05222）](https://arxiv.org/abs/2307.05222)
- [Liu 等人：LWM（arXiv:2402.08268）](https://arxiv.org/abs/2402.08268)
- [Yu 等人：MAGVIT-v2（arXiv:2310.05737）](https://arxiv.org/abs/2310.05737)
- [Tian 等人：VAR（arXiv:2404.02905）](https://arxiv.org/abs/2404.02905)
