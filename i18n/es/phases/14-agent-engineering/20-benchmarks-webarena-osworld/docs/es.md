# 基准测试:WebArena y OSWorld(Bénchmarks: WebArena y OSWorld)

> WebArena 通过四个自托管应用测试网页智能体能力──OSWorld 跨 Ubuntu、Windows 和 macOS 测试桌面智能体能力──发布时间(20232024年), ambos muestran una clara diferencia entre el mejor cuerpo inteligente y el humano── la diferencia se está reduciendo, el modelo de eficiencia no ha cambiado──

**Type:** Learn
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 19（SWE-bench、GAIA）
**Time:** 约 60 分钟

## 学习目标 (Objetivos de aprendizaje)

- Describir las cuatro aplicaciones de auto-administración de WebArena, y por qué es importante la evaluación basada en la ejecución.
- Explicar OSWorld por qué usar un sistema operativo real, y no una API sin obstáculos.
- 列出 OSWorld's two main failure mode: gráfico de la interfaz de la ubicación de la UIG) y conocimientos de operación (operational knowledge)
- 概述 OSWorld-G y OSWorld-Human en la base de base base sobre lo que ha aumentado.

## 问题(El problema)

¿Pero no pueden mover el navegador haciendo 20 clics, completar la compra? ¿Pueden usar solo el teclado y el ratón para configurar una computadora Linux?

## 概念(El concepto)

### WebArena ((Zhou等, ICLR 2024)

- 812 tareas de largo ciclo, que cubren cuatro aplicaciones de páginas web autónomas:
- 其他 herramientas de ayuda, como mapas, calculadores y tablas de dibujo.
- A través de la API del gimnasio   realizar evaluaciones basadas en la ejecución: ¿arriba el pedido o no?, ¿cual es el problema o no?, ¿se actualiza la página del CMS o no?
- 发布时: mejor GPT-4 智能体 éxito de tasa de 14,41%, humanos 78,24%。

La configuración de auto-administrado es importante: la versión de aplicación objetivo está fija y se puede replicar, por lo que la base no se ve inestable debido a cambios en la aplicación externa.

### 扩展(Extensiones)

- **VisualWebArena**El éxito depende de la comprensión de la imagen, la imagen es considerada como una primera observación.
- **TheAgentCompany**(2024 年 12 月): aumentar el terminal y el código, más cerca del ambiente de trabajo de distancia real.

### OSWorld ((Xie 等,NeurIPS 2024)

- 369 个真实计算机任务, a través de Ubuntu、Windows 和 macOS──
- Libre uso de teclado y control de ratón
- Es 1920×1080 截图作为观测──
- 发布时: el mejor modelo fue de 12.24%, el humano fue de 72.36%.

### Modos de falla primaria

1. **图形界面定位（GUI grounding）。**像素到元素的映射──模型难以在 1920×1080 画面中可靠定位 UI 元素──
2. **操作知识（Operational knowledge）。**设置在哪个菜单,应使用哪个快捷键,哪个偏好设置板――人类通过多年积累获得这种长尾知识――

### 后续工作(Seguimiento)

- **OSWorld-G**Contiene 564 ejemplos de conjuntos de posicionamiento y entrenamiento Jedi.
- **OSWorld-Human**El estudio muestra que los pasos de uso de los mejores cuerpos inteligentes son necesarios 1.42.7 veces más que los pasos, es decir, la diferencia de eficiencia de los trayectos.

### ¿Por qué es importante?

Claude uso informático、OpenAI CUA、Gemini 2.5 Uso informático(第 21 课) Todos usan WEBArena y OSWorld 塑造的工作负载训练──基准是目标,生产模型则是交付的答案──

### 基准测试的误区(Donde el benchmarking sale mal)

- **仅截图评估（Screenshot-only evals）。**OSWorld es un sistema operativo de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de
- **忽略轨迹长度（Ignoring trajectory length）。**Sólo se calcula la tasa de éxito, se perderá el problema de la OSWorld-Human  reveló 1.4 2.7                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  
- **陈旧的自托管应用（Stale self-hosted apps）。**La aplicación de WebArena está fija en una versión específica; después de la actualización no reorganiza las tareas, destruirá la compatibilidad.

```figure
ae-agent-human-gap
```

## 动手实现(Construirlo)

`code/main.py`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             

- Última aplicación de compra  estado: lista_items、add_to_cart、checkout。
- Tres tareas en el mundo de la magia.
- 尝试每个任务的脚本化智能体──
- 基于执行的评估器 () 状态检查 () 和轨迹效率指标 () 步数对黄金轨迹 () 

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: tasa de éxito y eficiencia de trayectoria de cada misión, en relación con el método OSWorld-Human.

## 实际应用(Use It)

- **WebArena Verified**En el caso de los grupos de trabajo, el trabajo de trabajo se realiza en el marco de una evaluación continua.
- **OSWorld**: evalúa en el grupo de máquinas virtuales el cuerpo inteligente de la mesa.
- **计算机使用智能体（Computer-use agents）**(第 21 课):Claude、OpenAI CUA、Gemini están en formación similar a la carga de trabajo。
- **自己的产品流程**Para el uso más habitual, 20 tareas registran trayectorias de oro, cada semana que el cuerpo inteligente ejecute y se enfrente.

## 交付成果(Envío)

`outputs/skill-web-desktop-harness.md`construir un marco de ejecución de la página web o de la mesa (Harmage), proporcionar indicadores de evaluación y eficiencia de la trayectoria basados en la ejecución.

## 练习(Ejercicios)

1. Para experimentar ejecutar el marco de trabajo, el experimento ha sido utilizado para aumentar la aplicación de la plataforma.
2. ¿En tu experimento, el número de pasos inteligentes es 1 o 2 veces o 3 veces el de la trayectoria de oro?
3. ¿Se siente tentado por el desarrollo de la inteligencia?
4. ¿Cómo distinguirás entre el fracaso de la ubicación y el fracaso de la planificación en tu evaluación?
5. ¿Qué se destruye cuando se actualiza una aplicación fija?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| WebArena | “网页智能体基准” | 跨 4 个自托管应用的 812 个任务，采用 gym 式评估 |
| VisualWebArena | “视觉版 WebArena” | 需要视觉定位的 WebArena，以截图作为观测 |
| OSWorld | “桌面智能体基准” | 在真实 Ubuntu/Windows/macOS 上执行 369 个任务 |
| 图形界面定位（GUI grounding） | “像素到元素的映射” | 模型在 1920x1080 画面中定位 UI 元素 |
| 操作知识（Operational knowledge） | “操作系统使用知识” | 使用哪个菜单、快捷键和偏好设置面板 |
| OSWorld-G | “定位套件” | 564 个仅测定位的样本，加上训练集 |
| OSWorld-Human | “黄金轨迹” | 人工专家动作序列，用于衡量效率 |
| 轨迹效率（Trajectory efficiency） | “相对黄金轨迹的步骤数” | 智能体步骤数除以人类最少步骤数 |

## 延伸阅读(Lea más)

- [Zhou 等，WebArena（arXiv:2307.13854）](https://arxiv.org/abs/2307.13854): 4 aplicaciones
- [Xie 等，OSWorld（arXiv:2404.07972）](https://arxiv.org/abs/2404.07972): trans-sistema de operación
- [Anthropic《引入计算机使用能力》（Introducing computer use）](https://www.anthropic.com/news/3-5-models-and-computer-use):受基准塑造的Claude 能力: capacidad de la formación de los trabajadores
- [OpenAI，Computer-Using Agent](https://openai.com/index/computer-using-agent/): OSWorld y WebArena Número de
