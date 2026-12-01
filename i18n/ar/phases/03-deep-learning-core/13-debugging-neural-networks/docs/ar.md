# 神经网络调试(إعادة تحديد شبكات الأعصاب)

> إنّكِ تُحَلّلَتْ على شبكةِكِ، وَتَتَمَّ، وَأَخْرَجْتِ أَيّةَ أُحْدَثَةٍ.

**Type:** Build
**Languages:** Python, PyTorch
**Prerequisites:** 阶段 03 第 01–10 课（尤其是反向传播（Backpropagation）、损失函数（Loss Functions）和优化器（Optimizers））
**Time:** 约 90 分钟

## 學习目標 (تعليم أهداف)

- استخدام نظامية تدوين استراتيجية التشخيص عادة فشل شبكة العصبية، بما في ذلك NaN 损失、平坦的损失曲线、过拟合(Overfitting) و振荡(ذبذب)
- 运用单批次过拟合(Overfit One Batch) 技术,验证模型架构和训练循环是否正确
- 检查梯度幅值(معدلات الدرجة) 、激活分布(تشغيل التوزيع) و الوزن范数(وزن القواعد) ، وتعرف على تختفي وارتفاع الدرجة
- 构建覆盖数据流水线、模型架构、损失函数、优化器和学习率问题调试清单

## مشكلة (المشكلة)

传统软件出错时会崩:空指针抛出异常,类型不匹配在编译时就失败,差一错误(Off-by-One Error) سوف تنتج خطأ واضح في الناتج。

شبكة العصبية لن تعطيك هذه الميزة

ما زالت شبكة العصبية الخاطئة تعمل حتى النهاية. طبع خسارة القيمة وتخرج التنبؤات. قد تنخفض الخسارة، والتنبؤ يبدو أيضاً معقولاً. ومع ذلك، فإن النموذج في حالة عدم وجود صوت في مكان خسارة: تعلم السباقات، ضجيج الذاكرة، أو استلام غير مستخدمة في مكان محلي. الحد الأدنى المحلي.

模型能否正常工作,往往差只一行放错位置的代码:漏掉一个 `zero_grad()`、转置错一个维度,或把学习率设错 10 倍──经典文章神经网络训练配方(وصفة لتدريب الشبكات العصبية,2019)

هذه الدروس تعلّمك إيجاد هذه الأخطاء

## مفهوم (المفهوم)

### 调试思维(التفكير في إصلاح الأخطاء)

لا تعود إلى طباعة عدد من الخطوط المخرجة ثم دعاء المشكلة تُحل بنفسك.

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

### 症状 1: خسارة لا تنخفض

هذه هي السؤال الأكثر شيوعا. دورة التدريب في العمل، دورة واحدة.

**学习率不正确（Wrong Learning Rate）。**过高时,损失会振荡或跳到NaN;过低时,损失下降太慢,看起来是没有变化. 过高时,损失会振荡或跳到NaN;过低时,损失会下降太慢,看起来是没有变化. 过高时,损失会振荡或跳到NaN. 过低时,损失会下降太慢,看起来是没有变化. 过高时,损失会振荡或跳到NaN. 过低时,损失会下降太慢,看起来像没有变化. 过高时,看起来是没有变化. 过高时,损失会振荡或跳到NaN. 过低时,损失会下降太慢,看起来像没有变化. 过高时,看起来没有变化. 过高时,看起来是没有变化. 过高时,看起来是没有变化. 过高时,看起来太慢,看起来太慢,看起来太慢,看起来太慢,看起来太慢,看起来太慢,看起来太慢,看起来太慢,看起来太慢,看起来太慢,看起来太慢,看起来太慢,看起来很不变得. 过低. 过高时时时时,看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看看

**ReLU 死亡（Dead ReLUs）。**إذا استقبل العصب ReLU إدخالًا سلبيًا كبيرًا ، فإن إصداره وتعددها يكونون 0 ، ثم يتوقف عن التنشيط. إذا كان العصب الميت كافيًا ، فإن الشبكة لا تستطيع التعلم.

**梯度消失（Vanishing Gradients）。**في شبكة المستوى العميق من وظيفة sigmoid أو tanh  تنشيط، تراجيد في عكس الاتجاه التنشر عند انخفاض درجة المؤشر.

**梯度爆炸（Exploding Gradients）。**في الواقع، فإن الدرجة المتحركة في النظام العصبي الدوري (RNN) والشبكات العميقة جدا، والخسارة القفز إلى NaN.`torch.nn.utils.clip_grad_norm_`)、 انخفاض معدل التعلم، أو إضافة التوحيد

### 症状 2: خسارة أسفل، ولكن نموذج أداء差(العلامة 2: الخسارة تقل ولكن نموذج سيء)

فقدان في الانخفاض، وتصل معدلات التدريب إلى 99٪، ولكن معدلات التحقق من الاختبار فقط 55٪. أو، النموذج على البيانات الحقيقية يعطي انخفاض غير منطقي.

**过拟合（Overfitting）。**模型 حفظت بيانات التدريب، دون تعلمها. ‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬‬

**数据泄漏（Data Leakage）。**测试数据泄漏进入训练过程,准确率高可可疑. 测试数据泄漏进入训练过程,准确率高可可疑. 常见原因包括:划分前打乱数据,使用完整数据集的统计数据进行预处理,以及出现重复样本.

**标签错误（Label Errors）。**معظم المعلومات الحقيقية لديها 510% من العلامات هي خطأة.

### 症状 3: فقدان ظهور NaN أو Inf(العلامة 3: NaN أو Inf في الخسارة)

 فقدان القيمة أصبح `nan`أو`inf`، التدريب لا يمكن أن يستمر

**学习率过高（Learning Rate Too High）。**梯度更新越过目标太远,导致权重爆炸──修复方法:将学习率降至原来的1/10──

**log(0) 或对负数取对数（log(negative)）。**交叉损失会计算 `log(p)` إذا كان احتمالات إنتاج النموذج هي 0 أو 0، فإن الحسابات ستكون غير قابلة للسيطرة.`[eps, 1-eps]`، من بينهم`eps=1e-7`.

**除零（Division by Zero）。**批归归一化需要除以标准差──一个值全部相同的批次,其 std=0──修复方法:在分母上加epsilon(PyTorch 默认这样做,但自定义实现未必如此)。

**数值溢出（Numerical Overflow）。**سيكون هناك قيمة كبيرة`exp()`سوف تحصل على Inf,Softmax خاصة في هذه الحالة.

### 技术 1:梯度检查(تقنية 1: التحقق من التدريج)

سوف تحلل درجة (((معدلات تحليلية، من المعاكسة التنشر) مع درجة قيمة ((معدلات، من الحد المحدد差分) مقارنة)). إذا كان الاثنان لا يتفقون، في عملية المعاكسة التنشر هناك خطأ)).

参数 `w`                                                                                                                                                                                                                                                              

```math
\text{grad\_numerical} = \frac{\text{loss}(w + \text{eps}) - \text{loss}(w - \text{eps})}{2 \cdot \text{eps}}
```

致性指标 ((相对差异,اختلاف نسبي):

```math
\text{rel\_diff} = \frac{\lvert \text{grad\_analytical} - \text{grad\_numerical} \rvert}{\max(\lvert \text{grad\_analytical} \rvert, \lvert \text{grad\_numerical} \rvert, 10^{-8})}
```

إذا`rel_diff < 1e-5`, إذا كان النتيجة صحيحة , إذا`rel_diff > 1e-3`،إذا كان من الممكن أن يكون هناك خطأ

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

### 技术 2:激活统计(Technique 2: إحصاءات التفعيل)

في فترة التدريب، يتم مراقبة متوسط قيمة التشغيل والمعيارات بعد كل مستوى.

| 健康指标（Health Indicator） | 均值（Mean） | 标准差（Std） | 诊断（Diagnosis） |
|-----------------|------|-----|-----------|
| 健康（Healthy） | ~0 | ~1 | 网络正常学习 |
| 饱和（Saturated） | >>0 或 <<0 | ~0 | 激活值停留在极端值 |
| 死亡（Dead） | 0 | 0 | 神经元死亡（全为零） |
| 爆炸（Exploding） | >>10 | >>10 | 激活值无界增长 |

### 技术 3:梯度流可视化(تقنية 3: تصوير تدريجي التدفق)

رسم متوسط ارتفاع التعدد في كل طبقة. في شبكة الصحة، يجب أن يكون ارتفاع التعدد في كل طبقة قريبًا. إذا كان ارتفاع الطابق الأمامي أقل من 1000 مرة من المستوى الخلفي، فإن التعدد يختفي.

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

### 技术 4:单批次过拟合测试(تقنية 4: اختبار Overfit-One-batch)

هذا هو أهم تقنية التدريب في التعلم العميق.

خذ مجموعة صغيرة من الدورات (8032 عينة) ، على ذلك التدريب 100 مرات أو أكثر من الدورات. يجب أن يكون الخسارة قريبة من الصفر، يجب أن يصل معدل تحديد التدريب إلى 100٪.

يمكن أن يكتشف هذا الاختبار:
- معدل الخسارة المشكلة
- هناك مشاكل في عملية التنقل
- 架构过小,无法表示数据
- 优化器没有关联模型参数
- البيانات والعلامات

تستغرق هذه الاختبار 30 ثانية فقط، ولكن يمكن أن توفر ساعات لممارسة التدريب الكامل.

### 技术 5: تعلم率查找器(تقنية 5: تعقب معدل التعلم)

ليزلي سميث ((2017) طرحت، في دورة من المرات، سيزيد معدل التعلم من صغير جدا ((1e-7) مسح إلى كبير جدا ((10) ، في نفس الوقت سجل الخسارة. رسم الخسارة وعقد العلاقة مع معدل التعلم.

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

أفضل معدل التعلم في هذا المثال ((LR) حوالي 1e-3, أي مكان من الدرجة الكمية قبل نقطة الانخفاض الأكثر.

### 常见 PyTorch 错误(الأنواع المشتركة من حشرات PyTorch)

هذه الأخطاء تستهلك أكثر وقتًا في مجتمع PyTorch:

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

### 调试总表(المنضدة الرئيسية لإزالة الأخطاء)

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

## 动手构建(بنيها)

بناء مجموعة أدوات تشخيص قيمة تنشيط المراقبة، وتدريجية وتحريف الخسارة.

### 步骤 1: شبكةDebugger 类(خطوة 1: شبكةDebugger Class)

通過                                                                                                                                                                                                                                                              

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

### 步骤 2:单批次过拟合测试(خطوة 2: اختبار Overfit-One-batch)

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

### 步骤 3: تعلم率查找器(خطوة 3: محاسبة تعلّم السعر)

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

### 步骤 4:梯度检查器(خطوة 4: معالج درجة)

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

### الخطوة 5: قصداً تدمير شبكة

الآن سيتم استخدام أدواتها في شبكات تدمير قصيرة،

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

## 实际使用(استعمل ذلك)

### PyTorch 内置工具(PyTorch أدوات متكاملة)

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

### 集成 الوزن والتحيزات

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

### TensorBoard 工具(تنسوربورد)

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

### 完整训练前的调试清单(قائمة التحقق من التحليل (قبل التدريب الكامل))

1. 运行单批次过拟合测试――如果失败,立即停止――
2. 打印模型摘要, تأكد عدد المعايير معقولة
3. باستخدام بيانات تنفيذ مرة واحدة إلى الأمام، والتحقق من الناتج والصناعة.
4. تدريب 5 مرات، تأكد خسارة هبوطها
5. تحقق من الإحصاءات المفعولة، تأكد من عدم وجود مستوى وفاة، ولا وجود انفجار مفعول
6. تحقق من تدفق التعدد، تأكد من عدم إزالة التعدد أو انفجارها
7. 验证数据流水线, طباعة 5 个随机样本及其标签──

## 交付成果(شحن ذلك)

本课产出:
- `outputs/prompt-nn-debugger.md`: للتشخيص التدريبات العصبية
- `outputs/skill-debug-checklist.md`: للاستعداد للتدريبات

调试方面的关键部署模式:
- في تأهيل الإنتاج
- كل خطوة إلى W&B أو TensorBoard  سجل تنشيط مع احصائيات التدفق
- على ن ن  فقدان موت العصبية ((أكثر من 80% من قيمة صفر) أو درجة الانفجار تحقيق التأشير الذاتي
- كل تغيير في البنية أو في مجال التدريبات، يتم إجراء فحص واحد

## 练习(تمارين)

1. **添加梯度爆炸检测器（Exploding Gradient Detector）。**修改 `NetworkDebugger`، لتكون قادرة على تحليل ما إذا كان التدرج يتجاوز قيمة، ويتم تقديم التدريبات التدريبية على الاختبار على شبكة 20 مستوى غير الموحدة.

2. **构建死亡神经元复活器（Dead Neuron Resurrector）。**编写函数,识别死亡的 ReLU 神经元(始终输出 0),并使用Kaiming初始化重新初始化其输入权重――展示这种方法能够恢复超过70% 神经元已经死亡的网络──

3. **实现带绘图功能的学习率查找器（Learning Rate Finder）。**扩展 `find_learning_rate`, سوف يتم حفظ النتائج على CSV, إعادة كتابة نص مستقل لقراءة CSV, ومع استخدام اللوحات المقابلة  عرض معدل التعلم مع كروة العلاقة الخسارة.

4. **创建数据流水线验证器（Data Pipeline Validator）。** إعداد وظيفة، معينة التدريبات المراقبة و مجموعة الاختبارات بين الاختبار نموذج التوزيع غير متوازن  نسبة تزيد عن 10: 1)  إدخال حالة التوحيد  متوسط القيمة تقترب من 0، والمعيار تقترب من 1) ، وكذلك NaN / Inf  قيمة في البيانات 

5. **调试一次真实故障（Debug a Real Failure）。**باستخدام إطار الضيق في الصف العاشر، أدخل خطأً صغيراً، مثل إعادة وضع الوزن في الموجة المتجهة للنشر، ثم من خلال التدقيق في التدريب تحديد ما هو الدرجة غير صحيحة.

## 关键术语(شروط مفتاح)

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

## 延伸阅读(تعالي القراءة)

- سميث، training神经网络的周期学习率("تطورية معدلات التعلم للتدريب على الشبكات العصبية"،2017): طرحت شرح تعلم محدد测试(تعلم معدلات البحث)
- Northcutt 等,测试集中普遍存在的标签错误动摇了机器学习基准("خطأ اللقب الشامل في مجموعات الاختبار استقرار مستويات التعلم الآلي",2021): دليل ImageNet、CIFAR-10 وآخرين المواصفات الرئيسية 36% من العلامات هو خطأ
- تشانغ 等، فهم التعلم العميق يحتاج إلى إعادة التفكير 泛化("فهم التعلم العميق يتطلب إعادة التفكير العامة"،2017):说明神经网络能够记忆随机标签,这是单批次过拟合测试奏效的原因
- بيتورش  حول `torch.autograd.detect_anomaly`和 `torch.autograd.set_detect_anomaly`الملفات، المستخدمة في إطار NaN/Inf 检测
