# 预训迷你 GPT:124M 参数(Pre- Treinamento de um Mini GPT (124M Parâmetros))

> GPT-2 Small tem 1.24 bilhões de parâmetros, incluindo 12 transformadores de 12 camadas, 12 cabeças de atenção e 768 dimensões embutidas. Você pode usar em uma GPU de um único bloco para treinar de zero em algumas horas. A maioria das pessoas nunca faz isso, mas usa um ponto de verificação de pré-treino.

**Type:** Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 10，第 01-03 课（分词器、构建分词器、数据流水线）
**Time:** ~120 分钟

## Objectivos de aprendizagem)

- Desde zero implementar uma estrutura GPT-2 completa, contendo 124M 参数:词元嵌入、位置嵌入、Transformer 块和语言模型头
- Utilize下一词元预测(previsão de tokens próximos) 和交叉损失(Cross-entropy loss), в文本语料上训练 GPT 模型
- 实现带温度采样 (temperatura de amostragem)及 top-k/top-p 过的自归 (auto-regressiva)
- 监控训练损失曲线,验证模型是否学会连贯的语言模式

## 问题(O problema)

Você sabe o que é o Transformer, olha para o seu gráfico, pode dar atenção é tudo o que você precisa, também pode desenhar em quadro branco com um quadro de atenção.

Isto não significa que você entenda o que aconteceu quando o modelo gerou o texto.

采用权重绑定(Weight tying) 基PT-2 Small 个参数有 124,438,272 个参数── cada参数 é determinado através de um ciclo de treinamento:前向传播、计算损失、反向传播、更新权重──12 个变压器块, cada bloco 12 个注意力头,768 维嵌入空间,50,257 个词元的词表── cada modelo gera uma palavra, todos os 1.24 亿参数都会参与一条矩阵乘链,将词元 ID 序列转换成下一个词元的概率分布──

Se nunca foi construído por si mesmo, você enfrenta uma caixa negra. Você pode ajustar a API, pode ajustar a configuração, mas assim que o modelo aparece uma ilusão (alucinação) você não explica o modelo cognitivo de sua causa.

Este curso é feito de zero construção GPT-2 Pequeno, não com PyTorch, mas com numpy.

## 概念(O conceito)

### GPT 架构(A Arquitetura GPT)

GPT é um modelo de linguagem auto-regresso. O GPT significa que cada vez que se gera uma palavra, e é composto por várias palavras.

Do ID do termo ao seguinte:

1. 输入词元 ID,形状为 (batch_size, seq_len)
2. 查找词元嵌入(Token embedding), cada ID 映射为 768 维向量,形状为 (batch_size, seq_len, 768)。
3. 查找位置嵌入 (Embutida em posição), cada posição (0, 1, 2, ...) 映射为 768 维向量,形状相同──
4. A palavra está inserida em um espaço.
5. Passei 12 blocos de transformador.
6. 执行最终层归一化 (realização de camadas)
7. 线性投影至词表大小,形状为 (batch_size, seq_len, vocab_size)
8. Utilize Softmax  get概率──

É o modelo inteiro. Não há envolvimento, não há ciclo, só inserção, atenção, pre-construção de rede e camadas, composta por 12 vezes.

```mermaid
graph TD
    A["词元 ID\n(batch, seq_len)"] --> B["词元嵌入\n(batch, seq_len, 768)"]
    A --> C["位置嵌入\n(batch, seq_len, 768)"]
    B --> D["相加"]
    C --> D
    D --> E["Transformer 块 1"]
    E --> F["Transformer 块 2"]
    F --> G["..."]
    G --> H["Transformer 块 12"]
    H --> I["层归一化"]
    I --> J["线性输出头\n(768 -> 50257)"]
    J --> K["Softmax\n下一词元概率"]

    style A fill:#1a1a2e,stroke:#e94560,color:#fff
    style B fill:#1a1a2e,stroke:#0f3460,color:#fff
    style C fill:#1a1a2e,stroke:#0f3460,color:#fff
    style D fill:#1a1a2e,stroke:#16213e,color:#fff
    style E fill:#1a1a2e,stroke:#e94560,color:#fff
    style F fill:#1a1a2e,stroke:#e94560,color:#fff
    style H fill:#1a1a2e,stroke:#e94560,color:#fff
    style I fill:#1a1a2e,stroke:#16213e,color:#fff
    style J fill:#1a1a2e,stroke:#0f3460,color:#fff
    style K fill:#1a1a2e,stroke:#51cf66,color:#fff
```

### Transformador 块(O bloco do Transformador)

12 blocos seguem o mesmo modelo, utilizando a pré-imposição de regeneração (Pre-norm) estruturação. GPT-2 utiliza a pré-imposição de regeneração, em vez de a posterior regeneração do transformador original (Post-norm):

1. 层归一化 (LayerNorm)
2. 多头自注意力 ((Multi-Head Self-Attention)
3. Ressaldo de ligação),
4. 层归一化 (LayerNorm)
5. 前网络(Feed-Forward Network,FFN),即多层感知机(Multilayer Perceptron,MLP)
6. Deixe-me ligar, dá entrada e volta.

O gradiente de queda de ligação é importante. Não há ele, contra-direção de propagação (repropagação) de gradiente até o bloco 1, ele desaparece; se há ele, o gradiente pode ser atravessado.

### Atenção: O Mecanismo Círculo)

自注意力(Self-Attention) Deixe cada palavra 查看之前所有词元,并决定对各词元关注多少──

Para cada posição de um termo, de entrada calcula três átomos:
- **查询（Query，Q）**O que é que eu estou procurando?
- **键（Key，K）**O que é que eu contém?
- **值（Value，V）**Que informação tenho consigo?

```
Q = input @ W_q    (768 -> 768)
K = input @ W_k    (768 -> 768)
V = input @ W_v    (768 -> 768)

attention_scores = Q @ K^T / sqrt(d_k)
attention_scores = mask(attention_scores)   # causal mask: -inf for future positions
attention_weights = softmax(attention_scores)
output = attention_weights @ V
```

因果掩码(Causal mask) 让GPT 具备自归性质──位置 5 可以关注位置 0-5,但不能关注位置 6、7、8 等未来位置,防止模型在训练时偷看未来词元作弊──

**多头注意力（Multi-head attention）**Para cada um dos dois, um cabeçalho pode rastrear o principal chamado coincidência, assim como a relação de expressão, outro rastrear o mesmo significado, assim como a semelhança de expressão, e outro rastrear o mesmo significado, assim como a proximidade de posição.

```mermaid
graph LR
    subgraph MultiHead["多头注意力（12 个头）"]
        direction TB
        I["输入（768）"] --> S1["拆为 12 个头"]
        S1 --> H1["头 1\n(64 维)"]
        S1 --> H2["头 2\n(64 维)"]
        S1 --> H3["..."]
        S1 --> H12["头 12\n(64 维)"]
        H1 --> C["拼接（768）"]
        H2 --> C
        H3 --> C
        H12 --> C
        C --> O["输出投影\n(768 -> 768)"]
    end

    subgraph SingleHead["每个头的计算"]
        direction TB
        Q["Q = X @ W_q"] --> A["scores = Q @ K^T / 8"]
        K["K = X @ W_k"] --> A
        A --> M["应用因果掩码"]
        M --> SM["Softmax"]
        SM --> MUL["weights @ V"]
        V["V = X @ W_v"] --> MUL
    end

    style I fill:#1a1a2e,stroke:#e94560,color:#fff
    style O fill:#1a1a2e,stroke:#e94560,color:#fff
    style Q fill:#1a1a2e,stroke:#0f3460,color:#fff
    style K fill:#1a1a2e,stroke:#0f3460,color:#fff
    style V fill:#1a1a2e,stroke:#0f3460,color:#fff
```

Além de$\sqrt{d_k}$, é$\sqrt{64} = 8$, é uma operação de enfraquecimento. Não há ele, o ponto de concentração de alta dimensão varia, o softmax é movido para a gradiência perto de zero.

### 键值缓存:推理为何更快(KV Cache: Por que a inferência é rápida)

訓練時一次處理整序列,推理(Inferência) 时每次生成一个词元──若不优化,生成第 $N$个词元                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          $N-1$A atenção de cada palavra, a complexidade de cada palavra gerada por$O(N^2)$,长度 $N$O processo é complexo.$O(N^3)$- Não.

键值缓存(Key-Value Cache,KV Cache) resolveu este problema.$N+1$个词元时, apenas precisa calcular Q de novos palavras,并查找此前所有的词元缓存的 K、V──K、V 计算的每一个词元成本从 $O(N)$降至  descrever$O(1)$                                                                                                                                                                                                                                                              $O(N)$, porque ainda é preciso se preocupar com todas as posições anteriores, mas evitar a repetida reestruturação multiplicada na entrada.

GPT-2 tem 12 层、12 个头,KV 缓存每词元保存 2 (K + V) x 12 camadas x 12 cabeças x 64 dims = 18,432 个值。1024 词元序列使用 32 位浮点数(32-bit Floating Point,FP32)时约占占 75MB。 possui 128 层的 Llama 3 405B,单序列 KV 缓存可超过10GB。这是长上下文推理受内存限制的原因──

### Preenchimento vs decodificação: duas fases de inferência)

Para grandes modelos de linguagem, a linguagem é dividida em duas fases diferentes.

**预填充（Prefill）**E assim, todos os dados são conhecidos, portanto, o modelo pode simultaneamente calcular todas as atenções de todas as posições.

**解码（Decode）**个别生成词元,每个新词元都依赖于此前所有词元. 此阶段受内存限制,瓶是从 GPU 内存读取模型权重和 KV缓存,而不是矩阵运算本身. GPU 计算核心大多空,等内存读取. 对于 GPT-2,而言,无论矩阵乘法需要多少浮点运算次数(浮点运算次数,FLOPs),每个解码步骤耗时不多,因为限制因素是内存带宽.

Esta diferença é importante para o sistema de produção. A capacidade de preenchimento de volume aumentou com o GPU, o FLOPS aumentou, o preenchimento aumentou rapidamente.

```mermaid
graph LR
    subgraph Prefill["阶段 1：预填充"]
        direction TB
        P1["完整提示词\n（所有词元已知）"]
        P2["并行计算\n（计算受限）"]
        P3["建立 KV 缓存"]
        P1 --> P2 --> P3
    end

    subgraph Decode["阶段 2：解码"]
        direction TB
        D1["生成词元 N"]
        D2["读取 KV 缓存\n（内存受限）"]
        D3["追加到 KV 缓存"]
        D4["生成词元 N+1"]
        D1 --> D2 --> D3 --> D4
        D4 -.->|重复| D1
    end

    Prefill --> Decode

    style P1 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style P2 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style P3 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style D1 fill:#1a1a2e,stroke:#e94560,color:#fff
    style D2 fill:#1a1a2e,stroke:#e94560,color:#fff
    style D3 fill:#1a1a2e,stroke:#e94560,color:#fff
    style D4 fill:#1a1a2e,stroke:#e94560,color:#fff
```

### 训练循环 (O ciclo de treinamento)

O grande treinamento de um modelo de linguagem é uma forma de cálculo de probabilidade de um modelo de probabilidade de um modelo de probabilidade de um modelo de probabilidade de um modelo de probabilidade de um modelo de probabilidade de um modelo de probabilidade de um modelo de probabilidade de um modelo de probabilidade de um modelo de probabilidade de um modelo de probabilidade de um modelo de probabilidade de um modelo de probabilidade de um modelo de probabilidade de um modelo de probabilidade de uma determinada palavra.

Um treino incluem:

1. **前向传播（Forward pass）**: Deixar o lote passar por todos os 12 blocos, obter o valor lógico de cada posição (logits), ou seja, o máximo de divisão anterior.
2. **计算损失**O objetivo é o de um movimento de entrada para o outro.
3. **反向传播（Backward pass）**Por meio de um método de transmissão, todos os 124M
4. **优化器步骤（Optimizer step）**O que é que é o problema?

A taxa de aprendizagem é mais importante do que você imagina. GPT-2 em 2000 passos de 0 预热到峰值学习率, em seguida, em declínio em longo da curva do restante.

### GPT-2 Pequeno de números (GPT-2 Pequeno de números)

| 组件 | 形状 | 参数量 |
|-----------|-------|------------|
| 词元嵌入 | (50257, 768) | 38,597,376 |
| 位置嵌入 | (1024, 768) | 786,432 |
| 每块注意力（$W_q, W_k, W_v, W_{\text{out}}$） | 4 x (768, 768) | 2,359,296 |
| 每块前馈网络（升维 + 降维） | (768, 3072) + (3072, 768) | 4,718,592 |
| 每块层归一化（2 次） | 2 x 768 x 2 | 3,072 |
| 最终层归一化 | 768 x 2 | 1,536 |
| **每块总计** | | **7,080,960** |
| **总计（12 个块）** | | **85,054,464 + 39,383,808 = 124,438,272** |

输出投影, isto é, o valor lógico, em conjunto com o peso comum da matriz de inserção de palavras. Isto é chamado de peso-ligado, pode reduzir 38M de parâmetros, também pode aumentar o desempenho, pois força o modelo a usar o mesmo espaço de expressão para entrada e saída.

## 动手实现(Construir)

```figure
iso-machine {"machine":"mini-gpt"}
```

### 步骤 1:嵌入层(Passo 1: Embedding Layer)

词元嵌入将 50,257 个可能词元各自映射为 768 维向量──位置嵌入加入词元在序列中处位置位置的信息,两者相加──

```python
import numpy as np

class Embedding:
    def __init__(self, vocab_size, embed_dim, max_seq_len):
        self.token_embed = np.random.randn(vocab_size, embed_dim) * 0.02
        self.pos_embed = np.random.randn(max_seq_len, embed_dim) * 0.02

    def forward(self, token_ids):
        seq_len = token_ids.shape[-1]
        tok_emb = self.token_embed[token_ids]
        pos_emb = self.pos_embed[:seq_len]
        return tok_emb + pos_emb
```

O primeiro estándar de inicialização diferença de 0,02 provém do GPT-2 论文──Too grande, inicial anterior à divulgação irá produzir um extremo de valor, fazendo o treinamento instável;

### 步骤 2:带因果掩码的自注意力(Passo 2: Autoatenção com Máscara Causal)

Primeiro, a atenção única é realizada. O resultado oculta-se no softmax.

```python
def attention(Q, K, V, mask=None):
    d_k = Q.shape[-1]
    scores = Q @ K.transpose(0, -1, -2 if Q.ndim == 4 else 1) / np.sqrt(d_k)
    if mask is not None:
        scores = scores + mask
    weights = np.exp(scores - scores.max(axis=-1, keepdims=True))
    weights = weights / weights.sum(axis=-1, keepdims=True)
    return weights @ V
```

softmax 实现在取指数前先减去最大值,否则 exp(large_number) 会溢出为无穷──$c$- Não , não .$\mathop{\mathrm{softmax}}(x - c) = \mathop{\mathrm{softmax}}(x)$- Não.

### 步骤 3:多头注意力(Passo 3: Atenção Multi-Head)

Para fazer o cálculo, você deve fazer um cálculo de 768 维输入, dividindo-o em 12 头, cada cabeça 64 维──

```python
class MultiHeadAttention:
    def __init__(self, embed_dim, num_heads):
        self.num_heads = num_heads
        self.head_dim = embed_dim // num_heads
        self.W_q = np.random.randn(embed_dim, embed_dim) * 0.02
        self.W_k = np.random.randn(embed_dim, embed_dim) * 0.02
        self.W_v = np.random.randn(embed_dim, embed_dim) * 0.02
        self.W_out = np.random.randn(embed_dim, embed_dim) * 0.02

    def forward(self, x, mask=None):
        batch, seq_len, d = x.shape
        Q = (x @ self.W_q).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)
        K = (x @ self.W_k).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)
        V = (x @ self.W_v).reshape(batch, seq_len, self.num_heads, self.head_dim).transpose(0, 2, 1, 3)

        scores = Q @ K.transpose(0, 1, 3, 2) / np.sqrt(self.head_dim)
        if mask is not None:
            scores = scores + mask
        weights = np.exp(scores - scores.max(axis=-1, keepdims=True))
        weights = weights / weights.sum(axis=-1, keepdims=True)
        attn_out = weights @ V

        attn_out = attn_out.transpose(0, 2, 1, 3).reshape(batch, seq_len, d)
        return attn_out @ self.W_out
```

重塑、转置、再重塑是多头注意力最困惑的部分──具体过程是:(batch, seq_len, 768) 张量变成 (batch, seq_len, 12, 64),再变成 (batch, 12, seq_len, 64)── assim 12 个头各有自己的 (seq_len, 64) 矩阵来计算注意力──计算后反向操作:(batch, 12, seq_len, 64) 变成 (batch, seq_len, 12, 64),最后变成 (batch, seq_len, 768)──

### 步骤 4:Bloco de transformador (Passo 4: Bloco de transformador)

完整Transformer 块包含:层归归归化、带残差的多头注意力、层归归归化、带残差的前网络──

```python
class LayerNorm:
    def __init__(self, dim, eps=1e-5):
        self.gamma = np.ones(dim)
        self.beta = np.zeros(dim)
        self.eps = eps

    def forward(self, x):
        mean = x.mean(axis=-1, keepdims=True)
        var = x.var(axis=-1, keepdims=True)
        return self.gamma * (x - mean) / np.sqrt(var + self.eps) + self.beta


class FeedForward:
    def __init__(self, embed_dim, ff_dim):
        self.W1 = np.random.randn(embed_dim, ff_dim) * 0.02
        self.b1 = np.zeros(ff_dim)
        self.W2 = np.random.randn(ff_dim, embed_dim) * 0.02
        self.b2 = np.zeros(embed_dim)

    def forward(self, x):
        h = x @ self.W1 + self.b1
        h = np.maximum(0, h)  # GELU approximation: ReLU for simplicity
        return h @ self.W2 + self.b2


class TransformerBlock:
    def __init__(self, embed_dim, num_heads, ff_dim):
        self.ln1 = LayerNorm(embed_dim)
        self.attn = MultiHeadAttention(embed_dim, num_heads)
        self.ln2 = LayerNorm(embed_dim)
        self.ffn = FeedForward(embed_dim, ff_dim)

    def forward(self, x, mask=None):
        x = x + self.attn.forward(self.ln1.forward(x), mask)
        x = x + self.ffn.forward(self.ln2.forward(x))
        return x
```

O sistema de transferência de 768 维 扩展到 3,072 维,即 4 倍,施加非线性,再投影回 768 维. Este modelo de contração posterior à expansão anterior, fornece uma expressão interna mais ampla para cada posição.

### 步骤 5: modelo completo de GPT 模型(Passo 5: Modelo completo de GPT)

堆叠 12 个 Transformer 块, 前面加入嵌入层,后面加入输出投影──

```python
class MiniGPT:
    def __init__(self, vocab_size=50257, embed_dim=768, num_heads=12,
                 num_layers=12, max_seq_len=1024, ff_dim=3072):
        self.embedding = Embedding(vocab_size, embed_dim, max_seq_len)
        self.blocks = [
            TransformerBlock(embed_dim, num_heads, ff_dim)
            for _ in range(num_layers)
        ]
        self.ln_f = LayerNorm(embed_dim)
        self.vocab_size = vocab_size
        self.embed_dim = embed_dim

    def forward(self, token_ids):
        seq_len = token_ids.shape[-1]
        mask = np.triu(np.full((seq_len, seq_len), -1e9), k=1)

        x = self.embedding.forward(token_ids)
        for block in self.blocks:
            x = block.forward(x, mask)
        x = self.ln_f.forward(x)

        logits = x @ self.embedding.token_embed.T
        return logits

    def count_parameters(self):
        total = 0
        total += self.embedding.token_embed.size
        total += self.embedding.pos_embed.size
        for block in self.blocks:
            total += block.attn.W_q.size + block.attn.W_k.size
            total += block.attn.W_v.size + block.attn.W_out.size
            total += block.ffn.W1.size + block.ffn.b1.size
            total += block.ffn.W2.size + block.ffn.b2.size
            total += block.ln1.gamma.size + block.ln1.beta.size
            total += block.ln2.gamma.size + block.ln2.beta.size
        total += self.ln_f.gamma.size + self.ln_f.beta.size
        return total
```

Nota:`logits = x @ self.embedding.token_embed.T`◊输出投影复用转置后的词元嵌入矩阵―― isto não só é poupar os parâmetros, mas também significa que o modelo entende o vocabulário, ou seja, empenha, e o pré-estimado, ou seja, sai, quando usa o mesmo espaço de volume――

### 步骤 6: training loop (paço 6: ciclo de treinamento)

O treinamento real 124M 参数 requer GPU 和 PyTorch── aqui o ciclo de treinamento usa um mecanismo de demonstração de modelo pequeno puro numpy── para fazer o cálculo, adotando 4 níveis、4 个头、128 维的微型模型──

```python
def cross_entropy_loss(logits, targets):
    batch, seq_len, vocab_size = logits.shape
    logits_flat = logits.reshape(-1, vocab_size)
    targets_flat = targets.reshape(-1)

    max_logits = logits_flat.max(axis=-1, keepdims=True)
    log_softmax = logits_flat - max_logits - np.log(
        np.exp(logits_flat - max_logits).sum(axis=-1, keepdims=True)
    )

    loss = -log_softmax[np.arange(len(targets_flat)), targets_flat].mean()
    return loss


def train_mini_gpt(text, vocab_size=256, embed_dim=128, num_heads=4,
                   num_layers=4, seq_len=64, num_steps=200, lr=3e-4):
    tokens = np.array(list(text.encode("utf-8")[:2048]))
    model = MiniGPT(
        vocab_size=vocab_size, embed_dim=embed_dim, num_heads=num_heads,
        num_layers=num_layers, max_seq_len=seq_len, ff_dim=embed_dim * 4
    )

    print(f"Model parameters: {model.count_parameters():,}")
    print(f"Training tokens: {len(tokens):,}")
    print(f"Config: {num_layers} layers, {num_heads} heads, {embed_dim} dims")
    print()

    for step in range(num_steps):
        start_idx = np.random.randint(0, max(1, len(tokens) - seq_len - 1))
        batch_tokens = tokens[start_idx:start_idx + seq_len + 1]

        input_ids = batch_tokens[:-1].reshape(1, -1)
        target_ids = batch_tokens[1:].reshape(1, -1)

        logits = model.forward(input_ids)
        loss = cross_entropy_loss(logits, target_ids)

        if step % 20 == 0:
            print(f"Step {step:4d} | Loss: {loss:.4f}")

    return model
```

损失初始值接近 ln(vocab_size) ―― Para 256 词元的字节级词表,就是 ln(256) = 5.55。随机模型给每个词元分配相同概率──随着训练推进,模型学会预测常见模式,例如 "t" 后的"th"、句号后的空格,损失便会下降──

O processo de produção deve ser feito com o Adam 优化器,结合梯度累积 (gradencial acumulação) 学习率预热和梯度剪切 (gradencial corte)  前向传播、损失、反向传播、更新的循环相同,只是优化器更完善──

### 步骤 7:文本生成(Passo 7: Geração de texto)

O modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de

```python
def generate(model, prompt_tokens, max_new_tokens=100, temperature=0.8):
    tokens = list(prompt_tokens)
    seq_len = model.embedding.pos_embed.shape[0]

    for _ in range(max_new_tokens):
        context = np.array(tokens[-seq_len:]).reshape(1, -1)
        logits = model.forward(context)
        next_logits = logits[0, -1, :]

        next_logits = next_logits / temperature
        probs = np.exp(next_logits - next_logits.max())
        probs = probs / probs.sum()

        next_token = np.random.choice(len(probs), p=probs)
        tokens.append(next_token)

    return tokens
```

温度(temperatura) controlar随机性。 1.0 使用原始分布,0.5 使分布更尖、输出更确定,模型更常选择最高分项;1.5 使分布更平坦、更随机,低概率词元机会更大──0.0 表示贪心解码(Greedy decoding),始终选择概率最高的词元──

`tokens[-seq_len:]`窗口是必需的,因为模型有最大上下文长度,GPT-2 为 1024──一旦超出,就必须丢弃最早的词元──这是大家说的上下文窗口──context Window)──

```figure
sampling-decoder
```

## 实际应用(Use It)

### 完整训练与生成演示(Full Training e Demo de geração)

```python
corpus = """The transformer architecture has revolutionized natural language processing.
Attention mechanisms allow the model to focus on relevant parts of the input.
Self-attention computes relationships between all pairs of positions in a sequence.
Multi-head attention splits the representation into multiple subspaces.
Each attention head can learn different types of relationships.
The feedforward network provides nonlinear transformations at each position.
Residual connections enable gradient flow through deep networks.
Layer normalization stabilizes training by normalizing activations.
Position embeddings give the model information about token ordering.
The causal mask ensures autoregressive generation during training.
Pre-training on large text corpora teaches the model general language understanding.
Fine-tuning adapts the pre-trained model to specific downstream tasks."""

model = train_mini_gpt(corpus, num_steps=200)

prompt = list("The transformer".encode("utf-8"))
output_tokens = generate(model, prompt, max_new_tokens=100, temperature=0.8)
generated_text = bytes(output_tokens).decode("utf-8", errors="replace")
print(f"\nGenerated: {generated_text}")
```

O pequeno texto é um pequeno modelo, gerando um texto mais que apenas pode ser calculado por parte do conjunto. Ele vai de um texto de treinamento para um padrão de alguns caracteres, mas não pode ser como ter 40GB de dados de treinamento e uma estrutura de parâmetros completa de 124M.

## 交付成果(Enviá-lo)

本课产 出 `outputs/prompt-gpt-architecture-analyzer.md`, esta parte da dica pode analisar qualquer GPT 风格模型的架构选择――输入模型卡 (Model card) 或技术报告, que desvendará a distribuição de parâmetros、 atenção design e encolhimento de decisões。

## 练习(Exercícios)

1. Transformar o modelo de 12 camadas  12 cabeças para 24 camadas  16 cabeças, parâmetros estatísticos  Depth duplicate vs width, isto é, embutida dimensão, duplicate há diferença?

2. 实现 GELU 激活函数 $(\mathop{\mathrm{GELU}}(x) = x \cdot 0.5 \cdot (1 + \mathop{\mathrm{erf}}(x / \sqrt{2})))$, substituindo a ReLU em rede.

3. Na função de geração, adicione KV 缓存── primeira data de divulgação 张量 K、V 张量, posterior palavra元复用──分别在有缓存、无缓存时生成 200 词元,比较实际耗时,测量加速比──

4. 实现 top-k 采样, apenas considerar a probabilidade máxima de k 个词元; bem como top-p 采样,即核采样,核采样), considerar a probabilidade acumulada superior a p's mínimos palavras conjuntos── em temperatura 0,8 下比较 top-k=50与 top-p=0,95 的输出质量──

5. 构建训练损失曲线绘图器──训练1000步,绘损失随步数变化的曲线──识别三个阶段:初期快速下降,学习常见字节;中期减慢,学习字节模式;最后平台期,在小语料上过拟合──不论训练128维模型还是GPT-4,曲线形状都相同──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 自回归（Autoregressive） | “一次生成一个词” | 每个输出词元都以此前所有词元为条件，模型预测 P(token_n \| token_0, ..., token_{n-1}) |
| 因果掩码（Causal mask） | “看不到未来” | 上三角位置为负无穷的矩阵，防止训练时关注未来位置 |
| 多头注意力（Multi-head attention） | “多种注意力模式” | 将 Q、K、V 拆成并行头，例如 GPT-2 的 12 个 64 维头，各头学习不同关系类型 |
| 键值缓存（KV Cache） | “缓存提速” | 保存此前词元已计算的键和值张量，避免自回归生成中的重复计算 |
| 预填充（Prefill） | “处理提示词” | 第一推理阶段，并行处理全部提示词词元，受 GPU FLOPS 算力限制 |
| 解码（Decode） | “生成词元” | 第二推理阶段，逐个生成词元，受 GPU 内存带宽限制 |
| 权重绑定（Weight tying） | “共享嵌入” | 输入词元嵌入与输出投影头使用同一矩阵，在 GPT-2 中节省 38M 参数 |
| 残差连接（Residual connection） | “跳跃连接” | 将输入直接加到子层输出，x + sublayer(x)，使梯度能流经深层网络 |
| 层归一化（Layer normalization） | “归一化激活” | 沿特征维度归一化至均值 0、方差 1，并带可学习的缩放和偏置参数 |
| 交叉熵损失（Cross-entropy loss） | “预测错得有多厉害” | $-\log(\text{probability assigned to the correct next token})$，即正确下一词元概率的负对数，在所有位置上取平均，是标准大语言模型训练目标 |

## 延伸阅读(Ler mais)

- [Radford 等，2019：《语言模型是无监督多任务学习器》（GPT-2）](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf)-- 介绍 124M até 1,5B 参数系列的GPT-2 论文
- [Vaswani 等，2017：《注意力就是你所需要的一切》](https://arxiv.org/abs/1706.03762)--  propôs um trabalho original sobre o transformador de concentração de pontos e de concentração de pontos
- [Llama 3 技术报告](https://arxiv.org/abs/2407.21783)-- Meta  como usar 16K 张 GPU  ampliar a estrutura GPT para 405B 参数
- [Pope 等，2022：《高效扩展 Transformer 推理》](https://arxiv.org/abs/2211.05102)-- 将预填充、解码和 KV 缓存分析 形式化论文
