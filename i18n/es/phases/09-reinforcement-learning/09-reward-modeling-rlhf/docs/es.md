# 奖励建模与人类反强化学习(Reward Modeling & RLHF)

> La gente no puede responder a una buena ayudante para escribir una función de recompensa, pero puede comparar dos respuestas y elegir una mejor. Según estos modelos de recompensa adecuados de comparación, vuelve a hacer que un modelo de lenguaje se dirija a él para realizar una capacitación de fuerza. En 2017, Cristiano propuso que la InstrucciónGPT se aplicara en 2022; este programa transformó a la GPT-3 en ChatGPT. En 2026, la mayoría de la gente lo reemplazó por DPO, pero el modelo de pensamiento sigue siendo aplicable.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 05（情感分析），阶段 9 · 08（PPO）
**Time:** 约 45 分钟

## 问题(El problema)

Usted utiliza un modelo de lenguaje. Puede escribir un lenguaje correcto, pero también puede mentir.

Usted necesita una *marcación de la expresión*, expresar  para la instrucción X, responder A a la respuesta B 🏼                                                                                                                                                                                                                                                

基于人类反的强化学习(Reinforcement Learning from Human Feedback,RLHF;Christiano等,2017;Ouyang等,2022) convertir las preferencias en modelos de recompensa, a través de PPO 根据该奖励优化语言模型──三步是:监督微调(Supervised Fine-Tuning,SFT)→ 奖励模型(Reward Model,RM)→ PPO── es el programa de ChatGPT,Claude,Gemini 及其他 para el modelo de grandes idiomas que se lanzará en 20232025

En 2026 años, el proceso de optimización de preferencias directas, el proceso de optimización de preferencias directas, la fase 10 · 08) se sustituye, ya que el costo es más bajo, el resultado es casi igual. Pero el modelo de recompensa sigue siendo el mejor de los modelos de evaluación y el modelo de evaluación de la evaluación de la tecnología.

## 概念(El concepto)

![三阶段 RLHF：SFT、根据成对偏好训练 RM、带 KL 惩罚的 PPO](../assets/rlhf.svg)

**阶段 1：监督微调（SFT）。**Desde el modelo de base de la preparación, se hace una pequeña modificación de la muestra de comportamiento objetivo de la escritura humana, como seguir las respuestas a las instrucciones, responder a las respuestas y demás.$\pi_{\text{SFT}}$Pero su espacio de movimiento sigue sin límites.

**阶段 2：奖励模型训练。**

- 收集提示词                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          $x$Y por lo tanto, no es posible.$(y_+, y_-)$, por el hombre marcado 优于 y_──
-  entrenamiento de la recompensa modelo $R_\phi(x, y)$, déjame hacerlo .$y_+$Más alto que el tiempo.
- Logros:**Bradley-Terry 成对逻辑损失**¿Qué es esto ?

  $L(\phi) = -\mathbb{E}[ \log \sigma(R_\phi(x, y_+) - R_\phi(x, y_-)) ]$

  $\sigma$Es un sigmoide  función。 el premio de diferencia a la preferencia de la selección de números.

- $R_\phi$Normalmente desde el modelo inicial de SFT, la parte superior añade la cantidad de salida de cabeza.

**阶段 3：针对 RM 运行带 KL 惩罚的 PPO。**

- Desde$\pi_{\text{SFT}}$Iniciación de estrategias de entrenamiento$\pi_\theta$, retener 结的* referencia modelo* $\pi_{\text{ref}} = \pi_{\text{SFT}}$¿Qué es eso?
-  respuesta $y$结束时的奖励:
  $r_{\text{total}}(x, y) = R_\phi(x, y) - \beta \cdot \mathrm{KL}(\pi_\theta(\cdot \mid x) \Vert \pi_{\text{ref}}(\cdot \mid x))$

  KL 惩罚防止 $\pi_\theta$ arbitrario $\pi_{\text{SFT}}$Es un "normal" y no un "hard faith".$\beta$Normalmente se obtiene de 0.01-0.05
- Utiliza este premio para ejecutar PPO (第08 课) ⋅优势在词元级轨迹上计算, pero RM sólo da una respuesta completa.

**为什么需要 KL？**没有它,PPO 很容易找到奖励投机策略,因为RM sólo se encuentra en la distribución de complemento en el texto.$\pi_\theta$留在 RM 训练时的流形附近, es el RLHF más importante en el proceso de reglamentación.

**2026 年现状：**

- **DPO**(Rafailov, 2023): a través del número de números de cálculo, se realizará la fase 2+3 合并为偏好数据上的单个监督损失――无需RM和PPO, sólo con un pequeño porcentaje de cálculo se alcanzará la misma calidad−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−−
- **组相对策略优化（Group Relative Policy Optimization，GRPO）**(DeepSeek,20242025): utilizó el grupo de PPO en comparación con los comentarios de base, el premio proviene de un verificador*(código de ejecución / matemática de respuesta), y no de RM de entrenamiento humano.
- **过程奖励模型（Process Reward Model，PRM）：**Para la respuesta parcial, es decir, cada evaluación de los pasos de la racionalización, para la racionalización de las tareas RLHF y GRPO 变体.
- **宪法式 AI（Constitutional AI）/ 基于 AI 反馈的强化学习（Reinforcement Learning from AI Feedback，RLAIF）：**Utilizando un modelo de lenguaje grande preparado para reemplazar a los prefijos de generación humana, la expansión de los prefijos y el presupuesto de datos.

```figure
reward-model
```

## 动手实现(Construirlo)

Este curso utiliza un pequeño conjunto de palabras que representan una cadena de letras.`code/main.py`¿Qué es eso?

### 第 1 步: sintetizado preferencia datos

```python
PROMPTS = ["help me", "answer me", "explain this"]
GOOD_WORDS = {"clear", "specific", "kind", "thorough"}
BAD_WORDS = {"vague", "rude", "wrong", "short"}

def make_pair(rng):
    x = rng.choice(PROMPTS)
    y_good = rng.choice(list(GOOD_WORDS)) + " " + rng.choice(list(GOOD_WORDS))
    y_bad = rng.choice(list(BAD_WORDS)) + " " + rng.choice(list(BAD_WORDS))
    return (x, y_good, y_bad)
```

En el verdadero RLHF, este paso es realizado por los marcadores humanos.`(prompt, preferred_response, rejected_response)`¿Qué es eso?

### Paso 2: modelo de recompensa Bradley-Terry)

线性评分为 `R(x, y) = w · bag(y)`❖ Minimizar el BT en el entrenamiento

```python
def rm_train_step(w, x, y_pos, y_neg, lr):
    r_pos = dot(w, bag(y_pos))
    r_neg = dot(w, bag(y_neg))
    p = sigmoid(r_pos - r_neg)
    for tok, cnt in bag(y_pos).items():
        w[tok] += lr * (1 - p) * cnt
    for tok, cnt in bag(y_neg).items():
        w[tok] -= lr * (1 - p) * cnt
```

Después de un par de actualizaciones,`w`¡Me dará el peso de los malos!

### Paso 3: Política de PPO en la parte superior de RM)

玩具策略 generar un palabra en el lenguaje.$\log \pi_\theta(\text{token} \mid \text{prompt})$,加入相对参考模型的 KL 惩罚, reaplicar PPO 剪替目标──

```python
def rlhf_step(theta, ref, w, prompt, rng, eps=0.2, beta=0.1, lr=0.05):
    logits_theta = policy_logits(theta, prompt)
    probs = softmax(logits_theta)
    token = sample(probs, rng)
    logits_ref = policy_logits(ref, prompt)
    probs_ref = softmax(logits_ref)
    reward = dot(w, bag([token])) - beta * kl(probs, probs_ref)
    # ppo-style update on theta, treating reward as the return
    ...
```

### 第 4 步:监控 KL(Pase 4: monitorear el KL)

Cada actualización sigue el promedio$\mathrm{KL}(\pi_\theta \Vert \pi_{\text{ref}})$ Si gradualmente se supera `~5-10`(según la respuesta agregada de cada palabra en KL, unit为 nat, es decir, TRL 记录的单位), el estrategia ha sido muy lejos $\pi_{\text{SFT}}$¿ Qué ?$\beta$过低(提高它以拉回策略), para que el incentivo de la inversión comience a aparecer.

### 第 5 步: utilizar TRL 的生产方案(Pase 5: la receta de producción con TRL)

Comprender el flujo de agua de los juguetes, abajo mostramos cómo los usuarios de la biblioteca real pueden escribir un ciclo.[TRL 库](https://huggingface.co/docs/trl)Es decir, el proceso de desarrollo de la tecnología de la información.`RewardTrainer`, Etapa 3 Utilizaciones de referencia de modelo de`PPOTrainer`¿Qué es eso?

```python
# Stage 2: reward model from pairwise preferences
from trl import RewardTrainer, RewardConfig
from transformers import AutoModelForSequenceClassification, AutoTokenizer

tok = AutoTokenizer.from_pretrained("meta-llama/Llama-3.1-8B-Instruct")
rm = AutoModelForSequenceClassification.from_pretrained(
    "meta-llama/Llama-3.1-8B-Instruct", num_labels=1
)

# dataset rows: {"prompt", "chosen", "rejected"} — Bradley-Terry format
trainer = RewardTrainer(
    model=rm,
    tokenizer=tok,
    train_dataset=preference_data,
    args=RewardConfig(output_dir="./rm", num_train_epochs=1, learning_rate=1e-5),
)
trainer.train()
```

```python
# Stage 3: PPO against the RM with KL penalty to the SFT reference
from trl import PPOTrainer, PPOConfig, AutoModelForCausalLMWithValueHead

policy = AutoModelForCausalLMWithValueHead.from_pretrained("./sft-checkpoint")
ref    = AutoModelForCausalLMWithValueHead.from_pretrained("./sft-checkpoint")  # frozen

ppo = PPOTrainer(
    config=PPOConfig(learning_rate=1.41e-5, batch_size=64, init_kl_coef=0.05,
                     target_kl=6.0, adap_kl_ctrl=True),
    model=policy, ref_model=ref, tokenizer=tok,
)

for batch in dataloader:
    responses = ppo.generate(batch["query_ids"], max_new_tokens=128)
    rewards   = rm(torch.cat([batch["query_ids"], responses], dim=-1)).logits[:, 0]
    stats     = ppo.step(batch["query_ids"], responses, rewards)
    # stats includes: mean_kl, clip_frac, value_loss — the three PPO diagnostics
```

库帮你完成三件事――`adap_kl_ctrl=True`实现自适应 β 调度:观测 KL 超过 `target_kl`时 β 翻倍,低于一半时 β 减半―― referencia modelo según el acuerdo, no puede ser inesperado con `policy`Compartidos: el valor de la salida se encuentra en el mismo eje de la estrategia,`AutoModelForCausalLMWithValueHead`Añadirá un estándar de MLP  salida de cabeza, esto es TRL de la división de informe `policy/kl`Y `value/loss`De las razones.

## 常见陷(Pitras)

- **过度优化 / 奖励投机。**RM está perfecto.$\pi_\theta$Se puede encontrar un índice de resistencia de alta pero de baja calidad. Los síntomas son el aumento continuo de la recompensa, mientras que la evaluación artificial se detiene o disminuye.$\beta$、 ampliar el rm    entrenamiento datos de cobertura ∙
- **长度投机（Length Hacking）。**Usar el entrenamiento de respuestas de RM sempre implica la duración de la recompensa, estrategia para así aprender a irrigar la agua.
- **RM 太小。**RM al menos necesita ser tan grande como el estrategia.
- **KL 调参。**b 太低会导致漂移和奖励投机, 太高则让策略几乎不变──标准技巧是使用*自适应* β,将每步 KL 控制在固定目标──
- **偏好数据噪声。**Aproximadamente el 30% de los etiquetas humanas tienen ruido o diferenciación.
- **离策略问题。**Después de la primera ronda, el PPO ha adoptado un pequeño enfoque de control de la tasa de recorte de datos.

## 实际应用(Use It)

El RLHF de 2026 se divide en varios niveles:

| 层次 | 目标 | 方法 |
|-------|--------|--------|
| 指令遵循、有帮助性、无害性 | 对齐 | 优先使用 DPO（阶段 10 · 08），而非 RLHF-PPO。 |
| 推理正确性（数学、代码） | 能力 | 使用验证器奖励的 GRPO（阶段 9 · 12）。 |
| 长时域多步任务 | 智能体式能力 | PPO / GRPO，结合逐步过程奖励模型。 |
| 安全 / 拒绝行为 | 安全 | 带独立安全 RM 的 RLHF-PPO，或宪法式 AI。 |
| 推理时 N 选优 | 快速对齐 | 解码时使用 RM，无需训练策略。 |
| 奖励蒸馏 | 推理计算 | 在冻结语言模型上训练小型“奖励输出头”。 |

RLHF es el método principal de 2022-2024 años. En 2026, la producción de líneas de agua de alta calidad es prioritaria con el uso de DPO, sólo depende de la RM o de los pasos clave para el uso de PPO.

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-rlhf-architect.md`¿Qué es esto ?

```markdown
---
name: rlhf-architect
description: 为语言模型设计 RLHF / DPO / GRPO 对齐流水线，包含 RM、KL 与数据策略。
version: 1.0.0
phase: 9
lesson: 9
tags: [rl, rlhf, alignment, llm]
---

给定基座语言模型、目标行为（对齐 / 推理 / 拒绝 / 智能体）及偏好或验证器预算，输出：

1. 阶段。SFT？RM？DPO？GRPO？说明选择依据。
2. 偏好或验证器来源。人类、AI 反馈、规则、单元测试通过，或奖励蒸馏。
3. KL 策略。固定 β、自适应 β，或 DPO（隐式 KL）。
4. 诊断。平均 KL、奖励稳定性、过度优化防护（留出人工评估）。
5. 安全门槛。红队测试集、拒绝率，安全 RM 与有帮助性 RM 分离。

没有 KL 监控时，拒绝交付 RLHF-PPO。拒绝使用小于目标策略的 RM。拒绝仅按长度给奖励。没有保留盲测人工评估集的流水线，标记为缺乏过度优化防护。
```

## 练习(Ejercicios)

1. **简单。**Con 500 para el entrenamiento de datos de preferencias sintéticas .`code/main.py`Mediante el modelo de recompensa Bradley-Terry, el porcentaje de precisión de los 100 datos que se han publicado debe superar el 90%
2. **中等。**取 $\beta \in \lbrace 0.0, 0.1, 1.0 \rbrace$运行玩具 PPO-RLHF 循环──分别绘制更新过程中 RM 得分与参考模型 KL 的关系── ¿cuál es la relación entre las operaciones y los proyectos de recompensa?
3. **困难。**En el mismo preferencia de datos para lograr DPO (conclusos de preferencias similares a pérdidas), con RLHF-PPO 流水线

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 人类反馈强化学习（RLHF） | “对齐强化学习” | SFT + RM + PPO 三阶段流水线（Christiano，2017；Ouyang，2022）。 |
| 奖励模型（RM） | “评分网络” | 通过 Bradley-Terry 拟合成对偏好的标量函数。 |
| Bradley-Terry | “成对逻辑损失” | $P(y_+ \succ y_-) = \sigma(R(y_+) - R(y_-))$；标准 RM 目标。 |
| KL 惩罚（KL Penalty） | “留在参考模型附近” | 奖励中的 $\beta \cdot \mathrm{KL}(\pi_\theta \Vert \pi_{\text{ref}})$，抵御奖励投机的正则项。 |
| 奖励投机（Reward Hacking） | “古德哈特定律” | 策略利用 RM 缺陷；症状是奖励上升、人工评估不变。 |
| AI 反馈强化学习（RLAIF） | “AI 标注偏好” | 标签来自其他语言模型而非人类的 RLHF。 |
| 过程奖励模型（PRM） | “过程评分模型” | 对部分推理步骤评分，用于推理流水线。 |
| 宪法式 AI（Constitutional AI） | “Anthropic 的方法” | 根据明确规则引导 AI 生成偏好。 |

## 延伸阅读(Lea más)

- [Christiano 等（2017）：从人类偏好进行深度强化学习](https://arxiv.org/abs/1706.03741): Abre el artículo de RLHF
- [Ouyang 等（2022）：InstructGPT，利用人类反馈训练语言模型遵循指令](https://arxiv.org/abs/2203.02155)El programa de trabajo de la Comisión de Asuntos Sociales y de Seguridad Social
- [Stiennon 等（2020）：利用人类反馈学习摘要](https://arxiv.org/abs/2009.01325): Más temprano utilizado para extraer RLHF
- [Rafailov 等（2023）：直接偏好优化](https://arxiv.org/abs/2305.18290)El proyecto de ley de la RLHF 时代的默认选择──
- [Bai 等（2022）：宪法式 AI，从 AI 反馈学习无害性](https://arxiv.org/abs/2212.08073)El RLAIF y el ciclo de autocrítica.
- [Anthropic 的 RLHF 论文，Bai 等（2022）：训练有帮助且无害的助手](https://arxiv.org/abs/2204.05862)¿Qué es esto?
- [Hugging Face TRL 库](https://huggingface.co/docs/trl): producción `RewardTrainer`Y `PPOTrainer`◊ leer el código fuente del entrenador, entender su adaptación a KL y el valor de la salida de detalles.
- [Hugging Face：图解基于人类反馈的强化学习](https://huggingface.co/blog/rlhf), autor Lambert、Castricato、von Werra、Havrilla:带图示讲解三阶段流水线的经典导读──
- [von Werra 等（2020）：TRL，Transformer 强化学习](https://github.com/huggingface/trl):对应库;`examples/`提供 Llama、Mistral、Qwen 的端到端 RLHF 脚本。
- [Sutton 与 Barto（2018）：第 17.4 节，设计奖励信号](http://incompleteideas.net/book/RLbook2020.pdf)El concepto de "preparativo" es el principio de la idea de "preparativo".
