# 推理优化(Optimização de inferência)

> O modelo de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 10，第 01-08 课（Transformer 架构、注意力）
**Time:** ~120 分钟

## Objectivos de aprendizagem)

- 实现键值缓存(Key-value Cache,KV Cache), eliminar auto-regresso
- 解释大语言模型推理的预填充和解码阶段, bem como por que ambos têm diferentes botelhos (计算限制和内存限制)
- 实现连续批处理(Continuous Batching) con分页注意力(PagedAttention) conceito, em并发请求下最大化 GPU utilization rate
- Comparar o teor de optimização técnica ([[keyvalue缓存]], [[推测解码]], FlashAttention) e sua densidade e o peso de atraso

## 问题(O problema)

Você está em 4 张 A100 GPU 上部署 Llama 3 70B── utilizador individual obtém cerca de 50 palavras por segundo, parece muito rápido── em seguida, 100 utilizadores visitam o ponto de terminação simultaneamente, a produção diminui para cada utilizador por segundo 3 palavras── você paga 25 mil dólares por mês por GPU 费用, responder a velocidade de um usuário que escreve ainda mais lentamente──

De 1 usuário a 100 usuários, o modelo em si não mudou: o peso, a estrutura e o cálculo matemático são os mesmos. A mudança é o método de regulação de trabalho. O gasto de um simples Conselho é superior a 90% do GPU disponível.

Não é uma questão de expansão, mas de regulação. Este curso apresenta o valor-chave de cache, contínua bateria de processamento, PagedAttention, de avaliação de código e de tecnologia de cache, que determina o seu cálculo mensal de cálculo quando o mesmo tráfego de serviços é realizado.$25k 还是 $5k.

VLLM em 4 张 A100-80GB 上部署 Llama 3 70B,低并发时每用户每秒约获得50个词元; através de contínua bateria com PagedAttention, em 100 个并发请求仍能维持每用户每秒15-25个词元(Token per Second,TPS) ⋅没有这些优化,相同硬件在该并发量下只能提供每用户5 TPS──同样的GPU、同样的模型,吞吐量却差4倍──

## 概念(O conceito)

### Preenchimento vs decodificação)

Cada grande modelo de linguagem tem duas fases diferentes.

**预填充（Prefill）**处理完整输入提示词――所有词元都已知,因此可以在整个序列上并行计算注意力――这是大型矩阵乘法,GPU 核心保持忙碌――瓶是计算:硬件每秒能提供多少浮点运算(Floating-point Operations per Second,FLOPS) ・A100 的BF16 算力为 312 TFLOPS――在单张A100 上,70B 模型处理 4,096 词元提示词的预充需要400ms――

**解码（Decode）**Uma vez gerada uma saída de palavras. Cada nova palavra segue todas as palavras anteriores, mas cada vez que se transmite apenas uma palavra. A massa do peso é igual ao preenchimento, apenas agora multiplicada com a massa do único veículo, e não com a massa do mesmo. O núcleo GPU termina o cálculo em microsecondas, e depois espera que o próximo lote de peso seja transferido de memória para memória.

```mermaid
graph LR
    subgraph "预填充（Prefill，计算受限）"
        P1["全部提示词词元"] --> P2["并行注意力"]
        P2 --> P3["充分利用矩阵乘法"]
    end

    subgraph "解码（Decode，内存受限）"
        D1["一次一个词元"] --> D2["串行生成"]
        D2 --> D3["等待内存读取"]
    end

    P3 --> D1
```

**运算字节比（Ops:byte Ratio）**Também se chama de algoritmo intensidade (Arithmetic Intensity), o que significa que o peso é de cada um dos números.

```
ops:byte ratio = FLOPs per token / bytes read from memory
```

Preencher um lote de 4.096 palavras-quadros, por carga em um peso, aproximadamente executar 4.096 vezes multiplicadas, proporção alta, portanto, recebe cálculo limitado.

O conhecimento central é: * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *

### 键值缓存(KV Cache)

Atenção ao cálculo, cada palavra em questão (query) de atenção a todas as palavras anteriores (key) e valor (valor) de volume (volume) Não há caixas, geração de N 个词元需要重新计算前 N-1 个词元的关键值投投投―― geração de 2 个词元时投投 1, geração de 3 个时再次投投, geração de 4 个时再次投投―― até 1000 个词元时, 1 个词元已投投了999次――

键值缓存保存所有前词元的键值投投影──生成第 N 个词元时,只计算第 N 个词元的键和值,再与第 1 到 N-1 个词元的缓存 K/V 拼接──

```mermaid
graph TD
    subgraph "不使用键值缓存（KV Cache）"
        A1["词元 5：重算词元 1-4 的 K,V"]
        A2["词元 6：重算词元 1-5 的 K,V"]
        A3["词元 7：重算词元 1-6 的 K,V"]
    end

    subgraph "使用键值缓存（KV Cache）"
        B1["词元 5：计算 K5,V5，从缓存读取 K1-4,V1-4"]
        B2["词元 6：计算 K6,V6，从缓存读取 K1-5,V1-5"]
        B3["词元 7：计算 K7,V7，从缓存读取 K1-6,V1-6"]
    end
```

**键值缓存的内存公式（Memory Formula for KV Cache）：**

```
KV cache size = 2 * num_layers * num_kv_heads * head_dim * seq_len * bytes_per_param
```

对于 Llama 3 70B(80 层,采用分组查询注意力 GQA 的 8 个键值头,head_dim=128,BF16):

```
每词元（Per Token）: 2 * 80 * 8 * 128 * 2 bytes = 327,680 bytes = 320 KB
4,096 词元时: 320 KB * 4,096 = 1.28 GB
128K 词元时: 320 KB * 131,072 = 40 GB
```

Llama 3 70B de 128K em uma única versão. Este é o motivo pelo qual o gerenciamento de cache de valores-chave se tornou um dos desafios da teoria de otimização do núcleo central.

### 连续批处理 (contínua distribuição de lote)

静态批处理(Static Batching) Esperar N 个请求到齐,再一起处理,并在*全部*完成后才接收新请求――如果一个请求需要500个词元,另一个只需要10个词元,那么短请求完成后,它的槽位还需要置490个解码步骤――

连续批处理也称代级批处理(Iteration-level Batching), em任一请求完成后立即将新请求插入批中──每个解码步骤都将重新评估批次──生成 10个词元后完成的请求会立即被等待中的请求替换──

```mermaid
sequenceDiagram
    participant GPU
    participant R1 as 请求 1（50 词元）
    participant R2 as 请求 2（10 词元）
    participant R3 as 请求 3（30 词元）
    participant R4 as 请求 4（等待中）

    Note over GPU: 静态批处理（Static Batching）
    GPU->>R1: 处理批次 [R1, R2, R3]
    Note over R2: R2 在第 10 步完成
    Note over R2: 浪费 40 步……
    Note over R3: R3 在第 30 步完成
    Note over R3: 浪费 20 步……
    GPU->>R4: 第 50 步终于开始 R4

    Note over GPU: 连续批处理（Continuous Batching）
    GPU->>R1: 处理批次 [R1, R2, R3]
    Note over R2: R2 在第 10 步完成
    GPU->>R4: 第 11 步插入 R4
    Note over R3: R3 在第 30 步完成
```

 Melhoria da tomada depende da diferença de tamanho de saída

### 分页注意力(PageAttention)

Cada pedido de cache de valor chave é um bloco de memória continuada. Com a chegada e o fim da solicitação, a memória ocorre fragmentarização, como em um sistema operacional, um pedaço de RAM.

A partir de vLLM, PagedAttention irá aplicar a memória virtual do sistema operacional à cache de valores-chave. Não é aplicada a cada pedido para distribuir blocos continuos, mas para distribuir o tamanho fixo de páginas.

```mermaid
graph TD
    subgraph "连续分配（Contiguous Allocation）"
        C1["请求 A：2GB 块"]
        C2["[空闲：0.5GB]"]
        C3["请求 B：1GB 块"]
        C4["[空闲：1.5GB，但已碎片化]"]
    end

    subgraph "PagedAttention"
        P1["页池：256 页，每页 16 个词元"]
        P2["请求 A：页 3,7,12,45,88..."]
        P3["请求 B：页 1,4,9,22,67..."]
        P4["无碎片、无浪费"]
    end
```

PagedAttention também apoiar o compartilhamento**写时复制（Copy-on-write）**Se 50 solicitações compartilham o mesmo sistema de mensagens, este número de mensagens de dados do sistema de mensagens de dados só sobrevive uma vez, e todas as 50 solicitações fazem uma referência.

O relatório vLLM  relatório,PagedAttention faz com que o gasto de memória seja de cerca de 0,4%, enquanto a distribuição simples é de cerca de 60-80%──

### 推测解码(Descodificação especulativa)

O código lento é porque ele faz uma sequência de execução: gera uma palavra, entra, reencarna para a próxima.

推测解码用小而快的**草稿模型（Draft Model）**生成 K 个候选词元,再由大型**目标模型（Target Model）**Em um modelo de propagação, é como preencher todos os K 个候选, que se faz com que o modelo de propagação seja aceito em um único período de tempo.

```mermaid
graph LR
    D["草稿模型（Draft Model，1B）"] -->|"生成 5 个词元<br/>~5ms"| C["候选词元： the cat sat on the"]
    C --> T["目标模型（Target Model，70B）"]
    T -->|"一次验证全部 5 个<br/>~70ms"| V{"匹配？"}
    V -->|"5 个中 4 个匹配"| A["75ms 接受 4 个词元<br/>串行需 280ms"]
    V -->|"第 5 个位置不匹配"| R["拒绝词元 5<br/>从目标模型重新采样"]
```

A velocidade depende**接受率（Acceptance Rate）**, é a frequência de preconceito do esboço com o modelo-objetivo.

推测解码的三种方法:

| 方法 | 草稿来源 | 接受率 | 开销 |
|--------|-------------|-----------------|----------|
| 草稿与目标（Draft-target，Leviathan 等） | 独立小模型 | 70-85% | 草稿模型内存 |
| EAGLE（Li 等） | 目标模型上的轻量头 | 75-90% | 约 1% 额外参数 |
| n 元语法查找（N-gram Lookup） | 词元 n 元语法表 | 40-60% | 可忽略 |

**EAGLE**Em um modelo de meta, o autoregressivo pode ser um líder de auto-regressão, que utiliza o modelo de meta para fazer um segundo plano de projeção.

**n 元语法推测解码（N-gram Speculative Decoding）**维护一张来自当前上下文或预建语料的 n 元语法续接表―― Se o esboço se adequar ao mesmo conteúdo que apareceu anteriormente, por exemplo, o modelo de repetição, código ou saída estruturada, é possível que a rede seja distribuída em zero.

推测解码在*数学精确*, distribuição de saída e distribuição do modelo-objetivo são completamente iguais, não são quase similares.

### 前缓存(Prefixo Caching)

Muitos pedidos de partilha do mesmo, por exemplo, o sistema de palavras de ordem do chat em um dispositivo, o processo de aumento de gerar o RAG em um bloco de texto abaixo, o pequeno conjunto de exemplos de dados, e cada pedido deve ser recalcado a partir de zero para o valor-chave dos dados de partilha.

O sistema de cópia ou citação de um item de valor de chave do caixe já foi feito, calcula apenas o valor de chave do caixe anterior.

Se todos os pedidos compartilham 2.000 词元的系统提示词,前缓存可为每一个请求省省约400ms 预填充──每秒100 请求时,每秒能节省40秒 GPU 计算,超过一张 GPU 的工作量──

SGLang's RadixAttention Utilize基数树(Radix Tree, também chamado Trie) implementar pré缓存, de acordo com o pre词元内容索引前──匹配已存在前的请求无需计算即可获得相应键值缓存──树还支持部分前匹配: Se um 2.000 词元前 tiver 1.500 词元与缓存条目相同,就复用这1,500 个,只重算剩余500 个──

### 推理引擎(Motores de inferência)

O produto é gerado por três motores:

| 引擎 | 关键创新 | 最适合 |
|--------|---------------|----------|
| vLLM | PagedAttention、连续批处理 | 通用服务、最高兼容性 |
| SGLang | RadixAttention（前缀缓存）、结构化生成 | 多轮聊天机器人、约束解码 |
| TensorRT-LLM | NVIDIA 内核融合、FP8 量化 | NVIDIA 硬件上的最大单 GPU 吞吐量 |

**vLLM**É um ponto de partida de acordo. Ele suporta o modelo mais amplo, operando em todos os fabricantes de GPUs (NVIDIA, AMD, Intel), através de PagedAttention e de contínuo batch processamento para alcançar forte capacidade de produção.

**SGLang**Baseado em uma base semelhante à vLLM, aumentou a RadixAttention para o cache de pré-expressão, bem como para a linguagem especializada em áreas de programação de modelos de grandes linguagens estruturadas (Domain-Specific Language, DSL) ⋅ Se o trabalho envolve várias rotas de diálogo, uso de ferramentas ou restrições de código (JSON) ⋅ output ⋅ normal expressão de gerenciamento), o SGLang 往往可通过前重用获得高于vLLM 2-5 倍的性能──

**TensorRT-LLM**O modelo será composto para o GPU da NVIDIA interno e interno. Ele irá integrar o cálculo, colocar a atenção, a mudança linear e a ativação em um núcleo interno, usar FP8 no H100, e integrar o NVIDIA Triton Inference Server para realizar a implantação de produção.

Llama 3 70B 的实际数值(4 张 A100-80GB,BF16):

| 指标 | vLLM | SGLang | TensorRT-LLM |
|--------|------|--------|---------------|
| 吞吐量（1 个用户） | ~50 TPS | ~55 TPS | ~65 TPS |
| 吞吐量（100 个用户） | 总计 ~2,500 TPS | 总计 ~3,200 TPS | 总计 ~3,000 TPS |
| 首词元时间 | ~400ms | ~300ms（前缀命中） | ~350ms |
| 最大上下文 | 128K | 128K | 128K |

### 运算字节比框架 (Ops:Byte Framework)

没有测量,就无法优化――运算字节比告诉你当前受计算限制还是受内存限制,从而决定哪些优化有效――

```
计算上限（Compute Roof）：GPU 峰值 FLOPS
内存上限（Memory Roof）：peak bandwidth * ops:byte ratio
```

运算字节比较低 (?? 解码、小批次) 当,会触及内存带宽上限. 增加算力,例如提高频率或核心数量,没有帮助.

运算字节比较高 (预填充、大批次) 当,会触及计算上限――优化内存带宽没有帮助――你需要更快的GPU、内核融合 (内核融合) 或降低精度,以获得更多的FLOPS――

| 场景 | ops:byte | 瓶颈 | 优化手段 |
|----------|----------|-------|---------------|
| 预填充，batch=1 | ~4,096 | 计算 | 内核融合、FP8 |
| 解码，batch=1 | ~1 | 内存 | 量化、键值压缩 |
| 解码，batch=32 | ~32 | 内存 | 更大批次、连续批处理 |
| 解码，batch=256 | ~256 | 过渡中 | 两者都重要 |
| 解码，batch=1024 | ~1,024 | 计算 | 内核融合、张量并行（Tensor Parallelism） |

A100 de ponto de transferência cerca de ops:byte = 156(312 TFLOPS / 2 TB/s) ⋅ inferior a 156 ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅                                                                                                                                                                                             

```figure
context-window-slide
```

## 动手实现(Construir)

### 第 1 步: desde zero实现键值缓存(Passo 1: KV Cache do zero)

Construir cache de vários valores de chave, por camadas ∼ por projeção de valor de chave de armazenamento, e demonstrar regras de crescimento de memória ∼

```python
import numpy as np

class KVCache:
    def __init__(self, num_layers, num_heads, head_dim, max_seq_len, dtype=np.float16):
        self.num_layers = num_layers
        self.num_heads = num_heads
        self.head_dim = head_dim
        self.max_seq_len = max_seq_len
        self.dtype = dtype

        self.k_cache = np.zeros(
            (num_layers, num_heads, max_seq_len, head_dim), dtype=dtype
        )
        self.v_cache = np.zeros(
            (num_layers, num_heads, max_seq_len, head_dim), dtype=dtype
        )
        self.seq_len = 0

    def update(self, layer_idx, new_keys, new_values):
        num_new = new_keys.shape[1]
        end = self.seq_len + num_new
        self.k_cache[layer_idx, :, self.seq_len:end, :] = new_keys
        self.v_cache[layer_idx, :, self.seq_len:end, :] = new_values
        return (
            self.k_cache[layer_idx, :, :end, :],
            self.v_cache[layer_idx, :, :end, :]
        )

    def advance(self, num_tokens):
        self.seq_len += num_tokens

    def memory_bytes(self):
        return self.k_cache.nbytes + self.v_cache.nbytes

    def used_bytes(self):
        per_token = 2 * self.num_layers * self.num_heads * self.head_dim * np.dtype(self.dtype).itemsize
        return per_token * self.seq_len
```

### 第 2 步:带键值缓存的注意力(Passo 2: Atenção com KV Cache)

Uma simplificação de várias cabeças de atenção, em um passo de decodificação, usando o cache de valores-chave.

```python
def scaled_dot_product_attention(query, keys, values):
    head_dim = query.shape[-1]
    scores = np.matmul(query, keys.transpose(0, 1, 3, 2)) / np.sqrt(head_dim)
    seq_len_q = scores.shape[-2]
    seq_len_k = scores.shape[-1]
    if seq_len_q > 1:
        mask = np.triu(np.ones((seq_len_q, seq_len_k), dtype=np.float32), k=seq_len_k - seq_len_q + 1)
        scores = scores + mask * (-1e9)
    max_scores = np.max(scores, axis=-1, keepdims=True)
    exp_scores = np.exp(scores - max_scores)
    attn_weights = exp_scores / np.sum(exp_scores, axis=-1, keepdims=True)
    return np.matmul(attn_weights, values)


class MultiHeadAttention:
    def __init__(self, d_model, num_heads):
        self.num_heads = num_heads
        self.head_dim = d_model // num_heads
        scale = np.sqrt(2.0 / d_model)
        self.W_q = np.random.randn(d_model, d_model).astype(np.float32) * scale
        self.W_k = np.random.randn(d_model, d_model).astype(np.float32) * scale
        self.W_v = np.random.randn(d_model, d_model).astype(np.float32) * scale
        self.W_o = np.random.randn(d_model, d_model).astype(np.float32) * scale

    def forward(self, x, kv_cache=None, layer_idx=0):
        batch, seq_len, d_model = x.shape
        Q = np.matmul(x, self.W_q).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)
        K = np.matmul(x, self.W_k).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)
        V = np.matmul(x, self.W_v).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)

        if kv_cache is not None:
            K_full, V_full = kv_cache.update(layer_idx, K[0], V[0])
            K = K_full[np.newaxis, :, :, :]
            V = V_full[np.newaxis, :, :, :]
            if seq_len == 1:
                kv_cache.advance(1)

        attn_out = scaled_dot_product_attention(Q, K, V)
        attn_out = attn_out.transpose(0, 2, 1, 3).reshape(batch, -1, d_model)
        return np.matmul(attn_out, self.W_o)
```

### 第 3 步:连续批处理模拟器(Étap 3: Simulador de Batchamento Contínuo)

模拟静态批处理与连续批处理调度差异──

```python
import heapq

class Request:
    def __init__(self, request_id, prompt_tokens, output_tokens, arrival_step):
        self.request_id = request_id
        self.prompt_tokens = prompt_tokens
        self.output_tokens = output_tokens
        self.arrival_step = arrival_step
        self.tokens_generated = 0
        self.start_step = None
        self.end_step = None

    def is_done(self):
        return self.tokens_generated >= self.output_tokens


def simulate_static_batching(requests, batch_size):
    step = 0
    completed = []
    queue = list(requests)
    queue.sort(key=lambda r: r.arrival_step)

    while queue:
        batch = []
        while queue and len(batch) < batch_size:
            r = queue.pop(0)
            r.start_step = max(step, r.arrival_step)
            batch.append(r)

        if batch:
            step = max(step, max(r.start_step for r in batch))
            max_output = max(r.output_tokens for r in batch)
            for r in batch:
                r.tokens_generated = r.output_tokens
                r.end_step = step + max_output
            step += max_output
            completed.extend(batch)

    return completed


def simulate_continuous_batching(requests, batch_size):
    step = 0
    completed = []
    queue = sorted(requests, key=lambda r: r.arrival_step)
    queue_idx = 0
    active = []
    waiting = []

    while queue_idx < len(queue) or active or waiting:
        while queue_idx < len(queue) and queue[queue_idx].arrival_step <= step:
            waiting.append(queue[queue_idx])
            queue_idx += 1

        while waiting and len(active) < batch_size:
            r = waiting.pop(0)
            r.start_step = step
            active.append(r)

        if not active:
            if waiting:
                step += 1
                continue
            elif queue_idx < len(queue):
                step = queue[queue_idx].arrival_step
                continue
            else:
                break

        for r in active:
            r.tokens_generated += 1

        done = [r for r in active if r.is_done()]
        for r in done:
            r.end_step = step + 1
            completed.append(r)
        active = [r for r in active if not r.is_done()]

        step += 1

    return completed


def batching_stats(completed):
    latencies = [r.end_step - r.arrival_step for r in completed]
    total_time = max(r.end_step for r in completed) - min(r.arrival_step for r in completed)
    total_tokens = sum(r.output_tokens for r in completed)
    return {
        "avg_latency": np.mean(latencies),
        "p50_latency": np.median(latencies),
        "p99_latency": np.percentile(latencies, 99),
        "total_time": total_time,
        "throughput": total_tokens / total_time if total_time > 0 else 0,
    }
```

### 第 4 步:前缓存(Passo 4: Prefixo Cache)

Baseado em um livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de histórias, o livro de ficção, o livro de ficção, o livro de ficção, o livro de ficção de ficção, o livro de ficção de ficção, o livro de um livro de um livro de ficção de ficção, o livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro de um livro.

```python
class TrieNode:
    def __init__(self):
        self.children = {}
        self.kv_data = None
        self.hit_count = 0


class PrefixCache:
    def __init__(self, max_entries=1000):
        self.root = TrieNode()
        self.max_entries = max_entries
        self.total_entries = 0
        self.hits = 0
        self.misses = 0

    def _walk(self, token_ids):
        node = self.root
        depth = 0
        for tid in token_ids:
            if tid not in node.children:
                break
            node = node.children[tid]
            depth += 1
        return node, depth

    def lookup(self, token_ids):
        node, depth = self._walk(token_ids)
        if depth > 0:
            self.hits += 1
            current = self.root
            for tid in token_ids[:depth]:
                current = current.children[tid]
                current.hit_count += 1
            kv_entries = []
            current = self.root
            for tid in token_ids[:depth]:
                current = current.children[tid]
                if current.kv_data is not None:
                    kv_entries.append(current.kv_data)
            return depth, kv_entries
        self.misses += 1
        return 0, []

    def insert(self, token_ids, kv_per_token):
        node = self.root
        for i, tid in enumerate(token_ids):
            if tid not in node.children:
                if self.total_entries >= self.max_entries:
                    return i
                node.children[tid] = TrieNode()
                self.total_entries += 1
            node = node.children[tid]
            if i < len(kv_per_token):
                node.kv_data = kv_per_token[i]
        return len(token_ids)

    def hit_rate(self):
        total = self.hits + self.misses
        return self.hits / total if total > 0 else 0.0
```

### 第 5 步:推测解码模拟器(Passo 5: Simulador de Descódigo Especulativo)

E-configuração de taxas de aceitação, modelo de projetos e modelo de objetivos

```python
class DraftModel:
    def __init__(self, vocab_size, acceptance_rate=0.8):
        self.vocab_size = vocab_size
        self.acceptance_rate = acceptance_rate

    def generate(self, context, num_tokens):
        tokens = np.random.randint(0, self.vocab_size, size=num_tokens)
        return tokens

    def get_probs(self, context, token):
        probs = np.random.dirichlet(np.ones(self.vocab_size))
        return probs


class TargetModel:
    def __init__(self, vocab_size):
        self.vocab_size = vocab_size

    def get_probs(self, context, tokens=None):
        if tokens is not None:
            return [np.random.dirichlet(np.ones(self.vocab_size)) for _ in tokens]
        return np.random.dirichlet(np.ones(self.vocab_size))


def speculative_decode(draft_model, target_model, context, num_speculative=5,
                       draft_cost=1.0, target_cost=10.0, verify_cost=12.0):
    total_tokens = 0
    total_cost = 0.0
    accepted_counts = []
    context = list(context)

    max_tokens = 100

    while total_tokens < max_tokens:
        draft_tokens = draft_model.generate(context, num_speculative)
        total_cost += draft_cost * num_speculative

        target_probs = target_model.get_probs(context, draft_tokens)
        total_cost += verify_cost

        accepted = 0
        for i, token in enumerate(draft_tokens):
            draft_p = draft_model.get_probs(context + list(draft_tokens[:i]), token)
            target_p = target_probs[i]

            r = np.random.random()
            acceptance_prob = min(1.0, target_p[token] / (draft_p[token] + 1e-10))

            if r < draft_model.acceptance_rate:
                accepted += 1
                context.append(token)
                total_tokens += 1
            else:
                new_token = np.random.choice(draft_model.vocab_size, p=target_p)
                context.append(new_token)
                total_tokens += 1
                break

        accepted_counts.append(accepted)

        if accepted == num_speculative:
            bonus_probs = target_model.get_probs(context)
            bonus_token = np.random.choice(draft_model.vocab_size, p=bonus_probs)
            context.append(bonus_token)
            total_tokens += 1

    sequential_cost = total_tokens * target_cost
    return {
        "total_tokens": total_tokens,
        "speculative_cost": total_cost,
        "sequential_cost": sequential_cost,
        "speedup": sequential_cost / total_cost if total_cost > 0 else 1.0,
        "avg_accepted": np.mean(accepted_counts),
        "acceptance_rate": np.mean(accepted_counts) / num_speculative,
    }


def compare_speculation_strategies(vocab_size=1000, num_trials=20):
    results = {}

    for name, acceptance_rate, spec_tokens in [
        ("Draft-target (8B->70B)", 0.78, 5),
        ("EAGLE", 0.85, 6),
        ("N-gram", 0.50, 4),
        ("No speculation", 0.0, 0),
    ]:
        if spec_tokens == 0:
            results[name] = {
                "speedup": 1.0,
                "acceptance_rate": 0.0,
                "avg_accepted": 0.0,
            }
            continue

        trial_results = []
        for _ in range(num_trials):
            draft = DraftModel(vocab_size, acceptance_rate=acceptance_rate)
            target = TargetModel(vocab_size)
            context = list(np.random.randint(0, vocab_size, size=10))
            result = speculative_decode(draft, target, context, num_speculative=spec_tokens)
            trial_results.append(result)

        results[name] = {
            "speedup": np.mean([r["speedup"] for r in trial_results]),
            "acceptance_rate": np.mean([r["acceptance_rate"] for r in trial_results]),
            "avg_accepted": np.mean([r["avg_accepted"] for r in trial_results]),
        }

    return results
```

### 第 6 步: key value缓存内存分析器(Passo 6: KV Cache Memory Profiiler)

計算真实模型配置的关键值缓存内存需求──

```python
MODEL_CONFIGS = {
    "Llama-3-8B": {
        "num_layers": 32, "num_kv_heads": 8, "head_dim": 128,
        "model_params_b": 8, "gqa": True,
    },
    "Llama-3-70B": {
        "num_layers": 80, "num_kv_heads": 8, "head_dim": 128,
        "model_params_b": 70, "gqa": True,
    },
    "Llama-3-405B": {
        "num_layers": 126, "num_kv_heads": 8, "head_dim": 128,
        "model_params_b": 405, "gqa": True,
    },
    "Mistral-7B": {
        "num_layers": 32, "num_kv_heads": 8, "head_dim": 128,
        "model_params_b": 7, "gqa": True,
    },
    "GPT-4-est": {
        "num_layers": 120, "num_kv_heads": 96, "head_dim": 128,
        "model_params_b": 1800, "gqa": False,
    },
}


def kv_cache_memory(config, seq_len, dtype_bytes=2):
    per_token = 2 * config["num_layers"] * config["num_kv_heads"] * config["head_dim"] * dtype_bytes
    total = per_token * seq_len
    return {
        "per_token_bytes": per_token,
        "per_token_kb": per_token / 1024,
        "total_bytes": total,
        "total_mb": total / (1024 ** 2),
        "total_gb": total / (1024 ** 3),
    }


def memory_budget(config, gpu_memory_gb, model_dtype_bytes=2, kv_dtype_bytes=2):
    model_memory_gb = config["model_params_b"] * 1e9 * model_dtype_bytes / (1024 ** 3)
    overhead_gb = gpu_memory_gb * 0.1
    available_for_kv = gpu_memory_gb - model_memory_gb - overhead_gb

    if available_for_kv <= 0:
        return {"error": "Model does not fit in GPU memory", "model_memory_gb": model_memory_gb}

    per_token = 2 * config["num_layers"] * config["num_kv_heads"] * config["head_dim"] * kv_dtype_bytes
    max_tokens = int(available_for_kv * (1024 ** 3) / per_token)

    return {
        "gpu_memory_gb": gpu_memory_gb,
        "model_memory_gb": round(model_memory_gb, 1),
        "overhead_gb": round(overhead_gb, 1),
        "available_for_kv_gb": round(available_for_kv, 1),
        "max_total_tokens": max_tokens,
        "max_users_at_2k": max_tokens // 2048,
        "max_users_at_4k": max_tokens // 4096,
        "max_users_at_32k": max_tokens // 32768,
    }
```

## 实际应用(Use It)

Utilize VLLM:

```python
from vllm import LLM, SamplingParams

llm = LLM(
    model="meta-llama/Meta-Llama-3-70B-Instruct",
    tensor_parallel_size=4,
    enable_prefix_caching=True,
    max_model_len=8192,
    gpu_memory_utilization=0.9,
)

params = SamplingParams(temperature=0.7, max_tokens=256)
outputs = llm.generate(["Explain inference optimization in one paragraph."], params)
```

Utilize SGLang 实现前缓存与结构化输出:

```python
import sglang as sgl

@sgl.function
def classify(s, text):
    s += sgl.system("You are a classifier. Output JSON only.")
    s += sgl.user(f"Classify this text: {text}")
    s += sgl.assistant(sgl.gen("result", regex=r'\{"label": "(positive|negative|neutral)"\}'))

runtime = sgl.Runtime(model_path="meta-llama/Meta-Llama-3-70B-Instruct", tp_size=4)
sgl.set_default_backend(runtime)

results = classify.run_batch([
    {"text": "This product is amazing!"},
    {"text": "Terrible experience."},
    {"text": "It was okay I guess."},
])
```

Utilize TensorRT-LLM:

```python
import tensorrt_llm
from tensorrt_llm.runtime import ModelRunner

runner = ModelRunner.from_dir("./llama-70b-trt-engine/", rank=0)

outputs = runner.generate(
    batch_input_ids=[tokenizer.encode("Explain KV caching.")],
    max_new_tokens=256,
    temperature=0.7,
)
```

## 交付成果(Enviá-lo)

本课产出:
- `outputs/skill-inference-optimization.md`: para diagnóstico e otimização

## 练习(Exercícios)

1. Modificar o valor de cache analista, comparar FP16、FP8 和 INT4 键值缓存量化── em relação ao 4K acima abaixo Llama 3 70B, calcular três tipos de precisão em 4 张 A100-80GB acima do maior número de usuários.

2. 扩展连续批处理模拟器, acompanhar GPU utilization rate, isto é, a proporção de cada passo preenchido de lojas.  Usar a saída de longo prazo, obedecendo à distribuição de Pareto  Usar 50 requisições de distribuição, forma=1.5、escala=20 

3. 实现分组查询注意力(Grouped-query Attention,GQA)`num_kv_heads < num_query_heads`❖ Llama 3 70B tem 64 cabeças de consulta, mas apenas 8 cabeças de consulta.

4. 构建使用最近最少使用(Last Recently Used,LRU) 淘汰的前缓存──将最大_entries 设为500,生成 1,000 个请求,其中 60% 共享 5 个常见前之一──测量命中率,并与无限缓存比较──良好的淘汰策略应任务中率保持在 55%以上──

5. 扩展推测解码模拟器, implementar EAGLE-2 风格的树式推测──不再生成 K 个草稿词元的单链,而是生成候选树,例如 3层、每个层 2个分支,共 8叶候选── comparar o total de palavras aceitas em cada rodada de teste com a diferença entre os propositos lineares──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 预填充（Prefill） | “处理提示词” | 并行计算所有输入词元的注意力；完整矩阵乘法使 GPU 核心忙碌，因此受计算限制 |
| 解码（Decode） | “生成词元” | 每次前向传播产生一个词元，每次读取完整模型权重；计算先于下一批权重到达而结束，因此受内存限制 |
| 键值缓存（KV Cache） | “缓存注意力状态” | 存储所有先前词元的键值投影，避免每个解码步骤重算，以内存换计算 |
| 连续批处理（Continuous Batching） | “动态批处理” | 任一请求完成后立即向运行批中插入新请求，每次解码迭代评估，而不等待整批完成 |
| 分页注意力（PagedAttention） | “键值缓存的虚拟内存” | 以固定大小页而非连续块分配键值缓存，消除内存碎片，并支持共享前缀的写时复制 |
| 推测解码（Speculative Decoding） | “起草并验证” | 快速草稿模型提出多个词元，再由目标模型一次前向传播验证；数学精确，可提速 2-3 倍 |
| EAGLE | “自推测解码” | 在目标模型自身隐藏状态上训练轻量头的推测解码变体，接受率高于独立草稿模型 |
| 前缀缓存（Prefix Caching） | “复用系统提示词键值” | 保存常见前缀（系统提示词、少样本示例）的已算键值条目，跨请求复用以跳过冗余预填充 |
| 运算字节比（Ops:byte Ratio） | “算术强度” | 计算运算数与内存读取字节数之比，决定工作负载受计算限制（高比值）还是内存限制（低比值） |
| 首词元时间（Time to First Token，TTFT） | “TTFT” | 从接收请求到产生首个输出词元的延迟，长提示词时主要由预填充时间决定 |

## 延伸阅读(Ler mais)

- Kwon 等, utilizando PagedAttention 高效管理大语言模型服务的内存(2023):vLLM 论文, introduzindo分页键值缓存管理, hoje já é um padrão de indústria de serviços de sugestão
- Leviathan etc,  através de sugestões de solução para implementar Transformer 快速推理(2023): fundação, prova de rascunho e prova de sugestões de sugestões pode ser obtido 2-3 vezes mais acelerado ao mesmo tempo, manter uma distribuição precisa de objetivos.
- Li 等,EAGLE:推测采样需要重新思考特征不确定性(2024): em um modelo objetivo, não usar um modelo de esboço independente, para aumentar a taxa de aceitação.
- Zheng 等,SGLang:高效执行结构化语言模型程序(2024): introdução para o pré-calçamento do RadixAttention, bem como para o programação de vários grandes modelos de linguagem
- Williams et al., Roofline: Fação para a estrutura de múltiplos núcleos (2009): o primeiro artigo sobre o modelo de casa, formado com o cálculo de dados em comparação com o cálculo de análise e o quadro de armazenamento
