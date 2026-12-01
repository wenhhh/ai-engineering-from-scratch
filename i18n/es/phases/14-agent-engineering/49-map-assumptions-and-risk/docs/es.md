# 绘制假设地图,先解决风险最高的一项(Suposiciones de mapa y resolver primero el más arriesgado)

> 路线图把不确定性藏在功能里. 假设地图揭示: ¿qué condiciones deben existir, estas funciones sólo merecen existir.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 48 课
**Time:** 约 65 分钟

## 学习目标 (Objetivos de aprendizaje)

- El trabajo propuesto se convertirá en una hipótesis definida.
- Se trata de una evaluación de la incertitud y la irreversibilidad.
- 根据风险而非热情选择下一项实验──
- Usados para probar con la decisión en sustitución de la hipótesis de la prueba.

## Cada construcción contiene apuestas.

事故工具可能依赖以下条件全部成立:

-  Servicio de identificación de información suficiente en el noticiario;
- 工程师信任并非自推推的建议;
- 期望响应时间在运维上有意义;
- 无需不安全权限即可访问所需数据;
- La frecuencia de los flujos de trabajo es suficiente para demostrar que el mantenimiento de la inversión es razonable¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

Estos no son objetivos de realización, sino condiciones de construcción de valor, viable y segura.

## 假设类别(Clases de suposición)

| 类别 | 问题 |
|---|---|
| 价值（Value） | 成效是否足够重要？ |
| 可用性（Usability） | 用户能否理解并据此行动？ |
| 技术可行性（Feasibility） | 系统能否在现有数据与约束下产出它？ |
| 运营可持续性（Viability） | 组织能否承担成本、责任与运营？ |
| 安全性（Safety） | 失败时能否避免不可接受的后果？ |

En el caso de los ingenieros de trabajo, los resultados de los trabajos de ingeniería son más rápidos.

## 风险不是单个数字(Risiko No es un número)

实验使用三个 1 至 5 分维度:

- **影响（Impact）：**假设为假时的损害──
- **不确定性（Uncertainty）：**La falta de evidencia actual:
- **不可逆性（Irreversibility）：**pués de haber sido implementado, sólo se descubrió el coste de la nueva situación.

Muestras de porcentajes afectarán a la incertidumbre, multiplicando la irreversibilidad, y agregando la irreversibilidad.

```mermaid
flowchart LR
  A[假设] --> S[风险评分]
  S --> H[最高未解风险]
  H --> X[最便宜的决定性实验]
  X --> E{证据}
  E -->|支持| B[有边界的构建]
  E -->|否定| R[重新界定或停止]
```

## 设计实验,而非确认仪式 (Diseñar un experimento, no un ritual de confirmación)

Dispositivo de prueba útil:

- Puede ser falso;
- Grupo de personas o muestra real;
- Resultados observables
- 看到结果前决定的值;
- El siguiente paso para decidir sobre el paso de la prueba de fracaso y la prueba de la falta de claridad.

 evitar sólo demostrar que el equipo puede hacer un test de ideas hechas.

## 可逆性改变顺序 (la reversibilidad cambia orden)

Las consecuencias de la elección importante e irreversible son que se necesite obtener más pruebas antes.

Cómo organizar el trabajo de construcción, debe depender de la incertidumbre que aún está por resolver

## 动手实现(Construirlo)

 experimento a la hipótesis, distinción entre el testado y el no resuelto, seleccionar el riesgo máximo de no resuelto,并写入 `outputs/assumption-map.json`¿Qué es eso?

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

 modificar la evidencia de la hipótesis de riesgo más alto, observar cómo cambia la siguiente experiencia:

## 练习(Ejercicios)

1. Para pensar en construir funciones escribir cinco hipótesis:.
2. 添加功能清单遗漏 Una hipótesis de seguridad
3. Definir un que conduzca a la parada de la construcción valor.
4. Usar pruebas de decisión más baratas para reemplazar una experimentación grande.
5. Comparar la clasificación de riesgo con la prioridad del mapa de ruta, explicaciones no coinciden en esto.

## 延伸阅读(Lea más)

- [Barry Boehm：软件开发与改进的螺旋模型（A Spiral Model of Software Development and Enhancement）](https://dl.acm.org/doi/10.1145/12944.12948), discutir antes de que se aplique más profundamente para resolver el ciclo de desarrollo de riesgo impulsado por la incertidumbre.
- [Dardenne、van Lamsweerde 与 Fickas：目标导向需求获取（Goal-Directed Requirements Acquisition）](https://doi.org/10.1016/0167-6423(93)90021-G), discutir objetivos específicos, al mismo tiempo que revelar obstáculos y restricciones.

## 保留产物 (Lo que guardas)

Mantener`outputs/assumption-map.json`下一课Usarla seleccionando puede producir el menor pedazo de evidencia decisiva
