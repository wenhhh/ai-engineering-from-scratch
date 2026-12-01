# Utilisation de LoRA avec QLoRA 微调(Fine-Tuning avec LoRA et QLoRA)

> Pour effectuer des modèles 7B, la modélisation complète nécessite 56 Go de stockage. Vous n'avez pas autant de stockage, la plupart des entreprises non plus. LoRA ne fait que s'entraîner à moins de 1% des paramètres, pour pouvoir modifier le même modèle dans le stockage de 6 Go. Ceci n'est pas un compromis: sur la plupart des tâches, sa qualité et la modélisation complète sont équivalentes.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 06 课（指令微调 / SFT）
**Time:** 约 75 分钟
**相关内容（Related）：**La première phase de la phase 10 est la réalisation de la phase de cycle de la FSE/DPO.

## Objectifs d'apprentissage)

- À l'orientation du modèle de formation, il est nécessaire de mettre en place un modèle de formation de niveau de concentration.
- 计算 LoRA 相比全量微调节省的参数:维度为 $d_{\text{model}}$Il est en train de mourir.$r$时, entraînement $2 \cdot r \cdot d$个参数, plutôt que $d^2$Je suis là.
- Utilisez QLoRA(4 位量化基座 + LoRA 适配器) petit modèle, pour le rendre capable d'être installé dans le GPU de niveau consommation 显存──
- Régler le modèle de base de loura pour le déployer et comparer avec la vitesse de calcul de l'adaptateur.

## 问题(Le problème)

Vous avez un modèle de base Llama 3 8B, espérons qu'il résoudra le problème, mais il y a des problèmes de coûts.

L'ensemble des paramètres de l'opération est de 8B, soit 80 milliards de paramètres, fp16 sous chaque paramètre, soit 2 caractères, il faut 16GB pour le chargement.

Une centaine de milliers de dollars de dollars ont été versés par les services de cloud.$3-4。在 50,000 个样本上训练 3 个轮次（epoch）需要 6-10 小时，每次实验花费 $30-40: Pour faire fonctionner les superparamètres 10 fois, rien n'a été déployé, on a dépensé 400 $.

扩展到Llama 3 70B 后,数字更惊人: 仅权重占140GB──你需要一个集群,每次实验花费超过100美元──

Il y a aussi des problèmes plus profonds. Le pouvoir de modification du modèle est considéré comme plus élevé; si l'on utilise des données de modification de support client, la capacité générale du modèle peut diminuer.

Vous avez besoin d'un modèle de formation avec moins de paramètres, moins de mémoire et moins de méthodes de connaissance.

## 概念(Le concept)

### LoRA: bas rang adaptation)

Edward Hu de Microsoft et ses collègues publié en juin 2021 LoRA。论文的洞见是:微调中的权重更新具有较低的内在排序──不必更新 4096x4096 权重矩阵中的全部1670万参数; les informations valides dans l'actualisation peuvent être capturées par rangées en 16 ou 32 matrices──

Les résultats de la recherche sont les suivants:

```math
y = Wx
```

Parmi eux $W$Oui $d_{\text{out}} \times d_{\text{in}}$Pour les projections de 4096x4096, il y a 16 777 216 paramètres.

LORA 结 $W$,并加入一个低秩分解:

```math
y = Wx + BAx
```

Parmi eux $B$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $(d_{\text{out}} \times r)$- Je suis désolé .$A$Pour$(r \times d_{\text{in}})$Il y a une autre chose.$r$远小于 $d$Il est généralement de 8 16 ou 32

Pour le$r=16$Les couches de 4096x4096:
- Parmi les éléments de base:
- Le nombre de points de vente est de 4096 x 16) + (16 x 4096) = 65 536 + 65 536 = 131 072
- Résultats de la réduction: 131,072 / 16,777,216 = 0,78%

Il suffit de faire 0,78% de formation pour obtenir 95 à 100% de qualité.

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

Un usage de la distribution de haute fréquence est initialisé, B est initialisé à zéro.

### 缩放因子:Alpha(Le facteur d'échelle:Alpha)

L' RAE  introduit des facteurs réduits $\alpha$, contrôler les résultats de la production:

```math
y = Wx + \frac{\alpha}{r} \cdot BAx
```

- Je suis là .$\alpha = r$时, réduire le nombre de fois à 1x.$\alpha = 2r$(connu en valeur) lorsque, réduire le multiplicateur à 2x. Ce superparamètre est indépendant du taux d'apprentissage de base, contrôlant le taux d'apprentissage de la voie LoRA.

实践建议:
- $\alpha = 2 \cdot \text{rank}$Il est également utilisé dans les écoles de la région.$\alpha = \text{rank}$)。
- $\alpha = \text{rank}$- Je vous en prie, mon ami.
- Plus haut $\alpha$Cela signifie que chaque étape est plus grande, peut accélérer la réception, peut également provoquer un déséquilibre.

### Dans quelles conditions l'application de la LORA est-elle utilisée ?

Le transformateur a de nombreuses couches de lignes, pas besoin de toutes les ajouter LoRA.

| 目标层（Target Layers） | 可训练参数（7B） | 质量 |
|--------------|----------------------|---------|
| 仅 q_proj | 4.7M | 好 |
| q_proj + v_proj | 9.4M | 更好 |
| q_proj + k_proj + v_proj + o_proj | 18.9M | 注意力层中最好 |
| 所有线性层（注意力 + MLP） | 37.7M | 收益有限，参数翻倍 |

Le meilleur équilibre de la multitude de tâches est q_proj + v_proj. Elle s'adresse à la recherche et à la projection de valeur de l'attention, à la gestion du modèle de concentration et à la production d'informations.

### 秩的选择(Sélection de rang)

秩 $r$控制适配的表达能力:

| 秩（Rank） | 每层可训练参数 | 最适合 |
|------|---------------------------|----------|
| 4 | 32,768 | 简单分类、情感分析 |
| 8 | 65,536 | 单领域问答、摘要 |
| 16 | 131,072 | 多领域任务、指令遵循 |
| 32 | 262,144 | 复杂推理、代码生成 |
| 64 | 524,288 | 多数任务收益递减 |
| 128 | 1,048,576 | 很少有充分理由使用 |

Hu 等人 a indiqué, pour des tâches simples,$r=4$已能捕获大部分适配──实践中最常选 $r=8$et $r=16$  $r=64$ Très peu améliorer la qualité, et commencer à perdre l'avantage de l'inventaire de LoRA 

### QLoRA:4 位量化 + LoRA(4-bit quantification + LoRA)

Tim Dettmers de l'Université de Washington et ses collègues publient en mai 2023 QLoRA。 son idée est de quantifier le modèle de base de l'examen à 4 points d'exactitude, en réinstallant le LoRA adaptateur de fp16.

Cela a considérablement changé la demande de mémoire:

| 方法 | 权重内存（7B） | 训练内存（7B） | 所需 GPU |
|--------|-------------------|---------------------|-------------|
| 全量微调（fp16） | 14GB | ~56GB | 1x A100 80GB |
| LoRA（fp16 基座） | 14GB | ~18GB | 1x A100 40GB |
| QLoRA（4 位基座） | 3.5GB | ~6GB | 1x RTX 3090 24GB |

QLoRA a trois contributions techniques:

**NF4（正态浮点 4 位，Normal Float 4-bit）**Le pouvoir du réseau neural est un nouveau type de données conçu pour le poids des réseaux de neurones. Le pouvoir du réseau neural est un élément majeur de la répartition normale.

**双重量化（Double quantization）**Le modèle de la double pondération est donc extra-occupation de 0,4 Go. La double pondération va quantifier ces constantes en fp8, la mise en vente est réduite à 0,1 Go.

**分页优化器（Paged optimizers）**L'optimisation de la page peut dépasser la GPU 显存. L'optimisation de la page peut utiliser NVIDIA 统一内存, automatiquement transférer l'optimisation de la page à la RAM du processeur, nécessitant une réinstallation.

### 质量问题 (la question de la qualité)

減量化基座会损害质量?多篇论文的结果如下:

| 方法 | MMLU（5 样本） | MT-Bench | HumanEval |
|--------|--------------|----------|-----------|
| 全量微调（Llama 2 7B） | 48.3 | 6.72 | 14.6 |
| LoRA r=16 | 47.9 | 6.68 | 14.0 |
| QLoRA r=16 (NF4) | 47.5 | 6.61 | 13.4 |
| QLoRA r=64 (NF4) | 48.1 | 6.70 | 14.2 |

$r=16$Le LORA de la plupart des bases de données diffère de 1% par rapport à la totalité des modèles.$r=16$Le QLoRA perd pas plus d'un centime.$r=64$Le QLoRA  fondamentale 追平全量微调, tout en réduisant 90% de la prise en charge du stockage ⋅

###  coûts réels

Dans 50 000 échantillons, il y a trois séries:

| 方法 | GPU | 时间 | 成本 |
|--------|-----|------|------|
| 全量微调 | 2x A100 80GB | 8 小时 | ~$32 |
| LoRA r=16 | 1x A100 40GB | 4 小时 | ~$8 |
| QLoRA r=16 | 1x RTX 4090 24GB | 6 小时 | ~$5 |
| QLoRA r=16（Unsloth） | 1x RTX 4090 24GB | 2.5 小时 | ~$2 |
| QLoRA r=16 | 1x T4 16GB | 12 小时 | ~$4 |

Le coût de QLoRA au-dessus du GPU de niveau de consommation est inférieur à celui d'un repas de midi. Cela explique pourquoi le secteur de l'ouverture des droits de l'homme a explosé en 2023, et explique également pourquoi chaque cadre d'entraînement ci-dessous fournit de manière implicite QLoRA en 2026.

### 2026 année PEFT 技术(La pile de PEFT 2026)

| 框架 | 定义 | 选择时机 |
|-----------|-----------|-----------|
| **Hugging Face PEFT** | 标准的 LoRA/QLoRA/DoRA/IA3 库 | 希望直接控制细节，且训练循环已使用 `transformers.Trainer` |
| **TRL** | HF 基于反馈的强化训练器（SFT、DPO、GRPO、PPO、ORPO） | SFT 后还需要 DPO/GRPO；构建于 PEFT 之上 |
| **Unsloth** | 以 Triton 内核重写前向/反向传播 | 希望速度提高 2-5 倍、显存减半且不损失准确率；适用 Llama/Mistral/Qwen 系列 |
| **Axolotl** | PEFT + TRL + DeepSpeed + Unsloth 的 YAML 配置封装 | 需要可复现、受版本控制的训练运行 |
| **LLaMA-Factory** | PEFT + TRL 之上的 GUI/CLI/API | 希望零代码微调；支持 100 多个模型系列 |
| **torchtune** | 原生 PyTorch 配方，无 `transformers` 依赖 | 希望依赖最少，且组织已统一使用 PyTorch |

经验法则:研究或一次性实验 → PEFT──可重复的生产流水线── 启用 Unsloth 内核的 Axolotl──临时原型── LLaMA-Factory──

### 合并适配器(Adapters de fusion)

L'entraînement se déroule en deux parties: un modèle de base et un petit adaptateur LoRA (généralement 10 à 100 Mo).

1. **保持分离**Pour différentes tâches, un modèle de base peut fournir plusieurs micro-modifications.

2. **永久合并**: calcul $W' = W + (\alpha/r) \cdot BA$, la résultat est conservé pour un nouveau modèle complet.

服务多个任务 (客服适配器、代码适配器、翻译适配器) 时保持分离;部署单一专用模型时合并──

组合多个适配器的高级合并技术:

- **TIES-Merging**(Yadav et similaire, 2023): réduire la valeur de la taille des paramètres, résoudre les conflits, réunir, réduire les perturbations entre les adaptateurs.
- **DARE**(Yu 等,2023): le résultat de la capacité de rassemblement est de la bonne volonté des gens.
- **任务算术（Task arithmetic）**En plus de la taille du modèle, les deux sont très bons.

### 何时不应微调(Quand pas à la réglage fine)

La petite modification est la troisième option, et non la première.

**第一：提示词工程（prompt engineering）。**写更好的系统提示词,添加少样本示例,使用思维链──这不花钱,几分钟就能完成──如果提示词已经满足80%的需求,你很可能不需要微调──

**第二：检索增强生成（RAG）。**Si le modèle a besoin de connaître vos données spécifiques, le processus de recherche est plus facile à maintenir.

**第三：微调（fine-tuning）。**Lorsque vous avez besoin de modèles pour utiliser des formules ou des formules spécifiques, vous ne pouvez pas les utiliser; lorsque vous avez besoin de modèles structurés pour les utiliser; lorsque vous avez besoin de petits modèles pour les utiliser; lorsque vous avez besoin de petits modèles pour les utiliser; lorsque vous avez besoin de petits modèles pour les utiliser; lorsque vous avez besoin de petits modèles pour les utiliser; lorsque vous avez besoin de petits modèles pour les utiliser; lorsque vous avez besoin de petits modèles pour les utiliser; lorsque vous avez besoin de petits modèles pour les utiliser; lorsque vous avez besoin de petits modèles pour les utiliser; lorsque vous ne pouvez pas supporter de petits modèles de formules ou de formules supplémentaires pour les utiliser; lorsque vous avez besoin de petits modèles pour les utiliser; lorsque vous avez besoin de petits modèles pour les utiliser; lorsque vous ne pouvez pas supporter de petits modèles pour les utiliser.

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

## 动手构建(Cachez-le)

Nous utilisons PyTorch pur de zéro pour réaliser LoRA, sans dépendre des réserves supplémentaires, ni de la magie. Vous construirez la couche LoRA, en injecterez le modèle, le modèle d'entraînement, le redépenser.

### 第 1 步: LORA 层 (La couche de la LORA)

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

Une utilisation de la valeur de l'aspect B est initiée à zéro.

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

Le niveau de formation est de base, seulement le niveau de formation est de base.

### 第 3 步:向模型注入 LoRA (Injecter le LoRA dans un modèle)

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

Avant de terminer chaque paramètre du modèle, recommencez à travers le modèle, trouvez le nom correspondant à l'objectif de la couche de ligne, remplacer par la version de l'emballage LoRA.

### 第 4 步: statistiques paramètres de comptage)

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

### 第 5 步:合并回权重(Merge Poids à la suite)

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

合并后 LoRA 层消失,适配已融入权重,模型大小与原来相同,没有推理开销──

### 第 6 步:模拟 QLoRA 量化(Simulation du QLoRA quantification)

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

Ce procédé permettra de cartographier 64 poids par groupe à 16 niveaux de séparation pour simuler la quantification à 4 bits.

### 第7 步: cycle de formation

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

### 第 8 步:完整演示(Préparation complète)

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

演示 Créer un petit modèle, insérer dans les deux niveaux LoRA, entraîner le poids après le train combiné et revenir à la fois.

## 实际使用(Use It)

借助 Hugging Face 生态, appliqué sur le modèle réel LoRA 约需 20 行代码:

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

 Pour QLoRA, ajouter des bits et desbytes 量化:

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

C'est ainsi que le modèle de base est maintenant utilisé pour le stockage de 4 bits, LoRA  Adapter à fp16  entraînement, entièrement configurable en 6 Go   Big Storage 

Utilisation de l'entraîneur de visage en étreinte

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

保存的适配器大小为10-100MB,基座模型不变──你可以在 Hugging Face Hub 分享适配器,无需重新分发完整模型──

## 交付产物(Envoyez-le)

Le programme de formation
- `outputs/prompt-lora-advisor.md`: vous aider à décider de la tâche spécifique LoRA 秩、目标模块及超参数的提示词。
- `outputs/skill-fine-tuning-guide.md`Le savoir-faire de la formation est le plus important dans la formation des personnes intelligentes.

## 练习(Les exercices)

1. **秩消融研究（Rank ablation study）。**Les résultats de la recherche de la position de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de la division de division de la division de la division de division de la division de division de la division de la division de division de division de la division de division de division de la division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division de division

2. **目标模块比较（Target module comparison）。** Modifier l'injection_lora, séparément seulement pour le niveau "0" 、 seulement pour le niveau "2" 、 seulement pour le niveau "4" ainsi que pour les trois niveaux ∞.

3. **量化误差分析（Quantization error analysis）。**获取训练后模型在量化_to_nf4 / dequantize_from_nf4 前后的权重矩阵,计算平均差、最大绝对差以及原始与重建权重的相关性──尝试 block_size 为 32、64、128、256──

4. **多适配器服务（Multi-adapter serving）。**Dans différents ensembles de données (index par nombre et index par nombre) entraînent deux LoRA 适配器并保存── seulement charger une seule fois le modèle de base, puis changer l'adaptateur, vérifier que les deux génèrent des sorties différentes à la même entrée── le système de production est de cette façon de fournir plusieurs modèles de micro-réglage à un seul base──

5. **合并与未合并推理（Merge vs. unmerged inference）。**Pour les mêmes 100 entrées, comparer LoRA 模型在 merge_lora_weights 前后的输出,验证它们一致(浮点容差 1e-5内) ・・・再测试两者推理速度:合并后应略快,因为只需要一次矩阵乘法,而不是两次──

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- Hu 等,LoRA:大语言模型的低秩适配(LoRA: Adaptation de bas rang des grands modèles de langage)(2021): proposé un original thesis de la méthode de décomposition des faibles langues, en GPT-3 175B 上以低至4 的秩测试──
- Dettmers 等,QLoRA:量化语言模型的高效微调(QLoRA: Efficient Finetuning of Quantized Language Models)(2023): introduction de NF4、双重量化、分页优化器, faire un seul张 48GB GPU qui peut être micro调 65B 模型──
- L'équipe de recherche de la société de l'éducation et de la santé (PEFT 库文档(huggingface.co/docs/peft):Hugging Face 生态中 LoRA、QLoRA 及其他参数高效方法的标准库──
- Yadav 等,TIES-Merger: resolver模型合并中的干扰(TIES-Merger: résoudre les interférences lors de la fusion des modèles)(2023):
- [Rafailov 等，《直接偏好优化：你的语言模型其实是奖励模型（Direct Preference Optimization: Your Language Model is Secretly a Reward Model）》（NeurIPS 2023）](https://arxiv.org/abs/2305.18290)Le programme de formation est basé sur la formation professionnelle et la formation professionnelle.
- [TRL 文档](https://huggingface.co/docs/trl/)- Le numéro de la liste:`SFTTrainer`- Je suis là.`DPOTrainer`- Je suis là.`KTOTrainer`及与 PEFT/bitsandbytes/Unsloth 集成接口的官方参考──
- [Unsloth 文档](https://docs.unsloth.ai/)La capacité de production est réduite de 0,5% à 0,5% en fonction de la densité de production.
- [Axolotl 文档](https://axolotl-ai-cloud.github.io/axolotl/):YAML 配置的多 GPU SFT/DPO/QLoRA 训练器;以配置即代码替代手写脚本──
