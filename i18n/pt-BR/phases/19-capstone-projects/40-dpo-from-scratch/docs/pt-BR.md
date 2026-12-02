# 综合实践第 40 课:从零实现直接偏好优化(Capstone Lesson 40: Direct Preference Optimization from Scratch)

>  奖励模型 (Reward Model) 与PPO 构成经典的人类反强化学习 (RLHF) 技术──直接偏好优化 (Direct Preference Optimization,DPO) 将其合并为单个监督损失,直接依赖于偏好对适应策略──本课从奖励差等式推导DPO 损失,交付可工作的参考模型和策略模型,计算与词词对数概率,并用包含优选拒绝全的偏好具训练微型变压器──测试损失的数学与梯度方向,让你确认实现与论文一致.

**Type:** Build
**Languages:** Python (torch, numpy)
**Prerequisites:** 阶段 19 第 30–37 课（NLP LLM 路线：分词器、嵌入表、注意力块、Transformer 主体、预训练循环、检查点保存、生成、困惑度）
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- O DPO                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           
- 构建参考模型 (construir modelo de referência) 与策略模型 (construir modelo de referência) 策略模型 (construir modelo de política) 结参考、训练策略──
- Em dois modelos, os números são de um modo muito diferente.
- - Não .`(prompt, chosen, rejected)`O grupo de treinamento estratégica observa a probabilidade de aumento da probabilidade de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa de recusa.
- E-perdidas matemáticas, símbolos de gradiente e testes fixos de referência invariable.

## 问题(O problema)

Você tem um modelo SFT, que segue instruções, mas a saída é diferente: alguns complementos estão claros, alguns estão redundantes ou errados. Você também tem pequenas preferências para os conjuntos de dados:

O programa RLHF clássico é de duas fases: primeiro, o modelo de recompensa de treinamento preferencial, reutilizar estratégias de otimização de proximidade (PPO) para a estratégia de otimização de recompensa.

O DPO utiliza duas fases de substituição de uma única perda de supervisão, o modelo de recompensa não existe de forma aparente.

## 概念(O conceito)

De Bradley-Terry 模型出发──给定提示词 `x`E dois complementos`y_w`(优选)`y_l`( rejeitar), humanos preferência `y_w`概率为:

```math
P(y_w > y_l \mid x) = \sigma\big( r(x, y_w) - r(x, y_l) \big)
```

Entre eles `r`É uma função de recompensa potencial.`r`, estratégias de re-treinamento `pi`, em KL                                                                                                                                                                                                                                                              `r`- Não .

```math
\max_{\pi} \; \mathbb{E}_{x, y \sim \pi} \big[ r(x, y) \big] - \beta \, \mathrm{KL}(\pi \,\|\, \pi_{\text{ref}})
```

O DPO 推导                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `pi*` existência `r`Expressão de forma fechada:

```math
\pi^*(y \mid x) = \frac{1}{Z(x)} \, \pi_{\text{ref}}(y \mid x) \exp\!\left( \frac{r(x, y)}{\beta} \right)
```

Organizar e pedir`r`- Não .

```math
r(x, y) = \beta \big( \log \pi^*(y \mid x) - \log \pi_{\text{ref}}(y \mid x) \big) + \beta \log Z(x)
```

`log Z(x)`项对 `y_w`和 `y_l`É assim que depende.`x`, e não `y`), portanto, calcular preferência diferença

```math
\begin{aligned}
r(x, y_w) - r(x, y_l) = \beta \big( &\log \pi_\theta(y_w \mid x) - \log \pi_{\text{ref}}(y_w \mid x) \\
&- \log \pi_\theta(y_l \mid x) + \log \pi_{\text{ref}}(y_l \mid x) \big)
\end{aligned}
```

代入 Bradley-Terry's sigmoid,对偏好对取负对数似然 (probabilidade de registro negativo):

```math
\begin{aligned}
L_{\text{DPO}}(\theta) = -\mathbb{E}_{(x, y_w, y_l)} \Big[
  \log \sigma\big( \beta \big( &\log \pi_\theta(y_w \mid x) - \log \pi_{\text{ref}}(y_w \mid x) \\
  &- \log \pi_\theta(y_l \mid x) + \log \pi_{\text{ref}}(y_l \mid x) \big) \big)
\Big]
\end{aligned}
```

É assim que cada amostra calcula uma quantidade de quatro probabilidades numéricas, reaplicando-a em sigmoides.

```mermaid
flowchart LR
  Triple[(x, y_w, y_l)] --> Pol[策略<br/>pi_theta]
  Triple --> Ref[参考<br/>pi_ref，冻结]
  Pol --> LWP[log pi_theta y_w]
  Pol --> LLP[log pi_theta y_l]
  Ref --> LWR[log pi_ref y_w]
  Ref --> LLR[log pi_ref y_l]
  LWP --> Diff[beta * 对数比之差]
  LLP --> Diff
  LWR --> Diff
  LLR --> Diff
  Diff --> Sig[sigmoid]
  Sig --> NLL[- log sigmoid]
```

## 梯度符号(O Signo do Gradiente)

Antes de qualquer treino , pode-se fazer um teste de saúde útil .`log pi_theta(y_w | x)`求梯度:

```math
\frac{\partial L_{\text{DPO}}}{\partial \log \pi_\theta(y_w \mid x)} = -\beta \big(1 - \sigma(z)\big)
```

Entre eles `z`É sigmoid de entrada.`z`, que significa que a estratégia de aumento da probabilidade de contra-ataque de um número completo reduzirá a perda.`log pi_theta(y_l | x)`A tendência é positiva: aumento da probabilidade de rejeição para a probabilidade de número aumentará a perda.

## O número de dados

Esta aula oferece 12 grupos preferenciais, cada um para`(prompt, chosen, rejected)`                                                                                                                                                                                                                                                                                                                                             

具刻意保持很小──在生产中 DPO使用数万对数据; aqui o foco é a perda matemática e o ciclo de execução em conjunto de dados de micro-tipo, e a diferença de probabilidade entre opções e opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções de opções

## 参考不变性(Invariância de referência)

O DPO                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

- Referência para os parâmetros de
- Referência à probabilidade numérica em cada rodada.
- 策略从与参考相同权重开始──(最优 `theta`É referência a mais aprendido de atualizações; será estratégia inicial para a referência duplo, é definido claramente de ponto de partida.

实现通过以下方式保证:

- Antes de se transmitir, será referente`torch.no_grad()`- Não.
- Para todas as configurações de parâmetros de referência`requires_grad=False`- Não.
- 构建参考后,通过 `policy.load_state_dict(reference.state_dict())`构建策略──

```figure
cap-dpo-preference
```

## Arquitetura

```mermaid
flowchart TD
  P[(偏好三元组)] --> Tok[InstructionTokenizer]
  Tok --> DS[PreferenceDataset]
  DS --> DL[DataLoader<br/>逐行解码]
  DL --> Pol[策略 TinyGPT]
  DL --> Ref[参考 TinyGPT<br/>冻结]
  Pol --> LP[优选与拒选的 log pi]
  Ref --> LR[优选与拒选的 log pi_ref]
  LP --> Loss[DPO 损失<br/>sigmoid * 对数比之差]
  LR --> Loss
  Loss --> Bwd[反向传播]
  Bwd --> Opt[Adam 优化器]
```

模型与第39 课的TinyGPT相似:仅解码器、因果、字节分词器──参考与策略共享架构; training time strategy weight weight deviation from reference, while reference keep fixed──

## Você vai construir o que você vai construir)

实现包含一个 `main.py`E testei.

1. `InstructionTokenizer`:带 `INST`Com`RESP`特殊词元的字节分词器, é igual ao número 39 do curso.
2. `TinyGPT`O transformador, com a mesma configuração que o curso 39, ainda que salte o curso 39, este curso continua independente.
3. `make_preferences`- Não .`(prompt, chosen, rejected)`Três grupos.
4. `sequence_log_prob`: given defin model、提示词前和补全,返回补全部分下一词元对数概率之和,不计提示词位置──
5. `dpo_loss`Receber quatro probabilidades de números e`beta`, retorno de cada amostra, quantidade de perdas, bem como diferença de recompensa oculta para o日志
6. `train_dpo`O ciclo de rotina, em estratégia e referência, calcula a probabilidade de opção e a probabilidade de opção em número, aplicação de perda, execução de Adam 更新。
7. `evaluate_margins`O valor da taxa de juro de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor
8. `run_demo`através de um pequeno número de treinamentos pré-caloros, construção de referências e estratégias, replicação de peso, treinamento de trinta passos, impressão gradual de perda e intervalo, sucesso em zero saída,

## Por que o DPO é eficaz (Por que o DPO funciona)

Em Bradley-Terry  preferência modelo, além de recompensa parametrizada diferença, DPO e RLHF em matemática igual preço `r(x, y) = beta * (log pi(y|x) - log pi_ref(y|x))`Pode ser preferencialmente reconhecido, mas permita a diferença de um sobre `x`A função, que a função irá pagar em demanda diferença.`pi`Comparado`pi_ref`A taxa de desvio de qualquer ponto aumenta em proporção ao número, sigmoide, com o seu aumento, e diminui a sua taxa de desvio quando a estratégia se desvia muito longe.

## 拓展目标(Street metas)

- Por causa da probabilidade de número e da redução da longitude, a normalização da comprimento é uma forma de preconceito de DPO, o modelo prefere a redução da probabilidade de número, pois a sua probabilidade de número é maior em um sentido absoluto.
- 添加 IPO 损失变体:                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    `(z - 1)^2`替换 sigmoid 加 log,比较具上的收──
- 添加标签平滑(Líquido de rótulo) Parâmetros, entre o valor médio e o valor médio de 0,5 
- Usar modelos mais pequenos e mais baratos para substituir referência, adotar conhecimento

实现提供损失、参考不变性和训练循环──matemática é o núcleo do curso, o código torna a matemática concreta.
