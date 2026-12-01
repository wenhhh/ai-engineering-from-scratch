# 构建完整视觉流水线:综合项目(Construir un oleoducto de visión completa  Capstone)

> El sistema de producción de imágenes es una serie de modelos y reglas conectados con un acuerdo de datos.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 01-15 课
**Time:** 约 120 分钟

## 学习目标 (Objetivos de aprendizaje)

-  diseñar producción de vídeos fluidos de agua, inspección de objetivos, realizar la clasificación, la salida estructurada JSON, y el tratamiento de todos los caminos fallidos
- 将检测器(Máscara R-CNN o YOLO) 分类器(ConvNeXt-Tiny) y datos契约(Pydantic) integrados a un servicio
- Para hacer pruebas de base de la línea de flujo de agua de extremo a extremo, encontrar la primera botella, normalmente primero es el preprocesamiento, luego es el examinador
- Línea de entrega mínima  Servicio de FastAPI  Servicio, aceptación de imágenes                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        

## 问题(El problema)

个视觉模型很有用,而视觉产品由一串模型组成──零售货架审计是检测器,商品分类器和价格光学字符识别的组合──光学字符识别,OCR) 流水线的组合──自动驾驶由二维检测器,三维检测器,分分器,跟踪器和规划器组成──医疗预查由分类器,区域分类器和医生用户界面组成──

Para conectar estos modelos, es preciso aprender máquinas. Cada interfaz entre los modelos es un nuevo punto de salida. Cada sesión de cambio, reintegración, reducción de cubo puede ser un fracaso silencioso.

Este proyecto conjunto establece la línea de flujo mínimo disponible: la prueba, la clasificación, la producción y el servicio de la estructura.

## 概念(El concepto)

### 流水线(El oleoducto)

```mermaid
flowchart LR
    REQ["HTTP 请求<br/>+ 图像字节"] --> LOAD["解码<br/>+ 预处理"]
    LOAD --> DET["检测器<br/>(YOLO / Mask R-CNN)"]
    DET --> CROP["逐个检测区域<br/>裁剪与缩放"]
    CROP --> CLS["分类器<br/>(ConvNeXt-Tiny)"]
    CLS --> AGG["聚合<br/>检测与类别"]
    AGG --> SCHEMA["Pydantic<br/>校验"]
    SCHEMA --> RESP["JSON 响应"]

    REQ -.->|错误| RESP

    style DET fill:#fef3c7,stroke:#d97706
    style CLS fill:#dbeafe,stroke:#2563eb
    style SCHEMA fill:#dcfce7,stroke:#16a34a
```

Comienzan siete etapas. Dos modelos tienen un alto costo, y los otros cinco están muy mal.

### Utiliza Pydantic 定义数据契约(Contrato de datos con Pydantic)

Cada modelo se transforma en un tipo de objeto, haciendo que el silencio fallezca para el claro informe.

```
Detection(
    box: tuple[float, float, float, float],   # (x1, y1, x2, y2)，绝对像素坐标
    score: float,                              # [0, 1]
    class_id: int,                             # 来自检测器标签映射
    mask_rle: Optional[str],                   # 若存在则为 RLE 字符串
)

PipelineResult(
    image_id: str,
    detections: list[Detection],
    classifications: list[Classification],
    inference_ms: float,
)
```

Si el detector regresa `(cx, cy, w, h)`格式边界框,而非 `(x1, y1, x2, y2)`,Pydantic 校验会在边界处失败,让你立即发现,而不是排查下游剪为什么沉默回空区域──

### 延迟花在哪里 (donde se encuentra la latencia)

Casi todas las imágenes fluyen en línea con tres hechos:

1. **预处理通常是开销最大的单个环节。**JPEG 解码、颜色空间转换、缩放都受CPU 限制,而且很容易被忽略──
2. **检测器占据大部分 GPU 时间。**El 70-90% del tiempo de la GPU se pasa en la detección y la difusión.
3. **后处理在 GPU 上便宜，在 CPU 上昂贵。**Incluye no-múltiples valores de inhibición (Non-Maximum Suppression, NMS) 游程编码 (Run-Length Encoding, RLE) 编解码 (编解码) 始终在实际目标上分析性能──

 Comprender la distribución del tiempo, para priorizar la optimización de los trabajos.

### 失效模式 (Modos de falla)

- **空检测结果（Empty detections）**: regresar a la lista, no se derrumbe,并记录日志。
- **越界框（Out-of-bounds boxes）**: cortar en el primer lugar se limita en la talla de la imagen en el siguiente.
- **过小裁剪（Tiny crops）**Cuando el límite es menor que la entrada mínima, el límite es menor que la entrada mínima.
- **损坏上传（Corrupt upload）**El error de respuesta es 400, no 500.
- **模型加载失败（Model load failure）**En el servicio de inicio, el fracaso, en lugar de esperar a la primera solicitud.

La producción de agua debe ser procesada por cada uno, en lugar de escribir un libro que oculte el fracaso general.`try/except` Cada tipo de fracaso tiene un nombre y una respuesta equivocados

### 批处理(particiones)

El servicio de producción se dirige a múltiples clientes. Por lo tanto, la demanda de producción se realiza en un conjunto de grupos de clientes, que pueden aumentar de forma exponencial la capacidad de producción.`torchserve`Con`triton`Origin生支持; load可预测的小服务可以自行实现微批处理器 (Microbatcher) ⋅

```figure
v4-vision-pipeline
```

## 动手构建(Construirlo)

### 第 1 步: datos契约(Pase 1: contratos de datos)

```python
from pydantic import BaseModel, Field
from typing import List, Optional, Tuple

class Detection(BaseModel):
    box: Tuple[float, float, float, float]
    score: float = Field(ge=0, le=1)
    class_id: int = Field(ge=0)
    mask_rle: Optional[str] = None


class Classification(BaseModel):
    detection_index: int
    class_id: int
    class_name: str
    score: float = Field(ge=0, le=1)


class PipelineResult(BaseModel):
    image_id: str
    detections: List[Detection]
    classifications: List[Classification]
    inference_ms: float
```

Para cualquier línea de flujo, los códigos que se escriben en unos segundos pueden ahorrar una hora.

### 第 2 步: minima clase de oleoductos 类(Pase 2: una clase de oleoductos mínima)

```python
import time
import numpy as np
import torch
from PIL import Image

class VisionPipeline:
    def __init__(self, detector, classifier, class_names,
                 device="cpu", min_crop=32):
        self.detector = detector.to(device).eval()
        self.classifier = classifier.to(device).eval()
        self.class_names = class_names
        self.device = device
        self.min_crop = min_crop

    def preprocess(self, image):
        """
        image: PIL.Image or np.ndarray (H, W, 3) uint8
        returns: CHW float tensor on device
        """
        if isinstance(image, Image.Image):
            image = np.asarray(image.convert("RGB"))
        tensor = torch.from_numpy(image).permute(2, 0, 1).float() / 255.0
        return tensor.to(self.device)

    @torch.no_grad()
    def detect(self, image_tensor):
        return self.detector([image_tensor])[0]

    @torch.no_grad()
    def classify(self, crops):
        if len(crops) == 0:
            return []
        batch = torch.stack(crops).to(self.device)
        logits = self.classifier(batch)
        probs = logits.softmax(-1)
        scores, cls = probs.max(-1)
        return list(zip(cls.tolist(), scores.tolist()))

    def run(self, image, image_id="anonymous"):
        t0 = time.perf_counter()
        tensor = self.preprocess(image)
        det = self.detect(tensor)

        crops = []
        detections = []
        valid_indices = []
        for i, (box, score, cls) in enumerate(zip(det["boxes"], det["scores"], det["labels"])):
            x1, y1, x2, y2 = [max(0, int(b)) for b in box.tolist()]
            x2 = min(x2, tensor.shape[-1])
            y2 = min(y2, tensor.shape[-2])
            detections.append(Detection(
                box=(x1, y1, x2, y2),
                score=float(score),
                class_id=int(cls),
            ))
            if (x2 - x1) < self.min_crop or (y2 - y1) < self.min_crop:
                continue
            crop = tensor[:, y1:y2, x1:x2]
            crop = torch.nn.functional.interpolate(
                crop.unsqueeze(0),
                size=(224, 224),
                mode="bilinear",
                align_corners=False,
            )[0]
            crops.append(crop)
            valid_indices.append(i)

        class_preds = self.classify(crops)

        classifications = []
        for valid_idx, (cls_id, cls_score) in zip(valid_indices, class_preds):
            classifications.append(Classification(
                detection_index=valid_idx,
                class_id=int(cls_id),
                class_name=self.class_names[cls_id],
                score=float(cls_score),
            ))

        return PipelineResult(
            image_id=image_id,
            detections=detections,
            classifications=classifications,
            inference_ms=(time.perf_counter() - t0) * 1000,
        )
```

Cada contacto tiene un tipo, cada camino de fracaso tiene una decisión específica de tratamiento.

### Paso 3: Conectar un detector y un clasificador)

```python
from torchvision.models.detection import maskrcnn_resnet50_fpn_v2
from torchvision.models import convnext_tiny

# Use ImageNet-pretrained weights for a realistic pipeline without training
detector = maskrcnn_resnet50_fpn_v2(weights="DEFAULT")
classifier = convnext_tiny(weights="DEFAULT")
class_names = [f"imagenet_class_{i}" for i in range(1000)]

pipe = VisionPipeline(detector, classifier, class_names)

# Smoke test with a synthetic image
test_image = (np.random.rand(400, 600, 3) * 255).astype(np.uint8)
result = pipe.run(test_image, image_id="demo")
print(result.model_dump_json(indent=2)[:500])
```

### 第 4 步:FastAPI 服务(Pase 4: Servicio de FastAPI)

```python
from fastapi import FastAPI, UploadFile, HTTPException
from io import BytesIO

app = FastAPI()
pipe = None  # initialised on startup

@app.on_event("startup")
def load():
    global pipe
    detector = maskrcnn_resnet50_fpn_v2(weights="DEFAULT").eval()
    classifier = convnext_tiny(weights="DEFAULT").eval()
    pipe = VisionPipeline(detector, classifier, class_names=[f"c{i}" for i in range(1000)])

@app.post("/detect")
async def detect_endpoint(file: UploadFile):
    if file.content_type not in {"image/jpeg", "image/png", "image/webp"}:
        raise HTTPException(status_code=400, detail="unsupported image type")
    data = await file.read()
    try:
        img = Image.open(BytesIO(data)).convert("RGB")
    except Exception:
        raise HTTPException(status_code=400, detail="cannot decode image")
    result = pipe.run(img, image_id=file.filename or "upload")
    return result.model_dump()
```

Uso `uvicorn main:app --host 0.0.0.0 --port 8000`运行。使用 `curl -F 'file=@dog.jpg' http://localhost:8000/detect`¿Qué es eso?

### 第 5 步:流水线基准测试(Pase 5: Indicar el gasoducto)

```python
import time

def benchmark(pipe, num_runs=20, image_size=(400, 600)):
    img = (np.random.rand(*image_size, 3) * 255).astype(np.uint8)
    pipe.run(img)  # warm up

    stages = {"preprocess": [], "detect": [], "classify": [], "total": []}
    for _ in range(num_runs):
        t0 = time.perf_counter()
        tensor = pipe.preprocess(img)
        t1 = time.perf_counter()
        det = pipe.detect(tensor)
        t2 = time.perf_counter()
        crops = []
        for box in det["boxes"]:
            x1, y1, x2, y2 = [max(0, int(b)) for b in box.tolist()]
            x2 = min(x2, tensor.shape[-1])
            y2 = min(y2, tensor.shape[-2])
            if (x2 - x1) >= pipe.min_crop and (y2 - y1) >= pipe.min_crop:
                crop = tensor[:, y1:y2, x1:x2]
                crop = torch.nn.functional.interpolate(
                    crop.unsqueeze(0), size=(224, 224), mode="bilinear", align_corners=False
                )[0]
                crops.append(crop)
        pipe.classify(crops)
        t3 = time.perf_counter()
        stages["preprocess"].append((t1 - t0) * 1000)
        stages["detect"].append((t2 - t1) * 1000)
        stages["classify"].append((t3 - t2) * 1000)
        stages["total"].append((t3 - t0) * 1000)

    for stage, times in stages.items():
        times.sort()
        print(f"{stage:12s}  p50={times[len(times)//2]:7.1f} ms  p95={times[int(len(times)*0.95)]:7.1f} ms")
```

La producción típica de la CPU: preprocesamiento de aproximadamente 3 milisegundos, análisis de 300-500 milisegundos, clasificación de 20-40 milisegundos, total de 350-550 milisegundos.

## 实际使用(Use It)

El modelo de producción se orienta a la misma estructura, y aumenta el contenido siguiente:

- **模型版本管理（Model versioning）**El nombre del modelo y el peso de la respuesta:始终在响应中记录模型名称与权重哈希──
- **逐请求跟踪 ID（Per-request trace IDs）**Para cada solicitud, el tiempo de registro de cada etapa se utiliza para que la respuesta sea lenta y se conecte con la etapa concreta.
- **降级路径（Fallback path）**: 分类器超时, devolver no con 分类检测结果, en lugar de hacer que toda la solicitud fracase.
- **安全过滤器（Safety filters）**No seguro para el trabajo, NSFW) y información personal identificable, PII) 过在分类后、响应离开服务前运行。
- **批量端点（Batch endpoint）**: proporcionar imágenes aceptadas URL  lista de `/detect_batch`, para el tratamiento en grandes cantidades.

Productos y servicios disponibles`torchserve`¿Qué es esto?`Triton Inference Server`¿Qué es esto?`BentoML`, se abren en el lugar de procesamiento de la cantidad de productos, gestión de la versión, indicación y control de salud.`FastAPI`También puedo.

## 交付成果(Envío)

本课产 出:

- `outputs/prompt-vision-service-shape-reviewer.md`El artículo 4 del Código de Servicios de la Comisión de Educación y la Educación (CEDEAO) establece que los programas de educación y educación en la educación son los mejores para los jóvenes.
- `outputs/skill-pipeline-budget-planner.md`De acuerdo con el objetivo de retraso y la capacidad de desembolso, se asignará el presupuesto de tiempo para cada fase de la línea fluvial, y se marcará la habilidad de superar el presupuesto en la primera etapa.

## 练习(Ejercicios)

1. **（简单）**En el conjunto de datos abierto, las 10 imágenes se ejecutan en línea de flujo de agua.
2. **（中等）**Por lo tanto ,`Detection`增加掩码输出字段,以 RLE编码──验证 Incluso si la imagen contiene 10 objetivos, JSON también se mantiene en 1MB 以下──
3. **（困难）**En el segmentación antes de aumentar el procesador de micro-grupo: recoger al máximo 10 milímetros de corte, en una GPU 调用中全部分类,并按要求返回结果── medir 5 发发请求时吞吐量增多与新增延迟──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 流水线（Pipeline） | “系统” | 预处理、推理、后处理的有序链条，相邻步骤间都有带类型接口 |
| 数据契约（Data contract） | “模式” | 各阶段输入输出遵循的 Pydantic / dataclass 定义，在边界发现集成错误 |
| 预处理（Preprocessing） | “模型之前” | 解码、颜色转换、缩放、归一化，通常是最大的 CPU 时间开销 |
| 后处理（Postprocessing） | “模型之后” | NMS、掩码缩放、阈值处理、RLE 编码，在 GPU 上便宜，在 CPU 上昂贵 |
| 微批处理器（Microbatcher） | “先收集再前向” | 在固定窗口内等待多个请求，再执行一次批量前向传播的聚合器 |
| 跟踪 ID（Trace ID） | “请求 ID” | 在各阶段记录的逐请求标识，支持端到端追踪慢请求 |
| 失败码（Failure code） | “具名错误” | 每类失败对应具体错误码，而非通用 500，支持客户端重试逻辑 |
| 健康检查（Health check） | “就绪探针” | 低成本端点，报告服务能否响应；负载均衡器依赖它 |

## 延伸阅读(Lea más)

- [全栈深度学习：模型部署](https://fullstackdeeplearning.com/course/2022/lecture-5-deployment/): Clásico resumen de la producción de máquinas de aprendizaje
- [BentoML 文档](https://docs.bentoml.com)• proporcionar un marco de servicio para el tratamiento de la cantidad, la gestión de la versión y los indicadores
- [torchserve 文档](https://pytorch.org/serve/):PyTorch 官方服务库
- [NVIDIA Triton 推理服务器](https://developer.nvidia.com/triton-inference-server): apoyo al procesamiento de la cantidad y al servicio de alta capacidad de producción de múltiples modelos
