# SAM 3 y la segmentación de vocabulario abierto)

> Para el modelo proporcionar un texto de sugerencias e imágenes, se puede obtener el escondite de cada objeto correspondiente.

**Type:** Use + Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 07 课（U-Net）、阶段 4 第 08 课（Mask R-CNN）、阶段 4 第 18 课（CLIP）
**Time:** 约 60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 区分 SAM(仅支持视觉提示) 、Grounded SAM / SAM 2(检测器 + SAM) así como SAM 3(通过可提示概念分割原生支持文本提示)
- Explicación de SAM 3  Arquitectura: red de base compartida  Imagen detector  Recordes basados en video seguidores  Presencia de pronóstico de cabeza, así como el diseño de detector y seguidor 
- Uso de cara abrazada`transformers`de SAM 3 集成,完成文本提示检测、分割和视频跟踪
- 延迟、概念复杂度和部署目标, entre SAM 3、Grounded SAM 2、YOLO-World y SAM-MI 选择型

## 问题(El problema)

Para encontrar todos los elementos de la foto, se necesita primero un detector de tierra (Grounding DINO) para generar un marco de frontera, luego separarse de manera individual por la SAM. La SAM de tierra se organiza para fluir, pero sigue siendo una de las dos categorías de los modelos finales, es imposible acumulación de errores.

SAM 3(Meta,2025 年 11 月,ICLR 2026) 合并了这个级联过程──它接收简名短词短语或图像示例作为提示,在一次前向传播中返回全部匹配掩码和实例标识──这是它**可提示概念分割（Promptable Concept Segmentation，PCS）**◊结合 2026 年 3 月的对象多路复用(Object Multiplex)更新(SAM 3.1), puede ser de gran eficacia en el seguimiento de vídeos en el mismo concepto.

En este curso se discutirá la transformación de la estructura que trajo esta transformación. La estructura de la transformación de la estructura se ha convertido en un modelo.

## 核心概念 (El concepto)

### 三代模型 (Las tres generaciones)

```mermaid
flowchart LR
    subgraph SAM1["SAM (2023)"]
        A1["图像 + 点/框提示"] --> A2["ViT 编码器"] --> A3["掩码解码器"]
        A3 --> A4["该提示对应的掩码"]
    end
    subgraph GSAM2["Grounded SAM 2 (2024)"]
        B1["文本"] --> B2["Grounding DINO"] --> B3["边界框"] --> B4["SAM 2"] --> B5["掩码 + 跟踪"]
        B6["图像"] --> B2
        B6 --> B4
    end
    subgraph SAM3["SAM 3 (2025)"]
        C1["文本或图像示例"] --> C2["共享骨干网络"]
        C3["图像"] --> C2
        C2 --> C4["图像检测器 + 记忆跟踪器<br/>+ 存在性预测头"]
        C4 --> C5["全部匹配掩码<br/>+ 实例标识"]
    end

    style SAM1 fill:#e5e7eb,stroke:#6b7280
    style GSAM2 fill:#fef3c7,stroke:#d97706
    style SAM3 fill:#dcfce7,stroke:#16a34a
```

### 可提示概念分割(Segmentación de conceptos inmediatos)

概念提示是简短名词短语(`"yellow school bus"`¿Qué es esto?`"striped red umbrella"`¿Qué es esto?`"hand holding a mug"`) o ejemplos de imágenes. El modelo divide el cuadro de cada ejemplar de la imagen que cumple con el concepto y distribuye el único identificador de ejemplos para cada ejemplar de la imagen.

Tiene tres puntos diferentes a los de la clásica visión SAM:

1. No hay necesidad de proporcionar sugerencias por ejemplo: una sugerencia de texto es devolver todos los puntos de coincidencia.
2. 开放词表(Open-vocabulary): concepto puede ser cualquier cosa que pueda describirse en lenguaje natural。
3. Una vez regresa varios ejemplos, y no cada sugerencia sólo regresa a un escondite.

### 关键架构组件(Piezas arquitectónicas clave)

- **共享骨干网络（Shared Backbone）**El sistema de seguimiento de imágenes, de pruebas y de seguimiento basado en la memoria, se utiliza para el procesamiento de imágenes.
- **存在性预测头（Presence Head）**: Prevé si existe el concepto en la imagen, se va a tener un  con  en donde  se resuelva, reducción de la falta de concepto de falsos positivos.
- **检测器与跟踪器解耦（Decoupled Detector-tracker）**: Imagen y vídeo de la categoría de seguimiento con el uso de la clasificación independiente, evitar interferir entre sí.
- **记忆库（Memory Bank）**Las características de los ejemplos de seguimiento de vídeo se conservan en el mismo mecanismo que el SAM 2.

### Entrenamiento a gran escala

SAM 3  uso**400 万个独特概念**                                                                                                                                                                                                                                                              **SA-CO 基准**Contiene 270.000 conceptos únicos, la escala es 50 veces superior a la de su base.

### SAM 3.1 objetos múltiples

2026 años 3月更新的**对象多路复用（Object Multiplex）** Introducir un mecanismo de memoria compartida, al mismo tiempo que seguir múltiples ejemplos del mismo concepto.                                                                                                                                                                                                                                                   

### SAM en tierra en 2026 todavía tiene valor de escenario ((Donde SAM en tierra todavía importa en 2026)

- 需要换入特定开放词表检测器,例如 DINO-X o Florence-2──
- SAM 3 许可构成障碍,其拥抱面 访问需要申请。
- 需要比SAM 3提供的更详细检测值控制──
- • la aplicación de las normas de seguridad y seguridad en el uso de los equipos de detección y/o de los equipos de detección.

模块化流水线 (模块化流水线) sigue siendo un lugar útil. Para la mayoría de los trabajos de producción, la opción 3 es más sencilla.

### YOLO-Mundo vs SAM 3 en comparación con YOLO-Mundo vs SAM 3

- **YOLO-World**El programa de trabajo de la empresa de investigación de la industria de la información y la información (CIPR) se ha desarrollado en el sector de la información y de la información.
- **SAM 3**: completa división y seguimiento, velocidad más lenta, pero salida más rica.

Producción: sólo se necesita rápida inspección de flujo de agua (RED) utilizando YOLO-World; se necesita ocultar o seguir escenarios utilizando SAM 3。

### Eficiencia de SAM-MI

SAM-MI(20252026) en contra de SAM, el pensamiento central incluye:

- **稀疏点提示（Sparse Point Prompting）**Con poca cantidad de detalles, el uso del descifrador se reduce en un 96%.
- **浅层掩码聚合（Shallow Mask Aggregation）**:将粗略掩码预测合并为更清晰掩码──
- **解耦掩码注入（Decoupled Mask Injection）**: para descifrador proporcionar características de ocultamiento de cálculo previo, evitar la reutilización.

结果:在开放词表基准上,相比 Grounded-SAM 提速约1.6倍──

### 三种模型的输出格式(Formatos de salida para los tres modelos)

Todos regresan a la misma estructura general (margen, marcas, números, cubertos y identificaciones), por lo que no hay necesidad de operar según el modelo que se configura.

```figure
cv3-open-vocab
```

## 动手构建(Construirlo)

### 第 1 步: construcción de la propuesta

构建辅助函数,将用户句子转换为 SAM 3 概念提示列表──这里是用户输入与模型消费内容的接边界──

```python
def split_concepts(sentence):
    """
    Heuristic splitter for multi-concept prompts.
    Returns list of short noun phrases.
    """
    for sep in [",", ";", "and", "or", "&"]:
        if sep in sentence:
            parts = [p.strip() for p in sentence.replace("and ", ",").split(",")]
            return [p for p in parts if p]
    return [sentence.strip()]

print(split_concepts("cats, dogs and balloons"))
```

SAM 3 Cada vez que se transmite, se recibe un concepto; para la consulta, el ciclo o el procesamiento en masa de múltiples conceptos.

### 第 2 步:后处理辅助函数( Etapa 2: ayudantes de posprocesamiento)

Convierte la salida original de SAM 3 en una lista de resultados de prueba clara, conforme a la cláusula 4 del capítulo 16 de la clase de conexión de flujo de agua.

```python
from dataclasses import dataclass
from typing import List

@dataclass
class ConceptDetection:
    concept: str
    instance_id: int
    box: tuple          # (x1, y1, x2, y2)
    score: float
    mask_rle: str       # run-length encoded


def rle_encode(binary_mask):
    flat = binary_mask.flatten().astype("uint8")
    runs = []
    prev, count = flat[0], 0
    for v in flat:
        if v == prev:
            count += 1
        else:
            runs.append((int(prev), count))
            prev, count = v, 1
    runs.append((int(prev), count))
    return ";".join(f"{v}x{c}" for v, c in runs)
```

游程编码(Run-length Encoding,RLE) incluso frente a una gran cantidad de alta resolución de ocultamiento también puede reducir la respuesta a la carga.

### 第 3 步:统一开放词表分割接口(Pase 3: Una interfaz de segmentación de vocabulario abierto unificada)

Se puede usar en cualquier otro modo, pero no es necesario cambiar el código.

```python
from abc import ABC, abstractmethod
import numpy as np

class OpenVocabSeg(ABC):
    @abstractmethod
    def detect(self, image: np.ndarray, concept: str) -> List[ConceptDetection]:
        ...


class StubOpenVocabSeg(OpenVocabSeg):
    """
    Deterministic stub used for pipeline testing when real models are not loaded.
    """
    def detect(self, image, concept):
        h, w = image.shape[:2]
        return [
            ConceptDetection(
                concept=concept,
                instance_id=0,
                box=(w * 0.2, h * 0.3, w * 0.5, h * 0.8),
                score=0.89,
                mask_rle="0x100;1x50;0x200",
            ),
            ConceptDetection(
                concept=concept,
                instance_id=1,
                box=(w * 0.55, h * 0.25, w * 0.85, h * 0.75),
                score=0.74,
                mask_rle="0x80;1x40;0x220",
            ),
        ]
```

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `SAM3OpenVocabSeg`¿ Qué es eso ?`transformers.Sam3Model`Y `Sam3Processor`¿Qué es eso?

### Paso 4: Acogida del rostro SAM 3 uso (referencia))

对于真实模型,使用 `transformers`集成:

```python
from transformers import Sam3Processor, Sam3Model
import torch

processor = Sam3Processor.from_pretrained("facebook/sam3")
model = Sam3Model.from_pretrained("facebook/sam3").eval()

inputs = processor(images=pil_image, return_tensors="pt")
inputs = processor.set_text_prompt(inputs, "yellow school bus")

with torch.no_grad():
    outputs = model(**inputs)

masks = processor.post_process_masks(
    outputs.masks, inputs.original_sizes, inputs.reshaped_input_sizes
)
boxes = outputs.boxes
scores = outputs.scores
```

Una sugerencia, una vez, vuelve a usar todas las combinaciones.

### Paso 5: Medir lo que el SAM 2 te dio de forma gratuita)

Hacer una prueba de base que refleje el efecto: en la línea de flujo real, ¿qué sucederá con el SAM 2 en sustitución del SAM 3?

- 延迟:SAM 3 省去一次前向传播, ya que ya no se necesita un examinador independiente, pero el modelo en sí mismo es más pesado; el conjunto suele tener un nivel o un poco de velocidad.
- 准确率:SAM 3 para conceptos raros o de combinación 红色条纹雨) claramente mejor; para conceptos de palabras comunes 相近──
- 灵活性:Grounded SAM 2 允许替换检测器(DINO-X、Florencia-2、Grounding DINO 1.5),SAM 3 则是整体式模型──

结论:SAM 3 es una opción de tipo de 2026                                                                                                                                                                                                                                                        

## 实际应用(Use It)

El modelo de producción:

- **实时标注（Real-time Annotation）**:SAM 3 配合 CVAT的标签即文本提示功能──标签人员选择标签名称,SAM 3 预标注所有匹配实例,再由人工复核修正──
- **视频分析（Video Analytics）**: utilizar SAM 3.1 Object Multiplex  realizar seguimiento de múltiples objetivos,将视频输入基于记忆的跟踪器──
- **机器人（Robotics）**:SAM 3 Usado para el control de palabras abiertas, por ejemplo, como la planificación de operaciones básicas de la operación.
- **医学成像（Medical Imaging）**En el concepto médico, la SAM 3 se modifica, se necesita un vislumbre de abrazo.

Ultralítica en su Python 包中封装 SAM 3:

```python
from ultralytics import SAM

model = SAM("sam3.pt")
results = model(image_path, prompts="yellow school bus")
```

接口与YOLO 和 SAM 2 相同──

## 交付产物(Envío)

本课产 出:

- `outputs/prompt-open-vocab-stack-picker.md`Según la complejidad y la concesión de conceptos, en SAM 3 、Grounded SAM 2 、YOLO-World y SAM-MI ٬ se seleccionan los tipos de sugerencias.
- `outputs/skill-concept-prompt-designer.md`: convertir la descripción del usuario en el formato adecuado de SAM 3 概念提示的技能, que abarca la división, el desaviso y el regreso.

## 练习(Ejercicios)

1. **（简单）**Utilizando el concepto de selección automática, en 10 张图像运行 SAM 3―― comparar con SAM 2 + Grounding DINO 1.5 en la misma imagen, reportar los conceptos que cada modelo pierde―
2. **（中等）**En SAM 3 上构建点击纳入 /点击排除 usuario interfaz:文本提示返回候选实例, usuario点击选择哪些计为正例──将最终概念集合输出为 JSON──
3. **（困难）**En el conjunto de conceptos de autodefinición, se puede modificar el SAM 3, por ejemplo, 5 clases de elementos electrónicos, por clase 20 张标注图像.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 开放词表分割（Open-vocabulary Segmentation） | “按文本分割” | 为自然语言描述的对象生成掩码，而非局限于固定标签集 |
| 可提示概念分割（Promptable Concept Segmentation，PCS） | “用概念提示进行分割” | SAM 3 的核心任务：给定名词短语或图像示例，分割所有匹配实例 |
| 概念提示（Concept Prompt） | “文本输入” | 简短名词短语或图像示例，而非完整句子 |
| 存在性预测头（Presence Head） | “这里有没有？” | 在定位前判断图像中是否存在概念的 SAM 3 模块 |
| SA-CO | “SAM 3 基准” | 包含 27 万个概念的开放词表分割基准，规模是此前开放词表基准的 50 倍 |
| 对象多路复用（Object Multiplex） | “SAM 3.1 更新” | 基于共享记忆的多目标跟踪，可快速联合跟踪多个实例 |
| Grounded SAM 2 | “模块化流水线” | 检测器与 SAM 2 级联，需要替换检测器时仍有价值 |
| SAM-MI | “高效 SAM 变体” | 通过掩码注入（Mask Injection）实现相对 Grounded-SAM 的 1.6 倍提速 |

## 延伸阅读(Lea más)

- [SAM 3：用概念分割任意对象（arXiv 2511.16719）](https://arxiv.org/abs/2511.16719)
- [SAM 3.1 对象多路复用（Meta AI，2026 年 3 月）](https://ai.meta.com/blog/segment-anything-model-3/)
- [Hugging Face 上的 SAM 3 模型页面](https://huggingface.co/facebook/sam3)
- [Grounded SAM 2 教程（PyImageSearch）](https://pyimagesearch.com/2026/01/19/grounded-sam-2-from-open-set-detection-to-segmentation-and-tracking/)
- [Ultralytics SAM 3 文档](https://docs.ultralytics.com/models/sam-3/)
- [SAM3-I：指令感知 SAM（arXiv 2512.04585）](https://arxiv.org/abs/2512.04585)
