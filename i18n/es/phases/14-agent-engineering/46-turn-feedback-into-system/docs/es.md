# Redes de corrección de cada agente en una mejora del sistema)

> Sólo queda en el chat, sólo repara una vez la ejecución.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 37 至 41 课
**Time:** 约 65 分钟

## 学习目标 (Objetivos de aprendizaje)

- La corrección del cuerpo inteligente se convierte en un control permanente.
- Colocar el control en los primeros niveles de la prevención de la repetición.
- Usando un pegatín de la mano para repetir la experiencia de la mano.
- Stoppl ha cessado de utilizar medidas de control de riesgos reales

## 纠正就是证据 (Las correcciones son pruebas)

告诉智能体不要编辑文件时,你发现范围边界不可执行时,你发现输出格式错误时,你发现缺少示例或测试时,环境准备再次失败时,你发现环境知识应进入自动化时,你发现环境知识应进入自动化时,你发现环境知识应进入自动化时,你发现环境知识应进入自动化时,你发现环境知识应进入自动化时,你发现环境知识应进入自动化时,你发现环境知识应进入自动化时,你发现环境知识应进入自动化时,你发现环境知识应进入自动化时,你发现环境知识应进入自动化时,你发现环境知识不能编辑文件的范围不行.

En el caso de la redacción de textos, la corrección es una observación del sistema de trabajo, no un error de redacción.

## 提升至最早有效层 (Promover a la capa efectiva más temprana)

按以下顺序处理:

| 反复失败 | 持久化归宿 |
|---|---|
| 错误结果或回归 | 测试或评估 |
| 范围外或不安全操作 | 范围或权限政策 |
| 反复发生的环境准备或命令错误 | 自动化或工具 |
| 反复发生的输出格式错误 | 规范示例加验证器 |
| 含糊的本地惯例 | 带场景检查的指令 |
| 产品分歧 | 人工决策记录 |

Cuanto más temprano el costo de control más bajo, más difícil es detener el estado de inefficacia, más fuerte es su revisión después de descubrirlo, más fuerte es el análisis de enfoque, más fuerte es la descripción de un cuerpo inteligente que requiere de un cuerpo inteligente.

```mermaid
flowchart LR
  O[观察到的纠正] --> C[寻找根因]
  C --> T{最早责任层}
  T --> E[示例或类型]
  T --> V[测试或评估]
  T --> S[范围或政策]
  T --> A[自动化]
  T --> H[人工决定]
  E --> N[下次运行从更强基础开始]
  V --> N
  S --> N
  A --> N
  H --> N
```

## 棘轮记录 (El registro de Ratchet)

记录:

-  síntomas;
- 根因;
- 后果;
- 复发次数;
- El control de la elección;
- 控制的验证方式;
-  responsable;
- 复查或退役日期──

No es necesario consolidar cada preferencia temporal. Sólo la frecuencia de repetición de problemas o los resultados que valgan la pena de que el sistema asuma complejidad adicional a largo plazo, corregirán esta fijación como medida de control.

## 区分原因与症状 (Causa y síntoma separados)

智能体编辑了 README是症状──可能原因包括:

- 任务允许修改仓库根目录;
- 文档被隐含视为安全;
- 计划把实现和文档捆绑;
- 两个工作者所有权重叠──

Cada causa tiene un control diferente. Sólo las reglas de la repetición de los síntomas, fallarán en el siguiente caso con un poco de diferencia.

## Control también se descompone

Las medidas de control antiguas pueden entrar en conflicto entre sí, o tomar demasiada cantidad de información, o continuar utilizando el sistema de manera precoz.

- Cambios de estructura de la base;
- El control ejecutable más fuerte lo ha reemplazado;
- En el sentido de la observación en la ventana no se vuelve a repetir;
-  control de la resistencia causada por el control sobrepasa el riesgo de su prevención.

目標不是 el documento de instrucciones más largo, sino el sistema más pequeño de poder de juicio.

## 动手实现(Construirlo)

 experimentación en la clasificación de corrección, su elevación para controlar, uso de la identificación de los dedos,并写入 `outputs/feedback-ratchet.json`¿Qué es eso?

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

Añadir dos palabras diferentes pero por la misma razón corrección.

## 练习(Ejercicios)

1. Desde la reciente programación de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones de sesiones
2. Usado por ejecutar test sustituir una frase de la regla.
3. Añadir el peso de los efectos, hacer que los problemas graves aparezcan por primera vez y se puedan aumentar inmediatamente para controlar.
4. Para experimentar, hacer y hacer,
5. 审查一条现有智能体指令, sólo prueba que existe un control más fuerte después de eliminarlo.

## 延伸阅读(Lea más)

- [Basili、Caldiera 与 Rombach：目标—问题—度量方法（The Goal Question Metric Approach）](https://www.cs.toronto.edu/~sme/CSC444F/handouts/GQM-paper.pdf), el objetivo se convertirá en el problema y la medición operable.
- [Shinn 等：Reflexion](https://arxiv.org/abs/2303.11366), discutir no cambiar el modelo de peso, utilizar la contr trajectoria para mejorar la posterior decisión¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬
- [Madaan 等：自我改进（Self-Refine）](https://arxiv.org/abs/2303.17651), discutir el ciclo de tareas en la que se encuentran las contradicciones y las modificaciones.

## 保留产物 (Lo que guardas)

Mantener`outputs/feedback-ratchet.json`它是智能体辅助工程 (Agencia Asistida Ingeniería) 路线最终留下的持久化产品, también posterior工作台变更的输入──
