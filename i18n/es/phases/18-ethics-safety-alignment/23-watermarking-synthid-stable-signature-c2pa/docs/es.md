# 水印(marcado de agua)  SynthID、Signature estable、C2PA

> Tres tecnologías constituyen el sistema de rastreo de origen de contenido de AI de 2026: SynthID (Google DeepMind) en agosto de 2023 lanzó la impresión de imágenes, en mayo de 2024 se expandió a textos y vídeos (Gemini + Veo), en octubre de 2024 a través de Responsible GenAI Toolkit (Open Source Text Print), y en noviembre de 2025 lanzó Gemini 3 Pro (Multi-Media Checker) en gran cantidad. El texto se imprimió de manera difícil de imprimir para ajustar la probabilidad de impresión de imágenes; las imágenes y vídeos se expandieron a imágenes y vídeos.

**Type:** Build
**Languages:** Python, TypeScript (stdlib, token-watermark embed + detect)
**Prerequisites:** 阶段 10 · 04（采样（sampling））、阶段 01 · 09（信息论（information theory））
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- Por ejemplo, el sistema de detección de agua de nivel de token, el sistema de detección de agua de nivel de token, el sistema de detección de agua de nivel de token, el sistema de detección de agua de nivel de token, el sistema de detección de agua de nivel de token, el sistema de detección de agua de nivel de token, el sistema de detección de agua de nivel de token, el sistema de detección de agua de nivel de token, el sistema de detección de agua de nivel de token, el sistema de detección de agua de nivel de token, el sistema de detección de agua de nivel de token, el sistema de detección de agua de nivel de token, el sistema de detección de agua de nivel de token, el sistema de detección de agua de nivel de token, el sistema de detección de agua de agua de nivel de token, el sistema de detección de agua de agua de nivel de nivel de token, el sistema de detección de agua de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de señal de que se de que se
- Explicando la firma estable, así como su ataque de eliminación en 2024.
- 陈述 C2PA's role, y por qué se complementa con el agua.
- Explicar las limitaciones clave: señal dependiente del modelo, frente a la robustez de la redacción, así como mantener el ataque de la lenguaje.

## 问题(El problema)

20232024 años, profundidad falsificación (deepfakes) con la IA Produce contenido en gran escala en el escenario político y de consumo. La impresión de agua se propone como fuente técnica de señal: en la generación de contenido de marcado, después de la reexamen.

## 核心概念 (El concepto)

### 文本水印(Texto Marcado de agua,SynthID-texto 风格)

Kirchenbauer  et al. propuso en 2023 un mecanismo que Google introdujo en producción como sigue:

1. En cada paso de la clave, se realiza un seguimiento de los anteriores K 个词元, los términos se dividen en 绿色和红色集合.
2. Para los logitos de los conjuntos de color verde, adición δ, hace que la muestra se inclina hacia el conjunto de color verde.
3. El número de palabras verdes en el texto en vivo será mayor que la expectativa en cualquier caso.

检测时,重新对每前进行哈希,统计生成文本中的绿色词元,并计算 z 分数(Z-Score) ――有水印文本的 z 分数 >0,人类文本则 ~0──

Su naturaleza incluye:
- 读者难察觉,因为 δ 足够小,质量损失很轻微──
- 掌握词表划分函数即可检测──
- 无法抵抗改写:重写文本会破坏信号──

SynthID-text 于2024 年 10 月通过 Google 的 Responsible GenAI Toolkit 开源──

### Firma estable (图像)

El artículo de Fernandez y otros en el ICCV 2023 se basa en la reducción de la potencia de despliegue de los códigos, para que cada imagen generada esté emplazada en los códigos de despliegue de los códigos de despliegue de los códigos de despliegue de los códigos de despliegue de los códigos de despliegue de los códigos de despliegue de los códigos de despliegue de los códigos de despliegue de los códigos de despliegue de los códigos de despliegue de los códigos de despliegue de los códigos de despliegue de los códigos de despliegue de los códigos de despliegue de los códigos de despliegue de los códigos de despliegue de los códigos de despliegue de los códigos de despliegue de los códigos de despliegue de los códigos de despliegue de los códigos de despliegue de los códigos de despliegue de los códigos de despliegue de los códigos de despliegue de los códigos de despliegue de los cópiles de los cópiles de despliegue de los cópiles de los cópiles de despliegue de los cópiles de los cópiles de despliegue de los cópiles de despliegue de los cópiles de los cópiles de los cópiles de los cópiles de descó.

La firma estable de mayo de 2024 no está estable (arXiv:2405.07145) indica que el micro-reducidor puede retener la calidad de la imagen y al mismo tiempo eliminar la marca de agua.

### SynthID 统一检测器(2025 年 11 月)

 Con Gemini 3 Pro, un detector multimedia lanzado, a través de una API 读取文本、图像、音频和视频中的 SynthID 信号, unificó la herramienta de rastreo de origen de Google──

### C2PA

内容来源与真实性联盟 (Coalition for Content Provenance and Authenticity) ha elaborado una declaración de origen de datos, incluyendo quién creó, cuándo creó y qué cambió, y la firma clave del creador.

Se complementa con:
- Los datos pueden ser extraídos, pero la impresión no es fácil.
- El contenido de los datos es rico, puede contener la cadena de origen completa; el agua lleva un pequeño porcentaje.
- C2PA depende de la plataforma de adopción;

Google en Buscar, anuncios y comentarios sobre esta imagen

### 局限(Limites)

- **依赖特定模型（Model-Specific）。**SinthID para activar el modelo de SynthID para generar contenido añadir agua-impresión. Sin activar el contenido generado por el modelo de SynthID no tendrá esta marca, por lo que sin SynthID  señal  no es una prueba de que el contenido es verdadero.
- **改写（Paraphrase）。**文本水印不能在保持语义的改写后保留──
- **变换攻击（Transformation Attacks）。**ArXiv:2508.20228(2025) mostró mantener ataques de significado, capaz de destruir el texto y muchas imágenes de la impresión de agua.
- **微调移除（Fine-Tune Removal）。**Según la firma estable no está estable, las modificaciones generadas pueden ser transferidas en la impresión de agua.

### 欧盟人工智能法案第 50 条(Ley de IA de la UE Artículo 50)

El Código de Transparencia (Code de Transparencia) fue publicado en diciembre de 2025 y el segundo en marzo de 2026.[欧盟委员会状态页面](https://digital-strategy.ec.europa.eu/en/policies/code-practice-ai-generated-content), se prevé en el 6 de junio de 2026 ⋅ Respuesta de 4 de abril de 2026 ⋅ Respuesta de este código sigue siendo un borrador, el horario puede cambiar ⋅ Es un requisito para adoptar las medidas técnicas mencionadas en el nivel de control ⋅ contenido de falsificación profunda debe ser señalado ⋅

### En la fase 18 se encuentra donde se encuentra en la fase 18

Sección 2223 课讨论模型输出什么, incluidos los datos privados y las señales de origen. Sección 27 课讨论训练数据管理. Sección 24 课讨论要求采取这些技术措施监管框架.

```figure
an-watermark-greenlist
```

## 动手使用(Use It)

`code/main.py`Construir un juego de palabras en el texto de agua. 词元是整数 0.N-1;带水印的采样偏向哈希定义的绿色集合――检测器计算绿色词元的 z 分数―― puedes observar la situación de la comprobación en el texto de 1000 palabras generadas, ver cómo la comprobación daña la señal, y medir la tasa de errores en el texto humano―

## 交付成果(Envío)

本课产 出  `outputs/skill-provenance-audit.md` Dado que el contenido de la declaración de origen trazable se despliegue, se audita el mecanismo de impresión de agua (CCPA) y la cobertura de los diferentes modelos.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`◊ el informe con 1000 palabras de texto generado y el z de los textos escritos por humanos, y determina el 95% de la tasa de error bajo el valor de la confianza──

2. 实现 una modificación de la letra, sustituir el 30% de los términos en palabras de la misma definición, y luego volver a medir z 分数──

3. 阅读 Kirchenbauer 等人 2023 论文第 6节中关于鲁棒性内容──为什么改写会使文本水印失效,而图像水印经受剪裁? ¿Por qué la modificación de la escritura hace que el texto se imprima sin efecto, mientras que las imágenes pueden ser cortadas?

4. Design a SynthID-text + C2PA 元データ的部署── describe la cadena de origen que el consumidor ve, y señala de forma distinta una forma de fallo de cada componente──

5. El resultado de la firma estable no está estable, lo que indica que la firma de la firma de la firma de la firma de la firma de la firma de la firma de la firma de la firma de la firma de la firma de la firma de la firma de la firma de la firma de la firma.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| SynthID | “Google 的水印” | 跨模态来源信号，覆盖文本、图像、音频和视频 |
| 词元水印（Token Watermark） | “Kirchenbauer 式” | 通过有偏采样嵌入的文本水印，可用绿色词元 z 分数检测 |
| Stable Signature | “图像水印” | 通过微调解码器嵌入的水印，发表于 ICCV 2023 |
| C2PA | “元数据标准” | 采用密码学签名、能够显露篡改的来源元数据 |
| 改写鲁棒性（Paraphrase Robustness） | “换种说法会不会破坏它” | 文本水印的一项性质，目前仍有限 |
| 微调移除（Fine-Tune Removal） | “对抗性去水印” | 通过微调解码器移除图像水印的攻击 |
| 跨模态检测器（Cross-Modal Detector） | “统一 SynthID” | 2025 年 11 月推出的跨模态统一 API |

## 延伸阅读(Lea más)

- [Kirchenbauer 等 —《大语言模型的水印》（ICML 2023，arXiv:2301.10226）](https://arxiv.org/abs/2301.10226) 词元水印机
- [Fernandez 等 — Stable Signature（ICCV 2023，arXiv:2303.15435）](https://arxiv.org/abs/2303.15435) 图像水印论文
- [《Stable Signature 并不稳定》（arXiv:2405.07145）](https://arxiv.org/abs/2405.07145) 移除 ataque
- [Google DeepMind — SynthID](https://deepmind.google/models/synthid/) 跨模态水印
- [C2PA 2.2 说明文档（2025）](https://c2pa.org/specifications/specifications/2.2/explainer/Explainer.html) 元数据标准
