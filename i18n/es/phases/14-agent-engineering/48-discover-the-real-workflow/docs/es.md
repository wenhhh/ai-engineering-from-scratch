# 发现人们实际执行的工作流(Descubra el flujo de trabajo que las personas realmente realizan)

>  demandas no se recogen en las reuniones y se recogen en las divisiones de movimientos, cambios de métodos, registros y diferencias.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 47 课
**Time:** 约 70 分钟

## 学习目标 (Objetivos de aprendizaje)

- Se realizará un proceso de trabajo en curso con pruebas.
- 区分直接观察与转述或推断的行为──
- 定位阻力、交接、权限与隐藏状态──
- 保持不确定主张可见, no los haga directamente transformados en necesidades.

## 从当前系统开始(Empezar con el Sistema de corriente)

No preguntes primero a la gente qué es lo que quieren hacer.

Cada paso se registra:

| 字段 | 示例 |
|---|---|
| 行动者（Actor） | 值班工程师 |
| 触发（Trigger） | 生产告警到达 |
| 动作（Action） | 打开告警，然后搜索仪表盘 |
| 输入（Input） | 告警载荷与部署记录 |
| 输出（Output） | 候选服务与负责人 |
| 阻力（Friction） | 在三个工具间切换上下文 |
| 权限（Authority） | 事故指挥者批准写入 |
| 证据（Evidence） | 屏幕录制、事故日志、操作手册 |

工作流不止屏见. 工作流不止屏见. 工作流不止屏见. 工作流不止屏见. 工作流不止屏见. 工作流不止屏见. 工作流不止屏见. 工作流不止屏见. 工作流不止屏见. 工作流不止屏见. 工作流不止屏见. 工作流不止屏见. 工作流不止屏见. 工作流不止屏见. 工作流不止屏见. 工作流不止屏见. 工作流不止屏见. 工作流不止屏见. 工作流不止屏见. 工作流不止屏见. 工作流不止屏见. 工作流不止屏见. 工作流不止屏见. 工作流不止屏见.

## 证据有强弱 (la evidencia tiene fuerza)

Utiliza una simple escalera de pruebas:

1. **直接行为（Direct Behavior）：** observar, rastrear, registrar o sistemar eventos.
2. **产物（Artifact）：**工单、操作手册、日志、表单或完成的输出──
3. **转述行为（Reported Behavior）：**Alguien describe cómo se hace.
4. **推断（Inference）：**El equipo sugiere lo que pasó.

Cuatro tipos de comportamiento pueden ser útiles. Sólo los dos anteriores pueden ser evidentes de comportamiento actual.

```mermaid
flowchart TD
  T[触发] --> A1[行动者动作]
  A1 --> H[交接]
  H --> A2[下一位行动者动作]
  A2 --> O[成效]
  E1[直接证据] -.支持.-> A1
  E2[产物] -.支持.-> H
  E3[转述行为] -.支持.-> A2
```

## 寻找四类信息(Buscar cuatro cosas)

- **阻力（Friction）：**Reacción de trabajo, retraso, reincorporación o recuperación.
- **隐藏状态（Hidden State）：**Mantener recuerdos, charlas o hechos en la nota personal.
- **权限（Authority）：**Se permite realizar cambios significativos en el sistema o en la persona.
- **异常（Exceptions）：**El flujo de trabajo normal ya no es normal.

La función de IA siempre ha fracasado en relación con las anomalías, ya que el diseño sólo considera los caminos normales.

## No uses media抹去分歧 (No promedies desacuerdo)

两名用户可能因合理原因执行不同工作流.

- Diferentes funciones;
- Diferente de los tipos de riesgo;
- 旧流程与现行流程;
-  Diferencias de competencias profesionales;
- Verdaderos cambios en la política

平均后的工作流可能不符合任何人.

## 动手实现(Construirlo)

实验在每工作流步骤存储证据,验证顺序与信任度,计算直接证据比例,并写入 `outputs/workflow-evidence.json`¿Qué es eso?

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

添加部署记录缺失的异常路径──保持主序不变,记录分支从何处开始──

## 练习(Ejercicios)

1. No entrevistar a nadie, sólo según el diario.
2. 访谈用户,并标记仍缺乏直接证据的每项主张──
3. Añadir un límite de poder con un paso de recuperación fallido.
4. Para dos flujos de trabajo diferentes, no se combinan.
5. Find out a proposed function: se ha eliminado los pasos visibles, pero no ha cambiado el trabajo oculto

## 延伸阅读(Lea más)

- [Nuseibeh 与 Easterbrook：需求工程路线图（Requirements Engineering: A Roadmap）](https://www.cs.toronto.edu/~sme/papers/2000/ICSE2000.pdf), especialmente se centrará en la necesidad de obtenerse en la interpretación, la construcción y la verificación, y no en la simple recopilación.
- [Gotel 与 Finkelstein：需求可追溯性问题分析（An Analysis of the Requirements Traceability Problem）](https://doi.org/10.1109/ICRE.1994.292398), discutir las dificultades para mantener la demanda y la relación de origen.

## 保留产物 (Lo que guardas)

Mantener`outputs/workflow-evidence.json` La resistencia y la incertidumbre observadas se convertirán en mapas de hipótesis.
