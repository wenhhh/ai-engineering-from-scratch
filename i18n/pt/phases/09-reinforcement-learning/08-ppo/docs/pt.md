# Próximo estratégia de otimização, PPO)

> A2C, após cada atualização, abandona o trajeto. APPO, em gradiente estratégico, adota a proporção de importância de corte, permitindo que os mesmos dados possam ser treinados 10 vezes ou mais sem deixar a estratégia fora de controle.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 06（REINFORCE），阶段 9 · 07（演员—评论家）
**Time:** 约 75 分钟

## 问题(O problema)

A2C (第 07 课) é o mesmo método estratégico: 梯度 $\mathbb E_{\pi_\theta}[A \cdot \nabla \log \pi_\theta]$要求数据来自*当前* $\pi_\theta$                                                                                                                                                                                                                                                              $\pi_\theta$Em termos de mudança, os dados recém-construídos se transformaram em dados estratégicos.

采集轨迹很昂贵── Em Atari, uma vez que um caminho é adquirido através de 8 ambientes × 128 步 = 1024 条转移, é preciso 10 segundos de tempo de execução do ambiente── uma vez que um nível é renovado é abandonado muito gasto──

信赖域策略优化(Trust Region Policy Optimization,TRPO;Schulman,2015) primeiro resolveu este problema:约束每次更新,让新旧策略之间的 KL 散度保持低于$\delta$ A teoria é simples, mas cada vez que a actualização é feita, há que fazer uma consulta de solução.

PPO(Schulman 等,2017) com simples cortes de objetivos substituir o hard trust domain.

## 概念(O conceito)

![PPO 裁剪替代目标：在 1 ± ε 处裁剪比率](../assets/ppo.svg)

**重要性比率（Importance Ratio）。**

```math
r_t(\theta) = \frac{\pi_\theta(a_t \mid s_t)}{\pi_{\theta_{\text{old}}}(a_t \mid s_t)}
```

Esta é uma nova estratégia em relação à estratégia de recolha de dados.$r_t = 1$Indicar que não houve alteração;$r_t = 2$Expressão de novas estratégias$a_t$A probabilidade é duas vezes maior do que a estratégia antiga.

**裁剪替代目标（Clipped Surrogate）。**

```math
L^{\text{CLIP}}(\theta) = \mathbb{E}_t \left[ \min\left( r_t(\theta) A_t, \mathop{\mathrm{clip}}(r_t(\theta), 1-\epsilon, 1+\epsilon) A_t \right) \right]
```

- Não .

- Seus benefícios$A_t > 0$, e a taxa tenta exceder $1 + \epsilon$, cortar a escala para a escala: não aumentar a probabilidade de um bom movimento para uma probabilidade superior à antiga .$+\epsilon$- Não.
- Seus benefícios$A_t < 0$E a taxa está a tentar cair .$1 - \epsilon$(Significa que em relação à estratégia antiga, vamos fazer que os movimentos ruins se tornem mais impossíveis), corte a escala de mudança: não colocar os movimentos ruins pressionados para baixo da probabilidade antiga.$-\epsilon$Aqui está:

`min`处理另一个方向: Se a taxa se mover em direcção favorável, você ainda obtém gradiente, não cortando o lado que causará efeitos adversos.

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\epsilon = 0.2$- Não.$r_t$Para o objetivo de desenho de variação, obtém-se a função linear dividida: um lado bom tem um plano de cima, um lado ruim tem um plano de fundo.

**完整 PPO 损失。**

```math
L(\theta, \phi) = L^{\text{CLIP}}(\theta) - c_v \cdot (V_\phi(s_t) - V_t^{\text{target}})^2 + c_e \cdot H(\pi_\theta(\cdot \mid s_t))
```

Comparado com A2C, a estrutura de actores é geralmente de três fatores.$c_v = 0.5$- Não.$c_e = 0.01$- Não.$\epsilon = 0.2$- Não.

**训练循环。**

1. Em$N$个并行环境中各采集 $T$- Sim, eu tenho.$N \times T$条转移──
2. 計算优势(GAE),并结为常量──
3. - Não .$\pi_{\theta_{\text{old}}}$结为当前 $\pi_\theta$É um bom momento.
4.  formação $K$- Por favor, por favor.`(s, a, A, V_target, log π_old(a|s))`0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0
   - 计算 $r_t(\theta) = \exp(\log \pi_\theta(a \mid s) - \log \pi_{\text{old}}(a \mid s))$- Não.
   -  aplicativo $L^{\text{CLIP}}$、 perda de valor e 项──
   - 执行梯度更新──
5. Deixe o seu caminho, volte ao primeiro passo.

标准超参数组合为 $K = 10$、小批量大小 64──PPO 非常稳健: o valor específico é ±50%

**KL 惩罚变体。**O primeiro artigo do artigo original foi publicado em 17 de janeiro de 2011.$L = L^{\text{PG}} - \beta \cdot \mathrm{KL}(\pi_\theta \Vert \pi_{\text{old}})$, de acordo com a observação de KL 调整 $\beta$ 剪版后占占据主导, mas KL 变体 ainda é usado RLHF, pois em relação à estratégia de referência KL 本来就是需要的独立约束

```figure
ppo-clip
```

## 动手实现(Construir)

### 第 1 步: 采集轨迹时记录 `log π_old(a | s)`(Passo 1: capturar a antiga probabilidade de registro)

```python
for step in range(T):
    probs = softmax(logits(theta, state_features(s)))
    a = sample(probs, rng)
    s_next, r, done = env.step(s, a)
    buffer.append({
        "s": s, "a": a, "r": r, "done": done,
        "v_old": value(w, state_features(s)),
        "log_pi_old": log(probs[a] + 1e-12),
    })
    s = s_next
```

快照只在采集轨迹时取一次,后续各轮更新中不变──

### 第 2 步:计算 GAE 优势,第 07 课(Passo 2: calcular as vantagens do GAE)

Comparativamente com o A2C, em massa,

### 第 3 步:裁剪替代目标更新(Passo 3: atualização de substituição clipped)

```python
for _ in range(K_EPOCHS):
    for mb in minibatches(buffer, size=64):
        for rec in mb:
            x = state_features(rec["s"])
            probs = softmax(logits(theta, x))
            logp = log(probs[rec["a"]] + 1e-12)
            ratio = exp(logp - rec["log_pi_old"])
            adv = rec["advantage"]
            surrogate = min(
                ratio * adv,
                clamp(ratio, 1 - EPS, 1 + EPS) * adv,
            )
            # backprop -surrogate, add value loss, subtract entropy
            grad_logpi = onehot(rec["a"]) - probs
            if (adv > 0 and ratio >= 1 + EPS) or (adv < 0 and ratio <= 1 - EPS):
                pg_grad = 0.0  # clipped
            else:
                pg_grad = ratio * adv
            for i in range(N_ACTIONS):
                for j in range(N_FEAT):
                    theta[i][j] += LR * pg_grad * grad_logpi[i] * x[j]
```

 被剪 → 梯度为零是PPO's core mode──如果新策略已向有利方向偏移过远,更新就停止──

### 第 4 步:价值与(Passo 4: valor e entropia)

 Como A2C, aderir aos critérios MSE dos críticos, bem como ao prêmio dos atores

### 第 5 步: diagnóstico

Cada vez mais monitorizado:

- **平均 KL** $\mathbb{E}[\log \pi_{\text{old}} - \log \pi_\theta]$❖ Deve permanecer em `[0, 0.02]`Se eu tiver`0.1`, reduzito `K_EPOCHS`Ou `LR`- Não.
- **裁剪比例（Clip Fraction）**: percentagem de queda$[1-\epsilon, 1+\epsilon]$之外的样本比例──应为 `~0.1-0.3`若为 `~0`, cortar de não tocar, deve melhorar `LR`Ou `K_EPOCHS`• se`~0.5+`A redução dos custos de transporte deve ser considerada como um factor de redução dos custos de transporte.
- **解释方差（Explained Variance）** $1 - \text{Var}(V_{\text{target}} - V_{\text{pred}}) / \text{Var}(V_{\text{target}})$◊ Medir a qualidade dos comentadores, com o aprendizado deve subir 1.

## 常见陷(Pitfalls)

- **裁剪系数不合适。** $\epsilon = 0.2$É um facto.`0.1`Vou fazer a atualização muito conservada,`0.3+`则容易不稳定── Não é fácil.
- **训练轮数过多。** $K > 20$ frequentemente por estratégias$\pi_{\text{old}}$O treinamento é muito difícil.
- **没有奖励归一化。**A grande medida de recompensa irá consumir o corte do alcance.
- **忘记优势归一化。**按批量归归归为零平均值"",单位标准差是标准做法"",省略会破坏PPO在多数基准上的表现"",
- **学习率不衰减。**O PPO é beneficiado pela redução linear de taxa de aprendizagem para zero.
- **重要性比率计算错误。**Para garantir o valor numérico estável, sempre usado `exp(log_new - log_old)`- Não .`new / old`- Não.
- **梯度符号错误。**O objetivo máximo de substituição é igual a * minimizar * $-L^{\text{CLIP}}$◊ símbolo contra é o mais comum PPO  erro ◊

## 实际应用(Use It)

Em 2026, o PPO é um algoritmo de aprendizagem de força em muitos domínios, abrangendo o âmbito de ultrapassagem:

| 使用场景 | PPO 变体 |
|----------|-------------|
| MuJoCo / 机器人控制 | 高斯策略、GAE(0.95) 的 PPO |
| Atari / 离散游戏 | 类别策略、滚动采集 128 步轨迹的 PPO |
| 大语言模型 RLHF | 相对参考模型施加 KL 惩罚，回答结束时由奖励模型（Reward Model，RM）给奖励的 PPO |
| 大规模游戏智能体 | IMPALA + PPO（AlphaStar、OpenAI Five） |
| 推理大语言模型 | GRPO（第 12 课），不带评论家的 PPO 变体 |
| 仅偏好数据 | DPO：PPO+KL 的闭式化简，无需在线采样 |

A estrutura de perda do PPO*, ou seja, o corte de metas + valor + , é o DPO、GRPO 和 quase todos os RLHF 流水线的基础框架──

## 交付成果(Enviá-lo)

保存为 `outputs/skill-ppo-trainer.md`- Não .

```markdown
---
name: ppo-trainer
description: 为给定环境生成 PPO 训练配置和诊断计划。
version: 1.0.0
phase: 9
lesson: 8
tags: [rl, ppo, policy-gradient]
---

给定环境和训练预算，输出：

1. 轨迹规模。`N` 个环境 × `T` 步。
2. 更新调度。`K` 轮、小批量大小、学习率调度。
3. 替代目标参数。`ε`（裁剪）、`c_v`、`c_e`，开启优势归一化。
4. 优势。使用 GAE(`λ`)，明确 `γ` 和 `λ`。
5. 诊断计划。KL、裁剪比例、解释方差的阈值及告警。

拒绝 `K > 30` 或 `ε > 0.3`，因为信赖域不安全。没有优势归一化或 KL/裁剪监控时，拒绝运行 PPO。裁剪比例持续高于 0.4 时标记为漂移。
```

## 练习(Exercícios)

1. **简单。**Em 4×4 网格世界中取 $\epsilon=0.2, K=4$运行 PPO──在环境步数相相同时, comparar a eficiência de amostra com A2C
2. **中等。**扫描 $K \in \lbrace 1, 4, 10, 30 \rbrace$, desenhar o reporte com a curva de mudança do número de passos ambientais, e acompanhar a média de cada atualização KL.$K$Até que ponto o KL explodiu?
3. **困难。**Utilize auto adaptado KL  punição substituta                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   $\mathrm{KL} > 2 \cdot \text{target}$则将 $\beta$翻倍,若 $\mathrm{KL} < \text{target}/2$则减半──比较最终回报、稳定性及不依赖剪裁的表现──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 重要性比率（Importance Ratio） | “r_t(θ)” | $\pi_\theta(a \mid s) / \pi_{\text{old}}(a \mid s)$；相对于采集数据策略的偏离。 |
| 裁剪替代目标（Clipped Surrogate） | “PPO 的主要技巧” | $\min(r \cdot A, \mathop{\mathrm{clip}}(r, 1-\epsilon, 1+\epsilon) \cdot A)$；有利方向超出裁剪边界后梯度变平。 |
| 信赖域（Trust Region） | “TRPO / PPO 的意图” | 限制每次更新的 KL，以保证单调改进。 |
| KL 惩罚（KL Penalty） | “软信赖域” | PPO 的替代形式：$L - \beta \cdot \mathrm{KL}(\pi_\theta \Vert \pi_{\text{old}})$，使用自适应 $\beta$。 |
| 裁剪比例（Clip Fraction） | “多久触发一次裁剪” | 诊断指标，应为 0.1-0.3；超出说明调参不当。 |
| 多轮训练（Multi-epoch Training） | “数据复用” | 每条轨迹训练 K 轮，以方差代价换取样本效率。 |
| 近似同策略（On-policy-ish） | “基本同策略” | PPO 名义上是同策略，但 K>1 轮时会安全地使用略微离策略的数据。 |
| PPO-KL | “另一种 PPO” | KL 惩罚变体，用于本就约束参考策略 KL 的 RLHF。 |

## 延伸阅读(Ler mais)

- [Schulman 等（2017）：近端策略优化算法](https://arxiv.org/abs/1707.06347)O que é que é o que é?
- [Schulman 等（2015）：信赖域策略优化](https://arxiv.org/abs/1502.05477)O que é que é isso?
- [Andrychowicz 等（2021）：同策略强化学习中什么最重要？大规模实证研究](https://arxiv.org/abs/2006.05990)Para PPO, os diferentes elementos superparâmetros são eliminados.
- [Ouyang 等（2022）：利用人类反馈训练语言模型遵循指令](https://arxiv.org/abs/2203.02155)InstruGPT,RLHF 中使用PPO的方案──
- [OpenAI Spinning Up：PPO](https://spinningup.openai.com/en/latest/algorithms/ppo.html): klar klar klars moderne讲解, p.l.
- [CleanRL 的 PPO 实现](https://github.com/vwxyzjn/cleanrl)O documento foi publicado em 17 de janeiro de 2015.
- [Hugging Face TRL：PPOTrainer](https://huggingface.co/docs/trl/main/en/ppo_trainer)O programa de produção de PPO é utilizado em vários países.
- [Engstrom 等（2020）：深度策略梯度中的实现细节很重要](https://arxiv.org/abs/2005.12729)O que é que é o PPO?
