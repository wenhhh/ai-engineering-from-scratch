# Por que escolher Transformador:RNN 的问题(Por que Transformadores  Os problemas com RNN)

> RNN 逐个处理词元(Token),Transformer 同时处理所有词元──This one architecture选择改变了 2017后深度学习(Deep Learning,DL)的所有扩展曲线──

**Type:** Learn
**Languages:** Python
**Prerequisites:** 阶段 3（深度学习核心），阶段 5 · 09（序列到序列），阶段 5 · 10（注意力机制）
**Time:** ~45 分钟

## 问题(O problema)

Antes de 2017, os modelos de linguagem, tradução e sequência de voz mais avançados do mundo eram a rede de memória de curto prazo (LSTM) e a unidade de memória de curto prazo (Gated Recurrent Unit, GRU) que ocupavam o mesmo status que a tradução de imagem da ImageNet.

Eles têm três pontos fracos fatais.`t+1`需要词元 `t`O estado oculto. A sequência de palavras de 1.024 significa que deve ser executada em 1.024 passos em cadeia em cada ciclo de 1.000.000 de vezes de operação de flows. O hardware é projetado para paralelos, o tempo de treinamento é real, mas o longo da sequência aumenta linearmente.

梯度消失 (消失 gradientes) significa que 50 个词元 antes de informações já passaram por 50 vezes de transformação não linear em compressão.

O estado oculto de largura fixa significa que antes de o decodificador ver qualquer conteúdo, o codificador deve comprimir toda a sequência de origem em um volume. Não importa se a sequência de origem é de 5 ou 500 palavras, a forma do frasco é igual.

O artigo de 2017  Atenção é tudo o que você precisa (Attenção é tudo o que você precisa) propôs um esquema impulsionado: eliminar completamente o ciclo。 deixe cada posição e acompanhe todas as outras posições。

Até 2026, este programa já dominou todos os tipos de modelos: linguagem: GPT-5、Claude 4、Llama 4)、vidência(ViT、DINOv2、SAM 3)、音频(Susper)、biologia(AlphaFold 3)、机器人(RT-2)。

## 概念(O conceito)

![RNN 串行计算与 Transformer 并行注意力对比](../assets/rnn-vs-transformer.svg)

**循环构成瓶颈。**RNN 计算 $h_t = f(h_{t-1}, x_t)$Cada passo depende do outro, não pode estar.$h_4$前計算 $h_5$                                                                                                                                                                                                                                                              

**注意力相当于广播。**Autotento (Self-Attention)$(i, j)$计算 `output_i = sum_j(a_ij * v_j)`◊ Todo o N×N atenção de massa é preenchido por um único volume de massa.

**加速并非固定倍数。**区别在于$O(N)$Com$O(1)$Na prática, o mesmo hardware, N=512 时, Transformer Cada rota de treinamento rápido 510 vezes; diferença com a sequência de comprimento aumenta, até que o impacto de atenção $O(N^2)$内存墙 (Peladores Flash Attention  resolveu este problema, ver 12 课)

**Transformer 的代价。**Atenção à memória$O(N^2)$扩展──2K 上下文没有问题;128K 上下文则需要滑窗口、旋转位置嵌入(Rotary Position Embedding,RoPE) 外推、Flash Attention 分块或线性注意力变体──循环结构的时间和内存均为$O(N)$Transformador 权衡时间与内存,再通过并行收回时间成本──

**归纳偏置的变化。**O RNN 假设局部性和近期信息更重要──Transformer não faz esse tipo de hipóteses, cada par de posição pode participar da atenção── Portanto, o Transformer 需要更多的数据才能训练好,但数据充足后能扩展得更远──Chinchilla(2022) Foi formalizado: dado suficiente palavras, o Transformer 总能胜过参数相同的 RNN──

```figure
rnn-vs-parallel
```

## 动手实现(Construir)

Não é construído numa rede de neurônios, mas sim numérico, que faz com que você sinta a diferença no computador.

### 第 1 步:测量串行深度(Passo 1: medir a profundidade serial)

参见 `code/main.py` Construímos duas funções: uma seria codificada para a cadeia de adição, como RNN; outra seria codificada para a mesma linha de redução, como o atenção, como a difusão.

```python
def rnn_style(xs):
    h = 0.0
    for x in xs:
        h = 0.9 * h + x   # can't parallelize: h depends on previous h
    return h

def attention_style(xs):
    return sum(xs) / len(xs)  # every x is independent
```

Nós medimos a sequência de mais de 100.000 elementos, ambos consumidos em tempo.$O(N)$, usando uma única linha de CPU 流水线── mesmo em puro Python, a duração ≥ 1000 时注意式归约也更快, pois Python `sum()`Us C 实现, 代时没有每步的解释器开销.

### 第 2 步:计算理论操作数(Passo 2: contar operações teóricas)

两个算法都执行 N 次加法──区别是*依赖深度*: 下一步开始前必须串行执行多少次操作──RNN深度 = N──注意力采用树形归约时深度 = log(N),采用并行扫描时为1──决定 GPU 时间是深度,而不是操作数──

### 第 3 步:实测长序列扩展情况(Étap 3: escalação empírica em sequências longas)

Nós imprimimos o cronograma, diretamente.$O(N)$Diferença: em 2026 no Mac  notebook, menos de 1.000 elementos sequenciais são rápidos e difíceis de medir; 100.000 elementos apresentam uma clara digitalização linear. Se se expandir para 16.384 palavras transformador, e comparado com 12 níveis LSTM equivalentes, é possível entender o tempo de treinamento real por que em 2016 tornou-se um obstáculo.

## 实际应用(Use It)

2026 anos ainda adaptados para escolher RNN

| 情形 | 选择 |
|-----------|------|
| 流式推理，每次一个词元，恒定内存 | RNN 或状态空间模型（State-Space Model，SSM），如 Mamba、RWKV |
| 极长序列（>1M 个词元），注意力内存爆炸 | 线性注意力、Mamba 2、Hyena |
| 没有矩阵乘法加速器的边缘设备 | 深度可分离 RNN 的每瓦浮点运算性能仍占优 |
| 其他情形（训练、批量推理、最大 128K 上下文） | Transformer |

Mamba 等 estado modelo espacial (SSM) é, em essência, RNN estruturado, com dois benefícios:$O(N)$扫描内存, bem como através de selecionário 扫描实现的并行训练――它们达到Transformer 90% de qualidade, ao mesmo tempo que têm melhor长上下文扩展性――2026年,多数前沿实验室训练混合SSM+Transformer 模型(如Jamba、Samba)――循环没有消失,而是成为组件――

## 交付成果(Enviá-lo)

参见 `outputs/skill-architecture-picker.md` Esta habilidade, com base na comprimento, na capacidade e no orçamento de treinamento, é utilizada para a seleção de novas sequências de problemas.

## 练习(Exercícios)

1. **简单。**取 `code/main.py`Em meio`rnn_style`, substituir a quantidade de veículo oculto por um volume de veículo oculto de 64 de comprimento, recalculando-se,
2. **中等。**Usar Python puro 实现并行前和(Hillis-Steele 扫描) ⋅验证长度为 1024 时它与串行扫描得到相同数值结果,并计算深度──
3. **困难。**A partir de 64  scan para 65.536, medir os dois consumidos tempo, desenhar e explicar a forma da curva.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 循环（Recurrence） | “RNN 是串行的” | 步骤 `t` 依赖步骤 `t-1` 的计算，迫使时间轴上的执行串行化。 |
| 串行深度（Serial depth） | “计算图有多深” | 相互依赖操作的最长链；即使硬件无限，它也约束实际耗时。 |
| 注意力（Attention） | “让词元相互观察” | 加权和 $\sum_j a_{ij} v_j$，其中 $a_{ij}$ 来自位置 $i$ 与 $j$ 的相似度分数。 |
| 上下文窗口（Context window） | “模型能看到多少” | 注意力层可接收的输入位置数；二次内存成本随此值扩展。 |
| 归纳偏置（Inductive bias） | “架构内置的假设” | 对数据形态的先验；卷积神经网络（Convolutional Neural Network，CNN）假设平移不变性，RNN 假设近期信息更重要。 |
| 状态空间模型（State-space model） | “有代数支撑的 RNN” | 通过结构化状态空间矩阵参数化循环，以支持并行训练。 |
| 二次瓶颈（Quadratic bottleneck） | “上下文为何昂贵” | 注意力内存相对于序列长度为 $O(N^2)$；Flash Attention 隐藏的是常数，而非扩展规律。 |

## 延伸阅读(Ler mais)

- [Vaswani 等（2017）：注意力就是你所需要的一切（Attention Is All You Need）](https://arxiv.org/abs/1706.03762)O processo de processamento de linguagem natural (NLP) é um processo de processamento de linguagem natural.
- [Bahdanau、Cho、Bengio（2014）：联合学习对齐与翻译的神经机器翻译（Neural MT by Jointly Learning to Align and Translate）](https://arxiv.org/abs/1409.0473)Atenção: Rising of Attention, então,
- [Hochreiter、Schmidhuber（1997）：长短期记忆（Long Short-Term Memory）](https://www.bioinf.jku.at/publications/older/2604.pdf):原始 LSTM 论文,留作参考。
- [Gu、Dao（2023）：Mamba：选择性状态空间的线性时间序列建模（Mamba: Linear-Time Sequence Modeling with Selective State Spaces）](https://arxiv.org/abs/2312.00752)O modelo de ciclo para o transformador é o que é o modelo de ciclo para o transformador.
