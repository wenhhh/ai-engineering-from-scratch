# 构建完整视觉流水线:综合项目(Construir um Pipeline Vision Complete  Capstone)

> O sistema de produção visual é uma série de modelos e regras conectados com dados.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 01-15 课
**Time:** 约 120 分钟

## Objectivos de aprendizagem)

- design produção de vídeos fluidos, inspeção de objetivos, fazer classificação, saída estruturada JSON, e processar todos os caminhos falhos
- 将检测器(Máscara R-CNN ou YOLO) 分类器(ConvNeXt-Tiny)
- Para fazer um teste de base para a linha de fluxo de água, encontrar a primeira garrafa, geralmente primeiro é o pré-processamento, depois o testador.
-  Entrega mínima FastAPI  serviço, aceita imagens                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 

## 问题(O problema)

个个视觉模型很有用,而视觉产品由一串模型组成──零售货架审计是检测器,商品分类器和价格光学字符识别的组合──光学字符识别,OCR) 流水线的组合──自动驾驶由二维检测器,三维检测器,分分器,跟踪器和规划器组成──医疗预查由分类器,区域分类器和医生用户界面组成──

Para conectar estes modelos, é preciso aprender a máquina. Cada interface entre os modelos é um novo ponto de saída.

Este projeto abrangente estabelece a linha de fluxo mínimo disponível: controlo, classificação, produção e serviço.

## 概念(O conceito)

### O gasoduto)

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

Com sete fases, dois modelos têm um custo elevado, e os outros cinco são facilmente errados.

### Utilize Pydantic 定义数据契约(Contrato de dados com a Pydantic)

Cada modelo se transforma em um tipo de objeto, deixando o silêncio falhar para um erro claro.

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

Se o testeiro voltar `(cx, cy, w, h)`格式边界框,而非 `(x1, y1, x2, y2)`O Pidantic experimentará em uma zona de fronteira, deixando-o descobrir imediatamente, em vez de cortar o que está em silêncio para voltar para a área em branco.

### 延迟花在哪里 (onde a latência vai)

Quase todos os vídeos são conformes a três fatos:

1. **预处理通常是开销最大的单个环节。**JPEG 解码、色空间转换、缩放都受CPU 限制,而且易被忽略──
2. **检测器占据大部分 GPU 时间。**70-90% do tempo de GPU gasto em teste e na divulgação.
3. **后处理在 GPU 上便宜，在 CPU 上昂贵。**Incluem não-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o-o

 compreender a distribuição do tempo, para priorizar a optimização do trabalho.

### 失效模式 (moduos de falha)

- **空检测结果（Empty detections）**Não se desmorone, não se desmorone, não se desmorone.
- **越界框（Out-of-bounds boxes）**O corte anterior será limitado na dimensão da imagem.
- **过小裁剪（Tiny crops）**O limite é o limite da entrada.
- **损坏上传（Corrupt upload）**O número de resposta é de 400, não de 500.
- **模型加载失败（Model load failure）**Não é o que acontece quando o serviço é iniciado.

O processo de produção de água deve ser tratado individualmente, em vez de ser elaborado em forma geral.`try/except` Toda a falha tem um nome, um erro e uma resposta

### 批处理(batching)

O preço é esperar por um adicional de atraso da bateria. O padrão típico é o máximo de 20 milissegundos de solicitação, de síntese de bateria, de processamento, de distribuição de resposta.`torchserve`Com`triton`O micro-processador pode ser usado como um micro-processador.

```figure
v4-vision-pipeline
```

## 动手构建(Construir)

### 第 1 步: dados契约(Passo 1: Contratos de dados)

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

Para qualquer fluxo de água rigoroso, alguns segundos de código escrito podem economizar uma hora.

### 第 2 步: minima classe de oleodutos 类(Passo 2: Minima classe de oleodutos)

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

Cada interface tem um tipo, cada caminho de falha tem uma decisão específica de tratamento.

### 第 3 步:连接检测器与分类器(Passo 3: Enviar um detector e um classificador)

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

### 第 4 步:FastAPI 服务(Passo 4: Serviço FastAPI)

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

Utilização `uvicorn main:app --host 0.0.0.0 --port 8000`运行。使用 `curl -F 'file=@dog.jpg' http://localhost:8000/detect`- Não.

### 第 5 步:流水线基准测试(Passo 5: Marcar o oleoduto)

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

A produção típica do CPU é de aproximadamente 3 milissegundos de pré-processamento, 300-500 milissegundos de exame, 20-40 milissegundos de divisão, 350-550 milissegundos de total.

## 实际使用(Use It)

O modelo de produção tende à mesma estrutura, e aumenta o seguinte conteúdo:

- **模型版本管理（Model versioning）**O modelo é um modelo de design que é um modelo de design.
- **逐请求跟踪 ID（Per-request trace IDs）**Para cada pedido, o tempo de registro de cada fase é fácil de dar a resposta lenta e se conecta com a fase específica.
- **降级路径（Fallback path）**O resultado do teste não é diferente do resultado do teste.
- **安全过滤器（Safety filters）**Não é seguro para o trabalho, NSFW) e informações pessoais identificáveis, PII) 过在分类后、响应离开服务前运行。
- **批量端点（Batch endpoint）**: fornecer imagens aceites URL lista de `/detect_batch`, para tratamento em massa:

Produção de serviços`torchserve`- Não.`Triton Inference Server`- Não.`BentoML`, são utilizadas para o processamento em lote, gestão de versões, indicações e inspecção de saúde.`FastAPI`Também posso.

## 交付成果(Enviá-lo)

本课产出:

- `outputs/prompt-vision-service-shape-reviewer.md`O primeiro passo é o de "realizar" a "realização" de um sistema de informação.
- `outputs/skill-pipeline-budget-planner.md`De acordo com o objetivo de atraso e de produção, para cada fase do fluxo de água, o orçamento de tempo é distribuído, e a habilidade de superar o orçamento é marcada em que fase.

## 练习(Exercícios)

1. **（简单）**Em um conjunto de dados aberto, 10 imagens são executadas em linha de fluxo de dados.
2. **（中等）**Por`Detection`增加掩码输出字段,以 RLE 编码──验证 Mesmo que a imagem contenha 10 objetivos, JSON também permanece em 1MB abaixo──
3. **（困难）**Antes de dividir, aumentar o processador de micro-bato: a maior coleta de 10 milissegundos de corte, em uma única GPU 调用中全部分类,并按要求返回结果── medida por 5 segundos 并发请求时吞吐量增多与新增延迟──

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [全栈深度学习：模型部署](https://fullstackdeeplearning.com/course/2022/lecture-5-deployment/): O clássico resumo da produção de máquinas de aprendizagem
- [BentoML 文档](https://docs.bentoml.com)• fornecer um quadro de serviços de processamento de lote, gestão de versões e indicadores
- [torchserve 文档](https://pytorch.org/serve/):PyTorch 官方服务库
- [NVIDIA Triton 推理服务器](https://developer.nvidia.com/triton-inference-server)Serviço de alta transmissão de vários modelos
