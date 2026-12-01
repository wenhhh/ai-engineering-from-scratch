# Desde la realidad se traslada a la realidad (Sim-to-Real Transfer)

> En la simulación, el entrenamiento es una estrategia que no funciona en el hardware, es recordar la estrategia de la simulación.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 08（PPO），阶段 2 · 10（偏差 / 方差）
**Time:** 约 45 分钟

## 问题(El problema)

trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento trenamiento tren

Pero el simulador no es preciso. El eje de fricción es mayor al valor descrito por el modelo MuJoCo, el fak机 existe como un simulador sin contenido de cambios, el eletrodoméstico tiene un 99% de los simuladores que ignoran la demora, el retroceso y el cambio de viento, la polvo, el cambio de luz destruye la estrategia de entrenamiento en el ideal.**现实差距（Reality Gap）**, es decir, la diferencia sistémica entre la distribución real y la distribución real, es el problema central de la implementación de la capacitación de los robots.

Usted necesita* para la simulación a la distribución real desplazarse de la estabilidad* de las estrategias. En la historia hay tres líneas: la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la simulación de la

## 概念(El concepto)

![三种仿真到现实范式：域随机化、域适应、系统辨识](../assets/sim-to-real.svg)

**域随机化（Domain Randomization，DR）。**Tobin 等(2017) Peng 等(2018) propuso. En el entrenamiento, todas las simulaciones posibles se pueden automatizar con diferentes parámetros de simulación de los robots reales: calidad, fricción, proporción de los motores  microclases  Proporcional-Derivado, PD) aumento de beneficios  Sensor ruido 相机位置, luz, estructura  contacto modelo.

- **优点：**No necesita datos reales. Un conjunto de programas se puede utilizar en varios tipos de máquinas.
- **缺点：**La exceso de casualidad generaliza una estrategia demasiado cautelosa.

**系统辨识（System Identification，SI）。**trenamiento previo con datos reales para adaptarse a los parámetros reales

- **优点：**訓練目標精确、噪声低──
- **缺点：**策略看不到剩余模型错误; pequeños efectos no identificados, por ejemplo, la zona de muerte de la máquina, todavía conducirán a la imposibilidad de la implementación.

**域适应（Domain Adaptation）。**En el simulacro de entrenamiento, reutilice una pequeña cantidad de datos reales.

- **现实—仿真—现实（Real2Sim2Real）：**Usar el verdadero camino para aprender a hacer el verdadero.$f(s, a, z) - f_{\text{sim}}(s, a)$, re-en la modificación de la simulación de entrenamiento después. No se necesita una gran cantidad de datos reales para reducir la diferencia.
- **观测适应（Observation Adaptation）：**Con un extractor de características de aprendizaje, por ejemplo, la generación de imágenes de la red de la generación de redes adversarias (GAN) a la proyección de imágenes, el entrenamiento se convertirá en una estrategia de observación de la realidad.

**特权学习 / 教师—学生（Privileged Learning / Teacher-Student）。**Miki 等(2022,ANYmal 四足机器人) propuso──在仿真中训练能访问特权信息的* docentes*, por ejemplo,摩擦真值、地形高度、惯性测量单元(Inertial Measurement Unit,IMU)漂移──蒸出只看真感器观测的*学生*──学生学会从历史推断特权特征,从而适应不同物理参数──

**大规模并行仿真（Massively Parallel Simulation）。**20242026 años, Isaac Lab、Mujoco MJX、Brax 都能在单张 GPU上运行数千并行机器人──PPO 配合 4,096 并行人形机器人,数小时就能收集数年的经验──训练分布越广,现实差距越小;当这4,096 环境各自采用不同随机参数时,DR 几乎没有额外成本──

**2026 年实际方案，以四足行走为例：**

1. La carga se hace a la medida de la masa, a la medida de la fuerza, el fricción, el aumento de la carga y la mejora de la carga.
2. Utiliza estrategias de entrenamiento de maestros, incluyendo gráficos de terreno 机体速度真值.
3. Desde el profesor hasta el estudiante, el estudiante sólo usa el sentido de su cuerpo, como la pierna.
4. Por ejemplo, el sistema de control de la información de la IMU puede ser utilizado para evaluar la información de la IMU.
5. 部署, en 10 以上环境零样本测试―― cuando fracasa, utiliza PPO con seguridad limitada para hacer unos minutos de verdadero ambiente

```figure
f3-reality-gap
```

## 动手实现(Construirlo)

Esta clase de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código

### Paso 1: Simulación parámetrizada

```python
def step(state, action, slip):
    if rng.random() < slip:
        action = random_perpendicular(action)
    ...
```

`slip`En los robots reales, puede soportar el fricción, la calidad, el aumento de la máquina, o cualquier cantidad de cambios entre la realidad y la realidad.

### 第 2 步: usar DR 训练(Pase 2: entrenar con DR)

Cada recuerdo comienza a tomar.`slip ~ Uniform[0.0, 0.4]`, entrenar PPO、Q 学习或其他算法,重复许多回合──

### Paso 3: evaluar el nivel de movimiento real 滑移水平上零样本评估 (paso 3: evaluar el tiro cero)

En el`slip ∈ {0.0, 0.1, 0.2, 0.3, 0.5, 0.7}`上评估──前四在训练支持集内;`0.5`Y `0.7`En el exterior, la estrategia de entrenamiento de la RD debe ser más o menos favorable, en el exterior, la estrategia de entrenamiento de la RD debe ser más o menos flexible.

### Paso 4: comparación con el entrenamiento de estrecha extensión

另训一个仅使用 `slip = 0.0`La estrategia, en el mismo.`slip`扫描范围评估──真实滑移一旦 > 0,就应看到性能大幅下降──

## 常见陷(Pitras)

- **随机化过多。**En el`slip ∈ [0, 0.9]`En el entrenamiento superior, se hace que la estrategia sea muy desagradable, el mejor camino no se intenta.
- **随机化过少。**                                                                                                                                                                                                                                                              
- **参数空间识别错误。**随机化错误对象, por ejemplo, verdadera diferencia es el tiempo de la máquina, pero con frecuencia la máquina de color, DR es inefficace.
- **特权信息泄漏。**El profesor decide la acción de la situación de todo el mundo, no sólo depende de la observación, puede hacer que el estudiante no pueda seguir.
- **仿真到仿真迁移失败。**La estrategia para hacer más difícil las simulaciones no está estable, no está estable para el mundo real.
- **没有真实安全包络。**策略在仿真和现实中有效, pero sin barreras de seguridad básicas, todavía puede dañar el hardware―en los controladores de tipo no aprendiz se incluyen restricciones de velocidad、volume y conexión―.

## 实际应用(Use It)

2026 años de la realidad actual:

| 领域 | 技术栈 |
|--------|-------|
| 足式移动（ANYmal、Spot、人形机器人） | Isaac Lab + DR + 特权教师 / 学生 |
| 操作（灵巧手、抓取放置） | Isaac Lab + DR + 视觉 DR-GAN |
| 自动驾驶 | CARLA / NVIDIA DRIVE Sim + DR + 真实数据微调 |
| 无人机竞速 | RotorS / Flightmare + DR + 在线适应 |
| 手指 / 手内操作 | OpenAI Dactyl，前所未有规模的 DR |
| 工业机械臂 | MuJoCo-Warp + SI + 少量真实数据微调 |

 Cualquier tarea de control de escala sigue un flujo de trabajo uniforme: el mejor que pueda para imitar, la parte que puede no para adaptarse, la estrategia de entrenamiento a gran escala, la disolución, la seguridad y la seguridad.

## 交付成果(Envío)

保存为                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `outputs/skill-sim2real-planner.md`¿Qué es esto ?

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

## 练习(Ejercicios)

1. **简单。**En el mundo fijo, el movimiento de la red se desliza.$\text{slip} \in \lbrace 0.0, 0.1, 0.3, 0.5 \rbrace$Sobre la evaluación, el dibujo de los informes con la evolución de la curva.
2. **中等。**采样                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `slip ~ Uniform[0, 0.3]` entrenar DR Q  学习智能体, utilizar el mismo análisis de alcance de evaluación― en la distribución fuera de la plantilla=0.5 时, DR 带来多少收益?
3. **困难。** Realizar el programa: desde el sli=0.0                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [Tobin 等（2017）：用于深度神经网络从仿真迁移到现实的域随机化](https://arxiv.org/abs/1703.06907)El trabajo de la Universidad de San Francisco, en el que se desarrolló la investigación, fue un gran éxito.
- [Peng 等（2018）：通过动力学随机化实现机器人控制从仿真到现实的迁移](https://arxiv.org/abs/1710.06537):动力学 DR、四足移动。
- [OpenAI 等（2019）：用机械手解魔方](https://arxiv.org/abs/1910.07113):Dactyl, ADR de gran tamaño
- [Miki 等（2022）：学习野外四足机器人的稳健感知移动](https://www.science.org/doi/10.1126/scirobotics.abk2822)El profesor de ANYmal 学生方法。
- [Makoviychuk 等（2021）：Isaac Gym，用于机器人学习的高性能 GPU 物理仿真](https://arxiv.org/abs/2108.10470)El proyecto de acción de la Comisión de Asuntos Exteriores de la Unión Europea (UE) se desarrolla en el marco de la iniciativa de la Comisión de Asuntos Exteriores de la Unión Europea (UE) para la implementación de la política de desarrollo de la Unión Europea (UE).
- [Akkaya 等（2019）：自动域随机化](https://arxiv.org/abs/1910.07113):ADR 课程方法──
- [Sutton 与 Barto（2018）：第 8 章，表格方法的规划与学习](http://incompleteideas.net/book/RLbook2020.pdf)La estructura de la estructura, que se utiliza para el modelo de planificación y de trazado, es la base de la actual corriente de agua.
- [Zhao、Queralta 与 Westerlund（2020）：机器人深度强化学习中的仿真到现实迁移综述](https://arxiv.org/abs/2009.13303)El resultado de la investigación se traduce en:
