# AI 网关(AI Gateways):LiteLLM、Portkey、Kong AI Gateway、Bifrost

> O cenário do mercado para o ano de 2026 é o seguinte:**LiteLLM**É adotado por software open source licenciado pelo MIT, suporta mais de 100 fornecedores, compatibilidade com OpenAI, mas ocorre falha em cerca de 2000 RPS, o espaço de armazenamento em base aberta é de 8 GB, e ocorre falha de nível; mais adequado para Python ≠ menos de 500 RPS ∞ desenvolvimento e cenário original ∞**Portkey**定位为控制平面,提供防护、PII 脱敏、越狱检查和审计轨迹;2026 年 3 月 开源,延迟开销为 2040ms,生产档位为每月 $49。**Kong AI Gateway** 基于 Kong Gateway，Kong 自身在相同 12 个 CPU 上的基准表明，它比 Portkey 快 228%，比 LiteLLM 快 859%；价格为每模型每月 $100,Plus 档位最多支持 5模型; já em uso em empresas de Kong adequadas para a adoção.**Bifrost**(Maxim AI) Support configurável Retroactivation Automatic Retry,OpenAI  Retro 429 时可以回归人类.**Cloudflare / Vercel AI Gateway**O portkey e o Kong estão no meio da área, oferecendo simultaneamente um código aberto e um sistema de gestão opcional.

**Type:** Learn
**Languages:** Python（标准库，简化的网关路由模拟器）
**Prerequisites:** 阶段 17 · 01（托管 LLM 平台），阶段 17 · 16（模型路由）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- 列出七个网关核心功能:路由、回退、重试、限流、密钥、可观测性和防护──
- A rede de rede de rede de 2026 vai enfrentar a situação de LiteLLM, Portkey, Kong AI, Bifrost e suas limitações de escala e uso.
- 引用 Kong 基准:相比Portkey 快 228%,相比LiteLLM 快 859%,并解释为什么这对500 RPS 超级场景很重要──
- De acordo com os requisitos de data residence e o orçamento de transporte, é feita uma escolha entre auto-residência e auto-residência.

## 问题(O problema)

Seu produto é baseado em diferentes sistemas de verificação e verificação de diferentes fornecedores. Você quer realizar uma transferência de dados, por exemplo, em OpenAI.

Na aplicação, a implementação repetitiva dessas capacidades permitirá que cada serviço seja combinado com cada fornecedor.

## 概念(O conceito)

### 七项核心功能 (Sete características principais)

1. **提供商路由（provider routing）**O modelo de auto-administrador será colocado na mesma API.
2. **回退（fallback）**Quando você está a tentar, você pode tentar novamente.
3. **重试（retries）**O número de vezes que tentam fazer é limitado.
4. **限流（rate limits）**Por arrendamento, as chaves e o modelo limitam o tráfego.
5. **密钥引用（secret references）**A aplicação de um certificado de seguro de seguro não é necessária.
6. **可观测性（observability）**O que é o "Generation of the Internet"?
7. **防护（guardrails）**O que é que é o problema?

### LiteLLM:MIT 开源, usar Python(LiteLLM  MIT OSS, Python)

- 支持100多供应商,兼容 OpenAI,提供路由器配置、回归和基本可观测性──
- Em Kong 基准中, cerca de 2000 RPS 时出现故障;内存占占占用8 GB, contínuo load 时出现级联故障──
- O melhor para Python  aplicação                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        
- 费用: Open Source Edition $0;云端有免费档位──

### Portkey: controle plano de posicionamento

- Desde 2026 anos 3 de maio de 2021 em Apache 2.0 open source, fornecer protecção ▌PII 脱敏、越狱检测和审计轨迹──
- Cada pedido de atraso de venda é de 2040ms.
- Com retenção de dados e classificação de produção de SLA, são 49 dólares por mês.
- O melhor adaptado à necessidade de integração da indústria de proteção e de supervisão.

### Kong AI Gateway: face向规模化(Kong AI Gateway  o jogo de escala)

- Baseado no Kong Gateway, o último é um produto de API maduro, que utiliza lua + OpenResty.
- O Kong mostra que o seu próprio desempenho em 12 CPUs é de 228% em comparação com o Portkey, 859% em comparação com o LiteLLM.
- Preço: 100 dólares por modelo por mês, mais 5 modelos.
- O melhor para o grupo já que utiliza o Kong ≈ mais de 1000 RPS ≈ e disposto a pagar a compra de licença ⋅

### Bifrost ((Maxim AI)

- 支持自动重试和可配置退避──
- OpenAI 返回 429 时回归到人类, é um típico esquema de configuração.
- 较新商业产品──

### 托管边缘网关(Cloudflare AI Gateway / Vercel AI Gateway)

- - administrar, não necessitar de transporte, fornecer o teste de base e observação.
- O melhor adaptado para Cloudflare/Vercel é oferecer serviços de JavaScript  aplicativos
- A capacidade de protecção e de fluxo é limitada em comparação com a Kong/Portkey.

### Autolocação e gestão de serviços

Os dados permanecem em um determinado momento. Os serviços médicos e financeiros geralmente escolhem o sistema de gestão, como o LiteLLM, o Portkey ou o Kong. Os produtos de consumo geralmente escolhem o sistema de gestão, como o Cloudflare AI Gateway, ou o Portkey de um nível intermediário.

### 延迟预算 (orçamento de atrasos)

- LiteLLM: típico 515ms.
- Portkey: 2040ms.
- Kong: 38ms.
- Cloudflare/Vercel: 13ms, para benefício da implementação.

网关延迟直接叠加到首词元延迟(TTFT)。若 SLA 要求 TTFT P99 <100ms,选择 Kong 或 Cloudflare;若 P99 <500ms,则任一种都可以──

### 限流语义很重要 (Matéria de semântica de limite de taxa)

简单令牌桶(token-bucket) Aplica-se para tamanho médio.

### 网关、可观测性与路由可以组合(Gateway + observabilidade + routing compose)

阶段 17 · 13(可观测性) 、16(模型路由) и 19(网关) pertencem à mesma camada no ambiente de produção.

### 应记住的数字 (números que você deve lembrar)

- LiteLLM: cerca de 2000 RPS  quando ocorre falha, o seu volume de memória ocupa 8 GB.
- Portkey:开销 2040ms; desde 2026 年 3 月起使用Apache 2.0──
- Kong: Por Portkey 快 228%, por LiteLLM 快 859%
- Kong 定价: por modelo por mês $100,Plus 档位最多 5 个──
- Cloudflare/Vercel:

```figure
mx-gateway-fallback
```

## 动手使用(Use It)

`code/main.py`Em Inserir 429/5xx  erro, em 3 providers de dados, o relatório de atraso, o teste de novo e o regresso de dados.

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-gateway-picker.md` É dependente da dimensão, das condições de funcionamento, das exigências de conformidade e do orçamento atrasado.

## 练习(Exercícios)

1. 运行 `code/main.py`, configurar OpenAI→Antropic→自托管的回退链──provedor errore rate é de 5% , quando a taxa de espera de sucesso é de quanto?
2. Seu SLA  requer TTFT P99 <320ms, enquanto o modelo em si está no P99 abaixo de um real atraso de teste já chegou a 300ms.
3. 医疗客户要求自托管、PII 脱敏和审计──选择 Portkey 开源版或 Kong──
4. Comparar LiteLLM com Kong: Qual é a taxa de RPS de mudança de equipe?
5. Para muitos clientes, o SaaS é um sistema de design limitado, incluindo arquivos gratuitos, arquivos de teste e arquivos pagos.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 网关（Gateway） | “API 代理” | 位于应用和提供商之间的进程 |
| LiteLLM | “MIT 许可的那个” | Python 开源产品，支持 100 多家提供商，2K RPS 时出现故障 |
| Portkey | “防护网关” | 控制平面与可观测性，Apache 2.0 |
| Kong AI Gateway | “适合大规模的那个” | 基于 Kong Gateway，在基准中领先 |
| Bifrost | “Maxim 的网关” | 重试及 Anthropic 回退方案 |
| Cloudflare AI Gateway | “边缘托管” | 部署在边缘的托管网关，无需运维 |
| PII 脱敏（PII redaction） | “数据清洗” | 发给模型前，用正则表达式与命名实体识别（NER）遮蔽信息 |
| 越狱检测（Jailbreak detection） | “提示词注入防护” | 对用户输入运行分类器 |
| 审计轨迹（Audit trail） | “合规日志” | 每次 LLM 调用的不可变记录 |
| 令牌桶（Token-bucket） | “简单限流” | 通过补充令牌控制速率 |
| 滑动窗口（Sliding-window） | “精确限流” | 基于时间窗口的限流器，公平性更好 |

## 延伸阅读(Ler mais)

- [Kong AI Gateway 基准测试](https://konghq.com/blog/engineering/ai-gateway-benchmark-kong-ai-gateway-portkey-litellm)
- [TrueFoundry：2026 年 AI 网关对比](https://www.truefoundry.com/blog/a-definitive-guide-to-ai-gateways-in-2026-competitive-landscape-comparison)
- [Techsy：2026 年主流 LLM 网关工具](https://techsy.io/en/blog/best-llm-gateway-tools)
- [LiteLLM 的 GitHub 仓库](https://github.com/BerriAI/litellm)
- [Portkey 的 GitHub 仓库](https://github.com/Portkey-AI/gateway)
- [Kong AI Gateway 文档](https://docs.konghq.com/gateway/latest/ai-gateway/)
