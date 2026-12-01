# 托管 LLM 平台(Managed LLM Platforms):Bedrock、Vertex AI、Azure OpenAI

> Os três fornecedores de serviços em nuvem super-grande escala (Hyperscaler) adotaram três estratégias. A AWS Bedrock é um mercado de modelos, através da mesma API. Fornece Claude、Llama、Titan、Stability 和 Cohere. Azure OpenAI através da cooperação exclusiva com a OpenAI, bem como fornece unidades de pronúncia e tração de capacidade especializada.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，成本与延迟的简化比较器)
**Prerequisites:** 阶段 11（LLM 工程，LLM Engineering）、阶段 13（工具与协议，Tools & Protocols）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- Explicar três estratégias de plataforma (model market, exclusive cooperation, Gemini  priority), e adaptar-se a cada estratégia para o uso de produtos.
- Explicar o que a unidade de pronótipo de pronótipo do Azure OpenAI (PTU) traz, e por que, em 405B, a demora de teste de Bedrock é normalmente de cerca de 25 ms.
- 绘制各平台的FinOps 归因能力图:Bedrock Application Inference Profiles、Vertex Cada equipa um projeto、Azure 作用域加PTU 预留──
- Escrever uma estratégia de pelo menos dois fornecedores de serviços, explicando por que em 2026 um único fornecedor pagará um preço elevado.

## 问题背景 (O problema)

Você escolheu o seu produto para o Claude 3.7 Sonnet, agora precisa de fornecer um serviço de sugestão. Você pode usar diretamente a API Anthropic, também pode usar a API AWS Bedrock ou a rede.

Mais profundo problema é o catálogo de modelos. Se o mesmo produto precisar de Claude、Llama 和 Gemini, não poderá comprar todos os modelos da mesma loja, a menos que esta entrada simultaneamente integre Bedrock、Vertex e Azure OpenAI.

Esta categoria inclui três tipos de apostas, bem como diferença de atraso, diferença e risco de bloqueio de fornecedores.

## 核心概念 (O conceito)

### 三种策略 (Três estratégias)

**AWS Bedrock**É um modelo de mercado, fornecendo Claude(Antropic)、Llama(Meta)、Titan(AWS 第一方)、Stability(图像)、Cohere(嵌入)、Mistral, bem como imagens e emplacamentos.

**Azure OpenAI**Adoptando estratégias de cooperação únicas. Você pode usar GPT-4 / 4o / 5 / o-série do Azure Data Center, DALL·E、Whisper, bem como o modelo do OpenAI 微调(Fine-tuning) Azure OpenAI Service目录不包含非OpenAI 模型; estes modelos pertencem a produtos independentes da Azure AI Foundry。

**Vertex AI**Para colocar Gemini em primeiro lugar, outros modelos em segundo lugar. Ele fornece Gemini 1.5 / 2.0 / 2.5 Flash 和 Pro, bem como o terceiro modelo Catálogo Model Garden.

### 规模化部署的延迟差距 (Disacordar a diferença de atraso na escala)

Análise Artificial continuar a realizar testes de base ∼ em Llama 3.1 405B ∼ em implementação,Azure utiliza o primeiro termo de PTU ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ 

Compartilhar capacidade por demanda irá competir com todos os outros clientes, capacidade especial não vai. Se o produto serviço acordo de nível de serviço acordo, SLA) exigir P99 de TTFT < 100 ms, você quer comprar Azure PTU ou Bedrock Provisioned Throughput, quer aceitar em conformidade em capacidade baixo.

### 预配吞吐量的经济性 (economia da produção de energia)

O Azure PTU é um bloco de cálculo pré-reservado. Para a carga de trabalho previsível, a maior economia é de cerca de 70% em relação ao modelo de demanda por carga.

Bedrock Provisioned Throughput  preço por hora $21-$50, depende do modelo e da região.

Vertex  segundo Gemini SKU  venda de capacidade de pré-aposição, preço determinado com o modelo e mudança regional, divulgação pública menor

### FinOps 能力: verdadeira diferença

**Bedrock Application Inference Profiles** forneceu o modo de atribuição mais direto do mercado de modelos  para um arquivo de configuração `team`- Não.`product`- Não.`feature`O CloudWatch pode ser dividido em custos por arquivo, sem necessidade de processamento posterior.

**Vertex**O método de atribuição é para cada equipe um projeto, e para todos os recursos adicionar etiquetas. Você vai construir um grupo para GCP  projeto, para cada recurso marcar, reutilizar BigQuery Billing Export + DataStudio 汇总.

**Azure**Dependendo da subscrição ou do grupo de recursos, o PTU  reserva-se como um objeto de custo de primeira classe.

总体模式是:Bedrock 原生能力最直接,Vertex 借借助 BigQuery 最灵活;Azure Se não houver pontos de enterro, o custo é mais opaco¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

### 供应商锁定是 2026 年的风险(Lock-in é o risco de 2026)

Quando um modelo ocupa o domínio, o compromisso de usar apenas um servidor de nuvem não tem grandes dificuldades. Em 2026, o modelo da frente está mudando todos os meses: este trimestre é Claude 3.7, o próximo trimestre é Gemini 2.5, o próximo trimestre é GPT-5.

O modelo de adoção da equipe prática é: produto chave LLM 调用至少接入两服务商──常见组合是Bedrock加Azure OpenAI:一家提供Claude,另一家提供GPT,通过同一网关进行故障转移──网关会选择最优路由,因此成本增幅可以忽视; mas durante o período de falência, por exemplo, o Azure OpenAI 事故和AWS us-east-1 中断, seus benefícios de disponibilidade são decisivos.

### Número de empresas em risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco de risco

Bedrock: a maioria das regiões fornece BAA、VPC 端点和防护机制 (Guardrails), é uma das opções comuns na área da tecnologia financeira.
Azure OpenAI: fornece HIPAA, SOC 2, ISO 27001 e EU dados de residência, é uma escolha padrão das empresas reguladas.
Vertex: fornece HIPAA, GDPR, data residence de acordo com a região, bem como o sistema de conformidade do Google Cloud.

O que é diferente é a estratégia de retenção de dados, o modo de tratamento de registros, bem como a monitorização de abuso (monitorização de abuso) de se o seu tráfego está sendo lido.

### 应记住的数值 (números que você deve lembrar)

- O Azure OpenAI em comparação com a implementação do Llama 3.1 405B, o TFT média é de cerca de 50 ms (utilizando PTU) ⋅
- TTFT de padrão de cama 按需模式
- Capa de cama Provisão de transmissão: 每单位 $21-$50/小时──
- PTU de Azure  PTU de Azure  PTU de Azure  PTU de Azure  PTU de Azure  PTU de Azure  PTU de Azure  PTU  PTU de Azure  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  PTU  P PTU  P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P P
- Alta utilização de PTU em relação ao modelo de demanda, mais 70% de economia

```figure
i4-platform-lanes
```

## 实际应用(Use It)

`code/main.py`Em comparação com três plataformas, a construção por demanda e a economia da PTU, a precisão da taxa de variação e da atribuição de custos, a execução, a análise de PTU em que condições é planejada e a cobertura do mercado do modelo, quando a diferença entre as TTFT é mais importante,

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-managed-platform-picker.md` Introdução de imagens de trabalho, incluindo modelos necessários  TTFT SLA  volume diário de consumo e requisitos de conformidade, que irá recomendar a plataforma principal  plataforma de reserva, bem como o esquema de finalização 

## 练习(Exercícios)

1. 运行 `code/main.py` Para o modelo de classe 70B, a taxa de utilização contínua alcançada em quanto tempo a PTU de Azure é mais fácil do que o modelo de demanda?
2. 产品需要Claude 3.7 Sonnet 和 GPT-4o。设计双服务商部署:各模型部署到哪个云服务商,前端使用什么网关,故障转移策略是什么?
3. Um cliente médico regulado requer BAA, dados de estadia nos EUA, bem como P99 TTFT de menos de 100ms.
4. Você encontrou que esta semana o Bedrock 账单增至4倍,而流量没有变化──没有使用应用推理资料 时,如何找到原因?
5. 阅读Antropic API 和 Bedrock 定价页面──对于每月100M 词元的Claude 工作负载,直接Antropic API、Bedrock 按需模式和Bedrock Provisioned Throughput 哪个更便宜?

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [AWS Bedrock 定价](https://aws.amazon.com/bedrock/pricing/)O preço de produção é de aproximadamente R$ 5 milhões.
- [Azure OpenAI Service 定价](https://azure.microsoft.com/en-us/pricing/details/azure-openai/)O PTU 经济性及费率表
- [Vertex AI 生成式 AI 定价](https://cloud.google.com/vertex-ai/generative-ai/pricing):Gemini 档位及 Model Garden 附加费用──
- [Artificial Analysis LLM 排行榜](https://artificialanalysis.ai/)• A transição de um sistema de gestão de dados para o desenvolvimento de um sistema de gestão de dados e de dados.
- [The AI Journal：AWS Bedrock 与 Azure OpenAI 的 2026 年 CTO 指南](https://theaijournal.co/2026/03/aws-bedrock-vs-azure-openai/)• estrutura de decisão empresarial.
- [Finout：Bedrock、Vertex 与 Azure 的 FinOps 对比](https://www.finout.io/blog/bedrock-vs.-vertex-vs.-azure-cognitive-a-finops-comparison-for-ai-spend)O mecanismo de atribuição de custos:
