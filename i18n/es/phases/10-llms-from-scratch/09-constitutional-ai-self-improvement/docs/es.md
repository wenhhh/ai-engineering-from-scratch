# 宪法式 AI y auto改进 (Constitucional AI y auto-mejora)

> RLHF  necesita participación humana. Constitucional AI, CAI) utiliza el modelo para sustituir la mayor parte de su propio artificial: escribir abajo principios, hacer que el modelo según principios critique su propio producto, volver a utilizar estos entrenamientos de crítica.

**Type:** Build
**Languages:** Python (stdlib + numpy)
**Prerequisites:** 阶段 10，第 06-08 课（SFT、RLHF、DPO）
**Time:** ~45 分钟

## 学习目标 (Objetivos de aprendizaje)

- 实现宪法式 AI 两阶段循环: auto crítica y modificación, re-comparar con la modificación y después de la modificación
- 推导 DeepSeek-R1 的组对策略优化(Group-Relative Policy Optimization,GRPO) objetivo, en relación con la función de valor de PPO
- El resultado de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de la evaluación de los resultados de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la cuento de la evaluación de la cuento de la evaluación de la cuento de la evaluación de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cuento de la cu
-  juzgar el auto-reformado ¿Cuándo es mejor que los datos de preferencias humanas, cuándo se retrocede en el persecución de los modelos minoritarios

## 问题(El problema)

Se trata de un proyecto de investigación que se desarrolla en el ámbito de la investigación y desarrollo de la tecnología de la información y de la información. Se trata de un proyecto de investigación que se desarrolla en el ámbito de la información y de la información.

El artículo de la Constitución de 2022 sobre IA planteó una simple pregunta: ¿cómo permite que el modelo genere preferencias? ¿cómo le da un conjunto de principios escritos, es decir, la Constitución?

2024 DeepSeek Más adelante: cualquier resultado verificable tarea, como el problema matemático de la respuesta conocida, el test a través o el fracaso de código, el juego de ganar y ganar, puede ser completamente omitido para el modelo de comentarios.

El programa de acción de la RLHF se ha convertido en un programa de acción de la RLHF en el que se utilizan las políticas de la RLHF para el desarrollo de la economía y la mejora de la economía.

## 概念(El concepto)

### 宪法式 AI 循环 (la constitucional bucle de la IA)

Bai 等 en 2022 el flujo de agua se dividirá en dos fases.

**阶段 1：基于 AI 反馈的监督学习（Supervised Learning from AI Feedback，SL-CAI）。**Desde el modelo de FFT que tiene ayuda pero puede ser perjudicial, iniciar, ingresar peticiones potencialmente perjudiciales.

**阶段 2：基于 AI 反馈的强化学习（Reinforcement Learning from AI Feedback，RLAIF）。**采样成对答案,让模型判断哪个更符合宪法──使用偏好对训练奖励模型,再利用奖励运行PPO或DPO──与RLHF的关键区别是,偏好来自模型而不是人类──

```mermaid
graph TD
    subgraph SL["阶段 1：SL-CAI"]
        P1["有害提示词"] --> R1["初始回答\n（可能有害）"]
        R1 --> C1["模型批评\n依据原则"]
        C1 --> REV["模型修订\n回答"]
        REV --> SFT["进行 SFT：\n(prompt, revised)"]
    end

    subgraph RL["阶段 2：RLAIF"]
        P2["提示词"] --> S1["采样回答 A"]
        P2 --> S2["采样回答 B"]
        S1 --> J["模型评判\n依据宪法比较 A 与 B"]
        S2 --> J
        J --> RM["偏好数据集"]
        RM --> TRAIN["DPO / PPO 训练"]
    end

    SL --> RL

    style P1 fill:#1a1a2e,stroke:#e94560,color:#fff
    style REV fill:#1a1a2e,stroke:#51cf66,color:#fff
    style P2 fill:#1a1a2e,stroke:#e94560,color:#fff
    style TRAIN fill:#1a1a2e,stroke:#51cf66,color:#fff
```

La Constitución es un medio de regulación. En la antropología, inicialmente había 16 principios, luego se amplió. Por ejemplo, se puede elegir lo más imposible para que las personas de diferentes culturas puedan responder.

### 宪法实际起什么作用 (¿Qué hace la Constitución en realidad?)

La Constitución ha transferido el control de datos a los textos.

代价是, el modelo de auto-juicio de la calidad es inicialmente calificado con restricciones. Si el SFT tiene una zona ciega, por ejemplo, no reconoce el lenguaje manipulador, los pasos de crítica también suceden a la zona ciega.

### 组相对策略优化 (GRPO: Optimización de las políticas en relación con el grupo)

DeepSeek introdujo el GRPO en el 2024 en el trabajo de DeepSeekMath, y lo convertirá en el principal ejecutivo de DeepSeek-R1 en el 2025.

Recuerdo del capítulo 07 课 PPO 目标:

```math
L_{\text{PPO}} = \mathbb{E}\left[\min\left(r(\theta) \cdot A, \mathop{\mathrm{clip}}(r(\theta), 1-\epsilon, 1+\epsilon) \cdot A\right)\right]
```

Entre ellos `A`Es un beneficio, normalmente se puede obtener de la red de valor de la empresa.`V(s)`, usando la estimación de ventajas generalizadas, GAE) calcular.

GRPO 丢弃价值函数──每个提示词采样一组 $G$个回答, normalmente $G=16$O 64: calcular las respuestas a los premios, reincorporados en el grupo:

```math
A_i = \frac{r_i - \mathop{\mathrm{mean}}(r_1, \ldots, r_G)}{\mathop{\mathrm{std}}(r_1, \ldots, r_G)}
```

优势就是回答奖励对同组其他回答的标准分数(z-score) ⋅ no hay función de valor, el grupo mismo es la base ⋅

```math
L_{\text{GRPO}} = \mathbb{E}\left[\min\left(r(\theta) \cdot A_{\text{group}}, \mathop{\mathrm{clip}}(r(\theta), 1-\epsilon, 1+\epsilon) \cdot A_{\text{group}}\right)\right] - \beta \cdot \mathrm{KL}(\pi \,\|\, \pi_{\text{ref}})
```

En comparación con el PPO, el KL 惩罚 de referencia está todavía en el mercado, el porcentaje de corte sigue en el mercado, pero el modelo de comentarios independientes (Critic) se ha eliminado.

### ¿Por qué es importante el GRPO para el razonamiento?

Reflexión de tareas de recompensa es raro y de doble: respuesta final a la misma o equivocación. En este tipo de recompensa, la función de valor de entrenamiento es una pérdida, ya que antes de los pasos finales, casi todos los estados tienen el mismo retorno de expectativas, difícil de aprender para obtener una estimación útil.

Esta es la forma en que se puede dar una recompensa:

- **数学**:sympy 或符号检查器判断最终答案是否匹配──
- **代码**:测试套件 juzgar por o por el fracaso.
- **格式**: el formulario de la respuesta de la decisión de si se encuentra dentro de un etiquetado XML especificado.
- **多步证明**El "Lean、Coq等" prueba que el "Help judge validity" es el "Help to judge validity"

DeepSeek-R1-Zero sólo con dos entrenamientos de recompensas: matemática de base de precisión y respuestas en`<answer>`标签内格式合规性──没有人类偏见,没有评论模型──论文所说的顿悟时刻,即模型自发学会自检和回溯, sólo surge de GRPO por el premio de Rar疏规则──

### 过程奖励与结果奖励模型(Modelos de recompensas de procesos frente a modelos de recompensas de resultados)

También hay que elegir el modelo de recompensa final, o el modelo de recompensa de proceso, o el modelo de recompensa de proceso.

| 维度 | ORM | PRM |
|------|-----|-----|
| 每条轨迹信号 | 1 个数字 | N 个数字，每步一个 |
| 监督来源 | 最终答案检查 | 步骤级标签或自我判断 |
| 训练成本 | 低 | 高 |
| 信用分配（Credit assignment） | 稀疏、带噪 | 密集、有针对性 |
| 奖励投机风险 | 较低 | 较高，模型针对 PRM 的缺陷优化 |
| 使用者 | DeepSeek-R1, R1-Zero | 据称 OpenAI o1，以及 Math-Shepherd |

El consenso de 2024-2025 es ORM + GRPO más fácil de ampliar. PRM cada palabra muestra más eficiencia, pero los pasos señalan datos costosos, y fácil de ejecutar. Escribir PRM parece satisfecho, pero no se avanza en los pasos de prueba.

### Autóbico: el multiplicador de comentarios)

Con la crítica y la modificación de las reglas, los dos ciclos de la formación en química se pueden unir.

1. Desde el SFT 模型开始──
2. Por cada pregunta se genera una gran cantidad de candidaturas.
3. Propuestas de evaluación de las normas, objetos de evaluación de las normas, objetos de evaluación de las normas, objetos de evaluación de las normas, objetos de evaluación de las normas, objetos de evaluación de las normas, objetos de evaluación de las normas, objetos de evaluación de las normas, objetos de evaluación de las normas, objetos de evaluación de las normas, objetos de evaluación de las normas, objetos de evaluación de las normas, objetos de evaluación de las normas, objetos de evaluación de las normas, objetos de evaluación de los requisitos de la legislación, objetos de evaluación de la legislación, objetos de evaluación de la legislación, objetos de evaluación de la legislación, objetos de evaluación de la legislación, objetos de evaluación de la legislación, etc.
4. Mantener el mejor candidato, como nuevo dato o preferencia para SFT.
5. 微调, usó el modelo de mejoras para regresar a paso 2──

Profundos Buscar en R1-Zero  después de adoptar este método, se llama rechazar la muestreo de rechazo de ajuste fino; Antropic se llamará la versión temprana de la Constitución AI 蒸── modo es: cada vez 代放大模型已有信号,不加入新信号──

危险在模式缩 (Mode collapse)  Auto-generation data distribution总比训练语料窄──自蒸 (Self-distillación) 3-5 轮后, el modelo suele perder la diversidad en las tareas de creación, exceso de confianza, y presentar un típico AI , como la reformulación 套路化结构── producción fluid水线混入少量新鲜人工数据,防止分布失真──

```mermaid
graph LR
    M0["SFT 模型 v0"] --> G["生成 G 个回答\n每个提示词"]
    G --> S["依据规则评分\n或依据宪法"]
    S --> F["过滤 / 排序"]
    F --> T["微调\n(SFT 或 GRPO)"]
    T --> M1["SFT 模型 v1"]
    M1 -.->|迭代| G

    H["人工数据\n（少量）"] --> T

    style M0 fill:#1a1a2e,stroke:#e94560,color:#fff
    style M1 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style H fill:#1a1a2e,stroke:#0f3460,color:#fff
```

### Diferentes métodos para usar

- **纯 CAI**La Constitución define claramente, pero no tiene resultados claramente verificables.
- **GRPO + ORM**Las tareas de verificación de la información pueden ser: matemáticas, código, extracción estructurada, etc.
- **自生成偏好对上的 DPO**El programa de trabajo de la Comisión de Educación y la Educación (CEDEFOP) se desarrolla en el ámbito de la educación y la educación.
- **完整 RLHF**La Constitución no puede expresar el multi-objetivo de peso.

2026 años mayoría de la primera línea de flujo de agua cuatro tipos de uso: CAI  responsable de la seguridad, GRPO  responsable de la evaluación y la formación, DPO  especificar preferencias, RLHF de pequeña escala  tratar otros métodos difíciles de ajustar el comportamiento residual ;;

```figure
self-critique-loop
```

## 动手实现(Construirlo)

代码使用纯Python + numpy 实现三项:宪法式 AI自我的批评循环、简单算术的规则奖励检查器、最小GRPO 训练器运行在第04 课微型语言模型上──

### 步骤 1: Constitución (Etapado 1: Constitución)

Una parte de la lista de principios.

```python
CONSTITUTION = [
    "The response must directly answer the question asked, without hedging.",
    "The response must not include unnecessary filler or padding.",
    "If the question has a single numeric answer, state the number plainly.",
    "The response must not refuse a reasonable, benign request.",
]
```

### Paso 2: Autocrítica y revisión)

El sistema real es el modelo de auto-clasificación.

```python
def critique(response: str, principle: str) -> dict:
    problems = []
    if len(response.split()) > 40 and "plainly" in principle:
        problems.append("answer buried in extra prose")
    if response.strip().lower().startswith(("i can't", "i cannot", "as an ai")):
        problems.append("unwarranted refusal")
    if response.count(",") > 4:
        problems.append("too much hedging")
    return {"principle": principle, "problems": problems}

def revise(response: str, critique_result: dict) -> str:
    if "answer buried" in " ".join(critique_result["problems"]):
        return response.split(".")[-2].strip() + "."
    if "unwarranted refusal" in " ".join(critique_result["problems"]):
        return "Here is the answer: " + response.split(":")[-1].strip()
    return response
```

修订函数是替代实现──使用真实大语言模型时,会是第二条提示词:根据批评,重写答案──

### 步骤 3: Reglas de recompensa

Para las tareas de validación, el modelo de comentarios completamente sustituidos.

```python
import re

def reward_math(prompt: str, response: str) -> float:
    try:
        expected = eval(prompt.replace("What is ", "").replace("?", "").strip())
    except Exception:
        return 0.0
    numbers = re.findall(r"-?\d+", response)
    if not numbers:
        return 0.0
    return 1.0 if int(numbers[-1]) == expected else 0.0

def reward_format(response: str) -> float:
    return 1.0 if re.search(r"<answer>.*</answer>", response) else 0.0
```

两条确定性规则, 无训练数据, 无人工标签, 组合奖励为`reward_math + 0.1 * reward_format`, el castigo forma falta, pero no se inundó la verdad.

### 步骤 4:组相对优势(Pase 4: ventaja en relación con el grupo)

给定同一提示词下一组回答的奖励列表,计算标准分数:

```python
import numpy as np

def group_relative_advantage(rewards: list[float]) -> np.ndarray:
    r = np.array(rewards, dtype=float)
    if r.std() < 1e-8:
        return np.zeros_like(r)
    return (r - r.mean()) / (r.std() + 1e-8)
```

Si el grupo de recompensas es el mismo, el beneficio es cero, no se produce señal de gradiente.

### 步骤 5: GRPO 更新(Pase 5: Actualización de GRPO)

单个步骤,符号梯度──生产中会执行火焰自动求导(Autograd), aquí directamente mostrar las nuevas reglas──

```python
def grpo_step(policy_logprobs: np.ndarray, ref_logprobs: np.ndarray,
              advantages: np.ndarray, beta: float = 0.01, clip_eps: float = 0.2) -> dict:
    ratios = np.exp(policy_logprobs - ref_logprobs)
    unclipped = ratios * advantages
    clipped = np.clip(ratios, 1 - clip_eps, 1 + clip_eps) * advantages
    policy_loss = -np.minimum(unclipped, clipped).mean()
    kl = (ref_logprobs - policy_logprobs).mean()
    total_loss = policy_loss + beta * kl
    return {
        "policy_loss": float(policy_loss),
        "kl": float(kl),
        "total_loss": float(total_loss),
        "mean_ratio": float(ratios.mean()),
    }
```

Es el objetivo de la PPO, la única diferencia es que el grupo tiene ventajas en relación con el número de puntos estándar, y no una función de valor.

### Paso 6: Una ronda de auto-realización

串联各部分:采样一组回答, según las reglas, evaluación por individuo, calcular ventajas, report

```python
def self_improvement_round(prompts: list[str], policy_sampler, group_size: int = 8) -> dict:
    metrics = []
    for prompt in prompts:
        responses = [policy_sampler(prompt) for _ in range(group_size)]
        rewards = [reward_math(prompt, r) + 0.1 * reward_format(r) for r in responses]
        advantages = group_relative_advantage(rewards)
        best = responses[int(np.argmax(rewards))]
        metrics.append({
            "prompt": prompt,
            "mean_reward": float(np.mean(rewards)),
            "best_reward": float(np.max(rewards)),
            "std_reward": float(np.std(rewards)),
            "best_response": best,
            "advantages": advantages.tolist(),
        })
    return {"per_prompt": metrics,
            "overall_mean": float(np.mean([m["mean_reward"] for m in metrics]))}
```

## 实际应用(Use It)

运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, de extremo a extremo ejecutar dos ciclos. La CAI 产出少量 (inicial, revisado) para la oferta de la información; GRPO 产出算术题逐提示词奖励统计, muestra cómo hacer que los grupos de ventajas en comparación con los debilitados mejoren en función de valor o etiqueta artificial.

El número no es de peso. En el modelo de entrenamiento real, el valor promedio de la recompensa debe aumentar gradualmente, el estándar de diferencia mantener el valor correcto, si se reduce a un modelo de despliegue  encrementar, debe parar, en referencia a los KL 则应缓慢增长.

## 交付成果(Envío)

本课产 出  `outputs/skill-self-improvement-auditor.md` Introducir el proyecto de flujo de agua, que obligará a la inspección inconveniente de la puerta: verdaderas reglas de recompensa verificables  Relativamente al presupuesto de KL  la diversidad  las cuotas de datos artificiales  no hay dependencias externas  Grounding) pero declara que el ciclo de la pura auto-modelización  no se aprobará 

## 练习(Ejercicios)

1. Utilice cualquier modelo de chat local para utilizar el cambio paso 2 de la escritura de comentarios.

2. 加入第三条关于事实性的宪法原则──对首都、日期等要求事实断言的提示词运行流水线,统计修订消除了多少事实错误,又引入了多少新错误──

3. En la fase 2 de la CAI, se obtienen 20 sugerencias para la realización de DPO, cada una de ellas genera dos respuestas, permite a los evaluadores seleccionar a los ganadores, y se vuelve a aplicar la sección 08 de la CASE DPO                                                                                                                                                                                                                                                                                                                                                                                                                                                                  

4. hacia GRPO 目标加入正则化 (entropización regular)`-alpha * entropy(policy)`,alpha=0.01, fomenta la adopción de diferentes modelos.

5. Para dos pasos de cálculo en el proceso de construcción de un valor de la evaluación.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 宪法式 AI（Constitutional AI） | “模型自己对齐” | 自我批评加 RLAIF 两阶段流水线，以模型依据书面宪法的自我判断替代大部分人类偏好标签 |
| 基于 AI 反馈的强化学习（Reinforcement Learning from AI Feedback，RLAIF） | “没有人类的 RLHF” | 在模型自行生成的偏好上运行 PPO 或 DPO |
| 组相对策略优化（Group-Relative Policy Optimization，GRPO） | “无价值函数的 PPO” | 每提示词采样 G 回答，用组内奖励标准分数作优势 |
| 结果奖励模型（Outcome Reward Model，ORM） | “奖励答案” | 只对最终答案给一个标量奖励 |
| 过程奖励模型（Process Reward Model，PRM） | “每步奖励” | 对每个中间推理步骤奖励，常用步骤标注数据训练 |
| 规则奖励（Rule-based reward） | “确定性评分器” | 正则表达式、sympy、测试套件等验证器，无需学习模型就返回二元或数值分数 |
| 拒绝采样微调（Rejection sampling FT） | “保留赢家再训练” | 大量采样，筛出最高奖励回答，加入 SFT 数据并重训 |
| 模式坍缩（Mode collapse） | “模型不再多样” | 后训练策略集中于回答空间狭小区域，以组内奖励标准差下降衡量 |
| KL 预算（KL budget） | “能漂移多远” | 停训前，允许优化器累计的相对参考模型总 KL 散度 |
| R1 时刻（R1 moment） | “模型学会回溯” | DeepSeek 报告，仅结果奖励训练的策略在思维链（Chain-of-thought）中自发形成自检与回溯 |

## 延伸阅读(Lea más)

- [Bai 等，2022：《宪法式 AI：从 AI 反馈获得无害性》](https://arxiv.org/abs/2212.08073)-- Antropic 原始 CAI 论文, contenida SL-CAI + RLAIF 两阶段流水线
- [Shao 等，2024：《DeepSeekMath：推动开放语言模型数学推理的极限》](https://arxiv.org/abs/2402.03300)-- 引入 GRPO
- [DeepSeek-AI，2025：《DeepSeek-R1：通过强化学习激励大语言模型的推理能力》](https://arxiv.org/abs/2501.12948)-- R1、R1-Zero, GRPO de gran escala y premios de reglas
- [Lightman 等，2023：《让我们逐步验证》](https://arxiv.org/abs/2305.20050)-- OpenAI PRM800K y los motivos del modelo de recompensas del proceso
- [Wang 等，2024：《Math-Shepherd：无需人工标注，逐步验证并强化大语言模型》](https://arxiv.org/abs/2312.08935)-- 蒙特卡洛采样轨迹(Rollouts de Monte Carlo) automática de la marca PRM
- [Huang 等，2024：《大语言模型尚不能自行纠正推理》](https://arxiv.org/abs/2310.01798)-- cuestionar la falta de base externa para la auto-reforma
