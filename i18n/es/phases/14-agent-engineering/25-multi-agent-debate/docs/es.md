# 多智能体辩论与协作(Debate y colaboración multi-agente)

> Du 等(ICML 2024,心智社会,Sociedad de Mentes) ejecutar N 个模型实例, cada uno de ellos propone independientemente sus respuestas, reincorporarse en R 轮中相互批评并收── esto puede mejorar la realidad, las reglas seguidas y las hipótesis──稀疏拓的词元成本优于全连网形拓──

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 12（工作流模式），第 14 阶段 · 05（自我改进（Self-Refine）与 CRITIC）
**Time:** 约 60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 解释辩论协议:N 个提议者、R 轮,收到共同答案──
- describir el debate por qué mejorar la realidad  normas seguidas y razonamientos
- 解释稀疏拓:并非每个辩论者都需要看到所有其他辩论者──
-  Basado en el LLM scripturized, utilizar la biblioteca de estándares para lograr la conexión completa con el debate de rara falta, la medición de los costos y la precisión de la palabra

## 问题(El problema)

Auto-refinado (del 5o grado) por un modelo que se critica a sí mismo, tiene grupos de pensamiento y riesgo.

## 概念(El concepto)

### 心智社会(Sociedad de las Mentes, Du etc, ICML 2024)

- N 个模型实例独立回答同一个问题――
- En R 轮中, cada modelo lee y critica las propuestas de otros modelos.
- 模型根据批评更新答案──
- R 轮后回收 答案──

El experimento inicial se basó en el costo de considerar el uso de N=3、R=2── en problemas difíciles, más inteligentes y más oportunidades para mejorar la precisión, incluyendo MMLU、GSM8K、

跨模型组合优于单模型辩论:ChatGPT + Bard 共同使用 > 单独使用任一模型。

### 稀疏拓(Topología de las escasas)

 通过稀疏通信拓改进多智能体辩论                                                                                                                                                                                                                                                      

Esto significa:

- N=5、R=3:5 × 3 = 15 veces propuestas, cada vez que se lee 4 propuestas de compañeros, hay 60 veces que se evalúa.
- 星形 N=5、R=3 ((1 个中心 + 4 个辐射节点)

### 辩论何时有帮助 (cuando el debate ayuda)

- **事实性（Factuality）。**El Consejo de Ministros de la Unión Europea ha aprobado el proyecto de ley de la Unión Europea (UE) en el marco del Programa de Cooperación y Cooperación de la Unión Europea (PED).
- **规则遵循（Rule-following）。**En el caso de las tareas legales, un modelo pierde las reglas, otros modelos se pueden encontrar.
- **开放式推理（Open-ended reasoning）。**Analiza el problema desde múltiples ángulos, acercandose a la respuesta correcta.

### 辩论何时有害 (cuando el debate duele)

- **延迟敏感的用户体验（Latency-sensitive UX）。**El retraso de la producción puede exceder el presupuesto.
- **成本敏感的规模化场景（Cost-sensitive scale）。**Cada problema necesita el consumo de palabras de N × R.
- **简单事实查询（Simple factual lookups）。**Una consulta es más fácil que cinco debates.

### 2026 años de aplicación práctica (en el caso de las instancias prácticas)

- **Anthropic 编排器与工作者（Orchestrator-workers）**(第 12 课):带综合步骤的辩论变体──
- **LangGraph 监督者（Supervisor）**(第 13 课): el Central Rouwador y el Experte Inteligente Body puede realizar el debate en un punto.
- **OpenAI Agents SDK**(第 16 课): El cuerpo inteligente pasa por la comunicación y se hace crítica.
- **多智能体评估（Multi-agent evals）**El debate se combinará con el evaluador optimizador, obtendrá el mensaje de evaluación.

### 模式的失效点 ((donde este patrón va mal)

- **收敛塌缩（Convergence collapse）。**Todos los cuerpos inteligentes reciben la primera respuesta errónea.
- **中心故障（Hub failure）。**En el caso de los centros de cambio, el error de centro afecta a todos los puntos.
- **提示词同质化（Prompt homogenization）。**Todos los seres inteligentes usan el mismo consejo, producen la misma respuesta.

```figure
debate-converge
```

## 动手实现(Construirlo)

`code/main.py`Utilizaciones de la norma

- `Debater`类:脚本化 LLM, cada debatedor tiene su propio punto de vista漂移──
- `FullMeshDebate`Con`SparseDebate`运行器.
- Tres problemas: hecho, reglas, proposiciones.
- Indicador: Acción de la evaluación, número total de operaciones de evaluación,

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: la precisión y el coste de los distintos acuerdos; alcanzar el nivel de conexión total en cuestiones de reducción de costos en 2/3;

## 实际应用(Use It)

- **Anthropic 编排器与工作者（Orchestrator-workers）**El trabajo de los trabajadores es un proceso de trabajo.
- **LangGraph**El informe de la Comisión sobre la aplicación de la ley de la seguridad social en el sector de la salud y de la salud
- **自定义实现（Custom）**: adaptado a la investigación o a una garantía de exactitud especial.

## 交付成果(Envío)

`outputs/skill-debate.md`construir un marco de debate multiinteligente, puede configurar 、N、R 和收规则──

## 练习(Ejercicios)

1.                                                                                                                                                                                                                                                               
2. 添加置信度加权汇总:辩论者返回(答案、置信度), ¿hay ayuda en el sistema de análisis de la confianza?
3. ¿Cambiar un cuerpo inteligente a otro punto de vista diferente en un LLM? ¿Aumentará la precisión?
4. En tres cuestiones, se mide la relación entre el coste de la palabra y la relación entre el coste de la pintura y la precisión.
5. 阅读Sociedad de las Mentes 论文──将实验程序扩展到N=5、R=3──¿Qué se va a producir? ¿Qué ha cambiado?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 辩论（Debate） | “多智能体批评” | N 个提议者，R 轮交叉批评，最终收敛 |
| 全连接网状拓扑（Full mesh） | “人人阅读所有人” | 每轮每个辩论者阅读所有同伴 |
| 稀疏拓扑（Sparse topology） | “有限同伴视野” | 辩论者只阅读部分同伴 |
| 中心辐射式（Hub-and-spoke） | “星形拓扑” | 一个中心辩论者，N-1 个辐射节点只阅读中心 |
| 收敛（Convergence） | “达成一致” | 辩论者收敛到共同答案 |
| 心智社会（Society of Minds） | “Du 等的辩论论文” | ICML 2024 多智能体辩论方法 |

## 延伸阅读(Lea más)

- [Du 等，通过多智能体辩论改善语言模型的事实性与推理（Improving Factuality and Reasoning in Language Models through Multiagent Debate，arXiv:2305.14325）](https://arxiv.org/abs/2305.14325)El debate de la sociedad
- [稀疏通信拓扑（Sparse Communication Topology，arXiv:2406.11776）](https://arxiv.org/abs/2406.11776): resultados raros
- [Anthropic《构建有效的智能体》（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents): como organizador y trabajador de los cambios del debate
- [Madaan 等，Self-Refine（arXiv:2303.17651）](https://arxiv.org/abs/2303.17651)Un modelo individual de auto-criticismo para el programa
