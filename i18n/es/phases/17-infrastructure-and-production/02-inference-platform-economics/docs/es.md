# 推理平台经济性(Inference Platform Economics):Fuerreros 、Juntos 、Baseto 、Modal 、Replicación 、Anyscale

> El mercado de ideas para el año 2026 no será más un simple alquiler de GPU  tiempo, sino dividido en chips de fabricación.$1/小时；$4B de la evaluación y de 10T + 词元处理量说明, en el modelo de escala impulsada.$300M 的 E 轮融资，估值 $5B。竞争定位很明确:Fireworks 优化延迟,Together 优化模型目录广度,Baseten 打磨企业级体验,Modal 优化 Python 原生开发者体验(Developer Experience,DX),Replicate 扩展多模态覆盖,Anyscale 优化分布式 Python。本课提供一个可以交给创始人的选矩阵──

**Type:** Learn
**Languages:** Python, TypeScript (标准库，单次调用经济性的简化比较器)
**Prerequisites:** 阶段 17 · 01（托管 LLM 平台，Managed LLM Platforms）、阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- Se trata de un sistema de distribución de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de datos de
- Explicación de por qué  según el valor API 定价会向服务引擎的成本曲线收, y no hacia el hardware cost曲线收──
- 計算至少三家服務商的實際單要求成本,并解释何時按分鐘计費 (baseten、 modal)比按字元计費划算──
- Para determinar el trabajo de carga seleccionar la plataforma de configuración:

## 问题背景 (El problema)

Ya ha evaluado la plataforma de administración de los servidores de nube de gran tamaño, y ha decidido que necesita ubicarse más especializado, más rápido.$/M 词元，Baseten 按 $/分钟, Modal 按 $/秒，Replicate 按 $/次预测──不建立工作负载模型,就无法直接比较──

Más problemático es que el modelo de negocio detrás de cada precio es diferente. Fireworks en GPU compartido en su propio motor de desarrollo FireAttention, el precio de la palabra refleja su curva de utilización. Baseten  provee Truss + GPU especial, según el minuto de cobro refleja la exclusiva de recursos.

Esta clase se desarrolla en seis plataformas, explicando en qué circunstancias cada una ha ganado.

## 核心概念 (El concepto)

### 三种细分市场(Los tres segmentos)

**定制芯片（Custom silicon）**:Groq(LPU)、Cerebras(WSE)、SambaNova(RDU)。 La velocidad de descifrado del mismo modelo suele ser de 5-10 veces mayor que la de la GPU 集群快 5-10 倍── por palabra precio más alto(2025年底 Groq 的Llama-70B 约为0.99$/M), pero en una situación de retraso sensible no hay rival.

**GPU 平台（GPU platforms）**:Baseten、Together、Fireworks、Modal、Anyscale──运行在NVIDIA GPU 上(2026年为H100、H200、B200),有时也使用 AMD──它们位于裸 GPU 租(RunPod、Lambda) 和超大规模云托管服务(Bedrock)之间──

**API 优先模型市场（API-first marketplaces）**:Replicate、DeepInfra、OpenRouter、Fal。 Catálogo amplio, según el pronóstico o según el segundo, enfatizar lo más rápido posible para completar la primera调用。

### Fuegos artificiales: optimización de la GPU de la latencia

- Utilizando el motor de FireAttention, la difusión en la configuración de igual efecto se retrasa hasta la cuarta parte de VLLM.
- 面向非交互工作负载批处理档位, el precio es de aproximadamente el 50% de la carga de servidor
- 微调模型与基础模型采用相同服务费率,相比为LoRA加价的服务商,这是实质差异──
- 2026 años medio: precio de alquiler por GPU por demanda desde el 1 de mayo de 2026 años aumentando $1/hora, uso a gran escala se puede negociar precio de la cantidad.
- 财务信号: Valoración de $4B, tratamiento diario de 10T+ 词元。

### Juntos: 优化覆盖广度 (Juntos  amplitud optimizada)

-  proporcionar 200+ modelos, incluyendo los modelos de código abierto conectados en los días siguientes a la publicación de la versión anterior.
- Igual LLM 模型比 Replicate 便宜 50-70%; su AI Native Cloud定位重量与目录广度──
-  a través de la misma API  proporcionar recomendaciones 

### Baseten:打磨企业级体验(Baseten  empresa-polonizado-optimizado)

- Truss 框架: con la misma configuración de la clave y servicio en el modelo de limón de envases.
- GPU desde T4                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          
-  proporcionar SOC 2 Tipo II, poseer HIPAA , capacidad de trabajo, es una opción común de la tecnología financiera y la medicina.
- 估值   evaluación $5B，于 2026 年 1 月完成 E 轮融资（来自 CapitalG、IVP、NVIDIA 的 $300M) ⋅

### Modal:优化 Python 原生体验(Modal  Python nativo-optimizado)

- Utilice Python para implementar infraestructura como código.`@modal.function(gpu="A100")`装饰器,即可用一条命令部署── también conocido como "el orden de la instalación".
- 按秒计费──预热后冷启动为 2-4s,小模型低于1s──
- Desde el año 2025$1.1B 估值完成 $En la encuesta independiente, los desarrolladores experimentaron el mayor puntaje.

### Replicación:多模态覆盖广度 (replicación  amplitud multimodal)

- 按预测计费, es la plataforma predeterminada del modelo de imágenes, vídeos y sonidos.
-  Disponer de un ecosistema integrado, incluyendo Zapier、Vercel y CMS 插件──
- LLM Cada palabra de la tasa de interés es menos competitiva, pero tiene más modalidades de ventaja.

### En cualquier escala: Ray 原生 ((Anyscale  Ray-native)

- Basado en la construcción de Ray, RayTurbo es un motor de investigación especializado de cualquier escala, con vLLM  competencia.
- Lo más adecuado para la carga de trabajo de Python distribuida, de la cual la hipótesis es sólo un punto en un gráfico de cálculo más grande.
- 提供托管 Ray 集群, con Ray AIR 和 Ray Serve 紧密集成──

### 按词元与按分钟: respectivos何时胜出(Por token versus por minuto  cuando cada uno gana)

工作负载对延迟不敏感且流量突发时,按元计费合理,因为只为实际使用费费. 工作负载对延迟不敏感且流量突发时,按元计费合理,因为只为实际使用费.

粗略规则是: GPU 专用持续利用率超过约30% 时,按分钟计费(Baseten、Modal)开始比按词元计费(Fireworks、Together)划算──低于这个水平,按词元更好,因为不用为空付费──

### El motor de desarrollo es el verdadero foso.

位于 vLLM y SGLang 之上的各平台都声称拥有自发研发引擎,例如 FireAttention、RayTurbo 和 Baseten 推理──这些说法带有营销彩色──更诚实表述是:vLLM + SGLang 约占开源推理的80%;而平台层的差异主要在DX、成本归因和SLA──

### 应记住的数值 (Números que debes recordar)

- Fuegos artificiales GPU 租价格自 2026 年 5 月 1 日起起提高 $1/小时──
- Fuegos artificiales 宣称:等效配置下延迟降至 vLLM 的四分之一──
- Juntos de LLM 价格比复制低 50-70%──
- Baseten 估值 $5B（2026 年 1 月 E 轮，融资 $300M) ⋅
- El capital 估值 $1.1B 2025年 B 轮) 
- ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞

```figure
cost-per-token
```

## 实际应用(Use It)

`code/main.py`Basado en la carga de trabajo de sintesis, el modelo de precios transfronterizos comparado con seis proveedores, el informe de costos diarios en dólares y el costo real por millón de dólares en dólares.

## 交付成果(Envío)

本课产 出  `outputs/skill-inference-platform-picker.md` Basado en la carga de trabajo  SLA y presupuesto, seleccionar la plataforma principal de evaluación, y indicar la siguiente mejor opción 

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`◊ en un bloque H100 上运行 70B 模型时, el índice de utilización continua alcanza cuánto, Baseten(按分钟)比烟花(按词元)划算?
2. 产品提供图像生成、聊天和语音转文字──为每种模态选择平台,并说明其统一的网关模式──
3. Fuegos artificiales para el modelo principal 价格 $1/小时──如果40% 流量迁移到批处理档位 ((五折),建立混合成本影响模型──
4. ¿Cuál es la plataforma más exitosa en FinOps?
5. Comparar Llama 3.1 70B en Fuegos artificiales 无服务器、Together 按需、Baseten 专用和复制 API 上每1000次预测的成本──每天10次预测时谁最便宜?每天10,000次呢?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 定制芯片（Custom silicon） | “非 GPU 芯片” | Groq LPU、Cerebras WSE、SambaNova RDU，针对解码优化 |
| FireAttention | “Fireworks 引擎” | 自研注意力内核，宣传延迟降至 vLLM 的四分之一 |
| Truss | “Baseten 的格式” | 模型封装清单，包含依赖、密钥和服务配置 |
| 按词元（Per-token） | “API 定价” | 按消耗词元收费，不为空闲付费 |
| 按分钟（Per-minute） | “专用资源定价” | 按 GPU 的实际占用时长收费，高利用率时占优 |
| 按预测（Per-prediction） | “Replicate 定价” | 按模型调用收费，常见于图像和视频 |
| RayTurbo | “Anyscale 引擎” | Ray 上的专有推理引擎，在 Ray 集群上与 vLLM 竞争 |
| 批处理档位（Batch tier） | “五折” | 低费率的非交互队列，常见于 Fireworks 和 OpenAI |
| 微调模型按基础费率计费（Fine-tuned at base rate） | “Fireworks LoRA” | LoRA 请求按基础模型费率收费，是差异化能力 |

## 延伸阅读(Lea más)

- [Fireworks 定价](https://fireworks.ai/pricing)El precio de la compra es de un precio de venta.
- [Baseten 定价](https://www.baseten.co/pricing/)Por ejemplo, el número de empresas en el sector de la energía, el número de empresas en el sector de la energía, el número de empresas en el sector de la energía, el número de empresas en el sector de la energía, el número de empresas en el sector de la energía, el número de empresas en el sector de la energía, el número de empresas en el sector de la energía, el número de empresas en el sector de la energía, el número de empresas en el sector de la energía, el número de empresas en el sector de la energía, el número de empresas en el sector de la energía, el número de empresas en el sector de la energía, el número de empresas en el sector de la energía, el número de las empresas en el sector de la energía, el número de las empresas en el sector de la energía, el número de las empresas y el número de las empresas en el sector de la energía, el número de las empresas en el sector de la energía, el número de las empresas en el sector de la industria, el número de las empresas en el sector de la industria, el número de las empresas y el número de las empresas en el sector de la industria.
- [Modal 定价](https://modal.com/pricing):GPU 秒级费率与免费档位──
- [Together AI 定价](https://www.together.ai/pricing)El modelo de los precios de los productos de la industria de la producción de productos de la industria de la producción de productos de la industria de la producción de productos de la industria de la producción de la industria de la producción de productos de la industria de la producción de la industria de la producción de la producción de productos de la industria de la producción de la industria de la producción de la industria de la producción de la industria de la producción de la industria de la producción de la industria de la industria de la producción de la industria de la industria de la industria de la producción.
- [Anyscale 定价](https://www.anyscale.com/pricing)RayTurbo y el precio de RayTubes.
- [Northflank：Fireworks AI 替代方案](https://northflank.com/blog/7-best-fireworks-ai-alternatives-for-inference): Comparar evaluación
- [Infrabase：2026 年 AI 推理 API 服务商](https://infrabase.ai/blog/ai-inference-api-providers-compared)El servicio de la empresa.
