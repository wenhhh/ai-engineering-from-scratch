# 推理指标(Inference Metrics):TTFT、TPOT、ITL、有效吞吐量与P99

> 五项指标决定推理部署是否有效──TTFT é预填,排队与网络耗时之和──TPOT(souvemente relatado como ITL, embora diferentes ferramentas para ITL são ou não incluídas em palavras existem diferenças) é memória带宽限制逐个词元解码成本──端到端延迟为 TTFT加上 TPOT 乘输出长度──吞吐量是整个集团的每秒汇总词数──但产品真正关心的是有效吞吐量──put:同时满足全部服务等级目标的目标──SLO) 要求比例──Good吐量高、有效吐量低,意味着您处理的词元无法及时交交付用户数──2026年 TRT-M 上lama L-3.1-8B-Instrução referência é: TTFT 平均吞吐量为 162 ms, TTFT 平均吞吐量为 7.33 ms, TTFT 平均吞吐量为 7.9 ms, TTFT 平均吞吐量为 1.09 ms, TTFT 平均吞吐量为 1.09 ms, TTFT 平均吞吐量为 1.09 ms, TTFT 平均值为 7.9 ms, TTFT 平均值为 1.90 ms, TTFT 平均值为 1.09 ms, TTFT 平均值为 0.9 ms, TTFT 平均值, TTFT 平均值为 1.90 ms, TTFT 平均值, TTFT 平均值 0.9 ms, TTFT 平均值 0.9 ms, TTFT 平均值 0.9 ms, TTFT 平均值 0.9 ms, TTFT 平均值 0.9 ms, TTFT 平均值 0.9 ms, TTFT 平均值 0.9 ms, TTFT 平均值 0.9 ms, TTFT 平均值 0.9 ms, TTFT 平均值 0.9 ms, TTFT 平均值 0.9 ms, TTFT 平均值 0.9 ms, TTFT 平均值 0.9 ms;

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化百分位计算器与有效吞吐量报告器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- 精确定义 TTFT、TPOT、ITL、E2E、吞吐量和有效吞吐量, indicar a componente de cada medida.
- 解释为何平均值不适合 LLM 服务,以及如何解读 P50/P90/P99──
- 构建多约束 SLO, por exemplo TTFT<500 ms 且TPOT<15 ms 且E2E<2 s,并计算有效吞吐量──
- Explicar as duas bases de instrumentos discordantes no mesmo funcionamento do TPOT, e explicar as razões:

## 问题背景 (O problema)

 Nossa capacidade de produção é de 15.000 palavras por segundo. Então, como? Se 40% dos pedidos de entrega de produtos forem atrasados por mais de 2 segundos, o usuário já abandonou a conversa.

推理有多延迟维度,各自故障模式不同──预填受计算限制,随提示词长度变化;解码受内存带宽限制,随批次大小变化;排队延迟是运维问题;网络是物理距离问题──你需要分别测量这些指标、计算百分位,还需要一个回答用户是否得到预期结果的综合指标,即有效吞吐量──

## 核心概念 (O conceito)

### 首词元延迟(TTFT  tempo para primeiro token)

`TTFT = queue_time + network_request + prefill_time`

长提示词时预填占主导──H100 上 Llama-3.3-70B FP8 的 32k提示词,仅预填需要约800 ms──排队时间反映负载下调度行为,网络请求时间是包含 TLS 的传输时间──TTFT 是用户看到任何流式内容前的等待时间──

### 逐输出词元耗时与词元间延迟 (TPOT / ITL  latência entre tokens)

Uma quantidade tem vários nomes:`TPOT`(cada saída de palavras que consomem)`ITL`(词元间延迟)`decode latency per token`Todos os tipos de palavras são de igual ou igual volume, ou seja, o tempo de cada palavra em relação ao seu valor.

`TPOT = (decode_forward_time + scheduler_overhead) / tokens_produced`

Assim como o Llama-3.3-70B H100  ativado após preenchimento de blocos, o TPOT médio é de cerca de 7 ms。 não faz parte de blocos, se a sequência adjacente estiver sendo longa, o TPOT pode chegar a 50 ms。 deve observar P99, em vez de um valor médio。

### 端到端延迟(E2E latência)

`E2E = TTFT + TPOT * output_tokens + network_response`

长输出(>500 词元) de E2E por TPOT 主导;长提示词配短输出则由 TTFT 主导──应按输出长度分组报告 E2E──

### 吞吐量 (Troughoutput)

`throughput = total_output_tokens / elapsed_time`

É um indicador de taxa de desempenho, não indica o estado de saúde de um só grupo.

### Éficaz: realmente关心的指标(Goodput  a métrica que realmente importa)

`goodput = fraction of requests meeting (TTFT <= a) AND (TPOT <= b) AND (E2E <= c)`

O SLO contém vários conjuntos. Apenas todas as satisfações, o pedido é calculado. A capacidade de produção é de proporção qualificada. Também há artigos e painéis que relatam a taxa de produção: por segundo, todas as solicitações do SLO são satisfeitas.

2026 anos,MLPerf Inference v6.0  Resultados de apresentação e AI

### Por que o valor médio não é adequado?

LLM 延迟分布右偏──一个解码批次中若有长预填充的相邻序列,可能500个词元 TPOT 约7 ms,20个词元 TPOT 约60 ms──平均 TPOT 是9 ms,P99 TPOT 是65 ms──user frequently encounter P99, this is why they leave──

始终报告 P50、P90、P99 三元组──优化用户体验时,应关注 P99──

### 参考数值:2026年 TRT-LLM 上的 Llama-3.1-8B-Instruir(Números de referência  Llama-3.1-8B-Instruir sobre TRT-LLM, 2026)

- 平均 TTFT:162 ms。
- 平均 TPOT:7.33 ms。
- 平均 E2E:1,093 ms⋅
- P99 TPOT:随分块预填配置变化,为10-25 ms──

Estes são pontos de referência da NVIDIA, irão variar com a dimensão do modelo.

### 测量陷(A armadilha de medição)

As duas ferramentas de base mais comuns de 2026 são diferentes das TPOT que funcionam na mesma data:

- **NVIDIA GenAI-Perf**:ITL 计算排除 TTFT, desde o segundo 个词元开始──
- **LLMPerf**: contém TTFT, desde o primeiro 个词元开始──

假设一个请求 TTFT为500 ms,100 个输出词元的解码总耗时为700 ms,GenAI-Perf 报告 `ITL = 700/99 = 7.07 ms`,LLMPerf  relatório `ITL = 1200/100 = 12.00 ms` Instrumentos selecionados para alterar o valor.

必須説明工具,必須公開定義──

### 构建 SLO(Construir um SLO)

O modelo de 70B 聊天模型, face a consumidores, pode ser adotado com o seguinte SLO razoável:

- TTFT P99 <= 800 ms¬
- TPOT P99 <= 25 ms¬
- Para <300 词元的输出,E2E P99 <= 3 s⋅
- Éficaz meta de produção >= 99%

企业 SLO normalmente fecha TTFT até 200-400 ms, liberaliza E2E──重点是写清要求,测量三项指标,再使用有效吞吐量作为综合值跟踪──

### 如何测量(Como medir)

- Utilize fluxo real ou fluxo sintetizado real, por exemplo, LLMPerf  configurar `--mean-input-tokens 800 --stddev-input-tokens 300 --mean-output-tokens 150`- Não.
- O objetivo é 2 vezes maior do que o valor de um operador de capital.
- 运行 30-50 轮,对合并样本计算百分位──
- 发布时附工具名、版本、模型、硬件、并发和提示词分布──

```figure
throughput-latency
```

## 实际应用(Use It)

`code/main.py`É simplificar o cálculo de tótito eficaz: gerar a distribuição de atraso, aplicar o SLO, calcular o tótito eficaz; também demonstrar a mesma trajetória entre o TPOT de GenAI-Perf e o LLMPerf.

[Inside an LLM Serving GPU](https://aiengineeringfromscratch.com/inside-an-llm-serving-gpu?users=1)交互例展示了NVIDIA L4 上逐输出词元耗时的来源──一次解码步会读取16.41 GB 权重,在300 GB/s 带宽下至少需要54.7 ms,而实测单步耗时为60.16 ms──

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-slo-goodput-gate.md` De acordo com a carga de trabalho e o SLO, elaborar um programa de base de CI/CD, que permita a utilização de uma capacidade de produção efetiva e não de uma capacidade de produção como base de implantação.

## 练习(Exercícios)

1. 运行 `code/main.py`Como é que a potência de transmissão efetiva mudou de 30 ms a 15 ms?
2. 服务商声称Llama 3.3 70B H100 上 15,000 tok/s──相信之前应问哪三个问题?
3. Por que o bloco de pré-reempenho protege o P99 TPOT, e não o TPOT médio?
4. Por isso, o usuário deve ter um perfil de qualidade e um perfil de qualidade.
5. 阅读 LLMPerf README 和 GenAI-Perf 文档, encontrar dois instrumentos e outras três definições diferentes de indicadores.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 首词元延迟（TTFT） | “第一个词元多久到” | 排队 + 网络 + 预填充，长提示词下由预填充主导 |
| 逐输出词元耗时（TPOT） | “每个输出词元耗时” | 首词元后，受内存带宽限制的逐词元解码成本 |
| 词元间延迟（ITL） | “词元间隔” | 多数工具中等同 TPOT，但并非全部，见 GenAI-Perf |
| 端到端延迟（E2E） | “从开始到结束” | TTFT + TPOT * output_len，再加响应侧网络耗时 |
| 吞吐量（Throughput） | “tok/s” | 集群效率，没有延迟百分位就没有意义 |
| 有效吞吐量（Goodput） | “SLO 达标率” | 同时满足每项 SLO 约束的请求比例 |
| 第 99 百分位（P99） | “尾部” | 每 100 次中 1 次的最差延迟水平，反映用户体验 |
| 多约束 SLO（SLO multi-constraint） | “联合约束” | 三个延迟界限取 AND，任一违反即失败 |
| GenAI-Perf 与 LLMPerf | “工具陷阱” | 两工具对 ITL 是否包含 TTFT 意见不同 |

## 延伸阅读(Ler mais)

- [NVIDIA NIM：LLM 基准指标](https://docs.nvidia.com/nim/benchmarking/llm/latest/metrics.html):TTFT、ITL、TPOT 標準定義。
- [Anyscale：LLM 服务基准指标](https://docs.anyscale.com/llm/serving/benchmarking/metrics): substituir definição e medidas de esquema
- [BentoML：LLM 推理指标](https://bentoml.com/llm/inference-optimization/llm-inference-metrics)A aplicação de medidas na realidade
- [LLMPerf 基准工具](https://github.com/ray-project/llmperf)Baseado em Ray's Open Source
- [GenAI-Perf 基准工具](https://github.com/triton-inference-server/perf_analyzer/blob/main/genai-perf/README.md)A primeira é a "NVIDIA".
- [MLPerf 推理基准](https://mlcommons.org/benchmarks/inference-datacenter/)A base de produção é a base de produção de energia.
