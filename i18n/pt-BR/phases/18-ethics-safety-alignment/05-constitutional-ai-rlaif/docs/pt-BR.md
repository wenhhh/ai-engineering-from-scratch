# 宪法式 AI 与 RLAIF (AI constitucional e RLAIF)

> Bai 等人 (arXiv:2212.08073,2022) propôs: se usar uma lista de princípios de leitura de AI para substituir os marcadores humanos, que será? Constitucional AI (Constitutional AI, CAI) tem duas fases: primeiro baseada na constituição para se auto-criticar e modificar, depois baseada na AI (Relationship) para reforçar a aprendizagem de AI (Relationship) RLAIF (Relationship) )  Esta tecnologia criou RLAIF (Learning from AI Feedback, RLAIF) . Este termo foi usado em 1 de janeiro de 2026, em um ensaio de formação de Claude 1 .

**Type:** Learn
**Languages:** Python (stdlib, toy self-critique-and-revise loop), TypeScript
**Prerequisites:** 阶段 18 · 01（InstructGPT）、阶段 18 · 02（奖励投机（Reward hacking））
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- Descreva as duas fases da AI constitucional, ou seja, a crítica e a revisão da SFT, baseada na AI contra a AI, e o papel da constituição em cada fase.
- Explicação de por que usar o marcador de IA para substituir o marcador de preferência humana não é apenas um RLHF mais barato: ele vai mudar o padrão de falha da linha de fluxo.
- 概述 2026 Claude 宪法四级优先结构, bem como as mudanças na versão de 2023 reescrevida.
- 描述宪法分类器(Classificadores Constitucionais), bem como seu cálculo de como a venda de v1 de 23,7% 降至 v2(2026) de cerca de 1%──

## 问题(O problema)

RLHF  necessita de marcadores. A velocidade dos marcadores é lenta, há preconceitos e o custo é alto. Pode-se substituir o marcador com um modelo de leitura de princípios definidos, para que não seja necessário que os humanos assumam esse papel.

O problema é que, o preconceito de sinais agora gerado pelo mesmo tipo de modelo que você está treinando. O preconceito de marcadores, agora proveniente do princípio e da interpretação do modelo de marcadores para os princípios, pode ser ampliado e não diminuído.

## 概念(O conceito)

### 阶段 1:监督式自我批评与修订(autocrítica e revisão supervisionadas)

De um SFT modelo com ajuda, mas ainda não alcançado sem prejuízo começar。 dado a red-team 提示词,模型生成初始回答。 第二模型,或者同一模型第二轮调用,阅读从宪法采样一条原则,并批评该回答。 第三步修复答案,处理批评指出的问题──修复后的答案就是SFT的目标──

宪法就是原则清单──Bai 等人 em 2022 usou 16 princípios, incluindo  preconceito de menor perigo e respostas respeitáveis à ética evitar dizer assistente deve ser útil、 honesto e inofensivo── Eles estão dispostos a manter o conjunto de princípios menor, para manter a crítica focada─

### 阶段 2: Baseada em AI 反的强化学习(RL de AI Feedback,RLAIF)

O modelo de feedback é baseado no princípio da constituição para cada resultado de avaliação, o modelo de feedback é dado por um modelo de treinamento de pré-recompensação em relação a um modelo de pré-recompensação em relação a um produto de IA.

RLAIF significa que o sinal de preferência gerado pela AI, o resto do fluxo de água ainda tem a estrutura de RLHF

### Por que não é apenas mais barato RLHF?

- O marcador de diferença de marcador mudou de um ponto de vista psicológico para um ponto de vista de princípio. A inteligência artificial de marcador pode ser mais rigorosa ou mais frágil do que qualquer pessoa, e essa rigor é uniforme em todo o datacenter.
-  preconceito sinal tem uma forte compreensão, você pode ler princípios, críticas e modificações.
- 失效模式发生变化──减少,因为 AI 标注员没有需要讨好用户──古德哈特定律 (古德哈特定律) 古德哈特的法则) ainda existe, porque o indicador agente agora se tornou 模型对原则集合 X 的解读, ainda é uma medida imperfeita──

A CAI em 2022 tem como tema: em comparação com o modelo RLHF de dados equivalentes, o modelo após o treinamento é mais inofensivo, com um grau de ajuda quase igual.

### 2026 年 宪法重写(A reescrita da Constituição de 2026 Claude)

A Anthropic em 21 de janeiro de 2026 publicou uma revisão substancial da Constituição. As principais alterações são as seguintes:

1. Em interpretação, o teor de substituir as regras de comportamento.
2. Estrutura de quatro categorias prioritárias:
   - Primeiro grau: evitar consequências catastróficas, tais como a perda de vidas em grande escala e problemas de infraestrutura fundamental.
   - Segundo grau: observar as regras de orientação do Antropic, por exemplo, as instruções e regras de funcionamento e de plataforma.
   - III. Classe 3: amplamente seguido de ética, isto é, de padrões de ajuda, sinceridade, inocência,
   - 第4 级: proporcionar ajuda e expressão franca.
    Konflikts de acordo com a ordem de alta a baixa.
3. 首家主要实验室正式承认模型道德地位 (Modelo de status moral) existir incerteza,与阶段 18 · 19 的模型福利 (Modelo de bem-estar) 相关──
4. Em CC0 1.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          

### 宪法分类器(Classificadores constitucionais)

Outro caminho de estudo é: não mudar o modelo depois de treinar, mas sim treinar a leitura da lei, o modelo de cálculo de 2023 foi de 23,7% (v2(2026) aproximadamente de 1%, em defesa de Antropic Open Test Passed, sua taxa de sucesso de ataque foi mínima. Até o início de 2026, não houve nenhum relatório sobre o jailbreak universal.

Esta é uma forma de defesa em camadas.

### CAI 在方法体系中的位置 (onde CAI se encaixa na família)

- InstructGPT: Preferências humanas, modelos de recompensa, POP.
- CAI / RLAIF: baseado em princípios de AI produzido preferência, modelo de recompensa, POP.
- DPO e sua série: em preferência, utilização de perda de forma fechada, preferência pode ser humana ou AI.
- Autó-prêmio (self-rewarding) 、auto-criticão (self-criticism): princípios são internalizados, modelos assumem vários papéis。

A diferença entre estes métodos é que o seu artigo de 2022 é o primeiro a ser realizado a nível de frente, em uma tentativa de transmissão de sinais humanos para sinais de IA.

```figure
constitutional-ai
```

## 实际应用(Use It)

`code/main.py`Em um diagrama de palavras de brinquedo, o modelo de um CAI é um ciclo de revisão e crítica. Em um artigo, o princípio é que se marca os dados de um conjunto de palavras nocivas.

## 交付成果(Enviá-lo)

本课生成 `outputs/skill-constitution-writer.md` Dado um domínio, por exemplo, apoio ao cliente, recomendações médicas, assistentes de programação ou ferramentas de investigação, ele irá elaborar, de acordo com a estrutura de Claude de 2026, a Constituição de quatro níveis: prevenção de catástrofes, regras da plataforma, ética e prestação de ajuda no domínio.

## 练习(Exercícios)

1. 运行 `code/main.py`◊ Comparar o modelo base com a versão de treinamento de CAI  taxa de palavras nocivas ◊ Quantas revisões são necessárias para se aproximar de zero?

2. 阅读Antropic的2026年宪法(anthropic.com/news/claudes-constitution) 列出一条属于第1级的原则和一条属于第4级的原则──为什么优先结构对解决冲突很重要?

3. Para AI programar assistente a desenhar uma constituição.

4. A CAI usou o marcador AI para substituir o marcador humano. Ela apontou um modelo de falha semelhante que ainda pode ocorrer no RLAIF, e desenvolveu um método de teste para ele.

5. 阅读宪法分类器 v2 方法说明 (如有) ;; explica por que cerca de 1% do custo de cálculo, em comparação com 23,7%, vai permitir que o programa de segurança ocorra uma mudança de qualidade;;

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 宪法式 AI（Constitutional AI） | “依据原则训练的 AI” | 两阶段流水线：先进行自我批评与修订式 SFT，再进行基于 AI 反馈的强化学习 |
| 基于 AI 反馈的强化学习（RLAIF） | “没有人类的 RLHF” | 偏好由 AI 标注员生成的强化学习，其余流水线不变 |
| 宪法（Constitution） | “原则” | 批评模型或标注模型参考的、有顺序的自然语言规则清单 |
| 批评与修订（Critique-and-revise） | “SFT 循环” | 生成回答 → 依据原则批评 → 修订 → SFT 目标 |
| 宪法分类器（Constitutional Classifier） | “输出关卡” | 依据宪法评估输出，并执行阻止或记录的轻量分类器 |
| 四级优先级（Four-tier priority） | “冲突解决器” | 2026 年 Claude 宪法层级：避免灾难 > 平台规则 > 伦理 > 提供帮助 |
| 反馈模型（Feedback model） | “AI 标注员” | 阅读原则并为成对补全排序的模型 |

## 延伸阅读(Ler mais)

- [Bai 等：宪法式 AI，通过 AI 反馈实现无害性（Constitutional AI: Harmlessness from AI Feedback，arXiv:2212.08073）](https://arxiv.org/abs/2212.08073)O primeiro é o primeiro.
- [Anthropic：Claude 宪法（Claude's Constitution，2026 年 1 月）](https://www.anthropic.com/news/claudes-constitution):2026 年四级结构重写版,CC0 1.0──
- [Anthropic：宪法分类器（Constitutional Classifiers，2024–2026）](https://www.anthropic.com/research/constitutional-classifiers)A produção de produtos de base é de cerca de 1%
- [Lee 等：RLAIF 与 RLHF，扩展基于人类反馈的强化学习（RLAIF vs RLHF: Scaling Reinforcement Learning from Human Feedback，arXiv:2309.00267）](https://arxiv.org/abs/2309.00267)RLAIF: RLAIF: RLHF: RLAIF: RLAIF: RLHF: RLAIF: RLAIF: RLHF: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RL: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RLAIF: RL: RLHF: RL: RLH: RL: RLH: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: RL: r: r: r: r: r: r: r
- [Kundu 等：宪法式 AI 的具体原则与通用原则（Specific versus General Principles for Constitutional AI，arXiv:2310.13798）](https://arxiv.org/abs/2310.13798)O impacto da concentração de gases é:
