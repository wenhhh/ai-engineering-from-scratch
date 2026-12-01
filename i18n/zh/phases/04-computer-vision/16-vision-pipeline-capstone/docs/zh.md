# 构建完整视觉流水线:综合项目

> 生产视觉系统是通过数据契约连接的模型和规则一系列.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 01-15 课
**Time:** 约 120 分钟

## 学习目标 (学习目标)

- 设计生产视觉流水线,检测目标,进行分类,输出结构化JSON,并处理所有失败路径
- 将检测器 (将检测器) 面膜 (R-CNN或 YOLO) 分类器 (分类器) ConvNeXt-Tiny) 和数据契约 (Pydantic) 整合到一个服务中
- 试验水源的基础,找出首要瓶,通常是预处理,然后是检测器
- 交付最小快速API 服务,接受图像传输,运行流水线,返回检查与分类结果

## 问题问题问题

单个视觉模型很有用,而视觉产品由一串模型组成.零售货架审计是检测器,商品分类器和价格光学字符识别.

模型之间的每个接口都是新的出错点. 每次坐标变化,归结,掩码缩小都可能沉默失败.

本综合项目建立最小可行流水线:检测,分类,结构化输出和服务层.

## 概念:概念

### 流水线 (管道)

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

共七阶段――两个模型阶段成本高,其他五阶段则容易出现错误――

### 使用Pydantic 定义数据契约(与Pydantic签订数据合同)

每个模型的边界都转变为带类型的对象,让沉默失败变为明确报错.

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

如果检测器回归`(cx, cy, w, h)`格式边界框,而非`(x1, y1, x2, y2)`平特的校验会在边界中失败,让你立即发现,而不是排查下游剪为什么静静返空区域.

### 延迟花在哪里 (在延迟的地方)

几乎所有视频流线都符合三个事实:

1. **预处理通常是开销最大的单个环节。**简体中文版: JPEG 解码、颜色空间转换、缩放都受到CPU限制,而且很容易被忽略.
2. **检测器占据大部分 GPU 时间。**检测前向传播的时间在70~90%的GPU时间.
3. **后处理在 GPU 上便宜，在 CPU 上昂贵。**包括非极大值抑制(非最大压制,NMS) 游程编码(运行长度编码,RLE)编解码――始终在实际目标上分析性能――

了解时间分布,以优先考虑优化工作.

### 失效模式 (失效模式)

- **空检测结果（Empty detections）**返回空列表,不要崩,并记录日志──
- **越界框（Out-of-bounds boxes）**剪裁前将坐标限制在图像尺寸内.
- **过小裁剪（Tiny crops）**边界框小于分类器最小输入时,跳过分类.
- **损坏上传（Corrupt upload）**返回带具体错误码的400个响应,而不是500个.
- **模型加载失败（Model load failure）**服务启动时失败,而不是等待第一份请求.

产流水线应逐项处理,而不是编写会隐藏失败的通用`try/except`,每种失败都有一个错误码和响应.

### 批处理

生产服务面向多个客户端. 通过请求批量执行检查和分类,可倍增吞吐量. 代价是等待批量齐带来的额外延迟.`torchserve`与`triton`原生支持; 负载可预测的小服务可以自动实现微批处理器 (Microbatcher) .

```figure
v4-vision-pipeline
```

## 动手构建(建造它)

### 第1步:数据契约 (第一步:数据合同)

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

对于任何严格的流水线,几秒钟的编写代码都能节省一小时排错.

### 第2步:最小管道类 (步骤2:最小管道类)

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

每个接口都有类型,每一个失败路径都有具体的处理决策.

### 第3步:连接检测器与分类器(步骤3: 连接探测器和分类器)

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

### 第4步:快速API 服务(步骤4:快速API服务)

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

使用 `uvicorn main:app --host 0.0.0.0 --port 8000`运行.`curl -F 'file=@dog.jpg' http://localhost:8000/detect`测试――

### 第5步:流水线基准测试(第5步:基准管道)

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

CPU上典型输出:预处理约3毫秒,检测300-500毫秒,分类20-40毫秒,总数350-550毫秒.

## 实际使用(使用它)

生产模板趋向相同结构,并增加以下内容:

- **模型版本管理（Model versioning）**始终在响应中记录模型名称与权重哈希.
- **逐请求跟踪 ID（Per-request trace IDs）**为了记录每个阶段的时间, 便于将慢响应与具体阶段关联.
- **降级路径（Fallback path）**没有任何分类检测结果,而不是让整个请求失败.
- **安全过滤器（Safety filters）**工作场所内容 (NSFW) 与个人可识别信息 (PII) 过在分类后、响应离开服务前运行。
- **批量端点（Batch endpoint）**提供接受图像URL列表`/detect_batch`批量处理

生产服务可用`torchserve`,我知道.`Triton Inference Server`,我知道.`BentoML`它们开箱即可在地处理批量处理,版本管理,标志和健康检查.`FastAPI`也可以.

## 交付成果(发送它)

本课产出:

- `outputs/prompt-vision-service-shape-reviewer.md`审查视觉服务代码中违反契约或响应结构的问题,并指出首个破坏性错误提示词.
- `outputs/skill-pipeline-budget-planner.md`根据目标延迟和吞吐量,分发时间预算,并标记哪个阶段最先超出预算技能.

## 练习(练习)

1. **（简单）**在任意开放的数据集中, 10 张图像运行流水线.
2. **（中等）**为`Detection`增加掩码输出字段,以RLE编码――验证即使图像包含10个目标,JSON也保持在1MB以下――
3. **（困难）**在分类器之前增加微批处理器:最多收集10毫秒剪切图,在一次GPU调用中全部分类,并按要求返回结果――测量每秒5次并发请求时吞吐量增加与新增延迟――

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [全栈深度学习：模型部署](https://fullstackdeeplearning.com/course/2022/lecture-5-deployment/)技术技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术: 技术
- [BentoML 文档](https://docs.bentoml.com)提供批量处理,版本管理和标志服务框架
- [torchserve 文档](https://pytorch.org/serve/)鱼官方服务库
- [NVIDIA Triton 推理服务器](https://developer.nvidia.com/triton-inference-server)支持批量处理与多模型的高吞吐服务
