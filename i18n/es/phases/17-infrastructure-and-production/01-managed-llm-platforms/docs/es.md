# 托管 LLM 平台(Plataformas de LLM administradas):Bedrock、Vertex AI、Azure OpenAI

> Tres grandes empresas de servicios de nube de supermascotas ((Hyperscaler) adoptan tres estrategias. AWS Bedrock es un mercado de modelos, a través de la misma API, que proporciona Claude、Llama、Titan、Stability 和 Cohere. Azure OpenAI 通过OpenAI's exclusiva cooperación, así como a través de la oferta de unidades de capacidad de pronóstico y de throughput de unidad de producción específica.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，成本与延迟的简化比较器)
**Prerequisites:** 阶段 11（LLM 工程，LLM Engineering）、阶段 13（工具与协议，Tools & Protocols）
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- Explicar tres estrategias de plataforma (model market, exclusive cooperation, Gemini  priority), y adaptarlas a cada estrategia para el uso de productos.
- Explicar qué trae la unidad de pronóstico de pronóstico de Azure OpenAI (PTU) y por qué, en 405B, el retraso de la prueba de Bedrock suele ser de aproximadamente 25 ms.
- 绘制各平台的FinOps 归因能力图:Bedrock Application Inference Profiles、Vertex Cada equipo un proyecto、Azure 作用域加PTU 预留──
- Escribirá una estrategia de al menos dos proveedores de servicios, explicando por qué en 2026 un solo proveedor pagará un precio alto.

## 问题背景 (El problema)

Usted ha elegido para su producto Claude 3.7 Sonnet, ahora necesita proporcionar un servicio de recomendación. Puede utilizar directamente la API Anthropic, también puede utilizarla a través de AWS Bedrock o Net关调用.

Más profundo problema es el catálogo de modelos. Si el mismo producto necesita a Claude、Llama 和 Gemini, no se puede comprar todos los modelos desde la misma parte, a menos que esta entrada integre a la vez Bedrock、Vertex y Azure OpenAI.

Esta clase se basa en las tres opciones, así como en las diferencias de retraso, las diferencias y los riesgos de bloqueo de los proveedores.

## 核心概念 (El concepto)

### 三种策略 (Tres estrategias)

**AWS Bedrock**Es un modelo de mercado, proporcionando Claude(Antropic)、Llama(Meta)、Titan(AWS 第一方)、Estabilidad(图像)、Cohere(嵌入)、Mistral, así como imágenes y 嵌入子目录──comúnen una API、 un conjunto de IAM y un CloudWatch 导出入口──Bedrock's judgment is:客户需要选择空间,胜过依赖某模型──

**Azure OpenAI**Encuentra un estrategia de cooperación única. Puede utilizar la serie GPT-4/4o/5o/o de Azure Data Center DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter DATACenter 

**Vertex AI**La versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de la versión de

### 规模化部署的延迟差距 (la brecha de latencia en la escala)

Análisis Artificial continuar a realizar pruebas de base ∼ en la implementación de Llama 3.1 405B de igual efecto, Azure utiliza PTU ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼

El acuerdo de nivel de servicio (SLA) requiere un TTFT de P99 < 100 ms, si usted compra una PTU Azure o un Bedrock Provisioned Throughput, o acepta un movimiento bajo la capacidad de acuerdo.

### 预配吞吐量的经济性 (economía del rendimiento proporcionado)

Azure PTU es un bloque de cálculo de pre-reservación. Para la carga de trabajo predecible, el mayor ahorro se puede realizar en un 70% en comparación con el modelo de demanda por carga.

Bedrock Provisioned Throughput  precio por hora $21-$50, depende del modelo y la región. El método de cálculo es similar, el punto de pérdida equilibra aproximadamente la mitad de la tasa de utilización del valor máximo, requiere el promedio de uso mensual.

Vertex  según Gemini SKU  Venta de capacidad de preposición, precio determinado con el modelo y la variación de la región, public disclosure menor。

### FinOps 能力: verdadera diferenciación de la superficie de FinOps  el diferenciador real)

**Bedrock Application Inference Profiles** proporcionó el modo de atribución más directo en el mercado de modelos  para un archivo de configuración `team`¿Qué es esto?`product`¿Qué es esto?`feature`标签, que todos los modelos de la red de la nube se utilizan a través de este archivo; CloudWatch se puede separar según el archivo costo, sin necesidad de posterior tratamiento.

**Vertex**El método de atribución es que cada equipo de un proyecto, y para todos los recursos añadir etiquetas.

**Azure**Dependiendo de la suscripción o el rango de trabajo del grupo de recursos, se etiquetará PTU como un objeto de coste primario.

总体模式是:Bedrock 原生能力最直接,Vertex 借借助 BigQuery 最灵活;Azure Si no hay puntos enterrados, el costo es más opaco¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

### 供应商锁定是 2026 年的风险(Lock-in es el riesgo de 2026)

Cuando un modelo ocupa el dominio, el compromiso de usar solo un servidor en la nube no tiene ningún inconveniente. En 2026, el modelo de vanguardia cada mes está cambiando: este trimestre es Claude 3.7, el siguiente trimestre es Gemini 2.5, el siguiente trimestre es GPT-5.

El modelo de adopción de la práctica del equipo es: producto clave LLM 调用至少接入两服务商──常见组合是Bedrock加Azure OpenAI:一家提供Claude,另一家提供GPT,通过同一网关进行故障转移──网关会选择最优路由,因此成本增幅可以忽视; pero durante el período de故障, por ejemplo, el accidente de Azure OpenAI de enero de 2025 y la interrupción de AWS us-east-1, sus beneficios de disponibilidad tienen un significado decisivo──

### Número de empresas reguladas (incluidas las empresas reguladas)

Bedrock: la mayoría de las regiones ofrecen BAA, VPC y mecanismos de protección, es una opción común en las finanzas y las tecnologías.
Azure OpenAI: proporciona HIPAA, SOC 2, ISO 27001 y la UE datos de residencia, es una opción preferida de las empresas reguladas.
Vertex: proporciona HIPAA, GDPR, y los sistemas de reglamentación de Google Cloud.

Los datos de los clientes pueden ser utilizados para la información de los usuarios, así como para la información de los usuarios.

### 应记住的数值 (Números que debes recordar)

- Azure OpenAI en la implementación de Llama 3.1 405B, el TFT medio es de aproximadamente 50 ms (utilizando PTU)
- El TTFT medio de la modalidad de Bedrock 按需模式 es de unos 75 ms.
- Capacidad de alimentación de cama: cada unidad $21-$50/小时──
- PTU de Azure  PTU de Azure  PTU de Azure  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU   PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P
- Altanas de utilización en PTU en comparación con el modelo de demanda más ahorro del 70%

```figure
i4-platform-lanes
```

## 实际应用(Use It)

`code/main.py`En la comparación de las tres plataformas en la carga de trabajo de la composición, la construcción por demanda y la economía de la PTU, la precisión de la volatilidad y la atribución de costos de la TTFT, la ejecución de la misma, la planificación de la PTU en qué casos, así como la extensión de la cobertura del mercado del modelo, cuándo la diferencia entre los TTFT es más importante que la de la PTU,

## 交付成果(Envío)

本课产 出  `outputs/skill-managed-platform-picker.md` Inserir imágenes de trabajo y carga, incluyendo los modelos necesarios, la SLA TTFT, la cantidad diaria de uso y los requisitos de la normativa, que se recomendarán a la plataforma principal, la plataforma de reserva y el esquema de finalización de los proyectos.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` Para los modelos de clase 70B, la tasa de utilización continua alcanza cuánto tiempo Azure PTU es más barato que el modelo de demanda?
2. 产品需要Claude 3.7 Sonnet 和 GPT-4o。设计双服务商部署:各模型部署到哪家云服务商,前端使用什么网关,故障转移策略是什么?
3. Un cliente médico regulado requiere BAA, datos de estadía en Estados Unidos-Oriente, así como P99 TTFT de menos de 100 ms.
4. Usted encontró que este mes Bedrock 账单增多到4倍,而流量没有变化──没有使用应用推理资料 时,如何找到原因?使用配置档案后需要多久?
5. 阅读Antropic API 和 Bedrock 定价页面──对于每月100M 词元的Claude 工作负载,直接Antropic API、Bedrock 按需模式和Bedrock Provisioned Throughput 哪个更便宜?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Bedrock | “AWS 的 LLM 服务” | 覆盖 Claude、Llama、Titan、Mistral、Cohere 的模型市场 |
| Azure OpenAI | “Azure 的 ChatGPT” | 在 Azure 数据中心提供专属 OpenAI 模型，附带企业级管控 |
| Vertex AI | “Google 的 LLM” | 以 Gemini 为先，并通过 Model Garden 提供第三方模型的平台 |
| 预配吞吐量单位（PTU） | “专用容量” | Provisioned Throughput Unit，预留推理 GPU，按小时计费 |
| Application Inference Profile | “Bedrock 打标签” | 按产品记录成本和用量的带标签配置档案，由 CloudWatch 原生支持 |
| Model Garden | “Vertex 模型目录” | Vertex AI 的第三方模型区域，与 Gemini 分开 |
| 至少两家服务商（Two-provider minimum） | “LLM 冗余” | 每条关键 LLM 路径跨 ≥2 家超大规模云服务商运行的策略 |
| 业务伙伴协议（BAA） | “HIPAA 文书” | Business Associate Agreement，处理受保护健康信息（PHI）所必需，三家均提供 |
| 滥用监控（Abuse monitoring） | “日志监视器” | 服务商对提示词和输出执行安全扫描，企业客户可以退出 |

## 延伸阅读(Lea más)

- [AWS Bedrock 定价](https://aws.amazon.com/bedrock/pricing/): Autoridad de la tasa de producción y de la producción proporcionada 定价──
- [Azure OpenAI Service 定价](https://azure.microsoft.com/en-us/pricing/details/azure-openai/)La PTU 经济性及费率表
- [Vertex AI 生成式 AI 定价](https://cloud.google.com/vertex-ai/generative-ai/pricing): Gemini 档位及 Model Garden 附加费用──
- [Artificial Analysis LLM 排行榜](https://artificialanalysis.ai/)• la continuidad de la realización de la prueba de base de la demora y la capacidad de producción.
- [The AI Journal：AWS Bedrock 与 Azure OpenAI 的 2026 年 CTO 指南](https://theaijournal.co/2026/03/aws-bedrock-vs-azure-openai/)En el marco de la gestión de empresas, el sector de la inversión se ha desarrollado de manera más flexible.
- [Finout：Bedrock、Vertex 与 Azure 的 FinOps 对比](https://www.finout.io/blog/bedrock-vs.-vertex-vs.-azure-cognitive-a-finops-comparison-for-ai-spend)El mecanismo de atribución de costes:
