# 心智理論与涌现协调 (la teoría de la mente y la coordinación emergente)

> Li 等人(arXiv:2310.10701) indicó,协作式文字游戏中的 LLM 智能体会表现出**涌现的高阶心智理论（Theory of Mind，ToM）**, es decir, la idea de otro inteligente sobre la creencia de un tercer inteligente, pero debido a problemas de gestión y ilusión, en el largo proceso de planificación fracaso.**只有**Para los estudiantes de la Universidad de Madrid, el programa de formación de la Universidad de Madrid, que se desarrolla en el campo de la educación y la formación en la educación, se desarrolla en el campo de la educación y la formación en la educación, y en el campo de la educación y la formación en la educación, se desarrolla en el campo de la educación y la educación en la educación y la educación en la educación.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 07 心智社会与辩论（Society of Mind and Debate）, Phase 16 · 17 生成式智能体（Generative Agents）
**Time:** ~75 分钟

## 问题(Problema)

La coordinación de un cuerpo inteligente suele parecer maravillosa: el cuerpo inteligente se divide en el trabajo, prejuicia el comportamiento del otro, evita repetición de trabajo. Por lo general, este tipo de fenómeno es un producto del proyecto de sugerencias.

Riedl en 2025 encontró más estricta: bajo condiciones controladas, sólo sugiere inteligencia**其他智能体的心智**(ToM), coordinar sólo se surge. No hay 

Este curso se va a considerar el TOM como una capacidad específica, es decir, la de pensar sobre las creencias, construir un TOM minimizado 感知智能体, y medir la diferencia entre la coordinación real y el paquete de sugerencias.

## 概念(Concepto)

### ToM 的含义(Qué significa ToM)

发展心理学:3 岁儿童认为任何人的内心世界都与自己一样――5 岁儿童理解别人有不同的信仰──7 岁儿童会推论关于信仰的信念──她认为我觉得球在杯子下面)──这些分别是零阶段、一阶段和二阶段 ToM──

En el caso de la LLM 智能体, el número de fases de la LLM se refiere a la capacidad de:

- **零阶（Zeroth-order）：**没有别人的模型――智能体只根据自己的观察行动――
- **一阶（First-order）：**智能体为其他每个智能体的信念建立模型――Alice 相信 X──
- **二阶（Second-order）：**智能体对递归信念建模──Alice 认为 Bob 相信 X──

Li 等人 en 2023 descubrió que el LLM 智能体会在协作游戏中涌现一阶级和二阶级 ToM, pero su desempeño con el crecimiento de la capacidad de transmisión y la comunicación no se puede confiar en la disminución.

### Sally-Anne 测试简介(La prueba Sally-Anne, en resumen)

El error de fe planteado en 1985: Sally pone una bola en el cuadro A 后离开;;Anne va a mover la bola en el cuadro B;; Sally vuelve después encontrará dónde?

El LLM de la era GPT-4 puede pasar por el tipo de pruebas Sally-Anne de la descripción directa. Cuando las historias son largas, los escenarios cambian varias veces o los problemas se expresan de manera indirecta, ellos fracasan.

### Riedl 的协调测量 (medida de coordinación de Riedl)

Riedl(arXiv:2510.05174) construyó un ensayo de tamaño de grupo:N 个智能体、一个协作目标、多种提示条件──测量内容包括:

1. **身份关联分化（Identity-linked differentiation）。**¿El cuerpo inteligente se forma con el tiempo una diferencia de papel estable?
2. **目标导向互补（Goal-directed complementarity）。**¿Se complementan entre sí las acciones del cuerpo inteligente, y no se repiten?
3. **高阶协同效应（Higher-order synergy）。** ¿Ha logrado un grupo de estadísticas resultados que ningún grupo puede lograr?

结果: sólo en condiciones de TOM 提示, estos tres indicadores sólo producen todos los altos a la línea de base de la señal.  Cuando no hay TOM 提示, el indicador de un modelo de capacidad media está cerca del nivel de la oportunidad.

### 协调假象 (la ilusión de la coordinación)

Si no hay control estadístico, el aumento de la coordinación en la muestra suele reflejarse en:

- Se puede utilizar para la elaboración de un proyecto de información.
- 观察者偏差 (we see ourselves expectation of pattern)
- El registro de funcionamiento de la selección de éxito.

El sistema de producción en caso de que no haya señales de medición, debe ser considerado como un mercado de ventas.

### Lo más pequeño que pueda ser un agente inteligente (un agente consciente de lo mínimo)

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

`other_models`属性就是 ToM 状态──一阶 ToM 只有保留一层──二阶增加 `other_models[i][other_models_of_j]`, es decir, creo que el cuerpo inteligente me parece una creencia en el cuerpo inteligente.

### 长程任务为何造成损害 (por qué el largo horizonte duele)

Li 等人 registró el siguiente fenómeno: la limitación en la siguiente se hace que el cuerpo inteligente olvide cuáles son las creencias de quien es el creyente.

论文及 20242026 años de investigación posterior de registros de la reducción de métodos incluyen:

- **在提示中显式呈现 ToM 状态（Explicit ToM state in the prompt）。**Uso estructurado:`{agent_id: belief_list}` Proceso de investigación obligatoria de mantenimiento de la identidad y la vinculación de las creencias
- **缩短推理链（Shorter reasoning chains）。**Reducir el número de veces que se actualizan en cada ronda, para reducir la acumulación de imágenes.
- **外部 ToM 存储（External ToM store）。**En el LLM, cada ronda sólo se injeta en la sección relacionada.

### ToM в производственном округе失败场景 (en el que ToM falla en la producción)

- **对抗环境（Adversarial settings）。**Para un mejor cuerpo inteligente es más fácil de manipularse, puedes construirlo en sus ojos, reutilizarlo)
- **异构团队（Heterogeneous teams）。**Cuando el modelo es diferente, se aplica a un modelo de ToM de una persona.
- **依赖真实事实的任务（Ground-truth-dependent tasks）。**Para concentrarse en la creencia; si la verdad depende de los hechos, para distraer la atención.

### 能够实际测量的协调 (la coordinación que realmente puedes medir)

判断团队协调 es real y no es de la información envasado tres signos prácticos:

1. **随时间保持互补（Complementarity over time）。**¿En las tareas de múltiples rodaje, las acciones del cuerpo inteligente cubren subtareas no superpuestas entre sí?
2. **预判（Anticipation）。**¿El cuerpo inteligente A en la acción de la ronda T+1, depende de una predición posteriormente confirmada correcta sobre la acción de la ronda B en la ronda T+2?
3. **纠正（Correction）。**Cuando A en la ronda de error de lectura de B, ¿A será corregido en la ronda de T+2?

Estos signos se pueden medir en sistemas multiinteligentes con registros de registro.

```figure
sw-theory-of-mind
```

## 动手构建(Construirlo)

`code/main.py`实现:

- `ToMAgent`: rastrear sus propias creencias, así como los modelos de creencias de otros cuerpos inteligentes.
- Una tarea de colaboración: tres cuerpos inteligentes deben recoger tres ordenes de tres cajas; cada caja puede contener una orden.
- 两种配置:`zeroth_order`(no tiene que ser) y `first_order`(Tener una capa de modelo de creencias)
- En 200 veces de ensayo de tiempo a tiempo, se mide la tasa de realización, la tasa de repetición, la cantidad de rotas completas promedio y la cantidad de dos cuerpos inteligentes que seleccionan la misma caja.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

 expectativa de salida: la tasa de repetición del trabajo de los cuerpos inteligentes de la fase cero es de aproximadamente 35%, aproximadamente el 60% de los ensayos pueden completarse en 10 vueltas.

## 实际使用(Use It)

`outputs/skill-tom-auditor.md`Es un sistema de auditoría multiinteligente que coordina la aparición de habilidades de los participantes.

## 交付上线(Envío)

协调主张检查清单:

- **对照条件（Control condition）。**提供一个没有协调提示的系统版本,并测量两者──
- **统计检验（Statistical test）。** la diferencia entre los sistemas y los controles en los indicadores seleccionados, si se alcanza `p < 0.05`¿De la importancia?
- **互补性度量（Complementarity measure）。**∆ Measure the extent of action overlap, not only look at the final success¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬
- **失败案例日志（Failure-case log）。**¿Cómo está tu estado?
- **模型能力披露（Model-capacity disclosure）。**Si el efecto desaparece en un modelo más pequeño, debe explicarse claramente:

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` Confirmar que la primera fase de la TCM reducirá la tasa de repetición aproximadamente 7 veces.
2. 实现二阶 ToM(智能体 A 为 B 对 C 的看法建模) ――¿Es mejor que la primera etapa? ¿En qué tareas?
3. hacia el estado**幻觉（hallucination）**¿Cuánto disminuirá el rendimiento de una etapa?
4. 阅读 Li 等人的论文(arXiv:2310.10701)。复现长程退化发现: ¿Cómo cambió la expresión de la primera etapa de la M?
5. 阅读 Riedl 2025(arXiv:2510.05174)──在模拟日志上实现高阶协同效应统计量──没有任何提示条件时,该效应是否存在?

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [Li 等：通过大语言模型实现多智能体协作的心智理论（Theory of Mind for Multi-Agent Collaboration via Large Language Models）](https://arxiv.org/abs/2310.10701)Los problemas de trabajo y la pérdida de trabajo en el juego
- [Riedl：多智能体语言模型中的涌现协调（Emergent Coordination in Multi-Agent Language Models）](https://arxiv.org/abs/2510.05174)La medida de la escala del grupo; ToM 提示是支效果的关键条件──
- [Premack 与 Woodruff：黑猩猩是否拥有心智理论？（Does the chimpanzee have a theory of mind?）](https://doi.org/10.1017/S0140525X00076512):1978 años ToM 概念的起源──
- [Baron-Cohen、Leslie、Frith：自闭症儿童是否拥有心智理论？（Does the autistic child have a theory of mind?）](https://doi.org/10.1016/0010-0277(85)90022-8):Sally-Anne 论文(1985)。
