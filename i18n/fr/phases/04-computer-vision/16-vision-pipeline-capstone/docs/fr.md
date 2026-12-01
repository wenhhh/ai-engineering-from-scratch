# 构建完整视觉流水线:综合项目(Construire un pipeline de vision complète  Capstone)

> Le système de production vidéo est une série de modèles et de règles reliés par un accord de données.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 01-15 课
**Time:** 约 120 分钟

## Objectifs d'apprentissage)

- design produire des flux de l'eau, tester des objectifs, effectuer des séries, produire des JSON structurés, et traiter tous les chemins qui ont échoué
- Pour les données de la société, les données de la société sont fournies par le système de gestion des données.
- Pour les lignes de débit de l'eau de bout en bout, faire un test de base, trouver la première bouteille, généralement d'abord pré-traitement, puis un testeur
-  Livraison minimale  service FastAPI  service, acceptation d'image                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            

## 问题(Le problème)

Le modèle visuel est très utile, tandis que le produit visuel est composé d'une série de modèles. L'audit de la distribution est un ensemble de tests, de produits et de caractères optiques.

Pour les connecter, il est possible de faire une réduction de la capacité de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface de l'interface.

Ce projet global consiste à établir la ligne de transport minimale: contrôle, classification, sortie structurée et niveau de service.

## 概念(Le concept)

### Le pipeline)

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

Les deux modèles sont très coûteux, les cinq autres sont facilement égarés.

### Utilisation de données 定义数据契约(Contrats de données avec Pydantic)

Chaque modèle est transformé en un objet de type, laissez le silence échouer pour le changement de l'information.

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

Si le contrôleur retourne `(cx, cy, w, h)`格式边界框,而非 `(x1, y1, x2, y2)`,Pydantic éprouveront à la frontière, vous permettant de découvrir immédiatement, plutôt que de vous rendre dans la région vide.

### 延迟花在哪里 (où va la latence)

La plupart des vidéos sont conformes à trois faits:

1. **预处理通常是开销最大的单个环节。**JPEG 解码、色空间转换、缩放都受CPU 限制, et est facilement négligé.
2. **检测器占据大部分 GPU 时间。**70-90% du temps passé à la GPU à la recherche est passé à la diffusion.
3. **后处理在 GPU 上便宜，在 CPU 上昂贵。**Il s'agit d'un système de gestion de la gestion des données et de la gestion des données.

• comprendre la répartition du temps, afin de prioriser l'optimisation des travaux.

### 失效模式 (modif de défaillance)

- **空检测结果（Empty detections）**Retournez à la liste, ne vous effondrez pas,并记录日志。
- **越界框（Out-of-bounds boxes）**: taille de coupe avant de se placer limité en taille d'image en
- **过小裁剪（Tiny crops）**: bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord bord
- **损坏上传（Corrupt upload）**: retour avec un code d'erreur spécifique 400 响应, et non 500 ⋅
- **模型加载失败（Model load failure）**: Faillite au début du service, au lieu d'attendre la première demande.

Les émissions de gaz et de gaz doivent être traitées individuellement, et non pas rédigées.`try/except` Tous les échecs ont leur propre code et réponse.

### 批处理(partie)

Le prix est d'attendre le délai supplémentaire de la livraison de la livraison. Le paramètre typique est le plus de collecte de 20 millisecondes de requête, de synthèse de la livraison, de traitement, de distribution de réponse.`torchserve`Avec `triton`Un petit service peut être réalisé automatiquement avec un micro-processor (microbatcher)

```figure
v4-vision-pipeline
```

## 动手构建(Cachez-le)

### 第 1 步: données契约(Étapes 1: Contrats de données)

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

Pour tout flux de courant strict, quelques secondes de code écrites peuvent économiser une heure.

### 第 2 步: minime pipeline 类(Étapes 2: Une classe minime de pipeline)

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

Chaque interface a un type, chaque voie d'échec a une décision de traitement spécifique.

### 第 3 步:连接检测器与分类器(Étapes 3: Connectez un détecteur et un classifiateur)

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

### 第 4 步:FastAPI 服务(Étapes 4: Service FastAPI)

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

Utilisation `uvicorn main:app --host 0.0.0.0 --port 8000`运行。 usage `curl -F 'file=@dog.jpg' http://localhost:8000/detect`Je suis en train de faire une expérience.

### 第 5 步:流水线基准测试(Étape 5: Indiquer le pipeline)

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

Les performances de la CPU sont typiques: pré-processage environ 3 millisecondes, analyse 300-500 millisecondes, classification 20-40 millisecondes, total 350-550 millisecondes.

## 实际使用(Use It)

Les modèles de production tendent à la même structure, et augmentent le contenu suivant:

- **模型版本管理（Model versioning）**:始终在响应中记录模型名称与权重哈希──
- **逐请求跟踪 ID（Per-request trace IDs）**Pour chaque demande, les étapes sont prises en compte et le temps est facilement relié à la phase spécifique.
- **降级路径（Fallback path）**: Répondre à la demande de l'équipe de recherche, au lieu de la faire échouer.
- **安全过滤器（Safety filters）**Les informations personnelles sont fournies par les services de renseignements personnels.
- **批量端点（Batch endpoint）**: fournir accepté images URL Liste `/detect_batch`, pour le traitement en série.

Produit de services`torchserve`- Je suis là.`Triton Inference Server`- Je suis là.`BentoML`Les produits de première et de seconde dimension sont directement utilisés pour le traitement de la production en vrac, la gestion de la version, l'indication et l'inspection de la santé.`FastAPI`Ça peut aussi.

## 交付成果(Envoyez-le)

Le programme de formation

- `outputs/prompt-vision-service-shape-reviewer.md`: examiner les problèmes de violation de la convention ou de la structure de réponse dans le code de service visuel, et souligner les premiers éléments de preuve d'erreur destructive
- `outputs/skill-pipeline-budget-planner.md`En fonction de l'objectif de retard et de débit, le budget de temps est réparti pour chaque phase de la ligne de débit, et la compétence de dépassement du budget est marquée en premier lieu.

## 练习(Les exercices)

1. **（简单）**Dans un ensemble de données volontairement ouvert, 10 images sont diffusées sur des lignes de flux de données.
2. **（中等）**Pour`Detection`增加掩码输出字段,以 RLE编码──验证 Même si l'image contient 10 objectifs, JSON reste également à 1MB 以下──
3. **（困难）**Avant le découpage, le processeur de micro-partie augmente: le plus de collecte 10 millisecondes de coupe, une seule fois le GPU utilise la partie complète du classement, et reporte le résultat à la demande.

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [全栈深度学习：模型部署](https://fullstackdeeplearning.com/course/2022/lecture-5-deployment/): un récapitulatif classique du ministère de la Production
- [BentoML 文档](https://docs.bentoml.com): fournir un cadre de service de traitement de la série, de gestion de la version et de l'indication
- [torchserve 文档](https://pytorch.org/serve/):PyTorch 官方服务库
- [NVIDIA Triton 推理服务器](https://developer.nvidia.com/triton-inference-server): support de traitement de masse et de haute débit de plusieurs modèles
