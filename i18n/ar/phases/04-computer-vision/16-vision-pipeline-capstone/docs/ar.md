# 构建完整视觉流水线:综合项目(بناء خط أنابيب الرؤية الكاملة  Capstone)

> نظام النشاطات المنتجة هو سلسلة من النماذج والقواعد المتصلة بموافقات البيانات.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 01-15 课
**Time:** 约 120 分钟

## 學习目標 (تعليم أهداف)

- 设计生产视觉流水线,检测目标、进行分类、输出结构化 JSON,并处理所有失败路径
- 将检测器(Mask R-CNN أو YOLO) 、分类器(ConvNeXt-Tiny) و بيانات契约(Pydantic)整合到一个服务中
- على خط التدفق من النهاية إلى النهاية إجراء اختبار الأساسية، والعثور على أول زجاجة، عادة ما يكون أولا التجهيز، ثم الاختبار
-  تسليم الحد الأدنى  خدمة FastAPI  قبول الصور على التوصيل 运行流水线 返回检查与分类结果

## مشكلة (المشكلة)

个视觉模型很有用,而视觉产品由一串模型组成. 零售货架审计是检测器,商品分类器和价格光学字符识别.                                                                                                                                                                                                                                         

إنّها تُعدّة أشكالًا جديدة من التوصيل إلى الموديلات، فهي تُعدّل مُختلفةً بين النوع الأصلي والمنتج. كلّ اتصالٍ بين النوعين هو نقطة خروجه جديدة. كلّ تغييرٍ في المُقاعدات، وتحقيق التّحقيق، وتكفيّر المُخفّضات، قد يُمكن أن يُفشلُ في الصمت.

هذا المشروع الشامل يُنشئ الحد الأدنى من التدفقات المائية: الاختبار، التقسيم، الإصدار والخدمة.

## مفهوم (المفهوم)

### (الخط)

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

共七个阶段──两个模型阶段成本高,其他五个阶段则容易出现错误──

### استخدام Pydantic 定义数据契约(عقود البيانات مع Pydantic)

كل نموذج يتحول إلى نوع من الأشياء، فلتصبح الصمت الفاشل لتحديد الأخطاء.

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

إذا كان الاختبار يعود`(cx, cy, w, h)`格式边界框،而非 `(x1, y1, x2, y2)`،تجربة البيانات في الحدود تفشل ، فلتجعلك تكتشف على الفور ، بدلا من الاختيار

### 延迟花在哪里 ((حيث يذهب التأخير)

تقريبا كل المشاهد تتوافق مع ثلاثة حقائق:

1. **预处理通常是开销最大的单个环节。**JPEG 解码、颜色空间转换、缩放都受CPU 限制,而且很容易被忽略──
2. **检测器占据大部分 GPU 时间。**70-90% من الوقت المخصص لـ GPU في الاختبار
3. **后处理在 GPU 上便宜，在 CPU 上昂贵。**تشمل غير القيمة الكبيرة منع ((Non-Maximum Suppression,NMS) 游程编码(Run-Length Encoding,RLE)编解码──始终在实际目标上分析性能──

معرفة توزيع الوقت، لتصنيف الأولوية لتحسين العمل.

### 失效模式 (أوضاع الفشل)

- **空检测结果（Empty detections）**: عودة إلى قائمة الهواء, لا تنهار,并记录日志。
- **越界框（Out-of-bounds boxes）**:قطع قبل سوف يحد من حجم الصورة
- **过小裁剪（Tiny crops）**: الحدود مربع صغير من الاختلافات الدخول الأدنى، قفز على الاختلافات.
- **损坏上传（Corrupt upload）**: عودة مع خطأ محدد 400 响应، وليس 500 
- **模型加载失败（Model load failure）**: في خدمة الإطلاق عندما يفشل، بدلا من انتظار أول طلب

يجب أن يتم معالجة المياه المنزلية بشكل فردي بدلاً من كتابة النشاطات المختبئة`try/except`كل نوع من الفشل لديه خطأ في التعليمات والإجابة

### 批处理(مجموعات)

خدمة الإنتاج المجهولة إلى العديد من المستخدمين. عبر الطلبات إجراء الاختبار والفصل، يمكن أن يضاعف بشكل كبير زيادة الانتشار.`torchserve`مع`triton`原生支持; 负载可预测的小服务可以自动实现微批处理器 (Microbatcher) ⋅

```figure
v4-vision-pipeline
```

## 动手构建(بنيها)

### 第 1 步:数据契约(خطوة 1: عقود البيانات)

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

بالنسبة لأي خط تدفق صارم، فإنّ كود كتب بضع ثوانٍ يمكنه أن يُوفّر ساعة واحدة.

### 第 2 步: الحد الأدنى من خط الأنابيب 类(الخطوة 2: فئة خط الأنابيب الحد الأدنى)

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

كل اتصال له نوع، كل طريق فشل له قرارات معينة.

### 第3 步:连接检测器与分类器(خطوة 3: توصيل جهاز كشف و تصنيف)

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

### 第 4 步:FastAPI 服务(خطوة 4: خدمة FastAPI)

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

استخدام `uvicorn main:app --host 0.0.0.0 --port 8000`运行。 استخدام `curl -F 'file=@dog.jpg' http://localhost:8000/detect`测试。

### 第5 步:流水线基准测试(خطوة 5: قم بتحديد خط الأنابيب)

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

الناتج النموذجي للسي بي يو: التحليل المقبل حوالي 3 ملي ثانية، والتحليل 300-500 ملي ثانية، والفصل 20-40 ملي ثانية، والحجم الإجمالي 350-550 ملي ثانية.

## 实际使用(استعمل ذلك)

المنتجات المعدنية تتجه نحو نفس الهيكل، ومزيد من المحتويات التالية:

- **模型版本管理（Model versioning）**:始终在响应中记录模型名称与权重哈希──
- **逐请求跟踪 ID（Per-request trace IDs）**: للكل طلب سجل كل مرحلة استغرق وقت، من السهل أن تكون ردود الفعل بطيئة مع مرحلة محددة.
- **降级路径（Fallback path）**: فحصات فترة طويلة، لا تسترد مع نتائج الاختبار الفئة، بدلا من جعل الطلب كله يفشل.
- **安全过滤器（Safety filters）**:不宜工作场所内容(غير آمن للعمل،NSFW) مع معلومات شخصية قابلة للتعرف على شخصية،PII)过在分类后、响应离开服务前运行。
- **批量端点（Batch endpoint）**: تزويد رسومات رسومية`/detect_batch`، للتعامل بالجملة

生产服务可用 `torchserve`.`Triton Inference Server`.`BentoML`، فهي تفتح الصناديق على الفور للتعامل مع التداولات والإصدارات والإشارات والتحقق الصحي.`FastAPI`ويمكنك ذلك أيضاً

## 交付成果(شحن ذلك)

本课产出:

- `outputs/prompt-vision-service-shape-reviewer.md`: مراجعة مشكلة عدم الموافقة أو الإجابة في رمز خدمة الرؤية، وأشار إلى أول إخطاء مفسد
- `outputs/skill-pipeline-budget-planner.md`: وفقاً لتحديد المرحلة المحددة للحد الأقصى من الميزانية، وفقًا لتحديد المرحلة الأولى من الميزانية،

## 练习(تمارين)

1. **（简单）**في مجموعة بيانات مفتوحة عشرة صور تعمل على خطوط التدفق.
2. **（中等）**لأجل`Detection`增加掩码输出字段,以 RLE 编码──验证 حتى لو كانت الصورة تحتوي على 10 أهداف، JSON أيضاً تبقى على 1MB 以下──
3. **（困难）**قبل تقسيم المعدات، زيادة معالجة الجماعات الصغيرة: جمع أكبر عدد من 10 ملث ثانية من الصور المقطوعة، في مرة واحدة من خلال GPU 调用中全部分类,并按要求返回结果── قياس كل ثانية 5 并发请求时吞吐量增加与新增延迟──

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- [全栈深度学习：模型部署](https://fullstackdeeplearning.com/course/2022/lecture-5-deployment/): المراجعة الكلاسيكية لـ
- [BentoML 文档](https://docs.bentoml.com): توفير إطار خدمة معالجة الجملة
- [torchserve 文档](https://pytorch.org/serve/): بيتورش 官方服务库
- [NVIDIA Triton 推理服务器](https://developer.nvidia.com/triton-inference-server): دعم معالجة الجملة مع خدمات التخفيض العالي للموديلات المتعددة
