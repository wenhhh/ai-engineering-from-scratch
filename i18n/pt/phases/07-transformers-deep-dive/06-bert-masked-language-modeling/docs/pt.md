# BERT:掩码语言建模(BERT  Modelagem de Língua Enmascada)

> GPT 预测 下一个词,BERT 预测缺失的词──一句话的差异,支了后五年各种嵌入相关应用──

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 5 · 02（文本表示）
**Time:** ~45 分钟

## 问题(O problema)

2018 ano, cada natural linguagem processamento (NLP) tarefa, incluindo a análise de emoção, nomear corpo de identificação, Nome Identificação da entidade, NER) ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ ̇ 

BERT(Devlin etc., 2018) propôs: se usar um transformador 编码器, em todas as sentenças da Internet, forçar-o a utilizar os dois lados da seguinte previsão de falta de palavras, será o que?

O resultado é que, em 18 meses, BERT e suas variações (Robertta, Albert, Electra) dominaram todas as classificações de PNL. Até 2020, os motores de busca globais têm BERT.

Em 2026, apenas um modelo de codificador ainda é adequado para classificação, pesquisa e extração estruturada: elas executam 510 vezes a velocidade de cada palavra do que um codificador rápido, sua integração está baseada na moderna tecnologia de pesquisa.

## 概念(O conceito)

![掩码语言建模：选择词元、遮蔽并预测原词元](../assets/bert-mlm.svg)

### 训练信号 (o sinal de treinamento)

- Não .`the quick brown fox jumps over the lazy dog`- Não.

随机遮蔽 15% 的词元:

```
输入：  the [MASK] brown fox jumps [MASK] the lazy dog
目标：  the  quick brown fox jumps  over  the lazy dog
```

訓練模型预测被遮蔽位置的原词元──编码器是双向的,因此预测位置 1 的 `[MASK]`时能使用位置 2 及后后的 `brown fox jumps`É o GPT fazer não até de...

### Regras de mascaragem do BERT)

Em 15% dos termos utilizados no pré-exame:

- 80% 替换为 `[MASK]`- Não.
- 10% em troca de palavras.
- 10% 保持不变──

Por que não usas sempre ?`[MASK]`Porque o que se pensa nunca aparece.`[MASK]`Se o treinamento faz o modelo esperar que tudo esteja oculto,`[MASK]`O pre-treinamento e a micro-reforma produzem uma distribuição desviada. 10% de substituição e 10% de manutenção do modelo original, o que não depende da via de direção.

### 下一句预测 e suas causas de remoção

O primeiro é o primeiro, que é o primeiro, que é o primeiro, que é o primeiro, que é o segundo.

### 2026 年的变化:ModernBERT(O que mudou em 2026: ModernBERT)

2024 ano ModernBERT 论文用 2026 ano de componentes básicos reconstruir módulos:

| 组件 | 原始 BERT（2018） | ModernBERT（2024） |
|-----------|----------------------|-------------------|
| 位置编码 | 可学习绝对位置 | RoPE |
| 激活函数 | GELU | GeGLU |
| 归一化 | LayerNorm | 前置 RMSNorm |
| 注意力 | 全稠密 | 局部（128）与全局交替 |
| 上下文长度 | 512 | 8192 |
| 分词器 | WordPiece | BPE |

Diferente da tecnologia de 2018, ele originalmente suporta Flash Attention.

### 2026 年仍适合编码器的用途(Caso de uso que ainda escolhem um codificador em 2026)

| 任务 | 编码器优于解码器的原因 |
|------|---------------------------|
| 检索/语义搜索嵌入 | 双向上下文带来更高的每词元嵌入质量 |
| 分类（情感、意图、有害内容） | 一次前向传播，没有生成开销 |
| NER / 词元标注 | 逐位置输出，原生双向 |
| 零样本蕴含（自然语言推断，Natural Language Inference，NLI） | 编码器顶部的分类头 |
| 检索增强生成（Retrieval-Augmented Generation，RAG）的重排序器 | 交叉编码器打分，比大语言模型重排序器快 10 倍 |

```figure
transformer-residual
```

## 动手实现(Construir)

### 第 1 步:掩码逻辑(Passo 1: mascarar a lógica)

参见 `code/main.py`。 função `create_mlm_batch`接收词元 ID 列表、词表大小和掩码概率,返回应用掩码后的输入 ID与标签(só é coberto em posição com um marcador, o restante é -100, é o índice de ignorância de PyTorch) 

```python
def create_mlm_batch(tokens, vocab_size, mask_prob=0.15, rng=None):
    input_ids = list(tokens)
    labels = [-100] * len(tokens)
    for i, t in enumerate(tokens):
        if rng.random() < mask_prob:
            labels[i] = t
            r = rng.random()
            if r < 0.8:
                input_ids[i] = MASK_ID
            elif r < 0.9:
                input_ids[i] = rng.randrange(vocab_size)
            # else: keep original
    return input_ids, labels
```

### 第 2 步:在微型语料上运行 MLM 预测(Passo 2: executar previsão de MLM em um corpus pequeno)

Em um texto de 20 palavras 、200 sentenças, o treinamento em dois níveis de codificação e de construção de linguagem mascarada (MLM) é feito apenas para fazer uma análise de racionalidade de divulgação.

### 第 3 步:Compare mascarada tipos

Mostra regras de três caminhos como fazer um modelo em ausência`[MASK]`时仍可用──分别对未遮蔽句和被遮蔽句预测── ambos devem produzir uma distribuição de palavras razoável, pois os dois tipos de modelos já foram observados durante o treinamento de modelos──

### 第 4 步:微调输出头(Passo 4: cabeça de sintonia fina)

Em dados de emoção de brinquedo, o MLM é substituído por um tipo de programação.

## 实际应用(Use It)

```python
from transformers import AutoModel, AutoTokenizer

tok = AutoTokenizer.from_pretrained("answerdotai/ModernBERT-base")
model = AutoModel.from_pretrained("answerdotai/ModernBERT-base")

text = "Attention is all you need."
inputs = tok(text, return_tensors="pt")
out = model(**inputs).last_hidden_state   # (1, N, 768)
```

**嵌入模型是微调后的 BERT。** `sentence-transformers`Em meio`all-MiniLM-L6-v2`É o mesmo que o BERT, que é o mesmo que o código de perdas, mas a perda mudou.

**交叉编码器重排序器也是微调后的 BERT。**Eles são para nós.`[CLS] query [SEP] doc [SEP]` fazer um parâmetro de categorias

**2026 年何时不选 BERT。**任何生成任务──编码器没有合理的自归词元生成方式──另外,在不足 1B 参数──而小型解码器可以以更高灵活性达到同等质量的场景,也不应选择它(Phi-3-Mini、Qwen2-1.5B)──

## 交付成果(Enviá-lo)

参见 `outputs/skill-bert-finetuner.md` Esta habilidade é utilizada para definir novas categorias ou tarefas de extracção do BERT 微调方案, incluindo a selecção de bases, as regras, os dados, a avaliação e as condições de suspensão.

## 练习(Exercícios)

1. **简单。**运行 `code/main.py`, imprimir 10.000 个词元的掩码分布―― confirmar cerca de 15% foram escolhidos, dos quais cerca de 80% 变成`[MASK]`- Não.
2. **中等。**实现全词遮蔽(Word-Whole Masking): um termo é dividido em palavras, quando todos os termos são juntos, mas não são totalmente ocultos.
3. **困难。**Utilize o conjunto de dados públicos de 10.000 个句子训练微型BERT(两层,d=64), para SST-2 情感任务微调 `[CLS]`Comparado com o mesmo número de componentes, quem é melhor?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 掩码语言建模（MLM） | “遮蔽后预测语言” | 训练信号：随机把 15% 的词元替换为 `[MASK]`，预测原词元。 |
| 双向（Bidirectional） | “两边都看” | 编码器注意力没有因果掩码，每个位置都能看到其他所有位置。 |
| `[CLS]` | “池化词元” | 加在每个序列前的特殊词元，其最终嵌入用作句子级表示。 |
| `[SEP]` | “片段分隔符” | 分隔成对序列，例如查询/文档、句子 A/B。 |
| 下一句预测（NSP） | “预测下一句” | BERT 的第二项预训练任务；RoBERTa 表明它无用，2019 年后被移除。 |
| 微调（Fine-tuning） | “适配任务” | 编码器大部分保持冻结，在顶部训练小型输出头完成下游任务。 |
| 交叉编码器（Cross-encoder） | “重排序器” | 同时接收查询与文档，输出相关性分数的 BERT。 |
| ModernBERT | “2024 年更新版” | 用 RoPE、RMSNorm、GeGLU、交替局部/全局注意力和 8K 上下文重建的编码器。 |

## 延伸阅读(Ler mais)

- [Devlin 等（2018）：BERT：面向语言理解的深度双向 Transformer 预训练（BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding）](https://arxiv.org/abs/1810.04805)O que é que é o que é?
- [Liu 等（2019）：RoBERTa：稳健优化的 BERT 预训练方法（RoBERTa: A Robustly Optimized BERT Pretraining Approach）](https://arxiv.org/abs/1907.11692)Como é que o BERT é um treinamento de segurança?
- [Clark 等（2020）：ELECTRA：将文本编码器预训练为判别器而非生成器（ELECTRA: Pre-training Text Encoders as Discriminators Rather Than Generators）](https://arxiv.org/abs/2003.10555): igual calcular quantidade, substituir palavras-algo de MLM.
- [Warner 等（2024）：更智能、更好、更快、更长：现代双向编码器（Smarter, Better, Faster, Longer: A Modern Bidirectional Encoder）](https://arxiv.org/abs/2412.13663)O que é que é o "moderno"
- [HuggingFace 的 `modeling_bert.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/models/bert/modeling_bert.py)O código de código é um código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de
