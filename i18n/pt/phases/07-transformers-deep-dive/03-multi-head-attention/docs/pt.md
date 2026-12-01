# 多头注意力 ((Attenção Multi-Capa)

> Uma atenção na primeira vez para aprender uma relação, oito para aprender oito.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 7 · 02（从零实现自注意力）
**Time:** ~75 分钟

## 问题(O problema)

单个自注意头计算一个注意矩阵―― essa矩阵 captura uma relação, geralmente na forma de perda mais reduzida sob o sinal de treinamento atual. Se o principal denominador de dados coincide  共指 长距离章节关系  长距离章节关系  长距离章节关系  长距离章节关系  长距离章节关系  长距离章节关系  长距离章节关系  长距离章节关系  长距离章节关系  长距离章节关系 句法分块 句法 句法 分块  长距离关系 长距离关系 长距离关系 长距离关系 长距离关系 长距离关系 长距离关系 长距离关系 长距离 长距离 长距离 长距离 长距离 长距离 长距离 长距离 长距离 长距离 长距离 长距离 长距离 长距离 长距 长距 长距 长距 长距 长距 长距 长距 长距 长距 长距 长距 长距 长距 长距 长距 长距 长距 长距 长距 长 长 长 长 长 长 距 长 长 长 长 距 长 长 长 长 长 距 长 长 长 长 长 长 长 距 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长 长

A solução para esse problema é:并行运行多重注意函数, cada função usa Q、K、V 投影,再拼接输出──每个头在维度为$d_{\text{model}} / n_{\text{heads}}$de trabalho em menor espaço.

O debate se concentra apenas no uso de *quantas* cabeças, bem como no fato de que a chave e o valor sejam compartilhados em projetos, por exemplo,

## 概念(O conceito)

![多头注意力的拆分、注意力计算与拼接](../assets/multi-head-attention.svg)

**拆分。**取形为 `(N, d_model)`de `X`, projeção em forma média `(N, d_model)`O que é que é o que é?`(N, n_heads, d_head)`, entre os $d_{\text{head}} = d_{\text{model}} / n_{\text{heads}}$, re-transferido para`(n_heads, N, d_head)`- Não.

**并行计算注意力。**Em cada cabeça, o funcionamento reduz o ponto de concentração de atenção.`(N, d_head)` Estes cabeças tratam embutidos em diferentes espaços, não se comunicam durante o cálculo da atenção

**拼接并投影。**E depois, a gente vai voltar a ver.`(N, d_model)`, multiplicando-se por forma`(d_model, d_model)`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `W_o` Cada um passa por ele.`W_o`混合──

**为什么有效。**Os estudos de pesquisa de 2019-2024 encontraram diferentes papéis: posição cabeça, atenção cabeça de um termo, duplicação cabeça, nome de corpo, e também a regeneração de cabeças de indução.

**截至 2026 年的变体谱系：**

| 变体 | Q 头数 | K/V 头数 | 使用模型 |
|---------|---------|-----------|---------|
| 多头注意力（MHA） | N | N | GPT-2, BERT, T5 |
| 多查询注意力（MQA） | N | 1 | PaLM, Falcon |
| 分组查询注意力（GQA） | N | G（如 N/8） | Llama 2 70B, Llama 3+, Qwen 2+, Mistral |
| 多头潜在注意力（MLA） | N | 压缩为低秩 | DeepSeek-V2, V3 |

GQA é um moderno conceito, pois ele vai reduzir o valor de cache (KV Cache)$N/G$倍,质量几乎不变──MLA Mais adiante, vai K/V 压缩到潜在空间,计算时再投影回来,以浮点运算量换取更多内存节省──

```figure
multihead-split
```

## 动手实现(Construir)

### 第 1 步: da já existente atenção de cabeça única separar-se de vários cabeças

取第 02 课的   取第 02 课的                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `SelfAttention`, em embalagem externa um par separar / fazer a operação.`code/main.py`; logika como:

```python
def split_heads(X, n_heads):
    n, d = X.shape
    d_head = d // n_heads
    return X.reshape(n, n_heads, d_head).transpose(1, 0, 2)  # (heads, n, d_head)

def combine_heads(H):
    h, n, d_head = H.shape
    return H.transpose(1, 0, 2).reshape(n, h * d_head)
```

Uma vez, uma vez, não há ciclo.`nn.MultiheadAttention`O que é que está a fazer?

### 第 2 步:逐头运行缩放点积注意力(Passo 2: executar escalado ponto-produto atenção por cabeça)

Cada cabeça obtém seu próprio Q、K、V 切片── atenção se tornar massa matrição multiplicada:

```python
def mha_forward(X, W_q, W_k, W_v, W_o, n_heads):
    Q = X @ W_q
    K = X @ W_k
    V = X @ W_v
    Qh = split_heads(Q, n_heads)         # (heads, n, d_head)
    Kh = split_heads(K, n_heads)
    Vh = split_heads(V, n_heads)
    scores = Qh @ Kh.transpose(0, 2, 1) / np.sqrt(Qh.shape[-1])
    weights = softmax(scores, axis=-1)
    out = weights @ Vh                    # (heads, n, d_head)
    concat = combine_heads(out)
    return concat @ W_o, weights
```

Em hardware real,`Qh @ Kh.transpose(...)`É uma vez.`bmm`O GPU vê que é forma`(heads, N, d_head) × (heads, d_head, N) -> (heads, N, N)`A taxa de aumento de volume de um único lote não é de custo adicional.

### 第 3 步:分组查询注意力变体(Passo 3: Variante de atenção agrupada-queria)

Apenas alterar o valor e o valor do projeto.`n_heads`- Não, não.`n_kv_heads < n_heads`组,再重复以匹配:

```python
def gqa_project(X, W, n_kv_heads, n_heads):
    kv = split_heads(X @ W, n_kv_heads)       # (kv_heads, n, d_head)
    repeat = n_heads // n_kv_heads
    return np.repeat(kv, repeat, axis=0)      # (n_heads, n, d_head)
```

推理时, isso pode economizar memória, porque KV 缓存 apenas se conserva `n_kv_heads`份,而非 `n_heads`份──Llama 3 70B 使用 64 查询头和 8 KV头,缓存缩小8倍──

### 第 4 步:探测各头学到的内容(Étapes 4: pesquisar o que cada cabeça aprendeu)

Para um breve texto, 4 cabeças de MHA, imprimindo cada cabeça.`(N, N)`Atenção à estrutura. Assim que a inicialização acontece, diferentes cabeças também escolhem diferentes estruturas.

## 实际应用(Use It)

PyTorch 中的一行版本:

```python
import torch.nn as nn

mha = nn.MultiheadAttention(embed_dim=512, num_heads=8, batch_first=True)
```

GQA de PyTorch 2.5+

```python
from torch.nn.functional import scaled_dot_product_attention

# scaled_dot_product_attention auto-dispatches Flash Attention on CUDA.
# For GQA, pass Q of shape (B, n_heads, N, d_head) and K,V of shape
# (B, n_kv_heads, N, d_head). PyTorch handles the repeat.
out = scaled_dot_product_attention(q, k, v, is_causal=True, enable_gqa=True)
```

**用多少个头？**Regras de experiência do modelo de produção de 2026:

| 模型规模 | d_model | n_heads | d_head |
|------------|---------|---------|--------|
| 小型（~125M） | 768 | 12 | 64 |
| 基础型（~350M） | 1024 | 16 | 64 |
| 大型（~1B） | 2048 | 16 | 128 |
| 前沿型（~70B） | 8192 | 64 | 128 |

`d_head`Quase sempre 64 ou 128, que mede um cabeçalho que pode ver  quanto.$\sqrt{d_{\text{head}}}$O impacto é superior a 256, por isso, perdemos os benefícios de muitos especialistas.

## 交付成果(Enviá-lo)

参见 `outputs/skill-mha-configurator.md` Esta habilidade baseia-se no orçamento de parâmetros, na duração da sequência e nos objetivos de implantação, na estratégia de projeção e no número de cabeças de KV para o novo Transformer.

## 练习(Exercícios)

1. **简单。**取 `code/main.py`MHA, fixa `d_model=64`,将 `n_heads`De 1 a 16 ⋅ desenhar um modelo de nível único de micro-tipo em perda na tarefa de duplicação de composição ⋅ mais cabeças melhorarão o efeito ⋅ entrarão na plataforma ou causarão danos?
2. **中等。**实现 MQA(所有查询头共享一个 KV 头) ・测量参数相对完整的 MHA 减少多少,并计算 N=2048 时推理 KV 缓存缩小多少──
3. **困难。**实现微型多头潜在注意力:将 K、V 压缩为为为`r`A diferença entre a quantidade de variação, a cache e a variação de variação, em atenção calculada, durante a análise, permanece em 1 bits.`r`Por que fazer a cache inferior a 1/8 do MHA completo?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 头（Head） | “单个注意力回路” | 维度为 $d_{\text{head}} = d_{\text{model}} / n_{\text{heads}}$ 的一组 Q/K/V 投影，拥有独立注意力矩阵。 |
| d_head | “头维度” | 每头隐藏宽度；生产环境中几乎总是 64 或 128。 |
| 拆分/合并（Split / combine） | “重塑技巧” | 注意力前后的 `(N, d_model) ↔ (n_heads, N, d_head)` 重塑与转置。 |
| W_o | “输出投影” | 拼接各头后应用的 `(d_model, d_model)` 矩阵，各头在此混合。 |
| 多查询注意力（MQA） | “一个 KV 头” | 单个共享 K/V 投影，KV 缓存最小，但有一定质量损失。 |
| 分组查询注意力（GQA） | “Llama 2 以来的默认方案” | 使用 `n_kv_heads < n_heads`，通过重复来匹配 Q。 |
| 多头潜在注意力（MLA） | “DeepSeek 的技巧” | K、V 压缩为低秩潜变量，在计算注意力时解压。 |
| 归纳头（Induction head） | “上下文学习背后的回路” | 检测先前出现的内容并复制其后续内容的一对头。 |

## 延伸阅读(Ler mais)

- [Vaswani 等（2017）：注意力就是你所需要的一切（Attention Is All You Need）§3.2.2](https://arxiv.org/abs/1706.03762)O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?
- [Shazeer（2019）：快速 Transformer 解码：一个写入头就够了（Fast Transformer Decoding: One Write-Head is All You Need）](https://arxiv.org/abs/1911.02150):MQA 论文。
- [Ainslie 等（2023）：GQA：从多头检查点训练广义多查询 Transformer 模型（GQA: Training Generalized Multi-Query Transformer Models from Multi-Head Checkpoints）](https://arxiv.org/abs/2305.13245)O que fazer para transformar o MHA em GQA?
- [DeepSeek-AI（2024）：DeepSeek-V2 技术报告（DeepSeek-V2 Technical Report）](https://arxiv.org/abs/2405.04434)MLA, bem como sua cache-in-memory são melhores do que MHA/GQA.
- [Olsson 等（2022）：上下文学习与归纳头（In-context Learning and Induction Heads）](https://transformer-circuits.pub/2022/in-context-learning-and-induction-heads/index.html)O mecanismo é o ponto de vista de observação do que o homem realmente fez.
