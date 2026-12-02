# 神经网络调试(Nöral ağları düzeltmek)

> Senin ağın düzenlemesi başarılı, çalışması tamamlandı, bir sayı da çıktı. Bu sayı yanlış, ama hiçbir çöküş yok.

**Type:** Build
**Languages:** Python, PyTorch
**Prerequisites:** 阶段 03 第 01–10 课（尤其是反向传播（Backpropagation）、损失函数（Loss Functions）和优化器（Optimizers））
**Time:** 约 90 分钟

## 学习目标(Eğitim hedefleri)

- Sistemleşme ayarlama stratejisi kullanılarak, normal sinir ağı bozuklukları, NaN 損失、平坦的損失曲線、過拟合 (Üverfitting) 振荡 (overfitting) 振荡 (overfitting) 振荡 (overfitting) 振荡 (overfitting) 振荡 (overfitting) 振荡 (overfitting) 振荡) 振荡 (overfitting) 振荡 (overfitting) 振荡 (overfitting) 振荡 (overfitting) 振荡) 振荡 (overfitting) 振荡 (overfitting) 振荡 (overfitting) 振荡 (overfitting) 振荡 (overfitting) 振荡 (overfitting) 振荡 (overfitting) 振荡) 振荡 (overfitting) 振荡 (overfitting) 振荡 (overfitting) 振荡) 振荡 (overflow) 振荡 (overflow) 振荡) 振荡 (overflow) 振荡 (overflow) 振荡) 振荡 (flow) 振荡 (flow)                                                                                                                                                                                                                                               
- 运用单批次过拟合(Overfit One Batch) 技术,验证模型架构和训练循环是否正确
- 检查梯度幅值 (Gradyen Magnitüde) 、激活分布 (Activation Distribution) 及权重范数 (Keylem normları), 梯度 kayboluşu ve 梯度爆発 sorunu
- 构建覆盖数据流水线、模型架构、损失函数、优化器和学习率问题调试清单

## 问题(Problem)

传统软件出错时会崩:空指针抛出异常,类型不匹配在编译时就失败,差一错 (Off-by-One Error) belirgin bir hata oluşur.

Sinir ağı size böyle bir kolaylık sağlamaz.

Bu nedenle, Google araştırmacılarının tahminlerine göre, makineler öğrenme süresinin %60'dan %70'i bu tür raporlama hatalılıklarla kalmış, ancak modelin kalitesi  sessizce  hatalarla azalmıştır.

Model can否正常工作,往往差差一行放错位置的代码:漏掉一个 `zero_grad()`、转置错一个维度,或把学习率设错 10倍──经典文章神经网络训练配方(Neural Networks Training Recipe,2019)

Bu ders sana bu hataları bulmana yardım eder.

## 概念(Konsep)

### 调试思维(Debgging Mindset)

Neural Network Rehabilitation Systemization (Sistemleşme) yöntemine ihtiyaç vardır çünkü karşısına döngü yavaşdır.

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

### 症状 1:损失不下降(Symptom 1: Kayıp azalmıyor)

Bu en sık rastlanan sorudur. Epoxlar boyunca, bir süre boyunca, kayıplar düz veya şiddetli bir titreşimde kalır.

**学习率不正确（Wrong Learning Rate）。**过高时,损失会振荡或跳到NaN;过低时,损失下降过慢,看起来是没有变化──使用亚当时从1e-3开始;使用SGD时从1e-1或1e-2开始──在认定是其他问题之前,始终先尝试相邻值差的3个学习率10倍的 (例如1e-2、1e-3、1e-4)──

**ReLU 死亡（Dead ReLUs）。**Eğer ReLU sinirleri çok büyük bir negatif giriş alırsa, onun çıkışı ve derecesi 0, sonra da aktif hale gelmez. Eğer ölü sinirler yeterince fazla ise, ağ çalışamaz.

**梯度消失（Vanishing Gradients）。**Sigmoid veya tanh  aktive fonksiyonlarının derin seviyede ağlarında, gradient de geri yönde yayılma zamanında indeks derecesi küçülüyor.

**梯度爆炸（Exploding Gradients）。**Tendensiyon kayboluyor ve tersine, tendensiyon göstergesi seviyesi artar. Bu, döngü sinir ağlarında (RNN) ve derin ağlarda çok yaygın olarak görülür.`torch.nn.utils.clip_grad_norm_`)、 öğrenme oranını düşürmek, veya birleştirmek

### 症状 2:损失下降,但模型表现差(Symptom 2: Kayıp azalıyor Ama Model kötü)

Kayıp düşüyor, eğitim doğruluğu oranı %99'a ulaşmaktadır, ancak test doğruluğu oranı sadece %55'dir.

**过拟合（Overfitting）。**Model, eğitim verilerini hatırlıyor, ancak bir model öğrenmedi.

**数据泄漏（Data Leakage）。**测试数据泄漏 into training process,准确率 is high. 测试数据泄漏 into training process,准确率 is high. 准确率 is high. 准确率 is high. 测试数据泄漏 into training process. 测试数据泄漏 into training process. 测试数据泄漏 into training process. 测试数据泄漏 into training process. 测试数据泄漏 into training process. 测试数据泄漏 into training process. 测试数据泄漏 into training process. 测试数据泄漏 into training process. 测试数据泄漏 into training process. 测试数据泄漏 into training process. 准确率 into doubt. 准确率 into doubt. 常见原因 include: 划分前打乱数据. 测试前打乱数据. 测试前处理前处理前处理前处理前处理前处理前处理前处理前处理前处理前处理前处理前处理前处理前处理前处理前处理前处理前处理前处理前处理前处理前处理前处理前处理前处理前处理前处理前处理前处理前处理前处理前处理前处理前处理前,以及不同分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分

**标签错误（Label Errors）。**%10'luk etiket hatalıdır. %2021'de, %20'lik test gruplarında yaygın etiket hatalıdır. %20'lik test gruplarında yaygın etiket hatalıdır. %20'lik test gruplarında yaygın etiket hatalıdır. %20'lik test gruplarında yaygın etiket hatalıdır. %20'lik test gruplarında yaygın etiket hatalıdır. %20'lik test gruplarında yaygın etiket hatalıdır. %20'lik test gruplarında yaygın etiket hatalıdır. %20'lik test gruplarında yaygın etiket hatalıdır. %20'lik test gruplarında yaygın etiket hatalıdır. %20'lik test gruplarında yaygın etiket hatalıdır. %20'lik test gruplarında yaygın etiket hatalıdır. %20'lik test gruplarında yaygın etiket hatalıdır. %20'lik test gruplarında yaygın etiket hatalıdır. %20'lik test gruplarında yaygın etiket hatalıdır. %20'lik test gruplarında %20'lik test grupları bulunmaktadır. %20'lik test grupları %20'lik test grupları %20'lik test grupları %20'lik test grupları %20'lik test gruplar %20'lik test gruplar %20'lik test gruplar %20'lik test gruplar %20'lik test gruplar %20'lik test gruplar %20'lik test gruplar %20'lik test gruplar %20'lik test gruplar %20'lik test gruplar %20'lik test gruplar %20'lik test grup gruplar %20'lik %20'lik %20'lik %20'lik %20'lik %20'lik %20'lik %20'lik %20'lik %20'lik %20'lik %20'lik %20'lik %20'lik %20'lik %20'lik %20'lik %20'lik %20'lik %20'lik %20'lik %20'lik %20'lik %20'lik %20'lik %20'lik %2 %2'lik %2'lik %2'lik %2 %2'lik %2'lik %2'lik %2 %2'lik %2'lik %2'lik %2'lik %2'lik %2'lik %2'lik %2'lik %2'lik %2'lik %2'lik %2'lik %

### 症状 3:损失出现 NaN 或 Inf(Symptom 3: NaN veya Inf in Loss)

Kayıp değer dönüştü`nan`Ya da`inf`Eğitimim devam edemez.

**学习率过高（Learning Rate Too High）。**梯度更新越过目标太远,导致权重爆炸──修复方法:将学习率降至原来的1/10──

**log(0) 或对负数取对数（log(negative)）。**交叉损失会计算 `log(p)`◊ Eğer model çıkış olasılığı doğruca 0 veya negatifse, sayı hesaplama kontrolden çıkmış olur.`[eps, 1-eps]`, içinden `eps=1e-7`- Evet.

**除零（Division by Zero）。**Bir değer tüm aynı gruplar için ayrılır, onun std=0。修复方法:在分母上加 epsilon (PyTorch 默认这样做,但自定义实现未必如此)

**数值溢出（Numerical Overflow）。**Büyük bir aktivasyon değerini göndereceğim.`exp()`Bu durum özellikle kolaylıkla karşılaşılabilir.

### 技术 1:梯度检查(Teknik 1: Gradient Kontrol)

Bu nedenle, bu iki yönün de birbiriyle uyumsuz olması yanlış bir şekilde ortaya çıkar.

参数 `w`∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆ ∆

```math
\text{grad\_numerical} = \frac{\text{loss}(w + \text{eps}) - \text{loss}(w - \text{eps})}{2 \cdot \text{eps}}
```

致性指标 ((相对差异,Relative Difference):

```math
\text{rel\_diff} = \frac{\lvert \text{grad\_analytical} - \text{grad\_numerical} \rvert}{\max(\lvert \text{grad\_analytical} \rvert, \lvert \text{grad\_numerical} \rvert, 10^{-8})}
```

Eğer `rel_diff < 1e-5`,则结果正确;如果 `rel_diff > 1e-3`Bu hataların olduğu kesin.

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

### 技术 2:激活统计(Technik 2: Aktifleştirme İstatistikleri)

Eğitim sırasında, denetim döneminde, her aşamalı değerden sonra aktif değerlerin ortalama değerleri ve standart farkları vardır. Sağlık ağındaki aktif değerler ortalama değerlerin 0'ya yakın, standart farkların 1'ye yakın olmasıdır.

| 健康指标（Health Indicator） | 均值（Mean） | 标准差（Std） | 诊断（Diagnosis） |
|-----------------|------|-----|-----------|
| 健康（Healthy） | ~0 | ~1 | 网络正常学习 |
| 饱和（Saturated） | >>0 或 <<0 | ~0 | 激活值停留在极端值 |
| 死亡（Dead） | 0 | 0 | 神经元死亡（全为零） |
| 爆炸（Exploding） | >>10 | >>10 | 激活值无界增长 |

### 技术 3:梯度流可视化(Teknik 3: Gradient Flow Vizüalizasyon)

Tavsiye bir seviye için ortalama seviye değeri çizmek.  Sağlık ağındaki her seviye için seviye değeri yaklaşık olarak yakın olmalıdır.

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

### Teknik 4: Tek批次过拟合测试 (Teknik 4: Bir Satır Üstü Uygulama)

Bu derin öğrenme en önemli bir 调试技术.

取一个小批次(832 个样本), üzerinde eğitim 100 kere以上代。 kaybı sıfıra yakın olmalıdır, eğitim doğruluğu oranı %100'e ulaşmalıdır。 aksi halde, model veya eğitim döngüsü temel hatalar oluşur, tam eğitim yapmaya devam etmeyin。

Bu test şu şekilde bulunabilir:
- Sorunlu Kayıp Fonksiyonu
- Sorunlu bir yolculuğu
- 架构过小,无法表示数据
- 优化器没有关联模型参数
- Veriler ve etiketleme

Bu testi 30 saniye sürerken, tüm antrenmanın süresini ayarlamak için birkaç saat tasarruf edebilirsiniz.

### 技术 5:学习率查找器(Teknik 5: Öğrenme Rate Finder)

Leslie Smith ((2017) bir sıra içinde öğrenme oranını çok küçük bir sırada (s) 1e-7) tarama ile çok büyük bir sırada (s) 10 olarak ortaya koydu.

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

Bu örnekte en iyi öğrenme oranı (LR) yaklaşık 1e-3, yani en düşük noktan önce bir sayısal seviyesinde yer alır.

### 常见 PyTorch 错误(Ortaq PyTorch Böcekleri)

Aşağıdaki hatalar PyTorch  topluluk için en fazla toplam çalışma süresini tüketti:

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

### 调试总表(Master Debugging Table)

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

## 动手构建(Build It)

 Monitoring Activity Value, gradient and loss curve'nin teşhis araç paketini oluşturmak.  You will deliberately destroy the network,并 use toolbox to diagnose each problem.

### 步骤 1:NetworkDebugger 类(Adım 1: NetworkDebugger Sınıf)

                                                                                                                                                                                                                                                              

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

### 步骤 2:单批次过拟合测试(Adım 2: Üstünlük Bir Satır Test)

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

### 步骤 3:学习率查找器(Adım 3: Öğrenme Rate Finder)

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

### 步骤 4:梯度检查器(Adım 4: Gradient Checker)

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

### 步骤 5:故意破坏的网络(Adım 5: Kasıtlı olarak kırılmış ağlar)

Şimdi de araç paketleri kasıtlı olarak yıkıcı ağlara uygulanıyor.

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

## 实际使用(Yapın)

### PyTorch 内置工具(PyTorch İçinde Yapılmış Araçlar)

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

### 集成 Ağırlıklar & Taraflar(Keyikler & Taraflar Entegre)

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

### 完整训练前的调试清单(Debog Checklist (Tüm Eğitimden Önce))

1. 运行单批次过拟合测试―― eğer başarısız olursan, hemen durdurulur―
2. 打印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印模型摘要, 印数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数数
3. Verileri kullanmak için bir kez daha kontrol yapın.
4. 5 kez antrenman yap, kayıpları tespit et.
5. - Kontrol et, ölüm ve patlama olayı yok.
6.                                                                                                                                                                                                                                                               
7. 验证数据流水线,印 5 个随机样本及其标签──

## 交付成果(Gemiş Yap)

本课产 出:
- `outputs/prompt-nn-debugger.md`: Diagnostic Neural Network Training故障 için kullanılan ipuçları
- `outputs/skill-debug-checklist.md`: Suçlama için yapılan kararlar

调试方面的关键部署模式:
- Üretim eğitiminde bir kontrol yapılır.
- Her bölüm N 步向 W&B veya TensorBoard 记录 aktivasyon ve gradient statistics
-  NaN 損失、 ölüm sinirleri için  % 80'den fazla değer = sıfır) veya derecede patlama otomatik alarm gerçekleştirmek
- Her yapı veya veri akışında değişiklikler, tek bir grup uygun test yürütülür.

## 练习(Eğitimler)

1. **添加梯度爆炸检测器（Exploding Gradient Detector）。**修改 `NetworkDebugger`Bu nedenle,  değerden yüksek olup olmadığını kontrol etmek için  değer kesme  değerini otomatik olarak önermektedir.

2. **构建死亡神经元复活器（Dead Neuron Resurrector）。**编写函数,识别死亡的 ReLU 神经元(始终输出 0),并使用Kaiming初始化再始化其输入权重――展示这种方法能够恢复一个超过70% 神经元已经死亡的网络――

3. **实现带绘图功能的学习率查找器（Learning Rate Finder）。**扩展 `find_learning_rate`ResNet-18'de CIFAR-10'da en iyi öğrenme oranını bulmak için, ResNet-18'de ResNet-18'de en iyi öğrenme oranını bulmak için, ResNet-18'de ResNet-18'de ResNet-18'de ResNet-18'de ResNet-18'de ResNet-18'de ResNet-18'de ResNet-18'de ResNet-18'de ResNet-18'de ResNet-18'de ResNet-18'de ResNet-18'de ResNet-18'de ResNet-18'de ResNet-18'de ResNet-18'de ResNet'de ResNet'de Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Reset Res Res Res Res Res Reset Reset Res Res Res Reset Reset Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res Res

4. **创建数据流水线验证器（Data Pipeline Validator）。**编写函数,检查训练集与测试集之间的重复样本、标签分布不均衡(比例超越 10:1) 输入归结情况(平均值接近0,标准差接近 1),以及数据中的 NaN/Inf 值──故意损坏的数据集上运行它──

5. **调试一次真实故障（Debug a Real Failure）。**10. Sınıfın küçük bir hatası (örneğin, bir yön değişkeninde ağırlıklı bir matç yerleştirilmesi) kullanın ve sonra hangi parametrelerin doğru olmadığını belirleyin.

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

## 延伸阅读(Daha Fazla Okumak)

- Smith, training neural network's cycle learning rate("Trening Neural Networks for Cyclical Learning Rates",2017): proposed learning rate range测试(学习率查找器) 的论文
- Northcutt等,测试集中普遍存在的标签错误动摇了机器学习基准("Test Setlerinde Etkili Etiket Hataları Makineler Öğrenimi Benchmarks'i Durdurabilirleştirir",2021): ImageNet、CIFAR-10 和其他主要基准中36%'ın etiketi yanlış olduğunu kanıtlamak
- Zhang等, derin öğrenmeyi anlamak yeniden düşünmeye ihtiyaç duyar 泛化(("Deep Learning Reflecting Generalization Requires",2017):说明神经网络能够记忆随机标签,
- PyTorch  Hakkında `torch.autograd.detect_anomaly`和 `torch.autograd.set_detect_anomaly`Bu, bir diğer devirde kullanılacak bir araçtır.
