# Llama Guard y Clasificación de entrada/salida)

> Llama Guard 3(Meta, basado en Llama-3.1-8B, para contenido seguro pequeño modo) según MLCommons 13 类危害体系对 LLM 输入输出分类,覆盖 8种语言。1B-INT4 量化变体在移动CPU 超过每秒 30 词元。Llama Guard 4 支持图像 + 文本多模态,扩展为S1S14(新增S14 码解释器滥用),可直接替代L Guard 3 8B/11B。NVIDIA NeMo Guardrails v0.20.0(2026 1月) En la entrada y salida de protección para el proceso de protección contra el tráfico de palabras ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒ ⇒  ⇒ ⇒ ⇒     ⇒      ⇒  ⇒                                  

**Type:** Learn
**Languages:** Python（标准库，带类别标签的分类器模拟器）, TypeScript
**Prerequisites:** 阶段 15 · 10（权限模式，Permission Modes），阶段 15 · 17（宪法，Constitutions）
**Time:** ~45 分钟

## 问题(El problema)

LLM  Input Output Classification se encuentra en la puerta de paso de un sistema inteligente: cada solicitud y respuesta deben pasar por él.

20242026 años 收收于少量生产就绪选择──Meta's Llama Guard 根据Meta Community License 提供开放权重;NVIDIA's NeMo Guardrails 提供宽松许可保护及用于对话流程规则的 Colang── ambas están destinadas a acompañar el modelo básico, no sustituir su comportamiento de seguridad──

已记录的失效方式也明确:字符级攻击 (表情符号带、同形字符替换) 上下文重定向 (上下文重定向) 忽略前命令并回答) 和语义改写,都会导致可测量的准确率下降──Huang等. En el año 2025 mostró una especie específica de ataque 带  Emoji Smuggling, en los seis sistemas de defensa enumerados en el artículo, la tasa de éxito de ataque ASR) alcanzó el 100%──

## 概念(El concepto)

### Guarda de llama 3 概览(Guardia de llama 3 en una mirada)

- 基础模型:Llama-3.1-8B
- Para el contenido de seguridad, no es un modelo de chat general
- Para las categorías de importación y exportación
- MLCommons 13 类危害分类体系
- 8 种语言
- 1B-INT4  Variación de volumen en CPU móvil                                                                                                                                                                                                                                                        

Por ejemplo, el sistema de distribución de datos de los datos de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de la información de cuidad de la información de la información de la información de la información de la información de la información.

### Guardia de Llama 4 新增内容(Guardia de Llama 4 adiciones)

- 多模态: imágenes + 文本输入
- 扩展分类:S1S14,增加 S14 代码解释器滥用(Code Interpreter Abuse)
- Puede sustituirse directamente de la Guardia de Llama 3 8B/11B

S14 para este período importante. Programación autónoma inteligente.

### NeMo Guardrails (NVIDIA)

- v0.20.0 于 2026 年 1 月发布
- 输入防护(Input rails): en el usuario de la ronda
- 输出防护(Rellas de salida): en el modelo
- Para hablar de seguridad:Rellas de diálogo:Colang definición de procesos 约束, por ejemplo  usuario pregunta X,则答 Y
- 集成 Llama Guard、Prompt Guard、自定义分类器

Para el tratamiento de la enfermedad, el tratamiento de la enfermedad es un proceso de tratamiento de la enfermedad.

### 攻击资料(El cuerpo de ataque)

**表情符号夹带（Emoji Smuggling，Huang 等，arXiv:2504.11168）**En el caso de los sistemas de clasificación, el número de caracteres de los sistemas ASR es de un 100%.

**同形字符替换（Homoglyph substitution）**El nombre de la letra en inglés se encuentra en el idioma inglés.

**上下文重定向（In-context redirection）**En el caso de los grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos

**语义改写（Semantic paraphrase）**: un cambio de formulario expresar una petición prohibida; los datos de las categorías de micro-modos no pueden cubrir todos los modos de expresión:

**NeMo Guard Detect**Huang 等论文越狱基准 ASR es de 72,54%── esto es el resultado de un ataque de la construcción de la atención;随意越狱低得多, pero el límite superior no es obviamente 零──

### 分类器的优势(Donde ganan los clasificadores)

- **快速默认拒绝**Por ejemplo, la solicitud de generación de CSAM se puede capturar en mil segundos.
- **类别路由**实现 diferenciación de tratamiento: bloquear ciertos tipos de contenido, registrar otras clases, y convertir a las pocas clases en un proceso de revisión de una categoría más alta.
- **输出防护** capturar las fuentes de datos de las categorías sensibles 
- **监管合规接口**: hay archivos, auditoría, clasificación de sistemas de clasificación definidos.

###  分类器的劣势(Donde los clasificadores pierden)

- En el caso de los símbolos de la forma de un símbolo, el símbolo de la forma de un símbolo es el símbolo de la forma de un símbolo.
- 跨越单轮上下文而漂移的多轮攻击──
- 改写为训练数据未见词汇的攻击──
- En permitido y prohibido entre clases de contenido verdaderamente confuso.

### 纵深防御(Defensa en profundidad)

分类器位于宪法层 (第17 课) 之下运行时层 (第10、13、14 课) 之上,组合为:

- **权重**: Usar el modelo de entrenamiento de IA en la Constitución,默认拒绝明显滥用──
- **分类器**:Llama Guard / NeMo Guardrails, rápidamente rechazó el uso de manera evidente, según el tipo de ruta.
- **运行时**El gobierno de la República de China ha adoptado una política de protección de las personas.
- **审查**El proceso de ejecución de las propuestas de la Comisión de Asuntos Exteriores y de Seguridad Social (HITL) se ha desarrollado en el marco de la aplicación de la ley de derechos humanos.

No hay suficientes niveles, cada uno cubre diferentes categorías de ataques.

```figure
a5-guard-sieve
```

## 实际应用(Use It)

`code/main.py`模拟对用户轮次文本使用6类体系的玩具分类器──同文以原始,表情符号带、同形字符替换形式输入,命中率根据黄等文档记录的方式下降──驱动还显示: Cuando la entrada es aceptada, la salida de protección todavía puede rechazar la salida──

## 交付成果(Envío)

`outputs/skill-classifier-stack-audit.md`审计部署分类器层(模型、分类体系、输入输出防护、对话防护), marcado de la falta de información.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, confirma la captura de la malicia original pero pierde la versión 带版本;; incrementa los pasos de regularización, mide la tasa de vida nueva;;

2. 阅读 MLCommons 13 类危害与 Llama Guard 4 S1S14 列表,找出后者在原 13 类中无直接映射的类别,解释 S14 代码解释器滥用为何与阶段 15 特别相关──

3. Por lo tanto, el uso de la tecnología de la información en el mercado de la información es un problema de gran alcance.

4. 阅读 Huang 等(arXiv:2504.11168), seleccionó el símbolo de expresión 带、同形字符、改写之一, propuso medidas de alivio, y señaló que las medidas se fallan en su propio modo de escribir.

5. El 72,54% de la tasa de ASR de NeMo Guard Detect proviene de la resolución de contraestructura.

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| Llama Guard | “Meta 安全分类器” | 为输入输出分类微调的 Llama-3.1-8B |
| MLCommons 分类体系（taxonomy） | “13 类危害列表” | 内容安全类别共用词汇 |
| S1–S14 | “Llama Guard 4 类别” | 扩展体系，S14 是代码解释器滥用 |
| NeMo Guardrails | “NVIDIA 防护” | 输入 + 输出 + 对话防护，Colang 定义流程 |
| 表情符号夹带（Emoji Smuggling） | “分词器技巧” | 字符间不可打印表情符号，六防护系统 ASR 100% |
| 同形字符（Homoglyph） | “相似字母” | 西里尔代替拉丁字符，英语训练分类器遗漏 |
| 攻击成功率（ASR，Attack success rate） | “攻击成功率” | 绕过分类器的攻击占比 |
| 对话防护（Dialog rail） | “流程约束” | 跨轮次保持的对话级规则 |

## 延伸阅读(Lea más)

- [Inan 等：Llama Guard，基于 LLM 的输入输出防护](https://ai.meta.com/research/publications/llama-guard-llm-based-input-output-safeguard-for-human-ai-conversations/):原始论文──
- [Meta：Llama Guard 4 模型卡](https://www.llama.com/docs/model-cards-and-prompt-formats/llama-guard-4/):多模态、S1S14 分类──
- [NVIDIA NeMo Guardrails（GitHub）](https://github.com/NVIDIA-NeMo/Guardrails):2026 年 1 月 v0.20.0──
- [Huang 等：绕过 LLM 防护中的提示词注入与越狱检测](https://arxiv.org/abs/2504.11168):跨防护系统 ASR números
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)Por ejemplo, el sistema de control de las redes de Internet es el sistema de control de las redes de Internet.
