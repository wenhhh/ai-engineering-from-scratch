# 公平性标准:群体、个体与反事实 (Criterio de justicia)  Grupo, individuo, contrafacto)

> La equidad de grupo (en inglés: group equity) incluye la tasa de precisión de la población media, la tasa de oportunidades y las condiciones de uso de la misma, la tasa de precisión de los grupos protegidos es la misma. La equidad de los individuos (en inglés: Individual Fairness, Work, etc.) requiere que los individuos similares reciban decisiones similares, y que los modelos de decisiones se ajusten a las condiciones de Lipschitz (en inglés: Lipschitz 条件). La equidad de los grupos (en inglés: Group Fairness) requiere que: después de cambios en las propiedades sensibles a los hechos, los resultados de las decisiones de alguien no cambien, los resultados de los blogs sobre este tipo de equidad (en inglés: NeurIPS 2024) muestran que la tasa de precisión de los hechos (CF) existe dentro de la tasa de precisión (en inglés: Individual Fairness, Work, etc.) pero que el modelo no tiene relación con el método establecido para satisfacer los requisitos de los indicadores de previsión (en inglés: Model Bazaar, Lipschitz 条件, etc.).

**Type:** Learn
**Languages:** Python, TypeScript (stdlib, three-criteria comparison)
**Prerequisites:** 阶段 18 · 20（偏差（bias））、阶段 02（经典机器学习（classical ML））
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 陈述三组公平性标准,即人口统计平均等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等
- Utiliza Dwork 等人 Lipschitz de 2012 expresó la equidad individual.
- Explicar la equidad de los hechos y su dependencia de los factores de efecto.
- Explicar el retroceso de los hechos y la razón por la cual se puede evitar la intervención en la propiedad protegida.

## 问题(El problema)

Sección 20 Discuta sobre cómo medir la diferenciación. Sección 21 Discuta sobre cómo definir la medida de los estándares de equidad de los servicios. Estos tres estándares son diferentes en la estructura: el modelo puede ser justo para el grupo, pero no justo para el individuo; también puede satisfacer la equidad contra los hechos, pero no satisfacer la equidad de grupo.

## 核心概念 (El concepto)

### 群体公平性 (justicia en grupo)

- **人口统计均等（Demographic Parity）。**Para todos los grupos, P  Y=1  A=a = P  Y=1  A=a') 
- **均等化机会（Equalized Odds）。**P(Y=1\Y*=y, A=a) = P(Y=1\Y*=y, A=a')  Rate real de cada grupo  TPR) y false corrección  FPR) 
- **条件使用准确率相等（Conditional Use Accuracy Equality）。**P  Y * = y  Y = y, A = a) = P  Y * = y  Y = y, A = a') 

No es posible que esto ocurra. Chouldechova, Kleinberg-Mullainathan-Raghavan, 2017 señaló: "Cuando la tasa de ocurrencia de base no es igual, estos tres criterios no pueden cumplirse simultáneamente".

### 个体公平性 (Justicia individual)

Dwork  et al. en 2012 propuso: para la medida de similitud de tareas específicas d, si existe un Lipschitz 常数 L, que la decisión se refleje f 满足  f                                                                                                                                                                                                                                                                                                                                                                                                                                                                                

Este requisito se define primero en la definición de cómo es un problema de política, no un problema estadístico.

### Contrarreloj de la competencia

Kusner  et al. propuso en 2017: bajo el modelo de causa general, si el contrario de hecho cambia la sensibilidad del individuo, la decisión permanece inalterada, entonces la decisión es justa contra el contrario de hecho.

Esto necesita una causa que tenga un efecto inago­nado (Causal DAG) ‒ La elección del DAG pertenece a la decisión de construcción; la razonabilidad de la afirmación de la equidad de hecho depende de si el DAG es razonable o no ‒

### CF 与准确率的取舍 (La relación entre el precio de la CF y el precio de la precisión)

Los resultados teóricos de NeurIPS 2024 muestran que existe una injerencia entre la equidad de hecho y la precisión de la predicción. Un método no relacionado con el modelo puede convertir el predictor óptimo pero injusto en un predictor CF, y controlará el precio de la precisión en un rango limitado.

### Retroceder a la contraseña

ArXiv:2401.13935(2024年1月)  Tradición antifactos requieren que se intervienen propiedades sensibles, por ejemplo, ¿si esta persona es de otro sexo, la decisión cambiará?

El retroactivo contrafacto se basará en la dirección inversa: no intervenir en la propiedad, sino en preguntar qué combinación de las características reales de ese individuo producirá resultados contrafactos.

### 哲学层面的协调 (Riconciliación filosófica)

ICLR Blogposts 2024 propone, en el caso de que ya haya un cuadro de factores, satisfacer los indicadores de equidad de ciertos grupos significa satisfacer la equidad de los hechos.

Esto no elimina la teoría de la imposibilidad: la tasa de ocurrencia básica es diferente, pero aún impide que todos los estándares de equidad de los grupos se cumplan simultáneamente. Pero muestra que los grupos parecen estar en contra de los individuos/contras hechos, en parte porque no hay un modelo de causa claro.

### En la fase 18 se encuentra donde se encuentra en la fase 18

Sección 20                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

```figure
an-fairness-trilemma
```

## 动手使用(Use It)

`code/main.py` Construir un conjunto de datos de juegos de tipo II que contenga características sensibles y que tengan una tasa de ocurrencia diferente en cada grupo de base.  Observar cómo los tres pueden llegar a diferentes conclusiones sobre la tasa de accesibilidad demográfica, revisar el precio que esto supone para otros dos indicadores.

## 交付成果(Envío)

本课产 出  `outputs/skill-fairness-criterion.md` Dado que la declaración de equidad o la política, que reconoce los criterios que afirman, juzgará si el modelo puede satisfacer los demás criterios en condiciones de incidencia de base de la declaración, y señalará que la declaración depende de los factores DAG 

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` Reporte de los tres indicadores de grupos de datos en formato de base, aplicados a la revalorización de la media demográfica, de nuevo el resultado del informe.

2. Utiliza la característica de la distancia L2 en la no sensible, realiza Dwork  et cetera 2012 Indicador de equidad individual.

3. 阅读 Kusner 等人 2017论文──为简历评分构建一个包含两个特征的简单因果DAG,并指出它含有的反事实公平性条件──

4. El artículo "Retractual Antifacts" de 2024 describe un escenario muy importante en el que se distingue la normativa legal.

5. El punto de vista coordinado del ICLR 2024 sostiene que la equidad colectiva y la equidad contra los hechos son aspectos diferentes de la misma estructura.`code/main.py`Los tres estándares de la selección de dos, que explican qué hipótesis de las causas las hacen iguales.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 人口统计均等（Demographic Parity） | “比率相等” | 各群体的 P(Y=1 | A=a) 相等 |
| 均等化机会（Equalized Odds） | “TPR/FPR 相等” | 各群体的真正率和假正率相等 |
| 条件使用准确率（Conditional Use Accuracy） | “PPV/NPV 相等” | 各群体的预测值相等 |
| 个体公平性（Individual Fairness） | “Lipschitz 条件” | 相似个体得到相似决策 |
| 反事实公平性（Counterfactual Fairness） | “因果改变不变性” | 反事实地改变属性后，决策不变 |
| 回溯反事实（Backtracking Counterfactual） | “通过实际特征解释” | 从结果向后推理反事实，而不是从属性向前推理 |
| 不可能性定理（Impossibility Theorem） | “三者冲突” | Chouldechova／KMR 2017：基础发生率不相等时，群体标准无法兼得 |

## 延伸阅读(Lea más)

- [Dwork 等 —《通过知情实现公平》（arXiv:1104.3913）](https://arxiv.org/abs/1104.3913) 个体公平性
- [Kusner、Loftus、Russell、Silva —《反事实公平性》（arXiv:1703.06856）](https://arxiv.org/abs/1703.06856) Contrarfecto equidad
- [Chouldechova —《存在差别影响时的公平预测》（arXiv:1703.00056）](https://arxiv.org/abs/1703.00056) Imposible
- [回溯反事实（arXiv:2401.13935）](https://arxiv.org/abs/2401.13935) 处理受保护属性干预的新范式
