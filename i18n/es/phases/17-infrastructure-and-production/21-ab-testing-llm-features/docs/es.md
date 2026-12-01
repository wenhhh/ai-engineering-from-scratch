# A/B 测试:GrowthBook、Statsig y凭感觉决策问题(A/B Testing LLM Features  GrowthBook, Statsig y el problema de las vibraciones)

> 傳統 A/B 測試并不是為不確定的 LLM 設計的. La diferencia clave es: 評測, evaluaciones, respuesta 模型能完成任务嗎?, A/B 測試, respuesta用户意意嗎?── ambas necesitan, no pueden volver a tener una percepción de la publicación.**Statsig**En el año 2025 fue adquirido por OpenAI en un total de $1.1B, proporcionando un sistema de inspección, cupado y integración de funciones.**GrowthBook**Open Source、 Data Warehouse Original, proporcionando un sistema de base de datos, una máquina de frecuencias y de secuencia, así como un sistema de control de CUPED、SRM, Benjamin-Hochberg y Bonferroni 校正── la selección depende de las preferencias del equipo sobre la base de datos SQL, así como de la adquisición de OpenAI  ¿influirán en la decisión de la organización

**Type:** Learn
**Languages:** Python, TypeScript（标准库，简化的序贯检验模拟器）
**Prerequisites:** 阶段 17 · 13（可观测性），阶段 17 · 20（渐进式部署）
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 区分评测(模型能完成任务吗) con A/B 测试(用户在意吗)
- 列出三个可测试维度:提示词、模型、参数,并为各维度选择指标──
- 解释 CUPED、序贯检验和 Benjamini-Hochberg 多重比较校正──
- Según el uso de la base de datos SQL y la actitud hacia las adquisiciones de empresas, se selecciona entre Statsig y GrowthBook.

## 问题(El problema)

Tu mano ha ajustado el sistema de sugerencias, se siente mejor, se publica. La variación de la tasa de conversión es sólo ruido, se culpa de los indicadores. O, se publica un nuevo modelo y la tasa de conversión no cambia: es que el modelo se retrocede, o la variación es demasiado pequeña y no se puede detectar.

评测回答模型能否完成任务在标注集上,但不能回答用户是否更喜欢输出――只有受控在线实验才能回答后者,并且实验必须具有足够的统计功效、控制不确定性,并校正多重比较――

## 概念(El concepto)

### 评测与 A/B 测试(Evalos frente a pruebas A/B)

**评测（evals）**En la actualidad, el sistema de datos de datos de los Estados Unidos es un sistema de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos

**A/B 测试（A/B test）**:在线、真实用户、随机分配──回答: ¿Ha cambiado el nuevo cambio un indicador importante de nivel de usuario?

两者缺一不可──评测在暴露给用户前发现退化,A/B 在后确认产品影响──

### 测试什么(Qué probar)

1. **提示词工程（prompt engineering）**:措辞、系统提示词结构、示例──标标为任务成功率、用户留存、每请求成本──
2. **模型选择（model selection）**:GPT-4、GPT-3.5-Turbo y Llama-OSS── índice para la tasa de precisión de tareas、 por costo de solicitud y retraso P99, es un problema multi-objetivo―
3. **生成参数（generation parameters）**La temperatura, la máxima p, los tokens, los indicadores dependen de la tarea, por ejemplo, la diversidad y la determinación de la salida.

### CUPED: reducción de la varianza

CUPED se llama todo experimento controlado utilizando datos de experimentación previa (en inglés: Utilisation of Pre-Experiment Data) ⋅ en comparación con los datos de experimentación previa, a través de regreso ⋅ de la diferencia de la diferencia de la diferencia anterior a la prueba ⋅ en la reducción de la diferencia de la diferencia de la diferencia de la muestra es de 30 ⋅ 70%, sin necesidad de nuevos muestras en la capacidad de aumentar la cantidad de muestras válidas ⋅

 la realización, la estadística y el Libro de crecimiento

### 序贯检验(Las pruebas secuenciales)

经典 A/B 假设样本量固定──序序检查允许查看后决定, controlar la falsedad de la positividad en caso de repetir los resultados── siempre efectivo 假阳性率── siempre efectivo 假阳性率── siempre efectivo 假阳性率── siempre efectivo 假阳性率── siempre efectivo 假阳性率── siempre efectivo 假阳性率── siempre efectivo 假阳性率── siempre efectivo 假阳性率──

### 多重比较校正(correcciones de comparación múltiple)

En el 95% de la confianza, se ejecutan 20 pruebas A/B, que generan un falso positivo por casualidad.

### SRM:样本比例失配(SRM  desajuste de la proporción de muestras)

Se distribuirá el usuario de forma automática a los diferentes variables. Si el plan es 50/50, en realidad es 47/53, se indica que se ha producido algún problema.

### Statsig y GrowthBook (Statsig vs GrowthBook)

**Statsig**¿Qué es esto ?
- El 9 de septiembre de 2025 fue adquirido por OpenAI en un valor de $1.1B, es administrado por SaaS.
- 提供序贯检查、CUPED 和保留用户群──
- La integración proporciona funciones, experimentación y observabilidad.
- Lo mejor es que se desee utilizar productos integrados, y no se preocupe con el equipo de propiedad de OpenAI.

**GrowthBook**¿Qué es esto ?
- 开源(MIT), datos almacenamiento原生,可直接读取 Snowflake/BigQuery/Redshift。
- Más de un motor: abejas, frecuencia, aprendizaje, proceso.
- 支持 CUPED、SRM、Bonferroni 和 BH 校正──
- Podrá administrarse o utilizarse.
- Lo más adecuado para almacenar datos SQL como centro, está controlado por equipos de datos y desean utilizar software de código abierto.

### No determinación hace que el poder sea complicado)

La cantidad de muestras de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra de la muestra.

### 实际案例结果(Resultados reales de los casos)

- 聊天机器人奖励模型变体: duración del diálogo aumentó un 70%, el mantenimiento aumentó un 30%──
- Siguiente entrada 邮件主题行:改进奖励函数后,CTR 提高1%──
- Khan Academy Khanmigo: 代权衡延迟与数学准确率

### 反模式:凭感觉发布(El antipatrón: envío en vibraciones)

Cada ingeniero adjunto puede presentarse porque se siente mejor y no se ha realizado A/B en función de la publicación. La mayoría de estas funciones hacen que los indicadores de productos retroceda, pero el equipo no lo encuentra durante meses.

### 应记住的数字(Números que debes recordar)

- Statsig 被 OpenAI 收购: $1.1B,2025 年 9 月。
- El libro de crecimiento: MIT 开源,贝叶斯, 频率学派和序贯引擎.
- CUPED 方差降幅: 30 70%
- LLM no está definido → 样本量增加 3050% 余量──

```figure
mx-sequential-test
```

## 动手使用(Use It)

`code/main.py`Usando límites fijos y límites de ordenes simulados A/B 测试, mostrar cómo permite el proceso de pre-emptar.

## 交付成果(Envío)

本课产 出  `outputs/skill-ab-plan.md` La función de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la ley.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` La tasa de conversión de base es del 3%, se espera que el aumento sea del 5%, ¿cuántas muestras se necesitan para alcanzar el 80% de la eficiencia estadística?
2. Para los clientes de la Dirección General de Salud y Salud de la Comunidad Europea,
3.  diseño de A/B 测试, según el costo de cada unidad de trabajo resuelto comparar GPT-4 con GPT-3.5  ¿Qué es la diferencia entre los principales indicadores                                                                                                                                                                                                                                         
4. Sin embargo, A/B muestra que la tasa de conversión ha disminuido un 1,2%.
5. 应用 CUPED, usando una capacidad de explicar el 60% 实验后方差的实验前协变量(squared correlated系数为0.6);;计算有效样本量提升──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 评测（Eval） | “离线测试” | 在标注集上评估模型能力 |
| A/B 测试（A/B test） | “实验” | 面向真实用户的在线随机比较 |
| CUPED | “降低方差” | 通过实验前数据回归降低方差 |
| 序贯检验（Sequential test） | “可以中途查看的检验” | 允许提前停止且始终有效的程序 |
| 多重比较（Multiple comparison） | “检验族错误” | 同时运行多个检验会增加假阳性 |
| Bonferroni | “严格校正” | 将 α 除以检验数量 |
| Benjamini-Hochberg | “BH FDR” | 控制错误发现率，较不保守 |
| SRM | “分流不对” | 样本比例失配，可能是分组错误 |
| Statsig | “OpenAI 旗下” | 商业一体化平台，2025 年被收购 |
| GrowthBook | “开源的那个” | MIT 许可的数据仓库原生平台 |
| mSPRT | “序贯概率比检验” | 经典序贯程序 |

## 延伸阅读(Lea más)

- [GrowthBook：如何对 AI 进行 A/B 测试](https://blog.growthbook.io/how-to-a-b-test-ai-a-practical-guide/)
- [Statsig：超越提示词，以数据驱动 LLM 优化](https://www.statsig.com/blog/llm-optimization-online-experimentation)
- [Statsig 与 GrowthBook 对比](https://www.statsig.com/perspectives/ab-testing-feature-flags-comparison-tools)
- [Deng 等：CUPED](https://www.exp-platform.com/Documents/2013-02-CUPED-ImprovingSensitivityOfControlledExperiments.pdf)
- [Howard：置信序列](https://arxiv.org/abs/1810.08240)
