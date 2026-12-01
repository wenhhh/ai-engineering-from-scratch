# 位置编码:正弦、RoPE、ALiBi(Codificação posicional  Sinusoidal, RoPE, ALiBi)

> Atenção tem um tipo de mudança de posição. Não há sinal de posição.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 7 · 02（自注意力），阶段 7 · 03（多头注意力）
**Time:** ~45 分钟

## 问题(O problema)

缩放点积注意力无法感知顺序──注意力矩阵 `softmax(Q K^T / √d) V`Por duas similitudes calculadas.`X`A linha de saída também é perturbada da mesma forma.

Para o modelo de palavra-pacote, não é uma falha, mas para o conteúdo de linguagem, código, áudio, vídeo, etc., é uma questão fatal.

A solução é, de alguma forma, empenhar-se em um local de inserção.

1. **绝对正弦编码（Absolute sinusoidal）**(Vaswani,2017)。将位置的 `sin/cos`Adição em embutidos. Simples. Não é necessário aprender, mas a duração do treino é superior.
2. **旋转位置嵌入（Rotary Position Embeddings，RoPE）**(Su,2021) ・ em proporção ao ponto, em proporção ao ponto, em proporção ao ponto, em proporção ao ponto, em proporção ao ponto, em proporção ao ponto, em proporção ao ponto, em proporção ao ponto, em proporção ao ponto, em proporção ao ponto, em proporção ao ponto, em proporção ao ponto, em proporção ao ponto, em proporção ao ponto, em proporção ao ponto, em proporção ao ponto, em proporção ao ponto, em 2026
3. **线性偏置注意力（Attention with Linear Biases，ALiBi）**(Press, 2022) ◊ completamente saltar em operação de inserção, em função da distância para cada cabeça

截至2026年, quase todos os modelos abertos da linha da frente usam RoPE:Llama 2/3/4、Qwen 2/3、Mistral、Mixtral、DeepSeek-V3、Kimi。

## 概念(O conceito)

![正弦绝对位置、RoPE 旋转与 ALiBi 距离偏置对比](../assets/positional-encoding.svg)

### 绝对正弦编码(Absolutamente sinusoidal)

预计算形为 `(max_len, d_model)`de uma rotulagem fixa`PE`- Não .

```math
\begin{aligned}
PE_{(pos, 2i)} &= \sin\left(pos / 10000^{2i / d_{\text{model}}}\right) \\
PE_{(pos, 2i+1)} &= \cos\left(pos / 10000^{2i / d_{\text{model}}}\right)
\end{aligned}
```

Então, em atenção, antes de calcular.`X' = X + PE[:N]`◊ Cada dimensão é de diferentes frequências de ondas de cordas, modelo de fase modo de aprender a ler posição ◊ superior `max_len`Sobre o desempenho: o modelo só viu a posição de 02047, não há informações para dizer a posição de 2048 como será.

### 旋转位置嵌入 (RoPE)

旋转 Q、K 向量, não embutidos.$(2i, 2i+1)$- Não .

```math
\begin{bmatrix} q'_{2i} \\ q'_{2i+1} \end{bmatrix} = \begin{bmatrix} \cos(pos \cdot \theta_i) & -\sin(pos \cdot \theta_i) \\ \sin(pos \cdot \theta_i) & \cos(pos \cdot \theta_i) \end{bmatrix} \begin{bmatrix} q_{2i} \\ q_{2i+1} \end{bmatrix}
\qquad \theta_i = \text{base}^{-2i / d_{\text{head}}}, \quad \text{base} = 10000 \text{ by default}
```

Para a posição`pos_k`A aplicação chave é a mesma rotação.$q'_m \cdot k'_n$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $(m - n)$Mesmo que a rotação seja determinada pela posição absoluta,**注意力分数也只取决于相对距离**É um pouco complicado.

扩展 RoPE: pode ser reduzido `base`(NTK 感知方法、YaRN、LongRoPE), não é necessário re-treinar即可外推至更长上下文──Llama 3 Used this method from 8K 扩展到 128K 上下文──

### 线性偏置注意力 (ALiBi)

Salto em técnicas de inserção, direto para a atenção

```math
\text{attn\_score}[i, j] = \frac{q_i \cdot k_j}{\sqrt{d}} - m_h \cdot |i - j|
```

Entre eles $m_h$É uma inclinância única, por exemplo.$1 / 2^{8h/H}$◊近词元得到提升,远词元受到惩罚──没有训练时间成本──论文显示,其长度外推优于正弦编码,在原训练长度上与RoPE相当──

### 2026 年如何选择(O que escolher em 2026)

| 变体 | 外推 | 训练成本 | 使用模型 |
|---------|---------------|---------------|---------|
| 绝对正弦编码 | 差 | 无额外成本 | 原始 Transformer、早期 BERT |
| 可学习绝对位置 | 无 | 极小 | GPT-2, GPT-3 |
| RoPE | 配合缩放时良好 | 无额外成本 | Llama 2/3/4, Qwen 2/3, Mistral, DeepSeek-V3, Kimi |
| RoPE + YaRN | 出色 | 微调阶段 | Qwen2-1M, Llama 3.1 128K |
| ALiBi | 出色 | 无额外成本 | BLOOM, MPT, Baichuan |

RoPE 胜出 é porque não precisa mudar a estrutura, é emblemable atenção, pode codificar em relação à posição, e `base`O superparâmetro para longo tempo fornece um meio de regulação claro.

```figure
rope-explorer
```

## 动手实现(Construir)

### 第 1 步:正弦编码(Passo 1: codificação sinusoidal)

参见 `code/main.py`O núcleo é 4 行计算:

```python
def sinusoidal(N, d):
    pe = [[0.0] * d for _ in range(N)]
    for pos in range(N):
        for i in range(d // 2):
            theta = pos / (10000 ** (2 * i / d))
            pe[pos][2 * i]     = math.sin(theta)
            pe[pos][2 * i + 1] = math.cos(theta)
    return pe
```

Antes da primeira camada de atenção, adicione-a à matriz embutida.

### 第 2 步:将 RoPE 应用于 Q、K(Passo 2: RoPE aplicado a Q, K)

RoPE em Q、K 上就地操作──对对对维度:

```python
def apply_rope(x, pos, base=10000):
    d = len(x)
    out = list(x)
    for i in range(d // 2):
        theta = pos / (base ** (2 * i / d))
        c, s = math.cos(theta), math.sin(theta)
        a, b = x[2 * i], x[2 * i + 1]
        out[2 * i]     = a * c - b * s
        out[2 * i + 1] = a * s + b * c
    return out
```

O que é importante é a posição.$m$de Q e posição$n$de K  aplicada a mesma função.$\cos((m-n) \cdot \theta_i)$Por isso, não é necessário que o estudo seja feito em função do custo adicional.

### 第 3 步:ALiBi 斜率与偏置(Passo 3: inclinações e viés de ALiBi)

```python
def alibi_bias(n_heads, seq_len):
    # slope_h = 2 ** (-8 * h / n_heads) for h = 1..n_heads
    slopes = [2 ** (-8 * (h + 1) / n_heads) for h in range(n_heads)]
    bias = []
    for m in slopes:
        row = [[-m * abs(i - j) for j in range(seq_len)] for i in range(seq_len)]
        bias.append(row)
    return bias  # add to attention scores before softmax
```

- Não .`bias[h]`Adição ao cabeçalho`h`de `(seq_len, seq_len)`Atenção à massa de massa, reaplicar softmax.

### 第 4 步:验证 RoPE 的相对距性质(Passo 4: verificar a propriedade relativa-distância do RoPE)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `a, b`, primeiro por`(pos_a, pos_b)`旋转,再按 `(pos_a + k, pos_b + k)`旋转──两次点积在浮点差内必须一致──这正是RoPE's meaning: It is important to absolute bias, only relative distance.

## 实际应用(Use It)

PyTorch 2.5+ em`torch.nn.functional`中提供 RoPE 工具──多数生产代码使用 `flash_attn`Ou `xformers`, em atenção intèrneuse aplicação RoPE。

```python
from transformers import AutoModel
model = AutoModel.from_pretrained("meta-llama/Llama-3.2-3B")
# model.config.rope_scaling → {"type": "yarn", "factor": 32.0, "original_max_position_embeddings": 8192}
```

**2026 年的长上下文技巧：**

- **神经正切核感知插值（NTK-aware interpolation）。**De 4K  expandido para 16K + 时,将 `base`重新缩放为 `base * (scale_factor)^(d/(d-2))`- Não.
- **YaRN。**Mais inteligência, manter o tempo em tempo real.
- **LongRoPE。**A Microsoft propôs em 2024 que, com o uso de pesquisa evolutiva, selecione todos os fatores de dimensional acréscimo.
- **位置插值与微调（Position interpolation + fine-tuning）。**按扩展因子缩小位置,再使用15B 个词元微调,效果意料地好──

## 交付成果(Enviá-lo)

参见 `outputs/skill-positional-encoding-picker.md` Esta habilidade, com base na duração do objetivo acima, procura de desenvolvimento e orçamento de treinamento, para o novo modelo escolher estratégias de codificação.

## 练习(Exercícios)

1. **简单。**Em`max_len=512, d=128`- Não .`PE`矩阵绘制为热力图──确认维度索引越大,条纹越宽的模式──
2. **中等。**实现 NTK 感知 RoPE 缩放── utilizando sequência de treinamento de longitude 256 de modelo de linguagem micro, em longitude 1024 下分别启用与禁用缩放进行测试,测量困惑度──
3. **困难。**Em um módulo de atenção igual, a realização de ALiBi e RoPE.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 位置编码（Positional encoding） | “告诉注意力顺序” | 添加到嵌入或注意力中、用于编码位置的任何信号。 |
| 正弦编码（Sinusoidal） | “最初的方案” | 将几何频率上的 `sin/cos` 加入嵌入；不能外推。 |
| 旋转位置嵌入（RoPE） | “旋转嵌入” | 按位置相关角度旋转 Q、K；点积编码相对距离。 |
| 线性偏置注意力（ALiBi） | “线性偏置技巧” | 向注意力分数添加 $-m \cdot \lvert i-j \rvert$；无需嵌入，外推出色。 |
| base | “RoPE 的调节参数” | RoPE 中的频率缩放量；增大它可在推理时扩展上下文。 |
| NTK 感知（NTK-aware） | “RoPE 缩放技巧” | 重缩放 `base`，避免上下文扩展时高频维度被挤压。 |
| YaRN | “更精巧的方案” | 逐维度插值与外推，保留注意力熵。 |
| 外推（Extrapolation） | “超出训练长度仍有效” | 位置方案能否在超出训练所见 `max_len` 后继续提供正确输出？ |

## 延伸阅读(Ler mais)

- [Vaswani 等（2017）：注意力就是你所需要的一切（Attention Is All You Need）§3.5](https://arxiv.org/abs/1706.03762)O que é que é o "série" do filme?
- [Su 等（2021）：RoFormer：利用旋转位置嵌入增强 Transformer（RoFormer: Enhanced Transformer with Rotary Position Embedding）](https://arxiv.org/abs/2104.09864)O que é que é o problema?
- [Press、Smith、Lewis（2021）：短训练、长测试：线性偏置注意力支持输入长度外推（Train Short, Test Long: Attention with Linear Biases Enables Input Length Extrapolation）](https://arxiv.org/abs/2108.12409)- Não.
- [Peng 等（2023）：YaRN：高效扩展大语言模型上下文窗口（YaRN: Efficient Context Window Extension of Large Language Models）](https://arxiv.org/abs/2309.00071): 前沿 RoPE 缩放方法──
- [Chen 等（2023）：通过位置插值扩展大语言模型上下文窗口（Extending Context Window of Large Language Models via Positional Interpolation）](https://arxiv.org/abs/2306.15595):Meta's Llama 2 长上下文论文──
- [Ding 等（2024）：LongRoPE：将大语言模型上下文窗口扩展至超过 200 万词元（LongRoPE: Extending LLM Context Window Beyond 2 Million Tokens）](https://arxiv.org/abs/2402.13753):Phi-3-Long Uso de Microsoft 方法, também em parte de aplicação real citação.
- [HuggingFace Transformers：`modeling_rope_utils.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/modeling_rope_utils.py)• Classificação de produtos:
