# Use LoRA e QLoRA 微调(Fine-Tuning com LoRA & QLoRA)

> Para um modelo 7B, uma micro-mudança total requer 56 GB de armazenamento. Você não tem tanto armazenamento, a maioria das empresas também não. LoRA apenas treina menos de 1% de parâmetros, para poder micro-mudançar com um modelo em 6 GB de armazenamento.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 06 课（指令微调 / SFT）
**Time:** 约 75 分钟
**相关内容（Related）：**阶段 10 从零实现 SFT/DPO 循环──本课将这些循环连接到2026年的PEFT 工具套件 (PEFT、TRL、Unsloth、Axolotl、LLaMA-Factory) ⋅

## Objectivos de aprendizagem)

- Para o modelo de preparação, a concentração de atenção é injectada em uma matriz de ajustamento de nível baixo (A e B), realizando o LoRA.
- 计算 LoRA 相比全量微调节省 的参数:维度为 $d_{\text{model}}$、秩為 $r$时, treinamento $2 \cdot r \cdot d$个参数, em vez de $d^2$- Não.
- Utilize QLoRA(4 位量化基座 + LoRA 适配器) micro调模型, fazer-lhe capaz de ser instalado em GPU de nível de consumo 显存──
- Para a implementação, o LoRA 权重合并回基座模型, comparado com a velocidade de cálculo do não-adaptador.

## 问题(O problema)

Você tem um modelo base Llama 3 8B, espera que ele seja usado para resolver o problema, mas há um problema de custos.

Llama 3 8B tem 80 bilhões de parâmetros, fp16 下 cada parâmetro ocupa 2 字节, apenas carga de peso requer 16GB. Treinamento também requer gradiente.

Uma A100 80GB 才勉强装得下――在云服务商那里,两张A100 每小时收费 $3-4。在 50,000 个样本上训练 3 个轮次（epoch）需要 6-10 小时，每次实验花费 $30-40: "Para fazer 10 experiências, já gastaram 400 dólares sem o que fosse implementado".

 expandindo para Llama 3 70B 后, números mais surpreendentes: apenas o peso ocupa 140GB── você precisa de um grupo, cada experiência custa mais de US $ 100──

Há também questões mais profundas. O poder de propriedade de modificar o modelo é muito maior; se usar o apoio ao cliente, a capacidade de utilização do modelo pode diminuir. Isto é chamado de esquecimento catastrófico.

Você precisa de um método de treinamento com menos parâmetros, menor ocupação de memória e não prejudicar o modelo de métodos já conhecidos.

## 概念(O conceito)

### LoRA: baix秩适配 (Adaptação de baixo nível)

Edward Hu da Microsoft e seus colegas publicaram em 6 de 2021 LoRA。论文的洞见是:微调中的权重更新具有较低的内在排序──不必更新 4096x4096 权重矩阵中的全部1670万参数;有效信息可以由排序为16或32的矩阵捕获──

Matemática:

```math
y = Wx
```

Entre eles $W$Sim $d_{\text{out}} \times d_{\text{in}}$矩阵── para 4096x4096 de projeção de atenção, total de 16.777.216 个参数──

LoRA 结 $W$,并加入一个低秩分解:

```math
y = Wx + BAx
```

Entre eles $B$de forma$(d_{\text{out}} \times r)$- Não .$A$Por$(r \times d_{\text{in}})$◯ ◯ ◯$r$远小于 $d$Normalmente, 8 16 ou 32

Para o$r=16$de 4096x4096 层:
- Parâmetros primitivos: 4996 x 4096 = 16.777.216
- LoRA 参数:(4096 x 16) + (16 x 4096) = 65,536 + 65,536 = 131,072
- 缩减后比例:131,072 / 16,777,216 = 0,78%

Apenas se treinar com 0,78% de parâmetros, conseguiremos obter 95-100% de qualidade.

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

A utilização de alta distribuição inicial, B inicial é zero. Portanto, a contribuição inicial do LoRA é zero, o modelo começa a treinar a partir do comportamento original, gradualmente a aprender a adaptar-se.

### 缩放因子:Alpha ((O Fator de Escalada: Alpha)

LoRA 引入缩放因子 $\alpha$, controlar baixos rangos de actualização sobre o grau de impacto da produção:

```math
y = Wx + \frac{\alpha}{r} \cdot BAx
```

- Não .$\alpha = r$时, reduzido a multiplicar por 1x.$\alpha = 2r$(conveniente valor de referência) quando, multiplicando-se em 2x, este superparâmetro é independente da taxa de aprendizagem básica, controlando a taxa de aprendizagem do caminho do LoRA.

实践建议:
- $\alpha = 2 \cdot \text{rank}$É comunhão comum                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         $\alpha = \text{rank}$)。
- $\alpha = \text{rank}$- Não, não. - Não, não.
- Mais alto.$\alpha$Significa que cada passo é maior, pode aumentar a receita, também pode causar instabilidade.

### Em que está aplicando o LoRA?

Transformador tem muitas camadas lineares, não necessariamente todas adicionadas LoRA.

| 目标层（Target Layers） | 可训练参数（7B） | 质量 |
|--------------|----------------------|---------|
| 仅 q_proj | 4.7M | 好 |
| q_proj + v_proj | 9.4M | 更好 |
| q_proj + k_proj + v_proj + o_proj | 18.9M | 注意力层中最好 |
| 所有线性层（注意力 + MLP） | 37.7M | 收益有限，参数翻倍 |

O melhor equilíbrio de muitas tarefas é q_proj + v_proj. É orientado para a pesquisa e projeção de valor na auto-atenção, controlar o modelo de atenção e extrair o que é a informação.

### 秩的选择(Rank Seleção)

秩                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            $r$控制适配的表达能力:

| 秩（Rank） | 每层可训练参数 | 最适合 |
|------|---------------------------|----------|
| 4 | 32,768 | 简单分类、情感分析 |
| 8 | 65,536 | 单领域问答、摘要 |
| 16 | 131,072 | 多领域任务、指令遵循 |
| 32 | 262,144 | 复杂推理、代码生成 |
| 64 | 524,288 | 多数任务收益递减 |
| 128 | 1,048,576 | 很少有充分理由使用 |

Hu 等人 demonstrou, para tarefas simples,$r=4$Já conseguimos capturar a maior parte dos adaptados.$r=8$和 $r=16$                                                                                                                                                                                                                                                              $r=64$ Muito pouco melhorando a qualidade, e começando a perder o vantagem de memória do LoRA.

### QLoRA:4 位量化 + LoRA(4-Bit Quantização + LoRA)

Tim Dettmers, da Universidade de Washington, e seus colegas publicaram em maio de 2023 o QLoRA。 seu pensamento é quantificar o modelo de base do final para precisão de 4 bits, reinstalar o LoRA 适配器 fp16.

Isso mudou drasticamente a demanda de memória:

| 方法 | 权重内存（7B） | 训练内存（7B） | 所需 GPU |
|--------|-------------------|---------------------|-------------|
| 全量微调（fp16） | 14GB | ~56GB | 1x A100 80GB |
| LoRA（fp16 基座） | 14GB | ~18GB | 1x A100 40GB |
| QLoRA（4 位基座） | 3.5GB | ~6GB | 1x RTX 3090 24GB |

QLoRA tem três contribuições técnicas:

**NF4（正态浮点 4 位，Normal Float 4-bit）**O poder da rede neuronal é um novo tipo de dados, especialmente concebido para o peso da rede neuronal. O poder da rede neuronal é um importante elemento de conformidade com a distribuição normal. O NF4 coloca 16 níveis de quantificação em pontos de distribuição normais, de um ponto de vista informático, para o melhor dos dados distribuídos em estado normal.

**双重量化（Double quantization）**O modelo de pesagem de 64 bits requer um fp32 缩放因子 (fp32 缩放因子) 4 字节),7B 模型 portanto, extra-ocupação de 0,4GB.

**分页优化器（Paged optimizers）**Otimizador de página pode ultrapassar o GPU 显存. Otimizador de página pode utilizar o NVIDIA 统一内存, transformar automaticamente o estado dotimizador em CPU RAM, quando o CPU estiver em expansão.

### 质量问题 (A questão da qualidade)

減量化基座会损害质量?多篇论文的结果如下:

| 方法 | MMLU（5 样本） | MT-Bench | HumanEval |
|--------|--------------|----------|-----------|
| 全量微调（Llama 2 7B） | 48.3 | 6.72 | 14.6 |
| LoRA r=16 | 47.9 | 6.68 | 14.0 |
| QLoRA r=16 (NF4) | 47.5 | 6.61 | 13.4 |
| QLoRA r=64 (NF4) | 48.1 | 6.70 | 14.2 |

$r=16$A LORA na maioria dos níveis varia em relação à quantidade total de micro-modulares de 1%$r=16$O QLoRA re-perda não chega a um centésimo de pontos.$r=64$O QLoRA  básica                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       

### 实际成本(Real World Costs)

Em 50 mil 个样本上微调 Llama 3 8B ((3 个轮次):

| 方法 | GPU | 时间 | 成本 |
|--------|-----|------|------|
| 全量微调 | 2x A100 80GB | 8 小时 | ~$32 |
| LoRA r=16 | 1x A100 40GB | 4 小时 | ~$8 |
| QLoRA r=16 | 1x RTX 4090 24GB | 6 小时 | ~$5 |
| QLoRA r=16（Unsloth） | 1x RTX 4090 24GB | 2.5 小时 | ~$2 |
| QLoRA r=16 | 1x T4 16GB | 12 小时 | ~$4 |

O custo do QLoRA no GPU de nível de consumo único é baixo em comparação com o almoço. Isso explica por que a comunidade de pesos de micro-modular aberto começou a explodir em 2023, e também explica por que o quadro de treinamento abaixo explica por que todos os países estão dispostos a fornecer QLoRA em 2026.

### 2026 年 PEFT 技术(A pilha de PEFT de 2026)

| 框架 | 定义 | 选择时机 |
|-----------|-----------|-----------|
| **Hugging Face PEFT** | 标准的 LoRA/QLoRA/DoRA/IA3 库 | 希望直接控制细节，且训练循环已使用 `transformers.Trainer` |
| **TRL** | HF 基于反馈的强化训练器（SFT、DPO、GRPO、PPO、ORPO） | SFT 后还需要 DPO/GRPO；构建于 PEFT 之上 |
| **Unsloth** | 以 Triton 内核重写前向/反向传播 | 希望速度提高 2-5 倍、显存减半且不损失准确率；适用 Llama/Mistral/Qwen 系列 |
| **Axolotl** | PEFT + TRL + DeepSpeed + Unsloth 的 YAML 配置封装 | 需要可复现、受版本控制的训练运行 |
| **LLaMA-Factory** | PEFT + TRL 之上的 GUI/CLI/API | 希望零代码微调；支持 100 多个模型系列 |
| **torchtune** | 原生 PyTorch 配方，无 `transformers` 依赖 | 希望依赖最少，且组织已统一使用 PyTorch |

经验法则:研究或一次性实验 → PEFT──可重复的生产流水线 → 启用 Unsloth 内核的 Axolotl──临时原型 → LLaMA-Factory──

### 合并适配器(Adaptadores de fusão)

 training 后会得到两部分:结的基座模型和一个小型 LoRA 适配器 (normalmente 10-100MB)  可选择:

1. **保持分离**Primeiro, carrega o modelo de base, recarrega o adaptador, para diferentes tarefas, para que um modelo de base possa fornecer vários pequenos modificadores.

2. **永久合并**:计算 $W' = W + (\alpha/r) \cdot BA$, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,

服务多个任务(客服适配器、代码适配器、翻译适配器) quando manter separado; deploy single专用模型时合并──

组合多个适配器的高级合并技术:

- **TIES-Merging**(Yadav 等,2023): cortar o valor de pequeno parâmetro, resolver os conflitos, reagir, reduzir a perturbação entre os adaptadores.
- **DARE**(Yu 等,2023): 合并前随机丢弃部分适配器参数,并重新缩小其余参数──组合能力的效果出人意料地好──
- **任务算术（Task arithmetic）**A combinação de um sistema de correção de dados com um sistema de correção de dados matemáticos é um modelo perfeito.

### 何时不应微调 (quando não é para a música)

A micro-reforma é a terceira escolha, e não a primeira escolha.

**第一：提示词工程（prompt engineering）。**写更好的系统提示词,添加少样本示例,使用思维链――这不花钱,几分钟就能完成――如果提示词已经满足80%的需求,你很可能不需要微调――

**第二：检索增强生成（RAG）。**Se o modelo precisa saber seus dados específicos, o processo de busca é mais fácil de manter.

**第三：微调（fine-tuning）。**Quando você precisa de um modelo para adotar um formulário que não pode ser implementado; quando você precisa de um modelo para adotar um formulário que não pode ser implementado; quando você precisa de um modelo para adotar um formulário que não pode ser implementado; quando você precisa de um modelo para adotar um formulário que não pode ser implementado; quando você precisa de um modelo para adotar um formulário que não pode ser implementado; quando você precisa de um modelo para adotar um formulário que não pode ser implementado; quando você precisa de um modelo para adotar um formulário que não pode ser usado; quando você precisa de um modelo grande para um modelo pequeno; quando você precisa de um modelo para adotar um formulário que não pode ser usado; quando você precisa de um formulário para adotar um formulário adicional; quando você precisa de um formulário para adotar um formulário que não é suficiente para adotar um formulário adicional.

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

## 动手构建(Construir)

Usamos PyTorch puro desde zero para realizar LoRA, não depende de reservas extras, nem tem magia. Você vai construir a camada LoRA, injetá-la em um modelo, treiná-la, reinsertar o peso e juntar-se.

### 第 1 步: LoRA 层 (a camada LoRA)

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

A inicialização do valor de como do uso de um acréscimo, B inicialização em zero, multiplicando o BA  iniciação em zero, por isso o modelo começa com o comportamento original.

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

O nível inicial é definido, apenas o LORA 参数 (A e B) pode ser treinado).

### 第 3 步:向模型注入 LoRA (Injectar LoRA em um modelo)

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

Antes de terminar, cada elemento do modelo, re-entrar em seu árvore, encontrar o nome correspondente ao objetivo da linha, substituir a versão de embalagem do LoRA.

### 第 4 步:统计参数 (parâmetros de contagem)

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

### 第 5 步:合并回权重 (Merge Weights Back)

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

### 第 6 步:模拟 QLoRA 量化(Simulação de quantização do QLoRA)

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

Isto vai fazer 64 bits de peso-carregado para cada grupo em 16 classes de separação para se simular a quantificação de 4 bits.

### 第 7 步: training loop (ciclo de treinamento)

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

### 第 8 步:完整演示 (Demo completo)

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

演示 criar um pequeno modelo, injectar LoRA entre duas camadas, treinar depois de colocar o peso em conjunto e voltar para lá.

## 实际使用(Use It)

借助 Hugging Face 生态, aplicada em modelos real LoRA 约需 20 行代码:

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

Para QLoRA, adicionar bits ebytes 量化:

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

É assim. O modelo base agora utiliza 4 bits de armazenamento, LoRA  Adaptador para fp16  Treinamento, todo pode ser instalado em 6GB  Big Storage 

Uso de um treinador de caras em abraços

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

保存的适配器大小为10-100MB,基座模型不变── Você pode distribuir o adaptador no Hugging Face Hub, sem necessidade de redistribuir o modelo completo──

## 交付产物(Enviá-lo)

本课产出:
- `outputs/prompt-lora-advisor.md`O que é que você precisa fazer para fazer o seu trabalho?
- `outputs/skill-fine-tuning-guide.md`O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?

## 练习(Exercícios)

1. **秩消融研究（Rank ablation study）。**Seja como for, em seguida, encontrar um ponto de redução de lucro, ou seja, o número de vezes o número de vezes não deixa de perder metade da posição, para a simples classe de tarefas de 256 dimensões, esse ponto deve estar em r = 8-16 ou seja,

2. **目标模块比较（Target module comparison）。**Modificar a injeção, separadamente apenas para a camada "0""", apenas para a camada 2""", apenas para a camada "4" e para todas as três camadas.

3. **量化误差分析（Quantization error analysis）。**获取训练后模型在 quantize_to_nf4 / dequantize_from_nf4 前后的权重矩阵,计算平均差、最大绝对差以及原始与重重重的相关性──尝试 block_size 为 32、64、128、256──

4. **多适配器服务（Multi-adapter serving）。**Em diferentes grupos de dados ([[Indexes de números pares e Índices de números raros)) treinar dois LoRA 适配器并保存── apenas carregar um modelo de base, então trocar o adaptador, verificar que os dois produzem diferentes saídas para a mesma entrada── produção sistema é assim que um sistema de produção fornece vários modelos de micro-modular em um base。

5. **合并与未合并推理（Merge vs. unmerged inference）。**Para as mesmas 100 entradas, compare LoRA 模型在 merge_lora_weights 前后的输出,验证它们一致(浮点容差 1e-5 内) ・再测试两者推理速度:合并后应略快,因为只需要一次矩阵乘法,而不是两次──

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- Hu 等,LoRA:大语言模型的低秩适配(LoRA: Adaptação de baixo nível de grandes modelos de linguagem)(2021): apresentou um artigo original do método de descomposição de baixo nível, em GPT-3 175B 上以低至4 的秩测试──
- Dettmers 等,QLoRA: 量化语言模型的高效微调(QLoRA: Eficiente Finetuning de Modelos de Língua Quantizada)(2023): introduzir NF4、双重量化、分页优化器, fazer单张 48GB GPU 可以微调 65B 模型──
- PEFT 库文档(huggingface.co/docs/peft):Hugging Face 生态中 LoRA、QLoRA 及其他参数高效方法的标准库──
- Yadav 等,TIES-Merger: resolver modelos合并中的干扰(TIES-Merger: Resolving Interference When Merging Models)(2023):
- [Rafailov 等，《直接偏好优化：你的语言模型其实是奖励模型（Direct Preference Optimization: Your Language Model is Secretly a Reward Model）》（NeurIPS 2023）](https://arxiv.org/abs/2305.18290)O DPO 推导;SFT 后的偏好微调阶段,无需奖励模型──
- [TRL 文档](https://huggingface.co/docs/trl/)- Não .`SFTTrainer`- Não.`DPOTrainer`- Não.`KTOTrainer`及与 PEFT/bitsandbytes/Unsloth 集成接口的官方参考──
- [Unsloth 文档](https://docs.unsloth.ai/)O nível de desempenho do TRL 底层
- [Axolotl 文档](https://axolotl-ai-cloud.github.io/axolotl/)O programa de treinamento de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de software de para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para para
