# En resultados aparecen antes de diseñar indicadores de éxito (Design Success Metrics Before the Result Exists)

> 测量应回答决策问题,而不是装饰仪表盘――从目标出发,推导问题,再选择能回答问题的最小指标集合――

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 47、51 课
**Time:** 约 70 分钟

## 学习目标 (Objetivos de aprendizaje)

- El objetivo de la realización de la política de desarrollo de la UE es el de alcanzar los objetivos de desarrollo de la UE.
- 观察结果前定义值、窗口、来源与方向──
- La aplicación de los indicadores de resultados y de los indicadores de dirección contraria se ajusta a la aplicación de los indicadores de resultados.
- 让评估证据匹配建设必须支持的决定――

## 目標、問題、度量 (Objetivo, pregunta, métrica)

Desde un objetivo:

> reducir el tiempo de servicio de identificación afectada, al mismo tiempo que no aumentar la seguridad de la operación¬

推导问题:

- ¿Dos servicios de reconocimiento rápido?
- ¿Cuál es la mayor proporción de servicios identificados correctamente?
- ¿La diagnóstico es sólo para leer?
- ¿Se ha incrementado la carga de trabajo de los agentes de trabajo o de los operadores?

Luego, elegimos convertir estos problemas en indicadores de medición operables.

```mermaid
flowchart LR
  G[目标] --> Q1[成效问题]
  G --> Q2[风险问题]
  Q1 --> M1[成效指标]
  Q2 --> M2[护栏指标]
  M1 --> D[决策规则]
  M2 --> D
```

## Indicadores de necesidades de contrato

Cada indicador necesita:

| 字段 | 示例 |
|---|---|
| 名称（Name） | `median_identification_seconds` |
| 方向（Direction） | 至多 |
| 阈值（Threshold） | 120 |
| 窗口（Window） | 十次事故回放 |
| 来源（Source） | 回放事件日志 |
| 人群（Population） | 试点中的值班工程师 |
| 类型（Kind） | 成效或护栏 |

没有来源与窗口,数字无法复现;没有值,数字无法驱动决定──

## 成效、护与反向指标(Resultados, Guardrail y contramedráficos)

- **成效指标（Outcome Metric）：**¿Se ha mejorado el estado de la expectativa?
- **护栏（Guardrail）：**¿Se mantiene un régimen fijo?
- **反向指标（Counter-metric）：**¿Se trasladará el coste o daño a otro lugar para mejorar la situación local?

 Para el flujo de trabajo de accidentes, sólo la velocidad es insuficiente―realidad―producción de escritura―operacionista trabaja con la cantidad de informes de pérdida, co-defenencia rápida pero no segura de resultados―

## 离线与在线证据(Debidas fuera de línea y en línea)

La descarga de datos en línea ayuda a la repetibilidad y la cobertura de fronteras. Los ensayos de fronteras ayudan a observar el comportamiento real, la confianza y el impacto del flujo de trabajo.

Utiliza capaces de responder a los problemas actuales de la decisión, obtener la prueba de menor costo, no sólo por la realización ya realizada, sino que el usuario real se encargue de la prueba de riesgo.

## 先决定,再测量 (Decide antes de medir)

En el caso de que el equipo pueda mantener el valor de la realización, el equipo puede modificar el valor de la realización.

Por ejemplo:

- 通过: servicio identificando correctamente tasa de al menos 0,9, tiempo medio hasta 120 segundos;
-  fracaso: ocurre cualquier producción de inscripción, o tasa de corrección inferior a 0,75;
- 模糊: mejoramiento pequeño y grande, necesita más grandes recolecciones.

## 动手实现(Construirlo)

实验证测量计划, evaluación que contiene el valor límite del valor, registro de la falta de valor,并写入 `outputs/measurement-report.json`¿Qué es eso?

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

 Remover  Indicadores, observe por qué incluso si los indicadores de resultados siguen existiendo, el plan también fallará.

## 练习(Ejercicios)

1. Desde un objetivo de logro se derivan tres cuestiones:
2. Añadir un indicador de contrarrestabilidad que pueda detectar el costo de la transferencia a otro papel.
3. Para cada indicador se define la fuente, el grupo y la ventana.
4. ¿Cómo se puede hacer esto?
5. Encontrar un indicador fácil de recoger pero no puede cambiar la decisión, eliminarlo.

## 延伸阅读(Lea más)

- [Basili：软件建模与测量，目标／问题／度量范式（Software Modeling and Measurement: The Goal/Question/Metric Paradigm）](https://drum.lib.umd.edu/items/8119803a-362b-42ec-b6ce-2311713e7236), discutir desde el objetivo definido de la medición de la
- [Basili、Caldiera 与 Rombach：目标—问题—度量方法（The Goal Question Metric Approach）](https://www.cs.toronto.edu/~sme/CSC444F/handouts/GQM-paper.pdf), discutirá que este método se utilizará como un sistema de contraste con el sistema de mejora.

## 保留产物 (Lo que guardas)

Mantener`outputs/measurement-report.json` Definir el tipo original, el punto de prueba o la etapa de producción 
