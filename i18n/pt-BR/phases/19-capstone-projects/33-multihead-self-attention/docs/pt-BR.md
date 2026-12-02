# 多头自注意力 ((Multi-Head Self-Attention)

> Uma projeção linear, três visões, H, um mistério, um conceito, é o bloco de atenção do modelo.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 04 的课程、阶段 07 的 Transformer 课程、本阶段第 30 至 32 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)
- Utilize um nível linear para realizar a pesquisa em massa / chave / valor (query / key / value) projeção,并拆分为H 个头――
- Utilize correct de regeneração e tratamento de tipo de dados, calculação de concentração de pontos e concentração de atenção (escalada de atenção de produto)
- Mascaras Causal), para evitar que qualquer posição esteja preocupada com a posição futura.
- Chequear o peso de atenção de cada entrada fixa, analisar cada cabeça
- Em tarefas de brinquedo, treinar pequenos blocos de atenção, observar como as perdas caem quando as cabeças se formam.

```figure
cap-multihead-attention
```

## 总体框架(O quadro)

Atenção) faz com que o expressão de um termo seja capaz de extrair informações de outros termos da mesma sequência.

O modo de implementação de alta eficiência é usar um de `D`投影到  Projeção até`3 * D`O resultado será cortado em três visões, reformulado em H 个大小平均为 `D // H`As operações de massa e volume são executadas em massa, de modo que cada cabeça pode funcionar em acelerador.

Esta aula construiu este bloco, e juntou o seu código, fazendo com que o mesmo código possa ser usado como um modelo de linguagem apenas para decodificadores.

## 形状契约(O contrato de forma)

输入为 `(B, T, D)`, para a exportação`(B, T, D)`Mas não é o que se passa.`(T, T)`Ou pode ser propagada até esta forma.`(B, H, T, d_head)`, entre os `d_head = D // H`O que é que é?`D % H == 0`- Não.

```mermaid
flowchart LR
    A["(B, T, D) 输入"] --> B[线性层 D -> 3D]
    B --> C["拆分为 Q、K、V"]
    C --> D["重塑为 (B, H, T, d_head)"]
    D --> E["scores = Q @ K.T / sqrt(d_head)"]
    E --> F[应用因果掩码]
    F --> G[沿键维度执行 softmax]
    G --> H["context = weights @ V"]
    H --> I["重塑为 (B, T, D)"]
    I --> J[输出线性层 D -> D]
    J --> K["(B, T, D) 输出"]
```

两个线性层 (QKV 投影和输出投影) é o único parâmetro do bloco em que se encontra o 掩码、softmax、矩阵乘法和形重塑均不含参数──

## QKV 拆分(A divisão QKV)

朴素实现有三个独立线性层,分别对应 Q、K、V──高效实现只使用一个输出 `3 * D`个特征的层,再分分结果――二者在数学上等价,因为分别与三的等价.`(D, D)`O peso da matriz é igual a um dos seus componentes.`(3D, D)`O peso da linha de frente.

A versão de alta eficiência é mais rápida, porque o acelerador só inicia uma vez a matriz multiplicada, em vez de três vezes. Também é mais fácil inicializar, porque três matrizes estão localizadas no mesmo parâmetro de quantidade, podendo inicializar juntas.

## 多头形重塑 (a cabeça se remodela)

拆分后, Q、K、V forma média `(B, T, D)`◊ Para transformá-los em problemas de atenção, primeiro reformula-los para `(B, T, H, d_head)`, re-transferido para`(B, H, T, d_head)` A dimensão do volume é próxima da dimensão do lote, por isso a PyTorch vai dar atenção cada vez mais à dimensão do volume.`B * H`个独立实例的批量操作――

D_head 维度保持在最后,使分数矩阵乘法 `Q @ K.transpose(-2, -1)` Ao longo dela, encolhe-se e se forma.`(B, H, T, T)`De cada um dos seus pontos de atenção.

## 缩放(Escalação)

 分数在 softmax 之前除以 `sqrt(d_head)`Se não se acumular,`d_head`增大,将软max 推进一个元素占占占据几乎全部概率质量、其他元素极小的状态──此时梯度很小,学习停滞──除以`sqrt(d_head)`Pode fazer diferença entre os diferentes tamanhos de divisões.

## 因果掩码 (a máscara causal)

仅解码器语言模型预测 下一词元时, apenas pode ser condicionado ao passado informação为条件――掩码强制实现这一点――`(T, T)`Por vezes, cada elemento da linha de divisão é substituído por negativo infinito.

```mermaid
sequenceDiagram
    participant Q
    participant K
    participant Scores
    participant Mask
    participant Softmax
    participant V
    Q->>Scores: Q @ K.T (B, H, T, T)
    Scores->>Scores: 除以 sqrt(d_head)
    Mask->>Scores: 将上三角设为 -inf
    Scores->>Softmax: 逐行沿键维度执行 softmax
    Softmax->>V: weights @ V -> (B, H, T, d_head)
```

 Construção  Buscador  Buscador  Buscador  Buscador  Buscador  Buscador  Buscador  Buscador  Buscador  Buscador  Buscador  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Buffer  Bu  Bu       Bu      Bu      Bu        Bu        Bu        Bu        Bu           Bu             Bu                                                                                                                                                                              `(T, T)`Área:

## 输出投影 (a projeção de saída)

 get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to get to you`(B, H, T, d_head)`后,先转置回 `(B, T, H, d_head)`, re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re`(B, T, D)`, Última aplicação`(D, D)`线性投影──输出投影让模型混合各头的信息──没有它,H个头只能通过后层重组,给这个块施加了人为限制──

## Atenção peso de inspecção)

本课在前向传播中提供 `return_weights=True`Logo após a entrada em funcionamento, o bloco é removido para fora e retornará em forma de`(B, H, T, T)`O mapa de calor é um mapa de peso de cada cabeça, que mostra o resultado da estrutura e das posições de concentração.

Em modelos de treinamento, diferentes cabeças vão aprender diferentes modos: alguns preocupam-se com o próximo, alguns preocupam-se com o início da sequência, alguns quase uniformemente distribuem a atenção.

## 训练演示 (a demonstração de treinamento)

`main.py`A demonstração de baixo vai conectar o bloco de atenção ao modelo de micro tipo de linguagem (LM head), em repetida tarefa, em que cada linha da entrada é uma ID aleatória em uma repetida duração de tempo. O objetivo é o resultado de uma entrada de um usuário, de modo que o modelo deve aprender a fazer a mesma coisa.`log(64) ~ 4.16`) reduzir até muito abaixo de `1.0`- Não.

O objetivo da apresentação não é treinar modelos práticos, mas sim confirmar a graduação que pode passar por cada parte do bloco, e cada cabeça pode aprender o conteúdo em questões evidentes para responder.

## 本课不涉及的内容(O que esta lição não faz)

本课不添加前块 (→ "Feed-forward block") ―― 真实模型的变压器层在注意力后接一个两层多层感知机 (→ "MLP")),两部分各有残差连接 (→ "Residual connection") 和层归归归化 (→ "Layer norm")── 下一课加入这些组件──

O que é um bloco de construção que pode ser transformado em um bloco de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros de quadros

Este curso não realiza o cálculo do valor de cache de KV (KV cache) ⋅ em pré-evento de divulgação entre o cálculo de KV e KV (KV cache) ⋅ é um método de optimização do código de descodificação autoregressiva (Authoregressive decoding).

## 如何阅读代码(Como ler o código)

`main.py` definição `MultiHeadSelfAttention` Esta classe contém duas camadas lineares e uma zona de cacheamento registrada.`code/tests/test_attention.py`O teste central fixa a forma, a causa, a suavidade, a qualidade, a diferença entre a natureza e a gradiência.

运行演示, então vai `n_heads`De 4 增至 8                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `d_model=32`, portanto `d_head=4`), observar as alterações do calor.
