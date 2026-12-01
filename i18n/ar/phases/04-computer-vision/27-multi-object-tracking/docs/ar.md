# 多目标跟踪与视频记忆(تتبع متعدد الأجسام وذاكرة الفيديو)

> 跟踪就是检测加关联──逐步检测,再通过标识将当前检测与上一轨迹匹配──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（YOLO 检测）、阶段 4 第 08 课（Mask R-CNN）、阶段 4 第 24 课（SAM 3）
**Time:** 约 60 分钟

## 學习目標 (تعليم أهداف)

- 区分基于检查的跟踪与基于查询的跟踪,列举算法家族:SORT、DeepSORT、ByteTrack、BoT-SORT、SAM 2 记忆跟踪器、SAM 3.1 Object Multiplex
- للتتبع القائم على الاختبار، من التحقق من التقاطع على الاتحاد، لو) مع التوزيع الهنغاري
- شرح مخزن ذاكرة SAM 2 ، ولماذا هو أفضل في معالجة الاختراقات مقارنة بـ IoU
- 读懂三种跟踪标志(MOTA、IDF1、HOTA) ، حسب المثال اختيار مؤشرات مهمة

## مشكلة (المشكلة)

الاختبار يخبرك أين هو الكائن و المتابعة يخبرك`t`的哪条检测与第 `t-1` اختبار ينتمي إلى نفس الكائن.‬ لا تتبع،‬ لا يمكن إحصاء على الكائن.‬ لا يمكن إحصاء الكرة في الظلام.‬‬

المراقبة على جميع المنتجات المجهزة للفيديو هي أمر بالغ الأهمية: تحليلات الرياضة، مراقبة، السيارات، تحليل الفيديو الطبية، مراقبة الحيوانات البرية، عدد العلامات الكتبية.

عام 2026 سيؤدي إلى نوعين من النماذج الجديدة:**SAM 2 基于记忆的跟踪（Memory-based Tracking）**,                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             **SAM 3.1 对象多路复用（Object Multiplex）**، لعدد كبير من الأمثلة على نفس المفهوم استخدام الذاكرة المشتركة.

## 核心概念 (المفهوم)

### 基于检测的跟踪 (تتتبع من خلال الكشف)

```mermaid
flowchart LR
    F1["第 t 帧"] --> DET["检测器"] --> D1["第 t 帧检测"]
    PREV["截至 t-1 的轨迹"] --> PREDICT["运动预测<br/>（卡尔曼）"]
    PREDICT --> PRED["第 t 帧预测轨迹"]
    D1 --> ASSOC["匈牙利分配<br/>（IoU / 余弦 / 运动）"]
    PRED --> ASSOC
    ASSOC --> UPDATE["更新已匹配轨迹"]
    ASSOC --> NEW["创建新轨迹"]
    ASSOC --> DEAD["累加未匹配时长；超过 N 后删除"]
    UPDATE --> NEXT["第 t 帧轨迹"]
    NEW --> NEXT
    DEAD --> NEXT

    style DET fill:#dbeafe,stroke:#2563eb
    style ASSOC fill:#fef3c7,stroke:#d97706
    style NEXT fill:#dcfce7,stroke:#16a34a
```

كل نوع من المتابعين الذي ستواجهها في عام 2026، هو تغيرات في هذه الدورة، والفرق هي:

- **SORT**(2016):كارمان 波器与 IoU 匈牙利分配──简单、快速,没有外观模型──
- **DeepSORT**(2017):SORT 加每条轨迹基于卷积神经网络 (CNN) من خارجيات الشبكة العصبية التطورية، أي重识别 (重识别) (إعادة التعرف، ReID)
- **ByteTrack**(2021): المرحلة الثانية: اختبار التوقعات المنخفضة المرتبطة بالاتصالات؛ لا حاجة إلى خصائص ظاهرية، ولكن في MOT17 上名列前──
- **BoT-SORT**(2022):بايت إضافة إلى المكافأة الحركية مع الـ ReID
- **StrongSORT / OC-SORT**: طريقة بايت تراك لاحقة، تحسين الحركة مع معالجة المظهر

### 一段话理解卡尔曼波器(كالمان تصفية في فقرة واحدة)

卡尔曼波器(Kalman Filter) للحفاظ على الحالة`(x, y, w, h, dx, dy, dw, dh)`及协方差── كل先用速模型**预测（Predict）** حالت,再用匹配检测**更新（Update）** توقعات غير مؤكدة أكثر، وتحديثاً أكثر.

جميع آلات التتبع الكلاسيكية تعمل على تحركات التنبؤ باستخدام آلة كارمون

### 匈牙利算法(الخوارزمية المجرية)

- نعم`M x N`代价矩阵(轨迹数乘检测数),寻找使总代最小一对一分配──代价通常为 `1 - IoU(track_bbox, detection_bbox)`أو التشابه بين الصفوف الصلبة والمعروضات الخارجية.$O((M+N)^3)$؛当 $M, N$لا يزيد عن 1000 ساعة، بايتون وسط`scipy.optimize.linear_sum_assignment`运行已足够快――

### بايت تراك 关键思路(فكرة الرئيسية بايت تراك)

标准跟踪器丢弃低置信度检测(< 0.5)**第二阶段候选（Second-stage Candidates）**: بعد تكييف المسارات مع اختبار الثقة العالية، حاولت تكييف المسارات مع اختبار الثقة المنخفضة قليلاً، وبالتالي في وقت قصير من التخفيض، وتقليل التغييرات في الهوية القريبة من الحشد.

### SAM 2 基于记忆的跟踪(SAM 2 تتبع القائم على الذاكرة)

SAM 2 من خلال حفظ كل الحالات**记忆库（Memory Bank）**处理视频──给定一上的提示(点击、边界框或掩码), فإنه سوف يعد الحالات إلى الذاكرة──后续通过 الذاكرة مع الصفة الذاكرة الاختلافية للخصائص الجديدة, فكّر نفس الحالات في الذاكرة الجديدة──

无需卡尔曼波器,也无需匈牙利分配,关联隐含在记忆注意力操作中──

优点:
- لظاهرة كبيرة، الذكريات يمكن أن تتراوح بين العديد من الحملة مثل
- مع SAM 3 文本提示结合时支持开放词表──
- 无需独立运动模型──

缺点:
- تتبع الكثير من العناصر في وقت أبطأ من بايت تراك
- ذكرة سيكبر، تحد على النافذة التالية

### SAM 3.1 对象多路复用(SAM 3.1 كائن متعدد)

سابقا SAM 2 / SAM 3 للكل حالة حفظ مكتبة ذكريات مستقلة، 50 كائن يحتاج إلى 50 مكتبة ذكريات.**逐实例查询词元（Per-instance Query Tokens）** تكلفة مع نمو عدد الحالات

多路复用 (多路复用) هو برنامج جديد متضمن لمراقبة مجموعة الناس في عام 2026، ينطبق على مجموعة الموسيقى، وعمال المخازن، ومسارات النقل.

### يجب أن تعرف ثلاثة مؤشرات

- **多目标跟踪准确率（Multi-Object Tracking Accuracy，MOTA）**:1 - (FN + FP + ID المفتاحات) / GT── حسب الخطأ نوع الجهاز، سوف الاختبار مع关联失败混合成单指标──
- **身份 F1（ID F1，IDF1）**: معدلات تحديد الهوية ومعدلات الاستدعاء، والمتخصصة في التركيز على كل مسار قيمة حقيقية مع الوقت للحفاظ على الاهتمام.
- **高阶跟踪准确率（Higher Order Tracking Accuracy，HOTA）**:分解为检测准确率 (Detection Accuracy,DetA) مع关联准确率 (AssA) ، هي المعيار المجتمعي الأكثر شمولاً منذ عام 2020.

监控场景关心谁是谁,报告 IDF1──体育分析,例如统计传球,报告 HOTA──一般学术比较也使用HOTA──

```figure
cv3-track-assoc
```

## 动手构建(بنيها)

### 第 1 步: على أساس الموجة التكلفة من الـ IoU

```python
import numpy as np


def bbox_iou(a, b):
    """
    a, b: (N, 4) arrays of [x1, y1, x2, y2].
    Returns (N_a, N_b) IoU matrix.
    """
    ax1, ay1, ax2, ay2 = a[:, 0], a[:, 1], a[:, 2], a[:, 3]
    bx1, by1, bx2, by2 = b[:, 0], b[:, 1], b[:, 2], b[:, 3]
    inter_x1 = np.maximum(ax1[:, None], bx1[None, :])
    inter_y1 = np.maximum(ay1[:, None], by1[None, :])
    inter_x2 = np.minimum(ax2[:, None], bx2[None, :])
    inter_y2 = np.minimum(ay2[:, None], by2[None, :])
    inter = np.clip(inter_x2 - inter_x1, 0, None) * np.clip(inter_y2 - inter_y1, 0, None)
    area_a = (ax2 - ax1) * (ay2 - ay1)
    area_b = (bx2 - bx1) * (by2 - by1)
    union = area_a[:, None] + area_b[None, :] - inter
    return inter / np.clip(union, 1e-8, None)
```

### 第2 步:最简 SORT 风格跟踪器(خطوة 2: متابعة على أسلوب SORT الحد الأدنى)

لـبسيطة الظهور省略固定速卡尔曼模型, فقط باستخدام简单 IoU 关联;生产中卡尔曼预测不可缺缺──`sort`包提供完整版本──

```python
from scipy.optimize import linear_sum_assignment


class Track:
    def __init__(self, tid, bbox, frame):
        self.id = tid
        self.bbox = bbox
        self.last_frame = frame
        self.hits = 1

    def update(self, bbox, frame):
        self.bbox = bbox
        self.last_frame = frame
        self.hits += 1


class SimpleTracker:
    def __init__(self, iou_threshold=0.3, max_age=5):
        self.tracks = []
        self.next_id = 1
        self.iou_threshold = iou_threshold
        self.max_age = max_age

    def step(self, detections, frame):
        if not self.tracks:
            for d in detections:
                self.tracks.append(Track(self.next_id, d, frame))
                self.next_id += 1
            return [(t.id, t.bbox) for t in self.tracks]

        track_boxes = np.array([t.bbox for t in self.tracks])
        det_boxes = np.array(detections) if len(detections) else np.empty((0, 4))

        iou = bbox_iou(track_boxes, det_boxes) if len(det_boxes) else np.zeros((len(track_boxes), 0))
        cost = 1 - iou
        cost[iou < self.iou_threshold] = 1e6

        matched_track = set()
        matched_det = set()
        if cost.size > 0:
            row, col = linear_sum_assignment(cost)
            for r, c in zip(row, col):
                if cost[r, c] < 1.0:
                    self.tracks[r].update(det_boxes[c], frame)
                    matched_track.add(r); matched_det.add(c)

        for i, d in enumerate(det_boxes):
            if i not in matched_det:
                self.tracks.append(Track(self.next_id, d, frame))
                self.next_id += 1

        self.tracks = [t for t in self.tracks if frame - t.last_frame <= self.max_age]
        return [(t.id, t.bbox) for t in self.tracks]
```

60 行 رمزية تلقي التحقق من التحقق، والعودة إلى التعرف على المسار.

### 第 3 步:合成轨迹测试(الخطوة 3: اختبار المسار الاصطناعي)

```python
def synthetic_frames(num_frames=20, num_objects=3, H=240, W=320, seed=0):
    rng = np.random.default_rng(seed)
    starts = rng.uniform(20, 200, size=(num_objects, 2))
    velocities = rng.uniform(-5, 5, size=(num_objects, 2))
    frames = []
    for f in range(num_frames):
        dets = []
        for i in range(num_objects):
            cx, cy = starts[i] + f * velocities[i]
            dets.append([cx - 10, cy - 10, cx + 10, cy + 10])
        frames.append(dets)
    return frames


tracker = SimpleTracker()
for f, dets in enumerate(synthetic_frames()):
    tracks = tracker.step(dets, f)
```

على العناصر التي تتحرك على طول الخط الثلاثة أن تحافظ على علاماتها الخاصة في جميع 20 

### 第4 步:标识切换指标(خطوة 4: مقياس تحويل الهوية)

```python
def count_id_switches(tracks_per_frame, gt_per_frame):
    """
    tracks_per_frame:  list of list of (track_id, bbox)
    gt_per_frame:      list of list of (gt_id, bbox)
    Returns number of ID switches.
    """
    prev_assignment = {}
    switches = 0
    for tracks, gts in zip(tracks_per_frame, gt_per_frame):
        if not tracks or not gts:
            continue
        t_boxes = np.array([b for _, b in tracks])
        g_boxes = np.array([b for _, b in gts])
        iou = bbox_iou(g_boxes, t_boxes)
        for g_idx, (gt_id, _) in enumerate(gts):
            j = iou[g_idx].argmax()
            if iou[g_idx, j] > 0.5:
                t_id = tracks[j][0]
                if gt_id in prev_assignment and prev_assignment[gt_id] != t_id:
                    switches += 1
                prev_assignment[gt_id] = t_id
    return switches
```

هذا هو مؤشر التبسيط المتعلق بـ IDF1: Statistical True Value Object تم توزيعه`py-motmetrics`和 `TrackEval`.

## 实际应用(استعمل ذلك)

2026 سنة توليد متابعة:

- `ultralytics`:内置 YOLOv8 + ByteTrack / BoT-SORT, استخدام `results = model.track(source, tracker="bytetrack.yaml")`, هو اختيار متوقع
- `supervision`(روبوتات): بايتريك 封装与标注工具。
- SAM 2 / SAM 3.1: من خلال `processor.track()`‬ ‫تتبع القائمة على الذاكرة‬‬
- التكنولوجيا 自定义技术:检测器(YOLOv8 / RT-DETR)加 `sort-tracker`- لا ، لا`OC-SORT`- لا ، لا`StrongSORT`.

选型:

- فى كل ثوانى 30 + تتبع المشي والسيارة والصناديق:**ultralytics 中的 ByteTrack**.
- العديد من الأمثلة من نفس الفئة من بين الناس:**SAM 3.1 Object Multiplex**.
- غـاء خطير لكن ظاهريـاً قابلة للتعرف عليه:**DeepSORT / StrongSORT**, استخدام خصائص ReID
- الرياضة أو المشكلة:**BoT-SORT**أو تعلم式 تتبع آلة

## 交付产物(شحن ذلك)

本课产出:

- `outputs/prompt-tracker-picker.md`: اعتمادا على نوع المشهد、ظلّة الوضع والحدّ الأدنى للتأجيل، اختر SORT、ByteTrack、BOT-SORT、SAM 2 أو SAM 3.1。
- `outputs/skill-mot-evaluator.md`:编写完整评估框架,对照真值轨迹计算MOTA、IDF1 和HOTA。

## 练习(تمارين)

1. **（简单）**استخدام 3 、10 、30 كائن للعمل على الملاحقة المكونة المذكورة أعلاه، وتقرير عدد المقاييس المعرفية الخاصة بهم، ومعرفة مكان البطولة
2. **（中等）**في关联前加入速卡尔曼预测步骤, عرض قصير 23 遮不再导致标识转换.
3. **（困难）** من خلال `transformers`集成 SAM 2 ذاكرة متابعة كمركز بديل في نهاية الظهر.

## 关键术语(شروط مفتاح)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 基于检测的跟踪（Tracking-by-detection） | “先检测再关联” | 逐帧检测器，加基于 IoU 或外观的匈牙利分配 |
| 卡尔曼滤波器（Kalman Filter） | “运动预测” | 用线性动力学与协方差实现平滑轨迹预测和遮挡处理 |
| 匈牙利算法（Hungarian Algorithm） | “最优分配” | 求解最小代价二分图匹配，使用 `scipy.optimize.linear_sum_assignment` |
| ByteTrack | “低置信度第二轮” | 将未匹配轨迹与低置信度检测重新匹配，在短暂遮挡后恢复跟踪 |
| DeepSORT | “SORT 加外观” | 加入 ReID 特征进行跨帧匹配，更善于保持标识 |
| 记忆库（Memory Bank） | “SAM 2 技巧” | 跨帧保存各实例时空特征，用交叉注意力替代显式关联 |
| 对象多路复用（Object Multiplex） | “SAM 3.1 共享记忆” | 单个共享记忆配合逐实例查询，快速跟踪大量对象 |
| 高阶跟踪准确率（Higher Order Tracking Accuracy，HOTA） | “现代跟踪指标” | 分解为检测与关联准确率，是社区标准 |

## 延伸阅读(تعالي القراءة)

- [SORT（Bewley 等，2016）](https://arxiv.org/abs/1602.00763): أسهل مقالات تتبع مبنية على الاختبار
- [DeepSORT（Wojke 等，2017）](https://arxiv.org/abs/1703.07402):加入外观特征
- [ByteTrack（Zhang 等，2022）](https://arxiv.org/abs/2110.06864):低置信度 التكامل الثاني
- [BoT-SORT（Aharon 等，2022）](https://arxiv.org/abs/2206.14651):相机运动补偿
- [HOTA（Luiten 等，2020）](https://arxiv.org/abs/2009.07736): قابل للتحليل
- [SAM 2 视频分割（Meta，2024）](https://ai.meta.com/sam2/): متابعة القاعدة على الذاكرة
- [SAM 3.1 对象多路复用（Meta，2026 年 3 月）](https://ai.meta.com/blog/segment-anything-model-3/)
