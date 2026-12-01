# 视觉语言模型:ViT-MLP-LLM 模式(Modelos de lenguaje de visión  El patrón de ViT-MLP-LLM)

> 视觉编码器将图像转换为词元,多层感知机 (Multilayer Perceptron,MLP)投影器将其映射到大语言模型 (Multilayer Perceptron,MLP) 投影器将其映射到大语言模型 (Multilayer Perceptron,MLP) 投影器将其映射到大语言模型 (Multilayer Perceptron,MLP) 投影器将其映射到大语言模型 (Multilayer Perceptron,MLP) 投影器将其映射到大语言模型 (Multilayer Perceptron,MLP) 投影器将其映射到大语言模型 (Multilayer Perceptron,MLP) 投影器将其映射到大语言模型 (Multilayer Perceptron,MLP) 投影器将其映射到大语言模型 (Multilayer Perceptron,MLP) 投影机将其嵌入空间,语言模型完成其余工作──ViT-MLP-LLM模式将用于 2026年所有生产级视觉语言模型 (Vision-Language Model,VLM) 模型 (Vision-Vision-Vision-Vision-Vision Language Model,VLM) ).

**Type:** Learn + Use
**Languages:** Python
**Prerequisites:** 阶段 4 第 14 课（ViT）、阶段 4 第 18 课（CLIP）、阶段 7 第 02 课（自注意力）
**Time:** 约 75 分钟

## 学习目标 (Objetivos de aprendizaje)

- describir la estructura de ViT-MLP-LLM, explicar los tres componentes de su función
- Desde la cantidad de parametros ∞ arriba abajo longitud y el nivel de referencia comparación Qwen3-VL ∞ InternVL3.5 ∞ LLaVA-Next con GLM-4.6V
- Explicación DeepStack: ¿Por qué las características de ViT de varios niveles son más potentes que usar la última capa para mejorar el contenido en conjunto ?
- Utilize跨模态错误率(Cross-Modal Error Rate,CMER) mide la VLM 幻觉, y se ha tomado medidas

## 问题(El problema)

CLIP (Class 4) Se ofrece espacio compartido de inserción para imágenes y textos, suficiente para apoyar la creación de clases y búsquedas de muestras. Pero no puede responder a la pregunta de que hay muchos vehículos rojos en la imagen, ya que CLIP no produce texto, sólo calcula la similitud.

视觉语言模型 (Vision-Language Models, VLM) como Qwen3-VL、InternVL3.5、LLaVA-Next 和 GLM-4.6V, va a CLIP familia de imágenes codificadores de la imagen se conectan a la lengua completa modelo.

Tres componentes (ViT, proyector, LLM) constituyen un modelo estándar. Las diferencias de diferentes modelos dependen de los datos y los planes de preparación seleccionados.

## 核心概念 (El concepto)

### ViT-MLP-LLM 架构(La arquitectura ViT-MLP-LLM)

```mermaid
flowchart LR
    IMG["图像<br/>(H x W x 3)"] --> ViT["视觉编码器<br/>(ViT, CLIP-L,<br/>SigLIP, DINOv3)"]
    ViT --> FEATS["图像词元<br/>(N, d_vit)"]
    FEATS --> PROJ["投影器<br/>（2–4 层 MLP<br/>或 Q-former）"]
    PROJ --> VTOK["LLM 空间中的<br/>图像词元<br/>(N, d_llm)"]
    TXT["文本提示"] --> TOK["LLM 词元化器"]
    TOK --> TTOK["文本词元<br/>(M, d_llm)"]
    VTOK --> CONCAT["交错排列<br/>或拼接"]
    TTOK --> CONCAT
    CONCAT --> LLM["解码器 LLM<br/>（Qwen3、LLaMA 等）"]
    LLM --> OUT["文本答案"]

    style ViT fill:#dbeafe,stroke:#2563eb
    style PROJ fill:#fef3c7,stroke:#d97706
    style LLM fill:#dcfce7,stroke:#16a34a
```

1. **视觉编码器（Vision Encoder）**: Pre-entrenamiento ViT, por ejemplo CLIP-L/14、SigLIP、DINOv3 o micro调变体, generar imágenes de blocks de palabras.
2. **投影器（Projector）**Los módulos pequeños, normalmente de 24 niveles MLP o Q-former, se proyectan en la dimensión de la LLM. La mayor parte de los pequeños cambios ocurren en ella.
3. **大语言模型（LLM）**El modelo de lenguaje es el que se utiliza para generar textos.

En la práctica, los proyectores de entrenamiento suelen mantener un codificador visual y la mayor parte del LLM unidos, para utilizar más bajo costo la información proporcionada por miles de millones de parámetros.

### Profundidad de la estructura

Normal proyección sólo utiliza ViT 最后一层──DeepStack(Qwen3-VL) de ViT 多个深度提取并堆叠特征──深层携带高级语义,浅层携带精细空间与纹理信息──将两者都输入 LLM,能弥合图像包含什么语义) y具体在哪里空间定位) entre la diferencia──

### Tres etapas de entrenamiento)

现代 VLM 分阶段训练:

1. **对齐（Alignment）**En el caso de los proyectores de la formación superior, el estudio de la técnica de proyección de imágenes y descripciones se centra en el espacio visual y en el espacio lingüístico.
2. **预训练（Pre-training）**En el caso de los modelos de diseño, el modelo de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño de diseño
3. **指令微调（Instruction Tuning）**En el grupo de imágenes seleccionadas, preguntas y respuestas, el profesor de conversación comportamiento y formato de tareas.

La reducción de los niveles de la clasificación de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los datos de los de los datos de los de los datos de los datos de los de los datos de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los de los

### 模型家族比较:2026 年初(Comparación de la familia modelo (a principios de 2026))

| 模型 | 参数量 | 视觉编码器 | LLM | 上下文 | 优势 |
|-------|--------|----------------|-----|---------|-----------|
| Qwen3-VL-235B-A22B（混合专家（Mixture of Experts，MoE）） | 2350 亿（激活 220 亿） | 自定义 ViT + DeepStack | Qwen3 | 256K | 通用最先进水平（State of the Art，SOTA）、图形用户界面（Graphical User Interface，GUI）智能体 |
| Qwen3-VL-30B-A3B（MoE） | 300 亿（激活 30 亿） | 自定义 ViT + DeepStack | Qwen3 | 256K | 较小的 MoE 替代方案 |
| Qwen3-VL-8B（稠密） | 80 亿 | 自定义 ViT | Qwen3 | 128K | 生产默认稠密模型 |
| InternVL3.5-38B | 380 亿 | InternViT-6B | Qwen3 + GPT-OSS | 128K | MMBench / MMVet 表现强 |
| InternVL3.5-241B-A28B | 2410 亿（激活 280 亿） | InternViT-6B | Qwen3 | 128K | 可与 GPT-4o 竞争 |
| LLaVA-Next 72B | 720 亿 | SigLIP | Llama-3 | 32K | 开放、易于微调 |
| GLM-4.6V | 约 700 亿 | 自定义 | GLM | 64K | 开源、光学字符识别（Optical Character Recognition，OCR）能力强 |
| MiniCPM-V-2.6 | 80 亿 | SigLIP | MiniCPM | 32K | 适合边缘部署 |

### 视觉智能体 (agentes visuales)

Qwen3-VL-235B alcanzó el rendimiento líder mundial en OSWorld.**视觉智能体（Visual Agents）** Modelo observado de la interfaz y de la salida de la interfaz de la entrada y la rotación de la interacción.

### 智能体能力与 RoPE 变体(capacidades agenciales + variantes de RoPE)

VLM 需要知道视频位于**哪个时间点**△Qwen3-VL de tiempo en posición de rotación**基于文本的时间对齐（Text-based Time Alignment）**, está a punto de determinar el tiempo 文文词元与视频交错排列──模型看`<timestamp 00:32>`、提示,就能推理时间关系──

### 对齐问题 (el problema de la alineación)

Un 12% de los gráficos contienen descripciones que no se basan completamente en imágenes. En este tipo de datos, los VLM se entrenan para obtener una ilusión: hacer objetos falsos, erróneos, números y relaciones falsas.

Skywork.ai 引入**跨模态错误率（Cross-Modal Error Rate，CMER）**Para seguir este problema:

```
CMER = 文本置信度高但图文相似度低的输出所占比例（相似度由 CLIP 家族检查器计算）
```

较高CMER表示模型自信陈述图像无法支持的内容――En su implementación, la vigilancia de CMER no lo considera como un indicador clave de rendimiento de producción, KPI, lo que reduce la tasa de hallazgo en torno al 35%――la práctica clave es que el CMER alto salga a la producción de la copia artificial, y no sólo se enfoque en la modificación de los modelos──

### Uso LoRA / QLoRA 微调(Fine-tuning con LoRA / QLoRA)

La cantidad de equipos que tienen capacidad para realizar una reducción total de 700 mil millones de parámetros VLM;; para el uso de la capa de atención y proyectores LoRA(Ringue 1664), o la adopción de 4 puntos de base de peso de la cuantificación bajo-Ringue Adaptación,QLoRA), puede ser completado en un solo A100 / H100.

### 空间推理仍然薄弱 (el razonamiento espacial todavía es débil)

Cuando el VLM en el espacio tiene un puntuación de 50 60% en el cálculo de la base de base ([[spacio]] spacio]] spacio]] spacio]] spacio ([[spacio]] spacio]] spacio]] spacio ([[spacio]] spacio]] spacio) spacio ([[spacio]] spacio]] spacio ([[spacio]] spacio]] spacio) spacio ([[spacio]] spacio]] spacio) spacio ([[spacio]] spacio]] spacio) spacio ([[spacio]] spacio]] spacio) spacio ([[spacio]] spacio]] spacio) spacio ([[spacio]] spacio]] spacio]] spacio ([[spacio]]spacio]] spacio]] spacio) spacio ([[spacio]]spacio]]spacio]]spacio]]spacio ([[spacio]]spacio]]spacio]]spacio]]spacio]]spacio]]spacio]]spacio]]spacio]]spacio]]spacio ([[spacio]]spacio]]spacio]]spacio]]spacio]]spacio]]spacio]]spacio]]spacio]]spacio]]spacio]]spacio]]spacio]]spacio]]spacio]]spacio]]spacio]]spacio]]spacio]]spacio]]spacioespacioespacioespacioespacioespacioespacioespacioespacioespacioespacioespacioespacioespacioespacioespacioespacioespacioespacioespacioespacioespacioespacioespacioespacioespacioespa

```figure
v4-vlm-projector
```

## 动手构建(Construirlo)

### 第 1 步:投影器(Pase 1: El proyector)

Esta es la parte más habitual del entrenamiento: utilizar unidad lineal de alto error (GELU) de 24 niveles MLP.

```python
import torch
import torch.nn as nn


class Projector(nn.Module):
    def __init__(self, vit_dim=768, llm_dim=4096, hidden=4096):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(vit_dim, hidden),
            nn.GELU(),
            nn.Linear(hidden, llm_dim),
        )

    def forward(self, x):
        return self.net(x)
```

输入为 `(N_patches, d_vit)`词元张量,输出为 `(N_patches, d_llm)`❖LLM va a cada salida y salida como un palabra ordinaria.

### 第 2 步:端到端组装 ViT-MLP-LLM(Pase 2: Asemblear ViT-MLP-LLM de extremo a extremo)

Se trata de la estructura más simple de VLM.`transformers`, aquí muestra el concepto de estructura.

```python
class MinimalVLM(nn.Module):
    def __init__(self, vit, projector, llm, image_token_id):
        super().__init__()
        self.vit = vit
        self.projector = projector
        self.llm = llm
        self.image_token_id = image_token_id  # placeholder token in text prompt

    def forward(self, image, input_ids, attention_mask):
        # 1. vision features
        vision_tokens = self.vit(image)                     # (B, N_patches, d_vit)
        vision_embeds = self.projector(vision_tokens)       # (B, N_patches, d_llm)

        # 2. text embeddings
        text_embeds = self.llm.get_input_embeddings()(input_ids)  # (B, M, d_llm)

        # 3. replace image placeholder tokens with vision embeds
        merged = self._merge(text_embeds, vision_embeds, input_ids)

        # 4. run LLM
        return self.llm(inputs_embeds=merged, attention_mask=attention_mask)

    def _merge(self, text_embeds, vision_embeds, input_ids):
        out = text_embeds.clone()
        expected = vision_embeds.size(1)
        for b in range(input_ids.size(0)):
            positions = (input_ids[b] == self.image_token_id).nonzero(as_tuple=True)[0]
            if len(positions) != expected:
                raise ValueError(
                    f"batch item {b} has {len(positions)} image tokens but vision_embeds has {expected} patches."
                    " Every sample in the batch must be pre-padded to the same number of image placeholder tokens.")
            out[b, positions] = vision_embeds[b]
        return out
```

文本中   en el libro`<image>`占位词元会被真实图像嵌入替换, esto es el mismo que LLaVA、Qwen-VL 和 InternVL.

### 第 3 步: calcular CMER(Pase 3: cálculo CMER)

Una especie de carga de carga en el tiempo de inspección.

```python
import torch.nn.functional as F


def cross_modal_error_rate(image_emb, text_emb, text_confidence, sim_threshold=0.25, conf_threshold=0.8):
    """
    image_emb, text_emb: embeddings of image and generated text (normalised internally)
    text_confidence:     mean per-token probability in [0, 1]
    Returns:             fraction of high-confidence outputs with low image-text alignment
    """
    image_emb = F.normalize(image_emb, dim=-1)
    text_emb = F.normalize(text_emb, dim=-1)
    sim = (image_emb * text_emb).sum(dim=-1)        # cosine similarity
    high_conf_low_sim = (text_confidence > conf_threshold) & (sim < sim_threshold)
    return high_conf_low_sim.float().mean().item()
```

Para la producción de KPI, CMER se utiliza como tipo de punto de referencia y de control por cliente.

### 第 4 步:可运行的玩具 VLM 分类器(Pase 4: clasificador de juguete VLM (ejecutable))

演示投影器可训练──输入模拟的ViT特征,通过一个微型LLM 风格词元预测类别──

```python
class ToyVLM(nn.Module):
    def __init__(self, vit_dim=32, llm_dim=64, num_classes=5):
        super().__init__()
        self.projector = Projector(vit_dim, llm_dim, hidden=64)
        self.head = nn.Linear(llm_dim, num_classes)

    def forward(self, vision_tokens):
        projected = self.projector(vision_tokens)
        pooled = projected.mean(dim=1)
        return self.head(pooled)
```

En la sintética de características y clases, no se puede adaptar hasta 200 pasos, lo suficiente para mostrar el modelo de proyector eficaz.

## 实际应用(Use It)

El equipo de producción de 2026 utiliza VLM de tres maneras:

- **托管 API（Hosted API）**La visión de Claude Antropic, la visión de Google Gemini, no se necesita infraestructura, pero existen riesgos de suministro.
- **开源自托管（Open-source Self-host）**Por el camino .`transformers`Y `vllm`部署 Qwen3-VL o InternVL3.5── control completo, pero la inversión de la primera fase es mayor──
- **领域微调（Domain Fine-tuning）**:加载 Qwen2.5-VL-7B o LLaVA-1.6-7B, en 5.00050.000 个自定义样本上使用LoRA,通过 `vllm`O `TGI`提供服务。

```python
from transformers import AutoProcessor, AutoModelForVision2Seq
import torch
from PIL import Image

model_id = "Qwen/Qwen3-VL-8B-Instruct"
processor = AutoProcessor.from_pretrained(model_id)
model = AutoModelForVision2Seq.from_pretrained(model_id, torch_dtype=torch.bfloat16, device_map="auto")

messages = [{
    "role": "user",
    "content": [
        {"type": "image", "image": Image.open("plot.png")},
        {"type": "text", "text": "What does this chart show?"},
    ],
}]
inputs = processor.apply_chat_template(messages, add_generation_prompt=True, tokenize=True, return_dict=True, return_tensors="pt").to("cuda")
generated = model.generate(**inputs, max_new_tokens=256)
answer = processor.decode(generated[0][inputs["input_ids"].shape[1]:], skip_special_tokens=True)
```

`apply_chat_template`Escondiéndome .`<image>`占位符的词元化细节, modelo en el procesamiento interno 合并──

## 交付产物(Envío)

本课产 出:

- `outputs/prompt-vlm-selector.md`Según la tasa de precisión, la duración y el presupuesto, elegir Qwen3-VL, InternVL3.5, LLaVA-Next o API.
- `outputs/skill-cmer-monitor.md`: generar la producción de VLM 端点的监测代码, contenidos跨模态错误率、各端点仪表盘和告警值──

## 练习(Ejercicios)

1. **（简单）**En el VLM abierto arbitrario, se ejecutan tres consejos para las imágenes de 5 cuadros: ¿Qué es esto?
2. **（中等）**Utiliza el objetivo de la obra 500 张带描述的图像,以 LoRA(排为 16)
3. **（困难）**Para reemplazar el VLM  SigLIP / CLIP 图像编码器 默认的, sustituirlo por DINOv3──结 LLM y DINOv3, sólo se puede utilizar proyector de pesas, medidor, espacio de cálculo, etc. ¿mejorará la tarea de previsión intensiva?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| ViT-MLP-LLM | “VLM 模式” | 视觉编码器、投影器与语言模型，2026 年所有 VLM 的组成 |
| 投影器（Projector） | “桥梁” | 将视觉词元映射到 LLM 嵌入空间的 2–4 层 MLP 或 Q-former |
| DeepStack | “Qwen3-VL 特征技巧” | 堆叠多层次 ViT 特征，而非仅使用最后一层 |
| 图像词元（Image Token） | “<image> 占位符” | 文本流中的特殊词元，由投影后的视觉嵌入替换 |
| 跨模态错误率（Cross-Modal Error Rate，CMER） | “幻觉 KPI” | 当文本置信度高、图文相似度低时升高 |
| 视觉智能体（Visual Agent） | “会点击的 VLM” | 通过工具调用操作 GUI 的 VLM，涵盖 OSWorld、移动端与网页 |
| Q-former | “固定数量词元桥梁” | BLIP-2 风格投影器，生成固定数量的视觉查询词元 |
| 对齐 / 预训练 / 指令微调（Alignment / Pre-training / Instruction Tuning） | “三个阶段” | 标准 VLM 训练流水线 |

## 延伸阅读(Lea más)

- [Qwen3-VL 技术报告（arXiv 2511.21631）](https://arxiv.org/abs/2511.21631)
- [InternVL3.5：推进开源多模态模型（arXiv 2508.18265）](https://arxiv.org/html/2508.18265v1)
- [LLaVA-Next 系列](https://llava-vl.github.io/blog/2024-05-10-llava-next-stronger-llms/)
- [BentoML：2026 年最佳开源 VLM](https://www.bentoml.com/blog/multimodal-ai-a-guide-to-open-source-vision-language-models)
- [MMMU：多学科多模态理解基准](https://mmmu-benchmark.github.io/)
- [制造业中的 VLM（Robotics Tomorrow，2026 年 3 月）](https://www.roboticstomorrow.com/story/2026/03/when-machines-learn-to-see-like-experts-the-rise-of-vision-language-models-in-manufacturing/26335/)
