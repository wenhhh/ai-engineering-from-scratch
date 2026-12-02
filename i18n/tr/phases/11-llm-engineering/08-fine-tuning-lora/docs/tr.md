# LoRA ile QLoRA 微调 (LoRA ve QLoRA ile iyi ayarlama)

> 7B modelinde toplam miktarda mikromülasyon yapmak için 56GB'lik bir mikromülasyon gerekir. Çoğu şirket de bu kadar fazla mikromülasyon kullanmıyor. LoRA sadece %1'e kadar bir parametreden daha az eğitim alır. 6GB'lik bir mikromülasyonda aynı modelle çalışabilmek için çalışır.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 06 课（指令微调 / SFT）
**Time:** 约 75 分钟
**相关内容（Related）：**SYK 10 SFT/DPO döngüsünün gerçekleşmesinden ise bu döngüleri 2026 yılındaki PEFT araç kitlesine bağlayacaktır.

## 学习目标(Eğitim hedefleri)

- Önceki eğitim modelinin dikkat seviyesi düşük sıralama adaptasyon matçına (A 和 B) entegre edilsin.
- 計算 LoRA 相比全量微调节省 的参数:维度为 $d_{\text{model}}$、秩為 $r$时, training $2 \cdot r \cdot d$个参数, değil $d^2$- Evet.
- QLoRA kullanın. 4 位量化基座 + LoRA 适配器)
- LoRA'yı 权重合并回基座模型 olarak kullanmak ve 配件siz zamanın tahmin hızını karşılaştırmak için kullanmak.

## 问题(Problem)

Bir temel modeliniz var Llama 3 8B, umarım şirketin ifadesini kullanır.

Llama 3 8B'nin her bir parametre 80 milyar ėrmektesi var, fp16 ėrmektesi 2 ėrmektesi, sadece yükleme ağırlığı 16 GB gerektirir.

Bir A100 80GB 才勉强装载下――$3-4。在 50,000 个样本上训练 3 个轮次（epoch）需要 6-10 小时，每次实验花费 $30-40... 10 deney için süper parameter çalıştırmak için, henüz hiçbir şey dağıtılmamış, 400 dolar harcadık.

Llama 3 70B'ye kadar genişletildi, sayı daha şaşırtıcı: sadece 140GB'yi ağırlıklandırıyor.

Daha derin bir sorun var. Tüm miktarda değişiklikler yapma hakkı; müşteri desteği verileri kullanılırsa, modelin genel kullanım kapasitesi düşebilir.

Daha az antrenman gereklidir, daha az hafıza kullanılır ve modelin zaten bilinen yöntemlerini bozmıyor.

## 概念(Konsep)

### LoRA:低秩适配(Uzun Rank Adaptasyon)

Microsoft'un Edward Hu ve meslektaşları LoRA'yı Haziran 2021'de yayınladılar.

Matematik performans aşağıda gösterilmiştir:

```math
y = Wx
```

İçlerinden $W$Evet .$d_{\text{out}} \times d_{\text{in}}$矩阵── 4096x4096'ın dikkat çekme projesine göre toplam 16.777.216 个参数──

LoRA 结 $W$,并加入一个低秩分解:

```math
y = Wx + BAx
```

İçlerinden $B$Şekil:$(d_{\text{out}} \times r)$- Evet .$A$Çı$(r \times d_{\text{in}})$▽ 秩$r$远小于 $d$Genellikle 8 ̊16 veya 32 ̊

- Evet .$r=16$Bu 4096x4096 层:
- İlk elementler: 4996 x 4096 = 16 777 216
- LoRA 参数:(4096 x 16) + (16 x 4096) = 65,536 + 65,536 = 131,072
- 缩减后的比例:131,072 / 16,777,216 = 0,78%

Sadece %0.78'lik bir antrenman yaparsanız, %95-100'lik bir kalite elde edebilirsiniz.

```mermaid
graph LR
    X["输入 x"] --> W["冻结的 W (d x d)"]
    X --> A["A (r x d)"]
    A --> B["B (d x r)"]
    W --> Plus["+（合并）"]
    B --> Plus
    Plus --> Y["输出 y"]

    style W fill:#1a1a2e,stroke:#e94560,color:#fff
    style A fill:#0f3460,stroke:#16213e,color:#fff
    style B fill:#0f3460,stroke:#16213e,color:#fff
```

Bir kullanışlı yüksek dağılım başlangıcı, B başlangıcı sıfırdır. Bu nedenle LoRA başlangıç katkısı sıfırdır.

### 缩放因子:Alpha(Skaling Factor: Alpha)

LoRA 引入缩放因子 $\alpha$, kontrol altında düzenlenme , çıkışın etkisine olan etkisi:

```math
y = Wx + \frac{\alpha}{r} \cdot BAx
```

- Evet .$\alpha = r$时, 缩放倍数为 1x──当$\alpha = 2r$(常见默认值) olarak, çarpma sayısı 2x olarak azaltılır. Bu süperparamantal, temel öğrenme oranından bağımsızdır.

实践建议:
- $\alpha = 2 \cdot \text{rank}$Yaptığı yazıların çoğu deney kullanımı$\alpha = \text{rank}$)。
- $\alpha = \text{rank}$1x 缩放, konserve ama sabit.
- Daha yüksek .$\alpha$Yani her adım daha büyük, daha hızlı gelir, daha da kararsızlık yaratabilir.

### Hangi aşamada LoRA uygulamak için

Transformer çok sayıda liner katmanı vardır, LoRA'yı eklemek zorunda değil.

| 目标层（Target Layers） | 可训练参数（7B） | 质量 |
|--------------|----------------------|---------|
| 仅 q_proj | 4.7M | 好 |
| q_proj + v_proj | 9.4M | 更好 |
| q_proj + k_proj + v_proj + o_proj | 18.9M | 注意力层中最好 |
| 所有线性层（注意力 + MLP） | 37.7M | 收益有限，参数翻倍 |

Çoğu görev için en iyi dengeleme noktası ise q_proj + v_proj olacaktır. Bu, kendi dikkatini çekerek sorgu ve değer projesi, kontrol modelinin neyi kontrol etmesini ve neyi çekmesini hedefliyor. MLP katmanına katılırsa kod üretimi ve diğer karmaşık görevlere yardımcı olur.

### 秩的选择(Rank Seçimi)

秩                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            $r$控制适配的表达能力:

| 秩（Rank） | 每层可训练参数 | 最适合 |
|------|---------------------------|----------|
| 4 | 32,768 | 简单分类、情感分析 |
| 8 | 65,536 | 单领域问答、摘要 |
| 16 | 131,072 | 多领域任务、指令遵循 |
| 32 | 262,144 | 复杂推理、代码生成 |
| 64 | 524,288 | 多数任务收益递减 |
| 128 | 1,048,576 | 很少有充分理由使用 |

Bu, basit görevler için,$r=4$已能捕获大部分适配──实践中最常选 $r=8$和 $r=16$                                                                                                                                                                                                                                                              $r=64$Lora'nın kayda sahipliği çok az iyileşmeye başladı.

### QLoRA:4 位量化 + LoRA(4-Bit Kvantizasyon + LoRA)

Washington Üniversitesi'nden Tim Dettmers ve meslektaşları 2023 Mayıs ayında yayınlanan QLoRA;; düşüncesi, bir temel modelinin 4 bit kesinliğe boyutlandırılması, yeniden yüklenmesi ve fp16'nın LoRA 适配器¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

Bu, bellek ihtiyacını büyük ölçüde değiştirdi:

| 方法 | 权重内存（7B） | 训练内存（7B） | 所需 GPU |
|--------|-------------------|---------------------|-------------|
| 全量微调（fp16） | 14GB | ~56GB | 1x A100 80GB |
| LoRA（fp16 基座） | 14GB | ~18GB | 1x A100 40GB |
| QLoRA（4 位基座） | 3.5GB | ~6GB | 1x RTX 3090 24GB |

QLoRA üç teknik katkı sağladı:

**NF4（正态浮点 4 位，Normal Float 4-bit）**NF4 16 ısılama seviyesini standart normal dağılımın ayrım noktasına yerleştirecek, bilgi teorisi açısından, normal dağılım verilerine en iyi ısıracak.

**双重量化（Double quantization）**: Kütle sıkılıkların kendi içinde de kayda yer alması gerekir. Her grup 64 个权重需要一个 fp32 缩放因子(4 字节),7B 模型因此额外占用0.4GB──双重量化将这些常数化为 fp8,把开销降至0.1GB──单项虽然小,累积起来也可观──

**分页优化器（Paged optimizers）**: training长序列时,优化器状态(Adam'ın动量和方差) 显存的 GPU 超越可能. 显存的部分. 显存耗尽时,自动将页面优化器状态转换到CPU RAM,需要时再换回.

### 质量问题 (Kaliteti sorusu)

減量基座会損害質量?多篇论文'ın sonuçları aşağıdakiler:

| 方法 | MMLU（5 样本） | MT-Bench | HumanEval |
|--------|--------------|----------|-----------|
| 全量微调（Llama 2 7B） | 48.3 | 6.72 | 14.6 |
| LoRA r=16 | 47.9 | 6.68 | 14.0 |
| QLoRA r=16 (NF4) | 47.5 | 6.61 | 13.4 |
| QLoRA r=64 (NF4) | 48.1 | 6.70 | 14.2 |

$r=16$LoRA'nın çoğunluktaki temel oranlarda %1 oranında farklılıkları vardır.$r=16$Bir yüz noktaya kadar kaybeden bir KLORA'dır.$r=64$Bu, %90'lık bir miktarda kayda sahipliği azaltarak 基本追平全量微调.

### 实际成本(Real World Cost)

50 bin numune üzerinde küçük düzen Llama 3 8B(3 个轮次):

| 方法 | GPU | 时间 | 成本 |
|--------|-----|------|------|
| 全量微调 | 2x A100 80GB | 8 小时 | ~$32 |
| LoRA r=16 | 1x A100 40GB | 4 小时 | ~$8 |
| QLoRA r=16 | 1x RTX 4090 24GB | 6 小时 | ~$5 |
| QLoRA r=16（Unsloth） | 1x RTX 4090 24GB | 2.5 小时 | ~$2 |
| QLoRA r=16 | 1x T4 16GB | 12 小时 | ~$4 |

单张消费级 GPU'nın üstündeki QLoRA maliyeti bir öğle yemeği kadar düşüktür. Bu açıklama, açık hüküm ve nüfuzlu mikro 调ucunun 2023 yılında neden patladığı ve aşağıdaki her eğitim çerçevesinin 2026 yılında tümüyle QLoRA'yı neden sağladığını açıklıyor.

### 2026 yıl PEFT 技术(2026 PEFT yığın)

| 框架 | 定义 | 选择时机 |
|-----------|-----------|-----------|
| **Hugging Face PEFT** | 标准的 LoRA/QLoRA/DoRA/IA3 库 | 希望直接控制细节，且训练循环已使用 `transformers.Trainer` |
| **TRL** | HF 基于反馈的强化训练器（SFT、DPO、GRPO、PPO、ORPO） | SFT 后还需要 DPO/GRPO；构建于 PEFT 之上 |
| **Unsloth** | 以 Triton 内核重写前向/反向传播 | 希望速度提高 2-5 倍、显存减半且不损失准确率；适用 Llama/Mistral/Qwen 系列 |
| **Axolotl** | PEFT + TRL + DeepSpeed + Unsloth 的 YAML 配置封装 | 需要可复现、受版本控制的训练运行 |
| **LLaMA-Factory** | PEFT + TRL 之上的 GUI/CLI/API | 希望零代码微调；支持 100 多个模型系列 |
| **torchtune** | 原生 PyTorch 配方，无 `transformers` 依赖 | 希望依赖最少，且组织已统一使用 PyTorch |

经验法则: 研究或一次性实验 → PEFT──可重复的生产流水线 → 启用 Unsloth 内核的 Axolotl──临时原型 → LLaMA-Factory──

### 合并适配器(Birleştirme Adaptörleri)

结的基座模型和一个小型LoRA 适配器 (genellikle 10-100MB) ︎

1. **保持分离**Bir temel model kullanmak için farklı görevler için bir çok küçük değişiklikler sağlar.

2. **永久合并**:计算 $W' = W + (\alpha/r) \cdot BA$, sonucu yeni tam model olarak saklayın.

服务多个任务(客服适配器、代码适配器、翻译适配器) ayrılığa düşen;部署单一专用模型时合并──

组合多个适配器的高级合并技术:

- **TIES-Merging**(Yadav 等,2023): 剪幅值小的参数,解决符号冲突,再合并,减少适配器之间的干扰──
- **DARE**(Yu 等,2023): 合并前随机丢弃部分适配器参数,并重新缩放其余参数──组合能力的效果出人意料地好──
- **任务算术（Task arithmetic）**Bu nedenle, bu yöntemlerin birbiriyle birlikte kullanılması için, bir diğer yöntem de kullanılır.

### 何时不应微调 (Ne zaman değil)

微调是第三选择,而非第一选择──

**第一：提示词工程（prompt engineering）。**写更好的系统提示词,添加少样本示例,使用思维链──这不花钱,几分钟就能完成──如果提示词已经满足了80%的需求,你很可能不需要微调──

**第二：检索增强生成（RAG）。**Eğer model belirli verileri öğrenmek isterse, bilgiyi daha kolay ve daha kolay korumak için daha kolay bir bilgi kaynağı olarak kullanmak gerekir.

**第三：微调（fine-tuning）。**Eğer model kullanıyorsanız, belirli bir biçim, biçim veya düşünce biçimi kullanımı mümkün değildir; eğer uyumlu yapısal çıkış kullanımı gerekiyorsa; eğer küçük model kullanımı için büyük model kullanımı gerekiyorsa; eğer geç kalmak önemlidirse ve daha az örnek kullanımı için yeterli değildirsa;

```mermaid
graph TD
    Start["需要改善模型行为？"] --> PE["尝试提示词工程"]
    PE -->|"有效"| Done["交付"]
    PE -->|"还不够"| RAG["需要外部知识？"]
    RAG -->|"是"| RAGBuild["构建 RAG 流水线"]
    RAG -->|"否，需要改变风格/格式"| FT["使用 LoRA/QLoRA 微调"]
    RAGBuild -->|"有效"| Done
    RAGBuild -->|"还需要改变风格"| FT
    FT --> Done

    style Start fill:#1a1a2e,stroke:#e94560,color:#fff
    style Done fill:#0f3460,stroke:#16213e,color:#fff
```

```figure
lora-params
```

## 动手构建(Build It)

Biz tam PyTorch kullanıyoruz LoRA'yı gerçekleştirmek için, fazladan kaynaklara da bağımlı değiliz.

### 第 1 步: LoRA 层 (LoRA katmanı)

```python
import torch
import torch.nn as nn
import math

class LoRALayer(nn.Module):
    def __init__(self, in_features, out_features, rank=8, alpha=16):
        super().__init__()
        self.rank = rank
        self.alpha = alpha
        self.scaling = alpha / rank

        self.A = nn.Parameter(torch.randn(in_features, rank) * (1 / math.sqrt(rank)))
        self.B = nn.Parameter(torch.zeros(rank, out_features))

    def forward(self, x):
        return (x @ self.A @ self.B) * self.scaling
```

Bir kullanım küçültülmesinden sonra, B başlangıç olarak sıfır olarak başlar.

### 第 2 步:LoRA 包装的线性层(LoRA-Wrapped Linear Layer)

```python
class LinearWithLoRA(nn.Module):
    def __init__(self, linear, rank=8, alpha=16):
        super().__init__()
        self.linear = linear
        self.lora = LoRALayer(
            linear.in_features, linear.out_features, rank, alpha
        )

        for param in self.linear.parameters():
            param.requires_grad = False

    def forward(self, x):
        return self.linear(x) + self.lora(x)
```

İlk liniyel katman, sadece LoRA 参数(A 和 B) antren edilebilir.

### 第 3 步:向模型注入 LoRA (LoRA'yı bir modele enjekte et)

```python
def inject_lora(model, target_modules, rank=8, alpha=16):
    for param in model.parameters():
        param.requires_grad = False

    lora_layers = {}
    for name, module in model.named_modules():
        if isinstance(module, nn.Linear):
            if any(t in name for t in target_modules):
                parent_name = ".".join(name.split(".")[:-1])
                child_name = name.split(".")[-1]
                parent = dict(model.named_modules())[parent_name]
                lora_linear = LinearWithLoRA(module, rank, alpha)
                setattr(parent, child_name, lora_linear)
                lora_layers[name] = lora_linear
    return lora_layers
```

Ön结模型中的每个参数,再遍历模型树,找到名称匹配目标的线性层, LoRA 包装版本的替换――整个模型中只有 LoRA 的A、B 矩阵可训练──

### 第 4 步:统计参数(Sahit Parametre)

```python
def count_parameters(model):
    total = sum(p.numel() for p in model.parameters())
    trainable = sum(p.numel() for p in model.parameters() if p.requires_grad)
    frozen = total - trainable
    return {
        "total": total,
        "trainable": trainable,
        "frozen": frozen,
        "trainable_pct": 100 * trainable / total if total > 0 else 0
    }
```

### 第 5 步:合并回权重(Merge Weights Back)

```python
def merge_lora_weights(model):
    for name, module in model.named_modules():
        if isinstance(module, LinearWithLoRA):
            with torch.no_grad():
                merged = (
                    module.lora.A @ module.lora.B
                ) * module.lora.scaling
                module.linear.weight.data += merged.T
            parent_name = ".".join(name.split(".")[:-1])
            child_name = name.split(".")[-1]
            if parent_name:
                parent = dict(model.named_modules())[parent_name]
            else:
                parent = model
            setattr(parent, child_name, module.linear)
```

合并后 LoRA 层消失,适配已融入权重,模型大小与原来相同,推理开销不存在.

### 第 6 步:模拟 QLoRA 量化(Simulated QLoRA Quantization)

```python
def quantize_to_nf4(tensor, block_size=64):
    blocks = tensor.reshape(-1, block_size)
    scales = blocks.abs().max(dim=1, keepdim=True).values / 7.0
    scales = torch.clamp(scales, min=1e-8)
    quantized = torch.round(blocks / scales).clamp(-8, 7).to(torch.int8)
    return quantized, scales

def dequantize_from_nf4(quantized, scales, original_shape):
    dequantized = quantized.float() * scales
    return dequantized.reshape(original_shape)
```

Bu şekilde, her grupta 64 ̊ ağırlık haritası 16 ̊ ayrılık seviyesine kadar görüntülenerek 4 ̊ bit ölçümüne benzer şekilde üretilecek.

### 第7 步: eğitim döngüsü

```python
def train_lora(model, data, epochs=5, lr=1e-3, batch_size=4):
    optimizer = torch.optim.AdamW(
        [p for p in model.parameters() if p.requires_grad], lr=lr
    )
    criterion = nn.MSELoss()

    losses = []
    for epoch in range(epochs):
        epoch_loss = 0.0
        n_batches = 0
        indices = torch.randperm(len(data["inputs"]))

        for i in range(0, len(indices), batch_size):
            batch_idx = indices[i:i + batch_size]
            x = data["inputs"][batch_idx]
            y = data["targets"][batch_idx]

            output = model(x)
            loss = criterion(output, y)

            optimizer.zero_grad()
            loss.backward()
            optimizer.step()

            epoch_loss += loss.item()
            n_batches += 1

        avg_loss = epoch_loss / n_batches
        losses.append(avg_loss)

    return losses
```

### 第 8 步:完整演示(Tüm Demo)

```python
def demo():
    torch.manual_seed(42)
    d_model = 256
    n_classes = 10

    model = nn.Sequential(
        nn.Linear(d_model, 512),
        nn.ReLU(),
        nn.Linear(512, 512),
        nn.ReLU(),
        nn.Linear(512, n_classes),
    )

    n_samples = 500
    x = torch.randn(n_samples, d_model)
    y = torch.randint(0, n_classes, (n_samples,))
    y_onehot = torch.zeros(n_samples, n_classes).scatter_(1, y.unsqueeze(1), 1.0)

    data = {"inputs": x, "targets": y_onehot}

    params_before = count_parameters(model)

    lora_layers = inject_lora(
        model, target_modules=["0", "2"], rank=8, alpha=16
    )

    params_after = count_parameters(model)

    losses = train_lora(model, data, epochs=20, lr=1e-3)

    merge_lora_weights(model)
    params_merged = count_parameters(model)

    return {
        "params_before": params_before,
        "params_after": params_after,
        "params_merged": params_merged,
        "losses": losses,
    }
```

演示 oluşturmak bir küçük model, iki katın içinde LoRA'yı enjekte etmek, eğitimden sonra ağırlığı toplamak ve geri dönmek. LoRA  eğitim sırasında, antrenman parametreleri %1'e kadar düşer, toplamak ve orijinal yapıları yeniden oluşturmak için kullanılır.

## 实际使用(Yapın)

借助 Hugging Face 生态, gerçek modelde uygulan LoRA 约需 20 行代码:

```python
from transformers import AutoModelForCausalLM, AutoTokenizer
from peft import LoraConfig, get_peft_model, TaskType

model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-3.1-8B")
tokenizer = AutoTokenizer.from_pretrained("meta-llama/Llama-3.1-8B")

lora_config = LoraConfig(
    task_type=TaskType.CAUSAL_LM,
    r=16,
    lora_alpha=32,
    lora_dropout=0.05,
    target_modules=["q_proj", "v_proj"],
)

model = get_peft_model(model, lora_config)
model.print_trainable_parameters()
```

QLoRA için bit ve bytes 量化 ekleyin:

```python
from transformers import BitsAndBytesConfig

bnb_config = BitsAndBytesConfig(
    load_in_4bit=True,
    bnb_4bit_quant_type="nf4",
    bnb_4bit_compute_dtype=torch.bfloat16,
    bnb_4bit_use_double_quant=True,
)

model = AutoModelForCausalLM.from_pretrained(
    "meta-llama/Llama-3.1-8B",
    quantization_config=bnb_config,
    device_map="auto",
)

model = get_peft_model(model, lora_config)
```

İşte böyle. Eğitim döngüsü ve veri akışı değişmez.

Üstünü Kucaklayan Yüz Eğitimi 訓練:

```python
from transformers import TrainingArguments, Trainer
from datasets import load_dataset

dataset = load_dataset("tatsu-lab/alpaca", split="train[:5000]")

training_args = TrainingArguments(
    output_dir="./lora-llama",
    num_train_epochs=3,
    per_device_train_batch_size=4,
    gradient_accumulation_steps=4,
    learning_rate=2e-4,
    fp16=True,
    logging_steps=10,
    save_strategy="epoch",
    optim="paged_adamw_8bit",
)

trainer = Trainer(
    model=model,
    args=training_args,
    train_dataset=dataset,
)

trainer.train()

model.save_pretrained("./lora-adapter")
```

保存的适配器大小为10-100MB,基座模型不变── You can share the adapter at Hugging Face Hub, no need to redistribute the complete model──

## 交付产物(Gemiş Ol)

本课产 出:
- `outputs/prompt-lora-advisor.md`: size belirli görevler için yardımcı olmak için karar vermek için LoRA 秩、目標模块及超参数的提示词──
- `outputs/skill-fine-tuning-guide.md`Bilgelik hakkında bilgi almak için:

## 练习(Eğitimler)

1. **秩消融研究（Rank ablation study）。**Bölüm 2、4、8、16、32、64 运行演示, diagram final loss with ranking relation── 收益递减点,即 秩倍不再让损失减半位置── 256 维特征上的简单分类任务,该点应在 r=8-16 左右──

2. **目标模块比较（Target module comparison）。**修正 inject_lora,分別のみ针对層 "0"、のみ针对層 "2"、のみ针对層 "4" 以及全部三層── her değişken için 20 rün, karşılaştırma hızını ve son kaybını uygulayabilir.

3. **量化误差分析（Quantization error analysis）。**获取训练后模型在量化_to_nf4 / dequantize_from_nf4 前后的权重矩阵,计算平均差、最大绝对差以及原始与重建权重的相关性──尝试 block_size 为 32、64、128、256──

4. **多适配器服务（Multi-adapter serving）。**İki LoRA 适配器并保存── yalnızca bir kez基座 modeli yükleyip, sonra adaptörü değiştirerek, aynı giriş için farklı çıkışlar üretmek üzere iki farklı giriş yapmayı denetlemeyi deneyin.

5. **合并与未合并推理（Merge vs. unmerged inference）。**Aynı 100 girişe göre, LoRA modeli ile birleştirilme ve birleştirilme şeklinde birleştirilme şeklinde birleştirilme şeklinde birleştirilme şeklinde birleştirilme şeklinde birleştirilme şeklinde birleştirilme şeklinde birleştirilme şeklinde birleştirilme şeklinde birleştirilme şeklinde birleştirilme şeklinde birleştirilme şeklinde birleştirilme şeklinde birleştirilme şeklinde birleştirilme şeklinde birleştirilme şeklinde birleştiril.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 低秩适配（LoRA） | “高效微调” | 冻结基座权重，训练两个小矩阵 A、B，其乘积近似完整权重更新 |
| 量化 LoRA（QLoRA） | “在笔记本上微调” | 以 4 位 NF4 加载基座，在其上以 fp16 训练 LoRA 适配器，使 7B 微调可在 6GB 显存内完成 |
| 秩（Rank，r） | “模型能学多少” | A、B 矩阵的内维度；控制表达能力与参数量的权衡 |
| Alpha | “LoRA 学习率” | 应用于 LoRA 输出的缩放因子；$\alpha/r$ 缩放适配对最终输出的贡献 |
| 正态浮点 4 位（NF4） | “4 位量化” | 量化级别位于正态分布分位点的 4 位数据类型，对神经网络权重最优 |
| 适配器（Adapter） | “训练得到的小部分” | 独立保存为文件（10-100MB）的 LoRA A、B 矩阵，可加载到基座模型的任意副本上 |
| 目标模块（Target modules） | “在哪些层使用 LoRA” | 注入 LoRA 适配器的特定线性层（q_proj、v_proj 等） |
| 合并（Merging） | “融入进去” | 计算 $W + (\alpha/r) \cdot BA$ 并替换原始权重，消除推理时适配器开销 |
| 分页优化器（Paged optimizers） | “训练别 OOM” | GPU 显存耗尽时，将优化器状态（Adam 动量、方差）卸载到 CPU |
| 灾难性遗忘（Catastrophic forgetting） | “微调破坏了其他一切” | 更新全部权重导致模型失去先前学会的能力 |

## 延伸阅读(Daha Fazla Okumak)

- Hu 等,LoRA:大语言模型的低秩适配(LoRA: Large Language Models'ın Düşük Ranklı Adaptasyonu)(2021): low秩分解方法の原始论文, GPT-3 175B 上以低至4 の秩测试に提出された.
- Dettmers 等,QLoRA:量化语言模型的高效微调(QLoRA: Quantized Language Models'in Verimli Finetuning)(2023): NF4、双重量化、分页优化器,使单张 48GB GPU 可以微调 65B 模型──
- PEFT 库文档(huggingface.co/docs/peft):Hugging Face 生态中 LoRA、QLoRA 及其他参数高效方法的标准库──
- Yadav 等,TIES-Merging: solve模型合并中的干扰(TIES-Merging: Merging Models) (2023):
- [Rafailov 等，《直接偏好优化：你的语言模型其实是奖励模型（Direct Preference Optimization: Your Language Model is Secretly a Reward Model）》（NeurIPS 2023）](https://arxiv.org/abs/2305.18290)SFT'den sonra yapılan tercihler, ödüller için ödüller alınmamalıdır.
- [TRL 文档](https://huggingface.co/docs/trl/)- ...`SFTTrainer`- Evet.`DPOTrainer`- Evet.`KTOTrainer`及与 PEFT/bitsandbytes/Unsloth 集成接口的官方参考──
- [Unsloth 文档](https://docs.unsloth.ai/): 让微调吞吐量翻倍、内存减半的融合内核; TRL 底层的性能层──
- [Axolotl 文档](https://axolotl-ai-cloud.github.io/axolotl/)YAML 配置的多 GPU SFT/DPO/QLoRA 训练器;以配置即代码替代手写脚本──
