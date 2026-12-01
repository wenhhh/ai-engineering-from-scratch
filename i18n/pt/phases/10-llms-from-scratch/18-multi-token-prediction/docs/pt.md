# 多词元预测(Multi-Token Prediction,MTP)

> De GPT-2 a Llama 3, auto-regreso 大语言模型 ([[Autoregressive Large Language Model,LLM]]) todos em cada posição apenas treinam uma perda: pré-estima um novo termo ([[Token]]) DeepSeek-V3 em cada posição aumenta uma segunda perda, pré-estima novamente um novo termo ([[Llama]])  14B 参数, aumentado no modelo 671B  através de gradiente Flow)  vai desistido conhecimento  modelo principal; um bom MTP  cabeça treinado  é usado como um gerador de rascunhos Depeculative Decoding)  em seu lançamento,  gerador de rascunhos  ,  taxa de aceitação superior a 80%, obtendo assim 1,8  vezes a tração  .

**Type:** Build
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 10 · 04（预训练迷你 GPT）、阶段 10 · 15（推测解码）
**Time:** 约 60 分钟

## Objectivos de aprendizagem)

- 陈述 MTP 训练目标,推导各预测深度的联合损失(Joint Loss)
- 解释 Gloeckle 等人的并行 MTP 头(2024) com DeepSeek-V3 顺序 MTP 模块的区别,以及顺序设计为何保持因果链──
- 计算预训中增加MTP 模块的参数和内存开销──
- Desde zero implementar um MTP 模块:共享嵌入 (共享嵌入)                                                                                                                                                                                                                                                     

## 问题(O problema)

O sistema de previsão de dados é um sistema de dados que permite a análise de dados e de dados, que são utilizados para determinar a quantidade de dados que são dados.

MTP  Questionado é: se supervisionar cada estado oculto ao mesmo tempo prever vários futuros palavras, como? Gloeckle 等人(Meta,2024) prova fazê-lo eficaz.

DeepSeek-V3 (em 2024 ano 12 mês) vai MTP 重新设计为顺序模块,在每个预测深度保持因果链――模型根据 `h_i^(0)`预测 `t+1`, re-`h_i^(0)`Com`E(t+1)`嵌入结合成新隐藏状态 `h_i^(1)`, segundo este previsão`t+2`A distribuição de módulos MTP em cada profundidade tem seus próprios pequenos blocos de transformador. Compartilha as entradas e saídas de controle de parâmetros de distribuição.

O curso é dedicado a:

## 概念(O conceito)

### 顺序 MTP 的构建方法(A receita sequencial de MTP)

DeepSeek-V3 aumentou em seu modelo principal`D`个 MTP 模块──主模型预测 `t_{i+1}` Cada módulo `k`(entre eles `k = 1..D`) em determinada posição.`i`                                                                                                                                                                                                                                                              `k`步,即词元 `t_{i+k+1}`- Não.

模块 `k`包含:

- 带有独立注意力 (Attenção) 和多层感知机 (Multilayer Perceptron,MLP) 的变体块 `T_k`- Não.
- 投影矩阵(Matriz de Projeção)`M_k`, combinarão o estado oculto de uma profundidade superior com a inserção de um elemento real de uma profundidade inferior.
- Embalagem compartilhada do mesmo modelo principal.`E`- Não.
- Compartilhamento de saída e saída do mesmo modelo principal`Out`- Não.

                                                                                                                                                                                                                                                              `i`De todas as profundidades, os estados ocultas são:

```math
\begin{aligned}
h_i^{(0)} &= \text{main model backbone at position } i \\
h_i^{(k)} &= T_k\Big( M_k \cdot \mathop{\mathrm{concat}}\big(\mathop{\mathrm{RMSNorm}}(h_i^{(k-1)}), \mathop{\mathrm{RMSNorm}}(E(t_{i+k}))\big) \Big) \quad \text{for } k \ge 1
\end{aligned}
```

Diferentes profundidades de pré-determinados:

```math
\text{logits}_{i+k+1} = \mathop{\mathrm{Out}}(h_i^{(k)}) \quad \text{for } k = 1, \ldots, D
```

Diferente perda de profundidade é em relação ao verdadeiro valor (Ground Truth)`t_{i+k+1}`É um pouco mais do que um pouco mais do que um pouco mais.

```math
L_k = \mathop{\mathrm{CE}}(\text{logits}_{i+k+1}, t_{i+k+1})
```

跨深度的联合损失为:

```math
L_{\text{MTP}} = \frac{\lambda}{D} \sum_{k=1}^{D} L_k
```

`lambda`É menor o peso do corpo.`L_main + L_MTP`- Não.

### Por que adotar sequência e não fazer?

Gloeckle inicialmente a linha MTP tem D  outputs, cada um deles tem um efeito direto em `h_i^(0)`, do mesmo esqueleto estado oculto`t_{i+k}` assim pode ser treinado normalmente, mas o pré-test não é mutuamente condicional não pode ser utilizado `head_1`O que é que se passa?`head_2`Porque elas andam e andam.

Processo de projeto do DeepSeek-V3`h_i^(k-1)`和真实下一词元   empenhado em`E(t_{i+k})`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `h_i^(k)`                                                                                                                                                                                                                                                              `k`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `t_{i+k+1}`- Não, não.`t_{i+k}`O conteúdo é o mesmo na estrutura que o desenhador de código de auto-registo, portanto, o MTP pode ser diretamente utilizado como gerador de rascunhos para desenhador de código de sugestão.

推理时,将 `h_i^(k-1)`和草稿词元 `t_{i+k}`输入模块 `k`- Não .`t_{i+k+1}`O projeto de desenvolvimento de um novo modelo de MTP é um processo de desenvolvimento de um novo modelo de MTP.

### 参数核算 (contabilidade de parâmetros)

对于隐藏维度为 `h`、词表大小为 `V`É um modelo.

- Modelo principal: bilhões de parâmetros, mais grande para`V * h`De saída de cabeça.
- 共享输出头:重用主模型的头,不增加参数──
- Compartilhar emboscamento: Replicar emboscamento do modelo principal, não aumentar o número.
- Cada MTP 模块:
  - 投影  Projecção`M_k`- Não .`(2h) * h = 2h^2`- Não.
  - Transformador 块 `T_k`Atenção Multicapa, MHA)`4h^2`) adição MLP( proporção 8/3 de SwiGLU normalmente é`8h^2`), por bloco `12h^2`- Não.

Cada módulo de parâmetros extras`~14h^2`◊ Para DeepSeek-V3 `h = 7168`,D = 1 模块的理论参数为 `~14 * 7168^2 = ~720M` DeepSeek-V3                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      

### 推测解码的收益(O pagamento especulativo-decodificação)

Durante o treinamento prévio, o MTP fez o treinamento atrasar cerca de 10%, pois precisava de mais cálculos e perdas extra.

1. Cada estado oculto obteve um objetivo de supervisão D+1.

2. 推理时免费获得推测解码草稿网络── MTP 模块 já foi treinado para prever a seguinte questão de palavras, a taxa de aceitação após a rede de modificação do esboço é superior a 80%── Neste nível, N=3 ou N=5 de sugestões de sugestões de solução podem ser obtidas 1,8 vezes a capacidade de produção──10% do custo do tempo de treinamento pode ser recuperado na primeira sugestão──

### Relação com a ÁGuila)

EAGLE, no final do treinamento prévio, o modelo de pequeno rascunho de formação individual, MTP, integrará o treinamento de rascunho no treinamento prévio.

| 维度 | EAGLE-3 | MTP (DeepSeek-V3) |
|-----------|---------|------------------|
| 训练时机 | 预训练之后 | 预训练期间 |
| 是否兼容现有权重 | 是 | 否（需要重新训练） |
| 草稿参数 | 1–2 层 Transformer | 1 个 Transformer 块 + 投影 |
| 接受率 | 0.88–0.92 | 深度 1 时超过 0.80 |
| 加速之外的收益 | 仅推测解码 | 更密集的训练信号 + 加速 |

```figure
multi-token-predict
```

## 动手实现(Construir)

`code/main.py`端到端构建单个MTP模块,包括共享嵌入,投影,变体块和共享输出头. 端到端构建单个MTP模块,包括共享嵌入,投影,转变器块和共享输出头. 后在短合成序列计算各深度交叉损失,并按组件打印参数. 玩具例使用32词元的词表,方便阅读数值.

### 步骤 1: Compartilhar emplacamentos

Modelo principal e cada profundidade de todos os MTP 模块都使用同一个 `vocab_size x hidden`Não é o segundo, mas sim o mesmo.

### 步骤 2:各深度的组合(Passo 2: a combinação por profundidade)

```python
def combine(prev_hidden, next_token_embed, M_k):
    # concat along feature dim, then project down to hidden
    concat = rms_norm(prev_hidden) + rms_norm(next_token_embed)  # vector addition stand-in
    projected = matvec(M_k, concat)
    return projected
```

Verdadeiro DeepSeek-V3 vai passar por dois processos de regularização de roots mean square normalization, RMSNorm)`[2h]`, reutilizar`h x 2h`矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩阵投影── 矩形

### 步骤 3: profundidade k 的 Transformer 块(Passo 3: o bloco do transformador na profundidade k)

Auto-atenção (Self-Attention) + MLP。

### 步骤 4: o cabeçalho de saída compartilhado)

复用主模型的输出投影,得到覆盖整个词表的未归化分数 (Logits) ⋅

### 步骤 5: 各深度损失(Étap 5: perda por profundidade)

计算 softmax (logits)`k+1`处真实词元的交叉, reutilize `lambda / D`缩放系数汇总各深度损失──

### 步骤 6:参数核算(Passo 6: contabilidade de parâmetros)

Impressão de parâmetros gerais ∞ compartimentos ∞ inserção ∞ saída ∞, bem como parâmetros extras de cada módulo ∞ mostra MTP ∞ parâmetros extras em comparação com o tamanho do modelo principal ∞

## Use It)

DeepSeek-V3 (em inglês) e DeepSeek-R1 系列 já foram integrados em MTP──推理方面:

- DeepSeek auto-serviço可直接将 MTP 模块用作推测解码器──
- 截至 2026 年 4 月,vLLM 和 SGLang 提供 DeepSeek-V3 MTP 的集成路径──
- O programa de MTP 推测解码配置, em V3 检查点(Checkpoint) 实测加速1.8 倍──

Qual é o tempo de utilização do MTP em novas missões de treinamento prévio:

- Você controla o treinamento completo, mas não é o que quer dizer que você esteja a tentar fazer o treinamento mais intenso.
- Você está certo de que vai fornecer um modelo de serviço em grande escala, espera obter capacidade de teste de código livre.
- A dimensão oculta é de 4096 milhões de euros, mas a dimensão de 1B é muito mais elevada do que a de lucro.

何時不使用:

- 微调已有的预训密模型(Dense Model):MTP 模块 ainda não treinado。
- Esperança de obter um melhor conhecimento da estrutura de trabalho.

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-mtp-planner.md` dado o pre-treinamento de tarefas especificadas ([[modelo size]], dados, capacidade de cálculo]], ele retornará MTP integrado`lambda`调度、内存开销, bem como o modo de conectar o código de cálculo

## 练习(Exercícios)

1. 运行 `code/main.py` demonstrar a perda de profundidade de cada sinal de sintonia, aumentando e diminuindo.

2. 計算密 70B 模型(隐藏维度 8192、80 层) aumentar D=1 个 MTP 模块的参数开销, comparar com o 14B do relatório DeepSeek-V3 ⋅解释后者为何更高:MTP Transformer 块继承了相同的MoE 结构,增加了每模块的参数──

3. Em jogo versão implementar D=2: Adicionar um segundo MTP 模块, recebendo $h^{(1)}$Não previu`t_{i+3}` Verificação de perda conjunta e cálculo de parâmetros

4. A versão de brinquedo é alterada para a MTP em linha conjunta (Gloeckle 式): adicionar D 个输出头, cada previsão em posição de desvio diferente.

5. O MTP 模块                                                                                                                                                                                                                                                            `t_{i+k+1}` Em sequência de deixe-out (Held-Out Sequence), a taxa de aceitação dos textos de um modelo de jogo de modo que a versão do jogo atinja mais de 50%, já se pode experimentar a característica de um MTP de um projecto de jogo de jogo de modo que a sua versão seja mais rápida.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| MTP 模块（MTP Module） | “额外损失块” | 小型 Transformer 块加投影，预测主模型前方 `k` 个位置的词元 |
| 预测深度（Prediction Depth） | “哪个偏移” | 整数 `k`；模块 `k` 从截至位置 `i` 的前缀预测 `t_{i+k+1}`（主模型为深度 0，预测 `t_{i+1}`） |
| 并行 MTP（Parallel MTP） | “Gloeckle 式” | D 个独立头读取同一骨干隐藏状态，没有条件依赖链 |
| 顺序 MTP（Sequential MTP） | “DeepSeek-V3 式” | 每个模块以上一深度隐藏状态及下一词元嵌入为条件，保持因果链 |
| 共享输出头（Shared Output Head） | “复用主输出头” | MTP 模块调用主模型的语言模型（Language Model，LM）头，不另建输出投影 |
| 共享嵌入（Shared Embedding） | “复用主嵌入表” | 各处使用同一词表嵌入表，不重复参数 |
| 投影矩阵 $M_k$（Projection Matrix） | “合并隐藏状态与下一词元” | `h x 2h` 线性层，将上一隐藏状态与目标词元嵌入合并为下一深度的输入 |
| 联合损失 $L_{\text{MTP}}$（Joint Loss） | “额外损失取平均” | 各深度交叉熵损失的算术平均，再乘 `lambda` |
| 深度 1 接受率（Acceptance Rate at Depth 1） | “MTP 草稿多常正确” | D=1 模块的最高分预测与主模型最高分预测一致的比例；DeepSeek-V3 超过 80% |
| Lambda 加权（Lambda Weighting） | “额外损失的重要性” | 各深度缩放系数；DeepSeek-V3 在训练开始时为 0.3，之后为 0.1 |

## 延伸阅读(Ler mais)

- [DeepSeek-AI：DeepSeek-V3 技术报告（arXiv:2412.19437）](https://arxiv.org/abs/2412.19437)MTP                                                                                                                                                                                                                                                              
- [Gloeckle 等人：通过多词元预测构建更好、更快的大语言模型（arXiv:2404.19737）](https://arxiv.org/abs/2404.19737):DeepSeek 设计所改进的并行 MTP 基线──
- [Hugging Face 上的 DeepSeek-V3 模型卡（Model Card）](https://huggingface.co/deepseek-ai/DeepSeek-V3)O número de unidades de produção é de:
- [Leviathan 等人：通过推测解码实现 Transformer 快速推理（arXiv:2211.17192）](https://arxiv.org/abs/2211.17192)O MTP é um sistema de dados de dados de dados.
- [Li 等人：EAGLE-3（arXiv:2503.01840）](https://arxiv.org/abs/2503.01840)A estratégia de desenvolvimento de um novo sistema de gestão de recursos humanos é de melhorar a qualidade de vida dos cidadãos.
