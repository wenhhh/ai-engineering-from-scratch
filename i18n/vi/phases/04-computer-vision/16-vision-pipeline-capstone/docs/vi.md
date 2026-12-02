# 构建完整视觉流水线:综合项目(Construct a Complete Vision Pipeline  Capstone)

> Hệ thống sản xuất hình ảnh là một loạt các mô hình và quy tắc được kết nối với các hiệp ước dữ liệu.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 01-15 课
**Time:** 约 120 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 设计生产视觉流水线,检测目标、进行分类、输出结构化 JSON,并处理所有失败路径
- 将检测器(Mask R-CNN hoặc YOLO) 、分类器(ConvNeXt-Tiny) và dữ liệu契约(Pydantic)整合到一个服务中
- Để làm xét nghiệm chuẩn cho dòng nước từ đầu đến cuối, tìm ra chai đầu tiên, thường là xử lý trước, sau đó là máy kiểm tra
-  giao dịch tối thiểu FastAPI  dịch vụ, chấp nhận hình ảnh trên truyền tải 运行流水线 返回检测与分类结果

## 问题(Vấn đề)

个视觉模型 rất hữu ích, trong khi sản phẩm hình ảnh được tạo thành từ một chuỗi các mô hình. 零售货架审计 là bộ phận kiểm tra, phân loại hàng hóa và giá trị nhận dạng chữ quang học.

Để kết nối các mô hình này, chính là máy học (Machine Learning, ML) sự khác biệt giữa mô hình gốc và sản phẩm. Mỗi giao tiếp giữa mô hình là một điểm xuất hiện mới.

Dự án tổng thể này xây dựng dòng nước tối thiểu có thể chạy: kiểm tra, phân loại, cấu trúc, sản xuất và dịch vụ.

## 概念(The Concept)

### 流水线(Đường ống)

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

Có 7 giai đoạn. 2 giai đoạn mô hình có chi phí cao, 5 giai đoạn khác dễ bị lỗi.

### 使用 Pydantic 定义数据契约(Các hợp đồng dữ liệu với Pydantic)

Mỗi mô hình đều chuyển thành một loại đối tượng, để sự yên tĩnh thất bại biến thành một báo cáo rõ ràng.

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

Nếu kiểm tra quay lại `(cx, cy, w, h)`格式边界框,而非 `(x1, y1, x2, y2)`,Pydantic 校验会在边界处失败,让你立即发现,而不是排查下游剪为什么静默回空区域──

### 延迟花在哪里 (Trong nơi mà độ trễ đi)

Hầu hết các hình ảnh đều phù hợp với ba điều:

1. **预处理通常是开销最大的单个环节。**JPEG 解码、色空间转换、缩放都受CPU 限制,而且容易被忽略──
2. **检测器占据大部分 GPU 时间。**70-90% thời gian của GPU được dành cho việc kiểm tra trước khi truyền tải.
3. **后处理在 GPU 上便宜，在 CPU 上昂贵。**Bao gồm không cực lớn giá trị ức chế (Non-Maximum Suppression,NMS) 游程编码 (Run-Length Encoding,RLE) 编解码──始终在实际目标上分析性能──

了解时间分布, để ưu tiên việc tối ưu hóa.

### 失效模式 (Phương thức thất bại)

- **空检测结果（Empty detections）**: quay lại空列表, đừng sụp đổ,并记录日志。
- **越界框（Out-of-bounds boxes）**: cắt cắt trước sẽ hạn chế kích thước hình ảnh trong
- **过小裁剪（Tiny crops）**: biên giới khung nhỏ hơn phân loại nhỏ nhất khi nhập, nhảy qua phân loại.
- **损坏上传（Corrupt upload）**: trả lại với số lỗi cụ thể 400 响应, chứ không phải 500 
- **模型加载失败（Model load failure）**: trong dịch vụ khởi động thất bại, thay vì chờ đợi cho yêu cầu đầu tiên.

Các dòng sản xuất nước nên được xử lý từng phần, thay vì viết viết được ẩn thất bại.`try/except` Mỗi thất bại đều có tên sai lầm và phản ứng

### 批处理(Phòng)

Dịch vụ sản xuất hướng tới nhiều khách hàng. Trong khi yêu cầu hàng loạt thực hiện kiểm tra và phân loại, có thể tăng gấp đôi lượng thụ lượng.`torchserve`Với`triton`原生支持; tải tải可预测的小服务可以自动实现微批处理器 (Microbatcher) ⋅

```figure
v4-vision-pipeline
```

## 动手构建(Xây dựng nó)

### 第 1 步:数据契约(Bước 1: Hợp đồng dữ liệu)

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

Đối với bất kỳ dòng chảy nghiêm trọng nào, vài giây viết ra mã đều có thể tiết kiệm một giờ.

### 第 2 步: Minimum Pipeline 类(Bước 2: Một lớp đường ống tối thiểu)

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

Mỗi giao tiếp có một loại, mỗi đường thất bại có một quyết định xử lý cụ thể.

### 第 3 步:连接检测器与分类器(Bước 3: Cụm một máy dò và một bộ phân loại)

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

### 第 4 步:FastAPI 服务(Stage 4: Dịch vụ FastAPI)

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

Sử dụng `uvicorn main:app --host 0.0.0.0 --port 8000`运行。使用 `curl -F 'file=@dog.jpg' http://localhost:8000/detect`测试──

### 第 5 步:流水线基准测试(Bước 5: Đánh giá đường ống dẫn)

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

Khả năng đầu ra điển hình của CPU: xử lý trước khoảng 3毫秒, kiểm tra 300-500毫秒, phân loại 20-40毫秒, tổng cộng 350-550毫秒.

## 实际使用(Tận dụng nó)

生产模板趋向相同结构,并增加以下内容:

- **模型版本管理（Model versioning）**:始终在响应中记录模型名称与权重哈希──
- **逐请求跟踪 ID（Per-request trace IDs）**: cho mỗi yêu cầu ghi lại từng giai đoạn mất thời gian, dễ dàng để được đáp ứng chậm với giai đoạn cụ thể kết nối.
- **降级路径（Fallback path）**: phân loại máy siêu thời gian, trả lại không mang theo kết quả kiểm tra phân loại, thay vì làm cho toàn bộ yêu cầu thất bại.
- **安全过滤器（Safety filters）**:不宜工作场所内容(Không an toàn cho công việc,NSFW) với thông tin nhận dạng cá nhân,PII)过在分类后、响应离开服务前运行。
- **批量端点（Batch endpoint）**: cung cấp nhận hình ảnh URL danh sách của `/detect_batch`, để xử lý hàng loạt.

生产服务可用 `torchserve``Triton Inference Server``BentoML`, chúng mở hộp ngay lập tức xử lý hàng loạt, quản lý phiên bản, chỉ số và kiểm tra sức khỏe.`FastAPI`Cũng được.

## 交付成果(Ship It)

本课产 出:

- `outputs/prompt-vision-service-shape-reviewer.md`Xem xét các vấn đề vi phạm hợp đồng hoặc cấu trúc phản ứng trong mã dịch vụ thị giác, và chỉ ra các lời khuyên sai lầm đầu tiên:
- `outputs/skill-pipeline-budget-planner.md`Theo mục tiêu chậm và lượng thụ lượng, phân bổ ngân sách thời gian cho từng giai đoạn dòng nước, và đánh dấu các kỹ năng vượt quá ngân sách đầu tiên trong giai đoạn nào.

## 练习(Các bài tập)

1. **（简单）**Trong tập dữ liệu mở tùy ý 10 bức ảnh trên dòng chảy.
2. **（中等）**Vì vậy`Detection`增加掩码输出字段,以 RLE编码──验证即使图像包含10目标,JSON也保持在1MB以下──
3. **（困难）**Trong phân loại máy trước khi tăng bộ xử lý nhỏ: thu thập nhiều nhất 10 mL giây cắt, trong một lần GPU 调用中全部分类,并按要求返回结果── đo mỗi giây 5 并发请求时吞吐量增长与新增延迟──

## 关键术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [全栈深度学习：模型部署](https://fullstackdeeplearning.com/course/2022/lecture-5-deployment/): Kỷ điển về sản xuất máy học
- [BentoML 文档](https://docs.bentoml.com): cung cấp hệ thống dịch vụ xử lý hàng loạt, quản lý phiên bản và chỉ số
- [torchserve 文档](https://pytorch.org/serve/):PyTorch 官方服务库
- [NVIDIA Triton 推理服务器](https://developer.nvidia.com/triton-inference-server): hỗ trợ xử lý hàng loạt với dịch vụ tải cao nhiều mô hình
