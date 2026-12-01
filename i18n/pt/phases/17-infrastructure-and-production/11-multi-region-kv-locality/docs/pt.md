# 多区域 LLM 服务与 KV 缓存局部性(Multi-Region LLM Servindo e KV Cache Localidade)

> 轮询负载均衡(Round-robin load balancing) irá causar danos diretos ao CDM 推理. 请求未落到持有其前的节点,需要支付完整预充成本:长提示词的P50 约800 ms,缓存命中则约80 ms. 2026年生产模式是缓存感知路由器 (Rust 实现的 VLLM Router、llm-d router),消费 KV 缓存事件,前哈希配路路.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化前缀缓存感知路由模拟器)
**Prerequisites:** 阶段 17 · 04（vLLM 服务，vLLM Serving）、阶段 17 · 06（SGLang RadixAttention）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- 解释轮询均衡为何破坏缓存推理,并量化 TTFT 代价──
- 绘制缓存感知路由器:输入 KV 缓存事件, algoritmo para 哈希匹配,平局时按GPU利用率选择──
- Explicar as causas que causam 32% da falha de MLL, ou seja, falta de documentos de vocabulário ou de quantificação de configuração, e listar três documentos de catástrofe.
- 区分商业跨区域服务(Bedrock CRI、GKE Multi-Cluster Gateway) com KV 感知路由──

## 问题背景 (O problema)

服务运行至美国东部-1 美国西部-2 欧西部-1,前面放放轮询 ALB――生产前缓存命中率降至8%,TTFT P50 增至三倍,vLLM 日志显示每请求都承担完整预填成本――

轮询适合无状态服务, mas LLM 推理天生有状态,KV 缓存编码了模型见过的内容――盲目路由就是路由到错误缓存――

Outro problema é o plano de catástrofe. O grupo vai transferir o peso do modelo para o S3, após falhas regionais tentar trocar, o duplo não foi iniciado.

O Mestrado em Mestrado em Pluralidade de Regiões é um problema de conservação, de viagem e de preparação para a catástrofe, e não apenas um problema de equilíbrio de carga.

## 核心概念 (O conceito)

### 缓存感知路由(Cache-consciente roteamento)

带提示词的请求到达后,路由器对前,例如前512词元,计算哈希,并询问副本是否缓存该前──副本在分配、淘汰块时通过发布/订阅通道发布 KV 缓存事件──路由器选匹配副本;无人匹配则根据 GPU利用率决定──

**vLLM Router**(Rust,2026 produção-pilha): 订阅 `kv.cache.block_added`事件,维护前哈希到副本的索引, em $O(1)$查找路由;未命中则选择最短队列──

**llm-d router**O que é que é o que acontece com o sistema?

**SGLang RadixAttention**(阶段 17 · 06) é um mecanismo de resposta interno, através do qual o sistema de resposta está estritamente localizado em seu nível superior.

### Números

H100 上 Llama 3.3 70B FP8,2K 词元提示词的 TTFT P50:
- 缓存命中,同副本且前驻留: cerca de 80 ms。
- 缓存未命中, frío pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre pre

相差 10 倍──跨副本前缓存命中率为 60-80% 时,能以 N 副本容量接近单副本性能;只有 10% 时,则接近朴素扩容──

### 跨区域的新约束:网络延迟(Cross-região tem uma nova restrição  latência da rede)

区域间往返时间 (RTT):
- EUA-Leste-1  EUA-Oeste-2: cerca de 65 ms。
- EUA-Leste-1  Eu-Oeste-1: cerca de 75 ms。
- EUA-este-1  ap-sudeste-1: aproximadamente 220 ms。

Se estivermos em direção ao leste, este-est-1 Pedido de rotação até ao sudeste-este-1 de ap-southeast-1, tempo de preenchimento da província: 800 → 80 ms, ou seja, 720 ms) em redução de cerca de 220 ms RTT 便便缩水至500 ms; e assim que a zona do extremidade remota ocorrer排队或已淘汰该前, este ponto de sobrepeso já desaparecerá.`prefill_time + network_latency`, e não apenas minimizar o preenchimento.

### 商业跨区域推理无法解决这个问题(A "infereção transregional" comercial não ajuda aqui)

AWS Bedrock cross-region inferência em capacidades tensas quando automaticamente será requisito de roteiros para outras regiões, otimizando a disponibilidade e não o TTFT, será considerado como caixa negra.

Mesmo a aceitação destes serviços, ainda precisa ser aplicada a camada de cache de sensores de roteiros.

### 灾备完整性: 32% dos problemas de falta de arquivos

A população de 2026 é de 32%, mas não se esqueceu de:

- `tokenizer.json`Ou `tokenizer.model`- Não.
- 量化配置:`quantize_config.json`、AWQ 缩放因子、GPTQ 零点──
- Modelo Especial Configuração: RoPE 缩放、注意力掩码、聊天模板──
- 引擎配置:`vllm_config.yaml`、采样默认值、LoRA 适配器清单──

修复是至少包含三项的灾备文件清单:

1. HF 模型仓库全部文件:权重、配置、分词器──
2. Motor de serviço especializado
3. O que é que é que é o que é que é?

Além disso, cada trimestre, a JPMorgan realiza exercícios de preparação para a catástrofe.

### 数据驻留是独立约束 (Restaurante dos dados é ortogonal)

欧盟客户受保护健康信息 (PHI) não pode deixar a UE.

### 应记住的数值 (números que você deve lembrar)

- 2K 提示词缓存命中与未命中的 TTFT 差距约10倍:80 ms与800 ms──
- 美国与欧盟区域间 RTT: cerca de 75 ms¬
- 32% de catástrofes da falta de componentes ou de quantificação de recursos.
- JPMorgan 2024 ano 11 月 us-east-1 故障转移:22 分钟,SLA 为 30 分钟──

```figure
cache-aware-router
```

## 实际应用(Use It)

`code/main.py`Em vários cargas regionais, simulação de rotas de pesquisa, percepção de cache em regiões, três rotas de percepção de cache em toda a região, taxa de lançamento de relatórios, TTFT P50/P99 e contabilidade transregional.

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-multi-region-router.md` De acordo com o programa de desenvolvimento regional e SLA

## 练习(Exercícios)

1. 运行 `code/main.py`◊ RTT é de 75 ms 时,提示词多长,跨区域路由才优于仅本地路由?
2. 缓存命中率 de 70% 降至12%, diagnóstico de três causas possíveis,并列出可确认各原因观测量──
3. Para o VLLM, em linha com 5 LoRA  Adaptador de 70B AWQ  Modelo design catastrófico lista, lista de cada documento e configuração.
4. Para o TTFT SLO rigorosos serviços financeiros e tecnológicos, o Bedrock 跨区域推理是否足?
5. O Brasil pede para se adequar a US-East-1

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 缓存感知路由（Cache-aware routing） | “智能负载均衡” | 按前缀哈希匹配，路由到持有 KV 缓存的副本 |
| KV 缓存事件（KV-cache events） | “缓存发布订阅” | 副本发布块增加/淘汰事件，路由器建立索引 |
| 前缀哈希（Prefix hash） | “缓存键” | 前 N 词元的哈希，供路由器查找 |
| GORGO | “跨区域路由研究” | arXiv 2602.11688，将网络延迟显式纳入目标 |
| 跨区域推理（Cross-region inference） | “Bedrock CRI” | AWS 产品，处理可用性故障转移，不感知 TTFT |
| 灾备清单（DR manifest） | “备份列表” | 恢复所需全部文件，而不只是权重 |
| 数据驻留（Data residency） | “GDPR 边界” | 哪些区域可看到用户数据的法律约束 |
| 往返时间（RTT） | “来回耗时” | 网络延迟，美国至欧盟 75 ms，至亚太 220 ms |
| LLM 感知负载均衡（LLM-aware LB） | “缓存命中负载均衡” | 作为产品类别的缓存感知路由器 |

## 延伸阅读(Ler mais)

- [BentoML：多云与跨区域推理](https://bentoml.com/llm/infrastructure-and-operations/multi-cloud-and-cross-region-inference)
- [arXiv：GORGO 论文（2602.11688）](https://arxiv.org/html/2602.11688v1):包含网络延迟项的跨区域 KV 缓存复用──
- [TianPan：多区域 LLM 服务的缓存局部性](https://tianpan.co/blog/2026-04-17-multi-region-llm-serving-data-residency-routing)
- [AWS Bedrock 跨区域推理](https://docs.aws.amazon.com/bedrock/latest/userguide/cross-region-inference.html)O que é o problema?
- [vLLM Production Stack 路由器](https://github.com/vllm-project/production-stack)O que é que é o "Caso de Resistência"?
