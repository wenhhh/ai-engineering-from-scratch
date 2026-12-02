# 批处理 API(batch API): 5折已成为行业标准

> Cada grande fornecedor de serviços oferece API de processamento em série, desconto de 50%, cerca de 24 horas. OpenAI, Antropic, Google e a maioria das plataformas de sugestão, incluindo Fireworks, processamento em série, juntamente, usam o mesmo modelo. Após o cessar-fogo, o custo da linha de fluxo nocturno cai para cerca de 10% da taxa de cessar-fogo. As regras são diretas: se puder tolerar um pequeno atraso, deve ser adotado o processamento em série.

**Type:** Learn
**Languages:** Python (标准库，简化批处理与同步成本模拟器)
**Prerequisites:** 阶段 17 · 14（提示词与语义缓存，Prompt & Semantic Caching）
**Time:** ~45 分钟

## Objectivos de aprendizagem)

- Expõe a OpenAI, Anthropic e Google três API de processamento em série, bem como 50% de desconto e garantia de transferência de 24 horas.
- 計算夜间分类 負荷重量批处理与缓存输入的成本,同步无缓存基线相比较──
- O processo de produção de produtos de base deve ser realizado em conformidade com o artigo 5.o, n.o 1, do Regulamento (UE) n.o 1095/2010.
-  apontando duas armadilhas: a interação de parte dos usuários esperada para 24 horas, bem como as diferenças de modo de saída resultantes de diferentes formatos de ficheiros dos servidores.

## 问题背景 (O problema)

团队交付夜间报告生成流水线:50,000 文档,逐一总结、聚类摘要、起草管理层简报──同步运行耗时4小时,每晚2000美元──你听说批处理API──

批处理提供五折,再为全部50k 调用共享的系统提示词启用缓存,账单降至每晚$180,约为基线9%──同一流水线,只改三处配置──

O processamento em lote é o mais barato de LLM, mas não é usado por ninguém, por muitas razões a nível organizacional: a equipe pensa em tempo real, mas o SLA é realmente o mais cedo possível.

## 核心概念 (O conceito)

### 三种批处理 API (As três partidas de API)

**OpenAI Batch API**A lista de pedidos contém JSONL 文件, compromissos 24 horas para serem concluídos, prática normalmente cerca de 2-8 horas.`/v1/batches`◊ satisfazer as condições de entrada e adição de entrada e fixação de preços.

**Anthropic Message Batches**JSONL, 24 horas por dia, 5 voltas.`cache_control`, expressamente escrita, em lote automático

**Google Vertex AI Batch Prediction**O que é o que acontece com o BigQuery ou GCS, Gemini,

### 语义是异步,而非慢(Semantic: assíncrono, não lento)

批处理 significa 保证 24 小时内回归, não 一定花 24 小时──典型 P50 为 2-6 小时,服务商在 GPU 库存利用率不足的低峰窗口调度批次──

### 叠加缓存(Stack com cache)

50k 文档摘要使用相同的4K 词元系统提示词:

- Sim, não há reservas.$input × 4000 + $Output × 200), em termos de taxa completa:
- Compreensão: primeira escrita após a introdução, restante 49999 vezes
- 批处理有缓存: baseado no acima, read取和写入再打五折──

批处理 + 缓存约占同步无缓存账单的10%──夜间运行和共享系统提示词的负载都应采用──

### 工作负载分流(Trição da carga de trabalho)

**交互式（Interactive）**O usuário espera resposta, TTTFT importante, utilizao同步调用加提示词缓存, não pode ser tratado

**半交互式（Semi-interactive）**O usuário submete tarefas, alguns minutos depois voltar para ver.

**批处理（Batch）**O usuário espera resultados antes do final do dia, incluindo o conteúdo fluir em linha, grande escala, categorias, análise de linha, processamento em lote, e superposição de armazenamento.

 errores comuns são porque o fluxo de água é usado para a produção, assim como todas as tarefas são atribuídas à comunicação.

### 部分交互性陷(A armadilha da interatividade parcial)

Alguns recursos parecem interagir, mas podem esperar 5-10 minutos. Por exemplo, com o relatório de saúde do cliente durante a noite, o clique do usuário, etc. 10 minutos, a equipe pode fazer o mesmo passo.

应问:24小时对这个用户意味着什么?如果答案是不会注意到,就批处理

### 输出模式陷(A armadilha do esquema de saída)

服务商批文件格式不同:

- - Não, não.
- Antropic: JSONL, cada linha de uma história,
- Vertex:BigQuery 表,或含 TFRecord 的 GCS 前──

跨服务商编写一个批处理客户端,需要各服务商适应代码;;宣传多服务商批处理的网关,如Portkey、LiteLLM 某些档位,也只是对原始形式做薄封装;;

### 应记住的数值 (números que você deve lembrar)

- 服务商批处理折扣:输入、输出统一五折。
- 周转 SLA:保证 24 小时, típico P50 为 2-6 小时──
- 批处理加缓存输入:同步无缓存成本约10%──
- 分流规则:可接受 24h 延迟时,始终批处理──

```figure
batch-lane-triage
```

## 实际应用(Use It)

`code/main.py`计算 50k 文件载的同步、同步加缓存、批处理、批处理加缓存成本,报告美元和百分比节省──

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-batch-triager.md` De acordo com as características de carga, divisão em interação ∞ semis interação ∞ loteamento e estimativa de economia ∞

## 练习(Exercícios)

1. 运行 `code/main.py`∼100k 文档流水线、3K 词元系统提示词、500 词元输出,计算批处理加缓存相对同步基线的节省──
2. A partir de produtos reais conhecidos, escolha três funções, separadamente, realizar três categorias de distribuição:
3. O relatório de reclamações do usuário levou 3 horas, foi um erro de distribuição de lote, ou é realmente necessário?
4. Batch Processing Returns SLA 24h, P99 20h, como é que o usuário explica?
5. 计算共享前多长时,批处理加缓存比夜间运行自备备备用GPU更便宜──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 批处理 API（Batch API） | “异步折扣” | 五折，24h 周转 |
| JSONL | “批处理格式” | 每行一个 JSON 请求，OpenAI/Anthropic 标准 |
| Message Batches | “Anthropic 批处理” | Anthropic 批处理 API 产品名 |
| Batch prediction | “Vertex 批处理” | Vertex AI 批处理 API 产品 |
| 周转 SLA（Turnaround SLA） | “24h 承诺” | 是保证而非典型值，典型为 2-6h |
| 工作负载分流（Workload triage） | “交互性决策” | 交互式、半交互式、批处理路由决策 |
| 输出模式（Output schema） | “响应格式” | 各服务商 JSONL 布局不同，不可直接移植 |
| 叠加折扣（Stacked discount） | “批处理加缓存” | 两者同时适用时，约为无缓存同步账单 10% |

## 延伸阅读(Ler mais)

- [OpenAI Batch API 文档](https://platform.openai.com/docs/guides/batch):JSONL 格式与 `/v1/batches`- Não, não.
- [Anthropic Message Batches 文档](https://docs.anthropic.com/en/docs/build-with-claude/batch-processing):批格式与 `cache_control`交互── Não é o que é?
- [Vertex AI Batch Prediction 文档](https://cloud.google.com/vertex-ai/generative-ai/docs/multimodal/batch-prediction-gemini)Gêmeos 批处理语义。
- [Finout：2026 年 OpenAI 与 Anthropic API 定价对比](https://www.finout.io/blog/openai-vs-anthropic-api-pricing-comparison)
- [Zen Van Riel：2026 年 LLM API 成本比较](https://zenvanriel.com/ai-engineer-blog/llm-api-cost-comparison-2026/)
