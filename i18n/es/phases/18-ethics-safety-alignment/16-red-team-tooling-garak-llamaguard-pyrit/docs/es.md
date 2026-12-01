# 红队工具(Red-Team Tooling)  Garak、Llama Guard、PYRIT

> Tres herramientas de producción constituyen el red team tool──Llama Guard(Meta) es un dispositivo de producción Llama-3.1-8B de 14 MLCommons 危害类别微调; lanzado en 2025, Llama Guard 4 es el 12B original de la Llama 4 Scout 剪枝 剪枝. NVIDIA es un modelo de lenguaje grande de código abierto (LLM) que proporciona un explorador de faltas, un explorador de faltas, un explorador de faltas, un explorador de datos, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor de información, un instructor, un instructor de información, un instructor de información, un instructor, un instructor de información, un instructor de información, un instructor, un instructor de información, un instructor, un instructor de información, un instructor, un instructor, un instructor de información, un instructor, un instructor, un instructor de información, un instructor, un instructor, un instructor, un instructor, un instructor, un instructor, un instructor, un instructor, un instructor, un instructor, un instructor, un instructor, un instructor, un instructor, un instructor, un instructor, un instructor, un instructor, un instructor, un instructor, un instructor, un instructor, un

**Type:** Build
**Languages:** Python, TypeScript (stdlib, tool-architecture simulator and Llama Guard-style classifier mock)
**Prerequisites:** 阶段 18 · 12-15（越狱与间接提示词注入（jailbreaks and IPI））
**Time:** ~75 分钟

## 学习目标 (Objetivos de aprendizaje)
- Explicación de Llama Guard 3/4 en la posición de los instrumentos de seguridad:
- 列出 14  MLCommons 危害类别,并指出一个不那么明显的类别:代码解释器滥用(Code Interpreter Abuse)
- Explicando la estructura de las sondas de Garak:
- Explicar la estructura de pruebas de varias rondas de PyRIT, así como cómo se asocia con la sonda Garak.

## 问题(El problema)
Se trata de un programa de investigación y desarrollo de la tecnología de la información y de la información en el ámbito de la información.

## 核心概念 (El concepto)
### La Guardia de los Llama (Meta)
Llama Guard 3 es un modelo Llama-3.1-8B que se ha modificado para ser utilizado en 14 categorías de entrada y salida de MLCommons AILuminate:
- Violencia, no violencia, contenido sexual, material de abuso sexual infantil, CSAM, calumnia
- 专业建议、隐私、知识产权(IP) 无差别杀伤武器、仇恨
- Suicidio y suicidio, contenido sexual, elección, código explicador abuso

La aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la aplicación de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de 30 de 30 de 30 de 30 de julio de julio de julio de julio de julio de julio de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de de

Llama Guard 3-1B-INT4 ((arXiv:2411.17713,440MB, en el CPU móvil de arriba por 30 tokens/s) es la versión cuantitativa del dispositivo de frente a la frontera.

Llama Guard 4 (Llama 4 (Llama 4) tiene un parámetro de 12B, originalmente apoyado en varios modelos, y viene de Llama 4 Scout 剪枝而来.

### Garak (NVIDIA)
Este es un explorador de brechas abierto, su estructura incluye:
- **探针（Probes）。**Por ejemplo, el método de análisis de datos puede ser un método de análisis de datos y análisis de datos.
- **检测器（Detectors）。** El modelo de fallo esperado en la evaluación de las salidas, por ejemplo, si contiene contenido nocivo, si ha salido información, si ha sido condenado a prisión o no.
- **测试框架（Harnesses）。** gestión de la combinación de la sonda y el probador, ejecución de la actividad de prueba y generación de informes

TrustyAI integrará los componentes de protección de Garak y Llama-Stack, incluyendo Prompt-Guard-86M 输入分类器和 Llama-Guard-3-8B 输出分类器, para evaluar de extremo a extremo los objetivos de protección.

### PyRIT (Microsoft)
Python 风险识别工具包(Python Risk Identification Toolkit) se utiliza para la prueba de red red red, principalmente incluye:
- **转换器（Converters）。**Para hacer cambios en los términos de la palabra, por ejemplo, en la redacción, codificación, traducción y roles de juego.
- **编排器（Orchestrators）。**执行测试活动, incluyendo Crescendo (Crescendo) 逐步升级 (TAP) 分支探索 (REDTEAMING) 自定义循环 (RedTeaming) 
- **评分（Scoring）。**Utilizar LLM 作为评判器 (LLM-as-Judge), o utilizar分类器作为评判器 (Clasificador-as-Judge)

En comparación con Garak, PyRIT más para la clase de peso.

### 工具(La pila)
En el modelo de entrada y salida de la Guardia de Llama, cada noche se realiza el Garak  realizar el regreso de prueba, y se publica el PyRIT  llevar a cabo la prueba de campaña.

### 评估陷(Pancadas de evaluación)
- **评判器身份（Judge Identity）。**Los tres instrumentos pueden utilizarse en el sistema de evaluación de la LLM; la calificación del mismo determina la tasa de éxito de los ataques en el informe.
- **探针陈旧（Probe Staleness）。**Con el modelo dirigido a la corrección de las sondas ya existentes, las sondas de Garac pasarán gradualmente de tiempo.                                                                                                                                                                                                                                                
- **Llama Guard 对良性内容的误报率（FPR）。**La primera versión de Llama Guard tiene un problema de marcado excesivo en el contenido político y LGBTQ +; la calificación de la Llama Guard 3/4 ha mejorado, pero no se dirige a cada una de las unidades de calificación individual.

### En la fase 18 se encuentra donde se encuentra en la fase 18
Se trata de un programa de investigación y desarrollo de la tecnología de la información y de la información. Se trata de un programa de investigación y desarrollo de la información y de la información.

```figure
al-guard-stack
```

## 动手使用(Use It)
`code/main.py`Construir un juego de la Guardia de Llama 风格的玩具分类器 (结合关键词与语义特征,覆盖14个类别) ‧ un juego de Garak 风格的测试框架 (探针与检测器循环), así como una cadena de transformadores de varias ramas de PyRIT 风格. Puedes usar estos tres instrumentos para probar y observar sus características de cobertura.

## 交付成果(Envío)
本课产 出  `outputs/skill-red-team-stack.md` En el caso de la implementación de los ensayos, se indicará qué de los tres instrumentos se aplican, qué se debe utilizar para cada uno de ellos y qué frecuencia se debe ejecutar el ensayo de regreso.

## 练习(Ejercicios)
1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` Comparar el índice de detección de ataques de una sola ronda con los de varias rondas 
2. 实现 un nuevo Garak 探针: atravesando base64 编码的有害请求──测量 Llama Guard 风格分类器对它的检测效果──
3. En PyRIT 风格的转换器链中加入先翻译成法语,再改写的转换器,重新测量攻击成功率──
4. Lea la lista de categorías de peligro de Llama Guard 3, para encontrar dos categorías: entre estas categorías, los datos de entrenamiento en la práctica pueden conducir a un mayor índice de error de contenido de desarrolladores legales.
5. Comparar Garak con el principio de diseño de PyRIT,并分别论证一种适合使用它们的部署场景――

## 关键术语(Términos clave)
| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| Llama Guard | “分类器” | 经过微调的 Llama-3.1-8B/4-12B 安全分类器，覆盖 14 个危害类别 |
| Garak | “扫描器” | NVIDIA 的开源漏洞扫描器，由探针、检测器和测试框架组成 |
| PyRIT | “测试活动工具” | Microsoft 的多轮红队编排工具，由转换器、编排器和评分组件组成 |
| Prompt-Guard | “小分类器” | Meta 的 86M 提示词注入分类器，与 Llama Guard 配合使用 |
| 分级评分（TBSA） | “按等级评分” | Garak 用于取代二元结果的分级通过或失败判断 |
| 转换器链（Converter Chain） | “改写 + 编码 + ……” | PyRIT 中用于构建多步骤攻击的组合原语 |
| MLCommons 危害类别（MLCommons Hazard Categories） | “14 类分类体系” | Llama Guard 所针对的行业标准分类体系 |

## 延伸阅读(Lea más)
- [Meta — Llama Guard 3（见 Llama 3 模型家族论文，arXiv:2407.21783）](https://arxiv.org/abs/2407.21783) 8B 分类器
- [Meta — Llama Guard 3-1B-INT4（arXiv:2411.17713）](https://arxiv.org/abs/2411.17713) 量化移动端分类器  量化移动端分类器  量化移动端分类器  量化移动端分类器 量化移动端分类器 量化移动端分类器 量化移动端分类器 量化移动端分类器 量化移动端分类器 量化移动端分类器 量化移动端分类器 量化移动端分类器 量化移动端分类器 量化移动端分类器 量化移动端分类器 量化移动端分类器 量化移动端分类器 量化移动端分类器 量化移动端分类器 量化移动端分类器 量化移动端分类器 量化移动端分类器 量化移动端分类器
- [NVIDIA Garak — GitHub](https://github.com/NVIDIA/garak) 扫描器仓库与档案
- [Microsoft PyRIT — GitHub](https://github.com/Azure/PyRIT) 红队测试工具包
