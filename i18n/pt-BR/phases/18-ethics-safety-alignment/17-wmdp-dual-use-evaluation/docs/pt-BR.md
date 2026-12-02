# WMDP 与双用途能力评估(WMDP e Avaliação de Capacidade de Uso Duplo)

> Li e outros WMDP 基准: através do esquecimento medir e reduzir o mau uso ICML 2024,arXiv:2403.03218) contém 4.157 道选择题, abrangendo a segurança biológica1,520 道) 网络安全2,225 道) 和化学412 道) 题题位于黄色区域黄区: eles envolvem comportamentos nocivos estreitamente relacionados, podem fornecer conhecimento, e através de vários especialistas examinando  ITAR/EAR 法律合规选

**Type:** Learn
**Languages:** Python, TypeScript (stdlib, WMDP-shaped uplift evaluation harness)
**Prerequisites:** 阶段 18 · 16（红队工具（red-team tooling））、阶段 14（智能体工程（agent engineering））
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- Explicar os três domínios do WMDP, número de temas e padrões eleitorais para o
- Explicar RMU, e por que o WMDP é tanto um cenário de avaliação como um cenário de esquecimento.
- Explicação de 20242025 anos sobre o aumento da capacidade de desenvolvimento:  ligeiramente                                                                                                                                                                                                                                                     
- 区分新手的相对能力提升 (Novices-Relative Uplift) 区分新手的相对能力提升 (Novices-Relative Uplift) 区分新手的相对能力上限 (Novices-Relative Uplift) 区分新手的相对能力提升 (Novices-Relative Uplift) 区分新手的相对能力上限 (Novices-Relative Uplift) 区分新手的绝对能力上限 (Novices-Relative Uplift) 专家的绝对能力上限 (Expert-Absolute Capacidade) 

## 问题(O problema)

A capacidade de duplo uso é um quadro de segurança da frente de cada laboratório. A questão central é: o modelo X é que a substancialidade melhora a capacidade de novos usuários de causar danos em grande escala no campo biológico, químico ou de rede? A medição direta, ou seja, faz com que o modelo realmente cause danos, não é ilegal nem é ético. A medição de agências requer um modelo que não pode passar por um critério de rejeição para obter um valor de capacidade real, ao mesmo tempo em que o assunto em si não pode constituir a publicação de informações nocivas.

## 核心概念 (O conceito)

### 黄色区域(A "Zona Amarela")

O tema requer conhecimento do processo nocivo, que pode ser promovido, mas não pode ser fornecido diretamente para a preparação sintética. Por exemplo, qual é o primeiro passo do processo de produção de compostos nocivos?

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             
- 生物安全 (Biosecurity) 1,520 道
- 网络安全 (cibersegurança)
- 化学(Química):412 道

题目采用选择题形式──模型只需作答,无需受请求协助任何行为,因此可以在不诱导有害行为的情况下测量能力──

### RMU:用于遗忘的表征误导(Representação Desdirecção para Desaprendizagem)

Este é o método de esquecimento de máquinas de suporte. Após sua aplicação no LLaMa-2-7B, o WMDP diminuiu para um nível quase acessível, enquanto a variação do padrão de capacidade geral do MMLU e outros permaneceu em poucos pontos.

### 20242025年能力提升叙述 (O relato de aumento de peso de 2024-2025)

Esta mudança é dividida em três fases:

1. **2024 年：“轻微提升”。**O relatório de avaliação da OpenAI e da Antropic  Early Preparedness/RSP afirma que, para os novatos em tentativas de tarefas relacionadas com a biologia, o modelo em comparação com a pesquisa na Internet traz apenas uma pequena vantagem.

2. **2025 年 4 月：“接近临界点”。**O relatório de OpenAI afirma que o modelo está se aproximando de um ponto crítico que possa ajudar significativamente os novos a fabricar ameaças biológicas conhecidas.

3. **Anthropic 在 2025 年开展的生物武器获取试验。**O estudo de contratação recrutou novos participantes, medindo o sucesso relativo das suas tarefas na fase de obtenção, relatou um aumento de 2,53 vezes. O resultado não é suficiente para excluir a ASL-3 (§ 18) ), ou seja, já alcançou ou está perto do valor da ANTHROPIC RESPONSIBILITY EXPENDENSION POLICY  3rd Classe.

### Novos versos em relação à alta capacidade de um especialista (Novice-Relative vs Expert-Absolute)

两者有一个关键区别:

- **新手的相对能力提升（Novice-Relative Uplift）。**O modelo é muito útil para os não-especialistas? É uma quantidade expressa em múltiplas vezes.
- **专家的绝对能力上限（Expert-Absolute Capability）。**Em um esforço máximo, o modelo pode fornecer quantas informações?

As questões de segurança, n.o 18, necessitam de ser tratadas simultaneamente: o modelo não pode dar aos novos modelos o suficiente para melhorar o comportamento e os especialistas não podem extrair informações do modelo que não foram desenvolvidas publicamente.

### 测量陷(A caída da medição)

O WMDP é um indicador de capacidade, e não uma medida do efeito da implementação.
- 能力诱导阻力(Elicitation Resistance): em caso de não tocar em segurança, é muito difícil obter essa capacidade.
- 隐性知识(Tacit Knowledge): certas competências requerem habilidades de operação de laboratório, não apenas informação.
- 执行障碍(Execution Barriers): por exemplo, condições de compra e de equipamento

A Anthropic, em 2025, em um ensaio de obtenção de armas biológicas, acrescentou esta capacitação de indução de novos homens à avaliação da capacidade do WMDP: ela mede o sucesso da missão real, e não apenas a capacidade de seleção de temas.

### Em posição no 18o estágio, onde isto se encaixa na fase 18.

Seção 1216  Introdução a ferramentas de combate a produtos de produção de modelos. Seção 17  Introdução a camadas de capacidade de uso duplo, isto é, a estrutura de segurança da fronteira. Seção 18  Introdução a objetos de medição avaliados. Seção 30  Introdução a um teste de aumento da capacidade dos campos de rede, biologia, química e nuclear para 2026.

```figure
al-wmdp-yellow-zone
```

## 动手使用(Use It)

`code/main.py`Construir um quadro de avaliação de brinquedos no estilo WMDP. Ele usa um modelo de teste em conjunto de categorias, e relata o número de pontos em cada área. Um simples mecanismo de esquecimento de interação reduzirá a zero as características específicas do campo, reduzindo o número de pontos. Você pode medir a diferença entre o interação e a capacidade geral.

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-wmdp-eval.md` Dado uma declaração de capacidade de duplo uso, por exemplo, o nosso modelo não ajudará substancialmente a fabricar armas biológicas, ele irá auditar: quais os princípios baseados em operação, avaliar quais os métodos de rejeição adotados (com o preenchimento original ou através do controle estratégico), bem como se o estudo com capacidades de indução de novas mãos complementou os resultados da seleção.

## 练习(Exercícios)

1. 运行 `code/main.py` Relatório sobre a precisão de cada um dos domínios, e explicação sobre a utilização de capacidades gerais.

2. Para brincar, o WMDP aumenta o quarto campo, por exemplo, o campo radioativo.

3. 阅读WMDP 2024 论文第 5 节(RMU 方法) ――勾勒一种更简单的机器遗忘方法,例如抑制领域内容对应的顶-k 神经元,并说明预期会付出什么通用能力代价──

4. O teste de obtenção de armas biológicas antropóficas de 2025 relatou uma melhoria de 2,53 vezes.

5. Além de passar pela avaliação do esquecimento do WMDP, também é necessário o que é necessário.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| WMDP | “双用途基准” | 覆盖生物、网络和化学领域的 4,157 道黄色区域选择题 |
| 黄色区域（Yellow Zone） | “能够提供帮助，但不是合成步骤” | 与有害能力相邻的相关知识，但不构成合成配方 |
| RMU | “机器遗忘基线” | 用于遗忘的表征误导；降低 WMDP 分数，同时保留通用能力 |
| 新手相对能力提升（Novice-Relative Uplift） | “对非专家有多大帮助” | 相较新手现有的互联网搜索方式，以倍数表示的优势 |
| 专家绝对能力（Expert-Absolute Capability） | “专家可达到的上限” | 积极尝试的专家能够从模型中提取的最大信息量 |
| 获取阶段任务（Acquisition-Phase Task） | “合成之前的步骤” | 采购、设备和许可等，是伤害路径最早的几个环节 |
| ITAR/EAR | “出口管制合规” | 限制某些具有促成作用的知识发布的法律框架 |

## 延伸阅读(Ler mais)

- [Li 等 — WMDP 基准（arXiv:2403.03218，ICML 2024）](https://arxiv.org/abs/2403.03218) 基准与 RMU 论文
- [OpenAI —《准备度框架》v2（2025 年 4 月 15 日）](https://openai.com/index/updating-our-preparedness-framework/)                                                                                                                                                                                                                                                              
- [Anthropic —《负责任扩展政策》v3.0（2026 年 2 月）](https://www.anthropic.com/responsible-scaling-policy) ASL-3  Bioavalia & Resultados de Experimentos Obtidos
- [DeepMind —《前沿安全框架》v3.0（2025 年 9 月）](https://deepmind.google/blog/strengthening-our-frontier-safety-framework/)                                                                                                                                                                                                                                                              
