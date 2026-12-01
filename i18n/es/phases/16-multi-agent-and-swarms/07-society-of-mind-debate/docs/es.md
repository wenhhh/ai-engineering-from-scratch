# 心智社会与多智能体辩论 (Sociedad de la Mente y el debate de múltiples agentes)

> Minsky propuso en 1986: el intelecto es un grupo de miembros especializados de la sociedad. Este supuesto se vuelve a descubrir cada década. En 2023, Du 等人 se transformará en un algoritmo concreto: varios ejemplos de LLM presentan respuestas, se leen respuestas, se critican y se actualizan.**多个智能体**Y**多轮交互**Cada uno de ellos contribuye a su propio beneficio.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~60 分钟

## 问题(Problema)

La autoconsistencia (自一致性, autoconsistencia), es decir, la mejoría de un modelo con múltiples muestras y la mayoría de las respuestas, es la mejoría adicional más económica.

辩论(Debate)打破和── no obtienen N 个独立样本从同一个模型, sino que hagan que N 个智能体阅读彼此推理并修改答案──的相关性降低;;

## 概念(Concepto)

### Du 等人 2023 年算法 (El algoritmo de Du et al. 2023)

De la página de archivo:

1. Los individuos inteligentes dieron respuestas iniciales a las preguntas.
2. En r = 2..R r: a cada cuerpo inteligente mostrar su respuesta a la r-r de la r-r de la r-r de la r-r, requerir que considere estas respuestas, dar respuestas posteriores ──
3. R 轮后, se realizará la mayoría de votos sobre la respuesta final.

论文在 MMLU、GSM8K、传记、MATH 和事实性基准上测试──辩论持续胜过思维链(CoT) y el reflejo de sí mismo (Self-Reflection)──

### 两个独立调节维度 (dos botones independientes)

Como se dice en el artículo:

- **只增加智能体数量**(1 ronde, por mayoría de votos a favor de N 个答案) en la mayoría de las tareas ganó a un solo cuerpo inteligente, pero entrará en la plataforma period¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬
- **只增加轮数**(1 个智能体查看自己的先前推理) casi inútil, es una debilidad conocida del reflejo.
- **两者结合**才产生显著提升――多轮交流驱动收益―― entre varios cuerpos inteligentes

### ¿qué vale? ¿Por qué funciona?

 Dos mecanismos:

1. **接触分歧。**Cuando el ser inteligente ve otro artículo y llega a diferentes conclusiones, debe explicar su propia respuesta o actualizarla.
2. **降低相关错误（Correlated error）。**Desde la coincidencia todas las muestras provienen del mismo modelo, por lo tanto, erróneamente relacionados, y la media sigue obteniendo una respuesta errónea de confianza. Diferentes modelos o semillas de coincidencia reducen la correlación; Diferentes perspectivas de debate reducen aún más la correlación.

### 异构辩论 (debate heterogéneo)

A-HMAD 及相关后续工作为不同智能体使用*不同基础模型*──Llama + Claude + GPT 辩论可减少单一模型生态塌(Monocultura colapso,第 26 课), pues los errores relacionados de un modelo no serán compartidos por otros modelos。

缺点: participar en el debate de un modelo débil puede hacer que el consenso se arrastre hacia su propio error.

### NLSOM:129 智能体扩展 (la extensión de 129)

Zhuge 等人                                                                                                                                                                                                                                                             

### Por ejemplo, el sistema de control de la velocidad de un vehículo puede ser utilizado en el mismo modo.

- **迎合级联（Sycophancy cascade）。**Todos los cuerpos inteligentes son obedientes. Parece que el más seguro de sí mismo es el más inteligente.
- **话题漂移（Topic drift）。**Muchos debates se han ido haciendo en el debate original.
- **计算量激增。**N 个智能体 × R 轮 = N·R 次 LLM 调用,每次上下文也会增长──5 个智能体、5 轮辩论就是上下文不断增长的25 次调用──每题成本可能超过单次CoT 调用的10倍──

```figure
multi-agent-debate
```

## 动手实现(Construirlo)

`code/main.py`针对一题运行 3 智能体 × 3 轮辩论, cada智能体从不同的、可能错误的答案开始──智能体是脚本化的:更新方式是根据脚本设定的信任,对邻答案加权平均──逐轮日志中可见收过程──

演示展示 dos efectos clave:

-                                                                                                                                                                                                                                                               
-  Más de la segunda ronda, los ingresos extra rotativos se reducen  con el tiempo de la plataforma de los demás 

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

## 实际应用(Use It)

`outputs/skill-debate-configurator.md`Para el nuevo trabajo de configuración debate: número de cuerpos inteligentes, rutas, estructuras diferentes, y el uso de los mismos en la ejecución.

## 交付成果(Envío)

交付辩论系统时:

- **轮数上限设为 3。**Los otros han indicado que los tres ciclos obtuvieron la mayor parte de los beneficios.
- **智能体上限设为 5。** Más de 5  后, 上下文膨胀和成本占主导──
- **默认异构。**池中至少有两种不同的基础模型──
- **对抗席位。**通过提示词要求一个智能体无论如何都持异议,以打破迎合──
- **记录每轮。**El sistema de debate oculto en el medio de las rondas no puede ser revisado o revisado.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`¿Cuál es la siguiente ronda en la que no se recaudará más?
2. ¿Aumentará el cuarto grupo de personas que oponen a la mayoría actual? ¿Destruirá o mejorará el ingreso?
3. ¿Cuándo alcanzar 1.0? ¿Es esto igual a 正确?
4. 阅读 Du 等人 第4节消融实验, using this代码复现仅智能体数仅轮数两者结合的结果──
5. 阅读 Should we adopt MAD ?(arXiv:2311.17371), list out two kinds of debate variants, such as arbitrar, dirigir, debater, oponente, etc.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 心智社会（Society of Mind） | “Minsky 的思想” | 智能来自交互的专职成员；1986 年框架如今通过 LLM 辩论实现。 |
| 多智能体辩论（Multi-agent debate） | “智能体争论” | N 个智能体提案、互相批评、经 R 轮修改，最后多数投票。 |
| 共识（Consensus） | “它们同意了” | 不是认识论上的真，只是采用多数答案的比例，可能自信地错误。 |
| 轮次（Rounds） | “交流步骤” | 一轮即每个智能体阅读其他答案并更新一次。 |
| 异构辩论（Heterogeneous debate） | “混合模型族” | 使用不同基础模型降低错误相关性。 |
| 迎合级联（Sycophancy cascade） | “都同意声音最大的” | 智能体不顾正确性，顺从最自信智能体的辩论故障。 |
| 自然语言心智社会（Natural-language society of mind，NLSOM） | “129 智能体社会” | Zhuge 等人的规模化版本。 |
| 相关错误（Correlated error） | “同模型，同缺陷” | 自一致性饱和的原因；跨视角辩论可降低相关性。 |

## 延伸阅读(Lea más)

- [Du 等：通过多智能体辩论改善语言模型的事实性与推理（Improving Factuality and Reasoning in Language Models through Multiagent Debate）](https://arxiv.org/abs/2305.14325): Referencia, CML 2024
- [Zhuge 等：自然语言心智社会中的思维风暴（Mindstorms in Natural Language-Based Societies of Mind）](https://arxiv.org/abs/2305.17066):129 智能体 NLSOM
- [我们应该采用 MAD 吗？LLM 多智能体辩论策略考察（Should we be going MAD? A Look at Multi-Agent Debate Strategies for LLMs）](https://arxiv.org/abs/2311.17371):辩论变体基准测试
- [辩论项目页面（Debate project page）](https://composable-models.github.io/llm_debate/): Du 等人的代码、演示及消融细节
