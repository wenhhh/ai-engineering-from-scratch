# 推理平台经济性(Inference Platform Economics):Fireworks、Together、Baseten、Modal、Replicate、Anyscale

> O mercado de cálculo de 2026 não é apenas o tempo de aluguel de GPUs, mas se divide em chips customizados.$1/小时；$4B de avaliação e 10T + diários 词元处理量说明,以规模驱动的模式行通──Baseten 于 2026 年 1 月完成 $300M 的 E 轮融资，估值 $5B──竞争定位很明确:Fireworks 优化延迟,Together 优化模型目录广度,Baseten 打磨企业级体验,Modal 优化 Python 原生开发者体验(Developer Experience,DX),Replicate 扩展多模态覆盖,Anyscale 优化分布式 Python──本课提供一个可以交给创始人的选矩阵──

**Type:** Learn
**Languages:** Python, TypeScript (标准库，单次调用经济性的简化比较器)
**Prerequisites:** 阶段 17 · 01（托管 LLM 平台，Managed LLM Platforms）、阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- O que é o problema é que o sistema de distribuição de dados é um sistema de distribuição de dados.
- Explicação de por que a API fixa os preços para a curva de custo do motor de serviço, em vez de para a curva de custo do hardware.
- 計算至少三家服務商的实际单要求成本,并解释何时按分钟计费 (Basen、Modal)比按词元计费划算──
- Para determinar o trabalho de carga escolher a plataforma padrão adequada:

## 问题背景 (O problema)

Você já avaliou a plataforma de gestão de um servidor de nuvem de grande escala, decidiu que precisa de se posicionar mais especializado, mais rápido.$/M 词元，Baseten 按 $- Não, não.$/秒，Replicate 按 $/次预测── Não construir um modelo de trabalho, não pode ser comparado diretamente──

O problema é que o modelo de negócio de cada consolação também é diferente. Fireworks em GPU compartilhada opera em seu próprio motor de desenvolvimento. FireAttention, o custo de palavras reflete sua curva de utilização. Baseten fornece Truss + GPU especial, por minuto e por custo reflete a exclusividade de recursos. Modal é uma verdadeira plataforma Python.

Esta aula tem seis plataformas, que explicam em que situação cada uma venceu.

## 核心概念 (O conceito)

### 三种细分市场(Os três segmentos)

**定制芯片（Custom silicon）**A velocidade de decodificação do mesmo modelo é geralmente 5-10 vezes maior do que a GPU 集群快 5-10 倍── por palavra preço mais alto(2025 ano fundo Groq de Llama-70B 约为0.99 $/M), mas em cenários de atraso sensível não há igual.

**GPU 平台（GPU platforms）**Os dados são de acordo com o site de dados da NVIDIA.

**API 优先模型市场（API-first marketplaces）**Reprodução, DeepInfra, OpenRouter, Fall, Catálogo amplo, segundo previsão ou segundo pagamento, enfatizando o mais rápido possível a primeira utilização.

### Fireworks:优化延迟的 GPU 平台(Fireworks  plataforma de GPU optimizada para latência)

- Utilizando o seu próprio FireAttention  engine, propaganda em igual eficácia configuração
- 面向非交互工作负载批处理档位, preço cerca de 50% do arquivado de servidor
- O modelo de micro-modular e o modelo de base adotam a mesma taxa de serviço, em comparação com os servidores que aumentam o preço do LoRA, que é uma diferença de substância.
- 2026 ano: preço de aluguel de GPU por demanda a partir de 1o de maio de 2026 ano aumentou $1/hora, volume de uso em grande escala pode ser negociado preço de lote.
- 财务信号: Valor estimado em US$ 4B, tratamento diário de 10T+ 词元──

### Juntos:优化覆盖广度(Juntos  amplitude-optimizado)

-  fornecer 200+ modelos, incluindo modelos de código aberto conectados em poucos dias de publicação no jogo anterior
- O modelo de LLM é similar ao modelo de Replicação, que é barato de 50% a 70%; a sua localização na nuvem nativa da IA tem uma grande dimensão e um grande número de catálogos.
-  através da mesma API  fornecer recomendações 

### Baseten:打磨企业级体验(Baseten  empresa-polonês-otimizado)

- Truss  framework: usando a mesma configuração de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código
- A GPU de T4  coberta a B200, por minuto, e fornece medidas de alívio do início do frio razoáveis.
- 提供SOC 2 Type II, possui capacidade de HIPAA, é uma escolha comum das finanças, tecnologia e saúde.
- 估值 $5B，于 2026 年 1 月完成 E 轮融资（来自 CapitalG、IVP、NVIDIA 的 $300M) ⋅

### Modal:优化 Python 原生体验(Modal  Python nativo-otimizado)

- Utilize pure Python 实现基础设施即代码(Infraestrutura como código)`@modal.function(gpu="A100")`O equipamento de decoração é utilizado para a execução de ordens.
- 按秒计费──预热后冷启动为 2-4s,小模型低于1s──
- 2025$1.1B 估值完成 $O desenvolvimento de um sistema de financiamento de capital de 87 milhões de euros foi o mais avançado.

### Replicação:多模态覆盖广度 (replicação  largura multimodal)

- 按预测计费, é a plataforma padrão do modelo de imagem, vídeo e áudio.
- Têm um ecossistema integrado, incluindo Zapier、Vercel 和 CMS 插件──
- LLM Cada palavra taxa de taxa competitividade é mais fraca, mas vários modelos de classes ocupam a sua vantagem.

### Anyscale:Ray 原生 ((Anyscale  Ray-native)

- Baseado na construção de Ray, RayTurbo é um motor de pesquisa especializado em qualquer escala, com competência vLLM.
- É o melhor para o Python 工作负载 distribuído, sendo que o teor é apenas um ponto do gráfico de cálculo maior.
- 提供托管 Ray 集群,与 Ray AIR 和 Ray Serve 紧密集成──

### 按词元与按分钟: cada um deles何时胜出(Per-token versus per-minute  quando cada um ganha)

工作负荷对延迟不敏感且流量突发时,按元计费合理,因为只为实际使用费费. 工作负荷对延迟不敏感且流量突发时,按元计费合理,因为只为实际使用费. 工作负荷对延迟不敏感且流量突发时,按元计费合理,因为只为实际使用费. 工作负荷对延迟不敏感且流量突发时,按元计费合理,因为只为实际使用费. 工作负荷对实际使用费率高且可预测时,按分钟计费合理; 当 GPU 接近满载时,成本就能低于按元计费.

粗略规则是: GPUs 持续利用率超过约30% 时,按分钟计费 (按分钟计费) Baseten、Modal) 开始比按词元计费 (按词元计费) Fireworks、Together) 划算──低于这个水平,按词元更好,因为不用为空付费──

### O motor próprio é o verdadeiro fosso)

As plataformas de desenvolvimento de vLLM e SGLang são as que afirmam ter um motor de desenvolvimento próprio, como FireAttention, RayTurbo e Baseten.

### 应记住的数值 (números que você deve lembrar)

- Fireworks GPU 租价格自 2026 年 5 月 1 日起起提高 $1/小时──
- Fireworks 宣称:等效配置下延迟降至 vLLM 的四分之一──
- Juntos de LLM 价格比 Replicate 低 50-70%──
- Baseten 估值 $5B（2026 年 1 月 E 轮，融资 $300M) ⋅
- Modal  estimativa de US$ 1,1B 2025 轮 B 轮) 
- A taxa de utilização contínua excede cerca de 30% quando, por minuto, a taxa de utilização é superior a 30% de cada ano.

```figure
cost-per-token
```

## 实际应用(Use It)

`code/main.py`Baseado em carga de trabalho sintética, modelo de preços transversais comparado com seis servidores, relatar custo diário em dólares e custo real em dólares por milhão de dólares.

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-inference-platform-picker.md` Basear-se em um trabalho sobrecarga de trabalho  SLA 和预算, escolher a principal plataforma de avaliação, e indicar a seguinte opção 

## 练习(Exercícios)

1. 运行 `code/main.py`◊ Em um bloco H100 上运行 70B 模型时,持续利用率达到多少,Baseten(按分钟)比烟火(按词元)划算?自行推导交点,与经验规则比较──
2. 产品提供图像生成、聊天和语音转文字──为每种模态选择平台,并说明其统一的网关模式──
3. Fireworks para o principal modelo 价格 $1/小时──如果40% 流量迁移到批处理档位 ((五折),建立混合成本影响模型──
4. O que é que é o melhor para os clientes de TI?
5. Comparar Llama 3.1 70B em Fireworks 无服务器、Together 按需、Baseten 专用和复制 API 上每1000次预测的成本──每天10次预测时谁最便宜?每天10,000次呢?

## 关键术语(Condimentos-chave)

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

## 延伸阅读(Ler mais)

- [Fireworks 定价](https://fireworks.ai/pricing)O que é o "preço de um produto"?
- [Baseten 定价](https://www.baseten.co/pricing/)O que é o "preço de um negócio"?
- [Modal 定价](https://modal.com/pricing): GPU 秒级费率与免费档位──
- [Together AI 定价](https://www.together.ai/pricing)Modelo: Catálogo e taxa de valores
- [Anyscale 定价](https://www.anyscale.com/pricing)O RayTurbo e o Ray de Tóquio
- [Northflank：Fireworks AI 替代方案](https://northflank.com/blog/7-best-fireworks-ai-alternatives-for-inference)Comparar avaliações:
- [Infrabase：2026 年 AI 推理 API 服务商](https://infrabase.ai/blog/ai-inference-api-providers-compared)Serviço de Empresa:
