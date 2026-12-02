# 提示词缓存与语义缓存经济性(Prompt Caching e Economics de Caching Semantic)

> **定价快照日期：2026-04。**Os valores seguintes são obtidos a partir do gráfico de taxas de serviço adquiridas durante a publicação desta aula; antes de ser citado para fora, deve ser baseado no documento verificado do link.

> 缓存有两层──L2 是服务商级提示词/前缓存,复用重复前的注意力 KV──Antropic 文档宣称长提示词成本最多降低90%、延迟降低85%;Claude 3.5 Sonnet 缓存读取$0.30/M，新输入 $3.00/M,TTL para 5 minutos, 1 horas TTL 選項寫入溢价以基礎價格為 2倍 ((docs.anthropic.com,2026-04) ‧OpenAI para ≥1024 字元提示词自动缓存,缓存输入相比新输入折扣约90% ((platform.openai.com,2026-04), cada modelo precisa taxa de custo em tempo real para apresentar taxas de custo real ‧L1 é aplicação de nível de cache ‧Cachagem semântica), embutida em tempo de entrega completa ultrapassa LLM ‧servicemen95% ‧precisão ‧distribuição correcta ‧ não ‧命率‧ ‧ produção de dados de dados de chat ‧conheads ‧ até estruturação ‧70%, enquanto no conjunto fixo de dados de dados de dados de dados de rede ‧inteligência ‧ 74% ‧Relaboração de dados de serviços de serviços de desenvolvimento de empresas oficiais ‧emprevisão de empresas ‧emprevisão de 50% ‧emprevisão de produção ‧emprevisão de 50% ‧emvisão de custos de produção ‧emvisão de 70% ‧emvisão de redução de custos de produção ‧emvisão de 50% ‧emvisão de 20% ‧emvisão de redução ‧emvisão ‧emvisão de 50% ‧emvisão ‧emvisão ‧emvisão ‧emvisão ‧emvisão ‧emvisão ‧emvisão emvisão                                                                             

**Type:** Learn
**Languages:** Python (标准库，简化双层缓存模拟器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）、阶段 17 · 06（SGLang RadixAttention）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- 区分 L2 提示词/前缓存,即服务商 KV 复用,与 L1 语义缓存,即相似提示词绕过 LLM。
- 解释 Antropic 的 `cache_control`- Marcação de preços, bem como 5 minutos, 1 hora, 2 tipos de TTL e multiplicidade de preços.
- 根据命中率、提示词/响应比例和词元价格,计算预期月度节省──
-  indicar que a inflação da contabilidade é de 5 a 10 vezes maior que a inflação da coesão contra o modelo, bem como a taxa de colapso da missão em relação ao modelo.

## 问题背景 (O problema)

RAG  serviços adicionado às palavras de suporte, o cálculo não mudou.

Outra situação é que o sistema inteligente executa dez vezes o uso de ferramentas para cada usuário, dez vezes a primeira inscrição no cache antes de ser concluída e até chegar ao servidor.

缓存 é um conjunto de acordos, e não um open; dois níveis de resposta a dois tipos de falhas.

## 核心概念 (O conceito)

### L2: serviços comerciais提示词/前缓存(L2  provedor de prompt/prefix caching)

服务商保存可缓存前的注意力 KV,下个匹配请求复用──你支付一次写入费,后续读取接近免费──

**Anthropic（Claude 3.5 / 3.7 / 4 系列）**: request中显式设置 `cache_control`, marcadores de blocos de armazenamento;. TTL 为 5 分钟时写入费 1.25 倍,1 小时时 2 倍;;$0.30/M，对比新输入 $3.00/M,便宜 10倍(docs.anthropic.com,截至2026-04)。Opus/Haiku 等模型费率单独发布,必须核对实时定价页──

**OpenAI**Para: para ≥1024 词元提示词自动缓存(platform.openai.com,2026-04),无需显式开关──当前 gpt-4o/gpt-5 费率表中,缓存输入约便宜 10 倍──文档和发行说明均无官方命中率基线,认真设计提示词的社区报告多为3060%──监控 `usage.cached_tokens`- Métendo os resultados.

**Google（Gemini）**Por meio de API expressa  realizar sobre o cache de dados, 1M 词元上下文让缓存更划算──

**自托管（vLLM、SGLang）**A atenção radica é o mesmo modo, apenas usando seu próprio poder de cálculo.

### L1: aplicação级语义缓存(L1  aplicações de nível de cache semântico)

调用 LLM 前,先对提示词计算哈希和嵌入,查找相似缓存请求,余弦相似度通常要求0.95以上──命中就返回缓存响应,未命中才调用 LLM 并缓存结果──

Open Source scheme has Redis Vector Similarity GPTCache Qdrant, commercial scheme has Portkey Cache Helicone Cache 

服务商准确率指返回缓存响应在语义上是否合适,而非命中频率── produção命中率:

- - Não. - Não.
- struktur化 FAQ / 客服: 40-70%
- O problema é que as mudanças pequenas também podem destruir a vida.
- 语音智能体重复提示词:50-80%,语音归一化为固定集合──

### Não é o mesmo que o modelo de paralisia.

智能体并行发发 10 次工具调用,都有相同的4K 词元系统提示词――Antropic 缓存按请求写入,服务商看到提示词约300 ms 后第一次写入完成――请求 2-10 在同一毫秒窗口到达,均未命中,付出10 次写入溢价,没有读取折扣――

修复采用先串行一个,再并行展开:单独发请求 1,等它填好缓存,再发 2-10──首个工具调用增加300 ms,但避免账单膨胀 5-10 倍──

### 动态内容反模式(O conteúdo dinâmico anti-patrão)

系统提示词如下:

```
你是一个乐于助人的助手。当前时间为 14:32:17。
用户 ID：abc123。今天是星期二……
```

Cada pedido é único, cada pedido é escrito,

修复是将真正静态的内容转移到可缓存前, em cachéo limite, depois de adicionar动态内容:

```
[cacheable]
你是一个乐于助人的助手。[规则、示例、指令]
[/cacheable]
[dynamic, not cached]
当前时间：14:32:17。用户：abc123。
```

O ProjetoDiscovery  através deste método, a taxa de sucesso aumentará de 7% para 74%, e publicou análises do processo.

### Noiteiro carga sobreposta processamento em lote e cache de armazenamento

批处理 API(阶段 17 · 15) Em 24 horas por semana, oferece 50% de desconto, o ingresso de caixas reporta cerca de 10 vezes o lucro.

### 应记住的数值 (números que você deve lembrar)

定价于 2026-04 从链接服务商文档采集,每隔几个月可能变化,使用前重新核对──

- Antropic Claude 3.5 Sonnet 缓存读取 $0.30/M,约比新输入便宜 10倍(docs.anthropic.com)
- Antropic 写入溢价:5 分钟 TTL é 1,25 倍,1 小时 TTL é 2 倍──
- O caixote de armazenamento automático OpenAI é aplicável a ≥ 1024 词元, taxa de taxa atual de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenado de armazenamento de armazenado de armazenamento de armazenado de armazenamento de armazenado de armazenamento de armazenado de armazenado de armazenado de armazenado de armazenado de armazenamento de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado de armazenado.
- 社区报告语义缓存命中率:开放聊天约10%,结构化FAQ最高约70%,固定提示词集合上的语音智能体为50-80%,不是服务商文档基线――
- ProjectDiscovery:移出动态前后,命中率 7% → 74%
- Exibição de um modelo:N 个并行请求错过首次缓存写入, típico relatório contabil膨胀 510 倍──

```figure
semantic-cache-hit
```

## 实际应用(Use It)

`code/main.py`Em carga mista em simulação L1 + L2 缓存, relatório de taxa de vida 账单,并显示并行化代价──

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-cache-auditor.md`                                                                                                                                                                                                                                                              

## 练习(Exercícios)

1. 运行 `code/main.py`O que é que é que é que é?
2. 系统提示词含日期,将其移出,展示修改前后的命中率计算──
3. De acordo com o seu pedido, calcular 1 小时 TTL(写入 2倍) em relação a 5 分钟 TTL(1.25 倍) 亏平点──
4. 语义缓存值 0.95 时命中 20%, redução para 0.85 时命中 50%, mas surgiu um erro缓存响应──选择正确值并论证──
5. Cada problema do usuário é processado em 10 dias, reescreve para um pacote de cache-friendly, sem aumentar de um lado para outro.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| L2 提示词缓存（L2 prompt cache） | “前缀缓存” | 服务商为重复前缀保存 KV |
| `cache_control` | “Anthropic 缓存标记” | 显式标记可缓存块的属性 |
| 缓存写入溢价（Cache write premium） | “写入税” | 首次未命中写缓存的额外费用，1.25 倍或 2 倍 |
| L1 语义缓存（L1 semantic cache） | “嵌入缓存” | 调用 LLM 前在应用层计算哈希与嵌入 |
| GPTCache | “LLM 缓存库” | 常用开源 L1 缓存库 |
| 缓存命中率（Cache hit rate） | “命中/总数” | 从缓存提供服务的请求比例 |
| 并行化反模式（Parallelization anti-pattern） | “N 次写入陷阱” | N 个并行请求发生 N 次未命中 |
| 动态内容陷阱（Dynamic content trap） | “提示词内时间陷阱” | 前缀中的动态字节破坏命中率 |
| RadixAttention | “副本内缓存” | SGLang 前缀缓存实现 |

## 延伸阅读(Ler mais)

- [Anthropic 提示词缓存](https://docs.anthropic.com/en/docs/build-with-claude/prompt-caching): oficial `cache_control`语义与 TTL──
- [OpenAI 提示词缓存](https://platform.openai.com/docs/guides/prompt-caching): comportamento de armazenamento automático e condições de utilização
- [TianPan：生产 LLM 语义缓存](https://tianpan.co/blog/2026-04-10-semantic-caching-llm-production)
- [ProjectDiscovery：通过提示词缓存降低 59% LLM 成本](https://projectdiscovery.io/blog/how-we-cut-llm-cost-with-prompt-caching)
- [DigitalOcean / Anthropic：提示词缓存](https://www.digitalocean.com/blog/prompt-caching-with-digital-ocean)
