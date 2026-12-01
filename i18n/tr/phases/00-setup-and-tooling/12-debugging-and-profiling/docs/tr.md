# 调试与性能分析(Debugging ve Profiling)

> En kötü AI ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı ı 

**Type:** Build
**Language:**Python
**Prerequisites:** 第 1 课（开发环境（Dev Environment）），基本熟悉 PyTorch
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- Eğitimde kullanma şartları`breakpoint()`和 `debug_print`检查张量(Tensor) 的形状、数据类型(dtype)及非数值(No a Number,NaN)
- Kullanım`cProfile`- Evet.`line_profiler`和 `tracemalloc`分析训练循环,寻找瓶(botlu boğazı)
- 检测常见 AI 缺陷:形状不匹配、NaN 损失、数据泄漏(Data Leakage) ve yanlış cihazdaki 张量
- 配置 TensorBoard,可视化损失曲线、权重直方图(Kilo Histogram)

## 问题(Problem)

AI kodunun başarısız olması normal kodlardan farklıdır. Web uygulama çöküşünde bir sürü takip sağlar. Stack Trace; yapılandırma hatası eğitim döngüsü 8 saat çalışabilmektedir, 200 $ GPU zamanını tüketir. Nihai olarak üretilen model sadece her girişin ortalama değerini tahmin eder. Kod hiç rapor edilmemiş hatalar olabilir.`.detach()`, ya da etiketi dökülmüş özellikler içinde.

Bu sessiz başarısızlıklarda zaman kaybı ve hesaplama gücü ortaya çıkıyor.

## 概念(Konsep)

AI 调试分为三个层次:

```mermaid
graph TD
    L3["3. 训练动态（Training Dynamics）<br/>损失曲线、梯度范数、激活值"] --> L2
    L2["2. 张量运算（Tensor Operations）<br/>形状、数据类型、设备、NaN/Inf 值"] --> L1
    L1["1. 标准 Python<br/>断点、日志、性能分析、内存"]
```

Çoğu insan doğrudan 3. katı, TensorBoard bakıyor. Ama AI'nin %80'i 1. 2 katı.

```figure
s0-flame-hot
```

## 动手实现(Build It)

### 第 1 部分:打印调试,确实有效(Bölüm 1: Baskı Debugging (Evet, Çalışıyor))

打印调试 (Print Debugging) genellikle hafife alınır, ancak böyle değildir. 张量代码 için, hedeflenmiş bir baskı语句ı, 调试器单步执行ထက် daha etkili olur, çünkü aynı anda şekil, veri tipi ve sayısal boyutları görmeniz gerekir.

```python
def debug_print(name, tensor):
    print(f"{name}: shape={tensor.shape}, dtype={tensor.dtype}, "
          f"device={tensor.device}, "
          f"min={tensor.min().item():.4f}, max={tensor.max().item():.4f}, "
          f"mean={tensor.mean().item():.4f}, "
          f"has_nan={tensor.isnan().any().item()}")
```

Her şüpheli işlemden sonra onu kullanın, eksikliği bulun ve sonra yazdırmayı kaldırın.

### 第 2 部分:Python 调试器(Part 2: Python Debugger (pdb ve breakpoint))

İçeride yerleştirilen düzenleyici, AI işindeki değerleri düşük bir şekilde değerlendirdi.`breakpoint()`,即可交互式检查张量──

```python
def training_step(model, batch, criterion, optimizer):
    inputs, labels = batch
    outputs = model(inputs)
    loss = criterion(outputs, labels)

    if loss.item() > 100 or torch.isnan(loss):
        breakpoint()

    loss.backward()
    optimizer.step()
```

进入调试器后, aşağıdaki emirler çok yararlı:

- Kullan .`p outputs.shape`检查形状
- Kullan .`p loss.item()`查看 kaybı değer
- Kullan .`p torch.isnan(outputs).sum()`统计 NaN 数量
- Kullan .`p model.fc1.weight.grad`检查梯度(Gradient)
- Kullan .`c`继续,用 `q`Çıkış

Bu durum, 10 bin adımlık antrenman için çok önemlidir.

### 第 3 部分:Python 日志(Part 3: Python Logging)

调试不再只是快速检查时,用日志(Logging)替代打印语句。

```python
import logging

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    handlers=[
        logging.FileHandler("training.log"),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

logger.info("Starting training: lr=%.4f, batch_size=%d", lr, batch_size)
logger.warning("Loss spike detected: %.4f at step %d", loss.item(), step)
logger.error("NaN loss at step %d, stopping", step)
```

Günlükler zaman sağlar, ciddi seviyeler ve dosya çıkışı. Sabahın 3'ünde başarısız olduğunda, ekranın son çıkışı değil, günlükler için dosya çıkışı gerekir.

### 第 4 部分:测量代码片段耗时(Part 4: Zamanlama Kod Bölümleri)

Zamanın nerede geçeceğini bilmek, iyileşmenin ilk adımıdır.

```python
import time

class Timer:
    def __init__(self, name=""):
        self.name = name

    def __enter__(self):
        self.start = time.perf_counter()
        return self

    def __exit__(self, *args):
        elapsed = time.perf_counter() - self.start
        print(f"[{self.name}] {elapsed:.4f}s")

with Timer("data loading"):
    batch = next(dataloader_iter)

with Timer("forward pass"):
    outputs = model(batch)

with Timer("backward pass"):
    loss.backward()
```

常见发现: Data load training time'ın %60'ını oluşturur.`num_workers > 0`Daha hızlı GPU'lar değil.

### 第 5 部分:cProfile与 line_profiiler(Bölüm 5: cProfile and line_profiiler)

El aracında kullanılmaz:

```bash
python -m cProfile -s cumtime train.py
```

Bu, toplam zamanın tüm işlevi düzenlemesini gösterir.

```bash
pip install line_profiler
```

```python
@profile
def train_step(model, data, target):
    output = model(data)
    loss = F.cross_entropy(output, target)
    loss.backward()
    return loss

# Run with: kernprof -l -v train.py
```

### 第 6 部分:内存分析(Part 6: Hatıra Profilleme)

#### Tracemalloc ile CPU  analizi 内存(CPU hafızası)

```python
import tracemalloc

tracemalloc.start()

# your code here
model = build_model()
data = load_dataset()

snapshot = tracemalloc.take_snapshot()
top_stats = snapshot.statistics("lineno")
for stat in top_stats[:10]:
    print(stat)
```

#### 用 memory_profile  analiz CPU 内存(CPU Memory with memory_profile)

```bash
pip install memory_profiler
```

```python
from memory_profiler import profile

@profile
def load_data():
    raw = read_csv("data.csv")       # watch memory jump here
    processed = preprocess(raw)       # and here
    return processed
```

运行  İşlem`python -m memory_profiler your_script.py`, bir bir bakın.

#### PyTorch  analiz GPU 显存(PyTorch ile GPU belleği)

```python
import torch

if torch.cuda.is_available():
    print(torch.cuda.memory_summary())

    print(f"Allocated: {torch.cuda.memory_allocated() / 1e9:.2f} GB")
    print(f"Cached: {torch.cuda.memory_reserved() / 1e9:.2f} GB")
```

Hatıra eksikliği:

1. 减小批量大小(Batch Size),始终先尝试 this step
2. Kullan .`torch.cuda.empty_cache()`释放缓存显存
3. Büyük orta sonuçlar için, önce kullanın.`del tensor`, tekrar kullan `torch.cuda.empty_cache()`
4. 使用混合精度(Kıyaslı Kesinlik)`torch.cuda.amp`),内存 kullanımının yarısını azaltır
5. Çok derin bir model için gradient kontrol noktası kullanmak

### 第 7 部分:常见 AI 缺陷及检测方法(Part 7: Genel AI hataları ve onları nasıl yakalamak)

#### 形状不匹配 (Şekil Eşleşmez)

Bu en yaygın eksiklik: model beklentileri .`[batch, channels, height, width]`Bu da bir şey.`[batch, features]`- Evet.

```python
def check_shapes(model, sample_input):
    print(f"Input: {sample_input.shape}")
    hooks = []

    def make_hook(name):
        def hook(module, inp, out):
            in_shape = inp[0].shape if isinstance(inp, tuple) else inp.shape
            out_shape = out.shape if hasattr(out, "shape") else type(out)
            print(f"  {name}: {in_shape} -> {out_shape}")
        return hook

    for name, module in model.named_modules():
        hooks.append(module.register_forward_hook(make_hook(name)))

    with torch.no_grad():
        model(sample_input)

    for h in hooks:
        h.remove()
```

Bir örnek topuyla bir kez çalıştırılırsa, modeldeki her şekil değişimi listeleyebilir.

#### NaN 损失(NaN Kayıp)

NaN 损失说明某处数值计算失控──常见原因:

- Öğrenme oranı (Öğrenme oranı)
- Öz tanım kaybı işlevi arasında bölerek sıfır
- 0 veya negatif sayı karşı karşı
- 循环神经网络(Dönüşümlü sinir ağı,RNN) 中发生梯度爆炸(Exploding Gradient)

```python
def detect_nan(model, loss, step):
    if torch.isnan(loss):
        print(f"NaN loss at step {step}")
        for name, param in model.named_parameters():
            if param.grad is not None:
                if torch.isnan(param.grad).any():
                    print(f"  NaN gradient in {name}")
                if torch.isinf(param.grad).any():
                    print(f"  Inf gradient in {name}")
        return True
    return False
```

#### 数据泄漏 (Bilgi sızması)

Model test kitlesinde %99 doğruluk oranına ulaştı, yanlış görünüyor ama bu bir eksiklik.

```python
def check_data_leakage(train_set, test_set, id_column="id"):
    train_ids = set(train_set[id_column].tolist())
    test_ids = set(test_set[id_column].tolist())
    overlap = train_ids & test_ids
    if overlap:
        print(f"DATA LEAKAGE: {len(overlap)} samples in both train and test")
        return True
    return False
```

Ayrıca, zaman sızıntılarını kontrol etmek için:

#### 设备错误(Yanlış Cihaz)

位于不同设备的张量 (CPU ve GPU) 运行时错误的原因. Ancak bazen belirli 张量 CPU üzerinde kalır, diğer şeyler GPU üzerinde kalır, eğitim sadece yavaş ve yanlış değildir.

```python
def check_devices(model, *tensors):
    model_device = next(model.parameters()).device
    print(f"Model device: {model_device}")
    for i, t in enumerate(tensors):
        if t.device != model_device:
            print(f"  WARNING: tensor {i} on {t.device}, model on {model_device}")
```

### 第 8 部分:TensorBoard 基础(Part 8: TensorBoard Basics)

TensorBoard  göster tren içindeki durum zamanla değişmektedir.

```bash
pip install tensorboard
```

```python
from torch.utils.tensorboard import SummaryWriter

writer = SummaryWriter("runs/experiment_1")

for step in range(num_steps):
    loss = train_step(model, batch)

    writer.add_scalar("loss/train", loss.item(), step)
    writer.add_scalar("lr", optimizer.param_groups[0]["lr"], step)

    if step % 100 == 0:
        for name, param in model.named_parameters():
            writer.add_histogram(f"weights/{name}", param, step)
            if param.grad is not None:
                writer.add_histogram(f"grads/{name}", param.grad, step)

writer.close()
```

Başlangıç:

```bash
tensorboard --logdir=runs
```

需要关注的现象:

- **损失不下降**Öğrenme oranı çok düşük veya model yapıdaki sorunlar
- **损失剧烈振荡**Öğrenme oranı çok yüksek
- **损失变为 NaN**:数值不稳定(Numerical Instability),参见上方 NaN 小节
- **训练损失下降、验证损失上升**:过拟合(Üverfitting)
- **权重直方图收缩到零附近**:梯度消失 (Gerişimi belirleyen bir derece)
- **梯度直方图数值暴涨**: needs gradience cut ((Gradient Clipping)

### 第 9 部分:VS Code 调试器(Part 9: VS Code Debugger)

Bu yüzden, bu konuda bir şey yapmamalıyız.`launch.json`配置 VS Kod:

```json
{
    "version": "0.2.0",
    "configurations": [
        {
            "name": "Debug Training",
            "type": "debugpy",
            "request": "launch",
            "program": "${file}",
            "console": "integratedTerminal",
            "justMyCode": false
        }
    ]
}
```

Klik kode 左边设置断点(Breakpoint) ――使用变量(Variables)面板检查张量属性──调试控制台(Debug Console)

Bu, tek adımlı kontrol veri öncesi işlem akımıyla uyumludur.

## 实际应用(Use It)

Aşağıdaki test süreçlerinde çoğu AI eksikliği tespit edilebilir:

1. **训练前**: Ussample批次运行 `check_shapes`, giriş ve çıkış oranının beklenenlere uygun olduğunu doğrula­
2. **前 10 步**Kayıp, çıkış ve kullanım oranı`debug_print`, NaN olmadığını doğrula, ve sayısal değer aralığı mantıklıdır.
3. **训练期间**Bu nedenle, bu programın en iyi bir şekilde yapılması gereken bir şey var.
4. **出现故障时**: 失败位置加入 `breakpoint()`,交互式检查张量──
5. **性能方面**:分别测量数据加载、前向传播(Forward Pass) ve反向传播(Backward Pass) tüketimi zamanı.

## 交付成果(Gemiş Yap)

运行调试工具包脚本:

```bash
python phases/00-setup-and-tooling/12-debugging-and-profiling/code/debug_tools.py
```

`outputs/prompt-debug-ai-code.md`提供帮助诊断 AI 特有缺陷的提示词(Prompt)。

## 练习(Eğitimler)

1. 运行  İşlem`debug_tools.py`, aşama aşama okuyucuyu çıkarı­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­
2. Kullan .`cProfile`分析 training loop, find out the slowest function──
3. Kullan .`tracemalloc`找出数据加载流水线中分配内存最大代码行──
4. TenzorBoard'ı bir kez daha ayarlamak için, modelin uygun olup olmadığını belirleyin.
5. Eğitim döngüsünde kullanın`breakpoint()`, tatbikatı, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü, kontrolü ve kontrolü.

### 提示(İşaretler)

**练习 1。**运行  İşlem`python3 phases/00-setup-and-tooling/12-debugging-and-profiling/code/debug_tools.py`Ve her gösterim fonksiyonunun çıkışını okuyun. Sonra değiştirin.`demo_nan_detection`Orta model, çıkışın ortaya çıkmasını ve sıfırdan sonra yeniden çalışmasını sağlar.`detect_nan`                                                                                                                                                                                                                                                              

**练习 2。**Kullanım`python -m cProfile -s cumtime your_script.py`运行循环, veya `cProfile.Profile()`- Tamam. - Tamam.`cumtime`列'in ön birkaç satırı; bunlardan en uzun süren ve en yavaş olan işlev, kendi kodunuzun içindir.

**练习 3。**参照 `demo_memory_tracking`, DATALOAD  DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD DATALOAD  DATALOAD  DATALOAD   DATALOAD   DATALOAD DATALOAD       DATALOAD   DATALOAD         DATALOAD     DATALOAD                                                                                                                                                                  `tracemalloc.start()`, yüklenme bitince kullanılır`tracemalloc.take_snapshot()`❖ 打印 `snapshot.statistics("lineno")[:5]`İlk bölümde en fazla kayıtlı dosya ve sayı belirtilir.

**练习 4。**Her zaman kullanılır.`SummaryWriter`Kayıt eğitim kaybı ve onay kaybı, sonra çalıştır `tensorboard --logdir=runs` Eğer eğitim kaybı sürekli düşerse ve test kaybı tersine yükselerse, modelin uygunsuz olduğunu gösterir.

**练习 5。**Çember içi`loss.backward()`后插入 `breakpoint()`Ve bu da bir iş.`(Pdb)`提示符下打印 `x.shape`- Evet.`x.device`和 `next(model.parameters()).grad`Sonra içeri gir .`c`继续执行到下一步──
