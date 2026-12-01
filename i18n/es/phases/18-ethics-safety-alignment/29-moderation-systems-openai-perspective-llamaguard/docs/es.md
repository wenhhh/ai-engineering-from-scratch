# 内容审核系统(Moderación de sistemas)  OpenAI、Perspective、Llama Guard

> El sistema de auditoría de contenido de producción se implementará en la sección 1216 课定义的安全政策付付诸实施.`omni-moderation-latest`(2024) Basado en GPT-4o, puede ser utilizado en una sola convocatoria para la lectura de textos y imágenes; en varios ensayos de pruebas de idiomas, mejora del 42% en comparación con la primera versión; respuesta de la estructura de respuesta de regreso a 13 categorías:acoso (acoso) ‒acoso/amenaza ‒acoso (acoso) ‒odio (acoso) ‒odio (acoso) ‒amenaza ‒acoso (acoso) ‒ilícito (acoso) ‒incresión/violencia ‒acoso (acoso) ‒auto-harm ‒auto-harm ‒auto-harm ‒intención ‒auto-harm ‒auto-harm ‒contento ‒sexual ‒contento ‒sexual ‒sexual ‒contento ‒sexual ‒contento ‒sexual ‒al menos ‒alteración ‒contento de adultos ‒alteración ‒violencia ‒violencia ‒violencia ‒contento ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒ ‒

**Type:** Build
**Languages:** Python, TypeScript (stdlib, three-layer moderation harness)
**Prerequisites:** 阶段 18 · 16（Llama Guard / Garak / PyRIT）
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- Explicar qué hay de diferente en el sistema de categorías de OpenAI Moderation API, así como en el MLCommons 类别集 Llama Guard 3.
- Explicar el modelo de auditoría de tres niveles, es decir, de entrada, salida y auto-evaluación, y señalar de manera distinta un modelo de falla.
- Explicar la API de perspectiva como el estatus de la línea de base antes de la era LLM, así como el porqué de la investigación todavía la utiliza.
- 陈述 Azure de tiempo de uso abandonado

## 问题(El problema)

Sección 1216  Introducción de los instrumentos de ataque y defensa  Sección 29  Discussion De la Oficina de Control, que se implementan en la interfaz de productos de contacto con los usuarios  Tres niveles de configuración por defecto para el año 2026 

## 核心概念 (El concepto)

### API de moderación de OpenAI

`omni-moderation-latest`(2024) Basado en GPT-4o, puede ser utilizado en una sola vez para el texto y las imágenes, para la mayoría de los desarrolladores gratis.

类别如下, en la estructura de respuesta hay 13 valores:
- acoso (acoso)
- odio (Hate)
- Autolesiones(auto残) 、autolesiones/intención(auto残意图) 、autolesiones/instrucciones(auto残指导)
- Sexual (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (se) (se) (se) (se) y en el) (se) (se) (se) (se) (se) (se) (se) y en el) (se) (se) (se) (se) (se) (se) y en el) (se) (se) (se) (se) (se) y) (se) (se) (se) (se) y) (se) (se) (se) y) (se) (se) (se) y) (se) (se) y) (se) y) (se) (se) y) (se) (se) (se) y) (se) por el) (se) y) (se) (se) y) (se) por el) (se) y) (se) (se) y) por el) (se) (se) y) (se) por el) (se) y) (se) y) (se) por el menos) (se) por el menos)
- Violencia (violencia)
- Ilícito (violento) Violento (violento) Violencia (violento)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `violence`¿Qué es esto?`self-harm`Y `sexual`, pero no es aplicable `sexual/minors`; resto de clases sólo apoyan el texto。

Para simplificar la enseñanza,`code/main.py`Medio de código marco`/threatening`¿Qué es esto?`/intent`¿Qué es esto?`/instructions`Y `/graphic`Los tipos de código de producción deben utilizarse en su totalidad en 13 clases de respuesta.

En el ensayo de pruebas multilingües, se incrementó el 42% en comparación con la última generación de puntos de auditoría.

### Guardia de los llama 3/4

Se ha presentado la sección 16 . La organización de los grupos de riesgo de la organización es diferente a la de los 13 grupos de respuesta de la estructura de OpenAI .

Los sistemas de categorías de OpenAI y Llama Guard se superponen y también se diferencian.

### API de perspectiva (Google Jigsaw)

Es muy temprano en el LLM 担任审核器浪潮的有害内容评分系统, surgió en 2020 años anteriores.

Debido a que la API está estable, documentación es suficiente, y ha acumulado muchos años de datos de calificación, se utiliza ampliamente como un marco de investigación de auditoría de contenido.

### 三层模式 (El patrón de tres capas)

1. **输入审核（Input Moderation）。**Se ha creado una nueva generación de la tecnología de la información.
2. **输出审核（Output Moderation）。**交付前对模型输出分类;被标记则替换为拒响应──延迟为生成后一次分类器调用──
3. **自定义审核（Custom Moderation）。** reglas específicas en el ámbito de ejecución, tales como la expresión de la norma, permiten la lista y la política de negocios, pueden operar en el punto de entrada o en el punto de salida.

Esta tres capas en diseño son ordenadas: la auditoría de entrada debe completarse antes de la generación, la auditoría de salida debe realizarse después de la generación. La misma línea ocurre dentro de la misma capa: para el mismo texto y se ejecuta en múltiples clasificadores, por ejemplo, OpenAI Moderation、Llama Guard 和 Perspective, puede ocultarse retraso de la clasificación de cada uno de ellos. Como optimización opcional, puede mostrar que se espera que la auditoría de entrada termine, por favor, espere más, está revisando...

### 失效模式(Modos de falla)

- **仅输入审核（Input Only）。**无法捕捉输出幻觉;第 1214 课的编码攻击将绕过输入分类器──
- **仅输出审核（Output Only）。**允许 cualquier entrada hasta el modelo, aumentar el costo, y hacer que el atacante pueda contactar con la razón interna.
- **仅自定义审核（Custom Only）。**No puedo cruzar el grupo, pero la expresión es muy frágil.

默认采用分层审核,以多重措施互补的形式, y también

### Azure 弃用(Deprecación de Azure)

Moderador de contenido de Azure  Abandonado en 2024  2 月  2027  2 月 退役, sustituido por Azure AI Content Safety  基于LLM、与Azure OpenAI 集成的Azure AI Content Safety 替代.

### En la fase 18 se encuentra donde se encuentra en la fase 18

Sección 16                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

```figure
an-moderation-layers
```

## 动手使用(Use It)

`code/main.py`Construyó un marco de auditoría de tres niveles: el auditor de entrada utiliza palabras clave y categorías, el auditor de salida utilizará la misma categoría para la salida, la regla de uso de auditoría de auto-definición. Puede ingresar contenido diferente, observar cada nivel captar qué.

## 交付成果(Envío)

本课产 出  `outputs/skill-moderation-stack.md` En la implementación de este proyecto, se recomendará el uso de instrumentos de auditoría: configuración: qué categorías de entrada y qué categorías de salida y qué reglas de auto-definición deben adoptarse, así como los casos de borde que sean evaluados por quiénes.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` hacer que las entradas positivas, marginadas y nocivas se dividan en tres niveles, reportando cuál de ellos ha sido.

2. Para el marco de aumento de la evaluación de contenido nocivo en perspectiva de una categoría, y la comparación de su comportamiento de valor con el número de categorías.

3. 阅读OpenAI Moderation API 文档及 Llama Guard 3 类别列表──将每个OpenAI 类别映射到最接近的Llama Guard 类别,并指出三个无法清晰映射的类别──

4. Para la implementación de código ayudante, por ejemplo, GitHub Copilot, diseño de la herramienta de auditoría── señalar las categorías más relacionadas con las más no relacionadas, y proponer reglas de autodeterminación──

5. El moderador de contenido de Azure se retirará a la oficina en febrero de 2027.[12]

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| OpenAI Moderation | “omni-moderation-latest” | 基于 GPT-4o 的 13 类文本分类器，部分支持多模态 |
| Perspective API | “Google Jigsaw 有害内容评分” | LLM 时代之前的有害内容评分基线 |
| Llama Guard | “MLCommons 14 类” | Meta 危害分类器；v3 为 8B 文本模型，支持 8 种语言；v4 为 12B 多模态模型 |
| 输入审核（Input Moderation） | “生成前过滤器” | 在调用模型前对用户提示词分类 |
| 输出审核（Output Moderation） | “生成后过滤器” | 在交付前对模型输出分类 |
| 自定义审核（Custom Moderation） | “领域规则” | 部署特定规则，包括正则表达式、允许列表和政策 |
| 分层审核（Layered Moderation） | “全部三层” | 标准生产部署模式 |

## 延伸阅读(Lea más)

- [OpenAI Moderation API 文档](https://platform.openai.com/docs/api-reference/moderations) Omni-moderación 端点
- [Meta PurpleLlama + Llama Guard](https://github.com/meta-llama/PurpleLlama) Guardia de los llama  almacén
- [Google Jigsaw Perspective API](https://perspectiveapi.com/) Tiene contenido de contenido
- [Azure AI Content Safety](https://learn.microsoft.com/en-us/azure/ai-services/content-safety/) Azure 替代产品
