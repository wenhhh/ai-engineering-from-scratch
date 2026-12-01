# 完整 Transformer:编码器与解码器(O Transformador Completo  Encoder + Decoder)

> O foco é o principal ponto. O foco é a redução do número de pontos de referência.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 7 · 02（自注意力），阶段 7 · 03（多头注意力），阶段 7 · 04（位置编码）
**Time:** ~75 分钟

## 问题(O problema)

                                                                                                                                                                                                                                                              

Em 2017, Vaswani integrou seis decisões de design, transformando uma camada de atenção em módulos empilháveis.

Esta é a primeira fase do curso de Estudos em Ciências Biológicas.

## 概念(O conceito)

![编码器与解码器模块内部及连接方式](../assets/full-transformer.svg)

### 六个组成部分 (As seis peças)

1. **嵌入与位置信号。**词元转为向量──通过 RoPE (RóPE) 现代 (现代) 或正弦编码 (经典) 插入位置 (经典) 
2. **自注意力（Self-Attention）。**Cada posição segue todas as outras posições.
3. **前馈网络（Feed-Forward Network，FFN）。**逐位置的两层多层感知机(Multi-Layer Perceptron,MLP):`W_2 · activation(W_1 · x)`◊默认扩展比例为 4×──
4. **残差连接（Residual Connection）。** `x + sublayer(x)`Sem ele, mais de seis escalões desaparecem.
5. **层归一化（Layer Normalization）。** `LayerNorm`Ou moderno `RMSNorm`, estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , estável , está , está , está , está , está , está ?
6. **交叉注意力（Cross-Attention，仅解码器）。**Queria do decodificador, chave e valor do codificador de saída.

Observar o fluxo de volume através de um módulo: atenção através da posição de informação misturada, o residual irá transmitir para frente, FFN  executar mudança, regeneração manter a estabilidade do fluxo.

```figure
transformer-block
```

### 编码器模块,供 BERT、T5 编码器使用(Bloco de codificação (usado pelo BERT, codificador T5)

```
x → LN → MHA(自注意力) → + → LN → FFN → + → 输出
                     ^              ^
                     |              |
                     └── 残差连接 ──┘
```

O codificador é bi-direcional, não há encoberta, todas as posições podem ver todas as posições.

### 解码器模块,供 GPT、T5 解码器使用(bloco de decodificação (usado pelo decodificador GPT, T5)

```
x → LN → MHA(带掩码自注意力) → + → LN → MHA(与编码器交叉注意力) → + → LN → FFN → + → 输出
```

O módulo de decodificação de cada módulo tem três sub-camadas. A atenção de interseção do meio é a única posição da informação do codificador fluir para o decodificador. Na estrutura de GPT, a atenção de interseção é omitida, apenas reservada com a atenção de encodificação e FFN.

### Antes e depois da regeneração (pre-norma vs pós-norma)

O artigo original envolve a comparação entre os seguintes:`x + sublayer(LN(x))`Com`LN(x + sublayer(x))`◊ Posterior reintegração em 2019                                                                                                                                                                                                                                                           `LN`) é 2026 ano de acordo com o programa:Llama, Qwen, GPT-3+, Mistral todos usam isso.

### Modelo de modernização de 2026 (Bloco modernizado de 2026)

Vaswani 2017 utiliza LayerNorm e ReLU。现代技术将两者都替换了── produção módulos de configuração real é a seguinte:

| 组件 | 2017 | 2026 |
|-----------|------|------|
| 归一化 | LayerNorm | RMSNorm |
| FFN 激活 | ReLU | SwiGLU |
| FFN 扩展比例 | 4× | 2.6×（SwiGLU 使用三个矩阵，总参数量相同） |
| 位置 | 正弦绝对位置 | RoPE |
| 注意力 | 完整 MHA | GQA（或 MLA） |
| 偏置项 | 有 | 无 |

均方根归一化(Root Mean Square Normalization,RMSNorm) remove LayerNorm 平均值中心化,少一次减法,节省计算,且实测至少同样稳定──在 Llama、PaLM 和 Qwen 论文中,SwiGLU(`Swish(W1 x) ⊙ W3 x`) Comparado com o RELU/GELU FFN, a dificuldade de estabilização melhorou cerca de 0,5 pontos.

### 参数量(Conte de parâmetros)

Para o`d_model = d`、FFN                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `r`De um módulo:

- MHA:`4 · d²`(Q、K、V、O 投影)
- FFN(SwiGLU):`3 · d · (r · d)`- Não .`3rd²`
- 归一化:可忽略

Em`d = 4096, r = 2.6, layers = 32`(大致为 Llama 3 8B)时,总量为:`32 · (4·4096² + 3·2.6·4096²) ≈ 32 · (67M + 131M) ≈ 32 · 198M ≈ 6.3B`个模块参数,加上约1B的嵌层与输出头参数(128K 词表 × 4096,非共享权重),总计接近公布的8B──真实模型使用GQA(更小的K 和 V 投影) 与更宽的FFN(`r = 3.5`), o número de elementos será transferido da atenção para FFN, mas o volume total ainda está próximo de 8B¬.

## 动手实现(Construir)

### 第 1 步:基础模块(Passo 1: os blocos de construção)

Utilize 第 03 课的微型 `Matrix`类(为保持独立,复制到本文件):

- `layer_norm(x, eps=1e-5)`: redução do valor médio,
- `rms_norm(x, eps=1e-6)`:Dedação em média, não diminuindo o valor médio.
- `gelu(x)`Com`silu(x) * W3 x`(SwiGLU)
- `ffn_swiglu(x, W1, W2, W3)`- Não.
- `encoder_block(x, params)`Com`decoder_block(x, enc_out, params)`- Não.

完整连接见 `code/main.py`- Não.

### 第 2 步:连接两层编码器与两层解码器(Passo 2: acoplar um codificador de 2 camadas e um decodificador de 2 camadas)

Para fazer um módulo de montagem, para fazer um código de saída, para cada nível de atenção de cada intervalo do código de saída, para adicionar um plano final de regeneração.

```python
def encode(tokens, params):
    x = embed(tokens, params.emb) + sinusoidal(len(tokens), params.d)
    for block in params.encoder_blocks:
        x = encoder_block(x, block)
    return x

def decode(target_tokens, encoder_out, params):
    x = embed(target_tokens, params.emb) + sinusoidal(len(target_tokens), params.d)
    for block in params.decoder_blocks:
        x = decoder_block(x, encoder_out, block)
    return x
```

### 第 3 步: executação pré-direita de divulgação em um exemplo de brinquedo

输入 6 个词元的源序列与 5 个词元的目标序列──验证输出形状为 `(5, vocab)`Não se exercita, não se perde, não se concentra na estrutura.

### 第 4 步:换入 RMSNorm 与 SwiGLU(Passo 4: troca em RMSNorm + SwiGLU)

Para substituir a LayerNorm 和 ReLU-FFN 换成 RMSNorm 和 SwiGLU, confirmar forma ainda correspondente.

## 实际应用(Use It)

PyTorch/TF                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `nn.TransformerEncoderLayer`- Não.`nn.TransformerDecoderLayer` Todavia, a maioria dos 2026 anos produzir código-fonte em si mesma, porque:

- Flash Atenção em atenção interna, e não através `nn.MultiheadAttention`- Não.
- 标准库参考实现没有 GQA / MLA。
- RoPE、RMSNorm、SwiGLU não é a configuração padrão do PyTorch。

AbraçosFace `transformers`Há um módulo de referência claro que vale a pena ler:`modeling_llama.py`É um módulo típico de módulos de codificação de 2026 de cerca de 500 páginas, vale a pena ler completamente uma vez.

**编码器、解码器与编码器—解码器如何选择：**

| 需求 | 选择 | 示例 |
|------|------|---------|
| 分类、嵌入、文本问答 | 仅编码器 | BERT, DeBERTa, ModernBERT |
| 文本生成、聊天、代码、推理过程 | 仅解码器 | GPT, Llama, Claude, Qwen |
| 结构化输入 → 结构化输出（翻译、摘要） | 编码器—解码器 | T5, BART, Whisper |

仅解码器在语言领域胜出,因为它扩展最直接,兼顾理解与生成──当输入具有明确源序列身份时,例如翻译、语音识别、结构化任务,编码器解码器仍然最合适──

## 交付成果(Enviá-lo)

参见 `outputs/skill-transformer-block-reviewer.md`◊ essa habilidade em 2026                                                                                                                                                                                                                                                           

## 练习(Exercícios)

1. **简单。**Em`d_model=512, n_heads=8, ffn_expansion=4, swiglu=True`下计算 encoder_block 的参数量──实现模块,并用 `sum(p.numel() for p in block.parameters())`- Não.
2. **中等。**De pós-posição de regeneração de mudança para pós-posição de regeneração de inicialização, dois, em colisão de 12 camadas de medida, em entrada de medida, são colocados em conjunto.
3. **困难。**Em tarefa de reprodução de brinquedos, realize 4 níveis de codificadores 解码器 逆序复制 `x`O que é que se passa com o desempenho de um grupo de trabalhadores?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 模块（Block） | “一个 Transformer 层” | 归一化、注意力、归一化、FFN 的堆叠，外包残差连接。 |
| 残差（Residual） | “跳跃连接” | 输出 `x + f(x)`，使梯度能流过深层堆叠。 |
| 前置归一化（Pre-norm） | “先归一化，而非后归一化” | 现代方案 `x + sublayer(LN(x))`，无需复杂预热即可训练更深网络。 |
| 均方根归一化（RMSNorm） | “不减均值的 LayerNorm” | 除以均方根，少一次操作，实测稳定性相同。 |
| SwiGLU | “大家都换用的 FFN” | `Swish(W1 x) ⊙ W3 x → W2`，语言模型困惑度优于 ReLU/GELU。 |
| 交叉注意力（Cross-attention） | “解码器如何看到编码器” | Q 来自解码器、K/V 来自编码器输出的 MHA。 |
| FFN 扩展比例（FFN expansion） | “中间 MLP 有多宽” | 隐藏大小与 d_model 之比，通常为 4（LayerNorm）或 2.6（SwiGLU）。 |
| 无偏置（Bias-free） | “去掉 +b 项” | 现代技术栈在线性层省略偏置；困惑度略有改善，模型更小。 |

## 延伸阅读(Ler mais)

- [Vaswani 等（2017）：注意力就是你所需要的一切（Attention Is All You Need）](https://arxiv.org/abs/1706.03762)O que é o "prefeito" de "o Estado"?
- [Xiong 等（2020）：论 Transformer 架构中的层归一化（On Layer Normalization in the Transformer Architecture）](https://arxiv.org/abs/2002.04745): Deep layer network in preposition regulation why优于后置 regulation.
- [Zhang、Sennrich（2019）：均方根层归一化（Root Mean Square Layer Normalization）](https://arxiv.org/abs/1910.07467)- Não, não.
- [Shazeer（2020）：GLU 变体改进 Transformer（GLU Variants Improve Transformer）](https://arxiv.org/abs/2002.05202)O que é que é que é?
- [HuggingFace 的 `modeling_llama.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/models/llama/modeling_llama.py):2026 典型仅解码器模块──
