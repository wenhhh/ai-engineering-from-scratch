# 心智理論与涌现协调 (Teoria da Mente e Coordenação Emergente)

> Li 等人(arXiv:2310.10701) demonstrou,协作式文字游戏中的 LLM 智能体会表现出**涌现的高阶心智理论（Theory of Mind，ToM）**, isto é, a raciocínio de outro intelectual sobre a crença de um terceiro intelectual, mas devido a problemas de gestão e ilusão acima, falhou no planejamento de longo prazo.**只有**A formação de um Mestrado em Direção de Pós-Graduação (M.L.M.) de baixa capacidade só se manifesta em falsos surtos.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 07 心智社会与辩论（Society of Mind and Debate）, Phase 16 · 17 生成式智能体（Generative Agents）
**Time:** ~75 分钟

## 问题(Problema)

O multi-inteligente coordenação parece estranho: os inteligentes se dividem em diferentes grupos, prejudgam o comportamento um do outro, evitam repetir o trabalho.

Riedl em 2025 descoberta mais rigorosa: sob condições de controle, apenas o intuito de inteligência**其他智能体的心智**(ToM), coordenação apenas surge. Não há nenhuma informação, mesmo que um modelo forte seja demonstrado, o modo de coordenação também não pode ser suportado por um controlo estatístico.

Este curso irá considerar o TOM como uma capacidade específica, ou seja, pensar sobre crenças, construir um TOM minimizado percepção inteligente, e medir a diferença entre a coordenação real e a embalagem de sugestões.

## 概念(Concept)

### ToM 的含义(O que significa ToM)

发展心理学:3 岁儿童认为任何人的内心世界都与自己一样――5 岁儿童理解别人有不同的信仰──7 岁儿童会推论关于信仰的信念──她认为我觉得球在杯子下面)──这些分别是零阶段、一阶段和二阶段 ToM──

Para o LLM 智能体, o número de fases do TOM é de:

- **零阶（Zeroth-order）：**Não há modelos de outros. O corpo inteligente só se baseia em suas próprias observações.
- **一阶（First-order）：**O corpo inteligente é o modelo de construção de crenças de cada outro.
- **二阶（Second-order）：**O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?

Li 等人 descobriu em 2023 que o LLM 智能体会在协作游戏中涌现一阶和二阶 ToM, mas seu desempenho com o aumento da tarefa e a descida da comunicação não é confiável.

### Sally-Anne 测试简介(O teste Sally-Anne, em breve)

O teste de crença errada proposto em 1985: Sally Coloca uma bola em uma caixa A 后离开。Anne vai transferir a bola para a caixa B。 Sally Volá depois irá procurar onde?

O LLM da GPT-4 时代 能通过直白表述的Sally-Anne类测试――当故事长时间,场景多次变化或问题以间接方式表达时,它们会失败――这是2026年生产级 LLM 中 ToM 的实际情况――

### Riedl 的协调测量 (medida de coordenação da Riedl)

Riedl(arXiv:2510.05174) construiu testes de tamanho do grupo:N 个智能体、一个协作目标、多种提示条件──测量内容包括:

1. **身份关联分化（Identity-linked differentiation）。**O corpo inteligente é um corpo que se forma com o tempo?
2. **目标导向互补（Goal-directed complementarity）。**智能体的行动是否互补 (Executivar diferentes tarefas),而不是重复?
3. **高阶协同效应（Higher-order synergy）。** Se os grupos de estatística conseguiram resultados que qualquer subconjunto não pode alcançar.

Resultado: somente sob condições de TOM , esses três indicadores só produzem todos sinais superiores à linha de base. Sem TOM , o indicador do modelo de capacidade média está próximo ao nível de arbitrariedade.

### 协调假象 (a ilusão de coordenação)

Se não houver controlo estatístico, a coordenação das surgências em demonstração reflete-se geralmente:

- A coordenação será feita com o objetivo de coordinar o processo de coordenação.
- 观察者偏差 (também conhecido como "observador de preferência")
- O registro de sucesso dos eventos.

O sistema de produção, sem sinais de medição, deve ser considerado como uma forma de comercialização.

### O melhor é o "TOM" (A minimal ToM-consciente agent)

结构:

```
智能体状态：
  own_beliefs:    {智能体相信的事实}
  other_models:   {other_agent_id -> {beliefs_the_agent_attributes_to_them}}
  actions_last_N: [其他智能体的行动历史]

观察更新：
  - 根据直接观察更新 own_beliefs
  - 根据对方的行动与先前信念更新 other_models[agent_id]

行动选择：
  - 枚举候选行动
  - 对每个候选，根据所建模的信念，预测其他各智能体下一步会做什么
  - 在这些预测下，选择使联合结果最大化的行动
```

`other_models`属性就是 ToM 状态──一阶 ToM 只有保留一层──二阶增加 `other_models[i][other_models_of_j]`, é que eu acho que o corpo inteligente eu vejo como a crença do corpo inteligente j.

### 长程任务为何造成损害 (por que o longo horizonte dói)

Li 等人 registrou o seguinte fenômeno: acima abaixo limitação fará com que o intelectual esqueça qual crença pertence a quem.

论文及 20242026 年后续研究记录缓解方法包括:

- **在提示中显式呈现 ToM 状态（Explicit ToM state in the prompt）。**Utilize estruturas de formato:`{agent_id: belief_list}` Processo de investigação forçada de conservação da identidade e da crença
- **缩短推理链（Shorter reasoning chains）。** reduzir o número de vezes em cada rodada, para reduzir o número de vezes em cada rodada.
- **外部 ToM 存储（External ToM store）。**Em LLM 上下文外维护模型, cada rodada só injectar partes relacionadas.

### ToM в производственном округе失败场景 ((onde a ToM falha na produção)

- **对抗环境（Adversarial settings）。**Para um bom corpo inteligente, é mais fácil ser manipulado.
- **异构团队（Heterogeneous teams）。**Quando o modelo é diferente, o modelo de ToM não pode ser generalizado.
- **依赖真实事实的任务（Ground-truth-dependent tasks）。**Para concentrar-se na crença; se a verdade depender do fato, para concentrar-se pode distrair-se.

### 能够实际测量的协调 (a coordenação que você pode realmente medir)

判断团队协调 现实存在而非提示包装的三实用信号:

1. **随时间保持互补（Complementarity over time）。**Em tarefas multidisciplinares, as ações do corpo inteligente cobrem sub-tarefas interdisponiveis?
2. **预判（Anticipation）。**O corpo inteligente A na rota T+1, depende de uma previsão confirmada mais tarde sobre a rota B na rota T+2?
3. **纠正（Correction）。**Quando A em T 轮读错 B's convicção, A vai ser corrigido em T + 2 轮前?

Estes sinais podem ser medidos em sistemas multi-inteligentes com registros de registro.

```figure
sw-theory-of-mind
```

## 动手构建(Construir)

`code/main.py`实现:

- `ToMAgent`O que é um modelo de crença que é capaz de ser usado para a construção de uma sociedade inteligente?
- Uma tarefa de colaboração: três inteligentes devem reunir três cartas de três caixas; cada caixa pode acomodar uma carta.
- 两种配置:`zeroth_order`(sem TOM)`first_order`(Tem uma camada de modelo de convicção)
- Em 200 vezes de teste randomizado, a medida da taxa de conclusão, a taxa de repetição, a taxa de seleção de dois corpos inteligentes na mesma caixa e a média de voltas de conclusão.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

 expectativa de saída: taxa de repetição do trabalho do zero-fase inteligente é de cerca de 35%, cerca de 60% dos testes podem ser concluídos em 10 voltas.

## 实际使用(Use It)

`outputs/skill-tom-auditor.md`É uma auditoria de sistemas multi-inteligentes que coordena as habilidades de um autor.

## 交付上线(Navio Ele)

协调主张检查清单:

- **对照条件（Control condition）。**提供一个没有协调提示的系统版本,并测量两者──
- **统计检验（Statistical test）。** diferença entre os sistemas e os grupos de controlo nos indicadores selecionados, se alcançou `p < 0.05`- A sua notoriedade?
- **互补性度量（Complementarity measure）。**∆ medida a medida de mudança no tempo, não se superpõe, não se olha apenas para o sucesso final
- **失败案例日志（Failure-case log）。**Como é que está o teu estado?
- **模型能力披露（Model-capacity disclosure）。**Se os efeitos desaparecerem no modelo menor, deve-se explicar claramente:

## 练习(Exercícios)

1. 运行 `code/main.py`Confirmar que a primeira fase da ToM reduzirá a taxa de repetição em cerca de 7 vezes. Depois de se expandir para 5 smart bodies e 5 boxes, a diferença ainda existe?
2. 实现二阶 ToM(智能体 A 为 B 对 C 的看法建模) ―― é superior à primeira fase? em quais tarefas?
3. Para o estado de entrada**幻觉（hallucination）**A cada vez que se transforma uma convicção, quanto vai diminuir a performance?
4. 阅读 Li 等人的论文(arXiv:2310.10701)。复现长程退化发现: quando o número de rotas aumenta de 10 para 30 时, como mudou a performance do primeiro estágio?
5. 阅读 Riedl 2025(arXiv:2510.05174)──在模拟日志上实现高阶协同效应统计量──没有ToM 提示条件时,该效应是否存在?

## 关键术语(Condimentos-chave)

| 术语 | 直观理解 | 定义 |
|------|----------------|------------------------|
| 心智理论（Theory of Mind） | “理解他人的心智” | 为另一智能体的信念建模的能力，按阶数（0、1、2+）分级。 |
| Sally-Anne 测试（Sally-Anne test） | “错误信念测试” | 源于 1985 年发展心理学；LLM 能通过简单版本，但在复杂版本中失败。 |
| 一阶 ToM（First-order ToM） | “A 相信 X” | 为另一个体关于事实的信念建模。 |
| 二阶 ToM（Second-order ToM） | “A 认为 B 相信 X” | 递归地加深一层建模。 |
| 身份关联分化（Identity-linked differentiation） | “随时间稳定的角色” | Riedl 的指标：角色持续存在，而非随机变化。 |
| 目标导向互补（Goal-directed complementarity） | “不重叠的行动” | 智能体瞄准不同子任务，而非同一个。 |
| 高阶协同效应（Higher-order synergy） | “群体超越任何子集” | Riedl 用来衡量真实协调的统计量。 |
| 协调假象（Coordination illusion） | “看起来协调” | 经提示包装形成的协调表象，没有可测量信号。 |

## 延伸阅读(Ler mais)

- [Li 等：通过大语言模型实现多智能体协作的心智理论（Theory of Mind for Multi-Agent Collaboration via Large Language Models）](https://arxiv.org/abs/2310.10701)A evolução da política de trabalho e da política de trabalho é muito mais importante.
- [Riedl：多智能体语言模型中的涌现协调（Emergent Coordination in Multi-Agent Language Models）](https://arxiv.org/abs/2510.05174)A medida de tamanho do grupo; ToM 提示是支效果的关键条件──
- [Premack 与 Woodruff：黑猩猩是否拥有心智理论？（Does the chimpanzee have a theory of mind?）](https://doi.org/10.1017/S0140525X00076512):1978 anos ToM 概念的起源──
- [Baron-Cohen、Leslie、Frith：自闭症儿童是否拥有心智理论？（Does the autistic child have a theory of mind?）](https://doi.org/10.1016/0010-0277(85)90022-8):Sally-Anne 论文(1985)。
