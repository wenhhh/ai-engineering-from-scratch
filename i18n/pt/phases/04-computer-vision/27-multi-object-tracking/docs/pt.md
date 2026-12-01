# 多目标跟踪与视频记忆 (Multi-Object Tracking & Video Memory)

> Seguir é fazer a verificação e associar-se.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 4 第 06 课（YOLO 检测）、阶段 4 第 08 课（Mask R-CNN）、阶段 4 第 24 课（SAM 3）
**Time:** 约 60 分钟

## Objectivos de aprendizagem)

- 区分检测基于追踪与查询基于追踪,列举算法家族:SORT、DeepSORT、ByteTrack、BoT-SORT、SAM 2 记忆跟踪器、SAM 3.1 Object Multiplex
- A partir de zero, a União Europeia (UE) e a Hungria
- Explicar a memória do SAM 2 e por que é melhor processar os blocos baseados em IoU
- 读懂三种跟踪标标标 (MOTA、IDF1、HOTA), em função do caso de uso, escolher um indicador importante

## 问题(O problema)

O testeiro diz-te onde está o objeto, o rastreador diz-te o que está acontecendo.`t`的哪条检测与第 `t-1`O teste de detecção pertence ao mesmo objeto. Não há rastreamento, não é possível calcular o número de objetos, ou o número de vagões parados no caminho durante 8 segundos.

Seguir todos os produtos que se encontram em vídeo são essenciais: análise de esportes, controle, auto-condução, análise de vídeo médico, monitoramento de animais selvagens, número de sinais de texto. Eles compartilham componentes principais: cada um de seus detetores, modelo de movimento, modelo de Karlmann, ou mais complexo, como um algoritmo húngaro baseado em IoU, ou mesmo de um sistema de aprendizagem, bem como um ciclo de vida de trajetória, criação, renovação e encerramento.

Em 2026 trazem-se dois novos modelos:**SAM 2 基于记忆的跟踪（Memory-based Tracking）**, é caracterizado por memória substituir o movimento modelo; e **SAM 3.1 对象多路复用（Object Multiplex）**, para um grande número de exemplos do mesmo conceito, o uso de memória compartilhada.

## 核心概念 (O conceito)

### Baseado em teste de seguimento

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

Cada tipo de rastreador que você encontrará em 2026 é uma variação deste ciclo, com as seguintes diferenças:

- **SORT**(2016):Karlmann 波器与 IoU 匈牙利分配──简单、快速,没有外观模型──
- **DeepSORT**(2017):SORT 加每条轨迹基于卷积神经网络 (CNN) 的外观特征,即重识别 (重识别) (Re-identificação, ReID) 嵌入──更善于处理交叉──
- **ByteTrack**(2021): Segunda fase关联低信度检测; não necessária característica externa, mas está no MOT17 上名列前──
- **BoT-SORT**(2022):Byte +相机运动补偿与 ReID──
- **StrongSORT / OC-SORT**: Método de retorno do ByteTrack, melhoria do movimento e do tratamento de aparência

### 一段话理解卡尔曼波器(Kalman filtro em um parágrafo)

卡尔曼波器(Kalman Filter) para cada linha de manutenção estado `(x, y, w, h, dx, dy, dw, dh)`及协方差──每先用速模型**预测（Predict）**status, reusagem de correspondência**更新（Update）**△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                                                               

Todos os rastreadores clássicos estão em movimento usando os aparelhos de controle de dados.

### 匈牙利算法 (O algoritmo húngaro)

- Não .`M x N`代价矩阵 (轨迹数乘检测数), procura fazer o total de preços mínimo de uma distribuição em relação a uma.`1 - IoU(track_bbox, detection_bbox)`, ou similaridade de níveis negativos de características de exterior.$O((M+N)^3)$- Não .$M, N$Não mais do que 1000 horas, Python entre passando `scipy.optimize.linear_sum_assignment`Já está pronto.

### ByteTrack's Key Thoughts(A ideia chave do ByteTrack)

标准跟踪器丢弃低置信度检测(< 0.5)。ByteTrack irá manter-se como**第二阶段候选（Second-stage Candidates）**Após a correspondência entre o rastreamento de trajectória e o rastreamento de alta confiança, os rastreadores não correspondentes tentam adaptar-se a um pouco mais à sua avaliação de baixa confiança, reduzindo assim a mudança de identificação de pessoas nas proximidades.

### SAM 2 基于记忆的跟踪(SAM 2 memória baseado no rastreamento)

SAM 2                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            **记忆库（Memory Bank）**处理视频──给定一上的提示(点击、边界框或掩码), ele irá codificar exemplos para memória──后续通过记忆与新特征交叉注意力,解码出同一例在新中的掩码──

无需卡尔曼波器,也无需匈牙利分配,关联隐含在记忆注意力操作中──

优点:
- Para um grande escuro, a memória pode ser usada em vários casos.
- Com SAM 3 文本提示结合时支持开放词表──
- Não é necessário um modelo de movimento independente.

缺点:
- Com um grande número de objetos em tempo lento do que o ByteTrack.
- 記憶庫会增長,限制上下文窗口──

### SAM 3.1 对象多路复用(SAM 3.1 Objeto Multiplex)

Além disso, a SAM 2 / SAM 3 para cada exemplo de conservação de memória independente, 50 objetos precisam de 50 memória.**逐实例查询词元（Per-instance Query Tokens）** O custo aumenta de forma linear com o número de casos.

多路复用 (多路复用) é um novo conceito de seguimento de grupos de pessoas em 2026, aplicável a grupos de pessoas em concertos, empregados de armazéns, vias de transporte.

### 必須了解的三个指标 (três métricas a saber)

- **多目标跟踪准确率（Multi-Object Tracking Accuracy，MOTA）**:1 - (FN + FP + ID switches) / GT──, segundo o tipo de erro de entrada em peso, será testado com o sucesso de correlação misturado com um único indicador──
- **身份 F1（ID F1，IDF1）**A taxa de identificação e a média de recompra, que se concentram em cada trajeto de valor real, são especialmente concebidas para manter a identificação em tempo.
- **高阶跟踪准确率（Higher Order Tracking Accuracy，HOTA）**A taxa de precisão de detecção, DetA) e Relação de precisão, AssA), é o padrão comunitário mais completo desde 2020.

监控场景关心谁是谁,报告 IDF1──体育分析,例如统计传球,报告 HOTA──一般学术比较也使用HOTA──

```figure
cv3-track-assoc
```

## 动手构建(Construir)

### 第 1 步: baseada em UO 代价矩阵(Passo 1: Matriz de custos baseada em UO)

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

### 第 2 步:最简 SORT 风格跟踪器(Passo 2: rastreador de estilo SORT mínimo)

Para simplificar a sua análise, o modelo de Fast-Carlman está disponível em:`sort`包提供完整版本──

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

60 行 Código de recepção de cada teste, retorno de cada trajeto de identificação.

### 第 3 步:合成轨迹测试(Passo 3: Teste de trajetória sintética)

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

Três objetos de movimento em linha reta devem manter suas identidades em todos os 20 .

### 第 4 步: Identificação de trocas de dados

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

Esta é a simplificação do indicador relacionada com IDF1: Estatística real valor objeto distribuído`py-motmetrics`和 `TrackEval`- Não.

## 实际应用(Use It)

2026                                                                                                                                                                                                                                                              

- `ultralytics`:内置 YOLOv8 + ByteTrack / BoT-SORT, utilização `results = model.track(source, tracker="bytetrack.yaml")`, é uma escolha em comum.
- `supervision`(Roboflow):ByteTrack 封装与标注工具──
- SAM 2 / SAM 3.1: através `processor.track()` realizar o seguimento baseado em memórias 
- Autodeterminada técnica:检测器(YOLOv8 / RT-DETR)加 `sort-tracker`- Não .`OC-SORT`- Não .`StrongSORT`- Não.

选型:

- E por 30 segundos ou mais, acompanhar os caminhantes, veículos, caixas:**ultralytics 中的 ByteTrack**- Não.
- Exemplos de grandes quantidades de pessoas de uma mesma categoria:**SAM 3.1 Object Multiplex**- Não.
- O que é um problema de saúde?**DeepSORT / StrongSORT**, usar ReID características
- O que é o "Sport"**BoT-SORT**Ou aprender-se a seguir os outros.

## 交付产物(Enviá-lo)

本课产出:

- `outputs/prompt-tracker-picker.md`Dependendo do tipo de cenário, mode de cobertura e orçamento de atraso, escolha SORT, byteTrack, BOT-SORT, SAM 2 ou SAM 3.1
- `outputs/skill-mot-evaluator.md`O que é um dos principais aspectos da avaliação é o de um sistema de avaliação de valores.

## 练习(Exercícios)

1. **（简单）**Separar com 3 ̊10 ̊30 objetos para executar os seguintes rastreadores, relatar o número de vezes de troca de identificação, e descobrir a posição de que a ligação começou a falhar.
2. **（中等）**Em关联前加入速卡尔曼预测步骤, mostrar um breve período de 23 遮不再导致 identificação de mudança.
3. **（困难）** através `transformers`集成 SAM 2 记忆追踪器作为替代后端──在30秒的人群片段上分别运行 SimpleTracker 和 SAM 2,手工标签 5 名显著人物的真值标识,比较标识切换次数──

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [SORT（Bewley 等，2016）](https://arxiv.org/abs/1602.00763): mais simples baseado em testes
- [DeepSORT（Wojke 等，2017）](https://arxiv.org/abs/1703.07402):加入外观特征
- [ByteTrack（Zhang 等，2022）](https://arxiv.org/abs/2110.06864): baixem-de-confiança
- [BoT-SORT（Aharon 等，2022）](https://arxiv.org/abs/2206.14651):相机运动补偿 (em inglês:相机运动补偿)
- [HOTA（Luiten 等，2020）](https://arxiv.org/abs/2009.07736): Indicador de seguimento
- [SAM 2 视频分割（Meta，2024）](https://ai.meta.com/sam2/): Segue-se com base em memórias
- [SAM 3.1 对象多路复用（Meta，2026 年 3 月）](https://ai.meta.com/blog/segment-anything-model-3/)
