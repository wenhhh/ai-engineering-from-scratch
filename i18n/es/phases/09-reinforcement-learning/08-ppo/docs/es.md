# Aproximación de la política de optimización, PPO)

> A2C cada vez se actualiza y deja de lado el trazado. En el año 2026, el PPO propone este método, que sigue siendo el algoritmo de trazado de estrategia por defecto.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 06（REINFORCE），阶段 9 · 07（演员—评论家）
**Time:** 约 75 分钟

## 问题(El problema)

A2C (第 07 课) es el mismo método estratégico:$\mathbb E_{\pi_\theta}[A \cdot \nabla \log \pi_\theta]$要求数据来自*当前* $\pi_\theta$✿ Una vez actualizada $\pi_\theta$En cambio, los datos recién obtenidos se han convertido en datos estratégicos.

采集轨迹很昂贵──En Atari, una vez que se realiza la recopilación de un trayecto en un entorno de 8 个环境 × 128 步 = 1024 条转移, se necesitan 10 segundos de tiempo de ejecución del entorno── una vez que se actualiza la escala, se pierde mucho tiempo──

Crear un nuevo sistema de gestión de la seguridad social en el país, y mejorar la seguridad social en el país.$\delta$ La teoría es simple, pero cada vez más se hace una búsqueda de solución.

PPO(Schulman 等,2017) con un simple corte de objetivos sustituir el dominio de confianza duro. Sólo una línea de código, cada trayectoria puede entrenar diez rutas, sin necesidad de la escala común, la teoría asegura también suficiente.

## 概念(El concepto)

![PPO 裁剪替代目标：在 1 ± ε 处裁剪比率](../assets/ppo.svg)

**重要性比率（Importance Ratio）。**

```math
r_t(\theta) = \frac{\pi_\theta(a_t \mid s_t)}{\pi_{\theta_{\text{old}}}(a_t \mid s_t)}
```

Esta es una nueva estrategia en comparación con la estrategia de recopilación de datos.$r_t = 1$Indicar que no ha cambiado;$r_t = 2$Indicar nuevas estrategias para adoptar$a_t$La probabilidad es el doble del antiguo plan.

**裁剪替代目标（Clipped Surrogate）。**

```math
L^{\text{CLIP}}(\theta) = \mathbb{E}_t \left[ \min\left( r_t(\theta) A_t, \mathop{\mathrm{clip}}(r_t(\theta), 1-\epsilon, 1+\epsilon) A_t \right) \right]
```

Dos partes:

-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              $A_t > 0$, y la tasa trata de superar $1 + \epsilon$, recortando la escala: no se elevará la probabilidad de buenas acciones a una probabilidad superior a la de la antigua$+\epsilon$Más allá de esto.
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              $A_t < 0$, y la tasa intenta caer .$1 - \epsilon$(Significa que en comparación con la estrategia anterior, haremos que los movimientos malos sean más imposibles), cortar la escala de cambios: no presione a los movimientos malos a una probabilidad inferior a la antigua.$-\epsilon$Aquí tienes:

`min`处理另一个方向: si la tasa se mueve hacia una dirección favorable, usted todavía obtiene la tendencia, en el sentido de que no se corta el lado que causará un efecto adverso.

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $\epsilon = 0.2$¿Qué es esto?$r_t$Para el objetivo de la gráfica de variación, se obtiene una función lineal dividida: un lado bueno tiene una parte plana, un lado malo tiene un lado plano.

**完整 PPO 损失。**

```math
L(\theta, \phi) = L^{\text{CLIP}}(\theta) - c_v \cdot (V_\phi(s_t) - V_t^{\text{target}})^2 + c_e \cdot H(\pi_\theta(\cdot \mid s_t))
```

Con A2C, los actores comparativos tienen tres factores.$c_v = 0.5$¿Qué es esto?$c_e = 0.01$¿Qué es esto?$\epsilon = 0.2$¿Qué es eso?

**训练循环。**

1. En el$N$个并行环境中各采集                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     $T$步, con el $N \times T$条转移──
2. 計算优势 (GAE),并结为常量──
3. ¿ Qué ?$\pi_{\theta_{\text{old}}}$结为当前 $\pi_\theta$De rápido.
4.  entrenamiento $K$轮, para cada uno `(s, a, A, V_target, log π_old(a|s))`Pequeño lote:
   - 计算 $r_t(\theta) = \exp(\log \pi_\theta(a \mid s) - \log \pi_{\text{old}}(a \mid s))$¿Qué es eso?
   -  aplicación $L^{\text{CLIP}}$、Pérdida de valor y 项──
   - 执行梯度更新── también se puede hacer una evaluación de la situación.
5. 丢弃轨迹, regresar a la primera etapa.

标准超参数组合为 $K = 10$、小批量大小 64──PPO 很稳健: el valor concreto es de ±50%

**KL 惩罚变体。**El texto original también propone la adaptación de KL 惩罚:$L = L^{\text{PG}} - \beta \cdot \mathrm{KL}(\pi_\theta \Vert \pi_{\text{old}})$, según lo observado por el KL 调整 $\beta$ La versión de corte más tarde se hizo popular, pero el KL 变体 todavía se utiliza en RLHF, ya que en comparación con la estrategia de referencia KL es la que se necesita en la actualidad.

```figure
ppo-clip
```

## 动手实现(Construirlo)

### Se trata de un proyecto de investigación que se desarrolla en el sector de la información.`log π_old(a | s)`(Pase 1: captura la antigua probabilidad de registro)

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

### 第 2 步: calcular GAE 优势,第 07 课(Pase 2: calcular las ventajas de GAE)

En comparación con A2C, se regenetra en la cantidad.

### Paso 3: actualización de sustituta recortada)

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

### 第 4 步:价值与(Etaplo 4: valor y entropía)

Like A2C, join comparatively con los objetivos de los críticos de los estándares de MSE, así como los premios de los actores 

### 第 5 步: diagnóstico

Cada actualización de la vigilancia tres elementos:

- **平均 KL** $\mathbb{E}[\log \pi_{\text{old}} - \log \pi_\theta]$ Debería mantenerse en `[0, 0.02]`Si se ha ido`0.1`, reducción `K_EPOCHS`O `LR`¿Qué es eso?
- **裁剪比例（Clip Fraction）**: porcentaje de caída en$[1-\epsilon, 1+\epsilon]$之外的样本比例──应为 `~0.1-0.3`若为 `~0`, cortar de no tocar, debe mejorar `LR`O `K_EPOCHS`• si por`~0.5+`, explicación sobre los trayectos, debe reducirlos.
- **解释方差（Explained Variance）** $1 - \text{Var}(V_{\text{target}} - V_{\text{pred}}) / \text{Var}(V_{\text{target}})$◊ Medir la calidad de los comentarios, con el aprendizaje se debe subir a 1.

## 常见陷(Pitras)

- **裁剪系数不合适。** $\epsilon = 0.2$Es un hecho.`0.1`Me gustaría que la actualización fuera demasiado conservada,`0.3+`则容易不稳定──
- **训练轮数过多。** $K > 20$ frecuentemente por su estrategia$\pi_{\text{old}}$太远而使训练不稳定──限制轮数,特别是大网络──
- **没有奖励归一化。**Las medidas de recompensas grandes consumen el recorte de la gama.
- **忘记优势归一化。**按批量归归为零平均值,单位标准差是标准做法,省略会破坏PPO在多数基准上的表现,
- **学习率不衰减。**PPO se beneficia de la disminución de la línea a la tasa de aprendizaje de cero.
- **重要性比率计算错误。**Para asegurar que el valor de la cantidad sea estable, siempre en uso.`exp(log_new - log_old)`, en lugar de`new / old`¿Qué es eso?
- **梯度符号错误。**El objetivo máximo de sustitución es igual a* minimizar* $-L^{\text{CLIP}}$◊ 符号反了是最常见的PPO 错误──

## 实际应用(Use It)

En el año 2026, el PPO es un algoritmo de aprendizaje de fuerza de carácter de muchos campos, que abarca más de una generación de áreas:

| 使用场景 | PPO 变体 |
|----------|-------------|
| MuJoCo / 机器人控制 | 高斯策略、GAE(0.95) 的 PPO |
| Atari / 离散游戏 | 类别策略、滚动采集 128 步轨迹的 PPO |
| 大语言模型 RLHF | 相对参考模型施加 KL 惩罚，回答结束时由奖励模型（Reward Model，RM）给奖励的 PPO |
| 大规模游戏智能体 | IMPALA + PPO（AlphaStar、OpenAI Five） |
| 推理大语言模型 | GRPO（第 12 课），不带评论家的 PPO 变体 |
| 仅偏好数据 | DPO：PPO+KL 的闭式化简，无需在线采样 |

La estructura de pérdida de PPO, es decir, el objetivo de cambio + valor + , es DPO、GRPO 和 casi todos los RLHF 流水线的基础框架──

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-ppo-trainer.md`¿Qué es esto ?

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

## 练习(Ejercicios)

1. **简单。**En 4×4 网格世界中取 $\epsilon=0.2, K=4$运行 PPO──在环境步数相相同时, con A2C (en inglés)  (en inglés) 运行 PPO──在环境步数相同时, con A2C (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en)  (en)  (en)  (en)  (en)
2. **中等。**扫描 $K \in \lbrace 1, 4, 10, 30 \rbrace$, dibujar el reporte con la curva de los cambios en el entorno, y seguir el promedio de cada actualización KL.$K$¿Cuánto tiempo tardará en explotar KL?
3. **困难。**Usar su propio modo de actuar  castigo sustituye el corte sustituye el objetivo:若 $\mathrm{KL} > 2 \cdot \text{target}$¿Cómo es esto?$\beta$翻倍,若 $\mathrm{KL} < \text{target}/2$则减半──比较最终回报、稳定性及不依赖剪裁的表现──

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [Schulman 等（2017）：近端策略优化算法](https://arxiv.org/abs/1707.06347):原始论文──
- [Schulman 等（2015）：信赖域策略优化](https://arxiv.org/abs/1502.05477)El primer hombre de la policía.
- [Andrychowicz 等（2021）：同策略强化学习中什么最重要？大规模实证研究](https://arxiv.org/abs/2006.05990)Para el PPO, los diferentes elementos superparámetros se han eliminado.
- [Ouyang 等（2022）：利用人类反馈训练语言模型遵循指令](https://arxiv.org/abs/2203.02155)En el caso de la PPO, el método de PPO se utiliza en el RLHF.
- [OpenAI Spinning Up：PPO](https://spinningup.openai.com/en/latest/algorithms/ppo.html):清晰的现代讲解,附 PyTorch 实现──
- [CleanRL 的 PPO 实现](https://github.com/vwxyzjn/cleanrl)En el caso de los Estados Unidos, el número de documentos utilizados en el PPO es de 1.
- [Hugging Face TRL：PPOTrainer](https://huggingface.co/docs/trl/main/en/ppo_trainer)El programa de producción de PPO en el lenguaje de los países de la región de la región de la India (RHF)
- [Engstrom 等（2020）：深度策略梯度中的实现细节很重要](https://arxiv.org/abs/2005.12729)37 项代码级优化论文, analizar qué técnicas de PPO son realmente clave, qué son simplemente experiencias de la propaganda
