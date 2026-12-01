# 选择能够改变决定的最小切片(Elige la rebanada más pequeña que pueda cambiar la decisión)

>  La reducción de la gama sólo tiene valor cuando se puede demostrar que es importante.  Una realización muy pequeña si no puede cambiar la decisión del siguiente paso, es sólo una realización incompleta.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 49 课
**Time:** 约 65 分钟

## 学习目标 (Objetivos de aprendizaje)

- Según la hipótesis de la prueba de la pieza, la define.
- Balance de resultados de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la evaluación de la cuadro.
-  prioridad para obtener pruebas de la contradición, evitar la introducción anticipada en la producción¬
- 拒绝遗漏工作流风险部分的切片──

## 垂直 significa "端到端证据 " (Tiempo vertical significa " Evidencia de extremo a extremo ")

Se puede limitar el alcance de los usuarios, la cantidad de datos, el tiempo de duración y la capacidad, pero no puede, para reducir el alcance, eliminar la incertidumbre de la necesidad de inspección.

Por ejemplo:

- En el caso de los diez accidentes reales, el servicio de reconocimiento y confianza del operador fue evaluado.
- Utilizando datos sintéticos, el equipo puede probar la comprensión, pero no puede probar la viabilidad de los datos.
- Produce auto-reparación una vez todo el contenido, los resultados son inaceptables.

## 先定義必需证明 (Definir la prueba requerida primero)

Los casos de riesgo máximo de transferencia de hipótesis no resueltas a un conjunto de pruebas necesarias.

Luego comparar los pedazos calificados:

| 维度 | 方向 |
|---|---|
| 成效价值（Outcome Value） | 越多越好 |
| 降低的不确定性（Uncertainty Reduced） | 越多越好 |
| 投入（Effort） | 越少越好 |
| 后果（Consequence） | 越小越好 |
| 可逆性（Reversibility） | 越高越好 |

实验评分刻意保持简单――资格关卡比算术更重要――

```mermaid
flowchart TD
  R[必需证明] --> C1[候选切片 1]
  R --> C2[候选切片 2]
  R --> C3[候选切片 3]
  C1 --> G{覆盖全部证明?}
  C2 --> G
  C3 --> G
  G -->|否| X[拒绝]
  G -->|是| S[比较每个候选切片：单位投入与风险获得的证据]
  S --> B[构建一个切片]
```

## 常见的伪最小方案(Comúnes Falsos Mínimos)

- **仅 UI 的最小方案：** Transferencia de datos y incertidumbre de operación
- **仅基础设施的最小方案：**证明技术可能性, pero no tiene valor de usuario.
- **仅正常路径的最小方案：**遗漏 generar la mayor parte de las anomalías de riesgo.
- **演示型最小方案：**Produce un producto convincente, pero no puede ser repetido.
- **平台型最小方案：**No existe todavía un mecanismo de trabajo que demuestre la razonabilidad, ya que se construye un mecanismo de repetición

## 添加停止规则 (Añadir una regla de parada)

实现前写明切片失败时怎么办:

-  abandonar el efecto;
-  modificar el usuario objetivo o la situación;
- 测试不同机制;
- 收集更好证据;
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              

Si cada resultado se dirige a continuar construyendo, el corte no es un experimento.

## 动手实现(Construirlo)

实验根据必需证明 选选选选,对合格切片评分,并写入 `outputs/slice-decision.json`¿Qué es eso?

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

Añadir un más barato, pero sólo demostrar una hipótesis necesaria de la candidatura. Incluso si el valor de la calificación es muy alto, también debe mantenerse no calificado.

## 练习(Ejercicios)

1. Para el mismo resultado diseño tres diferentes cortes de los últimos grados.
2. 评分前说明 neces necesitativo prueba conjunto
3. 移除一项能力, al mismo tiempo que se conserva la evidencia decisiva.
4. Por el fracaso de los ensayos, se añade la regla de suspensión.
5.  encontrar un componente de plataforma de uso repetible para reconstruir la obra después de haber terminado la obra 

## 延伸阅读(Lea más)

- [Barry Boehm：软件开发与改进的螺旋模型（A Spiral Model of Software Development and Enhancement）](https://dl.acm.org/doi/10.1145/12944.12948), discutir que cada ciclo de desarrollo se ajuste a los riesgos que debe resolver.
- [Lenarduzzi 与 Taibi：MVP 释义，最小可行产品定义的系统映射研究（MVP Explained: A Systematic Mapping Study on the Definitions of Minimal Viable Product）](https://arxiv.org/abs/1609.07592), discutir los mínimos diferencias entre la práctica de productos de software y la práctica de los mismos.

## 保留产物 (Lo que guardas)

Mantener`outputs/slice-decision.json`                                                                                                                                                                                                                                                              
