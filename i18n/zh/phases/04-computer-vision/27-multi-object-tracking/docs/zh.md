# 多目标跟踪与视频记忆 (多对象跟踪和视频记忆)

> 跟踪就是检测加关联. 逐步检测,再通过标识将当前检测与上一轨道匹配.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（YOLO 检测）、阶段 4 第 08 课（Mask R-CNN）、阶段 4 第 24 课（SAM 3）
**Time:** 约 60 分钟

## 学习目标 (学习目标)

- 区分基于检测的跟踪与基于查询的跟踪,列举算法家族:SORT、DeepSORT、ByteTrack、BoT-SORT、SAM 2 记忆跟踪器、SAM 3.1 对象多重
- 根据检查的经典追踪,从零实现交并比较
- 解释SAM2的记忆库,以及为什么它比基于IoU的关联更好处理遮
- 读懂三种跟踪标志 (MOTA、IDF1、HOTA),根据使用例选择重要标志

## 问题问题问题

检测器告诉你,物体在哪里,跟踪器告诉你第一个`t`的哪条检测与第`t-1`检测属于同一物体. 没有跟踪,就无法统计过线物体. 在遮中持续跟踪球,或判断4号车已停在车道上8秒.

跟踪对所有视频面向的产品都是至关重要的:体育分析,监控,自动驾驶,医学视频分析,野生动物监测,文字标志数量.它们共享核心组件:逐检测器,运动模型,卡尔曼波器或更复杂的模型.

2026年将带来两种新模式:**SAM 2 基于记忆的跟踪（Memory-based Tracking）**记忆替代运动模型关联;以及**SAM 3.1 对象多路复用（Object Multiplex）**对于相同概念的大量例子,使用共享记忆.

## 核心概念 (概念)

### 基于检测的跟踪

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

根据"全球化"的数据,

- **SORT**(2016):卡尔曼波器与 IoU 匈牙利分配――简单、快速,没有外观模型――
- **DeepSORT**根据"神经网络"的外观特征,即重识别,重新识别,ReID嵌入.
- **ByteTrack**没有外观特征,但在MOT17上名列前──
- **BoT-SORT**通过" 互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动互动.
- **StrongSORT / OC-SORT**后续方法,改善运动与外观处理

### 一段话理解卡尔曼波器(卡尔曼过器在一个段落)

卡尔曼波器 (卡尔曼波器) 为了每条轨迹维护状态`(x, y, w, h, dx, dy, dw, dh)`及协方差──每一个先用速模型**预测（Predict）**状态,再使用匹配检测**更新（Update）**△预测不确定性越高,更新时越信任检测――这能产生平滑轨迹,并在短暂遮 (5 ) 期间延续轨迹――

所有经典跟踪器都在运动预测步骤使用卡尔曼波器.

### 匈牙利算法 (匈牙利算法)

给定`M x N`代价矩阵 (轨迹数乘检测数),寻找使总代价最小的对一分配――代价通常为`1 - IoU(track_bbox, detection_bbox)`运行时间为 运行时间为$O((M+N)^3)$现在$M, N$超过1000个时,Python中通过`scipy.optimize.linear_sum_assignment`运行已经足够快.

### 尾轨的关键思路(尾轨的关键想法)

标准跟踪器丢弃低置信度检测(< 0.5) ――ByteTrack将保留为**第二阶段候选（Second-stage Candidates）**轨迹与高信任检测匹配后,未匹配轨迹尝试以略宽松的IoU 值匹配低信任检测,从而在短暂的遮后恢复跟踪,减少人群附近的标识切换.

### 基于记忆的跟踪 (基于记忆的跟踪)

通过保存各个实例时空特征**记忆库（Memory Bank）**处理视频──给定一上的提示(点击、边界框或掩码),它将实例编码到记忆中──后续通过记忆与新特征交叉注意力,解码出同样的实例在新中的掩码──

无需卡尔曼波器,也无需匈牙利分配,关联隐含在记忆注意力操作中.

优点:
- 对于大大稳健,记忆可跨多个带有实例身份.
- 与 SAM 3 文本提示结合时支持开放词表.
- 无需独立运动模型――

缺点:
- 随着大量的物体的追踪比ByteTrack慢.
- 记忆库会增长,限制上下文窗口――

### 标题: 标题: 标题: 标题: 标题:

此前SAM 2 /SAM 3 为每一个实例保存独立记忆库,50个对象就需要50个记忆库.对象多路复用.**逐实例查询词元（Per-instance Query Tokens）**△随例数量而增加成本.

多路复用是2026年人群跟踪的新默认方案,适用于音乐会的人群,仓库工人,交通路口.

### 必须了解的三个指标(三个指标要知道)

- **多目标跟踪准确率（Multi-Object Tracking Accuracy，MOTA）**根据错误类型计入权重,将检测与关联失败混合成单个指标.
- **身份 F1（ID F1，IDF1）**标识精确率与召回率调整和平均,专注于每条真值轨迹随时间保持标识的程度.
- **高阶跟踪准确率（Higher Order Tracking Accuracy，HOTA）**分析:分解为检测准确率 (检测准确率,DetA) 与关联准确率 (关联准确率,AssA) 是2020年以来的社区标准,最为全面.

监控场景关心 谁是谁 报告 IDF1 ・ 体育分析,例如统计传球,报告 HOTA ・一般学术比较也使用 HOTA ・

```figure
cv3-track-assoc
```

## 动手构建(建造它)

### 第1步:基于IU的代价矩阵 (第1步:基于IU的成本矩阵)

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

### 第2步:最简 SORT 风格跟踪器(步骤2:最小SORT风格跟踪器)

为简洁起见省略固定速卡尔曼模型,仅使用简单的IoU 关联;生产中卡尔曼预测不可缺少――Python 的 `sort`包提供完整版.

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

60 行代码接收检查,回归轨迹标识.

### 第3步:合成轨迹测试 (第3步:合成轨迹测试)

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

沿线运动的3个物体,应在全部20个中保持各自的标识.

### 第4步:标识切换标标(步骤4:身份交换指标)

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

据统计,实际值对象被分配的预测轨迹标识变化有多少次.`py-motmetrics`和 `TrackEval`,我知道.

## 实际应用 (使用它)

2026 年生产跟踪器:

- `ultralytics`预订:内置 YOLOv8 + ByteTrack / BoT-SORT,使用 `results = model.track(source, tracker="bytetrack.yaml")`现在,我已经做了一些决定.
- `supervision`字符串 封装与标注工具
- 通过`processor.track()`基于记忆的追踪.
- 自定义技术:检测器(YOLOv8 / RT-DETR)加 `sort-tracker`现在,`OC-SORT`现在,`StrongSORT`,我知道.

选型:

- 以每秒30以上追踪行人,车辆,箱子:**ultralytics 中的 ByteTrack**,我知道.
- 人群中同类的大量例子:**SAM 3.1 Object Multiplex**,我知道.
- 遮严重但外观可识别:**DeepSORT / StrongSORT**使用ReID特征──
- 运动或复杂交互:**BoT-SORT**或学习式跟踪器 (MOTRv3)

## 交付产物(运输它)

本课产出:

- `outputs/prompt-tracker-picker.md`根据场景类型,遮模式和延迟预算,选择SORT、ByteTrack、BoT-SORT、SAM 2或SAM 3.1──
- `outputs/skill-mot-evaluator.md`编写完整评估框架,对照真值轨迹计算MOTA、IDF1 和HOTA──

## 练习(练习)

1. **（简单）**分别使用3、10、30个对象运行上述合成跟踪器,报告各自的标识切换次数,找出简单的IoU关联开始失效的位置.
2. **（中等）**在关联前加入速卡尔曼预测步骤,展示短暂的23遮不再导致标识转换.
3. **（困难）**通过`transformers`集成SAM2的记忆跟踪器作为替代后端. 在30秒的人群片段上分别运行SimpleTracker和SAM2,手工标签 5 名显著人物的真值标识,比较标识切换次数.

## 关键术语(关键条款)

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

## 延伸阅读(进一步阅读)

- [SORT（Bewley 等，2016）](https://arxiv.org/abs/1602.00763)简单的检测基础的跟踪论文
- [DeepSORT（Wojke 等，2017）](https://arxiv.org/abs/1703.07402)加入外观特征
- [ByteTrack（Zhang 等，2022）](https://arxiv.org/abs/2110.06864)低置信度第二轮匹配
- [BoT-SORT（Aharon 等，2022）](https://arxiv.org/abs/2206.14651)运动补偿
- [HOTA（Luiten 等，2020）](https://arxiv.org/abs/2009.07736)可分解的跟踪标志
- [SAM 2 视频分割（Meta，2024）](https://ai.meta.com/sam2/)基于记忆的追踪器
- [SAM 3.1 对象多路复用（Meta，2026 年 3 月）](https://ai.meta.com/blog/segment-anything-model-3/)
