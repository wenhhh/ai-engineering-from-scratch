# Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Notação: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: Nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota: nota

>  completa atenção como um círculo, cada palavra vê todas as palavras,内存为此付费――三种变体改变圆形,收回一半成本――

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 02（自注意力），阶段 7 · 03（多头注意力），阶段 7 · 12（KV 缓存 / Flash Attention）
**Time:** ~60 分钟

## 问题(O problema)

 Total atenção em relação ao custo de memória da duração da sequência $O(N^2)$, calcular os custos$O(N^2)$◊128K 上下文的Llama 3 70B Cada camada tem 160 mil milhões de notas de atenção, mais vezes 80 ❖Flash Attention(第 12 课)$O(N^2)$激活内存,却不改变算术成本,每个词元仍然关注其他所有词元──

Três tipos de variação alteram a atenção do próprio rectângulo:

1. **滑动窗口注意力（Sliding Window Attention，SWA）。**Cada palavra se concentra apenas no domínio vizinho fixo, e não no pré-── completo.$O(N \cdot W)$, entre os $W$É uma janela. É usada para Gemma 2/3 Mistral 7B.
2. **稀疏/分块注意力（Sparse / block attention）。**Só para o certo.`(i, j)`Para fazer, restante forçamento zero peso.
3. **差分注意力（Differential attention）。**Use independente Q/K 投影计算两张注意力图,再相减――消除把权重泄漏到前几个词元的注意力汇聚点──Microsoft's DIFF Transformer2024)──

Estes métodos podem coexistir. Em 2026, o modelo de vanguarda é usado em geral: maioria dos níveis SWA-1024, cada cinco níveis é um esquema de atenção completa, uma pequena diferença entre os níveis de limpeza e de revisão.

## 概念(O conceito)

### 滑动窗口注意力(Attenção de janela deslizante (SWA))

- O que é ?$i$As consultas são apenas preocupadas.$[i - W, i]$(因果 SWA) ou $[i - W/2, i + W/2]$(双向) ∼窗口外词元在分数矩阵中设为 $-\infty$- Não.

```
完整因果：             滑动窗口（W=4）：
位置 0-7               位置 0-7，W=4
    0 1 2 3 4 5 6 7        0 1 2 3 4 5 6 7
0 | x                0 |  x
1 | x x              1 |  x x
2 | x x x            2 |  x x x
3 | x x x x          3 |  x x x x
4 | x x x x x        4 |    x x x x
5 | x x x x x x      5 |      x x x x
6 | x x x x x x x    6 |        x x x x
7 | x x x x x x x x  7 |          x x x x
```

- Não .$N = 8192$- Não.$W = 1024$时,分数矩阵期望有1024 × 8192 个非零行,缩减8倍──

**SWA 缩小 KV 缓存。**Cada camada só precisa de ficar no final .$W$个词元的 K、V──对于类 Gemma-3 配置(1024 窗口、128K 上下文),KV 缓存缩小 128 倍──

**质量代价。**純 SWA Transformer 難以處理長距離检索──解決法是交錯 SWA與完整注意力層──Gemma 3 用 5:1 的 SWA:全局比例──Mistral 7B 使用因果 SWA 堆叠,信息经重叠窗口向前流动: cada nível será eficazmente sensível à expansão $W$, passando`L`层后可关注之前 `L × W`- Não.

### 稀疏/分块注意力(Sparse / Block Attention)

预先选择 `N × N`稀疏模式──三种典型形态:

- **局部与跨步（OpenAI 稀疏 Transformer）。**关注最后 $W$个词元,再关注更早部分每隔 `stride`个的词元,以 $O(N \cdot \sqrt{N})$計算同時捕捉局部與長距離關係──
- **Longformer / BigBird。**局部窗口、小组全局词元(如 `[CLS]`, preocupado com todas as posições e preocupado com todas as posições) com as relações com os outros.
- **原生稀疏注意力（Native Sparse Attention，DeepSeek，2025）。** 学习 `(Q, K)`Qual é o bloco importante, dentro do núcleo, que está em cima de zero blocos, que está em conformidade com FlashAttention?

稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏注意力 稀疏 注意 稀疏注意力 稀疏注意力 稀疏 稀疏注意 稀疏 稀疏 稀疏 稀疏 稀疏 稀疏 稀疏 稀疏 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀 稀

### 差分注意力(Attenção Diferencial (DIFF Transformer, 2024))

Normal atenção tem  atenção concentração ponto (Attenção Sink) Problem:softmax 强制每行和为 1, não quer especialmente se preocupar com qualquer palavra de conteúdo vai colocar o peso sobre a primeira ou algumas palavras anteriores, aproveitando esta deve ser distribuída para a capacidade de conteúdo real.

差分注意力 através do cálculo**两张**Atenção:

```math
\begin{aligned}
A_1 &= \mathop{\mathrm{softmax}}(Q_1 K_1^T / \sqrt{d}) \\
A_2 &= \mathop{\mathrm{softmax}}(Q_2 K_2^T / \sqrt{d}) \\
\text{DiffAttn} &= (A_1 - \lambda \cdot A_2) V
\end{aligned}
```

Entre eles $\lambda$É possível aprender a quantidade de valores, normalmente 0,50.8。A1 捕捉真内容权重,A2 捕捉汇聚点──相减消除汇聚点,将权重重新分配到相关词元──

Relatório de 2024 da Microsoft: confusão reduzida 510%, igual treinamento longo de tempo

### 变体比较(Variante Comparação)

| 变体 | 计算量 | KV 缓存 | 相较完整注意力的质量 | 生产用途 |
|---------|---------|----------|-----------------|----------------|
| 完整注意力 | $O(N^2)$ | 每层 $O(N)$ | 基线 | 各模型默认层 |
| SWA（窗口 1024） | $O(N \cdot W)$ | 每层 $O(W)$ | 困惑度 -0.1，配合全局层效果好 | Gemma 2/3, Phi-3-Long |
| 局部与跨步稀疏 | $O(N \cdot \sqrt{N})$ | 混合 | 类似 SWA | OpenAI 稀疏 Transformer、Longformer |
| BigBird（局部、全局、随机） | 近似 $O(N)$ | 混合 | 2× 上下文时匹敌完整注意力 | 早期长上下文 BERT |
| 原生稀疏（DeepSeek-V3.2） | $O(N \cdot \text{active fraction})$ | $O(N)$ | 困惑度差距在 0.05 以内 | DeepSeek-V3.2，2025 |
| 差分 | $O(2 \cdot N^2)$ | $O(2N)$ | 困惑度 -5% 至 -10% | DIFF Transformer、2026 年早期模型 |

```figure
gqa-kv-sharing
```

## 动手实现(Construir)

参见 `code/main.py`Ou Rust 移植版本 `code/main.rs`△运行 Rust 版本:`rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson` Realizar um comparador de ocultação de causas, em que a sequência de brinquedos e equipamentos se exibem em conjunto, em conjunto, em conjunto, em conjunto, em conjunto, em conjunto, em conjunto, em conjunto, em conjunto, em conjunto, em conjunto, em conjunto, em conjunto, em conjunto com os diferentes passos e em diferentes áreas.

### 第 1 步:完整因果掩码基线(Passo 1: mascareta causal completa (linha de base))

```python
def causal_mask(n):
    return [[0.0 if j <= i else float("-inf") for j in range(n)] for i in range(n)]
```

第 07 课基线,下三角,对角线上权重为零──

### 第 2 步:滑动窗口因果掩码(Passo 2: mascaras causal de janela deslizante)

```python
def swa_mask(n, window):
    M = [[float("-inf")] * n for _ in range(n)]
    for i in range(n):
        lo = max(0, i - window + 1)
        for j in range(lo, i + 1):
            M[i][j] = 0.0
    return M
```

Só um parâmetro .`window`- Não.`window >= n`时恢复完整因果注意力;`window = 1`时每词元只关注自己──

### 第 3 步:局部与跨步稀疏掩码(Passo 3: local + passo-a-passo máscara esparsa)

```python
def strided_mask(n, window, stride):
    M = [[float("-inf")] * n for _ in range(n)]
    for i in range(n):
        lo = max(0, i - window + 1)
        for j in range(lo, i + 1):
            M[i][j] = 0.0
        for j in range(0, i + 1, stride):
            M[i][j] = 0.0
    return M
```

Janela de secção, adicionada para frente até que a sequência se inicie por separado.`stride`O número de passos aumenta com o aumento do número de camadas.

### 第 4 步:差分注意力(Passo 4: atenção diferencial)

```python
def diff_attention(Q1, K1, Q2, K2, V, lam):
    A1 = softmax_causal(Q1 @ K1.T / sqrt_d)
    A2 = softmax_causal(Q2 @ K2.T / sqrt_d)
    return (A1 - lam * A2) @ V
```

双注意力计算,按可学习混合系数相减――代码相比单注意力与差分注意力的汇聚点热力图,观察汇聚点消退――

### 第 5 步:KV 缓存大小(Passo 5: tamanhos do cache KV)

Em$N = 131072$时印各变体每层缓存――SWA与稀疏变体减少10100倍,差分则翻倍――要清楚自己支付的内存成本――

## 实际应用(Use It)

Modelo de produção de 2026:

```python
from transformers import AutoModelForCausalLM
# Gemma 3 mixes SWA (window=1024) and global layers at 5:1.
model = AutoModelForCausalLM.from_pretrained("google/gemma-3-27b-it")
# print(model.config.sliding_window, model.config.layer_types)
```

FlexAttention 接收掩码函数:

```python
from torch.nn.attention.flex_attention import flex_attention, create_block_mask

def swa_pattern(b, h, q_idx, kv_idx):
    return (q_idx - kv_idx < 1024) & (q_idx >= kv_idx)

mask = create_block_mask(swa_pattern, B=batch, H=heads, Q_LEN=n, KV_LEN=n)
out = flex_attention(q, k, v, block_mask=mask)
```

É composto por um código de código de código de Python, que é um código de código de código de Python.

**各方案的选择时机：**

- **纯完整注意力：**A qualidade de pesquisa é essencial quando todos os níveis, ou todos os níveis, estão em torno de 16K.
- **SWA 与全局混合：**长上下文(>32K), treinamento e sugestão de restrições de memória.
- **稀疏分块注意力：**Autodefinição de sistemas de informação, de informação e de informação.
- **差分注意力：**Atenção ao impacto da contaminação, por exemplo, na produção de ácido fólico.

## 交付成果(Enviá-lo)

参见 `outputs/skill-attention-variant-picker.md` Esta habilidade, de acordo com o objetivo acima, procura de necessidades e treinamento/referência de cálculo, para o novo modelo escolher atenção para o desenvolvimento.

## 练习(Exercícios)

1. **简单。**运行 `code/main.py`❖ O teste `window=4`A SWA vai colocar todos os valores fora das últimas quatro palavras.`window=n`A atenção para cada um dos aspectos é igual à atenção para os efeitos.
2. **中等。**Na 7a Classe , a implementação é feita com base na prática integral .`window=1024`O resultado é que o SWA, em minúsculas, aumenta o treino de 1.000 passos.
3. **困难。**Em um modelo de prática integral, a Gemma-3 é realizada com uma mistura de 5:1 níveis, ou seja, 5 níveis SWA ∞ 1 níveis de todo o mundo.
4. **困难。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\lambda$A diferença entre a atenção e a atenção em uma tarefa de pesquisa sintética (training on synthetic search tasks) [1] (em inglês)

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 滑动窗口注意力（SWA） | “局部注意力” | 每查询关注最近 $W$ 个词元，KV 缓存缩为 $O(W)$。 |
| 有效感受野（Effective receptive field） | “模型能回看多远” | 窗口 $W$、$L$ 层的 SWA 堆叠最多覆盖 $L \times W$ 个词元。 |
| Longformer / BigBird | “局部、全局、随机” | 带少量始终参与注意力的全局词元的稀疏模式，是早期长上下文方案。 |
| 原生稀疏注意力（Native Sparse Attention） | “DeepSeek 的内核技巧” | 学习块级稀疏性，在内核层跳过零块并保持质量。 |
| 差分注意力（Differential attention） | “两张图，一张用来相减” | DIFF Transformer 从第一张图减去可学习 $\lambda$ 乘第二张图，消除注意力汇聚点。 |
| 注意力汇聚点（Attention sink） | “权重流到词元 0” | Softmax 归一化强制行和为 1，无信息查询将权重倒向位置 0。 |
| FlexAttention | “用 Python 写掩码” | PyTorch 2.5+ API，将任意掩码函数编译为 FlashAttention 式内核。 |
| 层类型混合（Layer type mix） | “SWA 与全局 5:1” | 堆叠中交错稀疏与完整注意力，以更低内存保持质量。 |

## 延伸阅读(Ler mais)

- [Beltagy、Peters、Cohan（2020）：Longformer：长文档 Transformer（Longformer: The Long-Document Transformer）](https://arxiv.org/abs/2004.05150)O que é o "smoothing window"
- [Zaheer 等（2020）：Big Bird：面向更长序列的 Transformer（Big Bird: Transformers for Longer Sequences）](https://arxiv.org/abs/2007.14062)- Não, não.
- [Child 等（2019）：用稀疏 Transformer 生成长序列（Generating Long Sequences with Sparse Transformers）](https://arxiv.org/abs/1904.10509)O OpenAI está localizado em um padrão de transição.
- [Gemma Team（2024）：Gemma 2：在实用规模改进开放语言模型（Gemma 2: Improving Open Language Models at a Practical Size）](https://arxiv.org/abs/2408.00118)1:1 SWA: "Toda a história é misturada".
- [Gemma Team（2025）：Gemma 3 技术报告（Gemma 3 technical report）](https://arxiv.org/abs/2503.19786)O programa de ensino de língua inglesa é o principal programa de ensino de língua inglesa.
- [Ye 等（2024）：差分 Transformer（Differential Transformer）](https://arxiv.org/abs/2410.05258)O transformer DIFF
- [Yuan 等（2025）：原生稀疏注意力（Native Sparse Attention）](https://arxiv.org/abs/2502.11089)A profundidade do V3.2 pode ser aprendida com atenção rara.
- [PyTorch：FlexAttention 博客与文档](https://pytorch.org/blog/flexattention/)A aplicação real pode ser adaptada para o modo de ocultamento.
