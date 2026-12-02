# 多目标跟踪与视频记忆 (تراکی چند جسم و حافظه ویدئویی)

> دنبال کردن این است که بررسی شود.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（YOLO 检测）、阶段 4 第 08 课（Mask R-CNN）、阶段 4 第 24 课（SAM 3）
**Time:** 约 60 分钟

## 学习目标 (هدف های یادگیری)

- 区分基于检测的跟踪与基于查询的跟踪,列举算法家族:SORT、DeepSORT、ByteTrack、BoT-SORT、SAM 2 记忆跟踪器、SAM 3.1 شی متعدد
- برای ردیابی مبتنی بر آزمایش کلاسیک، از صفر تا تحقق
- توضیح حافظه SAM 2 و اینکه چرا ارتباطش بهتر از ارتباط مبتنی بر IoU در پردازش است
- 读懂三种跟踪标志(MOTA、IDF1、HOTA) ، بر اساس نمونه های مورد استفاده، شاخص های مهم را انتخاب کنید

## 问题(مشکل)

دستگاهي که به شما ميگه که اين موجود کجاست و دستگاهي که به شما ميگه که اين موجود کجاست`t`                                                                                                                                                                                                                                                              `t-1` آزمایش مربوط به یک جسم است.  بدون ردیابی، نمی توان از آن مورد استفاده کرد.  در سایه ی یک توپ ردیابی مداوم، یا قضاوت کرد.

دنبال کردن برای تمام محصولات در زمینه ویدئو بسیار مهم است: تجزیه و تحلیل ورزشی، نظارت، رانندگی خودکار، پزشکی ویدئو تجزیه و تحلیل، نظارت بر حیوانات وحشی، کلمات نشان دهنده تعداد. آنها به اشتراک می گذارند اجزای اصلی: از هر یک از بازرس ها، مدل های حرکتی، دستگاه کارمان، یا مدل پیچیده تر) ، مراحل مرتبط با الگوریتم های هنگاری مبتنی بر IoU، رشته یا ویژگی های یادگیری) ، و همچنین چرخه زندگی مسیرها (تولید، تجدید و پایان)

سال 2026 دو مدل جدید به وجود آورد:**SAM 2 基于记忆的跟踪（Memory-based Tracking）**,以特征记忆替代运动模型关联; و همچنین **SAM 3.1 对象多路复用（Object Multiplex）**, برای مثال های زیادی از مفهوم مشابه استفاده از حافظه مشترک.

## 核心概念 (تصوری)

### 基于检测的跟踪 (تراکی با تشخیص)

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

هر نوع ردیابی که در سال 2026 با آن روبرو می شوید، متغیرهای این چرخه هستند، تفاوت این است:

- **SORT**(2016):کارمان 波器与 IoU 匈牙利分配──简单、快速,没有外观模型──
- **DeepSORT**(2017):SORT 加每条轨迹 مبتنی بر卷积神经网络 (CNN)
- **ByteTrack**(2021): مرحله دوم关联低信任度检测;无需外观特征,却在MOT17上名列前──
- **BoT-SORT**(2022):بهای اضافه شده در معاوضه با ReID
- **StrongSORT / OC-SORT**: روش های بعدی بایت تراک، بهبود حرکات و پردازش ظاهری

### 一段话理解卡尔曼波器(کالمون در یک پاراگراف فیلتر شده)

卡尔曼波器(Kalman Filter) برای هر条轨迹维护状态`(x, y, w, h, dx, dy, dw, dh)`及协方差── هر先用速模型**预测（Predict）** حالت، دوباره استفاده از تطابق检测**更新（Update）**△ پیش بینی بی ثباتی بیشتر،更新时越信任检测──

تمام دستگاه های ردیابی کلاسیک در حرکت پیش بینی می شوند با استفاده از دستگاه کارمن

### 匈牙利算法 (الگوریتم مجارستانی)

给定 `M x N`代价矩阵 (轨迹数乘检测数) ، تلاش برای ایجاد حداقل توزیع یک به یک 代价 معمولاً به عنوان `1 - IoU(track_bbox, detection_bbox)`, یا شباهت منفی با ویژگی های ظاهری.$O((M+N)^3)$؛$M, N$نه بیش از 1000 ساعت،پایتون در حال عبور است`scipy.optimize.linear_sum_assignment`运行已足够快――

### بایت تراک 关键思路(فکر کلیدی بایت تراک)

标准跟踪器丢弃低置信度检测(< 0.5) ――بایت تراک را برای**第二阶段候选（Second-stage Candidates）**: مسیر با تست اعتماد بالا مطابقت، مسیر غیر متناسب سعی کنید به کمی نرم IoU  ارزش مطابقت با تست اعتماد پایین، به طوری که در کوتاه مدت پس از پوشش مجدد ردیابی، کاهش تغییر هویت در نزدیکی جمعیت.

### SAM 2 基于记忆的跟踪(SAM 2 ردیابی مبتنی بر حافظه)

SAM 2 通过 حفظ هر نمونه از زمان**记忆库（Memory Bank）**处理视频──给定一上的提示(点击、边界框或掩码),它将实例编码到记忆中──后续通过记忆与新特征交叉注意,解码出同一实例在新中的掩码──

无需卡尔曼波器,也无需匈牙利分配,关联隐含在记忆注意力操作中──

优点:
- برای یک وضعیت بسیار خوب، خاطرات می تواند از طریق چندین نمونه استفاده شود.
- با SAM 3 文本提示结合时支持开放词表──
- 无需独立运动模型――

缺点:
- با تعداد زيادي از عكس ها در بيتراترک سرعت زيادي داره
- ذكر库会增长,限制上下文窗口──

### SAM 3.1 对象多路复用(SAM 3.1 شی چندگانه)

│ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │**逐实例查询词元（Per-instance Query Tokens）** هزینه ها با افزایش تعداد نمونه ها

多路复用 (多路复用) یک برنامه جدید برای پیگیری جمعیت در سال 2026 است که برای جمعیت کنسرت، کارگران انبار، جاده های حمل و نقل اعمال می شود.

### 必须了解的三个指标(۳ متریک برای دانستن)

- **多目标跟踪准确率（Multi-Object Tracking Accuracy，MOTA）**:1 - (FN + FP + ID سوئیچ) / GT── مطابق با خطا نوع حساب در اختیار، خواهد شد بررسی با ارتباط شکست آمیز ترکیب واحد شاخص──
- **身份 F1（ID F1，IDF1）**: میزان مشخصه هویت و متوسط نرخ بازخواهی، به ویژه به توجه به هر مسیر ارزش واقعی در طول زمان برای حفظ شناخت٬ برای وظایف حساس به تغییر هویت، مناسب تر از MOTA٬
- **高阶跟踪准确率（Higher Order Tracking Accuracy，HOTA）**تجزیه و تحلیل برای بررسی دقت، DetA) با ارتباط با دقت، AssA) ، استانداردهای اجتماعی از سال 2020، بیشترین جامع است.

监控场景关心谁是谁,报告 IDF1――体育分析,例如统计传球,报告 HOTA──一般学术比较也使用 HOTA──

```figure
cv3-track-assoc
```

## 动手构建(بنیاد آن)

### 第 1 步:基于 IoU 的代价矩阵( مرحله 1: ماتریس هزینه مبتنی بر IoU)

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

### 第 2 步:最简 SORT 风格跟踪器( مرحله 2: ردیابی سبک حداقل SORT)

برای ساده شروع به دیدن省略 ثابت速卡尔曼 مدل, فقط با استفاده از ساده IoU 关联; تولید中卡尔曼 پیش بینی不可或缺──`sort`包提供完整版本──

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

60 行 کد دریافت از طریق بررسی، بازگشت از طریق مسیر شناسایی.

### 第3 步:合成轨迹测试( مرحله 3: آزمایش مسیر مصنوعی)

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

در میان سه جسم در حرکت مستقیم، باید در تمام ۲۰ مورد، هویت خود را حفظ کنند.

### 第4 步:标识切换指标( مرحله 4: متریک سوئیچ ID)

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

این شاخص ساده سازی مربوط به IDF1 است: آمار ارزش واقعی ارگان های توزیع شده نشان دهنده ی مسیر تغییر چه تعداد بار است.`py-motmetrics`و`TrackEval`

## 实际应用(استفاده کنید)

2026 سال تولید دنبال کننده:

- `ultralytics`:内置 YOLOv8 + بایت تراک / BOT-SORT, استفاده `results = model.track(source, tracker="bytetrack.yaml")`، همچين انتخاب رو ميخوام
- `supervision`(روبو فلو): بایت تراک 封装与标注工具。
- SAM 2 / SAM 3.1: از طریق`processor.track()` دنبال کردن به خاطر
- خود تعریف技术:检测器(YOLOv8 / RT-DETR)加 `sort-tracker`-`OC-SORT`-`StrongSORT`

选型:

- به هر 30 ثانیه بیشتر از این دنبال کردن افراد، وسایل نقلیه، جعبه ها**ultralytics 中的 ByteTrack**
- نمونه های زیادی از گروه های مشابه در گروه های مردم:**SAM 3.1 Object Multiplex**
- 遮严重 اما ظاهری قابل تشخیص:**DeepSORT / StrongSORT**, استفاده از ReID خاصیت
- ورزش یا پیچیدگی:**BoT-SORT**یا یادگیری به دنبال کننده

## 交付产物(باده اش)

本课产 出:

- `outputs/prompt-tracker-picker.md`: بر اساس نوع صحنه٬ پوشاندن مدل و تاخیر بودجه، انتخاب SORT٬ByteTrack٬BOT-SORT٬SAM 2 یا SAM 3.1٬
- `outputs/skill-mot-evaluator.md`:编写完整评估框架,对照真值轨迹计算 MOTA、IDF1 和 HOTA。

## تمرینات

1. **（简单）**با استفاده از 3、10、30 مورد از ردیاب های مصنوعی زیر، گزارش کنید که تعداد تغییر هویت آنها چگونه بوده و موقعیت های افتادن ارتباط را پیدا کنید.
2. **（中等）**در关联前加入速卡尔曼预测步骤,展示短暂的23 遮不再导致标识转换.
3. **（困难）**از طریق`transformers`集成 SAM 2 حافظه ردیاب به عنوان جایگزین پس端. در 30 ثانیه افراد در قسمت های مختلف SimpleTracker و SAM 2، دسته بندی دسته بندی 5 شخصیت قابل توجه ارزش واقعی شناسایی، مقایسه شناسایی تغییر تعداد موارد.

## 关键术语(شهرهای کلیدی)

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

## 延伸阅读( ادامه مطلب)

- [SORT（Bewley 等，2016）](https://arxiv.org/abs/1602.00763): ساده ترین مقاله بر اساس بررسی
- [DeepSORT（Wojke 等，2017）](https://arxiv.org/abs/1703.07402):加入外观特征
- [ByteTrack（Zhang 等，2022）](https://arxiv.org/abs/2110.06864):低置信度 دوهم دور تطابق
- [BoT-SORT（Aharon 等，2022）](https://arxiv.org/abs/2206.14651):相机运动补偿
- [HOTA（Luiten 等，2020）](https://arxiv.org/abs/2009.07736): قابل تجزیه شاخص ردیابی
- [SAM 2 视频分割（Meta，2024）](https://ai.meta.com/sam2/): ردیاب مبتنی بر خاطرات
- [SAM 3.1 对象多路复用（Meta，2026 年 3 月）](https://ai.meta.com/blog/segment-anything-model-3/)
