# 多目标跟踪与视频记忆 (Tài theo dõi nhiều đối tượng & trí nhớ video)

> 跟踪就是检测加关联──逐步检测,再通过标识将当前检测与上一轨迹匹配──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（YOLO 检测）、阶段 4 第 08 课（Mask R-CNN）、阶段 4 第 24 课（SAM 3）
**Time:** 约 60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 区分检测 dựa trên theo dõi và dựa trên truy vấn theo dõi,列举算法家族:SORT、DeepSORT、ByteTrack、BoT-SORT、SAM 2 记忆跟踪器、SAM 3.1 Object Multiplex
- Theo dõi dựa trên kiểm tra cổ điển, từ zero thực hiện giao thông
- Giải thích bộ nhớ SAM 2 và lý do tại sao nó có kết nối tốt hơn so với IoU
- 读懂三种跟踪标志(MOTA、IDF1、HOTA), theo ví dụ sử dụng chọn các chỉ số quan trọng

## 问题(Vấn đề)

检测器 nói với bạn một trong những đối tượng ở đâu, theo dõi cho bạn biết thứ hai `t` của 哪条检测与第 `t-1`                                                                                                                                                                                                                                                              

Theo dõi đối với tất cả các sản phẩm hướng đến video đều quan trọng: phân tích thể thao, giám sát, tự lái, phân tích video y tế, giám sát động vật hoang dã, số lượng chữ ký. Chúng chia sẻ các thành phần cốt lõi: từng bộ kiểm tra, mô hình vận động, mô hình hình, các bước liên kết dựa trên các thuật toán của Hungary dựa trên IoU, các chuỗi hoặc các đặc điểm học tập, cũng như các vòng đời của họ.

Năm 2026 sẽ mang lại hai mô hình mới:**SAM 2 基于记忆的跟踪（Memory-based Tracking）**,以特征记忆替代运动模型关联;以及 **SAM 3.1 对象多路复用（Object Multiplex）**, dùng chung ký ức để nhiều ví dụ về cùng một khái niệm.

## 核心概念 (Phái niệm)

### 基于检测的跟踪 (Phác sát theo dõi)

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

Mỗi loại máy theo dõi mà bạn sẽ gặp vào năm 2026 là các biến thể của vòng lặp này, khác biệt là như sau:

- **SORT**(2016):Karlmann 波器与 IoU 匈牙利分配──简单、快速,没有外观模型──
- **DeepSORT**(2017):SORT 加每条轨迹 dựa trên卷积神经网络 (CNN) của các đặc điểm ngoại quan, tức重识别 (重识别) (Re-identification, ReID) 嵌入──更善于处理交叉──
- **ByteTrack**(2021): giai đoạn thứ hai quan hệ kiểm tra độ tin cậy thấp; không cần các đặc điểm ngoại quan, nhưng ở MOT17 上名列前──
- **BoT-SORT**(2022):Byte 加相机运动补偿与 ReID──
- **StrongSORT / OC-SORT**: Phương pháp tiếp theo của ByteTrack, cải thiện chuyển động và xử lý ngoại hình

### Một段话 hiểu卡尔曼波器(Kalman lọc trong một đoạn)

卡尔曼波器(Kalman Filter) cho mỗi轨迹维护状态`(x, y, w, h, dx, dy, dw, dh)`及协方差── mỗi lần sử dụng mô hình 速**预测（Predict）** trạng thái, tái sử dụng匹配检测**更新（Update）**△预测不确定性越高,更新时越信任检测──这能产生平滑轨迹,并在短暂遮(15 )期间延续轨迹──

Tất cả các thiết bị theo dõi cổ điển đều sử dụng máy tính theo dõi của Carl Mann.

### 匈牙利算法 (Hungari thuật toán)

给定 `M x N`代价矩阵 (轨迹数乘检测数), tìm kiếm để làm cho tổng giá ít nhất một đối với một phân phối.`1 - IoU(track_bbox, detection_bbox)`, hoặc tính chất ngoại hình của các ký tự tương tự.$O((M+N)^3)$;当 $M, N$Không quá 1000 giờ, Python trung thông `scipy.optimize.linear_sum_assignment`运行已足够快――

### ByteTrack's key thoughts (tầm nghĩ chính của ByteTrack)

标准跟踪器丢弃低置信度检测(< 0.5)。ByteTrack sẽ giữ lại cho**第二阶段候选（Second-stage Candidates）**: Đường mòn và kiểm tra độ tin cao sau khi phù hợp, không phù hợp Đường mòn cố gắng để có một chút lỏng lẻo IoU  giá trị phù hợp với kiểm tra độ tin thấp, do đó trong thời gian ngắn sau khi bị che đậy, phục hồi theo dõi, giảm chuyển đổi nhận dạng gần người dân.

### SAM 2 基于记忆的跟踪(SAM 2 theo dõi dựa trên bộ nhớ)

SAM 2  thông qua lưu trữ các thí dụ thời空 đặc điểm của**记忆库（Memory Bank）**处理视频──给定一上的提示(点击、边界框或掩码), nó sẽ mã hóa các ví dụ vào ký ức中──后续通过记忆与新特征交叉注意,解码出同一例在新中的掩码──

无需卡尔曼波器, cũng không cần Hungarian phân phối,关联隐含在记忆注意力操作中──

优点:
- Để có thể giữ vững, nhớ có thể mang theo nhiều ví dụ như vậy.
- Với SAM 3 文本提示结合时支持开放词表──
- Không cần mô hình vận động độc lập.

缺点:
- Theo dõi rất nhiều vật thể hơn ByteTrack.
- 记忆库会增长,限制上下文窗口──

### SAM 3.1 đối tượng多路复用(SAM 3.1 Object Multiplex)

SAM 2 / SAM 3 dành cho mỗi trường hợp lưu trữ bộ nhớ độc lập, 50 đối tượng cần 50 bộ nhớ.**逐实例查询词元（Per-instance Query Tokens）**: chi phí tăng theo số trường hợp

多路复用 là một chương trình mới được định nghĩa của năm 2026 để theo dõi nhóm người, áp dụng cho nhóm người biểu diễn, nhà kho, đường giao thông.

### 必须了解的三个指标(Ba métrics để biết)

- **多目标跟踪准确率（Multi-Object Tracking Accuracy，MOTA）**:1 - (FN + FP + ID chuyển đổi) / GT── theo loại lỗi tính năng nhập trọng lượng, sẽ kiểm tra và kết nối thất bại trộn hợp chỉ số đơn lẻ──
- **身份 F1（ID F1，IDF1）**Định nghĩa và trung bình của tỷ lệ xác định danh tính và tỷ lệ triệu hồi, đặc biệt quan tâm đến từng quỹ đạo giá trị thực theo thời gian để giữ nhận dạng.
- **高阶跟踪准确率（Higher Order Tracking Accuracy，HOTA）**Các tiêu chuẩn của cộng đồng được phân tích như: phân giải cho kiểm tra chuẩn xác suất, DetA) với quan hệ chuẩn xác suất,AssA), là tiêu chuẩn cộng đồng, toàn diện nhất kể từ năm 2020.

监控场景关心谁是谁,报告 IDF1──体育分析,例如统计传球,报告 HOTA──一般学术比较也使用HOTA──

```figure
cv3-track-assoc
```

## 动手构建(Xây dựng nó)

### 第 1 步: dựa trên giá trị của IoU (Phase 1: Matrix giá dựa trên IoU)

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

### 第 2 步: 最简 SORT 风格跟踪器(Step 2: SORT theo dõi kiểu tối thiểu)

Để đơn giản thấy tỉnh cố định 速卡尔曼模型, chỉ sử dụng đơn giản IoU 关联;生产中卡尔曼预测不可缺──Python 的 `sort`包提供完整版本──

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

60 行 Mã nhận theo dõi, quay lại theo dõi.

### 第 3 步:合成轨迹测试(Bước 3: Kiểm tra quỹ đạo tổng hợp)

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

Ba đối tượng di chuyển dọc đường thẳng nên giữ được danh hiệu của mình trong tất cả 20 

### 第 4 步:标识切换指标(Bước 4: Metric chuyển đổi ID)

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

Đây là chỉ số đơn giản hóa liên quan đến IDF1: Statistical True Value Object được phân phối`py-motmetrics`和 `TrackEval`

## 实际应用( Sử dụng nó)

2026 năm sản xuất theo dõi:

- `ultralytics`:内置 YOLOv8 + ByteTrack / BoT-SORT, dùng `results = model.track(source, tracker="bytetrack.yaml")`, là một lựa chọn được chọn.
- `supervision`(Roboflow):ByteTrack 封装与标注工具。
- SAM 2 / SAM 3.1: qua `processor.track()` tiến hành theo dõi dựa trên ký ức
- 自定义技术:检测器(YOLOv8 / RT-DETR)加 `sort-tracker`- `OC-SORT`- `StrongSORT`

选型:

- 以每秒30 以上 theo dõi người đi, xe, hộp:**ultralytics 中的 ByteTrack**
- Nhiều ví dụ về các nhóm người giống nhau:**SAM 3.1 Object Multiplex**
- 遮严重 nhưng ngoại hình có thể nhận ra:**DeepSORT / StrongSORT**, sử dụng đặc điểm ReID
- thể thao hoặc phức tạp:**BoT-SORT**Hoặc học tập theo dõi máy

## 交付产物(Ship It)

本课产 出:

- `outputs/prompt-tracker-picker.md`Theo kiểu cảnh, phong cách và ngân sách chậm, chọn SORT, ByteTrack, BOT-SORT, SAM 2 hoặc SAM 3.1
- `outputs/skill-mot-evaluator.md`:编写完整评估框架,对照真值轨迹计算 MOTA、IDF1 和 HOTA。

## 练习(Các bài tập)

1. **（简单）**Sử dụng 3 ̊10 ̊30 đối tượng hoạt động trên, báo cáo số lần chuyển đổi nhận dạng của riêng mình, tìm ra vị trí đơn giản của IoU 关联 bắt đầu mất hiệu quả.
2. **（中等）**Trong quan hệ trước tham gia 速卡尔曼预测步骤, hiển thị ngắn hạn 23 遮 không còn dẫn đến chuyển đổi nhận dạng.
3. **（困难）** Thông qua `transformers`集成 SAM 2 bộ nhớ theo dõi như là thay thế hậu端.

## 关键术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [SORT（Bewley 等，2016）](https://arxiv.org/abs/1602.00763): đơn giản nhất dựa trên kiểm tra bài báo theo dõi
- [DeepSORT（Wojke 等，2017）](https://arxiv.org/abs/1703.07402):加入外观特征
- [ByteTrack（Zhang 等，2022）](https://arxiv.org/abs/2110.06864): Low置信度 2nd round匹配
- [BoT-SORT（Aharon 等，2022）](https://arxiv.org/abs/2206.14651):相机运动补偿
- [HOTA（Luiten 等，2020）](https://arxiv.org/abs/2009.07736): có thể phân hủy theo dõi chỉ số
- [SAM 2 视频分割（Meta，2024）](https://ai.meta.com/sam2/): dựa trên bộ nhớ theo dõi
- [SAM 3.1 对象多路复用（Meta，2026 年 3 月）](https://ai.meta.com/blog/segment-anything-model-3/)
