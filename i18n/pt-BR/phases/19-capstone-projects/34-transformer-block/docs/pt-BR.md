# Desde零构建 Transformer 块(Transformer Bloco do zero)

> O bloco é uma das unidades básicas do modelo de linguagem moderna (LLM): nível de regeneração, concentração, residuos, percepção de várias camadas, residuos, pre-LN) variação não precisa de pré-calor, também pode ser estabilizada, pós-LN) variação é um esquema utilizado no trabalho original.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 30 至 33 课（分词器、嵌入、注意力数学、批量数据加载器）
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- Us LayerNorm、多头因果注意力(Multi-head causal attention)、残差连接) ̇Residual connection) ̇和逐位置多层感知机(Position-wise MLP)
- 按前置和后置两种配置放置 LayerNorm,并解释为什么其中一个无需预热 (Warmup) 也能稳定训练 (Warmup) 也能稳定训练 (Warmup) também pode ser um treino de estabilidade.
- Em muitos pensamentos, a consciência interna é a de realizar o conceito de causa.`i`Não consigo ver palavras`j > i`- Não.
- Em 12 camadas de acumulação, seguem os fluxos de gradiente de duas variáveis, de acordo com a análise de resultados reais, e não com uma explicação geral.
- Durante a primeira fase do processo de montagem de 1,24 bilhão de parâmetros GPT, este bloco será usado como um único elemento de reutilizável que pode ser conectado diretamente.

## 问题(O problema)

O transformador é uma réplica de um bloco. Blocos só se errão uma vez, repetidas vezes, o modelo de entrega pode ser uma primeira rodada em disseminação, ou depois sempre precisa de manter o treinamento com técnicas de pré-calor.

Após o problema ser resolvido, o processo de reparação é muito claro. O bloco tem dois caminhos de restantes, dois de posições de reintegração.

## 概念(O conceito)

Cada bloco de transformador é uma função: recebimento de forma para`(batch, sequence, embedding)`de volume, retornar ao mesmo volume de volume.

```mermaid
flowchart TB
  X[输入嵌入<br/>形状 B, T, D] --> N1[LayerNorm 1]
  N1 --> MHA[多头因果注意力]
  MHA --> R1[加上残差]
  X --> R1
  R1 --> N2[LayerNorm 2]
  N2 --> MLP[逐位置 MLP<br/>D 到 4D 到 D]
  MLP --> R2[加上残差]
  R1 --> R2
  R2 --> Y[输出，形状相同]
```

É a primeira colocação de um nível de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de um tipo de transmissão de transmissão de um tipo.

后置层归归化变体把 LayerNorm 移到残差相加后──

```mermaid
flowchart TB
  X[输入] --> MHA[多头因果注意力]
  MHA --> R1[加上残差]
  X --> R1
  R1 --> N1[LayerNorm 1]
  N1 --> MLP[逐位置 MLP]
  MLP --> R2[加上残差]
  N1 --> R2
  R2 --> N2[LayerNorm 2]
  N2 --> Y[输出]
```

A formação é igual, mas a conduta é diferente.`3e-4`Quando a gradiência se encolhe rapidamente, é necessário uma pré-calor de regulação. A redução da camada de redução de residuos não é necessária para que a gradiência possa se espalhar para a camada de redução.

### 因果多头注意力 ((Causal multi head attention)

O nível de atenção vai inserir projeções para consulta, chave, valor de três quantidades de dados.`(B, T, D)`Gravatura`(B, H, T, D/H)`, entre os `H`É um número de pontos.`softmax(Q K^T / sqrt(d_k))`O que é que é o "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" de "soup" "soup" de "soup" "soup" "soup" "soup" "soup" "soup" "soup" "soup" "soup" "soup" " " "soup" "soup" "soup" " "soup" "s "soup" " " "soup" " " " "soup" " " "soup" " " " "soup" " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " " "`V`各头拼接回单个 `(B, T, D)`张量,再投影一次――掩码是使模型具有因果性的唯一组件――忘记掩码,就会训练出一个作弊的模型――

### 多层感知机 (MLP)

位置 MLP para cada palavra 单词独立应用与一个两层网络──隐藏宽度为嵌入宽度的四倍, activação da função é GELU, segundo 线性层后接随机失活 (Dropout)──MLP 内部的词元不互交流,所有词元混合都发生在注意中──

### O restante de ligações faz duas coisas)

O restar de ligação faz com que os caminhos de gradiente possam ser adicionados em direção à profundidade, permitindo que o número de gradientes através de 12 camadas permaneça adequado à medida.

```figure
cc-transformer-block
```

## 动手实现(Construir)

`code/main.py`实现:

- `class LayerNorm`O que é um dos principais aspectos da aprendizagem é o desenvolvimento de uma nova tecnologia.
- `class MultiHeadAttention`:incluem `num_heads`- Não.`head_dim = d_model // num_heads`、融合 QKV 投影(Fused QKV projeção) 、已注册因果掩码、注意力和残差随机失活──
- `class FeedForward`O que é o que é o "GELU" ?
- `class TransformerBlock`Por aqui .`pre_ln`标志切换两种变体──
- 演示: Using the same input construção 6 layers 前置归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归归

运行:

```bash
python3 code/main.py
```

Output inclui dois ensaios de forma de acumulação, bem como um número de gradientes mostrados em conjunto. Em uma mesma taxa de aprendizagem, a escala de inserção do encomendação de acumulação de pré-imposição é maior do que a de um nível quantitativo do encomendação de posterior, que é um teste de experiência de pré-imposição de um encomendação sem necessidade de pré-calor.

## 技术(Stack)

- `torch`提供张量数学、自动微分(Autograd) 和 `nn.Module` infraestrutura
- Não uso`transformers`, não utilizar o peso do pre-treinamento, desde a operação básica para realizar este bloco.

## 实际生产模式 (patrões de produção em estado selvagem)

Três modos transformarão os blocos do material didático em realizações disponíveis.

**融合 QKV 投影（Fused QKV projection）。**Três níveis de linhação independente precisam de três iniciações internas, três matrizes multiplicadas, e uma grande quantidade de`3 * d_model`A linha de um nível de ligação precisa apenas de uma única inicialização para completar o mesmo trabalho, e, em seguida, ao longo do último eixo de separação de saída, a rota de integração em vários aceleradores é mais rápida, também em conformidade com a GPT-2、LLaMA e Mistral.

**注册因果掩码缓冲区（Registered causal mask buffer）。**掩码                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `register_buffer`Uma distribuição de natureza, cada vez que a distribuição de eventos se faz, não se faz distribuição de forma gradual.

**随机失活放两处，而非三处（Dropout in two places, not three）。**随机失活应放在注意软max 后 ([[Attenção随机失活]]) e MLP segundo 线性层后 ([[残差随机失活]]) 后 ([[残差随机失活]]) 后 ([[残差随机失活]]) 后 ([[残差随机失活]]) 后 ([[残差随机失活]]) 后 ([[残差随机失活]]) 后 ([[残差随机失活]]) 后 ([[残差随机失活]]) 后 ([[残差随机失活]]) 后 ([[残差随机失活]]) 后 ([[残差随机失活]]) 后 ([[残差差随机失活]]) 后 ([[残差差随机失活]]) 后]] 后 ([[残差随机失活]]) 后]] 后 ([[残差差差随机失活]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后]] 后

## 实际应用(Use It)

- O bloco do curso é totalmente modificado e pode ser inserido no GPT do curso 35.
- O primeiro plano de redução de recursos é o primeiro plano de redução de recursos, o segundo plano de redução de recursos é o primeiro plano de redução de recursos, o segundo plano de redução de recursos é o primeiro plano de redução de recursos, o segundo plano de redução de recursos é o primeiro plano de redução de recursos, o segundo plano de redução de recursos é o segundo plano de redução de recursos, o segundo plano de redução de recursos é o segundo plano de redução de recursos, o segundo plano de redução de recursos é o segundo plano de redução de recursos.
- Para transformar GELU em SiLU, obtemos a função de activação da série LLaMA; para transformar LayerNorm em forma de regeneração de raízes (RMSNorm), obtemos a regeneração da série LLaMA.

## 练习(Exercícios)

1. Para o bloco todos os linhas de nível adicionado`bias=False`标志──现代开放权重 LLM 的线性层不带偏置──测量 12 层、768 维模型能节省多少参数──
2. Usando a mão RMSNorm  substituir `nn.LayerNorm`,验证输出形形不变──
3. 添加标志, em`(B, T, T)`张量返回第一头的注意权重──绘上三角,确认软max 后其值为零──
4. 构建健全性检查:将 `(2, 16, 384)`张量以                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `H=6`输入两种变体,在权重初始化相同、随机失活设为零时,断言前向输出不同(例如 `not torch.allclose`)。

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 前置层归一化（Pre-LN） | “前置归一化（Pre norm）” | LayerNorm 位于残差分支内部、各子层之前；残差携带未归一化信号 |
| 后置层归一化（Post-LN） | “后置归一化（Post norm）” | LayerNorm 位于残差相加之后；2017 年论文采用、需要预热的方案 |
| 因果掩码（Causal mask） | “三角掩码（Triangle mask）” | 将注意力逻辑值（Logits）的上三角设为负无穷，使词元 i 无法读取 j 大于 i 时的词元 j |
| 融合 QKV（Fused QKV） | “组合投影（Combined projection）” | 一个宽度为 3D 的线性层替代三个宽度为 D 的线性层；一个内核、一次矩阵乘法 |
| 残差流（Residual stream） | “跳跃连接（Skip connection）” | 从上到下流经各块的未归一化张量，也是每个块添加更新的对象 |

## 延伸阅读(Ler mais)

- 阶段 7 第 02 课(从零实现自注意力): entender a matemática da atenção do bloco de baixo.
- 阶段 7 第 05 课(完整变压器): compreender o mesmo osso架的编码器-解码器版本──
- 阶段 10 第 04 课(预训微型 GPT): conhecimento do processo de treinamento do bloco de inserção
- 阶段 19 第 35 课(本路线): vai haver 12 blocos assim empilhados para GPT 模型。
