# 基准测试:SWE-bench、GAIA、AgentBench(Benzmarks: SWE-bench, GAIA, AgentBench)

> Tres bases de construcción para la evaluación de los cuerpos inteligentes de 2026: el banco de pruebas de la SWE, la modificación de código de prueba, el uso de herramientas generales de GAIA, el banco de pruebas de la Agencia, la evaluación de múltiples teorías ambientales.

**Type:** Learn
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 06（工具使用）
**Time:** 约 60 分钟

## 学习目标 (Objetivos de aprendizaje)

- Explicar por qué un ensayo único es un ensayo de la banca como un ensayo de la banca.
- Explicar SWE-bench Verificado ((OpenAI,500 个任务) por qué existe, y además lo que es.
- Describir el diseño de GAIA: para humanos simples, para IA dificultad; dividido en tres niveles de dificultad.
- 列出 AgentBench's八个环境及开源 LLM 面临的主要障碍──
- 概述 SWE-bench+  sobre la detección y los efectos de la contaminación de datos

## 问题(El problema)

La clasificación te dice cuál modelo gana en un determinado nivel, pero no te dice:

- 基准 ¿ha sido contaminado, por ejemplo, ¿descobrir entradas en entrenamiento 测试泄漏?
- 基准 ¿se mide la capacidad de tu interés, por ejemplo, código 、 navegación o capacidad general―
-  evaluación de si el instrumento está estable, por ejemplo, si se adopta un método de abstracción 

Antes de que se cite el número, primero debemos entender estos tres fundamentos centrales y su modelo de fallo.

## 概念(El concepto)

### El informe de la Comisión de Asuntos Exteriores de la Unión Europea (CIS) se ha publicado en el informe de la Comisión de Asuntos Exteriores de la Unión Europea (CIS) en el marco del informe de la Comisión de Asuntos Exteriores de la Unión Europea (CIS).

- Desde 12 热门Python 仓库的 2,294 个真实GitHub 问题──
- 智能体获得:修复前提交对应的代码库,以及自然语言问题描述──
- 智能体产出:补丁。
- 评估器:应用补丁,运行仓库测试套件──补丁必须让 FAIL_TO_PASS 测试从此前失败变为通过,且不能破坏 PASS_TO_PASS 测试──

SWE-agent ((Yang et al. 2024) alcanzó el 12,5% en la publicación, centrándose en optimizar la interfaz entre el cuerpo inteligente y el ordenador, incluyendo órdenes de edición de documentos y métodos de búsqueda de lenguaje comprensible.

### Con el objetivo de garantizar la seguridad de los usuarios, el fabricante debe tener en cuenta el valor de los datos de los usuarios.

OpenAI fue lanzado en agosto de 2024 en un conjunto de selecciones de personas, que contiene 500 tareas. Elimina el problema de la incertidumbre, los ensayos de fiabilidad y las tareas de reparación de forma incierta. Es la base principal para medir si un cuerpo inteligente puede entregar verdaderos complementos.

### Número de personas que han sido víctimas de contaminación

-  Más del 94% de los problemas del SWE-bench  son más tempranos que los datos de la mayoría de los modelos de entrenamiento ∞
- **SWE-bench+**El 32,67% de los resultados de los resultados de los estudios encontraron que el modelo en la descripción vio un método de reparación; el 31,08% de los resultados de los estudios encontraron que la cobertura de los resultados de los estudios era débil y que era dudoso.
- Verificado mejor, pero no completamente contaminado.

实际影响:在SWE-bench 上得分 50% 的模型,在SWE-bench+ 上可能只有 35%──如果宣称SWE-bench 性能,应始终同时报告二者──

### GAIA(Mialon 等,2023 年 11 月)

- Hay 466 preguntas; de ellas 300 se reservan para abrazarface.co/gaia-benchmark
- 设计理念:概念上对人类简单(92%), pero para la IA 困难(带插件的 GPT-4:15%) 
- 测试推理、多模态、网页和工具使用──
- Tres grados de dificultad; el tercer grado requiere una cadena de herramientas de largo formato.

GAIA se utiliza para medir la capacidad general, no se debe mezclar con los codes orientados a base de datos.

### Agente Bench ((Liu等, ICLR 2024)

- 8 个环境,覆盖代码(Bash、DB、KG)、游戏(Alfworld、LTP)、网页(WebShop、Mind2Web) y apertura式生成。
- Muchas rondas, cada uno de ellos tiene alrededor de 4.000 a 13.000 rondas.
- El objetivo principal de la investigación es que el desarrollo de la investigación en el sector de la gestión de empresas sea un objetivo de desarrollo de la gestión de la gestión de empresas.

### Estos基准不衡量什么(Qué estos no miden)

- 现实运行成本, por ejemplo, la cantidad y el tiempo de
- Por lo tanto, el Consejo de Seguridad de la Unión Europea ha de adoptar medidas de seguridad en condiciones de resistencia.
- Se trata de un estudio de la calidad de la calidad de la información y de la calidad de la información.
- 尾部失败:基准关注平均值,而生产运维人员关心最差的1%──

### 基准测试的误区(Donde el benchmarking sale mal)

- **执着于单个数字（Single-number fixation）。**El 50% de la información proporcionada no es como P50/P75/P95 成本加步骤数分布──
- **受污染的性能宣称（Contaminated claims）。**报告 SWE-bench 却不提 Verificados o SWE-bench+, se producirá un error.
- **把基准当作开发目标（Benchmark-as-development-target）。** la optimización de la base de datos para la producción práctica.

```figure
ae-swebench-gate
```

## 动手实现(Construirlo)

`code/main.py` Realizar un marco de ejecución similar a la evaluación experimental de SWE-bench:

- 合成的缺陷修复任务,共 3 个.
- Proponer enmiendas para el proyecto de ley
- 检查 FAIL_TO_PASS(缺陷已修复) con PASS_TO_PASS(没有破坏其他功能) de su ejecutivo de pruebas。
- 根据问题分解深度分类的 GAIA 式难度分类器──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

 exhibición de la tasa de resolución de cada tarea y cada grado de dificultad, haciendo que las reglas de evaluación sean concretas.

## 实际应用(Use It)

- **SWE-bench Verified**El número de personas que han recibido el certificado de la empresa es el número de personas que han recibido el certificado de la empresa.
- **GAIA**: Fação general inteligente.
- **AgentBench**Para el uso en diversos ambientes:
- **自定义评估（Custom evals）**(第 30 课): forma real del producto en la que se encuentran los productos.

## 交付成果(Envío)

`outputs/skill-benchmark-harness.md`Para cualquier código de la biblioteca y la tarea de la combinación de construir un marco de evaluación de SWE-bench 式执行框架 (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en inglés)  (en)  (en)  (en)  (en)

## 练习(Ejercicios)

1. 选择一个自己的真实仓库,将实验性评估执行框架(Harness)移植过去──为已知缺陷编写3个 FAIL_TO_PASS 测试──
2. ¿Cuántos pasos inteligentes se necesitan para resolver cada problema en estas tres tareas?
3. 阅读SWE-bench+ 论文──实现解答泄漏检查,将问题文本与差异内容做模式匹配──
4. ¿Cómo se maneja el GPT-4 级智能体会? ¿Qué herramientas necesita?
5. 阅读 AgentBench 根据环境划分的结果──¿Qué ambiente está cerca del escenario de uso de sus productos?¿Qué es el mejor nivel actual de este entorno?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| SWE-bench | “代码智能体基准” | 2,294 个 GitHub 问题；补丁必须使 FAIL_TO_PASS 测试转为通过 |
| SWE-bench Verified | “干净的 SWE-bench” | OpenAI 人工筛选的 500 个任务 |
| FAIL_TO_PASS | “修复门禁” | 此前失败、补丁后必须通过的测试 |
| PASS_TO_PASS | “无回归门禁” | 此前通过、之后必须继续通过的测试 |
| GAIA | “通用能力基准” | 466 个对人类简单、对 AI 困难的多工具问题 |
| AgentBench | “多环境基准” | 8 个环境，长周期多轮交互 |
| 数据污染（Contamination） | “训练集泄漏” | 基准任务出现在模型训练中 |
| SWE-bench+ | “污染审计” | 在成功的 SWE-bench 补丁中发现 32.67% 存在解答泄漏 |

## 延伸阅读(Lea más)

- [Jimenez 等，SWE-bench（arXiv:2310.06770）](https://arxiv.org/abs/2310.06770): original基准
- [OpenAI，SWE-bench Verified](https://openai.com/index/introducing-swe-bench-verified/): 选子集
- [Mialon 等，GAIA（arXiv:2311.12983）](https://arxiv.org/abs/2311.12983): base de capacidad general
- [Liu 等，AgentBench（arXiv:2308.03688）](https://arxiv.org/abs/2308.03688):多环境套件: muchos proyectos de desarrollo
