# 交叉注意力融合(Fusão de atenção cruzada)

> 投影层(Projeção de camada) vai colocar um veículo de imagem com um veículo de descrição para todos os níveis.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 30–37 课（路线 B 基础）
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- 实现多头交叉注意力(Multi-head cross-attention), quer query flow é de texto,键/值流 é de vídeo。
- 组合解码器块:因果自注意力 + 交叉注意力 + 前网络。
- O que é um sistema de controle de dados?
- Utilize batch text word元和固定的图像词元池执行前向传播──

## 问题(O problema)

A primeira fase da fusão é a primeira fase da fusão de elementos, que é a primeira fase da fusão de elementos. A segunda fase é a fase de fusão de elementos, que é a fase de fusão de elementos, que é a fase de fusão de elementos, que é a fase de fusão de elementos.

晚期融合有两优点――首先, o fluxo de texto permanece puro, o modelo permanece puro.

## 概念(O conceito)

```mermaid
flowchart TB
  Image[图像词元 B x Nv x D] --> Vis[冻结的视觉编码器]
  Vis --> Mem[记忆词元 B x Nv x D]
  Text[文本词元 ID] --> Emb[文本嵌入]
  Emb --> Self[带掩码的自注意力]
  Self --> Cross[交叉注意力 查询=文本 键/值=记忆]
  Cross --> FFN[前馈网络]
  FFN --> Out[下一词元 logits]
  Mem --> Cross
```

```mermaid
flowchart LR
  Q[文本 Q B x H x Nt x d] --> Scores[Q K^T / sqrt d]
  K[图像 K B x H x Nv x d] --> Scores
  Scores --> Soft[沿 Nv 计算 softmax]
  V[图像 V B x H x Nv x d] --> Out
  Soft --> Out[输出 B x H x Nt x d]
```

### Mascaras

O sistema de controle de dados é um sistema de controle de dados.

| 注意力 | 查询长度 | 键长度 | 掩码 | 原因 |
|-----------|--------------|------------|------|-----|
| 自注意力（Self-attention） | `Nt`（文本） | `Nt`（文本） | 因果掩码：下三角 `(Nt, Nt)` | 自回归过程中，文本词元不能向前偷看 |
| 交叉注意力（Cross-attention） | `Nt`（文本） | `Nv`（视觉） | 无掩码 | 每个文本位置均可看到整张图像 |

Esta aula contém uma função de verificação de forma, que permite misturar os erros de ocultamento para`ValueError`O que é que é o que é?

### 交叉注意力为何不使用掩码 (por que não há máscara na atenção cruzada)

Em qualquer texto gerado, imagem já foi observada completa.`t`Pode-se concentrar em qualquer bloco de imagem; blocos de imagem não têm ordem de tempo. Alguns variantes flamingos em交交错处理多张图像和文本片段时会加入逐样模掩码模式, mas para uma única imagem加一段描述, a concentração de交叉可以看到全部图像内容.

### 键/值缓存(Cache de chave/valor)

图像的键和值在解码开始时计算一次并存进缓存──每一个新文本词元直接使用缓存,无需重新计算──这使推理时图像描述生成更快:计算量大的ViT只运行一次,交叉注意力在每一步重复其键和值──本课暴露该缓存并测试缓存命中路径──

### 块的组合(Componência de blocos)

解码器块依次执行:前置层归一化(pre-LN) -> 自注意力 ->残差 -> pre-LN -> 交叉注意力 ->残差 -> pre-LN -> 前网络 ->残差──三子层各有独立层Norm。 Flamingo 论文在交叉注意力上加入初始化为零可学习的 tanh门控,使结的语言模型在初始时保持不变、训练过程更稳定;这里采用的基线没有门控──

```python
class DecoderBlock:
  def forward(self, text_tokens, image_tokens, text_mask, cross_mask):
      text_tokens = text_tokens + self.self_attn(self.ln1(text_tokens),
                                                 mask=text_mask)
      text_tokens = text_tokens + self.cross_attn(self.ln2(text_tokens),
                                                  image_tokens,
                                                  mask=cross_mask)
      text_tokens = text_tokens + self.ffn(self.ln3(text_tokens))
      return text_tokens
```

```figure
ch-crossattn-fan
```

## 动手实现(Construir)

`code/main.py`实现:

- `CrossAttention(hidden, heads)`:具有独立 `q`和 `kv`投影的多头交叉注意力──
- `CausalSelfAttention(hidden, heads)`O que é que é o "conhecimento" de um sistema de informação?
- `DecoderBlock`A partir de então, o grupo de trabalho foi dividido em três grupos:
- `VisionLanguageDecoder`: Quatro níveis de decodificador, entrada para modelo de vídeo de codificador de saída e pequeno texto embutidos de tela.
- `causal_mask(length)`: retornar forma `(length, length)`O que é que se passa?
- 演示:输入一批两条长度为10的文本序列以及长度为197的图像记忆,打印输出形状、自注意掩码形和各位置交叉注意输出范数──

运行:

```bash
python3 code/main.py
```

输出:解码器产生形为 `(2, 10, text_vocab)`De forma a que o seu nome seja o nome de um dos seus membros.`(10, 10)` Keyvalue cache (KV cache) Reutilizar check confirm, usar cache e não usar cache de modo a produzir logits iguais 

## 实际应用(Use It)

交叉注意力 aparece em dois tipos de modelos de produção:

- **Flamingo 和 IDEFICS。**结语言模型 (LM), cada separado K 个语言模型块插入一个交叉注意力子层――视觉语言适配器由交叉注意力块及其门控组成――
- **BLIP-2。**Q-Exemplo usado fixação de 32 palavras de consulta, através de um intercâmbio de atenção para visitar características de imagem, re-armará a consulta projetado para o espaço inserido do modelo de linguagem.

A estrutura do bloco desta aula pode ser diretamente adaptada a estes dois tipos de modelos.

## 测试(Tests)

`code/test_main.py`覆盖:

- O resultado é um resultado de uma mudança de forma.
- Não importa qual seja a sua duração, a sua forma de produção é média.`(B, Nt, hidden)`- Não.
- 缓存路径与非缓存路径在浮点容差内相一致──
- 文流与图像流形状不匹配时抛出明确的 `ValueError`- Não.
- 完整解码器前向传播产生正确批次和序列形──

运行测试:

```bash
python3 -m unittest code/test_main.py
```

## 练习(Exercícios)

1. Em relação ao que é o problema, o modelo deve ser usado para a construção de um sistema de controle de dados.

2. 实现交错注意力掩码,让一个解码器处理多张图像和多文片段――构建个样本交叉注意力掩码,阻止文片段 2 关注图像 1──

3. Em`Nt=64, Nv=576`(em alta resolução 24x24 网格) em comparação com a performance do nível de atenção de análise e da concentração de atenção de auto-estima.`Nt * Nv`, em alta resolução de imagem dominando o nível de

4. Em um quadro de observação, a descrição da demonstração de medição é feita através de um quadro de observação de observação.

5. Para substituir o nível de atenção de um grupo de atenção de um grupo de Q-Former, fique determinado o número de palavras em cada nível.

## 关键术语(Condimentos-chave)

| 术语 | 含义 |
|------|---------------|
| 晚期融合（Late fusion） | 文本与视觉保持独立的流；交叉注意力在每个块连接两者 |
| 交叉注意力（Cross-attention） | Q 来自一个流，K 和 V 来自另一个流 |
| 因果掩码（Causal mask） | 防止自回归过程向前偷看的下三角布尔掩码 |
| 键值缓存（KV cache） | 图像键和值存储一次，并在每个解码步骤中复用 |
| 记忆词元（Memory tokens） | 解码器所访问的冻结图像词元 |

## 延伸阅读(Ler mais)

- Flamingo (Flamingo) (2022): adotando o seu método de gestão de dados.
- BLIP-2(2023): Introdução Q-Former, é um bloco de atenção de intercâmbio organizado em forma de consulta.
- IDEFICS (→ 2023):Propósito de um programa de flamingo
