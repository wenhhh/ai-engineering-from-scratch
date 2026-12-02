# GPT 模型组装(GPT Modelo de montagem)

> 12 blocos de montagem, palavras embutidas, posições de aprendizagem embutidas, LayerNorm final, bem como o modelo de linguagem de peso de ligação, constituem um modelo GPT de 1,24 bilhão de parâmetros completo.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 30 至 34 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- 将第 34 课的 Transformer 块组装为完整 GPT:词元嵌入(Token embebedding) 、位置嵌入 (位置嵌入) 、N 个块、最终 LayerNorm 和语言模型头 (LM head) ⋅
- 复现 1.24 亿参数配置:词汇表 50257、上下文 1024、嵌入 768、十二头、十二层。
- Para que o poder do modelo linguístico seja ligado a palavras embutidas, explique por que nesta escala pode ser economizado cerca de 38 milhões de parâmetros.
- 从提示词(Prompt) 出发,以多项式采样 (多项式采样) ‧Multinomial sampling) ‧温度缩放 (温度缩放) ‧Temperature scaling) 和 top-k 截断生成文本,并用滑动窗口维持上下文长度──
- Controle 124M  objetivos de medição de quantidade de parâmetros e custos de propagação para frente.

## 问题(O problema)

O transformador blocos em si não pode completar o trabalho. Você precisa de transformar o ID de palavras em direção, misturar informações de posição, deixá-las passar por cima, re-projecionar o valor lógico da lista de palavras.

模型的配置也很重要──参考 GPT-2 small 在上述精确配置下有1.24亿参数──这些数字不神秘:词汇表 50257 乘以嵌入 768是词元表,位置 1024 乘以 768是位置表,十二块每约700万参数,合计 8400万──最终模型头通过权重绑定 (重量绑定) 重用词元表──各部分相加得到1.24亿──如果构建模型参数与参考符不数,往往意味着某处连接错误──

## 概念(O conceito)

```mermaid
flowchart TB
  T[词元 ID<br/>形状 B, T] --> E[词元嵌入<br/>50257, 768]
  T --> P[位置查找<br/>0 到 T-1]
  P --> PE[位置嵌入<br/>1024, 768]
  E --> A[相加]
  PE --> A
  A --> D[嵌入随机失活]
  D --> B1[块 1]
  B1 --> B2[块 2]
  B2 --> Bk[...]
  Bk --> B12[块 12]
  B12 --> L[最终 LayerNorm]
  L --> H[语言模型头<br/>绑定到词元嵌入]
  H --> O[逻辑值<br/>形状 B, T, 50257]
```

词元 ID 变成词元向量,位置 ID 变成位置向量──两者相加后进入堆叠──最终 LayerNorm é um bloco de componentes de todos os tipos de variações modernas que são conservadas──语言模型头复用词元嵌入矩阵, é o significado do peso-vinculado──

### 权重绑定 (em relação ao peso)

词元嵌入形为 `(vocab, d_model)`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,`d_model`投影回  O que é que é isso ?`vocab`, dois são mutuamente substituídos. O vínculo significa que o mesmo parâmetro é usado duas vezes. O formulário de palavras é de 50257 d_modelo para 768, esta matriz tem 3800 milhões de parâmetros.

### 位置嵌入是可学习的,而非正弦的(A incorporação de posição é aprendida, não sinusoidal)

GPT-2 Utilizações de localização em inserção.`(1024, 768)`Por cada passo que se faz, o modelo encontra a posição 0 até T-1, e o resultado é adicionado a um elemento emplaçado.

### 生成: temperatura, top-k,多项式采样(Geração: temperatura, top-k, multinomal)

O modelo de cada passo retorna a cada posição que cobre todo o vocabulário. Apenas toma a última posição, exceto a temperatura, e o valor lógico mais alto do que o k 项 será definido como negativo e infinito, através do softmax  obter probabilidade, novamente a partir da distribuição de rendimento de um vocabulário.

```mermaid
flowchart LR
  P[提示词词元] --> M[模型前向传播]
  M --> Last[取最后位置的逻辑值]
  Last --> T[除以温度]
  T --> K[掩码仅保留最高 k 项]
  K --> S[Softmax]
  S --> MN[多项式采样]
  MN --> A[追加到上下文]
  A --> Slide[若 > ctx_len 则滑动上下文]
  Slide --> M
```

Três regimes trazem três comportamentos diferentes. A temperatura aproxima-se de zero e diminui para a ganância; a temperatura é de uma hora em conformidade com a distribuição natural do modelo; o topo é de ganância; o topo é de quarenta horas em que ela se estende.

```figure
cc-gpt-assembly
```

## 动手实现(Construir)

`code/main.py`实现:

- `class GPTConfig`Número de dados, usando 124M 默认值:`vocab_size=50257`- Não.`context_length=1024`- Não.`d_model=768`- Não.`num_heads=12`- Não.`num_layers=12`- Não.`mlp_expansion=4`- Não.`dropout=0.1`- Não.`use_bias=True`- Não.`weight_tying=True`- Não.
- `class GPTModel`:包含词元嵌入、位置嵌入、嵌入随机失活(Dropout) 十二个`TransformerBlock`、 final LayerNorm, bem como quando o sinal é activado, ligado a palavras embutidas `lm_head`- Não.
- `count_parameters`Função auxiliar: retorno ao número de parâmetros de peso, para que a estatística reflita corretamente o peso de ligação.
- `generate`Função: implementar temperatura, top-k, multi-pole e滑动窗口上下文──
- 演示:构建模型,对照 124M 参考印参数数,并从固定提示词生成短序列,展示端到端管线──

运行:

```bash
python3 code/main.py
```

输出包括与 124M 引用并列显示参数数数、从固定提示词生成的词元ID,以及开启绑定时语言模型头和词元嵌入共存存的确认信息──

Para acelerar a apresentação, o script também termina em operação de configuração de micro tipo`d_model=64`- Não.`num_layers=2`),并直接印生成的词元序列──124M 配置会构建,但只统计参数并执行一次前向传播──

## 技术(Stack)

- `torch`提供张量数学、自动微分(Autograd) 和模块基础设施──
- `code/main.py`Na re-realização local do mesmo bloco do curso 34.

## 实际生产模式 (patrões de produção em estado selvagem)

Três modelos distinguem o modelo que pode funcionar e o modelo que pode ser entregue.

**以较小值初始化残差投影（Initialize the residual projections small）。**O resultado da projeção e da MLP é que a segunda camada linear está diretamente ligada ao residual. Se a mesma camada linear adota o mesmo nível de inicialização, residual (residual flow) vai crescendo com a profundidade, o que leva a última camada normal a entrar em um estado de alto valor.`1 / sqrt(2 * num_layers)`O período de transição entre os dois níveis pode ser considerado como um período de transição.

**缓存位置 ID 张量，不要重复计算（Cache the position id tensor, do not recompute）。** `torch.arange(T)`Cada vez que o movimento avança, a história é distribuída.`__init__`Caso seja possível, a partir de 1 de janeiro, o número de requisições de distribuição será de 1 a 2 de janeiro.

**在参数层面绑定权重，而非仅复制（Tie weights at parameter level, not just by copying）。** configuração `lm_head.weight = token_embedding.weight`才会共享张量,复制不会──优化器需要更新一个参数,自动微分图需要进行一次累加──如果只是复制,模型头会逐渐偏离嵌入,权重绑定也就失去作用──

## 实际应用(Use It)

- A configuração deste modelo de aula é a mesma que a do modelo de treinamento da próxima aula.
- Empregar um novo modelo de roteiro, sem necessidade de modificação de blocos ou modelos, obtém a série LLaMA.
- Para trocar GELU por SiLU, LayerNorm, RMSNorm, obtém o restante da série LLaMA.
- A função de produção pode ser usada como fonte de qualquer valor lógico, não limitado a este modelo.

## 练习(Exercícios)

1. 解除语言模型头与词元嵌入的绑定,重新统计参数,验证差值为50257 乘 768,约3800万──
2. Empregar a posição de aprendizagem em substituição para o quadro de cordas de cálculo de construção, confirmar que o modelo ainda pode se propagar, e o número de parâmetros reduzido 786.432".""
3. Para gerar adição`greedy=True`标志,跳过采样、选择 argmax, confirmar diferentes operações de ordem coincidência。
4. 添加 `repetition_penalty`调节项,在 softmax 前将提示词或生成历史中任何词元的逻辑值除常数――, usando o constante提示词展示大于一的值如何减少输出重复次数――, em sua forma, a palavra pode ser usada para mostrar o valor de um
5. Em`top_k`之外添加 `top_p`核采样 (核采样) ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅ ⋅                                                                                                                                                                                                                                     `top_p`- Não.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 权重绑定（Weight tying） | “绑定嵌入（Tied embeddings）” | 语言模型头与词元嵌入共享同一参数张量；节省 vocab 乘以 d_model 个参数，与 GPT-2 参考一致 |
| 位置嵌入（Position embedding） | “可学习位置（Learned positions）” | 形状为（上下文长度，d_model）的独立表，加到词元向量上，端到端学习 |
| 滑动窗口上下文（Sliding window context） | “上下文上限（Context cap）” | 提示词加生成词元超过上下文长度时，丢弃最旧词元，使活动窗口能够容纳 |
| top-k 采样（Top-k sampling） | “K 截断（K truncation）” | 保留值最高的 K 个逻辑值，将其余设为负无穷，对剩余项执行 softmax |
| 温度（Temperature） | “采样温度（Sampling temperature）” | softmax 前将逻辑值除以 T；T 小于 1 时分布变尖，等于 1 时保留自然分布，大于 1 时变平 |

## 延伸阅读(Ler mais)

- 阶段 19 第 34 课:本模型堆叠的块──
- 阶段 19 第 36 课:以交叉(Cross-entropy) perda motorista do modelo
- 阶段 19 第 37 课:将预训练 GPT-2 权重加载到此架构──
- 阶段 7 第 07 课(GPT 因果语言建模): 下一词元预测的数学──
- 阶段 10 第 04 课(预训微型 GPT): processo de treinamento original da mesma estrutura
