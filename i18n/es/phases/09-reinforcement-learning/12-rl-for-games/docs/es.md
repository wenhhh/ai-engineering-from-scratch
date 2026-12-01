# 游戏强化学习:AlphaZero、MuZero 与大语言模型推理时代(RL para juegos  AlphaZero, MuZero, y la era del razonamiento LLM)

> 1992 , TD-Gammon 仅用 TD 就在双陆棋中击败人类冠军──2016 , AlphaGo 击败李世石──2017 , AlphaZero desde cero comenzó a denominarse 国际象棋、将棋和围棋──2025 ,DeepSeek-R1 证明把PPO 换成GRPO 后, el mismo esquema también se aplica a la hipótesis── juego es impulsar esta etapa de cada una de las brechas de la base──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 05（DQN），阶段 9 · 08（PPO），阶段 9 · 09（RLHF），阶段 9 · 10（MARL）
**Time:** 约 120 分钟

## 问题(El problema)

游戏具强化学习所需的一切:明确奖励 (明确奖励) 胜 / 负) 无限可用回合 (无限可回合) 自我对可重置 (自我对可重置) 完美仿真 (完美仿真) 游戏*本身就是*仿真器) 离散或小型连续动作空间,以及迫使策略 (迫使策略) 具备对抗稳健性的多智能体结构──

游戏也检验每次重大强化学习突破的方式――TD-Gammon(双陆棋,1992)、Atari-DQN(2013)、AlphaGo(2016)、AlphaZero(2017)、OpenAI Five(Dota 2,2019)、AlphaStar(StarCraft II,2019)、MuZero(学习模型,2019)、AlphaTensor(矩阵乘法,2022)、AlphaDev(排序算法,2023)、DeepSeek-R1(mathematical recommendations,2025); último es la última prueba de la técnica de aprendizaje de fuerza de juego para el texto.

Este conjunto de prácticas utilizan un único punto de vista para analizar tres tipos de arquitectura: AlfaZero, MuZero, GRPO,**自我对弈 + 搜索 + 策略改进** Los últimos progresivamente se han extendido hacia los anteriores; especialmente el GRPO, utilizará el esquema de AlphaZero para el cálculo de modelos de grandes idiomas, en palabras para movimiento, y la prueba matemática para la victoria.

## 概念(El concepto)

![AlphaZero ↔ MuZero ↔ GRPO：相同循环，不同环境](../assets/rl-games.svg)

**统一循环。**

```
while True:
    trajectory = self_play(current_policy, search)     # play game against self
    policy_target = search.improved_policy(trajectory) # search improves raw policy
    policy_net.update(policy_target, value_target)     # supervised on search output
```

**AlphaZero（2017）。**Plata etc propone.

- 策略价值网络: una red de trabajo $f_\theta(s) \to (p, v)$¿Qué es eso?$p$Es un hecho que no se ha hecho nada.$v$Es la esperanza de los resultados de la situación.
- 蒙特卡洛树搜索(Monte Carlo Tree Search,MCTS): cada paso expansión posible posterior de búsqueda de árbol, us $(p, v)$作为先验与自举──通过置信上界(UCB, adopción de PUCT)$a^{\ast} = \arg\max_a Q(s, a) + c \cdot p(a \mid s) \cdot \sqrt{N(s)} / (1 + N(s, a))$¿Qué es eso?
- Yo mismo contra: inteligentes entre sí contra la guerra.$t$步,MCTS 访问分布 $\pi_t$成为策略训练目标──
- Logros:$L = (v - z)^2 - \pi \cdot \log p + c \cdot \lVert \theta \rVert^2$¿Qué es eso?$z$Por lo tanto, el resultado de la situación es:

No se utiliza el conocimiento humano, no se utiliza el método de iniciación manual. El mismo paquete de juego se realiza miles de millones de veces en cada juego, ya se ha dominado el International Chess, el Jezech y el Go.

**MuZero（2019）。**Schrittwieser etc. propuso, eliminó las reglas ya conocidas requerimientos.

- No utiliza el ambiente fijo, sino que aprende el modelo de potencialidad$(h, g, f)$¿Qué es esto ?
  - $h(s)$:将观测编码为潜在状态──
  - $g(s_{\text{latent}}, a)$El estado potencial y el premio:
  - $f(s_{\text{latent}})$El valor de la información y la información obtenida en el mercado
- MCTS en el potencial espacio de aprendizaje.
-  se aplica al juego de cartas, el juego de cartas, el juego de cartas, el juego de cartas, el juego de cartas, el juego de cartas, el juego de cartas, el juego de cartas, el juego de cartas, el juego de cartas, el juego de cartas, el juego de cartas, el juego de cartas, el juego de cartas, el juego de cartas, el juego de cartas, el juego de cartas, el juego de cartas, el juego de cartas, el juego de cartas, el juego de cartas, el juego de cartas, el juego de cartas, el juego de cartas, el juego de cartas, el juego de cartas, el juego de cartas, el juego de cartas, el juego de cartas, el juego de cartas, el juego de cartas, el juego de cartas, el juego de cartas, etc.

**随机 MuZero（Stochastic MuZero，2022）。**加入随机动力学和机会节点, expansión a juego de azar y azar.

**Muesli、Gumbel MuZero（2022–2024）。**改进样本效率和确定性搜索──

**GRPO（2024–2025）。**Proyecto de DeepSeek-R1 ⋅ Adopción de un ciclo de forma de AlphaZero, para el modelo de lenguaje:

-  juego es responder a la matemática, programación o la pregunta de la hipótesis  ganar                                                                                                                                                                                                                                                   
- 策略是大语言模型,动作是词元,状态是提示词加当前已生成的答案──
- 没有评论家,即 PPO 风格的 $V_\phi$◊ para cada consejo, desde el estrategia de la toma de ejemplo $G$个补全文本,分别计算奖励,使用**组相对优势（Group-relative Advantage）** $A_i = (r_i - \text{mean}_r) / \text{std}_r$作为 REINFORCE 风格更新的信号──
- Como el RLHF, se aplican estrategias de referencia para evitar la desviación.
- 完整损失:
  $L_{\text{GRPO}}(\theta) = -\mathbb E_{q, \lbrace o_i \rbrace} \left[ \frac{1}{G} \sum_i A_i \cdot \log \pi_\theta(o_i \mid q) \right] + \beta \cdot \mathrm{KL}(\pi_\theta \Vert \pi_{\text{ref}})$

没有学习得到的奖励模型,没有评论员,也没有MCTS. 基于规则的验证器提供奖励,组对基线取代评论员,并省去搜索步骤. 只有使用一小部分的计算量,就能在推理基准上达到或超过PPO-RLHF的质量.

**完整 R1 方案。**DeepSeek-R1(DeepSeek,2025) en el mismo artículo se presentan dos modelos:

- **R1-Zero。**Desde DeepSeek-V3 基座模型发发发,不做 SFT,直接应用GRPO,使用两个奖励分量:*准确性奖励*, según las reglas, el examen final de respuesta puede resolverse por un número correcto、代码能否通过单元测试;以及*格式奖励*, el examen complet completos del libro ¿será pensado en la cadena de pensamiento, CoT)包在`<think>…</think>`Después de miles de pasos, la duración media de las respuestas pasó de aproximadamente 100 a aproximadamente 10.000 palabras, el nivel de base matemático aumentó hasta cerca de la vista previa.
- **R1。**Usar cuatro fases de flujo de agua para resolver el problema de la legibilidad de R1-Zero:
  1. **冷启动 SFT。** reunir miles de artículos de forma clara de la demostración de la cadena de pensamiento, hacer supervisión de los modelos de base, proporcionar puntos de inicio legibles.
  2. **面向推理的 GRPO。**Además de la concesión de premios de precisión y forma, la reincidencia de los premios de concordancia lingüística, la prevención del cambio de idioma.
  3. **拒绝采样 + 第二轮 SFT。**Desde el punto de examen de la fuerza química, se han tomado aproximadamente 600K 条推理轨迹, sólo se han mantenido las respuestas finales correctas y pensadas en el camino de lectura, se han vuelto a utilizar aproximadamente 200K 条非推理 SFT 样本(写作、问答、自我认知) 合并,重新微调基座模型──
  4. **全领域 GRPO。**Una vez más, el programa de formación de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de la escuela de

结果模型开放权重,在 AIME 和 MATH-500 上美 o1,规模也足以支持蒸──同一论文还发布了六蒸密模型,从Qwen-1.5B到Llama-70B,通过对R1 推理轨迹做SFT 得到,学生端不做强化学习──在学生规模上,蒸强强强化学习教师,始终优于从零强化学习──

**推理为什么选择 GRPO 而非 PPO？**DeepSeekMath 论文(2024年 2月) da tres razones: 1) no entrenar la red de valor, la memoria se reduce a la mitad; 2) 组基线自然处理推理任务产生的轨迹末端稀疏奖励; 3) 按提示词归结,使难度差异巨大的问题之间优势可比,而PPO的单个评论员做不到.

**无搜索与基于搜索。**Los métodos de juego ya están divididos en dos líneas:

- *长时域完全信息游戏*, como por ejemplo, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfázero, alfás, alfás, alfás, alfás, alfás, alfás, alfás, alfás, alfás, alfás, alfás, alfás, alfás, alfás, alfás, alfás, alfás, alfás, y alfás, etc.
- *大语言模型推理*: producción环境尚无MCTS, utilizando GRPO en un trayecto completo, a través de N 选优分配推理计算――过程奖励模型(PRM)

```figure
f3-selfplay-ladder
```

## 动手实现(Construirlo)

`code/main.py` Realizado**微缩 GRPO**El algoritmo es el mismo que la versión del modelo de grandes idiomas, simplemente la estrategia y el ambiente son más simples.

### 第 1 步: micro型验证器环境(Pase 1: un pequeño entorno de verificación)

```python
QUESTIONS = [
    {"prompt": "q1", "correct": 3},
    {"prompt": "q2", "correct": 1},
]

def verify(prompt_idx, answer_token):
    return 1.0 if answer_token == QUESTIONS[prompt_idx]["correct"] else 0.0
```

El verificador de GRPO real opera en unidad de prueba o de comprobación matemática.

### Paso 2: estrategia, para cada consejo de palabras K 个答案词元做softmax(Pase 2: política)

```python
def policy_probs(theta, p_idx):
    return softmax(theta[p_idx])
```

相当于以提示词为条件的大语言模型最后层输出──

### Paso 3: Muestreo de grupo y ventaja en relación con el grupo)

```python
def grpo_step(theta, p_idx, G=8, beta=0.01, lr=0.1, rng=None):
    probs = policy_probs(theta, p_idx)
    samples = [sample(probs, rng) for _ in range(G)]
    rewards = [verify(p_idx, s) for s in samples]
    mean_r = sum(rewards) / G
    std_r = stddev(rewards) + 1e-8
    advs = [(r - mean_r) / std_r for r in rewards]

    for a, A in zip(samples, advs):
        grad = onehot(a) - probs
        for i in range(len(probs)):
            theta[p_idx][i] += lr * A * grad[i]
    # KL penalty: pull theta toward reference
    for i in range(len(probs)):
        theta[p_idx][i] -= beta * (theta[p_idx][i] - reference[p_idx][i])
```

组相对优势是DeepSeek en 2024技巧,无需评论员──基线是组平均值,归结组使用标准差──

### Sección 4: comparación de la función de REINFORCE con la función de no valor 基线比较(Pase 4: comparación con la línea de base de REINFORCE)

Para el mismo sistema de cálculo, el mismo número de operaciones de reiniciación.

### 第 5 步: observar与 KL(Pase 5: observar la entropía y KL)

Con respecto a la RLHF, el diagnóstico es similar: en comparación con el KL medio de la estrategia de referencia, la estrategia                                                                                                                                                                                                                                               

## 常见陷(Pitras)

- **利用验证器漏洞进行奖励投机。**GRPO                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            
- **组太小。**组 平均值基线的方差按 $1/G$变化(其标准误按 $1/\sqrt{G}$变化) ∼小于 $G = 4$时优势信号噪声大; 标准选择为$G = 8$Hasta 64...
- **长度偏差。**Diferente longitud del modelo de lenguaje complementa el texto con diferentes probabilidades de número.
- **纯自我对弈循环。**AlphaZero 风格训练在一般和游戏中可能陷入优势循环──通过多样对手池缓解,见联赛训练(第10课)──
- **搜索与策略不匹配。**AlphaZero  entrenamiento estrategia imitación de búsqueda de salida ∙ 策略网络若太小,不能表示搜索分布, entrenamiento está parado ∙
- **计算门槛。**MuZero / AlphaZero  necesita un gran número de cálculos, solo de consumo, siempre necesita cientos de GPUs 小时── hay una pequeña demostración para aprender, como AlphaZero en cuatro juegos──
- **验证器覆盖。**Si también se puede pasar por un ensayo unitario, se fortalecerá la deficiencia.

## 实际应用(Use It)

按领域划分的2026年游戏强化学习版图:

| 领域 | 主流方法 |
|--------|-----------------|
| 双人零和棋盘游戏（围棋、国际象棋、将棋） | AlphaZero / MuZero / KataGo |
| 不完全信息纸牌游戏（扑克） | 反事实遗憾最小化（Counterfactual Regret Minimization，CFR）+ 深度学习（DeepStack、Libratus、Pluribus） |
| Atari / 像素游戏 | Muesli / MuZero / IMPALA-PPO |
| 大型多人策略游戏（Dota、StarCraft） | PPO + 自我对弈 + 联赛（OpenAI Five、AlphaStar） |
| 大语言模型数学 / 代码推理 | GRPO（DeepSeek-R1、Qwen-RL、开放复现） |
| 大语言模型对齐 | DPO / RLHF-PPO，不用 GRPO；评判依据是偏好而非可验证结果 |
| 机器人 | PPO + DR，并非游戏强化学习，但使用相同策略梯度工具 |
| 组合问题 | AlphaZero 变体（AlphaTensor、AlphaDev） |

Este conjunto de esquemas, es decir, el auto-controlar, la búsqueda de mejoras, la estrategia de la gestión, la transversalidad de textos, la imagen y el control físico.

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-game-rl-designer.md`¿Qué es esto ?

```markdown
---
name: game-rl-designer
description: 为给定领域设计游戏强化学习或推理强化学习训练流水线，选择 AlphaZero / MuZero / GRPO。
version: 1.0.0
phase: 9
lesson: 12
tags: [rl, alphazero, muzero, grpo, self-play]
---

给定目标（完全信息游戏 / 不完全信息 / Atari / 大语言模型推理 / 组合问题），输出：

1. 环境匹配。规则是否已知？是否马尔可夫？是否随机？是否多智能体？据此选择 AlphaZero、MuZero 或 GRPO。
2. 搜索策略。MCTS（带学习先验的 PUCT）、Gumbel 采样、N 选优，或不搜索。
3. 自我对弈计划。对称自我对弈 / 联赛 / 离线数据 / 验证器生成。
4. 目标信号。对局结果 / 验证器奖励 / 偏好 / 学习模型，并包含稳健性计划。
5. 诊断。相对基线胜率、ELO 等级分曲线、验证器通过率、相对参考策略的 KL。

拒绝对不完全信息游戏使用 AlphaZero，转用 CFR。没有可信验证器时拒绝 GRPO。没有固定基线对手集时，拒绝任何游戏强化学习流水线，否则自我对弈 ELO 未经校准。
```

## 练习(Ejercicios)

1. **简单。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `code/main.py`El GRPO está formado por un grupo de cuatro grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos$G=8$, en menos de 1.000 veces actualizada en recepción.
2. **中等。** Conexión de la PPO a la REINFORCE ordinaria, en el mismo problema de la máquina de ganar dinero en la comparación con la GRPO en la eficiencia de la muestra y la diferencia de la recompensa
3. **困难。**扩展为长度 2 的推理链:智能体输出两个词元,验证器对词元对奖励──衡量GRPO 如何处理两步序列的信用分配──(提示:按*完整序列*计算组优势,再传播到两个词元位置──)

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 蒙特卡洛树搜索（MCTS） | “带学习网络的树搜索” | 用学习到的 $(p, v)$ 先验进行 UCB1/PUCT 选择。 |
| AlphaZero | “自我对弈 + MCTS” | 训练策略—价值网络，匹配 MCTS 访问分布和对局结果。 |
| MuZero | “学习模型的 AlphaZero” | 相同循环，但通过学习的动力学在潜在空间中进行。 |
| 组相对策略优化（Group Relative Policy Optimization，GRPO） | “无评论家的 PPO” | REINFORCE 加组均值基线与 KL。 |
| PUCT | “AlphaZero 的 UCB” | $Q + c \cdot p \cdot \sqrt{N} / (1 + N_a)$，平衡价值估计与先验。 |
| 自我对弈（Self-play） | “智能体对战过去的自己” | 零和游戏的标准方法，训练信号对称。 |
| 联赛训练（League Play） | “基于种群的自我对弈” | 从历史策略、当前策略和利用者中采样对手。 |
| 验证器奖励（Verifier Reward） | “可验证强化学习” | 奖励来自确定性检查器，如测试通过、答案匹配。 |
| 过程奖励（Process Reward） | “PRM” | 对每个推理步骤评分，而不只看最终答案。 |

## 延伸阅读(Lea más)

- [Silver 等（2017）：不借助人类知识掌握围棋（AlphaGo Zero）](https://www.nature.com/articles/nature24270)¿Qué es eso?
- [Silver 等（2018）：通过自我对弈掌握国际象棋、将棋和围棋的通用强化学习算法（AlphaZero）](https://www.science.org/doi/10.1126/science.aar6404)¿Qué es eso?
- [Schrittwieser 等（2020）：通过学习模型进行规划，掌握 Atari、围棋、国际象棋和将棋（MuZero）](https://www.nature.com/articles/s41586-020-03051-4)¿Qué es eso?
- [Vinyals 等（2019）：StarCraft II 大师水平（AlphaStar）](https://www.nature.com/articles/s41586-019-1724-z)¿Qué es eso?
- [DeepSeek-AI（2024）：DeepSeekMath，推动开放语言模型的数学推理极限（GRPO）](https://arxiv.org/abs/2402.03300)El proyecto de investigación de la Comisión sobre la seguridad de los trabajadores y de las empresas
- [DeepSeek-AI（2025）：DeepSeek-R1，通过强化学习激励大语言模型推理能力](https://arxiv.org/abs/2501.12948):完整四阶段 R1 方案及 R1-Zero 消融──
- [Brown 等（2019）：多人扑克中的超人 AI（Pluribus）](https://www.science.org/doi/10.1126/science.aay2400): CFR de gran tamaño + aprendizaje profundo.
- [Tesauro（1995）：时序差分学习与 TD-Gammon](https://dl.acm.org/doi/10.1145/203330.203343)Abri el artículo de todo esto.
- [Hugging Face TRL：GRPOTrainer](https://huggingface.co/docs/trl/main/en/grpo_trainer): utiliza la función de recompensa de autodeterminación aplicación de GRPO de producción de referencia.
- [Qwen 团队（2024）：Qwen2.5-Math，GRPO 复现](https://github.com/QwenLM/Qwen2.5-Math)• Programa de R1 de reapertura a gran escala.
- [Sutton 与 Barto（2018）：第 17 章，强化学习前沿](http://incompleteideas.net/book/RLbook2020.pdf)El marco de los materiales de enseñanza del autor en la búsqueda y el diseño de premios, R1 se concretará a escala de un modelo de gran lenguaje.
