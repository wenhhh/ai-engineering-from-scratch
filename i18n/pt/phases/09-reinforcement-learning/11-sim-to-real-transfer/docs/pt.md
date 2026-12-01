# De simulação em transferência real

> O treinamento em simulação é uma estratégia que falha no hardware, é lembrar a estratégia do simulador.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 08（PPO），阶段 2 · 10（偏差 / 方差）
**Time:** 约 45 分钟

## 问题(O problema)

訓練真足机器人缓慢、危险且昂贵──双足机器人需要数百万训练回合才能学会走路;真足机器人哪怕摔倒一次,也可能损坏硬件──仿真提供无限次重置、确定性复现、并行环境,而且不会造成物理损坏──

Mas o simulador não é preciso. O atraso de eixo é maior do que o valor descrito pelo modelo MuJoCo, o aparelho tem 99% de atraso, diferença e variação de luz, que prejudicam a estratégia de treinamento no ideal.**现实差距（Reality Gap）**, ou seja, a diferença sistêmica entre a distribuição real e a distribuição real, é o problema central da implantação de máquinas de reação química.

Você precisa* de uma estratégia de simulação para a distribuição real de um movimento de estabilidade. Há três rotas na história: simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de simulação de

## 概念(O conceito)

![三种仿真到现实范式：域随机化、域适应、系统辨识](../assets/sim-to-real.svg)

**域随机化（Domain Randomization，DR）。**Tobin 等(2017) Peng 等(2018) propôs. Em treinamento, toda a simulação pode ser feita em diferentes parâmetros: qualidade, fricção, proporção de máquina, proporção de micro-partículas, PD) aumento de ganhos, sensação de ruído, posição de câmara, luz, textura, contato.

- **优点：**Não precisa de dados reais. Um conjunto de sistemas pode ser usado em vários tipos de máquinas.
- **缺点：**O excesso de acaso é gerado por uma estratégia muito cautelosa.

**系统辨识（System Identification，SI）。**                                                                                                                                                                                                                                                              

- **优点：**訓練目標精确、噪声低──
- **缺点：**策略看不到剩余模型错误; pequenos efeitos não identificados, por exemplo, em uma área de morte de máquinas, ainda levarão à falha da implementação.

**域适应（Domain Adaptation）。**Em simulação, reutilizar pequenas quantidades de dados reais.

- **现实—仿真—现实（Real2Sim2Real）：**Usar o verdadeiro caminho para aprender o que é diferente de um simulador.$f(s, a, z) - f_{\text{sim}}(s, a)$Não é necessário grande quantidade de dados reais para reduzir a diferença.
- **观测适应（Observation Adaptation）：**Usando um tipo de estratégia de observação de características, como gerar imagens de uma rede de oposição gerativa (GAN), o treinamento irá transformar a observação real em estratégias de observação de estilo de simulação.

**特权学习 / 教师—学生（Privileged Learning / Teacher-Student）。**Miki 等(2022,ANYmal 四足机器人) propôs── em simulação em formação capaz de visitar o privilégio de informação * professores*, por exemplo, o atrito real valor、 altura de terreno、 medida de inércia unidade de medida (IMU)漂移──蒸出只看真实传感器观测的* estudantes*── estudantes de ensino fundamental de história, assim adaptar diferentes parâmetros físicos.

**大规模并行仿真（Massively Parallel Simulation）。**20242026 anos, Isaac Lab、Mujoco MJX、Brax 都能在单张 GPU 上运行数千个并行机器人──PPO 配合 4,096 并行人形机器人,数小时就能收集多年的经验──训练分布越广,现实差距越小;当这4,096 环境各自采用不同随机参数时,DR 几乎没有额外成本──

**2026 年实际方案，以四足行走为例：**

1. Massas de emissão em simulação, em relação à força de peso, à fricção, à eletrônica, à carga em campo de movimento.
2. Utilize o treinamento de treinamento de professores estratégias, incluindo mapa de terra, velocidade do corpo real.
3. Do que o professor diz sobre a estratégia do aluno, o aluno usa apenas o intuito físico, como o quadril.
4. 可选: através do verdadeiro IMU 上的自编码器进行观测适应──
5. 部署,在10 以上环境零样本测试――失败时, use PPO de segurança limitada para fazer alguns minutos de real ambiente

```figure
f3-reality-gap
```

## 动手实现(Construir)

Esta é a primeira vez que a estrutura de um sistema de controle de dados é utilizada para avaliar os níveis de movimentos de dados que não foram observados em um sistema de controle de dados.

### 第 1 步:参数化仿真(Passo 1: sim parâmetrizado)

```python
def step(state, action, slip):
    if rng.random() < slip:
        action = random_perpendicular(action)
    ...
```

`slip`Em máquinas reais, pode lidar com o atrito, a qualidade, o aumento de máquinas, ou qualquer quantidade de mudança entre a realidade e a realidade.

### 第 2 步: usar DR 训练(Passo 2: treinar com DR)

Cada um dos seus primeiros tempos .`slip ~ Uniform[0.0, 0.4]`, treinar PPO、Q 学习或其他算法,重复许多回合──

### 第 3 步:在真滑移水平上零样本评估 (Etap 3: avaliar zero-shot)

Em`slip ∈ {0.0, 0.1, 0.2, 0.3, 0.5, 0.7}`上评估──前四在训练支持集内;`0.5`和 `0.7`O desenvolvimento de um sistema de formação de movimentos fixas em movimento é muito fraco.

### 第 4 步:与狭范围训练比较(4o passo: comparar com treinamento estreito)

另训一个仅使用 `slip = 0.0`É a mesma estratégia.`slip`扫描范围评估──真实滑移一旦 > 0,就应看到性能大幅下降──

## 常见陷(Pitfalls)

- **随机化过多。**Em`slip ∈ [0, 0.9]`Na prática, a estratégia é muito desagradável, não se tenta, mas deve ser adequada à expectativa, não é que qualquer coisa possa acontecer.
- **随机化过少。**                                                                                                                                                                                                                                                              
- **参数空间识别错误。**随机化错误对象,例如真实差是电机延迟,但随机化相机调,DR就就无效――先测量分析真实机器人――
- **特权信息泄漏。**O professor decide a sua atividade de estado em geral, não dependendo apenas da observação, pode fazer com que os alunos não possam acompanhar.
- **仿真到仿真迁移失败。**A estratégia para as mudanças mais difíceis não está estável, para o mundo real não está estável.
- **没有真实安全包络。**策略在仿真和现实中有效, mas sem barreiras de segurança de base, ainda pode danificar o hardware. 策略在模仿和现实中有效, mas sem barreiras de segurança, ainda pode danificar o hardware. 策略在非学习型控制器中加入速率、力矩和关节限制.

## 实际应用(Use It)

2026                                                                                                                                                                                                                                                              

| 领域 | 技术栈 |
|--------|-------|
| 足式移动（ANYmal、Spot、人形机器人） | Isaac Lab + DR + 特权教师 / 学生 |
| 操作（灵巧手、抓取放置） | Isaac Lab + DR + 视觉 DR-GAN |
| 自动驾驶 | CARLA / NVIDIA DRIVE Sim + DR + 真实数据微调 |
| 无人机竞速 | RotorS / Flightmare + DR + 在线适应 |
| 手指 / 手内操作 | OpenAI Dactyl，前所未有规模的 DR |
| 工业机械臂 | MuJoCo-Warp + SI + 少量真实数据微调 |

 qualquer tarefa de controle de escala segue um fluxo de trabalho consagrado: o máximo adequado para imitar o real, o desacaso não adequado para o lado, treinamento estratégias de grande escala, vapor, segurança, barreiras de segurança, etc.

## 交付成果(Enviá-lo)

保存为 `outputs/skill-sim2real-planner.md`- Não .

```markdown
---
name: sim2real-planner
description: 为给定机器人与任务规划仿真到现实迁移流水线，覆盖 DR、SI 与安全。
version: 1.0.0
phase: 9
lesson: 11
tags: [rl, sim2real, robotics, domain-randomization]
---

给定机器人平台、任务及可用真实硬件时间，输出：

1. 现实差距清单。按预期影响排序列出疑似来源，包括接触、感知、执行延迟、视觉。
2. DR 参数。精确列表、范围、分布；根据真实测量论证各范围。
3. SI 步骤。需要测量哪些参数，以及测量方法。
4. 教师 / 学生划分。教师使用哪些特权信息，学生使用哪些观测。
5. 安全包络。底层限制、急停、备用控制器。

缺少 (a) 零样本仿真变体测试、(b) 安全屏障、(c) 回滚计划中的任一项，都拒绝部署。若 DR 范围宽于实测真实变化幅度的 3 倍，标记为可能过度随机化。
```

## 练习(Exercícios)

1. **简单。**Em movimento fixo, em movimento, em movimento.$\text{slip} \in \lbrace 0.0, 0.1, 0.3, 0.5 \rbrace$A avaliação, a elaboração de um relatório, a evolução das curvas.
2. **中等。**采样 `slip ~ Uniform[0, 0.3]`                                                                                                                                                                                                                                                              
3. **困难。** Realização do curso: a partir de sli=0.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 现实差距（Reality Gap） | “仿真到现实的差异” | 训练与部署之间物理 / 感知的分布偏移。 |
| 域随机化（DR） | “跨随机仿真训练” | 训练时随机化仿真参数，使策略泛化。 |
| 系统辨识（SI） | “测量现实并拟合仿真” | 估计真实物理参数，设置仿真以匹配。 |
| 域适应（Domain Adaptation） | “用真实数据微调” | 仿真训练后进行少量真实环境微调，可适应观测或动力学。 |
| 特权信息（Privileged Info） | “教师的真值” | 只有仿真拥有的信息，学生必须从观测历史推断。 |
| 教师 / 学生（Teacher/Student） | “将特权信息蒸馏到可观测信息” | 教师训练时走捷径，学生学习在没有捷径时模仿。 |
| 自动域随机化（ADR） | “自动扩大随机化” | 随策略改进扩大 DR 范围的课程。 |
| 现实到仿真（Real2Sim） | “用真实数据缩小差距” | 学习残差，使仿真模仿真实轨迹。 |

## 延伸阅读(Ler mais)

- [Tobin 等（2017）：用于深度神经网络从仿真迁移到现实的域随机化](https://arxiv.org/abs/1703.06907)O que é o "desenvolvimento" de um sistema de controle de dados?
- [Peng 等（2018）：通过动力学随机化实现机器人控制从仿真到现实的迁移](https://arxiv.org/abs/1710.06537):动力学 DR、四足移动。
- [OpenAI 等（2019）：用机械手解魔方](https://arxiv.org/abs/1910.07113)Dactyl, ADR em grande escala.
- [Miki 等（2022）：学习野外四足机器人的稳健感知移动](https://www.science.org/doi/10.1126/scirobotics.abk2822)O professor de ANYmal 学生方法。
- [Makoviychuk 等（2021）：Isaac Gym，用于机器人学习的高性能 GPU 物理仿真](https://arxiv.org/abs/2108.10470)A Comissão Europeia (UE) já deu início a um processo de reestruturação de um novo sistema de gestão de recursos humanos.
- [Akkaya 等（2019）：自动域随机化](https://arxiv.org/abs/1910.07113):ADR 课程方法──
- [Sutton 与 Barto（2018）：第 8 章，表格方法的规划与学习](http://incompleteideas.net/book/RLbook2020.pdf)A estrutura, usando modelos de planejamento e trajetória, é a base da moderna simulação de fluxos de água reais.
- [Zhao、Queralta 与 Westerlund（2020）：机器人深度强化学习中的仿真到现实迁移综述](https://arxiv.org/abs/2009.13303)O resultado é:
