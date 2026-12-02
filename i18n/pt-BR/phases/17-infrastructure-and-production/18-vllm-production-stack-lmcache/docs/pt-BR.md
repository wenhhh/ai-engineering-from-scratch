# 生产服务:KV 卸载与缓存感知路由(Production Serving Stack  KV Offloading e Routing Cache-Aware)

> O serviço de produção vai conectar-se ao mesmo conjunto de Kubernetes 部署,并把KV 缓存视为可以移动 GPU的资源──KV 卸载(KV 卸载) vai extrair KV 缓存从 GPU 内存中, pré-armazena no CPU DRAM, re-armazena no disco/Ceph, para diferentes consultas e reutilização do motor──vLLM's production-stack is a reference deployment,LMCache is the unloading layer──vLLM 0.11.0's KV Offloading Connector──vLLM 0.11.0's CPU 1.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，简化的 KV 溢出模拟器）
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制），阶段 17 · 06（SGLang/RadixAttention）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

-  desenhar as camadas de produção de VLLM:
- 解释 KV Offloading Connector API ((v0.9.0+), bem como 0.11.0 的异步路径如何隐藏卸载延迟──
- 量化 LMCache CPU-DRAM 何時有幫助 (KV > HBM),何時只增加开销 (KV 足够小,能放入HBM)
- De acordo com a implementação, é feita uma escolha entre o desmonte de CPU e o conector LMCache.

## 问题(O problema)

Seu vLLM  serviço mostra que o HBM da GPU  já ocupa,并发一升就出现抢占事件──请求被驱逐、重新排列,导致同一个2K词元提示词在一分钟内被重新预充四次──GPU 计算耗在重复预充上,有效吞吐量(goodput)远低于原始吞吐量──

O aumento da GPU permitirá um aumento dos custos, o aumento da capacidade de HBM da GPU existente não é suficiente. Mas o DRAM da CPU é muito barato: um único slot pode fornecer 512 GB de memória acima, atrasado, embora superior a HBM em vários níveis de quantidade, mas suficiente para armazenar temporariamente manter a temperatura KV 缓存.

O LMCache irá extrair KV 缓存 para o CPU DRAM, fazer o pedido de recuperação rápida, e fazer com que os diferentes motores reproduzam o cache, sem necessidade de cada motor ser re-preenchido.

## 概念(O conceito)

### VLLM 生产服务(vLLM produção-pilha)

`github.com/vllm-project/production-stack`É referente ao Kubernetes 部署:

- **路由器（router）**O que é o "conhecimento" de um "conhecimento" de um "conhecimento" de um "conhecimento" de um "conhecimento" de um "conhecimento" de um "conhecimento" de um "conhecimento" de um "conhecimento" de um "conhecimento" de um "conhecimento" de um "conhecimento" de um "conhecimento" de um "conhecimento" de um "conhecimento" de um "conhecimento" de um "conhecimento" de um "conhecimento" de um "conhecimento" de um "conhecimento" ou de um "conhecimento" de um "conhecimento" de um "conhecimento" de um "conhecimento" de um "conhecimento" de um "conhecimento" de um "conhecimento"
- **引擎（engines）**O processo de trabalho, por bloco de GPU ou por TP/PP 组对应一个──
- **KV 缓存卸载（KV cache offload）**:LMCache 部署或原生连接器──
- **可观测性（observability）**Prometeus 抓取、Grafana 仪表盘、OTel 链路追踪──
- **控制平面（control plane）**Serviço de localização, configuração e actualização de rolamento.

以 Helm chart + operator 的形式交付──

### KV 卸载连接器 API(A API do conector de descarga de KV, v0.9.0+)

vLLM 0.9.0  Introdução da API do Conector, utilizada para o cache de KV de saída, o motor irá descarregar blocos para o conector, o conector responsável por armazená-los, pode usar RAM, disco, armazenamento de objeto ou LMCache.

vLLM 0.11.0(2026 ano 1月) aumentou o caminho de descarga de componentes: a descarga pode ser realizada na base de dados, portanto, geralmente não obstrui o motor.

### Originalisado CPU  descarga e LMCache(Native CPU offload vs LMCache)

**原生 vLLM CPU 卸载（native vLLM CPU offload）**O KV será armazenado no RAM do usuário.

**LMCache 连接器（LMCache connector）**O sistema de controle de dados (CPU DRAM + Ceph/S3 分层) pode ser usado em qualquer motor.

单机有HBM 压力时选择原生卸载――多机共享前时,例如使用共同系统提示词的RAG或共享模板的多租户服务,选择LMCache――

### 基准表现(comportamento de referência)

测试使用分布在 4 个 a3-highgpu-4g 实例上的 16块 H100(80 GB HBM):

- KV 占用低,提示词短、并发低:
- 占用中等:LMCache 開始通過跨引擎前复用带来收益──
- KV  ultrapassa HBM: CPU original  descarga e LMCache aumentaram significativamente a produção; LMCache aumentou os lucros por meio da partilha de motores.

### LMCache 何時起決定性作用 ((quando LMCache é decisivo)

- Em vários serviços de arrendamento, diferentes arrendamentos são utilizados.
- RAG, Diferente consulta重复使用文档块──
- Assim como os micro-modulares do modelo base (LoRA), através do modelo base KV 复用减少重复工作──
- 频繁抢占工作负载: do CPU 恢复到再预充比更便宜──

### 何时不应启用 (quando não permitir)

- HBM 压力小: só de venda, não há lucro.
- 上下文短(<1K 词元): Transmissão de tempo supera o tempo de reabastecimento.
- 单租户、单提示词工作负载: não há oportunidades de repetição utilizáveis.

### Compartilhar com a distribuição desagregada)

阶段 17 · 17 de separação de serviço com LMCache pode ser superada receita: de pré-reempenho de caixa de transferência para KV de caixa de decodificação, se não for utilizado, em seguida, em LMCache; posterior consulta novamente em LMCache 获取;;

### 应记住的数字 (números que você deve lembrar)

- vLLM 0.9.0: lançar API do Conector
- VLLM 0.11.0(2026 年 1 月): rota de descarga de diferentes fases; o impacto do atraso de terminação depende da carga de trabalho, KV, taxa de vida e pressão do sistema, não é absolutamente garantido.
- 16 blocos de H100 基准:KV 占用超过HBM 时,LMCache 有帮助.
- HBM 压力小时: aumento de 35% 开销, mas não ganho.

```figure
zero-sharding
```

## 动手使用(Use It)

`code/main.py`模拟频繁抢占工作负载, em comparação com a utilização e não utilização do LMCache.

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-vllm-stack-decider.md` De acordo com o formato de carga de trabalho e a implementação do VLLM, decide-se usar o LMCache original ou não.

## 练习(Exercícios)

1. 运行 `code/main.py`◊ O valor de utilização do HBM alcança-se quando, LMCache  Começa a planejar?
2. 某租户每小时 200 次查询共享一个6K 词元系统提示词――计算 LMCache 预计能为每租户节省多少──
3. LMCache  servidor é um único ponto de erro.
4. LMCache irá armazenar dados usando o Ceph de disco de máquina. Para 70B FP8 em KV ((500 MB) de 4K 词元, como é o tempo de leitura comparado com o preenchimento?
5. 论证 vLLM 0.11.0 的异步路径是否免费:开销藏在哪里?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Production-stack | “参考部署” | vLLM 的 Kubernetes Helm chart + operator |
| Connector API | “KV 后端接口” | vLLM 0.9.0+ 的可插拔 KV 存储接口 |
| 原生 CPU 卸载（Native CPU offload） | “引擎本地溢出” | 将 KV 存入同一引擎的宿主机 RAM |
| LMCache | “集群 KV 缓存” | 基于 CPU DRAM 与磁盘的跨引擎 KV 缓存服务器 |
| 0.11.0 异步路径（0.11.0 async） | “非阻塞卸载” | 将卸载隐藏在引擎执行流之后 |
| 抢占（Preemption） | “驱逐以腾出空间” | HBM 满时调整 KV 缓存存放位置 |
| 前缀复用（Prefix reuse） | “相同系统提示词” | 多个查询共享开头，从而命中缓存 |
| Ceph 层（Ceph tier） | “磁盘层” | 缓存层级中位于 DRAM 之下的持久化存储 |

## 延伸阅读(Ler mais)

- [vLLM 博客：KV 卸载连接器（2026 年 1 月）](https://blog.vllm.ai/2026/01/08/kv-offloading-connector.html)
- [vLLM Production Stack 的 GitHub 仓库](https://github.com/vllm-project/production-stack):Helm chart + operador。
- [用于企业级 LLM 推理的 LMCache（arXiv:2510.09665）](https://arxiv.org/html/2510.09665v2)
- [LMCache 的 GitHub 仓库](https://github.com/LMCache/LMCache)O que é que se passa?
- [vLLM 0.11.0 发布说明](https://github.com/vllm-project/vllm/releases)O que é que se passa?
