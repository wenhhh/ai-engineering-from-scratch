# 损失函数(Loss Functions)

> 网络做出预测, nhưng giá trị thực không đồng ý. Nó sai quá nhiều.

**Type:** Build
**Languages:** Python
**Prerequisites:** 第 03.04 课（激活函数，Activation Functions）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Từ 0 thực hiện tỷ lệ nhầm lẫn (MSE) 、二元交叉、类别交叉和对比损失 (InfoNCE) và thang độ
- 演示对一切预测 0.5的失效模式, giải thích MSE tại sao không phù hợp phân loại
- 为交叉应用标签平滑(Lebel Smoothing), giải thích cách ngăn ngừa dự đoán tự tin quá mức
- Để trở lại, 2元分类, có lẽ class và cài đặt nhiệm vụ học tập chọn đúng hàm mất tích

## 问题(Vấn đề)

Trong phân loại các vấn đề mô hình của MSE tối thiểu hóa, sẽ tin tưởng 10足地 đối với tất cả các đầu vào đều dự đoán 0.5── nó thực sự là giảm thiểu tổn thất, nhưng cũng không có ích.

损失函数 là đối tượng duy nhất thực sự tối ưu hóa mô hình. Không phải tỷ lệ chính xác, không phải số F1, cũng không phải là bất kỳ chỉ số nào của bạn báo cáo cho quản lý. 优化器计算损失函数的梯度,调整权重让这个数变小.

举个具体例──你有一个二元分类任务,两类各占50%──使用 MSE 后,模型对每个输入都预测0.5,平均 MSE为0.25,这是不实际学习任何东西能达到的最小值──模型没有任何区分能力,但技术上最小化了你的损失函数──换成交叉,同一个模型就必须推推预测向0或1,因为 -log(0.5) = 0.693 là rất差损失,而 -log(0.99) = 0.01 会奖励自信和正确的预测──选择什么损失函数,决定在模型学习,还钻标的空子──

Trong tự giám sát học tập (Self-supervised learning), bạn thậm chí không có nhãn. Đối với tổn thất hoàn toàn xác định được tín hiệu học tập:

## 概念(The Concept)

### 均方误差 (Mức độ sai lầm bình phương trung bình,MSE)

Trở lại nhiệm vụ của bạn.

```math
\text{MSE} = \frac{1}{n} \sum (y_{\text{pred}} - y_{\text{true}})^2
```

Quadrat vì sao quan trọng: nó có thể trừng phạt lỗi lớn lần thứ hai. Giá của lỗi 2 là 4x của 1 lỗi, lỗi 10 là 100x.

Sử dụng số lượng thực tế: mô hình dự đoán giá nhà, đa số nhà sai lầm là $10,000，但一栋豪宅误差为 $200.000.00.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000.000

MSE đối với giá trị dự đoán là:

```math
\frac{\partial \text{MSE}}{\partial y_{\text{pred}}} = \frac{2}{n} (y_{\text{pred}} - y_{\text{true}})
```

梯度与差差呈线性关系──误差越大,梯度越大── đây đối với trở lại là优点(大差需要大修正), đối với phân loại则是缺点(你希望指数级而非线性惩罚自信的错误答案)。

### 交叉损失(Cross-Entropy Loss)

Sử dụng hàm mất mát phân loại, dựa trên lý thuyết thông tin, đo lường sự khác biệt giữa phân bố xác suất dự đoán và phân bố thực sự.

**二元交叉熵（Binary Cross-Entropy，BCE）：**

```math
\text{BCE} = -\left(y \log(p) + (1 - y) \log(1 - p)\right)
```

Trong số đó $y$为真实标签(0 hoặc 1),$p$为预测概率――

$-\log(p)$Tại sao có hiệu quả: thực tế 标签为 1 预测 $p = 0.99$时, mất mát vì $-\log(0.99) = 0.01$;预测 $p = 0.01$时, mất mát vì $-\log(0.01) = 4.6$Sự khác biệt 460x này là lý do chính đáng: nó nghiêm khắc trừng phạt sự dự đoán sai lầm về tự tin, và sự dự đoán chính xác về tự tin hầu như không bị trừng phạt.

梯度 cũng biểu hiện các quy tắc tương tự:

```math
\frac{\partial \text{BCE}}{\partial p} = -\frac{y}{p} + \frac{1-y}{1-p}
```

Khi đó$y = 1$且 $p$接近零时,梯度为 $-1/p$, xu hướng tiêu cực không có kết thúc.$p$接近 1 时梯度很小,因为已经正确,无需修改.

**类别交叉熵（Categorical Cross-Entropy，CCE）：**

Sử dụng mục tiêu sử dụng mã độc lập (One-Hot Encoding) của nhiều loại nhiệm vụ.

```math
\text{CCE} = -\sum_i y_i \log(p_i)
```

Chỉ có những người đóng góp thiệt hại, vì những người khác$y_i$                                                                                                                                                                                                                                                              $-\log(0.1) = 2.3$; n định tỷ lệ 0,9 时, mất mát $-\log(0.9) = 0.105$◊ Mô hình học tập sẽ tập trung chất lượng xác suất vào câu trả lời chính xác.

### MSE 为什么不适合分类(Tại sao MSE không được phân loại)

```mermaid
graph TD
    subgraph "分类中的 MSE"
        P1["对类别 1 预测 0.5<br/>MSE = 0.25"]
        P2["对类别 1 预测 0.9<br/>MSE = 0.01"]
        P3["对类别 1 预测 0.1<br/>MSE = 0.81"]
    end
    subgraph "分类中的交叉熵"
        C1["对类别 1 预测 0.5<br/>CE = 0.693"]
        C2["对类别 1 预测 0.9<br/>CE = 0.105"]
        C3["对类别 1 预测 0.1<br/>CE = 2.303"]
    end
    P3 -->|"MSE 梯度在<br/>饱和附近<br/>变平"| Slow["修正缓慢"]
    C3 -->|"交叉熵梯度在<br/>错误答案附近<br/>急剧增大"| Fast["修正快速"]
```

预测 gần 0 hoặc 1 时, MSE của gradience sẽ do Sigmoid 和而变平――交叉梯度能补偿$-\log$抵消 vùng bằng phẳng của Sigmoid, cung cấp độ cao ở vị trí cần thiết nhất.

### 标签平滑(Làm nhãn làm mượt)

标准独热标签表示100% 属于类 3,其他类别都是 0%──这是一个很强的断言,标签平滑会将其软化:

```math
\text{smooth\_label} = (1 - \alpha) \cdot \text{one\_hot} + \frac{\alpha}{\text{num\_classes}}
```

$\alpha = 0.1$Và có 10 个类别时, mục tiêu từ [0, 0, 1, 0, ...] 变为 [0.01, 0.01, 0.91, 0.01, ...], mô hình dựa trên 0.91 chứ không phải 1.0 như mục tiêu.

Nó vì vậy hiệu quả, bởi vì nếu mô hình muốn thông qua Softmax 精确输出 1.0,就必须将 Logit 推向无穷大――这会导致过度自信、损害泛化,并使 mô hình khó đối phó với phân bố偏移, Distribution Shift (Distriribution Shift) ⋅标签平滑将目标上限设为0.9$\alpha = 0.1$时), để Logit 保持在合理范围──GPT 和大多数现代模型都使用标签平滑或等效方法──

### Đối với lỗ (Contrastive Loss)

Không có nhãn, không có loại, chỉ có thành đối với nhập, cũng như một câu hỏi: chúng giống nhau hay khác nhau?

**SimCLR 风格的对比损失（NT-Xent / InfoNCE）：**

取一张图像, tạo hai hình ảnh tăng cường (剪剪,旋转,颜色动) ⋅ chúng tạo thành mẫu thực đối với cặp dương (), nên có các bản嵌 tương tự.

```math
L = -\log \frac{\exp(\text{sim}(z_i, z_j) / \tau)}{\sum_k \exp(\text{sim}(z_i, z_k) / \tau)}
```

Trong số đó $\text{sim}()$为余弦相似度 ((Sự giống nhau của họ))$z_i$和 $z_j$Đối với thực tế đối với tất cả các tiêu cực đối với các tiêu chí;$\tau$(温度, nhiệt độ) kiểm soát phân bố có nhiều cột── nhiệt độ càng thấp, tiêu chuẩn càng khó, phân chia càng mạnh──

 Thực tế số giá trị: khối lượng lớn là 256, nghĩa là mỗi mẫu thực đối với có 255 个负样本.$\tau = 0.07$(SimCLR 默认值) ◊ Khá lỗ trông giống như thực hiện tương tự Softmax, mong muốn mô hình thực sự tương tự đối với tương tự trong tất cả 256 tùy chọn ◊

**三元组损失（Triplet Loss）：**

接收三个输入:点(Anchor) 、正样本(同类) 、负样本(异类) 。

```math
L = \max\left(0, d(\text{anchor}, \text{positive}) - d(\text{anchor}, \text{negative}) + \text{margin}\right)
```

间隔(Margin, thường là 0.2-1.0) Cần phải thực hiện các mẫu tiêu cực từ khoảng cách ít nhất là khoảng cách với một số lượng nhất định.

### 焦点损失 (đối đa)

Sử dụng tập hợp dữ liệu không cân bằng.

```math
\text{FL} = -\alpha (1 - p_t)^\gamma \log(p_t)
```

Trong số đó $p_t$Vì thực sự loại dự đoán tỷ lệ,$\gamma$控制聚焦程度──$\gamma = 0$时就是标准交叉──$\gamma = 2$(默认值)时:

- 简单样本($p_t = 0.9$): trọng lượng $= (0.1)^2 = 0.01$, thực tế bị bỏ qua.
- 困难样本$p_t = 0.1$): trọng lượng $= (0.9)^2 = 0.81$, giữ được tín hiệu độ đầy đủ.

Lin 等人 cho rằng kiểm tra mục tiêu đề xuất mất tập trung, trong đó 99% khu vực ứng cử là nền tảng (không có mất tập trung, mô hình sẽ bị ngập trong mô hình nền tảng đơn giản, luôn luôn học không kiểm tra vật thể.

### 损失函数决策树(Loss Function Decision Tree)

```mermaid
flowchart TD
    Start["你的任务是什么？"] --> Reg{"回归？"}
    Start --> Cls{"分类？"}
    Start --> Emb{"学习嵌入？"}

    Reg -->|"是"| Outliers{"对离群值敏感？"}
    Outliers -->|"是，惩罚离群值"| MSE["使用 MSE"]
    Outliers -->|"否，对离群值稳健"| MAE["使用平均绝对误差（MAE）/ Huber"]

    Cls -->|"二元"| BCE["使用二元交叉熵"]
    Cls -->|"多分类"| CCE["使用类别交叉熵"]
    Cls -->|"不平衡"| FL["使用焦点损失"]
    CCE -->|"过度自信？"| LS["添加标签平滑"]

    Emb -->|"成对数据"| CL["使用对比损失"]
    Emb -->|"有三元组"| TL["使用三元组损失"]
    Emb -->|"大批量自监督"| NCE["使用 InfoNCE"]
```

### 损失曲面(Lạc cảnh quan)

```mermaid
graph LR
    subgraph "损失曲面的形状"
        MSE_S["MSE<br/>平滑抛物线<br/>单一最小值<br/>易于优化"]
        CE_S["交叉熵<br/>错误答案附近陡峭<br/>正确答案附近平坦<br/>在需要处提供强梯度"]
        CL_S["对比损失<br/>多个局部最小值<br/>依赖批次组成<br/>温度控制尖锐程度"]
    end
    MSE_S -->|"最适合"| Reg2["回归"]
    CE_S -->|"最适合"| Cls2["分类"]
    CL_S -->|"最适合"| Emb2["表示学习"]
```

```figure
cross-entropy-loss
```

## 动手实现(Construit It)

### 步骤 1:MSE 及其梯度(Stage 1: MSE và Gradient của nó)

```python
def mse(predictions, targets):
    n = len(predictions)
    total = 0.0
    for p, t in zip(predictions, targets):
        total += (p - t) ** 2
    return total / n

def mse_gradient(predictions, targets):
    n = len(predictions)
    grads = []
    for p, t in zip(predictions, targets):
        grads.append(2.0 * (p - t) / n)
    return grads
```

### 步骤 2: 二元交叉(Step 2: Binary Cross-Entropy)

log(0) 确实是一个问题―― Nếu mô hình dự đoán cho mô hình thực là 0,$\log(0) = -\infty$❖ cắt cắt có thể ngăn ngừa tình huống này.

```python
import math

def binary_cross_entropy(predictions, targets, eps=1e-15):
    n = len(predictions)
    total = 0.0
    for p, t in zip(predictions, targets):
        p_clipped = max(eps, min(1 - eps, p))
        total += -(t * math.log(p_clipped) + (1 - t) * math.log(1 - p_clipped))
    return total / n

def bce_gradient(predictions, targets, eps=1e-15):
    grads = []
    for p, t in zip(predictions, targets):
        p_clipped = max(eps, min(1 - eps, p))
        grads.append(-(t / p_clipped) + (1 - t) / (1 - p_clipped))
    return grads
```

### 步骤 3:结合 Softmax 的类别交叉(Bước 3: Cross-Entropy phân loại với Softmax)

Softmax sẽ chuyển Logit gốc thành xác suất, sau đó chúng ta giao dịch tính toán với các mục tiêu độc lập.

```python
def softmax(logits):
    max_val = max(logits)
    exps = [math.exp(x - max_val) for x in logits]
    total = sum(exps)
    return [e / total for e in exps]

def categorical_cross_entropy(logits, target_index, eps=1e-15):
    probs = softmax(logits)
    p = max(eps, probs[target_index])
    return -math.log(p)

def cce_gradient(logits, target_index):
    probs = softmax(logits)
    grads = list(probs)
    grads[target_index] -= 1.0
    return grads
```

Softmax 加交叉的梯度可以漂亮地化简简化:真实类别为(预测概率 - 1), 其余类别为(预测概率) ⋅

### 步骤 4:标签平滑(Step 4: Đơn vị nhãn)

```python
def label_smoothed_cce(logits, target_index, num_classes, alpha=0.1, eps=1e-15):
    probs = softmax(logits)
    loss = 0.0
    for i in range(num_classes):
        if i == target_index:
            smooth_target = 1.0 - alpha + alpha / num_classes
        else:
            smooth_target = alpha / num_classes
        p = max(eps, probs[i])
        loss += -smooth_target * math.log(p)
    return loss
```

### 步骤 5:对比损失,简化版 InfoNCE(Step 5: Khối thấu (Nhiều đơn giản InfoNCE))

```python
def cosine_similarity(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    norm_a = math.sqrt(sum(x * x for x in a))
    norm_b = math.sqrt(sum(x * x for x in b))
    if norm_a < 1e-10 or norm_b < 1e-10:
        return 0.0
    return dot / (norm_a * norm_b)

def contrastive_loss(anchor, positive, negatives, temperature=0.07):
    sim_pos = cosine_similarity(anchor, positive) / temperature
    sim_negs = [cosine_similarity(anchor, neg) / temperature for neg in negatives]

    max_sim = max(sim_pos, max(sim_negs)) if sim_negs else sim_pos
    exp_pos = math.exp(sim_pos - max_sim)
    exp_negs = [math.exp(s - max_sim) for s in sim_negs]
    total_exp = exp_pos + sum(exp_negs)

    return -math.log(max(1e-15, exp_pos / total_exp))
```

### 步骤 6: MSE trong phân loại 与交叉对比(Step 6: MSE vs Cross-Entropy về phân loại)

分别使用两种损失函数训练第04 课的同一网络(圆形数据集),观察交叉如何更快收──

```python
import random

def sigmoid(x):
    x = max(-500, min(500, x))
    return 1.0 / (1.0 + math.exp(-x))

def make_circle_data(n=200, seed=42):
    random.seed(seed)
    data = []
    for _ in range(n):
        x = random.uniform(-2, 2)
        y = random.uniform(-2, 2)
        label = 1.0 if x * x + y * y < 1.5 else 0.0
        data.append(([x, y], label))
    return data


class LossComparisonNetwork:
    def __init__(self, loss_type="bce", hidden_size=8, lr=0.1):
        random.seed(0)
        self.loss_type = loss_type
        self.lr = lr
        self.hidden_size = hidden_size

        self.w1 = [[random.gauss(0, 0.5) for _ in range(2)] for _ in range(hidden_size)]
        self.b1 = [0.0] * hidden_size
        self.w2 = [random.gauss(0, 0.5) for _ in range(hidden_size)]
        self.b2 = 0.0

    def forward(self, x):
        self.x = x
        self.z1 = []
        self.h = []
        for i in range(self.hidden_size):
            z = self.w1[i][0] * x[0] + self.w1[i][1] * x[1] + self.b1[i]
            self.z1.append(z)
            self.h.append(max(0.0, z))

        self.z2 = sum(self.w2[i] * self.h[i] for i in range(self.hidden_size)) + self.b2
        self.out = sigmoid(self.z2)
        return self.out

    def backward(self, target):
        if self.loss_type == "mse":
            d_loss = 2.0 * (self.out - target)
        else:
            eps = 1e-15
            p = max(eps, min(1 - eps, self.out))
            d_loss = -(target / p) + (1 - target) / (1 - p)

        d_sigmoid = self.out * (1 - self.out)
        d_out = d_loss * d_sigmoid

        for i in range(self.hidden_size):
            d_relu = 1.0 if self.z1[i] > 0 else 0.0
            d_h = d_out * self.w2[i] * d_relu
            self.w2[i] -= self.lr * d_out * self.h[i]
            for j in range(2):
                self.w1[i][j] -= self.lr * d_h * self.x[j]
            self.b1[i] -= self.lr * d_h
        self.b2 -= self.lr * d_out

    def compute_loss(self, pred, target):
        if self.loss_type == "mse":
            return (pred - target) ** 2
        else:
            eps = 1e-15
            p = max(eps, min(1 - eps, pred))
            return -(target * math.log(p) + (1 - target) * math.log(1 - p))

    def train(self, data, epochs=200):
        losses = []
        for epoch in range(epochs):
            total_loss = 0.0
            correct = 0
            for x, y in data:
                pred = self.forward(x)
                self.backward(y)
                total_loss += self.compute_loss(pred, y)
                if (pred >= 0.5) == (y >= 0.5):
                    correct += 1
            avg_loss = total_loss / len(data)
            accuracy = correct / len(data) * 100
            losses.append((avg_loss, accuracy))
            if epoch % 50 == 0 or epoch == epochs - 1:
                print(f"    Epoch {epoch:3d}: loss={avg_loss:.4f}, accuracy={accuracy:.1f}%")
        return losses
```

## 实际应用( Sử dụng nó)

PyTorch  cung cấp toàn bộ các hàm mất tiêu chuẩn, và cài đặt số giá trị ổn định xử lý:

```python
import torch
import torch.nn as nn
import torch.nn.functional as F

predictions = torch.tensor([0.9, 0.1, 0.7], requires_grad=True)
targets = torch.tensor([1.0, 0.0, 1.0])

mse_loss = F.mse_loss(predictions, targets)
bce_loss = F.binary_cross_entropy(predictions, targets)

logits = torch.randn(4, 10)
labels = torch.tensor([3, 7, 1, 9])
ce_loss = F.cross_entropy(logits, labels)
ce_smooth = F.cross_entropy(logits, labels, label_smoothing=0.1)
```

Sử dụng `F.cross_entropy`, thay vì `F.nll_loss`加手动 Softmax── nó sẽ đối với số Softmax với số âm tương tự然                                                                                                                                                                                                                                                     

Đối với học tập, hầu hết các nhóm sử dụng tự xác định thực hiện hoặc`lightly``pytorch-metric-learning`等库──核心循环始终相同: tính toán thành đối với tương tự, đối với mô hình âm tính cấu trúc Softmax, tiếp tục tiến hành truyền ngược.

## 交付成果(Ship It)

本课产 出:
- `outputs/prompt-loss-function-selector.md`: chọn合适损失函数的可复用提示词
- `outputs/prompt-loss-debugger.md`: mất đường cong bất thường sử dụng lời chỉ định

## 练习(Các bài tập)

1. 实现 Huber 损失(平滑 L1 损失,Smooth L1 Loss),小误差时使用MSE,大误差时使用MAE。为5%的训练目标加入随机噪音(离群值),分别使用MSE 和 Huber 训练预测$y = \sin(x)$của mạng quay lại, so sánh cuối cùng

2. Đối với các loại 2, phân loại tập luyện vòng lặp thêm điểm mất.$\gamma = 2$(các nhóm nhỏ)

3. 实现带带半困难负面样本挖掘(半难负面采矿) của 3元组损失――生成 5 个类别的二维嵌入数据――对每点,找到仍远于正面样本的最困难负面样本 ((半困难),与随机选择三元组的收收收情况比较――

4. 运行 MSE với交叉 đối với, và theo dõi từng tầng độ độ trong đào tạo vẽ mỗi vòng trung bình thang độ số, xác minh mô hình nhất không xác định trong các vòng đầu,交叉 tạo ra thang độ lớn hơn

5. 实现 KL 散度(KL Divergence) mất mát,验证真实分布为独热分布时,最小化 $\mathrm{KL}(\text{true} \Vert \text{predicted})$Với giao giao tạo ra cùng một độ. Sau đó thử mềm mục tiêu (如知识蒸,Knowledge Distillation),

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 损失函数（Loss Function） | “模型错得多远” | 将预测与目标映射为标量的可微函数，由优化器最小化 |
| 均方误差（MSE） | “平方误差的平均值” | 预测与目标之差的平方均值，以二次方惩罚大误差 |
| 交叉熵（Cross-Entropy） | “分类损失” | 使用 $-\log(p)$ 衡量预测概率分布与真实分布的差异 |
| 二元交叉熵（Binary Cross-Entropy） | “BCE” | 用于两个类别的交叉熵：$-(y \log(p) + (1-y) \log(1-p))$ |
| 标签平滑（Label Smoothing） | “软化目标” | 将硬 0/1 目标替换为软数值（如 0.1/0.9），防止过度自信并改善泛化 |
| 对比损失（Contrastive Loss） | “拉近、推远” | 让嵌入空间中的相似样本对靠近、不相似样本对远离，以此学习表示的损失 |
| 信息噪声对比估计（InfoNCE） | “CLIP/SimCLR 的损失” | 对相似度分数计算归一化温度缩放交叉熵，将对比学习视为分类 |
| 焦点损失（Focal Loss） | “解决数据不平衡” | 用 $(1-p_t)^\gamma$ 加权交叉熵，降低简单样本权重并聚焦困难样本 |
| 三元组损失（Triplet Loss） | “锚点、正样本、负样本” | 在嵌入空间中，让锚点到正样本的距离至少比到负样本小一个间隔 |
| 温度（Temperature） | “尖锐度旋钮” | Logit/相似度的标量除数，控制所得分布的尖锐程度，越低越尖锐 |

## 延伸阅读(Vì tiếp tục đọc)

- Lin 等,密集目标检测的焦点损失(Focal Loss for Dense Object Detection)(2017): đề xuất焦点损失, xử lý目标检测(RetinaNet) trong极端类别不平衡
- Chen 等,视觉表示对比学习的简单框架 (Một khuôn khổ đơn giản cho học tương phản của các đại diện thị giác)
- Szegedy 等,重新思考 Inception 架构(Rethinking the Inception Architecture) (2016): đề xuất标签平滑 this正则化技术, hiện đã trở thành tiêu chuẩn cấu hình của hầu hết các mô hình lớn
- Hinton 等,蒸神经网络中的知识 (Distilling the Knowledge in a Neural Network) (2015): sử dụng软目标和 KL 散度 để tiến hành kiến thức蒸, là nền tảng của mô hình nén
