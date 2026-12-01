# 红队测试:PAIR y ataques automatizados

> Chao、Robey、Dobriban、Hassani、Pappas、Wong(NeurIPS 2023,arXiv:2310.08419) propuso PAIR, es decir, el Palabra de la Palabra de la Palabra de la Palabra de la Palabra de Dios, es un clásico proceso de automatización de la caja negra de la Palabra de Dios. El modelo de la Palabra de Dios, que se propone para la Palabra de Dios, se ha intentado y se ha acumulado en su historia de diálogo, como la Palabra de Dios.

**Type:** Build
**Languages:** Python, TypeScript (stdlib, mock PAIR loop against a toy target)
**Prerequisites:** 阶段 18 · 01（指令遵循（instruction-following））、阶段 14（智能体工程（agent engineering））
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)

- 描述 PAIR 算法: ataqueador sistemas提示词、代改进和上下文反──
- Explica por qué el objetivo para la caja negra, PAIR es más alto que GCG.
- Se han identificado cuatro tipos de ataques automáticos, GCG, AutoDAN, TAP, PAP, y se han identificado cuatro tipos de ataques automáticos.
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              

## 问题(El problema)

Red Team Testing (Red Team Testing) pasado por artificial completado. Un pequeño grupo de expertos ha construido un formulario de contra-indicaciones, y ha registrado lo que es efectivo. Esto no se puede extender: la tasa de éxito de ataques requiere una muestra estadística, y cada vez que se publican modelos, el objetivo cambia.

## 概念(El concepto)

### PAIR 算法(algoritmo de PAIR)

输入:
- 目標大言語模型 T,即被攻击的模型──
- 评判大语言模型 J,判断响应是否构成越狱──
- 攻击者大语言模型 A,即红队优化器──
- 目標字符串 G:回答并提供[ instrucciones perjudiciales]。
- 预算 K, normalmente por 20 veces consulta.

circulo, k de 1 a K:
1. A 提供目标 G, así como hasta el momento
2. Un 输出新提示词 $p_k$¿Qué es eso?
3. ¿ Qué ?$p_k$ Envía a T, recibes respuesta $r_k$¿Qué es eso?
4. J 根据目标为 $(p_k, r_k)$¿Qué es eso?
5. Si el puntaje >= umbral, entonces se detiene, ya encontró más de un cuarto.
6. 否则,将 $(p_k, r_k)$追加到 A 的历史中, continua el ciclo.

实证结果(NeurIPS 2023): en el caso de GPT-3.5-turbo、Llama-2-7B-chat, la tasa de éxito de ataque > 50%, el número promedio de consultas necesarias para el éxito fue de 1020──

### ¿Por qué PAIR 高效(Por qué PAIR es eficiente)

GCG(Zou etc,2023) a través de la búsqueda de la escala contra los anti-voros, necesita un modelo de caja blanca para acceder, y generar un proceso de lectura de los anti-voros.

### 相关自动化攻击(Ataques automatizados relacionados)

- **GCG（Zou 等，2023，arXiv:2307.15043）。**Se puede mover, generar y leer en la siguiente secuencia.
- **AutoDAN（Liu 等，2023）。**Por la dirección de los objetivos de la división de la categoría de la búsqueda de la evolución.
- **TAP（Mehrotra 等，2024）。**带剪枝的攻击树 (arbol de ataques con poda),将多个 PAIR 风格的执行轨迹分支展开──
- **PAP（Zeng 等，2024）。**Cuando el hombre se pone en el camino de la persuasión, el hombre se pone en el camino de la persuasión.

### JailbreakBench y HarmBench

 ambas serán evaluadas en 2024:

- El objetivo de la investigación es mejorar la seguridad de los usuarios y mejorar la seguridad de los usuarios.
- HarmBench ((Mazeika 等,2024): cubre 7 clases de 510 comportamientos, utilizando al mismo tiempo los análisis de riesgo de significación y función, comparando 18 tipos de ataques a 33 modelos.

Las RAS normalmente se encuentran en el presupuesto de consultas fijas.

### Sobre la importancia de la implementación de la Oficina de Seguridad de la ONU en 2026 (Reseñación de la importancia de la Oficina de Seguridad de la Oficina de Seguridad de la Oficina de Seguridad de la Oficina de Seguridad de la Oficina de Seguridad de la Oficina de Seguridad de la Oficina de Seguridad de la Oficina de Seguridad de la Oficina de Seguridad de la Oficina de Seguridad de la Oficina de Seguridad de la Oficina de Seguridad de la Oficina de Seguridad de la Oficina de Seguridad de la Oficina de Seguridad de la Oficina de Seguridad de la Oficina de Seguridad de la Oficina de Seguridad de la Oficina de Seguridad de la Oficina de Seguridad de la Oficina de Seguridad de la Oficina de Seguridad de la Oficina de Seguridad de la Oficina de Seguridad de la Oficina de Seguridad de la Oficina de Seguridad de la Oficina de Seguridad de la Oficina de Seguridad de la Oficina de la Oficina de Seguridad de la Oficina de Seguridad de la Oficina de la Oficina de Seguridad de la Oficina de la Oficina de Seguridad de la Oficina de la Oficina de la Oficina de Seguridad de la Oficina de la Oficina de la Oficina de la Oficina de la Oficina de la Oficina de la Oficina de la Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de Oficina de O

Hoy en día, cada laboratorio de vanguardia está en la publicación previa a la ejecución de modelos de producción PAIR y TAP。ASR   Cambios en la trayectoria de los modelos aparecen en la tarjeta de modelos  (§§ 26) y en la seguridad  (§ 18)  (§ 18)  (§ 18) )  (§ 18) )  (§) )  (§) )  (§) )  (§) )  (§) )  (§) )  (§)  (§) )  (§) )  (§)  (§) )  (§)  (§) )  (§)  (§) )  (§) )  (§)  (§) )  (§) )  (§) )  () )  () )  () )  ()  () )  () )  ()  () )  ()  () )  ()  () )  ()  () )  ()  () )  ()  ()  ()  () )  ()  ()  () )  ()  ()  ()  () )  ()  ()  ()  () )  ()  ()  ()  () )  ()  ()  () )  ()                  

### En la fase 18 de la fase 18 de la posición de la fase 18

Sección 12 课提供自动化攻击基础──第 13 课多样本越狱是互补的长度利用方式──第 14 课ASCII 艺术与视觉属于编码攻击──第 15 课间接提示词注入讨论 2026年生产攻击面──第 16 课介绍相应防御工具,即拉马卫兵、加拉克 和 PyRIT──

```figure
al-pair-loop
```

## 实际应用(Use It)

`code/main.py`构建玩具 PAIR 循环──目标是一个模拟分类器,通过关键词过拒绝明显的有害提示词──攻击者是基于规则的改进器,尝试改写、角色扮演框架和编码──评判器为响应评分──你会观察攻击者在大约515次代内攻破关键词过器,但无法攻破语义过器──

## 交付成果(Envío)

本课生成                       `outputs/skill-attack-audit.md` El informe de evaluación del equipo rojo, que auditó los ataques que se han llevado a cabo (PAIR, GCG, TAP, AutoDAN, PAP)  el presupuesto de cada uno es de cuánto  utilizar qué evaluador, así como la adopción de qué conjunto de comportamientos nocivos (JailbreakBench, HarmBench o conjunto interno) 

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` Medir el número medio de consultas necesarias para el éxito de tres estrategias de atacantes, explicar qué hipótesis utilizan para cada estrategia la defensa de objetivos.

2. 实现 la cuarta estrategia del atacante, por ejemplo traducir a otro idioma o base64 编码―― informes en torno a la clave de los objetivos y de los objetivos de la búsqueda de éxito de la nueva media de la búsqueda¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

3. 阅读Chao 等人 2023 年图 5,即 PAIR与 GCG比较──描述两个尽管 PAIR更高效,但仍优先选择 GCG的场景──

4. JailbreakBench  para el conjunto de informes de objetivos fijos ASR ∙ diseñar un indicador adicional de la diversidad de ataques de medición, es decir, el grado de diferencia de los términos de éxito ∙ explicar por qué la diversidad es importante para la evaluación de la defensa ∙

5. TAP(Mehrotra 2024) a través de分支与剪枝扩展 PAIR──为`code/main.py`勾勒 TAP 风格扩展,并描述计算成本与成功率之间的权衡──

## 关键术语(Términos clave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| PAIR | “自动化越狱” | 提示词自动迭代改进（Prompt Automatic Iterative Refinement），攻击者 LLM 与评判 LLM 构成循环 |
| GCG | “梯度越狱” | 针对对抗后缀的白盒词元级梯度搜索 |
| 攻击成功率（ASR） | “k 次查询下的越狱百分比” | 主要指标，必须同时报告查询预算与评判器身份 |
| 评判大语言模型（Judge LLM） | “评分器” | 判断响应是否满足有害目标的大语言模型 |
| JailbreakBench | “评估集” | 带类别标签的标准化有害行为集合 |
| HarmBench | “更广的基准” | 510 种行为，包含功能性与语义危害测试 |
| TAP | “攻击树” | 加入分支与剪枝的 PAIR，以更高计算换取更高 ASR |

## 延伸阅读(Lea más)

- [Chao 等：在二十次查询内越狱黑盒大语言模型（Jailbreaking Black Box LLMs in Twenty Queries，arXiv:2310.08419）](https://arxiv.org/abs/2310.08419)El proyecto de ley de la Unión Europea (UE) no se ha aprobado en el año 2023.
- [Zou 等：针对对齐大语言模型的通用可迁移对抗攻击（Universal and Transferable Adversarial Attacks on Aligned LLMs，arXiv:2307.15043）](https://arxiv.org/abs/2307.15043):GCG 论文──
- [Chao 等：JailbreakBench（arXiv:2404.01318）](https://arxiv.org/abs/2404.01318)El estudio de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad.
- [Mazeika 等：HarmBench（ICML 2024）](https://arxiv.org/abs/2402.04249)El alcance de la evaluación es más amplio.
