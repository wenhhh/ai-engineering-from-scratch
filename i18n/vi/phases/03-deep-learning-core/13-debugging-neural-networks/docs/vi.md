# 神经网络调试(Debugging mạng thần kinh)

> Bạn đã có một số kết quả tốt, kết quả tốt, kết quả tốt. Số này là sai, nhưng không có bất kỳ sự sụp đổ nào.

**Type:** Build
**Languages:** Python, PyTorch
**Prerequisites:** 阶段 03 第 01–10 课（尤其是反向传播（Backpropagation）、损失函数（Loss Functions）和优化器（Optimizers））
**Time:** 约 90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Sử dụng hệ thống hóa điều tra chiến lược chẩn đoán các lỗi mạng thần kinh thường xuyên, bao gồm NaN 损失、平坦的损失曲线、过拟合(Overfitting) và振荡(Oscillation)
- 运用单批次过拟合(Overfit One Batch) 技术,验证模型架构和训练循环是否正确
- 检查梯度幅值 (Tầm độ)  kích hoạt phân phối (Tầm độ)  kích hoạt phân phối (Tầm độ)  và trọng lượng (Tầm độ)  Định luật trọng lượng (Tầm độ), nhận thức về sự biến mất và sự bùng nổ của độ
-  cấu trúc bao gồm các dòng chảy dữ liệu, cấu trúc mô hình, hàm mất tích, tối ưu hóa và tỷ lệ học vấn

## 问题(Vấn đề)

传统软件出错时会崩:空指针抛出异常,类型不匹配在编译时就失败,差一错误(Off-by-One Error) sẽ tạo ra một lỗi xuất phát rõ ràng.

Mạng thần kinh sẽ không cho bạn sự tiện lợi như vậy.

Tuy nhiên, mô hình đang có lỗi không có âm thanh: học đường ngắn, tiếng ồn nhớ, hoặc nhận được không sử dụng ở địa phương cực nhỏ giá trị (Local Minimum) ⋅ Google nghiên cứu ước tính, 60~70% thời gian thử nghiệm máy học có thể bị mất trong loại lỗi này nhưng làm giảm chất lượng mô hình                                                                                                                                                                                                                          

模型能否正常工作,往往差一行放错位置的代码:漏掉一个 `zero_grad()`、转置错一个维度,或把学习率设错 10倍──经典文章神经网络训练配方(Recipe for Training Neural Networks,2019) 开篇就指出:  网络神经中最常见的错误,是不会导致崩的错误──

Bài học này dạy cho bạn tìm ra những sai lầm này.

## 概念(The Concept)

### 调试思维(The Debugging Mindset)

Đừng dựa vào bản in vài dòng xuất phát sau đó cầu nguyện để tự giải quyết vấn đề.

黄金法则:**从简单情况开始，每次只增加一部分复杂性，并独立验证每一部分。**

```mermaid
flowchart TD
    A["损失不下降"] --> B{"检查学习率"}
    B -->|"过高"| C["损失振荡或爆炸"]
    B -->|"过低"| D["损失几乎不变"]
    B -->|"合理"| E{"检查梯度"}
    E -->|"全为零"| F["ReLU 死亡或梯度消失"]
    E -->|"NaN/Inf"| G["梯度爆炸"]
    E -->|"正常"| H{"检查数据流水线"}
    H -->|"标签被打乱"| I["准确率等同随机猜测"]
    H -->|"预处理错误"| J["模型学习噪声"]
    H -->|"数据正常"| K{"检查架构"}
    K -->|"过小"| L["欠拟合"]
    K -->|"过深"| M["优化困难"]
```

### 症状 1:损失不下降(Symptom 1: Lối mất không giảm)

Đây là vấn đề phổ biến nhất. Chuyển tập đang diễn ra, một vòng lặp của thời đại đã qua, mất mát vẫn giữ bình thường hoặc mạnh mẽ.

**学习率不正确（Wrong Learning Rate）。**过高时,损失会振荡或跳到NaN;过低时,损失下降太慢,看起来像是没有变化. 过高时,损失会振荡或跳到NaN;过低时,损失会下降太慢,看起来像是没有变化. 过高时,损失会振荡或跳到NaN. 过低时,损失会下降太慢,看起来像是没有变化. 过高时,看起来像是没有变化. 过高时,看起来像是没有变化. 过高时,看起来太慢,看起来太慢,看起来太慢. 过低时,看起来太慢,看起来太慢,看起来太慢,看起来太慢. 过高时,看起来太慢,看起来太慢,看起来太慢,看起来太慢,看起来太慢,看起来太慢,看起来太慢,看起来太慢,看起来太慢,看起来太慢,看起来太慢,看起来太慢,看起来太慢,看起来太慢,看起来太慢,看起来太慢,看起来太慢,看看看太慢,看太慢,看看太慢,看看太慢,看看太慢,看看太慢,看看看太慢,看看太慢,看看太慢,看看太慢,看看看太慢,看看太慢,看看看太慢,看看看太慢,看看看太慢,看看看看太慢,看看看看太慢,看看看太慢,看看看看看看太慢,看看看太慢,看看看太慢,看看看看看太慢,看看看看看看看看太慢,看看看看看太慢,看看看看看看看太慢,看看看看看看看看看看看看看看看看看看太慢,看看看看看太慢,看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看

**ReLU 死亡（Dead ReLUs）。**Nếu các Neuron ReLU nhận được một đầu vào tiêu cực lớn, đầu ra và thang độ của nó là 0, sau đó nó không hoạt động nữa. Nếu các Neuron chết đủ nhiều, mạng sẽ không thể học được.

**梯度消失（Vanishing Gradients）。**Trong mạng sâu của chức năng kích hoạt sigmoid hoặc tanh, gradient trong ngược chiều truyền thông khi hội nghị chỉ số cấp nhỏ hơn. Đến tầng một, gradient đã gần 0, tầng trước便停止学习.

**梯度爆炸（Exploding Gradients）。**Trong khi đó, các phương pháp làm giảm độ nồng độ của các hệ thống RNS (RNS) và các mạng lưới sâu có thể được sử dụng để cắt giảm độ nồng độ.`torch.nn.utils.clip_grad_norm_`(■ giảm tỷ lệ học tập, hoặc gia tăng sự tập trung.

### 症状 2: mất mát giảm, nhưng mô hình biểu hiện差(Symptom 2: Loss giảm nhưng mô hình xấu)

Lỗ hổng giảm, tỷ lệ độ chính xác tập luyện đạt 99%, nhưng tỷ lệ độ chính xác thử nghiệm chỉ 55%.

**过拟合（Overfitting）。**模型记住训练数据,而没有学到模式――差距 training loss与验证损失随时间扩大――修复方法:增加数据、使用随机失活(Dropout)、权重衰减(Trong trọng lượng giảm)、早停止(Early Stopping) 和数据增强(Data Augmentation)。

**数据泄漏（Data Leakage）。**测试数据泄漏进入训练过程,准确率高可疑――常见原因包括: phân chia trước打乱数据、使用完整数据集的统计量进行预处理,以及不同分区出现重复样本──修复方法:先划分,再预处理,并检查重复样本──

**标签错误（Label Errors）。**大多数真实数据集中有510%的标签是错误的(Northcutt等,2021,测试集中的普遍标签错误(Pervasive Label Errors in Test Sets)),模型会学到这些噪音──修复方法:使用置信学习(Confident Learning)查找并修改错标样本,或使用损失截断(Loss Truncation)忽略高损失样本──

### 症状 3: mất tích xuất hiện NaN hoặc Inf(Symptom 3: NaN hoặc Inf trong mất mát)

 mất giá trị biến thành `nan`Hoặc`inf`, tập luyện là không thể tiếp tục.

**学习率过高（Learning Rate Too High）。**梯度更新越过目标太远, dẫn đến sự bùng nổ trọng lượng.

**log(0) 或对负数取对数（log(negative)）。**交叉损失会计算 `log(p)`Nếu tỷ lệ xuất hiện của mô hình đúng là 0 hoặc là âm, đối với số lượng tính toán sẽ bị mất kiểm soát.`[eps, 1-eps]`, trong số đó `eps=1e-7`

**除零（Division by Zero）。**批归归化需要除以标准差──一个值全部相同的批次,其 std=0──修复方法:在分母上加 epsilon(PyTorch 默认这样做,但自定义实现未必如此)

**数值溢出（Numerical Overflow）。**Sẽ có giá trị kích hoạt lớn.`exp()`Để có được Inf,Softmax  đặc biệt dễ gặp tình huống này.

### 技术 1:梯度检查(Technique 1: kiểm tra cấp độ)

将解析梯度 (Analytical Gradients, từ ngược chiều传播) với số giá trị gradients (Numeral Gradients, từ giới hạn差分)

参数 `w`∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆

```math
\text{grad\_numerical} = \frac{\text{loss}(w + \text{eps}) - \text{loss}(w - \text{eps})}{2 \cdot \text{eps}}
```

Một致性指标 ((相对差异,Relative Difference):

```math
\text{rel\_diff} = \frac{\lvert \text{grad\_analytical} - \text{grad\_numerical} \rvert}{\max(\lvert \text{grad\_analytical} \rvert, \lvert \text{grad\_numerical} \rvert, 10^{-8})}
```

Nếu `rel_diff < 1e-5`,则结果正确; nếu `rel_diff > 1e-3`, thì gần như có thể chắc chắn có lỗi.

```mermaid
flowchart LR
    A["参数 w"] --> B["w + eps"]
    A --> C["w - eps"]
    B --> D["前向传播"]
    C --> E["前向传播"]
    D --> F["loss+"]
    E --> G["loss-"]
    F --> H["(loss+ - loss-) / 2eps"]
    G --> H
    H --> I["与反向传播梯度比较"]
```

### 技术 2:激活统计(Technique 2: Thống kê kích hoạt)

Trong thời gian tập luyện, sau mỗi giai đoạn giám sát, giá trị hoạt động trung bình và tiêu chuẩn khác nhau.

| 健康指标（Health Indicator） | 均值（Mean） | 标准差（Std） | 诊断（Diagnosis） |
|-----------------|------|-----|-----------|
| 健康（Healthy） | ~0 | ~1 | 网络正常学习 |
| 饱和（Saturated） | >>0 或 <<0 | ~0 | 激活值停留在极端值 |
| 死亡（Dead） | 0 | 0 | 神经元死亡（全为零） |
| 爆炸（Exploding） | >>10 | >>10 | 激活值无界增长 |

### 技术 3:梯度流可视化(Technique 3: Giao diện lưu lượng cấp độ)

Ưu điểm giá trị độ cao trung bình của mỗi tầng. Trong mạng lưới sức khỏe, giá trị độ cao của mỗi tầng nên gần nhau. Nếu độ cao của tầng trước nhỏ hơn 1000 lần so với tầng sau, thì có độ biến mất.

```mermaid
graph LR
    subgraph "健康的梯度流（Healthy Gradient Flow）"
        L1["第 1 层<br/>梯度: 0.05"] --- L2["第 2 层<br/>梯度: 0.04"] --- L3["第 3 层<br/>梯度: 0.06"] --- L4["第 4 层<br/>梯度: 0.05"]
    end
```

```mermaid
graph LR
    subgraph "消失的梯度流（Vanishing Gradient Flow）"
        V1["第 1 层<br/>梯度: 0.0001"] --- V2["第 2 层<br/>梯度: 0.003"] --- V3["第 3 层<br/>梯度: 0.02"] --- V4["第 4 层<br/>梯度: 0.08"]
    end
```

### 技术 4:单批次过拟合测试(Technique 4: Thử nghiệm Overfit-One-Batch)

Đây là một trong những kỹ thuật điều tra quan trọng nhất trong học sâu.

取一个小批次(832个样本), trên đó tập luyện 100 lần以上代。 mất mát nên gần như không, tỷ lệ luyện tập chính xác nên đạt 100%──否则, mô hình hoặc vòng tập luyện có lỗi cơ bản, đừng tiếp tục thực hiện tập luyện hoàn chỉnh──

Các bài kiểm tra có thể tìm thấy:
- Có hàm mất tích vấn đề
- Có vấn đề phản hướng truyền thông
- 架构过小, không thể hiển thị dữ liệu
- 优化器没有关联模型参数
- Số liệu và nhãn

Cần chỉ 30 giây để thực hiện bài kiểm tra này, nhưng có thể tiết kiệm được vài giờ cho thời gian kiểm tra của toàn bộ bài tập.

### 技术 5:学习率查找器(Technique 5: Tìm kiếm tỷ lệ học tập)

Leslie Smith(2017) đề xuất, trong một vòng tiếp theo sẽ có tỷ lệ học từ rất nhỏ ((1e-7) quét đến rất lớn ((10), đồng thời ghi lại lỗ hổng― vẽ lỗ hổng và đường cong của tỷ lệ học ổng― tỷ lệ học tốt nhất khoảng 10 lần so với lỗ hổng bắt đầu giảm tỷ lệ học nhanh nhất

```mermaid
graph TD
    subgraph "学习率查找器曲线（LR Finder Plot）"
        direction LR
        A["1e-7: loss=2.3"] --> B["1e-5: loss=2.3"]
        B --> C["1e-3: loss=1.8"]
        C --> D["1e-2: loss=0.9 -- 下降最陡"]
        D --> E["1e-1: loss=0.5"]
        E --> F["1.0: loss=NaN -- 过高"]
    end
```

Trong trường hợp này, tỷ lệ học tốt nhất là khoảng 1e-3, tức là một vị trí ở một cấp số trước điểm giảm cao nhất.

### 常见 PyTorch 错误(Thếch PyTorch phổ biến)

Sau đây là những lỗi đã tiêu tốn thời gian thử nghiệm tích lũy lớn nhất của PyTorch 社区:

| 错误（Bug） | 症状（Symptom） | 修复方法（Fix） |
|-----|---------|-----|
| 忘记 `optimizer.zero_grad()` | 梯度跨批次累积，损失振荡 | 在 `loss.backward()` 之前添加 `optimizer.zero_grad()` |
| 测试时忘记 `model.eval()` | 随机失活和批归一化的行为不同，不同运行之间的测试准确率发生变化 | 添加 `model.eval()` 和 `torch.no_grad()` |
| 张量形状错误 | 静默广播产生错误结果，却不报错 | 调试时在每次操作之后打印形状 |
| CPU/GPU 不匹配 | `RuntimeError: expected CUDA tensor` | 对模型和数据都调用 `.to(device)` |
| 没有分离张量 | 计算图不断增长，导致内存不足（OOM） | 使用 `.detach()` 或 `with torch.no_grad()` |
| 原地操作破坏自动求导 | `RuntimeError: modified by in-place operation` | 将 `x += 1` 替换为 `x = x + 1` |
| 数据未归一化 | 损失停留在随机猜测水平 | 将输入归一化到 mean=0、std=1 |
| 标签的数据类型错误 | 交叉熵要求 `Long`，却收到 `Float` | 转换标签类型：`labels.long()` |

### 调试总表(The Master Debugging Table)

| 症状（Symptom） | 可能原因（Likely Cause） | 首先尝试（First Thing to Try） |
|---------|-------------|-------------------|
| 损失停留在 -log(1/num_classes) | 模型预测均匀分布 | 检查数据流水线，确认标签与输入匹配 |
| 几步之后损失变成 NaN | 学习率过高 | 将学习率降至原来的 1/10 |
| 损失立即变成 NaN | log(0) 或除零 | 在对数或除法操作中加入 epsilon |
| 损失剧烈振荡 | 学习率过高或批大小过小 | 降低学习率，增大批大小 |
| 损失先下降，随后进入平台期 | 对微调阶段而言学习率过高 | 加入学习率调度（余弦或阶梯衰减） |
| 训练准确率高，测试准确率低 | 过拟合 | 添加随机失活、权重衰减和更多数据 |
| 训练准确率 = 测试准确率 = 随机猜测水平 | 模型什么都没学到 | 运行单批次过拟合测试 |
| 训练准确率 = 测试准确率，但两者都低 | 欠拟合 | 使用更大的模型、更多层或更多特征 |
| 梯度全为零 | ReLU 死亡或计算图被分离 | 改用 LeakyReLU，检查 `.requires_grad` |
| 训练期间内存不足 | 批次过大或计算图未释放 | 减小批大小，评估时使用 `torch.no_grad()` |

```figure
learning-curves
```

## 动手构建(Xây dựng nó)

Xây dựng một công cụ chẩn đoán của đường cong tích cực giám sát, độ và mất mát. Bạn sẽ cố tình phá vỡ mạng, và sử dụng công cụ chẩn đoán mỗi vấn đề.

### 步骤 1: NetworkDebugger 类(Step 1: Các lớp NetworkDebugger)

Thông qua các hook, ghi lại từng tầng hoạt động và độ phân tích.

```python
import torch
import torch.nn as nn
import math


class NetworkDebugger:
    def __init__(self, model):
        self.model = model
        self.activation_stats = {}
        self.gradient_stats = {}
        self.loss_history = []
        self.lr_losses = []
        self.hooks = []
        self._register_hooks()

    def _register_hooks(self):
        for name, module in self.model.named_modules():
            if isinstance(module, (nn.Linear, nn.Conv2d, nn.ReLU, nn.LeakyReLU)):
                hook = module.register_forward_hook(self._make_activation_hook(name))
                self.hooks.append(hook)
                hook = module.register_full_backward_hook(self._make_gradient_hook(name))
                self.hooks.append(hook)

    def _make_activation_hook(self, name):
        def hook(module, input, output):
            with torch.no_grad():
                out = output.detach().float()
                self.activation_stats[name] = {
                    "mean": out.mean().item(),
                    "std": out.std().item(),
                    "fraction_zero": (out == 0).float().mean().item(),
                    "min": out.min().item(),
                    "max": out.max().item(),
                }
        return hook

    def _make_gradient_hook(self, name):
        def hook(module, grad_input, grad_output):
            if grad_output[0] is not None:
                with torch.no_grad():
                    grad = grad_output[0].detach().float()
                    self.gradient_stats[name] = {
                        "mean": grad.mean().item(),
                        "std": grad.std().item(),
                        "abs_mean": grad.abs().mean().item(),
                        "max": grad.abs().max().item(),
                    }
        return hook

    def record_loss(self, loss_value):
        self.loss_history.append(loss_value)

    def check_loss_health(self):
        if len(self.loss_history) < 2:
            return "NOT_ENOUGH_DATA"
        recent = self.loss_history[-10:]
        if any(math.isnan(v) or math.isinf(v) for v in recent):
            return "NAN_OR_INF"
        if len(self.loss_history) >= 20:
            first_half = sum(self.loss_history[:10]) / 10
            second_half = sum(self.loss_history[-10:]) / 10
            if second_half >= first_half * 0.99:
                return "NOT_DECREASING"
        if len(recent) >= 5:
            diffs = [recent[i+1] - recent[i] for i in range(len(recent)-1)]
            if max(diffs) - min(diffs) > 2 * abs(sum(diffs) / len(diffs)):
                return "OSCILLATING"
        return "HEALTHY"

    def check_activations(self):
        issues = []
        for name, stats in self.activation_stats.items():
            if stats["fraction_zero"] > 0.5:
                issues.append(f"DEAD_NEURONS: {name} has {stats['fraction_zero']:.0%} zero activations")
            if abs(stats["mean"]) > 10:
                issues.append(f"EXPLODING_ACTIVATIONS: {name} mean={stats['mean']:.2f}")
            if stats["std"] < 1e-6:
                issues.append(f"COLLAPSED_ACTIVATIONS: {name} std={stats['std']:.2e}")
        return issues if issues else ["HEALTHY"]

    def check_gradients(self):
        issues = []
        grad_magnitudes = []
        for name, stats in self.gradient_stats.items():
            grad_magnitudes.append((name, stats["abs_mean"]))
            if stats["abs_mean"] < 1e-7:
                issues.append(f"VANISHING_GRADIENT: {name} abs_mean={stats['abs_mean']:.2e}")
            if stats["abs_mean"] > 100:
                issues.append(f"EXPLODING_GRADIENT: {name} abs_mean={stats['abs_mean']:.2e}")
        if len(grad_magnitudes) >= 2:
            first_mag = grad_magnitudes[0][1]
            last_mag = grad_magnitudes[-1][1]
            if last_mag > 0 and first_mag / last_mag > 100:
                issues.append(f"GRADIENT_RATIO: first/last = {first_mag/last_mag:.0f}x (vanishing)")
        return issues if issues else ["HEALTHY"]

    def print_report(self):
        print("\n=== NETWORK DEBUGGER REPORT ===")
        print(f"\nLoss health: {self.check_loss_health()}")
        if self.loss_history:
            print(f"  Last 5 losses: {[f'{v:.4f}' for v in self.loss_history[-5:]]}")
        print("\nActivation diagnostics:")
        for item in self.check_activations():
            print(f"  {item}")
        print("\nGradient diagnostics:")
        for item in self.check_gradients():
            print(f"  {item}")
        print("\nPer-layer activation stats:")
        for name, stats in self.activation_stats.items():
            print(f"  {name}: mean={stats['mean']:.4f} std={stats['std']:.4f} zero={stats['fraction_zero']:.1%}")
        print("\nPer-layer gradient stats:")
        for name, stats in self.gradient_stats.items():
            print(f"  {name}: abs_mean={stats['abs_mean']:.2e} max={stats['max']:.2e}")

    def remove_hooks(self):
        for hook in self.hooks:
            hook.remove()
        self.hooks.clear()
```

### 步骤 2:单批次过拟合测试(Step 2: Thử nghiệm Overfit-One-Batch)

```python
def overfit_one_batch(model, x_batch, y_batch, criterion, lr=0.01, steps=200):
    optimizer = torch.optim.Adam(model.parameters(), lr=lr)
    model.train()
    print("\n=== OVERFIT ONE BATCH TEST ===")
    print(f"Batch size: {x_batch.shape[0]}, Steps: {steps}")

    for step in range(steps):
        optimizer.zero_grad()
        output = model(x_batch)
        loss = criterion(output, y_batch)
        loss.backward()
        optimizer.step()

        if step % 50 == 0 or step == steps - 1:
            with torch.no_grad():
                preds = (output > 0).float() if output.shape[-1] == 1 else output.argmax(dim=1)
                targets = y_batch if y_batch.dim() == 1 else y_batch.squeeze()
                acc = (preds.squeeze() == targets).float().mean().item()
            print(f"  Step {step:3d} | Loss: {loss.item():.6f} | Accuracy: {acc:.1%}")

    final_loss = loss.item()
    if final_loss > 0.1:
        print(f"\n  FAIL: Loss did not converge ({final_loss:.4f}). Model or training loop is broken.")
        return False
    print(f"\n  PASS: Loss converged to {final_loss:.6f}")
    return True
```

### 步骤 3:学习率查找器(Step 3: Tìm kiếm tỷ lệ học tập)

```python
def find_learning_rate(model, x_data, y_data, criterion, start_lr=1e-7, end_lr=10, steps=100):
    import copy
    original_state = copy.deepcopy(model.state_dict())
    optimizer = torch.optim.SGD(model.parameters(), lr=start_lr)
    lr_mult = (end_lr / start_lr) ** (1 / steps)

    model.train()
    results = []
    best_loss = float("inf")
    current_lr = start_lr

    print("\n=== LEARNING RATE FINDER ===")

    for step in range(steps):
        optimizer.zero_grad()
        output = model(x_data)
        loss = criterion(output, y_data)

        if math.isnan(loss.item()) or loss.item() > best_loss * 10:
            break

        best_loss = min(best_loss, loss.item())
        results.append((current_lr, loss.item()))

        loss.backward()
        optimizer.step()

        current_lr *= lr_mult
        for param_group in optimizer.param_groups:
            param_group["lr"] = current_lr

    model.load_state_dict(original_state)

    if len(results) < 10:
        print("  Could not complete LR sweep -- loss diverged too quickly")
        return results

    min_loss_idx = min(range(len(results)), key=lambda i: results[i][1])
    suggested_lr = results[max(0, min_loss_idx - 10)][0]

    print(f"  Swept {len(results)} steps from {start_lr:.0e} to {results[-1][0]:.0e}")
    print(f"  Minimum loss {results[min_loss_idx][1]:.4f} at lr={results[min_loss_idx][0]:.2e}")
    print(f"  Suggested learning rate: {suggested_lr:.2e}")

    return results
```

### 步骤 4:梯度检查器(Step 4: Gradient Checker)

```python
def _flat_to_multi_index(flat_idx, shape):
    multi_idx = []
    remaining = flat_idx
    for dim in reversed(shape):
        multi_idx.insert(0, remaining % dim)
        remaining //= dim
    return tuple(multi_idx)


def gradient_check(model, x, y, criterion, eps=1e-4):
    model.train()
    x_double = x.double()
    y_double = y.double()
    model_double = model.double()

    print("\n=== GRADIENT CHECK ===")
    overall_max_diff = 0
    checked = 0

    for name, param in model_double.named_parameters():
        if not param.requires_grad:
            continue

        layer_max_diff = 0

        model_double.zero_grad()
        output = model_double(x_double)
        loss = criterion(output, y_double)
        loss.backward()
        analytical_grad = param.grad.clone()

        num_checks = min(5, param.numel())
        for i in range(num_checks):
            idx = _flat_to_multi_index(i, param.shape)
            original = param.data[idx].item()

            param.data[idx] = original + eps
            with torch.no_grad():
                loss_plus = criterion(model_double(x_double), y_double).item()

            param.data[idx] = original - eps
            with torch.no_grad():
                loss_minus = criterion(model_double(x_double), y_double).item()

            param.data[idx] = original

            numerical = (loss_plus - loss_minus) / (2 * eps)
            analytical = analytical_grad[idx].item()

            denom = max(abs(numerical), abs(analytical), 1e-8)
            rel_diff = abs(numerical - analytical) / denom

            layer_max_diff = max(layer_max_diff, rel_diff)
            checked += 1

        overall_max_diff = max(overall_max_diff, layer_max_diff)
        status = "OK" if layer_max_diff < 1e-5 else "MISMATCH"
        print(f"  {name}: max_rel_diff={layer_max_diff:.2e} [{status}]")

    model.float()

    print(f"\n  Checked {checked} parameters")
    if overall_max_diff < 1e-5:
        print("  PASS: Gradients match (rel_diff < 1e-5)")
    elif overall_max_diff < 1e-3:
        print("  WARN: Small differences (1e-5 < rel_diff < 1e-3)")
    else:
        print("  FAIL: Gradient mismatch detected (rel_diff > 1e-3)")
    return overall_max_diff
```

### 步骤 5:故意破坏的网络(Bước 5: Mạng cố ý bị phá vỡ)

Bây giờ sẽ được sử dụng trong mạng lưới phá hủy cố ý, từng lần chẩn đoán.

```python
def demo_broken_networks():
    torch.manual_seed(42)
    x = torch.randn(64, 10)
    y = (x[:, 0] > 0).long()

    print("\n" + "=" * 60)
    print("BUG 1: Learning rate too high (lr=10)")
    print("=" * 60)
    model1 = nn.Sequential(nn.Linear(10, 32), nn.ReLU(), nn.Linear(32, 2))
    debugger1 = NetworkDebugger(model1)
    optimizer1 = torch.optim.SGD(model1.parameters(), lr=10.0)
    criterion = nn.CrossEntropyLoss()
    for step in range(20):
        optimizer1.zero_grad()
        out = model1(x)
        loss = criterion(out, y)
        debugger1.record_loss(loss.item())
        loss.backward()
        optimizer1.step()
    debugger1.print_report()
    debugger1.remove_hooks()

    print("\n" + "=" * 60)
    print("BUG 2: Dead ReLUs from bad initialization")
    print("=" * 60)
    model2 = nn.Sequential(nn.Linear(10, 32), nn.ReLU(), nn.Linear(32, 32), nn.ReLU(), nn.Linear(32, 2))
    with torch.no_grad():
        for m in model2.modules():
            if isinstance(m, nn.Linear):
                m.weight.fill_(-1.0)
                m.bias.fill_(-5.0)
    debugger2 = NetworkDebugger(model2)
    optimizer2 = torch.optim.Adam(model2.parameters(), lr=1e-3)
    for step in range(50):
        optimizer2.zero_grad()
        out = model2(x)
        loss = criterion(out, y)
        debugger2.record_loss(loss.item())
        loss.backward()
        optimizer2.step()
    debugger2.print_report()
    debugger2.remove_hooks()

    print("\n" + "=" * 60)
    print("BUG 3: Missing zero_grad (gradients accumulate)")
    print("=" * 60)
    model3 = nn.Sequential(nn.Linear(10, 32), nn.ReLU(), nn.Linear(32, 2))
    debugger3 = NetworkDebugger(model3)
    optimizer3 = torch.optim.SGD(model3.parameters(), lr=0.01)
    for step in range(50):
        out = model3(x)
        loss = criterion(out, y)
        debugger3.record_loss(loss.item())
        loss.backward()
        optimizer3.step()
    debugger3.print_report()
    debugger3.remove_hooks()

    print("\n" + "=" * 60)
    print("HEALTHY NETWORK: Correct setup for comparison")
    print("=" * 60)
    model_good = nn.Sequential(nn.Linear(10, 32), nn.ReLU(), nn.Linear(32, 2))
    debugger_good = NetworkDebugger(model_good)
    optimizer_good = torch.optim.Adam(model_good.parameters(), lr=1e-3)
    for step in range(50):
        optimizer_good.zero_grad()
        out = model_good(x)
        loss = criterion(out, y)
        debugger_good.record_loss(loss.item())
        loss.backward()
        optimizer_good.step()
    debugger_good.print_report()
    debugger_good.remove_hooks()

    print("\n" + "=" * 60)
    print("OVERFIT-ONE-BATCH TEST (healthy model)")
    print("=" * 60)
    model_test = nn.Sequential(nn.Linear(10, 32), nn.ReLU(), nn.Linear(32, 2))
    overfit_one_batch(model_test, x[:8], y[:8], criterion)

    print("\n" + "=" * 60)
    print("LEARNING RATE FINDER")
    print("=" * 60)
    model_lr = nn.Sequential(nn.Linear(10, 32), nn.ReLU(), nn.Linear(32, 2))
    find_learning_rate(model_lr, x, y, criterion)

    print("\n" + "=" * 60)
    print("GRADIENT CHECK")
    print("=" * 60)
    model_grad = nn.Sequential(nn.Linear(10, 8), nn.ReLU(), nn.Linear(8, 2))
    gradient_check(model_grad, x[:4], y[:4], criterion)
```

## 实际使用(Tận dụng nó)

### PyTorch 内置工具(PyTorch Built-in Tools)

```python
import torch
import torch.nn as nn

model = nn.Sequential(
    nn.Linear(768, 256),
    nn.ReLU(),
    nn.Linear(256, 10),
)

with torch.autograd.detect_anomaly():
    output = model(input_tensor)
    loss = criterion(output, target)
    loss.backward()

for name, param in model.named_parameters():
    if param.grad is not None:
        print(f"{name}: grad_mean={param.grad.abs().mean():.2e}")
```

### 集成 Đánh nặng & Bias(Đánh nặng & Bias Integration)

```python
import wandb

wandb.init(project="debug-training")

for epoch in range(100):
    loss = train_one_epoch()
    wandb.log({
        "loss": loss,
        "lr": optimizer.param_groups[0]["lr"],
        "grad_norm": torch.nn.utils.clip_grad_norm_(model.parameters(), float("inf")),
    })

    for name, param in model.named_parameters():
        if param.grad is not None:
            wandb.log({f"grad/{name}": wandb.Histogram(param.grad.cpu().numpy())})
```

### TensorBoard 工具(TensorBoard)

```python
from torch.utils.tensorboard import SummaryWriter

writer = SummaryWriter("runs/debug_experiment")

for epoch in range(100):
    loss = train_one_epoch()
    writer.add_scalar("Loss/train", loss, epoch)

    for name, param in model.named_parameters():
        writer.add_histogram(f"weights/{name}", param, epoch)
        if param.grad is not None:
            writer.add_histogram(f"gradients/{name}", param.grad, epoch)
```

### 完整训练前的调试清单(Dịch trình kiểm tra lỗi (Trước khi đào tạo đầy đủ))

1. 运行单批次过拟合测试―― Nếu thất bại, ngay lập tức dừng lại――
2. 打印模型摘要, xác nhận số lượng参数 hợp lý.
3. Sử dụng dữ liệu để thực hiện một lần chuyển tiếp, kiểm tra, xuất khẩu hình dạng.
4. Trình luyện 5 lần, xác nhận mất tích giảm.
5. Chuẩn bị kiểm tra hoạt động, đảm bảo không có chết, cũng không có nổ hoạt động.
6. Chuẩn bị không khí, đảm bảo không khí biến mất hoặc nổ.
7. 验证数据流水线, 印 5 个随机样本及其标签

## 交付成果(Ship It)

本课产 出:
- `outputs/prompt-nn-debugger.md`: dùng để chẩn đoán chứng rối loạn thần kinh
- `outputs/skill-debug-checklist.md`: dùng để调试训练 vấn đề quyết định

调试方面的关键部署模式:
- Trong văn bản đào tạo sản xuất thêm giám sát
- Mỗi đoạn N 步向 W&B hoặc TensorBoard 记录激活与梯度统计
- 针对 NaN 损失、死亡神经元 ((80%) giá trị là 0) hoặc độ nổ thực hiện báo cáo tự động
- Mỗi lần thay đổi cấu trúc hoặc dữ liệu, tất cả đều chạy một loạt các thử nghiệm phù hợp

## 练习(Các bài tập)

1. **添加梯度爆炸检测器（Exploding Gradient Detector）。**修改 `NetworkDebugger`, để nó có thể kiểm tra liệu độ cao vượt quá giá trị, và tự động đề nghị độ cắt giá trị.

2. **构建死亡神经元复活器（Dead Neuron Resurrector）。**编写函数,识别死亡的 ReLU 神经元(始终输出 0),并使用Kaiming初始化重新初始化其输入权重――展示这种方法能够恢复一个超过70% 神经元已经死亡的网络――

3. **实现带绘图功能的学习率查找器（Learning Rate Finder）。**扩展 `find_learning_rate`, sẽ lưu kết quả cho CSV, viết lại bản văn độc lập để đọc CSV, và sử dụng các bản đồ kết hợp để hiển thị tỷ lệ học tập và đường cong mất mát.

4. **创建数据流水线验证器（Data Pipeline Validator）。**编写 hàm, kiểm tra tập hợp đào tạo và tập hợp thử nghiệm  标签 phân bố không cân bằng  tỷ lệ vượt quá 10:1)  nhập nhập hợp nhất tình huống  trung bình gần 0, chuẩn khác gần 1), cũng như NaN/Inf  giá trị trong dữ liệu  chạy trên một tập hợp dữ liệu cố ý bị hư hỏng 

5. **调试一次真实故障（Debug a Real Failure）。**Sử dụng khung nhỏ của lớp 10, đưa ra một sai lầm nhỏ (ví dụ như chuyển tải trọng trong chuyển hướng truyền), sau đó qua kiểm tra thang xác định rõ ràng vị trí nào của các tham số không chính xác.

## 关键术语(Key Terms)

| 术语（Term） | 常见说法（What People Say） | 实际含义（What It Actually Means） |
|------|----------------|----------------------|
| 静默错误（Silent Bug） | “能运行，但结果差” | 不产生报错却降低模型质量的错误，是机器学习中最主要的故障形式 |
| ReLU 死亡（Dead ReLU） | “神经元死了” | ReLU 神经元的输入始终为负，因此永久输出 0 并接收零梯度 |
| 梯度消失（Vanishing Gradients） | “前面的层停止学习” | 梯度在逐层传播时指数级缩小，使前面层的权重实际上被冻结 |
| 梯度爆炸（Exploding Gradients） | “损失变成 NaN 了” | 梯度在逐层传播时指数级增大，导致权重更新幅度过大而溢出 |
| 梯度检查（Gradient Checking） | “验证反向传播是否正确” | 将反向传播得到的解析梯度与有限差分得到的数值梯度比较 |
| 单批次过拟合（Overfit-One-Batch） | “最重要的调试测试” | 在单个小批次上训练，验证模型确实能够学习；如果不能，就存在根本性问题 |
| 学习率查找器（LR Finder） | “扫描找到合适的学习率” | 在一个轮次内指数级提高学习率，并选择损失发散前的学习率 |
| 数据泄漏（Data Leakage） | “测试数据泄漏进训练了” | 测试集的信息污染了训练过程，导致准确率被人为抬高 |
| 激活统计（Activation Statistics） | “监测各层健康状况” | 跟踪每层输出的均值、标准差和零值比例，以检测死亡、饱和或爆炸的神经元 |
| 梯度裁剪（Gradient Clipping） | “限制梯度幅值” | 当梯度范数超过阈值时将梯度缩小，防止梯度爆炸导致的更新 |

## 延伸阅读(Vì tiếp tục đọc)

- Smith, training神经网络的周期学习率("Tỷ lệ học tập chu kỳ cho đào tạo mạng thần kinh",2017): đề xuất học tập率范围测试(学习率查找器)
- Northcutt 等,测试集中普遍存在的标签错误动摇了机器学习基准("Lỗi nhãn phổ biến trong các bộ thử nghiệm gây mất ổn định các tiêu chuẩn học máy",2021): chứng minh ImageNet、CIFAR-10 和其他主要基准中有36% của标签 là sai
- Zhang 等, hiểu sâu học cần phải suy nghĩ lại泛化("Tầm hiểu sâu học đòi hỏi suy nghĩ lại tổng quát",2017):说明 mạng thần kinh có thể nhớ theo các dấu hiệu, đây cũng là nguyên nhân của đơn批次过拟合测试奏效
- PyTorch  về `torch.autograd.detect_anomaly`和 `torch.autograd.set_detect_anomaly`检测 检测
