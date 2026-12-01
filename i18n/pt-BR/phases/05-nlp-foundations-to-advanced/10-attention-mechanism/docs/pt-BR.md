# Método de atenção (Atenção)

> O descifrador não se baseia mais em conjecturas de resumo comprimido, mas em ver toda a sequência de fontes.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 09（序列到序列模型，Sequence-to-Sequence Models）
**Time:** ~45 分钟

## 问题(O problema)

Seção 09                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

Bahdanau、Cho 和 Bengio em 2014 propôs três linhas sobre expressão de modificações: não apenas dar o estado final do codificador, mas manter cada estado do codificador.`i`O aumento de peso é acima e abaixo, cada passo vai mudar.

核心思想仅此而已──Transformer 扩展它,自注意力(Self-attention) Aplicar-a para uma única sequência, multitas cabeças atenção(Multi-head attention)并行运行它──但2014版本已经打破瓶; depois de entender, virar para Transformer Principalmente é mudança de engenharia, e não um salto conceitual──

## 概念(O conceito)

![Bahdanau 注意力：解码器查询全部编码器状态](../assets/attention.svg)

Em cada passo resolvido`t`- Não .

1. 将前一解码器 estado oculto `s_{t-1}`Usado**查询（Query）**- Não.
2. O que é que é o código?`h_1, ..., h_T`A cada posição de um programador, temos uma marcação.
3. Para fazer o fraco máximo, obtém o peso de atenção total e de 1`α_{t,1}, ..., α_{t,T}`- Não.
4. 上下文向量 `c_t = Σ α_{t,i} * h_i`, ou seja, a média de aumento de poder do estado do codificador.
5. 解码器接收 `c_t`和前一输出词元,生成下一个词元──

A taxa de crescimento de um sistema de cálculo é de uma média de peso.

## 张量形状: todo mundo vai pisar em uma cratera (forma)

Quase toda a atenção para a primeira vez que eu vou aqui saiu errado, por favor, li lentamente.

| 对象 | 形状 | 说明 |
|-------|-------|-------|
| 编码器隐藏状态 `H` | `(T_enc, d_h)` | 若为 BiLSTM，`d_h = 2 * d_hidden` |
| 解码器隐藏状态 `s_{t-1}` | `(d_s,)` | 一个向量 |
| 注意力分数 `e_{t,i}` | 标量 | 每个编码器位置一个 |
| 注意力权重 `α_{t,i}` | 标量 | 对全部 `i` 做 softmax 后得到 |
| 上下文向量 `c_t` | `(d_h,)` | 与编码器状态形状相同 |

**Bahdanau 加性评分（Additive score）。** `e_{t,i} = v_α^T * tanh(W_a * s_{t-1} + U_a * h_i)`- Não.

- `s_{t-1}`A forma é:`(d_s,)`- Não .`h_i`A forma é:`(d_h,)`- Não.
- `W_a`A forma é:`(d_attn, d_s)`- Não .`U_a`A forma é:`(d_attn, d_h)`- Não.
- Tanh 内两者之和的形状为 `(d_attn,)`- Não.
- `v_α`A forma é:`(d_attn,)`,`v_α`Fazendo um volume de volume.**这就是 `v_α` 的作用。**Não é um mistério, apenas é uma projeção de dimensão de tensão para quantidade de números.

**Luong 乘性评分（Multiplicative score）。**Há três variantes:

- `dot`- Não .`e_{t,i} = s_t^T * h_i`, exigir`d_s == d_h`É um sistema de codificação para saltar por cima.
- `general`- Não .`e_{t,i} = s_t^T * W * h_i`, entre os `W`形状为 `(d_s, d_h)`, excluindo dimensões e outros encosto.
- `concat`A forma Bahdanau é mais barato, por isso é muito pouco usado.

**一个值得说明的 Bahdanau / Luong 陷阱。**Bahdanau 使用 `s_{t-1}`,即生成当前词*之前*的解码器状态;Luong 使用 `s_t`, é o estado de * depois * , , é difícil de perceber , é muito difícil de se preparar para o erro .

```figure
attention-heatmap
```

## 动手实现(Construir)

### 步骤 1:加性 Bahdanau 注意力(Attenção adicional)

```python
import numpy as np


def additive_attention(decoder_state, encoder_states, W_a, U_a, v_a):
    projected_dec = W_a @ decoder_state
    projected_enc = encoder_states @ U_a.T
    combined = np.tanh(projected_enc + projected_dec)
    scores = combined @ v_a
    weights = softmax(scores)
    context = weights @ encoder_states
    return context, weights


def softmax(x):
    x = x - np.max(x)
    e = np.exp(x)
    return e / e.sum()
```

Para a forma de inspecção de imagem:`encoder_states`Por`(T_enc, d_h)`- Não .`projected_enc`Por`(T_enc, d_attn)`- Não .`projected_dec`Por`(d_attn,)`, participar em uma transmissão.`combined`Por`(T_enc, d_attn)`- Não .`scores`Por`(T_enc,)`- Não .`weights`Por`(T_enc,)`- Não .`context`Por`(d_h,)`◊ nuclear对后即可交付──

### 步骤 2: Long ponto积与通用形式 (Ponto e geral)

```python
def dot_attention(decoder_state, encoder_states):
    scores = encoder_states @ decoder_state
    weights = softmax(scores)
    return weights @ encoder_states, weights


def general_attention(decoder_state, encoder_states, W):
    projected = W.T @ decoder_state
    scores = encoder_states @ projected
    weights = softmax(scores)
    return weights @ encoder_states, weights
```

Cada tipo de código é muito popular, por isso a maioria das tarefas tem a mesma taxa de precisão, mas o código é muito menor.

### 步骤 3: número de valores exemplo(Um exemplo numérico trabalhado)

 dados três estados do codificador, aproximadamente para a resposta catsatmat, bem como para o primeiro estado mais em sintonia com o estado do decodificador, a distribuição de atenção será concentrada na posição 0― se o estado do decodificador se deslocar para o último estado em sintonia, a atenção será transferida para a posição 2, o volume de cima e baixo com a mudança 

```python
H = np.array([
    [1.0, 0.0, 0.2],
    [0.5, 0.5, 0.1],
    [0.1, 0.9, 0.3],
])

s_close_to_cat = np.array([0.9, 0.1, 0.2])
ctx, w = dot_attention(s_close_to_cat, H)
print("weights:", w.round(3))
```

```
weights: [0.464 0.305 0.231]
```

Primeiro, a primeira linha venceu. O estado do redator foi transferido para o terceiro.

### 步骤 4: Por que é conectado ao Transformer (a ponte para os transformadores)

Transformar o que está acima para Q/K/V:

- **查询（Query）**= estado do computador`s_{t-1}`
- **键（Key）**= Estado do codificador, ou seja, objeto de avaliação
- **值（Value）**= estado do codificador, o objeto de

Na tradição da atenção, o valor e o valor são iguais. A atenção própria se divide: o processo pode ser iniciado por si mesmo, K e V utiliza diferentes projetos de aprendizagem.

Matemática igual, forma igual. De Bahdanau 注意力到缩放点积注意力 (BHDAU)

## 实际应用(Use It)

PyTorch e TensorFlow  directamente prestar atenção

```python
import torch
import torch.nn as nn

mha = nn.MultiheadAttention(embed_dim=128, num_heads=8, batch_first=True)
query = torch.randn(2, 5, 128)
key = torch.randn(2, 10, 128)
value = torch.randn(2, 10, 128)

output, weights = mha(query, key, value)
print(output.shape, weights.shape)
```

```
torch.Size([2, 5, 128]) torch.Size([2, 5, 10])
```

É o nível de atenção do transformador. As unidades de consulta têm 5 posições, as unidades de chave e valor têm 10 posições, cada uma com 128 dimensões, usando 8 cabeças.`output`É uma nova consulta,`weights`É visível 5x10 para a matriz de alinhamento)

### 传统注意力仍然重要场景 ((quando a atenção clássica ainda é importante)

- A versão baseada em RNN pode fazer cada conceito diretamente visível.
- Transformador 放不下设备端序列任务。
- 阅读 2014-2017年的论文──不知道Bahdanau 约定就会读错──
- 机器翻译(MT) de pequena porção de análise. Mesmo no Transformer, o peso da atenção primordial é também um instrumento explicável, ler eles precisam entender seu significado.

### 将注意力权重当作解释的陷 (a armadilha da atenção-peso-como-explicação)

O peso de atenção parece explicável: eles estão em todas as posições e por um, pode ser desenhado, o peso de alta significa que olhou aqui.

Mas sua explicação não é tão forte. Jayne e Wallace[1] mostraram que em certas tarefas, pode substituir a distribuição da atenção, até mesmo substituir-se para qualquer outra distribuição, sem alterar o modelo de previsão.

## 交付成果(Enviá-lo)

保存为 `outputs/prompt-attention-shapes.md`- Não .

```markdown
---
name: attention-shapes
description: 调试注意力（Attention）实现中的张量形状错误。
phase: 5
lesson: 10
---

给定有问题的注意力实现，找出形状不匹配，输出：

1. 哪个矩阵形状错误，给出张量名称。
2. 根据 (d_s, d_h, d_attn, T_enc, T_dec, batch_size) 推导它应有的形状。
3. 一行修复：转置、重塑或投影。
4. 捕捉回归的测试，通常断言 `output.shape == (batch, T_dec, d_h)`、`weights.shape == (batch, T_dec, T_enc)` 和 `weights.sum(dim=-1) close to 1`。

拒绝推荐依赖静默广播的修复。被广播掩盖的错误之后会以静默准确率下降出现，这是最糟糕的注意力缺陷。

若混淆 Bahdanau，要求解码器输入必须是 `s_{t-1}`（步骤前状态）；Luong 则是 `s_t`（步骤后状态）。点积注意力首次实现最常见的错误是查询与键维度不匹配，应指出它。
```

## 练习(Exercícios)

1. **简单。** realização `softmax`Mascagem), faz com que o codificador preencha o peso de atenção do vocabulário em zero, em série de trocas.
2. **中等。**Por Luong`general`Forma de participação em vários eventos`d_h` demolição `n_heads`组, cada um executar atenção 后拼接──验证单头情况与之前实现一致──
3. **困难。**Em 9o curso                                                                                                                                                                                                                                                             

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 注意力（Attention） | 看向某处 | 值序列的加权平均，权重由查询与键的相似度计算。 |
| 查询、键、值（Query, Key, Value） | QKV | 三种投影：Q 提问，K 用于匹配，V 用于返回。 |
| 加性注意力（Additive attention） | Bahdanau | 前馈评分：`v^T tanh(W q + U k)`。 |
| 乘性注意力（Multiplicative attention） | Luong dot / general | 分数为 `q^T k` 或 `q^T W k`，更便宜，多数任务上准确率相同。 |
| 对齐矩阵（Alignment matrix） | 好看的图 | 以 `(T_dec, T_enc)` 网格表示注意力权重，可读出模型关注了哪里。 |

## 延伸阅读(Ler mais)

- [Bahdanau、Cho、Bengio（2014）：联合学习对齐与翻译的神经机器翻译（Neural Machine Translation by Jointly Learning to Align and Translate）](https://arxiv.org/abs/1409.0473)O que é que é o que é?
- [Luong、Pham、Manning（2015）：基于注意力的神经机器翻译有效方法（Effective Approaches to Attention-based Neural Machine Translation）](https://arxiv.org/abs/1508.04025):三种评分变体及其比较──
- [Jain 与 Wallace（2019）：注意力并非解释（Attention is not Explanation）](https://arxiv.org/abs/1902.10186)Sobre restrições sexuais explicáveis.
- [《动手学深度学习》（Dive into Deep Learning）：Bahdanau 注意力](https://d2l.ai/chapter_attention-mechanisms-and-transformers/bahdanau-attention.html)A partir de hoje, o sistema de informação é muito mais rápido.
