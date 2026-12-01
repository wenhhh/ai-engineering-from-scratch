# Tiene que elegir el prototipo, piloto o producción deliberadamente)

> Estas etapas se utilizan para obtener conocimiento en diferentes condiciones, la diferencia no es que el producto se aplique más a la perfección.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 50 至 52 课
**Time:** 约 70 分钟

## 学习目标 (Objetivos de aprendizaje)

-  Basándose en proyectos desconocidos, público, datos, resultados y disponibilidad, seleccionar la fase de construcción.
- Definir los estándares de control y salida.
- 防止原型变成生产系统──
- En el caso de los Estados miembros, el derecho de la empresa a la información sobre el uso de la información es de un tipo de derecho que se puede aplicar a los usuarios.

## Tres diferentes preguntas)

| 阶段 | 主要问题 |
|---|---|
| 原型（Prototype） | 该机制是否有可能产生所需证据？ |
| 试点（Pilot） | 在有边界的真实受众和真实条件下，能否安全工作？ |
| 生产（Production） | 能否以承诺的可靠性与风险水平持续承担责任？ |

El protocolo puede utilizar datos de producción, al mismo tiempo que limita a la audiencia y el poder.

## El prototipo

Cuando se puede responder, utilizar el tipo original.

- Se puede dejar;
-  separarse;
-  comportamiento de la empresa;
- El problema del aprendizaje
- No hace falta un falso seguro de operación.

El mecanismo aún no ha demostrado que vale la pena entrar en la siguiente fase.

## 试点(Pilote)

Los proyectos desconocidos requieren un comportamiento real, datos o flujo de trabajo real, pero los resultados o la disponibilidad no son adecuados para una publicación amplia, uso de pruebas.

试点需要:

- 明确受众;
- Responsable de la obra;
- Hay límites de duración y de derechos;
- 审计与回滚;
- Ingresos y pérdidas
- 扩大、修订或停止的退出标准──

## Producción

Productos de producción y producción

- 服务等级目标(Objetivo de nivel de servicio);
- 值班与事故责任归属;
- Control de seguridad y privacidad;
- Control de la capacidad y la composición;
- Regreso y recuperación;
- 持续监控;
- 退役路径── y ahora está en el camino.

```mermaid
flowchart LR
  U[未知项] --> R{需要真实用户或数据?}
  R -->|否| P[原型]
  R -->|是| C{后果有界且运营就绪?}
  C -->|否| L[试点]
  C -->|是| D[生产]
```

## 阶段漂移 (Drift de etapa)

El código original obtiene usuarios, datos o derechos, pero no obtiene la responsabilidad de ser asignado, se vuelve peligroso. En la configuración, control de acceso, remoción y en los archivos se identifica el modelo original y el límite del punto de prueba.

阶段应能从系统本身观察到──

## 动手实现(Construirlo)

实验根据决策上下文选择阶段, regresar al control necesario,并写入 `outputs/stage-decisions.json`¿Qué es eso?

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

La investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de los resultados de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de los resultados de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de la investigación de

## 练习(Ejercicios)

1. 按学习阶段而非部署状态给三个当前项目分类──
2. 写出包含停止决定的试点退出标准──
3. 添加技术控制, impedir el contacto original con la producción de datos.
4. 找出使构建成为生产的首项运营责任──
5. Para tener un límite de prueba de diseño de la prueba de vuelta.

## 延伸阅读(Lea más)

- [Barry Boehm：软件开发与改进的螺旋模型（A Spiral Model of Software Development and Enhancement）](https://dl.acm.org/doi/10.1145/12944.12948), discutir que el grado de inversión de cada generación se adapte a la situación de riesgo.
- [Fagerholm 等：持续实验的构建模块（Building Blocks for Continuous Experimentation）](https://doi.org/10.1145/2601248.2601276), discutir las condiciones de organización y técnica necesarias para la realización continua de las experiencias.

## 保留产物 (Lo que guardas)

Mantener`outputs/stage-decisions.json` Registra por qué cada etapa es razonable, así como los controles que debe tener el ingreso a la siguiente etapa.
