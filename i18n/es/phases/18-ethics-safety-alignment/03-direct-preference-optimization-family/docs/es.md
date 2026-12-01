# 直接偏好优化系列(La familia de optimización de preferencias directas)

> Rafailov et al. (en 2023) demostró que la mejor solución de RLHF puede utilizar datos preferenciales para expresar en forma cerrada, por lo que se puede saltar el modelo de recompensa evidente, estrategias de optimización directa. Esta visión se deriva de una serie de métodos como IPO, KTO, SimPO, ORPO y BPO, cada método se recupera de un modelo de DPO fallido. En 2026, la adopción de algoritmos de alignación directa (DAA) del modelo frontal se ha convertido en una tarea de PPO. Pero la curva de optimización excesivamente elevada de la segunda clase sigue siendo aplicable: DAA no puede salir de la situación de la antigüedad de Hart Goodh), simplemente cambió la posición en que ocurre.

**Type:** Learn
**Languages:** Python (stdlib, six-variant preference-loss comparator), TypeScript
**Prerequisites:** 阶段 18 · 01（InstructGPT）、阶段 18 · 02（奖励投机（Reward hacking））、阶段 10 · 08（直接偏好优化基础（DPO basics））
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- Desde la RLHF de KL 约束 最优解推导 DPO de forma cerrada.
- Explicar el IPO, KTO, SimPO, ORPO y BPO, reparando el modo de funcionamiento de DPO.
- 区分隐式奖励差距 (distancia de recompensa implícita) 与偏好强度 (preferencia de la fuerza) ,并解释 IPO 恒等映射 (mapping de la identidad) 为什么重要──
- 解释 Rafailov 等人(NeurIPS 2024) ¿Por qué prueba que, incluso sin un modelo de recompensa evidente, la DAA  seguirá optimizando en exceso―

## 问题(El problema)

Sector de la educación en el campo de la educación en la educación en el campo de la educación en el campo de la educación en el campo de la educación en el campo de la educación en el campo de la educación en el campo de la educación en el campo de la educación en el campo de la educación en el campo de la educación en el campo de la educación en el campo de la educación en el campo de la educación en el campo de la educación en el campo de la educación en el campo de la educación en el campo de la educación en el campo de la educación en el campo de la educación en el campo de la educación en el campo de la educación en el campo de la educación en el campo de la educación en el campo de la educación en el campo de la educación en el campo de la educación en el campo de la educación en el campo de la educación en la educación en el campo de la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en la educación en

```math
\max_{\pi} \; \mathbb{E}_{x, y \sim \pi} \big[ r(x, y) \big] - \beta \, \mathrm{KL}(\pi \,\|\, \pi_{\text{ref}})
```

具有已知的最优解:

```math
\pi^*(y \mid x) = \frac{1}{Z(x)} \, \pi_{\text{ref}}(y \mid x) \exp\!\left(\frac{r(x, y)}{\beta}\right)
```

Por lo tanto, los premios pueden ser definidos en forma oculta por las mejores estrategias y las estrategias de referencia:

```math
r(x, y) = \beta \log \frac{\pi^*(y \mid x)}{\pi_{\text{ref}}(y \mid x)} + \beta \log Z(x)
```

Lo dará a Bradley-Terry 偏像然后, función de división`Z(x)`Será eliminado, porque sólo depende de`x`¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡

El problema es que la hipótesis de la teoría de la preferencia se encuentra en la distribución, y la estrategia de referencia es un modelo real. Estas hipótesis no pueden ser completamente validas.

## 概念(El concepto)

### 直接偏好优化(DPO, Rafaelov etc., 2023)

```math
L_{\text{DPO}} = -\log \sigma\!\left(
  \beta \log \frac{\pi(y_w \mid x)}{\pi_{\text{ref}}(y_w \mid x)}
  - \beta \log \frac{\pi(y_l \mid x)}{\pi_{\text{ref}}(y_l \mid x)}
\right)
```

Puede surgir un problema:

- 隐式奖励差                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `beta * (log(pi/pi_ref)_w - log(pi/pi_ref)_l)`没有上界──微小的偏好也可能产生任意大的差距──
- 损失会推动被选回答与被拒回答的对对数概率朝相反方向变化──只要被拒回答下降更快,被选回答的绝对对数概率也可以被压低──这是被选回答退化 (degradación) fenómeno──
- Las dos respuestas en el marco de la estrategia de referencia son muy raras.

### 恒等偏好优化 (IPO, Azar, etc.)

恒等偏好优化 (恒等偏好优化) 恒等映射的偏好概率的替代数 sigmoid――损失变为针对有界目标的平方误差:

```math
L_{\text{IPO}} = \left( \log \frac{\pi(y_w \mid x)}{\pi_{\text{ref}}(y_w \mid x)} - \log \frac{\pi(y_l \mid x)}{\pi_{\text{ref}}(y_l \mid x)} - \frac{1}{2\beta} \right)^2
```

间隔受 `1/(2 beta)`限度── la diferencia entre la intensidad de preferencia y la recompensa oculta es la misma, no se expande ilimitadamente―

### 卡尼曼特沃斯基优化(KTO,Ethayarajh etc,2024)

卡尼曼特沃斯基优化 (Kahneman-Tversky Optimization) completamente abandonado a la estructura, dado un solo señal de salida marcada, así como el segundo señal de la expectativa, se proyecta a la teoría de perspectivas (Prospect theory)

```math
v(x, y) = \sigma\!\left(\beta \log \frac{\pi(y \mid x)}{\pi_{\text{ref}}(y \mid x)} - z_{\text{ref}}\right)
```

Profita y pérdida de la adopción de diferentes pesos, Profitación de pérdida de peso Profitación de la adopción de diferentes pesos, Profitación de pérdida Profitación de la adopción de diferentes pesos, Profitación de pérdida Profitación de la adopción de diferentes pesos, Profitación de pérdida Profitación de la adopción de diferentes pesos, Profitación de pérdida Profitación de pérdida Profitación de la adopción de una cantidad de datos no comparados mucho más rica 

### 简单偏好优化(SimPO,Meng etc,2024)

简单偏好优化(Simple Preference Optimization) hace que el entrenamiento de señales coincida con el proceso de generación.

```math
L_{\text{SimPO}} = -\log \sigma\!\left(
  \frac{\beta}{|y_w|} \log \pi(y_w \mid x)
  - \frac{\beta}{|y_l|} \log \pi(y_l \mid x)
  - \gamma
\right)
```

Entre ellos el uso de espacios`gamma`保持稳定──长度归结消除了利用DPO 长度偏差失效模式的动机; según el modo de construcción,更长的 `y_w`El resultado de la investigación fue un aumento de la probabilidad de la diferenciación entre los números.

### 优势比偏好优化(ORPO,Hong etc., 2024)

优势比偏好优化 (Odds-Ratio Preference Optimization) en el estándar de SFT 负对数似然 (Negativo log-probabilidad)

```math
\begin{aligned}
L_{\text{ORPO}} &= L_{\text{NLL}}(y_w) + \lambda L_{\text{OR}} \\
L_{\text{OR}} &= -\log \sigma\!\left(\log \frac{\text{odds}(y_w)}{\text{odds}(y_l)}\right)
\end{aligned}
```

No utiliza estrategias de referencia, sino que se utiliza en SFT 项充当正规化项── entrenamiento sólo necesita una etapa, para poder obtener un modelo de base en un modelo de referencia, no necesita un SFT 检查点 (checkpoint) 

### 行为保持优化(BPO,ICLR 2026 投稿,OpenReview id=b97EwMUWu7)

El método señala que los candidatos han respondido a la pregunta de la reversión:`y_w > y_l`Pero ...`y_w`La probabilidad absoluta de número de probabilidades puede bajar. El comportamiento mantenerse optimizado (BPO) se unió a una línea de enmienda, en el informe de trabajo, en el trabajo de cálculo matemático de Llama-3.1-8B-Instruct, la tasa de precisión aumentó +10.1% en comparación con el DPO.

### 普遍结论:DAA 仍会过度优化 (El resultado universal: los DAA todavía se optimizan demasiado)

Rafailov y otros  direct对齐算法中奖励模型过度优化缩定律(Leyes de escalado para la sobreoptimización del modelo de recompensa en los algoritmos de alineación directa,NeurIPS 2024) en varios conjuntos de datos y bajo diferentes presupuestos de KL, utilizando estrategias de entrenamiento DPO、IPO、SLiC。 El premio de oro estándar se fija con la curva de cambio de KL, al igual que la curva de Gao y otros, antes de alcanzar el máximo valor de la recaída de la forma―. Durante el entrenamiento, los incentivos invisibles buscan una distribución de muestras; KL 正则无法稳定这一过程下来──

DAA  no puede salir de la vieja realidad de la realidad. Simplemente se trata de cambiar el lugar donde ocurren los problemas de un modelo de recompensa por sobre-optimización a un modelo de referencia por sobre-optimización.

### 如何选择(Elegir entre ellos,2026)

- Si hay un gran número de datos de preferencias, utiliza DPO de beta conservado; si la diferencia de longitud es evidente, utiliza SimPO.
- Si hay un desacoplado de la moneda, utilice KTO.
- Si quieres que el modelo básico comience a adoptar un solo paso de la línea de flujo, usa ORPO.
- Si en el diario aparece una probabilidad de que el número de respuestas seleccionadas se desvanezca, use BPO.
- Si la diferencia de intensidad de preferencia es grande, y el DPO está en tendencia a utilizar la IPO.

Cada laboratorio realizará una serie de pruebas a todos los cinco métodos, y elegirá el mejor método para cada tarea.

```figure
dpo-margin
```

## 实际应用(Use It)

`code/main.py`En un conjunto de datos de preferencias de juguetes, se comparan seis pérdidas: DPO, IPO, KTO, Simpo, ORPO y BPO, entre las cuales la intensidad de las preferencias reales varía con el par. Cada pérdida utiliza una estrategia de softmax pequeña, optimizando en la misma 500 a la muestra.

## 交付成果(Envío)

本课生成                       `outputs/skill-preference-loss-selector.md` Proponer una pérdida de preferencia y informar sobre el modo de prevenirla.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, informe DPO y BPO, el último seleccionado respondió a la menor cantidad de probabilidades de número.

2.  Modificar los datos de preferencias, para que todos los pares tengan la misma intensidad.

3. 让被拒绝回答的平均长度达到被选中回答的两倍――, en caso de no cambiar otras configuraciones, utilizar valores numéricos para mostrar el uso de DPO para la longitud, así como la corrección de SimPO para este problema―.

4. Rafailov 等人(NeurIPS 2024) considera que DAA 会过度优化──复现一个单点版本: dibujo seleccionado para responder a la reducción de la negativa de respuesta KL 散度,并观察 beta 较大时 DPO 过度优化──

5. 阅读 BPO 论文摘要(OpenReview b97EwMUWu7) 』写出 BPO 在 DPO 上添加那一行修正,并与 `code/main.py`El desarrollo nuclear en el medio

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 直接偏好优化（DPO） | “没有奖励模型的 RLHF” | 从 RLHF 闭式最优解推导的损失，只涉及策略参数 |
| 隐式奖励（Implicit reward） | “对数比” | `beta * log(pi(y\|x) / pi_ref(y\|x))`，即 DPO 隐含的奖励 |
| 恒等偏好优化（IPO） | “有界 DPO” | 用恒等映射替代对数 sigmoid；隐式奖励差距以 `1/(2 beta)` 为上限 |
| 卡尼曼–特沃斯基优化（KTO） | “非配对 DPO” | 在单个标签上使用带损失厌恶的前景理论效用 |
| 简单偏好优化（SimPO） | “无参考策略的 DPO” | 长度归一化对数似然加间隔，不使用参考策略 |
| 优势比偏好优化（ORPO） | “单阶段 DPO” | 负对数似然加优势比偏好项，从基础模型开始一次完成训练 |
| 行为保持优化（BPO） | “保持被选中回答的 DPO” | 在 DPO 上增加惩罚项，惩罚被选中回答绝对对数概率的下降 |
| 被选中回答退化（Degraded Chosen） | “被选中的也下降了” | 只要被拒绝回答下降得更快，DPO 就会降低被选中回答的对数概率 |
| 直接对齐算法（DAA） | “直接对齐算法” | 任何跳过显式奖励模型的偏好损失方法 |

## 延伸阅读(Lea más)

- [Rafailov 等：直接偏好优化（Direct Preference Optimization，NeurIPS 2023，arXiv:2305.18290）](https://arxiv.org/abs/2305.18290)
- [Azar 等：理解从人类偏好中学习的通用理论范式（A General Theoretical Paradigm to Understand Learning from Human Preferences，AISTATS 2024，arXiv:2310.12036）](https://arxiv.org/abs/2310.12036)El proyecto de ley de la Unión Europea
- [Ethayarajh 等：KTO，将模型对齐视为前景理论优化（KTO: Model Alignment as Prospect Theoretic Optimization，arXiv:2402.01306）](https://arxiv.org/abs/2402.01306)
- [Meng、Xia、Chen：简单偏好优化（SimPO，NeurIPS 2024，arXiv:2405.14734）](https://arxiv.org/abs/2405.14734)
- [Hong、Lee、Thorne：优势比偏好优化（ORPO，EMNLP 2024，arXiv:2403.07691）](https://arxiv.org/abs/2403.07691)
- [BPO：行为保持优化（Behavior Preservation Optimization，ICLR 2026，OpenReview b97EwMUWu7）](https://openreview.net/forum?id=b97EwMUWu7)
- [Rafailov 等：直接对齐算法中奖励模型过度优化的缩放定律（Scaling Laws for RM Overoptimization in DAAs，NeurIPS 2024，arXiv:2406.02900）](https://arxiv.org/abs/2406.02900)
