# 序列到序列模型(Sequência a Sequência Modelos)

> 两个RNN 尝试充当翻译器──它们遇到的瓶,正是注意力机出现的原因──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 08（用于文本的 CNN 与 RNN，CNNs + RNNs for Text），阶段 3 · 11（PyTorch 入门，PyTorch Intro）
**Time:** ~75 分钟

## 问题(O problema)

分类把变长序列映射为单标,翻译则把变长序列映射为另一个变长序列──输入和输出使用不同词表,可能属于不同语言,长度也不保证相同──

序列到序列(Sequência a sequência,seq2seq) arquitetura(Sutskever、Vinyals、Le,2014) Usou um esquema de刻意简单 resolver: duas RNN, uma读取源句并生成定长上下文向量, outra读取该向量,逐词元生成目标句──就是第08 课写的代码,只是组合方式不同──

Há duas razões que valem a pena estudá-lo. Primeiro, é um dos casos de falha mais importantes do valor didático da PNL, capaz de explicar a atenção e o transformador por que é bom com essas coisas.

## 概念(O conceito)

**编码器（Encoder）。**O RNN, seu estado oculto final é**上下文向量（Context vector）**Em teoria, além da forma original do texto-fonte, a informação deve ser sem perda.

**解码器（Decoder）。**Use um outro RNN de inicialização do valor de valor do valor de valor em letras.`<EOS>`Ou alcançar a maior longitude.

**训练（Training）：**Cada passo de cálculo de um processo de transferência de entropia (loss) através de uma série de processos de transferência de energia (cross-entropy loss), e depois de uma série de processos de transferência de energia (re-propagação através do tempo) para duas redes.

**教师强制（Teacher forcing）。**                                                                                                                                                                                                                                                              `t`O ingresso é localizado.`t-1`De facto, o método de cálculo é um método de cálculo que permite que o método de cálculo seja mais eficaz.**暴露偏差（Exposure bias）**- Não.

**瓶颈（The bottleneck）。**编码器 de origem do texto aprendido, tudo deve ser pressionado em um 长句丢失细节,稀有词变模糊,词序调整(chat noir 与黑猫) só pode ser baseado em memória, não em cálculo。

Atenção(第 10 课) Deixe o decodificador ver o estado oculto do decodificador, não apenas o último, resolva o problema.

```figure
lstm-gates
```

## 动手实现(Construir)

### 步骤 1:编码器(Um codificador)

```python
import torch
import torch.nn as nn


class Encoder(nn.Module):
    def __init__(self, src_vocab_size, embed_dim, hidden_dim):
        super().__init__()
        self.embed = nn.Embedding(src_vocab_size, embed_dim, padding_idx=0)
        self.gru = nn.GRU(embed_dim, hidden_dim, batch_first=True)

    def forward(self, src):
        e = self.embed(src)
        outputs, hidden = self.gru(e)
        return outputs, hidden
```

`outputs`形状为 `[batch, seq_len, hidden_dim]`Cada entrada é um estado oculto.`hidden`形状为 `[1, batch, hidden_dim]`, para o último passo.   课说 分类时对输出做池化, aqui se mantém o último estado oculto como sobre o seguinte向量, ignorando o passo a passo do output.

### 步骤 2: Un decodificador

```python
class Decoder(nn.Module):
    def __init__(self, tgt_vocab_size, embed_dim, hidden_dim):
        super().__init__()
        self.embed = nn.Embedding(tgt_vocab_size, embed_dim, padding_idx=0)
        self.gru = nn.GRU(embed_dim, hidden_dim, batch_first=True)
        self.fc = nn.Linear(hidden_dim, tgt_vocab_size)

    def forward(self, token, hidden):
        e = self.embed(token)
        out, hidden = self.gru(e, hidden)
        logits = self.fc(out)
        return logits, hidden
```

解码器每次调用推进一步──输入是一批单词元及当前隐藏状态,输出是下一个词元的词表 logits 和更新后的隐藏状态──

### 步骤 3:带教师强制的训练循环(O ciclo de treinamento com o professor forçando)

```python
def train_batch(encoder, decoder, src, tgt, bos_id, optimizer, teacher_forcing_ratio=0.9):
    optimizer.zero_grad()
    _, hidden = encoder(src)
    batch_size, tgt_len = tgt.shape
    input_token = torch.full((batch_size, 1), bos_id, dtype=torch.long)
    loss = 0.0
    loss_fn = nn.CrossEntropyLoss(ignore_index=0)

    for t in range(tgt_len):
        logits, hidden = decoder(input_token, hidden)
        step_loss = loss_fn(logits.squeeze(1), tgt[:, t])
        loss += step_loss
        use_teacher = torch.rand(1).item() < teacher_forcing_ratio
        if use_teacher:
            input_token = tgt[:, t].unsqueeze(1)
        else:
            input_token = logits.argmax(dim=-1)

    loss.backward()
    optimizer.step()
    return loss.item() / tgt_len
```

∆os valores de parâmetros devem ser explicados¬¬`ignore_index=0`跳过填充词元的损失;`teacher_forcing_ratio`É a probabilidade de cada passo usar palavras reais e não modelos de previsão. A partir de 1.0, ou seja, o ensino completo deve começar, o treino gradualmente diminui para cerca de 0.5, para reduzir a diferença de exposição.

### 步骤 4: 贪心推理循环 (Curso de inferência, ganância)

```python
@torch.no_grad()
def greedy_decode(encoder, decoder, src, bos_id, eos_id, max_len=50):
    _, hidden = encoder(src)
    batch_size = src.shape[0]
    input_token = torch.full((batch_size, 1), bos_id, dtype=torch.long)
    output_ids = []
    for _ in range(max_len):
        logits, hidden = decoder(input_token, hidden)
        next_token = logits.argmax(dim=-1)
        output_ids.append(next_token)
        input_token = next_token
        if (next_token == eos_id).all():
            break
    return torch.cat(output_ids, dim=1)
```

贪心解码(Greedy decoding) Perceito de escolha probabilidade máxima de palavras, mas possivelmente desviando direção: uma vez escolhido, não pode ser recebido.**束搜索（Beam search）** 保留前                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `k`个部分序列, até final re-selection score of highest complete sequence──常用束宽为 3-5──

### 步骤 5:演示瓶(O gargalo de garrafa, demonstrado)

Em jogo de replicação de tarefas`[a, b, c, d, e]`O objetivo é também`[a, b, c, d, e]` gradualmente aumentar a longitude do processo, observar a precisão da taxa

```
seq_len=5   复制准确率: 98%
seq_len=10  复制准确率: 91%
seq_len=20  复制准确率: 62%
seq_len=40  复制准确率: 23%
```

O GRU não consegue manter o seu estado oculto em cada etapa do codificador.

## 实际应用(Use It)

PyTorch 提供基于 `nn.Transformer`和 `nn.LSTM`模板──Hugging Face 的 `transformers`库 fornece um modelo completo de codificador de palavras treinado em bilhões de dólares, como BART、T5、mBART、NLLB。

```python
from transformers import AutoTokenizer, AutoModelForSeq2SeqLM

tok = AutoTokenizer.from_pretrained("facebook/bart-base")
model = AutoModelForSeq2SeqLM.from_pretrained("facebook/bart-base")

src = tok("Translate this to French: Hello, how are you?", return_tensors="pt")
out = model.generate(**src, max_new_tokens=50, num_beams=4)
print(tok.decode(out[0], skip_special_tokens=True))
```

现代编码器解码器用变压器 取代RNN──高层结构,即编码器、解码器、逐词元生成,与2014 seq2seq 论文相同;不同于各模块内部机制──

### 何时仍使用基于RNN的 seq2seq(Quando ainda chegar para basear RNN seq2seq)

O novo projeto quase não o seleciona, com exceções específicas:

- Em códigos de registro, cada palavra é usada para fazer o seu próprio uso.
- Transformador interno custo de armazenamento não suportável
- O que é que é o melhor caminho para a transformação?

### 暴露偏差及其缓解办法 (a taxa de exposição e as suas atenuações)

- **计划采样（Scheduled sampling）。**                                                                                                                                                                                                                                                              
- **最小风险训练（Minimum risk training）。**Baseado em expressões BLEU, dividido em números e não expressões, mais perto do objetivo real.
- **强化学习微调（Reinforcement learning fine-tuning）。**Usando o gerador de cadeiras de prêmios, moderno LLM 的人类反强化学习 (RLHF) irá usá-lo.

Três métodos também são adequados para a produção baseada em Transformers.

## 交付成果(Enviá-lo)

保存为 `outputs/prompt-seq2seq-design.md`- Não .

```markdown
---
name: seq2seq-design
description: 为给定任务设计序列到序列（Sequence-to-sequence）流水线。
phase: 5
lesson: 09
---

根据任务（翻译、摘要、释义改写、问题改写），输出：

1. 架构：默认使用预训练 Transformer 编码器–解码器（BART、T5、mBART、NLLB），仅在特定约束下选 RNN seq2seq。
2. 起始检查点：给出名称（`facebook/bart-base`、`google/flan-t5-base`、`facebook/nllb-200-distilled-600M`），与任务和语言覆盖匹配。
3. 解码策略：确定性输出用贪心，质量优先用束搜索（束宽 4-5），多样性优先用带温度的采样，用一句话解释。
4. 交付前应验证的一种失效情况：暴露偏差表现为较长输出的生成漂移，抽取 20 个长度位于第 90 百分位的输出，人工检查。

平行样本不足一百万时，拒绝推荐从零训练 seq2seq。对使用贪心解码生成用户可见内容的流水线，指出其脆弱性，因为贪心会重复、陷入循环。
```

## 练习(Exercícios)

1. **简单。**实现玩具复制任务, 实现玩具复制任务, 实现玩具复制任务, 实现玩具复制任务, 实现玩具复制任务, 实现玩具复制任务, 实现玩具复制任务, 实现玩具复制任务, 实现玩具复制任务, 实现玩具复制任务, 实现玩具复制任务, 实现玩具复制任务, 实现玩具复制任务, 实现玩具复制任务, 实现玩具复制任务, 实现玩具复制任务, 实现玩具复制任务, 实现玩具复制任务, 实现玩具复制任务, 实现玩具复制任务, 实现玩具复制任务, 复现瓶──
2. **中等。**添加束宽为 3 的束搜索解码──在小型平行语料上测量 BLEU,与贪心比较──记录束搜索在哪些位置胜出,通常是最后几个词,以及哪里没有差异──
3. **困难。**Em 10k para a tradução de dados de modificações`facebook/bart-base`◊ para deixar entrada, comparar modelos de baixa modelagem com modelos de base, relatar BLEU, e selecionar 10 exemplos de definição.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 编码器（Encoder） | 输入 RNN | 读取源，生成逐步隐藏状态及最终上下文向量。 |
| 解码器（Decoder） | 输出 RNN | 从上下文向量初始化，逐个生成目标词元。 |
| 上下文向量（Context vector） | 摘要 | 编码器最终隐藏状态，大小固定，正是注意力解决的瓶颈。 |
| 教师强制（Teacher forcing） | 使用真实词元 | 训练时输入真实的前一词元，使学习稳定。 |
| 暴露偏差（Exposure bias） | 训练与测试差距 | 用真实词元训练的模型从未练习如何从自身错误中恢复。 |
| 束搜索（Beam search） | 更好的解码 | 每步保留前 k 个部分序列，而非贪心地直接选定。 |

## 延伸阅读(Ler mais)

- [Sutskever、Vinyals、Le（2014）：使用神经网络进行序列到序列学习（Sequence to Sequence Learning with Neural Networks）](https://arxiv.org/abs/1409.3215)O que é o "Página 1?"
- [Cho 等（2014）：使用 RNN 编码器–解码器学习短语表示以进行统计机器翻译（Learning Phrase Representations using RNN Encoder-Decoder for Statistical Machine Translation）](https://arxiv.org/abs/1406.1078)Introdução GRU e código-fonte
- [Bahdanau、Cho、Bengio（2014）：联合学习对齐与翻译的神经机器翻译（Neural Machine Translation by Jointly Learning to Align and Translate）](https://arxiv.org/abs/1409.0473)O que é que você está fazendo?
- [PyTorch 从零实现 NLP 教程（NLP from Scratch）](https://pytorch.org/tutorials/intermediate/seq2seq_translation_tutorial.html)A partir de agora, o sistema de controle de dados pode ser usado para controlar os dados.
