# │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │

> El producto de vanguardia del año 2026 es capaz de leer recta, hacer clic en pulsaciones, navegar en la interfaz de la página web, rellenar la hoja de trabajo de forma múltiple y completar el proceso de trabajo de forma completa. SeeClick y CogAgent(2024) ha comprobado la capacidad básica de esta interfaz gráfica de usuario (GUI) de localización.

**Type:** Capstone
**Languages:** Python（标准库，动作模式 + 智能体循环骨架）, TypeScript
**Prerequisites:** 阶段 12 · 05（LLaVA），阶段 12 · 09（Qwen-VL JSON），阶段 14（智能体工程）
**Time:** ~240 分钟

## 学习目标 (Objetivos de aprendizaje)

- 设计多模态智能体循环:感知 → 推理 → 行动 → 观察 → 重复。
- Construir VLM  JSON  Ejercicio de GUI                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- Comparar sólo la pantalla de los cuerpos inteligentes, árboles inteligentes y cuerpos inteligentes mixtos.
- En el pequeño subconjunto de VisualWebArena, se establece una evaluación de la base de datos de un sistema inteligente.

## 问题(El problema)

Un sitio web de trabajo de reserva: 帮我找 4 月 15 日前往东京的航班,靠过道座位,价格低于800美元,并预订──

Más información sobre el sistema de control de datos

1. 获取浏览器截图──
2. 将截图 + URL + 目标解析成计划──
3. 输出结构化动作:点击(x,y 处) 输入Tokyo(元素 E 处) 向下滚动、选择(单选按) 
4. En el navegador ejecutar el movimiento.
5. 观察新状态 (en inglés)
6. 重复 Hasta que la tarea sea completada.

Cada paso es una vez de varios modos de VLM 调用──VLM 输出必须是可解析 JSON──错误会跨步骤累积, por lo tanto, la recuperación es importante──

## 概念(El concepto)

### GUI 定位: basic能力(GUI grounding  el primitivo)

GUI 定位是:给定截图和自然语言指令,输出要点击的 (x, y) 坐标(或其他动作)

SeeClick(arXiv:2401.10935) fue el primer resultado abierto a gran escala: en sintesis con datos de GUI real, se modificó el VLM, con palabras de texto puro.

CogAgent(arXiv:2312.08914) para la interfaz de contacto intensivo

Ferret-UI(arXiv:2404.05719) se centra en la interfaz móvil, con iOS 无障碍数据集成──

输出格式 normalmente en JSON:

```json
{"action": "click", "x": 384, "y": 220, "element_desc": "Search button"}
```

`element_desc`Ayuda a la restauración: Si dos cintas entre los emplazamientos se desplazan, el sistema puede ser reubicado.

### 动作模式 (esquemas de acción)

Tipo de movimiento tiene 6-10 tipos de movimiento:

- `click`:(x, y)
- `type`¿Texto, x?, y?)
- `scroll`:(dirección, cantidad)
- `drag`:(x0, y0, x1, y1)
- `select`:(option_index)
- `hover`:(x, y)
- `navigate`¿Qué es esto?
- `wait`(Más recientemente)
- `done`:(éxito, explicación)

智能体每步输出一个动作──浏览器封装层执行并返回新状态──

### 仅截图与无障碍树(solo capturas de pantalla vs árbol de accesibilidad)

两种输入模式:

- 仅截图:图像完整,没有结构信息──最通用,适用于任何应用──
- 无障碍树(Aceccessibility tree): estructurada DOM / iOS 无障碍信息──定位可靠多;适用于能获得树的环境──
- 混合: 两者兼用,树为原子动作提供可靠定位,截图提供语义上下文──

El sistema de producción inteligente utiliza el modo de producción de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la máquina de la

### 长时域记忆 (memoria de largo horizonte)

20 pasos de trabajo producen 20 张截图──VLM 上下文快快填满──三种压缩策略:

- 摘要链(Sumario- cadena): cada 5 pasos en el que se ha ocurrido, se ha dejado atrás el viejo截图──
- 跳: conservar el primer 张、末张, así como cada 3 张的截图──
- 工具记录日志: ejecutar movimientos, conservar el contenido ejecutado de la página de texto; no mirar más la vieja sección de imágenes.

La API de operación de computadoras de Claude utiliza el modo de registro.

### 视觉工具使用(Uso de herramientas visuales)

ChartAgent ((arXiv:2510.04514)) Introducción a la gráfica comprensión de los instrumentos de visión uso: corte, acortación, OCR,调用外部检测──智能体可以输出剪区 (100, 200, 300, 400),然后调用 OCR作为工具调用──工具返回文本,VLM 继续推理──

El modelo puede ser promovido: marcado conjunto de marcas) de la muestra, marcado de la región y de la prueba externa herramientas son conforme a la misma  de la salida herramienta de la consulta, recepción estructurado  de la respuesta  modelo.

### 2026 年基准 (Los índices de referencia de 2026)

- ScreenSpot-Pro── en aproximadamente 1k 张网页截图进行GUI 定位──开放模型最佳水平 Qwen2.5-VL-72B 约85%,前沿约90%──
- VisualWebArena──端到端网页任务(购物、论坛、分类信息)──开放模型最佳水平约20%,Gemini 3 Pro约27%.
- AgentVista(arXiv:2602.23166)。 2026 Year's most difficult基准──跨 12 个领域的真实工作流──前沿模型分数为27-40%;开放模型为20-20%──
- WebArena / WebShop──en el marco de la anterior, el modelo de vanguardia ha tendido a

### ¿Por qué todavía es difícil?

智能体性能瓶:

1. 精细尺度视觉定位──在移动分辨率下, 点击小 X经常失败──
2. Después de 10 movimientos, el cuerpo inteligente se aleja del objetivo.
3. 错误恢复──点击失败(按错误) Cuando el examen y la recuperación se presentan muy poco en los datos de entrenamiento──
4. 跨页上下文──在标签页或长表单之间跳转会失败状态──

Estudios de la investigación y la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la ciencia de la ciencia de la ciencia de los resultados de la investigación de la ciencia de la ciencia de la ciencia de la ciencia de los resultados de la ciencia de la ciencia de la ciencia de la ciencia de los resultados de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de los resultados de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de los ciencias de los resultados de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de los ciencias de la ciencia de los ciencias de los ciencias de los ciencias de la ciencia de los ciencias de la ciencia de la ciencia de los ciencias de la ciencia de la ciencia de la ciencia de los ciencias de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de los ciencias de la ciencia de la ciencia de la ciencia de los ciencias de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia de la ciencia

### 综合项目实践(La piedra angular construye-lo)

综合项目任务: construir una computadora que opere un cuerpo inteligente, capaz de:

1. 阅读模拟预订网站页面的HTML与截图──
2. 规划多步序列: búsqueda → 选择 → 填表 → 提交──
3. 输出符合动作模式的 JSON 动作──
4. En el conjunto de 10 tareas fijadas se evalúa:

Este curso ofrece un código de estructura de un navegador real.

```figure
mm-agent-loop
```

## 动手使用(Use It)

`code/main.py`Es un proyecto integral:

- 动作模式 JSON 定义(10 种动作:上述九种外加 `screenshot_region`, una forma de cortar + 缩放工具)
- 以字典表示的模拟浏览器状态──
- 智能体循环骨架: estado de recepción, salida y movimiento, ejecución y ciclo.
- 10 任务微型基准(合成页面), la tasa de éxito de la medida de la escala hasta la escala.
- 动作失败时的错误恢复子──

## 交付成果(Envío)

本课产 出  `outputs/skill-multimodal-agent-designer.md` Proporcionar productos de operación de computadora (en el ámbito de la creación de un conjunto de acciones, la evaluación de objetivos), diseñar un ciclo completo de inteligencia, estrategias de memoria, modelos de ubicación y la cantidad de datos de referencia prevista.

## 练习(Ejercicios)

1. El modelo de código se ha incorporado a los nueve movimientos centrales.`screenshot_region`¿Qué tareas se benefician?

2. 阅读 AgentVista(arXiv:2602.23166)。 describir las categorías de tareas más difíciles, así como por qué el modelo de vanguardia sigue fracasando―

3. 长时域记忆压缩: diseño resumen cadena, mantener activo de recto ≤4 张, número de 日志 no limitado。

4. 构建错误恢复子:动作失败(找不到按) Después, ¿qué hace el siguiente paso del cuerpo inteligente?

5. En 10 tareas de página web, comparar sólo la sección Claude 4.7 con la sección mixto + 无障碍树 Qwen2.5-VL. ¿En qué tareas ganaron cada uno?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| GUI 定位（GUI grounding） | “点击坐标” | 模型为截图中指令的目标输出 (x,y) |
| 动作模式（Action schema） | “工具定义” | 合法动作（点击、输入、滚动、拖动）的 JSON 描述 |
| 无障碍树（Accessibility tree） | “结构化 DOM” | 由浏览器/iOS API 提供的机器可读界面层次结构 |
| 混合智能体（Hybrid agent） | “截图 + 树” | 同时使用图像和结构信息；比单用任一种更可靠 |
| 视觉工具使用（Visual tool use） | “缩放/裁剪/检测” | 智能体在计划执行中调用外部视觉工具（OCR、检测） |
| 摘要链（Summary-chain） | “记忆压缩” | 定期用文本摘要替换较长截图历史 |
| VisualWebArena | “端到端网页基准” | 2024 年端到端网页任务基准 |
| AgentVista | “2026 年困难基准” | 12 领域真实工作流；即使 Gemini 3 Pro 也只有约 30% |

## 延伸阅读(Lea más)

- [Cheng 等人：SeeClick（arXiv:2401.10935）](https://arxiv.org/abs/2401.10935)
- [Hong 等人：CogAgent（arXiv:2312.08914）](https://arxiv.org/abs/2312.08914)
- [You 等人：Ferret-UI（arXiv:2404.05719）](https://arxiv.org/abs/2404.05719)
- [ChartAgent（arXiv:2510.04514）](https://arxiv.org/abs/2510.04514)
- [Koh 等人：VisualWebArena（arXiv:2401.13649）](https://arxiv.org/abs/2401.13649)
- [AgentVista（arXiv:2602.23166）](https://arxiv.org/abs/2602.23166)
