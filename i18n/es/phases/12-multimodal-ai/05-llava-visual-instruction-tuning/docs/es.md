# LLaVA y instrucciones visuales

> LLaVA(4 de enero de 2023) es la arquitectura multimodal más copiada de todo el mundo. Utiliza dos niveles de MLP para reemplazar a BLIP-2 en Q-Former, con palabras simples para reemplazar a Flamingo en su enfoque de control de la intersección, y utiliza GPT-4 en un entrenamiento de datos de 158k de instrucciones de visión de red que se genera en base a la descripción de texto puro. Entre 2023 y 2026 construyeron VLM para cada practicante, construyendo algún tipo de LLaVA variante. LLaVA-1.5 se utilizó MLP proyector y un codificador de 336px, LLaVA-NeXT se incorporó a las clases de alta resolución de entrada de Res Res Res Res, LLaVA-OneVision en el mismo programa y se unificó en un único retrato y gráficos.

**Type:** Build
**Languages:** Python, TypeScript（标准库，投影器 + 指令模板构建器）
**Prerequisites:** 阶段 12 · 02（CLIP）、阶段 11（LLM 工程，LLM Engineering：指令微调）
**Time:** ~180 分钟

## 学习目标 (Objetivos de aprendizaje)

- 构建两层多层感知机(MLP)投影器,将 ViT 图像块嵌入(1024 维)映射到LLM 嵌入维度(4096 维)。
- LLaVA 两阶段方案:(1) en 558k 描述对上对齐投影机;(2) en 158k 轮数据 GPT-4 生成进行视觉指令微调) 视觉指令微调) 视觉指令调整)
- 构构包含图像词元占位符、系统提示词和用户/助手轮次的 LLaVA 形式提示词──
- 解释为何尽管Q-Former 在词元预算上占优,社区仍从Q-Former 转向MLP──

## 问题(El problema)

La forma de la imagen se reduce a 32 palabras. La estructura es clara, la eficiencia es alta, el nivel de rendimiento es bueno, pero existen dos problemas.

Primero, Q-Former puede entrenarse, pero su pérdida no es una tarea final.

En segundo lugar, Q-Former  necesita 188M parámetros; en la escala de 2023 de la LLaVA, debe estar en el centro de la LLM 协同设计──更换 LLM, re-entrenar Q-Former;更换视觉编码器, también re-entrenar── cada conjunto son proyectos de investigación y desarrollo individuales──

La respuesta de LLaVA es simple y sorprendente: Tome 576 bloques de imágenes de ViT, permita que cada uno pase por dos niveles de MLP`1024 → 4096 → 4096`), re-enviar todos los 576 个送入 LLM 输入序列──没有瓶, no dirigido a objetivos especiales 预训阶段 1, sólo con directos 损失 LM 损失训练 MLP──

La segunda incidencia de LLaVA es el uso de datos de instrucciones de producción GPT-4 en texto puro.

El resultado fue un día en el que 8 A100 se ejecutaron en MMMU, derrotaron a Flamingo en VLM y entregaron un punto de control abierto a la comunidad que se podía expandir.

## 概念(El concepto)

### 架构(La arquitectura)

7B  tamaño de LLaVA-1.5:
- 视觉编码器:CLIP ViT-L/14 @ 336(阶段 1 结,阶段 2 可选解)
- 投影器(Projector): adopción de GELU 激活的两层 MLP,`1024 → 4096 → 4096`¿Qué es eso?
- LLM:Vicuna-7B v1.5(13B 变体使用Vicuna-13B;后来的分支转向Llama-3.1-8B)

图像 + 文本提示词的前向传播:

```
img -> ViT -> 576 个 1024 维图像块
patches -> MLP -> 576 个 4096 维词元
prompt: system + "<image>" 占位符 + 用户问题
用 576 个投影后的词元替换 <image> 词元
将完整序列输入 LLM
解码响应
```

图像占据 LLM 上下文的 576 个词元──上下文为 2048 时,留给文本 1472 个词元; 上下文为 32k 时,这个点占用几乎可以忽略──

### 阶段 1:投影器对齐(Etapia 1: alineación del proyector)

结 ViT,结 LLM, 结 训练两层 MLP──数据集是558k 个图像描述对LAION-CC-SBU)──损失在投影后的图像词元条件下,对描述进行语言建模──

批量为128、单个训练轮次(Epoch),几小时就能完成──投影器学习将 ViT 空间映射到LLM 空间,没有任务特定监督──

### 阶段 2: 视觉指令微调(Etapia 2: ajuste de instrucciones visuales)

解投影器 (still available training) ――解 LLM (usualmente en todo volumen, algunas veces con LoRA) 』

 в в указание данные──Liu 等人 a través de la siguiente manera:
1. 取一张 COCO 图像──
2. 提取文本描述(5 条人工描述 + 边界框列表) 』
3. Usó tres sugerencias para enviar a GPT-4:
   - Para hacer esto, se debe crear un diálogo entre el usuario y el asistente en torno a esta imagen.
   - 详细描述:对图像做丰富、详细的描述──
   - 复杂推理:  plantear una pregunta que necesita ser considerada en la imagen, y luego responderla―
4. ¿Cuál es la respuesta a la pregunta?

 Todo el proceso no se dirige directamente a imágenes, sólo se utiliza la descripción en texto.  GPT-4 se produce una imagen que parece razonable.  Hallucinación.  Aunque hay ruido, pero realmente es eficaz: 158k 轮足以激发对话能力.

### ¿Por qué la comunidad copió este esquema?

- 无需调节阶段 1 Perdida especial, uso completo de LM 损失──
- El entrenamiento de proyectores sólo requiere unas horas, no unos días.
- Sólo hay que volver a entrenar el proyector, ¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡
- 视觉指令数据流水线 GPT-4, bajo costo de la re-generación de datos en nuevos ámbitos.

### LLaVA-1.5 con LLaVA-NeXT

LaVA-1.5 ((2023 年 10 月) 新增:
- Se trata de un proyecto de investigación que se ha desarrollado en el ámbito de la investigación y la investigación.
- Mejor sistema de sugerencias.
- Utilizando dos niveles MLP 投影器 sustituir la primera línea única, y utilizando 336px de CLIP ViT-L/14(576 个词元) sustituir 224px(256 个词元) ―― entrenamiento de la secuencia de longitud todavía se mantiene para 2048 个词元。
- 论文中的一种网格切分高清(HD)变体, posteriormente lanzado por LLaVA-NeXT 作为AnyRes 推出──

LLaVA-NEXT(2024 年 1 月)新增:
- AnyRes: se cortará una imagen de alta resolución en 336x336  cortar un redil de 2x2 o 1x3                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- 混合 ShareGPT4V(高质量 GPT-4V 描述) de mejores instrucciones datos。
- Más fuerte base LLM ((Mistral-7B、Yi-34B) ⋅

### LLaVA-OneVision

Se trata de un programa de estudios de la Universidad de San Francisco, que se desarrolla en el campo de la investigación y la investigación.

### Compare con Q-Former

| | Q-Former（BLIP-2） | MLP（LLaVA） |
|---|---|---|
| 每张图像的视觉词元 | 32 | 576（基础）或约 2880（AnyRes，2x2 网格） |
| 可训练参数 | 188M + LM | ~22M（7B）+ LM |
| 阶段 1 损失 | ITC+ITM+ITG | 仅 LM |
| LLM 替换 | 需要重新训练 | 最少量重新训练即可替换 |
| 多图像 | 不便 | 自然支持（拼接） |
| 视频 | 不便 | 自然支持（逐帧拼接） |
| 词元预算 | 小 | 大 |

MLP 胜在简单和词元灵活性,Q-Former 胜在词元预算── para el final del año 2023, el presupuesto de los términos ya no es un importante vínculo.

### 提示词格式 (el formato de la llamada)

```
一个好奇的人类与人工智能助手之间的对话。助手会对人类的问题给出有帮助、详细且礼貌的回答。USER: <image> 详细描述这张图像。ASSISTANT: 图像展示了……
```

`<image>`Es el primer en el que se puede ver una serie de palabras que se pueden usar en el entrenamiento, pero el LLM puede tratar esta nueva entrada, ya que la fase 1 ya lo ha enseñado.

### 参数经济性 (economía de parámetros)

LLaVA-1.5-7B 参数明细:
- CLIP ViT-L/14 @ 336:303M(阶段 1 结,阶段 2 常解)
- 投影器(2 个线性层): alrededor de 22M 可训练参数──
- Llama-7B:7B:
- 总计:7.3B 参数──阶段 2 可训练部分:完整 7B + 22M 投影器──

阶段 2 训练成本:8xA100 上约20小时──这是关键数字:一天、一个节点、可复现──这是LLaVA 广泛传播的原因──

```figure
mm-llava-projector
```

## 实际应用(Use It)

`code/main.py` realización:

1. 纯Python 两层 MLP 投影器(玩具规模维度为 16 → 32 → 32)。
2. 提示词构建流水线:系统提示词 + 将 `<image>`替换为 N 个投影词元 + 用户轮次 + 助手生成占位符──
3. 可视化 576 词元视觉块在LLM 上下文中的占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占占

## 交付成果(Envío)

本课交付                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `outputs/skill-llava-vibes-eval.md` Dado un punto de control familiar de LLaVA, se ejecuta con 10 条提示词的直观评估 (Vibes-eval) 条描述 (三条描述) 条 VQA、2条推理、2条拒绝,并报告便于人类阅读的评分表── esto no es un test de base, sino una prueba de detección de humo que está bien conectada con el proyector de LLM (Smoke test) ⋅

## 练习(Ejercicios)

1. 计算 `1024 → 4096 → 4096` Dos niveles  MLP  proyector                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    

2.  Construir una  rechazar 场景的 LLaVA 提示词:图像包含私人个体──写出预期助手答──为什么 LLaVA 应在零样本情况下拒绝,又需要什么训练数据强化这种拒绝?

3. 阅读 LLaVA-NeXT 博客的 AnyRes 部分──计算 1344x672 图像在 AnyRes 下的视觉词元数,与 336x336 时的基础 576 词元比较──

4. LaVA 阶段 1 投影器使用描述上的 LM 损失训练──如果跳过阶段 1,直接进入阶段 2(视觉指令微调),会怎样?引用Prismatic VLMs 消融实验(arXiv:2402.07865)

5. LLaVA-Instruct-150k utiliza GPT-4 y COCO  describir la instrucción de generación.

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 准确含义 |
|------|----------------|------------------------|
| 投影器（Projector） | “MLP 桥接器” | 采用 GELU 的两层 MLP，将 ViT 维度映射为 LLM 维度 |
| 图像词元（Image token） | “<image> 占位符” | 推理前被 N 个投影视觉词元替换的提示词标记 |
| 视觉指令微调（Visual instruction tuning） | “LLaVA 阶段 2” | 使用 GPT-4 生成的（图像、指令、回答）三元组训练 |
| 阶段 1 对齐（Stage 1 alignment） | “投影器预训练” | 冻结 ViT 和 LLM，使用描述上的 LM 损失训练投影器 |
| AnyRes | “多裁剪分块” | 将高分辨率图像切成瓦片网格，并拼接每块的视觉词元 |
| LLaVA-Instruct | “GPT-4 生成” | 使用 COCO 描述 + GPT-4 合成的 158k 个指令—回答对 |
| 视觉编码器冻结（Vision encoder freeze） | “锁定骨干网络” | CLIP 权重在阶段 1 不更新，有时阶段 2 也不更新 |
| ShareGPT4V | “更好的描述” | GPT-4V 生成的 1M 条密集描述，用于更高质量对齐 |
| 视觉问答（VQA） | “Visual question answering” | 回答关于图像的自由形式问题的任务 |
| Prismatic VLMs | “设计空间论文” | Karamcheti 2024 年的消融实验，系统测试投影器和数据选择 |

## 延伸阅读(Lea más)

- [Liu 等人：《视觉指令微调（Visual Instruction Tuning）》（arXiv:2304.08485）](https://arxiv.org/abs/2304.08485):LaVA 论文。
- [Liu 等人：《通过视觉指令微调改进基线（Improved Baselines with Visual Instruction Tuning）》（arXiv:2310.03744）](https://arxiv.org/abs/2310.03744):LaVA-1.5
- [Chen 等人：ShareGPT4V（arXiv:2311.12793）](https://arxiv.org/abs/2311.12793):密集描述数据集──
- [Karamcheti 等人：Prismatic VLMs（arXiv:2402.07865）](https://arxiv.org/abs/2402.07865): diseño espacio消融──
- [Li 等人：LLaVA-OneVision（arXiv:2408.03326）](https://arxiv.org/abs/2408.03326)Unidad de imágenes, imágenes, videos.
