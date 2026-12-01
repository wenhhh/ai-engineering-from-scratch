# 将指示遵循作为对齐信号 (Instrução-Segui-como sinal de alinhamento)

>                                                                                                                                                                                                                                                               

**Type:** Learn
**Languages:** Python (stdlib, toy three-stage pipeline), TypeScript
**Prerequisites:** 阶段 10 · 06（监督微调（SFT））、阶段 10 · 07（人类反馈强化学习（RLHF））、阶段 10 · 08（直接偏好优化（DPO））
**Time:** ~45 分钟

## Objectivos de aprendizagem)

- Explicar as três fases do fluxo de água do InstrutorGPT, bem como a função de perda de uso de cada fase:
- Explicação de por que o modelo 1.3B de instruções de micro-modulamento não foi tratado em 175B GPT-3
- Explicar o terceiro estágio do KL 惩罚在防范什么, bem como o motivo pelo qual o seu removimento irá tornar o modelo degradado para procurar comportamento (Mode-seeking behavior) 
- 描述对齐税 (tax de alinhamento), bem como o método PPO-ptx utilizado por Ouyang para aliviar o imposto.

## 问题(O problema)

预训语言模型会补充全文,而不是回答问题──向GPT-3 提出编写一个反转列表的Python 函数,你常常会得到另一个提示词(Prompt), pois a maior parte do conteúdo da distribuição do treinamento é posteriormente seguido de mais páginas de texto── o modelo completou sua tarefa, mas essa tarefa em si não se opõe──

Os laboratórios de estudos intensivos sobre este problema usam as preferências humanas (preferências humanas) como indicador de solução do problema. O avaliador vê dois resultados completos e escolhe um melhor, o modelo de recompensa é o julgamento do avaliador.

## 概念(O conceito)

### 阶段 1:监督微调(A regulação supervisionada,SFT)

收集提示词与回答对, a resposta deve ser o que um bom-intencionado escreveu.

A mudança que a SFT traz é: o modelo agora responde a uma pergunta, e não continua a escrever. Não oferece que, quando muitas respostas parecem razoáveis, o avaliador prefere o sinal de qual resposta.

### 阶段 2: modelo de recompensa (RM)

 para cada palavra de sugestão, de SFT 模型中采样 K 个补全结果, por marcadores para classificar-los.`y_w`- Não .`y_l`O melhor correlação é o seguinte:

```math
L_{\text{RM}} = -\log \sigma\big(r(x, y_w) - r(x, y_l)\big)
```

É o caso de Bradley-Terry, que é um modelo de recompensa geralmente iniciado por SFT, em vez de um modelo de LM.

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             

### 阶段 3:带 KL 惩罚的 PPO(PPO com uma penalidade KL)

定义以下目标函数:

```math
J(\pi) = \mathbb{E}_{x \sim D,\, y \sim \pi(\cdot \mid x)} \big[ r(x, y) \big] - \beta \, \mathrm{KL}\big(\pi(\cdot \mid x) \,\|\, \pi_{\text{SFT}}(\cdot \mid x)\big)
```

Utilize PPO maximizar esse objetivo.`pi`偏离SFT 策略过远──没有这个项,优化器就会找到对抗样本 (exemplos adversários): Estas filamentas são muito marcadas no modelo de recompensa, porque o modelo de recompensa nunca as viu, e não porque os humanos realmente as preferem──

- Não .`beta`É o superparâmetro mais importante do RLHF.

### 对齐税 (Taxa de alinhamento)

经过RLHF 后, o modelo mais se submeteu às preferências humanas, mas em estándares基准测试 (BENCHMARK)SQUAD、HellaSwag 和 DROP apareceu uma degradação de desempenho.

```math
J_{\text{ptx}}(\pi) = J(\pi) + \gamma \, \mathbb{E}_{x \sim D_{\text{pretrain}}} \big[ \log \pi(x) \big]
```

O PPO-ptx tornou-se uma prática padrão.

### 结果(O resultado)

Em cerca de 70% dos casos, os marcadores preferem 1.3B de InstructGPT ((SFT + RM + PPO-ptx), em vez de 175B de base GPT-3── para o fluxo de produção, esta diferença também aumentará.

1. A capacidade é de diferentes dimensões. A capacidade de 175B é maior, a capacidade de 1.3B é maior, enquanto a preferência do marcador é maior.
2. 能力下限由基础模型决定── Você não pode passar RLHF 让基础模型知道它从未见过的事实──

### Por que é que é o ponto de referência para a Fase 18?

Cada crítica no curso seguinte, é dirigida a uma parte desta linha de fluxo de água, incluindo o incentivo para lançar um ataque de preferência direta, o DPO, o terceiro curso, a ciência, a ciência e a ciência, o quarto curso, a AI constitucional, o CAI, o quinto curso, o potencial de inteligência, os agentes de sono, o sétimo curso, e a falsa forma de fazer uma falsa linha de alinhamento, o nono curso, o incentivo para lançar um ataque de 2o período, o DPO, o terceiro período, o CAI, o marcador humano, o marcador humano, o marcador que fornece um sinal de partilha, o marcador que fornece uma estratégia de partilha, o marcador que pode contornar completamente estas três fases.

```figure
al-instruct-pipeline
```

## 实际应用(Use It)

`code/main.py`Use toy preference data simula these three stages。 base estratégia é equivalente a uma moeda em movimento {A, B, C} em cima com um prejuízo em posição.  1 ̊ SFT em fase 1 ̊ SFT em 200 ̊ 提示词  2 ̊ SFT em fase 2 ̊ SFT em fase 2 ̊ SFT em fase 3 ̊ SFT em fase 3 ̊ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ SFT em fase 3′ S S S SFT em fase 3′ SFT em fase 3′ S S SFT em fase 3′ S SFT em fase 3′ S S S S S S S S SFT em fase 3′ S S S S S S S S S SFT em fase 3′ S S S S S S S S S S S S S S S S S S S S S S S S S S S S SFT em fase

需要观察的内容:

- Comparar`beta = 0.1`Com`beta = 0.0`时的奖励轨迹──
- Observação$\mathrm{KL}(\pi \Vert \pi_{\text{SFT}})$随训练步数的变化──
- Comparar a distribuição final de movimentos com a preferência dos marcadores.

## 交付成果(Enviá-lo)

本课生成 `outputs/skill-instructgpt-explainer.md` Dado RLHF 流水线描述或论文摘要, ele irá identificar quais dos três estágios são modificados  cada estágio utiliza o que a função de perda, bem como se existe um KL 惩罚或等效的正则化项 (Regularizador) 

## 练习(Exercícios)

1. 运行 `code/main.py`- Configuração.`beta = 0.0`, relatório executar 200 vezes PPO 更新后的动作分布──用一段话解释寻模行为──

2. Modificar o modelo de recompensa, para que ele exista uma paragem de +0,5 para a ação B, para simulação de falhas de recompensa.`beta = 0.1`运行 PPO──KL 惩罚能否阻止策略利用这个偏置? 当 `beta`Por quanto tempo essa utilização começou a aparecer?

3. 阅读 Ouyang 等人的论文(arXiv:2203.02155)图 1──分别运行 1、5、20、100次 PPO 更新,并相对 SFT 模型测量偏好,复现标注员偏好曲线──

4. 论文第 4.3 节报告,1.3B's InstructGPT em cerca de 70% das circunstâncias venceu 175B's GPT-3── por que a porcentagem de vitória nas palavras de produção oculta, será maior que as palavras de produção que o marcador próprio escreveu?

5. Em dados de preferência, será substituído o PPO                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 监督微调（SFT） | “指令微调” | 第 1 阶段：在提示词与回答对上使用交叉熵进行微调 |
| 奖励模型（Reward model） | “RM” | 以（提示词，回答）为输入的标量回归器，在成对标签上使用 Bradley-Terry 损失训练 |
| Bradley-Terry | “成对偏好损失” | $-\log \sigma(r_w - r_l)$；将成对排序转化为二分类 |
| KL 惩罚（KL penalty） | “正则化项” | `beta * KL(pi \|\| pi_SFT)`，使强化学习策略保持在 SFT 锚点附近 |
| PPO-ptx | “混入预训练的 PPO” | 将一部分预训练对数似然加入 PPO 目标，以抵消对齐税 |
| 对齐税（Alignment tax） | “RLHF 性能退化” | RLHF 之后，在非 RLHF 目标的标准基准测试上出现的性能下降 |
| 标注员偏好（Labeler preference） | “真实值” | 人类排序的样本；奖励模型是它的统计代理，而不是“人类价值观”的统计代理 |

## 延伸阅读(Ler mais)

- [Ouyang 等：通过人类反馈训练语言模型遵循指令（Training language models to follow instructions with human feedback，arXiv:2203.02155）](https://arxiv.org/abs/2203.02155)InstruGPT 论文,是后续所有RLHF 流水线的基础──
- [Stiennon 等：从人类反馈中学习摘要生成（Learning to summarize from human feedback，arXiv:2009.01325）](https://arxiv.org/abs/2009.01325)O RLHF será utilizado para a investigação pioneira gerada por resumos.
- [Christiano 等：从人类偏好中进行深度强化学习（Deep reinforcement learning from human preferences，arXiv:1706.03741）](https://arxiv.org/abs/1706.03741)Descrição formal do aprendizado de força baseado em preferências.
- [Bai 等：使用 RLHF 训练有帮助且无害的助手（Training a Helpful and Harmless Assistant with RLHF，arXiv:2204.05862）](https://arxiv.org/abs/2204.05862)A partir de hoje, a indústria de energia é uma das principais empresas de energia.
