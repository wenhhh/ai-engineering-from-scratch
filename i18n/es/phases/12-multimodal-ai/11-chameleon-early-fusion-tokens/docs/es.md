# Camelio y modelos multimodal de tokens de fusión temprana (solo)

> Hasta ahora, cada VLM ha separado imágenes y texto. Los términos de la imagen provienen de un codificador de imágenes, a través de proyectores, y se vuelven a encontrar en el LLM.

**Type:** Build
**Languages:** Python, TypeScript（标准库，VQ-VAE 分词器 + 交错解码器）
**Prerequisites:** 阶段 12 · 05、阶段 8（生成式 AI，Generative AI）
**Time:** ~180 分钟

## 学习目标 (Objetivos de aprendizaje)

- 解释为何共享词表 + 单一损失会改变模型的能力──
- 描述 VQ-VAE 如何将图像分词为兼容变换器下一词元目标的离散序列──
- Cuál es el tipo de camelo que se encuentra en el campo de juego?
- Comparar el método Q-Former de Chameleon con BLIP-2, describir su situación de uso.

## 问题(El problema)

基于适配器的 VLM(LLaVA、BLIP-2、Qwen-VL)将文本和图像视为不同事物──文本词元经过 文本词元经过 文本词元经过 文本词元经过 文本词元经过 文本词元经过 文本词元经过 文本词元经过 文本词元经过 文本词元经过 文本词语经过 文本词语经过 文本词语经过 文本词语经过 文本词语经过 文本 文本 文本 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文 文`embed(text_token)`, imágenes de pasado`visual_encoder(image) → projector → ... pseudo_tokens` Modelo tiene dos vías de entrada, en medio de la misma.

Esto trae tres resultados:

1. LLM sólo puede recibir imágenes, no puede exportar imágenes.
2. 混合模态文档 (por ejemplo, los segmentos y imágenes que se producen en el texto) no es fácil de procesar, debe ser introducido en el modelo para resolver varios modelos o generarse varias veces.
3. Distribución no coincide. Las palabras de visión y de texto se encuentran en diferentes regiones del espacio oculto, lo que genera un pequeño problema de equilibrio.

Camelón  rechazó este supuesto: la imagen es un secuencia de palabras dispersas en el lenguaje compartido                                                                                                                                                                                                                                                  

## 概念(El concepto)

### 作为图像分词器的 VQ-VAE(VQ-VAE como tokenizer de imagen)

分词器是向量量化变分自编码器 (VV) ⋅

- 编码器:CNN + ViT,将图像映射为空间特征图, por ejemplo 32x32 个 256 维特征──
- 码本(Codebook): contiene K 个向量的可学习词表(Chameleon 使用 8192), igual para 256 维──
- 量化(Quantization): para cada característica espacial, según L2 距离查找近码本条目, con el número entero de indices sustituir las características continuas。
- 解码器:将量化特征转换回像素的CNN.

训练采用 VAE 重建损失 + 承诺损失(Compromiso pérdida) + 码本损失──码本索引构成图像的离散字母表──

En el Camelón, una张图像变为 32*32 = 1024 个词元,取自大小为 8192 的词表――将这些图像 ID 放入与文本 BPE 词元相同的 ID 空间中――Chameleon's single word表包含 65,536 条目, este total ya contiene 8192 个图像编码以及图像分隔符等特殊词元――变换器见一个序列,使用一种损失――

### 共享词表(El vocabulario compartido)

Chameleon 词表结合文本词元、图像词元和模态分隔符── cada palabra tiene un único ID──输入嵌层将每个 ID 映射到D 维隐藏向量;输出投影将隐藏向量映射回词表的未归化分数(Logits)──Softmax 选择下一词元,不论模态──

Es muy importante .`<image>`Con`</image>`标签包围图像词元序列──生成时,如果模型输出 `<image>`, Download Software Ya Se Sabía Luego 1024 个词元是VQ 索引,应发到解码器 染像素──

### 混合模态生成(generación de modalidad mixta)

推理就是共享词表中的下一词元预测──提示词示例:画一只猫并描述它──Chameleon 输出:

```
<image> 4821 1029 2891 ...（1024 个图像词元）</image>
猫是橘色的，坐在窗台上……
```

模型自选择序列:可能先图像后文本、先文本后图像,或交错输出──使用相同解码器和相同损失──

En comparación, el adaptador VLM sólo puede generar texto.

### 训练稳定性:QK-Norm、随机失活、LayerNorm 顺序(Estabilidad de entrenamiento  QK-Norm, abandono, ordenamiento de LayerNorm)

El ensayo de Cameleon 论文 registra tres técnicas:

- QK-Norm──在注意内、点积之前,对查询和键投影应用层归归化 (QK-Norm) ─防止深层未归归化分幅度爆炸──2024年后, varios modelos grandes lo utilizaron──
- 随机失活位置──每次残差相加后都应用随机失活, no sólo después de la atención y la MLP──图像词元梯度可能占主导,需要更强正则化──
- LayerNorm 顺序──残差分支采用标准的 Pre-LN, y luego aumentar de forma adicional la LN sobre el último bloque de salto de conexión, estabilizando la última nivel de gradiente de flujo──

 sin estas técnicas,34B 参数 Chameleon 训练曾经在多检查点发散;加入后才收── entrenamiento programa y estructura también son partes importantes de la contribución──

### 分词器重建上限(el techo de reconstrucción del tokenizer)

VQ-VAE es un problema de la imagen de la VQ-VAE.

Por ejemplo, el sistema de clasificación de la calidad de los componentes de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de la base de datos de datos de la base de datos de la base de datos de datos de la base de datos de datos de la base de datos de datos de la base de datos de datos de la base de datos de datos de datos de la base de datos de datos de datos de la base de datos de datos de datos de la base de datos de datos de datos de datos de la base de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos

### Cameleón vs BLIP-2 / LLaVA

Cameleón ([[:en:Chameleon]])
- Una pérdida, un descifrador.
- Productos de producción y producción
- 分词器决定质量上限──
- 成本高: Se necesita un VQ-VAE para la creación de imágenes en el camino de la investigación.

BLIP-2 / LLaVA(晚期融合, independiente双塔):
- 输入视觉, sólo输出文本.
- 复用预训练 LLM。
- Comprender las tareas no está limitado.
- 成本低:单次前向传播──

按任务选择──需要图像生成时,选择Chameleon 家族;只需理解时,适配器 VLM 更简单,也复用更多预训练计算──

### Fuyu y AnyGPT

Fuyu(Adept,2023) es un método relacionado: completamente saltó un codificador de imágenes independiente, dejó los bloques de imágenes originales como palabras, pasó por el LLM 输入投影送入, no utilizó分词器──比 马利昂 简单, pero perdió la capacidad de compartir palabras表的输生成──

En el año 2024, el Camelón se extenderá a cuatro modalidades: texto, imágenes, voz, música, etc.

```figure
vq-codebook
```

## 实际应用(Use It)

`code/main.py`构建玩具端到端早期融合模型:

- 微型 VQ-VAE 式量化器,将 8x8 图像块映射为码本索引(K=16)。
- 共享词表:文本 ID 0..31 + 图像 ID 32..47 + 分隔符 48、49。
- 玩具自归解码器 (玩具自归解码器) ), en la descripción de la composición + 图像词元序列上训练──
- 采样循环,根据提示词交替输出文本与图像词元──

代码有意把变换器保持很小(使用二元组), que puedas de extremo a extremo rastrear el flujo de señales―

## 交付成果(Envío)

本课交付                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `outputs/skill-tokenizer-vs-adapter-picker.md`◊ dado determinado producto de la producción, la calidad de imagen y el presupuesto de costo, se escoge entre la familia Chameleon, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia Lava, la familia de la familia Lava, la familia de la familia Lava, la familia de la familia de la familia Lava, la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la familia de la

## 练习(Ejercicios)

1. Caméleo utiliza K=8192 个码本条目,每张 512x512 图像 1024 词元──estimo en relación con 24 bits RGB 图像的压缩率──有损吗?损失多少?

2. ¿Cuántos ejemplos de imágenes pueden generarse en la misma densidad de VQ-VAE? ¿Puede un modelo de camaleón generar imágenes en 4K en una sola sesión de análisis? ¿El primer problema es la calidad de los ejemplos o el KV?

3. Utilice Python para implementar la norma QK. ¿Por qué es importante el control de la amplitud de profundidad?

4. 阅读Chameleon 第 2.3 节 训练稳定性内容――描述论文 没有在34B 没有QK-Norm 时观察到的具体失败模式――范数爆炸的特征是什么?

5. 扩展玩具解码器, en base a la pure text提示词生成混合模态回答──在训练数据 60% 先文本、40% 先图像的分布下,测量模型选择先图像与先文本的频率──

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 准确含义 |
|------|-----------------|------------------------|
| 早期融合（Early fusion） | “统一词元” | 从第一步起，图像转换为与变换器共享词表的离散词元 |
| VQ-VAE | “图像分词器” | CNN + ViT + 码本，将图像映射为变换器可以预测的整数索引 |
| 共享词表（Shared vocabulary） | “一本词典” | 覆盖文本 + 图像 + 模态分隔符的统一词元 ID 空间 |
| QK-Norm | “注意力稳定器” | 在查询和键点积前应用 LayerNorm，防止范数爆炸 |
| 混合模态生成（Mixed-modality generation） | “文本 + 图像输出” | 在一次过程中自主生成交错文本和图像词元的推理 |
| 码本大小（Codebook size） | “K 个条目” | VQ-VAE 可量化到的离散向量数量，权衡压缩与保真度 |
| 分词器上限（Tokenizer ceiling） | “重建极限” | 解码 VQ 词元能达到的最佳 PSNR，限制模型图像质量 |

## 延伸阅读(Lea más)

- [Chameleon 团队：《Chameleon：混合模态早期融合基础模型（Mixed-Modal Early-Fusion Foundation Models）》（arXiv:2405.09818）](https://arxiv.org/abs/2405.09818)
- [Aghajanyan 等人：CM3（arXiv:2201.07520）](https://arxiv.org/abs/2201.07520)
- [Yu 等人：CM3Leon（arXiv:2309.02591）](https://arxiv.org/abs/2309.02591)
- [Zhan 等人：AnyGPT（arXiv:2402.12226）](https://arxiv.org/abs/2402.12226)
- [Adept：Fuyu-8B 博客（adept.ai）](https://www.adept.ai/blog/fuyu-8b)
