# 先定义成效,再选择产出 (Defina el resultado antes de elegir la salida)

> 快速实现将大选错问题的代价――Primero definir el resultado, hacer que la velocidad se dirija hacia la dirección correcta―

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 无
**Time:** 约 60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 编写不指定解决方案的成效框架 (编写不指定解决方案的成效框架) 编写
- Identificación de los usuarios, situación, comportamiento y expectativas actuales.
- Mien确约束与非目标.
- En la solución en la consolidación para el alcance de la identificación pre-

## 产出不是成效(La salida no es resultado)

 Asistente de accidentes de construcción  ha especificado la salida, pero no ha explicado quién la necesita, qué mejorará y qué debe mantenerse segura 

成效框架 dice:

> Cuando llegue la señal de producción, el ingeniero de trabajo de turno deberá realizar el siguiente paso en dos minutos para identificar fallas de servicio y seguridad, manteniendo el diagnóstico solo legible y auditable.

软件,操作手册,数据修复或更小界面变更,都可能满足这个句子――, que hace que el equipo se concentre en los resultados, y no en el producto que alguien primero piensa―,

## 六部分框架 (El marco de seis partes)

| 部分 | 问题 |
|---|---|
| 用户（User） | 谁直接经历问题？ |
| 情境（Situation） | 问题何时、何地发生？ |
| 当前行为（Current Behavior） | 今天实际发生什么，包括变通办法？ |
| 期望成效（Desired Outcome） | 哪种可观察状态应改善？ |
| 约束（Constraints） | 哪些安全、政策、成本或兼容性限制是固定的？ |
| 非目标（Non-goals） | 排除哪些有诱惑力的相邻工作？ |

```mermaid
flowchart LR
  U[用户与情境] --> C[当前行为]
  C --> O[期望成效]
  O --> K[约束]
  K --> N[非目标]
  N --> E[证据问题]
```

## 发现解决方案入(Encuentra una fuga de solución)

Si la declaración de resultados contiene una forma de producto, interfaz, modelo de selección, marco o estructura que aún no está apoyada, se producirá una fuga de información sobre el proceso de resolución.

-  Usuario recibe semanalmente  resumen 提前 fija forma y frecuencia de resumen 
-  usuario en la aprobación previo entender el cambio de cuenta 陈述的是结果──
- 部署向量数据库提前 fijación de la infraestructura。
-  examen en el que se puede obtener un certificado de política  declaración de capacidad 

Si los requisitos de compatibilidad realmente limitan la selección de la tecnología, se puede escribir la tecnología en un conjunto, al tiempo que se registra por qué se debe usarla.

## 约束保护成效 (Constrisiones protegen el resultado)

约束 no es un detalle de realización, sino parte del objetivo real:

- 诊断期间不写入生产;
- Responder en el presupuesto del tiempo de accidente;
-  los hechos de auditoría existentes siguen siendo registros de autoridad;
- no se vuelve a utilizar;
- 保持无障碍行为完整──

Ÿ la violación de la obligación sólo alcanzó el resultado de la realización, no alcanzó el resultado.

## Nonobjective establecer frontera (no objetivos)

No objetivo evitar que los trozos útiles se conviertan en plataformas.

- no se puede modificar automáticamente;
- Sistema de tránsito de la policía;
- No sustituir a los agentes de accidentes;
- Cuando se hace un análisis histórico.

## 动手实现(Construirlo)

实验验证  experimentación`OutcomeFrame`,并写入 `outputs/outcome-frame.json`¿Qué es eso?

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

Se trata de un proyecto de investigación que se ha desarrollado en el ámbito de la seguridad y la seguridad de los vehículos.

## 练习(Ejercicios)

1. Se realizará una solicitud de modificación de las funciones de la lista de espera en un marco de ejecución.
2. Añadir un conjunto de soluciones que cambiará la solución disponible.
3. Añade dos no objetivos, deja que los primeros pedazos se mantengan pequeños.
4. 找出最早能否定期望成效的观察──
5. Escribir tres diferentes productos, para que todos puedan satisfacer el mismo resultado.

## 延伸阅读(Lea más)

- [Nuseibeh 与 Easterbrook：需求工程路线图（Requirements Engineering: A Roadmap）](https://www.cs.toronto.edu/~sme/papers/2000/ICSE2000.pdf), discutirá los objetivos reales como puntos de trabajo de software.
- [Dardenne、van Lamsweerde 与 Fickas：目标导向需求获取（Goal-Directed Requirements Acquisition）](https://doi.org/10.1016/0167-6423(93)90021-G), se discutirá la especificación de los objetivos de alto nivel en relación con las necesidades operables.

## 保留产物 (Lo que guardas)

Mantener`outputs/outcome-frame.json`下一课将用人们实际执行工作流检查它
