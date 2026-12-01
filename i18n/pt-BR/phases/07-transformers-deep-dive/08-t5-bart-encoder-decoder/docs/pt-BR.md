# T5、BART:编码器解码器模型(T5, BART  Modelos de codificação-decodificação)

> O codificador é responsável por compreender, o decodificador é responsável por gerar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar, reorganizar e reorganizar.

**Type:** Learn
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 7 · 06（BERT），阶段 7 · 07（GPT）
**Time:** ~45 分钟

## 问题(O problema)

仅解码器 GPT与仅编码器 BERT 为了不同目标分别精简了2017年架构――但许多任务自然具有输入输出结构:

- 翻译:英语 → 法语。
- 摘要: 5.000 词元文章 → 200 词元摘要──
- 语音识别:音频词元 → 文本词元。
- 结构化抽取:散文 → JSON。

Para estas tarefas, o codificador é o mais adequado. O codificador gerou fontes de conteúdo, o codificador gerou saídas, cada passo passando por um meio intermediário.

两篇论文 defini了现代做法:

1. **T5**(Raffel 等,2019) ・・・文本到文本迁移 Transformer(Text-to-Text Transfer Transformer) ・・・ vai reexpressar todas as tarefas de PNL para o texto de entrada, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de saída, de.
2. **BART**(Lewis 等,2019)──双向与自归变压器(Bidirecional e Auto-Regressivo Transformer)──去噪自编码器:以多种方式破坏输入(打乱、遮蔽、删除、旋转),让解码器重建原文──

Em 2026, os sistemas de codificação e decodificação continuam a ser utilizados em cenários importantes para a estrutura:

- Suspirar (语音 → 文本)
- Google's tradução técnica
-  certos têm claramente abaixo e editadas estrutura de código complementar / modificar modelo
- Utilizado para a estruturação de missões de cálculo Flan-T5 e seus variantes.

Apenas o decodificador obteve uma luz de poluição, mas o codificador nunca desapareceu.

## 概念(O conceito)

![带交叉注意力的编码器—解码器](../assets/encoder-decoder.svg)

### 前向循环 (a corrente avançada)

```
源词元 ─▶ 编码器 ─▶ (N_src, d_model)  ──┐
                                                 │
目标词元 ─▶ 解码器模块                            │
                 ├─▶ 带掩码自注意力              │
                 ├─▶ 交叉注意力 ◀───────────────┘
                 └─▶ FFN
                ↓
              下一词元逻辑值
```

O chave é que o codificador para cada entrada só executa uma vez. O descifrador para o seu próprio regresso executa, mas a cada passo de transição é a mesma parte do seu output.

### T5 预训练:片段破坏(T5 pré-treino  corrupção de tempo)

随机选择输入片段,平均长度 3 个词元、总量 15%──每段换成唯一哨兵:`<extra_id_0>`- Não.`<extra_id_1>`É só para fazer um vídeo de um episódio destruído e para o seu posto de comando.

```
源：The quick <extra_id_0> fox jumps <extra_id_1> dog
目标：<extra_id_0> brown <extra_id_1> over the lazy
```

Este tipo de treinamento é mais barato do que o de prever toda a sequência.

### BART 预训练:多噪声去噪音(BART pré-treino  denociamento de ruído múltipla)

BART 尝试五种加噪函数:

1. 词元遮蔽──
2. 词元删除──
3. 文本填充(遮蔽片段,让解码器插入正确长度的内容) ⋅
4. - Não, não.
5. 文档旋转──

文本填充与句子置换组合得到最佳下游结果──解码器始终重建原文──BART 输出完整序列,而不是仅被破坏片段,因此预训计算量高于T5──

### 推理(Inferência)

Com GPT, o auto-regresso é usado em busca de grupos de grande largura, pois a distribuição de saída é menor do que a de conversação.

### 2026 年如何选择变体 ((quando escolher cada variante em 2026)

| 任务 | 是否选编码器—解码器 | 原因 |
|------|------------------|-----|
| 翻译 | 通常是 | 源序列明确，输出分布固定，束搜索有效 |
| 语音转文本 | 是（Whisper） | 输入与输出模态不同，编码器塑造音频特征 |
| 聊天/推理过程 | 否，选仅解码器 | 没有持续固定的“输入”，对话本身就是序列 |
| 代码补全 | 通常否 | 长上下文仅解码器胜出；Qwen 2.5 Coder 等代码模型均为仅解码器 |
| 摘要 | 两者皆可 | BART、PEGASUS 优于早期仅解码器基线，现代仅解码器大语言模型可与之匹敌 |
| 结构化抽取 | 两者皆可 | T5 的“文本 → 文本”能容纳任意输出格式，形式直接 |

Desde cerca de 2022, apenas o rede redecodificador assumiu as tarefas do redecodificador original, pois: a) instruções de diminuição de apenas o redecodificador pode ser generalizada em várias tarefas; b) uma estrutura de dois tipos é mais fácil de expandir; c) RLHF supõe o uso de redecodificador.

```figure
encoder-decoder
```

## 动手实现(Construir)

参见 `code/main.py` Nós realizamos T5 片段破坏── para o material de brinquedo. É o único componente mais prático desta aula, pois todos os outros editores podem vê-lo no meio do treinamento.

### 第 1 步:片段破坏(Passo 1: corrupção)

```python
def corrupt_spans(tokens, mask_rate=0.15, mean_span=3.0, rng=None):
    """Pick spans summing to ~mask_rate of tokens. Return (corrupted_input, target)."""
    n = len(tokens)
    n_mask = max(1, int(n * mask_rate))
    n_spans = max(1, int(round(n_mask / mean_span)))
    ...
```

目標格式遵循 T5 约定:`<sent0> span0 <sent1> span1 ...` Introdução de dados destruídos entre palavras inalteradas, em posição de inserção de dados em palavras enviadas.

### 第 2 步:验证往返重建 (fase 2: verificação de ida e volta)

De acordo com o que foi destruído, o teste é barato e pode capturar os erros no registro.

### 第 3 步:BART 加噪(Step 3: BART ruído)

五个函数:`token_mask`- Não.`token_delete`- Não.`text_infill`- Não.`sentence_permute`- Não.`document_rotate`◊ 组合其中两个并显示结果──

## 实际应用(Use It)

HuggingFace 参考实现:

```python
from transformers import T5ForConditionalGeneration, T5Tokenizer
tok = T5Tokenizer.from_pretrained("google/flan-t5-base")
model = T5ForConditionalGeneration.from_pretrained("google/flan-t5-base")

inputs = tok("translate English to French: Attention is all you need.", return_tensors="pt")
out = model.generate(**inputs, max_new_tokens=32)
print(tok.decode(out[0], skip_special_tokens=True))
```

A técnica do T5 é escrever o nome da tarefa no texto de entrada. O mesmo modelo pode processar dezenas de tarefas, pois cada tarefa é de entrada de texto, de saída de texto.

## 交付成果(Enviá-lo)

参见 `outputs/skill-seq2seq-picker.md` Esta habilidade, de acordo com a estrutura de entrada  saída  atraso e objetivo de qualidade, para novas tarefas escolha o codificador  descifrador ou apenas o descifrador 

## 练习(Exercícios)

1. **简单。**运行 `code/main.py`, para 30 词元句子应用片段破坏,验证将非哨兵源词元与解码后的目标片段拼接能重现原文──
2. **中等。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `text_infill`噪声:将随机片段替换为单个 `<mask>`词元,解码器 must deduce correct 片段长度及内容── demonstrar um exemplo──
3. **困难。**Em micrópio Inglês → 猪拉丁语语料(200 对)`flan-t5-small` em que foram publicados 50 para cima  em que foram publicados 50 para cima  em que foram publicados 50 para cima  em que foram publicados 50 para cima  em que foram publicados 50 para cima  em que foram publicados 50 para cima  em que foram publicados 50 para cima  em que foram publicados 50 para cima  em que foram publicados 50 para cima  em que foram publicados 50 para cima  em que foram publicados  em que foram publicados 50 para cima  em que foram publicados  em que foram publicados  em que foram publicados  em que foram publicados  em que foram publicados  em que foram publicados  em que foram publicados  em que foram publicados  em que foram publicados  em que foram publicados  em que foram publicados  em que foram publicados `Llama-3.2-1B`Comparar.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 编码器—解码器（Encoder-decoder） | “序列到序列 Transformer” | 两套堆叠：输入用双向编码器，输出用带交叉注意力的因果解码器。 |
| 交叉注意力（Cross-attention） | “源与目标交流的位置” | 解码器 Q × 编码器 K/V，是编码器信息进入解码器的唯一位置。 |
| 片段破坏（Span corruption） | “T5 的预训练技巧” | 用哨兵词元替换随机片段，由解码器输出这些片段。 |
| 去噪目标（Denoising objective） | “BART 的游戏” | 对输入应用噪声函数，训练解码器重建干净序列。 |
| 哨兵词元（Sentinel token） | “`<extra_id_N>` 占位符” | 在源中标记被破坏片段，并在目标中再次标记它们的特殊词元。 |
| Flan | “指令微调的 T5” | 在 >1,800 个任务上微调 T5，使编码器—解码器在指令遵循方面具有竞争力。 |
| 束搜索（Beam search） | “解码策略” | 每步保留最优 k 个部分序列，是翻译/摘要的标准方法。 |
| 教师强制（Teacher forcing） | “训练时输入” | 训练时向解码器输入真实的前一输出词元，而非采样词元。 |

## 延伸阅读(Ler mais)

- [Raffel 等（2019）：用统一文本到文本 Transformer 探索迁移学习极限（Exploring the Limits of Transfer Learning with a Unified Text-to-Text Transformer）](https://arxiv.org/abs/1910.10683)- Não.
- [Lewis 等（2019）：BART：面向自然语言生成、翻译与理解的去噪序列到序列预训练（BART: Denoising Sequence-to-Sequence Pre-training for Natural Language Generation, Translation, and Comprehension）](https://arxiv.org/abs/1910.13461)- Não, não.
- [Chung 等（2022）：扩展指令微调语言模型（Scaling Instruction-Finetuned Language Models）](https://arxiv.org/abs/2210.11416)- Não, não.
- [Radford 等（2022）：通过大规模弱监督实现稳健语音识别（Robust Speech Recognition via Large-Scale Weak Supervision）](https://arxiv.org/abs/2212.04356):Whisper,2026 Ano típico编码器解码器──
- [HuggingFace 的 `modeling_t5.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/models/t5/modeling_t5.py)A: para a realização.
