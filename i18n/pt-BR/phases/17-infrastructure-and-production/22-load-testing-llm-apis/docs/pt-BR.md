# LLM API 负载测试:为什么 k6 和 Locust 会误导你(Load Testing LLM API  Por que k6 e Locust Mentir)

> 傳統負載測試工具并不是為流式响應、可變輸出長度、词元級指标或 GPU 和設計的── maioria das equipes encontra duas armadilhas──GIL 陷:Locust's词元級測量在Python GIL 下执行分词,高并发时与请求生成争;分词积压抬高报告的词元间延迟,瓶其实是客户端,不是服务端──提示词单化陷:循环使用相同提示词,只测试词元分布中的一个点;真流量长度和LL匹配情况不同──MPerf 用`--mean-input-tokens`+ `--stddev-input-tokens` resolver este problema. │2026 │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │ │      │ **k6 v2026.1.0**+ **k6 Operator 1.0 GA（2025 年 9 月）**支持流式响应,通过 TestRun/PrivateLoadZone CRD 实现 Kubernetes 原生分布式测试,最适合CI/CD 门禁;Vegeta 是 Go 实现恒定速率和测试工具;Locust 2.43.3 只有搭配LLM-Locust 扩展才适合流式测试――载荷模式包括稳态、爬升、尖峰(测试自动扩缩) 和浸泡检测(内存泄漏)

**Type:** Build
**Languages:** Python, TypeScript（标准库，简化的真实提示词生成器与延迟采集器）
**Prerequisites:** 阶段 17 · 08（推理指标），阶段 17 · 03（GPU 自动扩缩）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- 解释两种让通用负载工具误报 LLM API 性能的反模式:GIL 陷和提示词单一化陷──
- 按目标选择工具:LLMPerf Used for基准运行,k6 加流式扩展 Used for CI 门禁,guidellm Used for large scale synthetic testing,GenAI-Perf Used for NVIDIA 参考测试──
- 设计四种负载模式:稳态、爬升、尖峰、浸泡,并指出各自能发现的失效模式──
- Utilize o valor médio da quantidade de palavras de entrada e o diferencial de padrão, em vez de comprimento fixo, construir a verdadeira proposta de palavras de distribuição.

## 问题(O problema)

O serviço está pronto para ser lançado, mas o ambiente de produção só tem 200 usuários reais, o serviço está em ruína: P99 TTFT                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            

發生了兩件事──首先,k6 發送了500個相同提示詞,请求合并和前缓存讓你看起來處理了500個并发解码,實際上只處理了一個──第二,k6 沒有按用户感知流式输出方式跟蹤詞元间延遲;它看到的是一個HTTP連接,而不是不同的間隔到达的500個詞元──

LLM 负载测试 é uma prática independente de engenharia.

## 概念(O conceito)

### A armadilha do GIL, Locust)

Locust utiliza Python, em seu cliente GIL 下分词──高并发时,分词器排在请求生成后──报告的词元间延迟包含客户端分词积压──你以为服务端慢,实际上慢的是测试框架──

修复方式: usar LLM-Locust 扩展将分词移至独立进程, ou usar编译型语言测试框架, por exemplo, k6, ou usar LLMPerf de tokenizers.rs。

### 提示词单一化陷(A armadilha da uniformitade rápida)

Todos os instrumentos de teste de carga conhecidos permitem configurar um formulário de pronúncia. Em um ciclo de 10.000 vezes de teste, cada vez que um formulário de pronúncia é enviado, o serviço vê o mesmo formulário, a taxa de pronúncia de pronúncia é próxima de 100%, a capacidade de transmissão é muito boa.

修复方式: 从提示词分布抽样──LLMPerf 使用 `--mean-input-tokens 500 --stddev-input-tokens 150`, que a duração e o conteúdo sejam diversos.

### 4 tipos de carga

1. **稳态（steady-state）**A redução da velocidade de execução de RPS é de 30 a 60 minutos.
2. **爬升（ramp）**15 minutos para aumentar o RPS de 0 线性到目标, encontrar um recurso de capacidade e uma anomalia de pré-calor.
3. **尖峰（spike）**O RPS aumentará de repente até 310 倍, durará 2 minutos e depois se recuperará, descobrindo que a expansão automática se prolongará 、 linha 和和和 efeito de início frio ︎
4. **浸泡（soak）**O sistema de observação é um sistema de observação.

### 2026 年工具选型(2026 mapeamento de ferramentas)

**LLMPerf**(Anyscale): usar Python, mas分词由 Rust 支──支持提示词均值与标准差、流式响应, é a melhor escolha em emérita do teste de desempenho──

**NVIDIA GenAI-Perf**NVIDIA  referência ferramenta, usar Triton 客户端, 标标覆盖全面;; atenção seu ITL não contém TTFT, enquanto LLMPerf 包含;; dois instrumentos serão para o mesmo servidor relatar diferentes TPOT;;

**LLM-Locust**(TrueFoundry):修复 GIL 陷的龙虫 扩展,提供熟悉的龙虫 DSL 和流式指标──

**guidellm**Para uso em grande escala de testes de base sintético.

**k6 v2026.1.0**+ **k6 Operator 1.0 GA（2025 年 9 月）**- Não .
- k6 本身使用 Go,编译执行,没有GIL,并增加流式感知标标──
- Operador utiliza TestRun / PrivateLoadZone CRD, fornece Kubernetes
-                                                                                                                                                                                                                                                               

**Vegeta**O método de avaliação é o de um sistema de avaliação de dados de dados.

**原版 Locust 2.43.3**Para o LLM 时存在GIL 陷, apenas pode ser combinado com LLM-Locust 扩用

### CI 中的SLA 门禁(porta de SLA em CI)

Em PR 上运行 k6:

- Cada grupo, segundo o RPS, opera 3050 vezes.
- 门禁:P50/P95 TTFT、5xx <5%、TPOT 低于值──
- 违规时让构建失败──

### Verdadeira:

Se houver uma verdadeira amostra de fluxo, basei-se em sua distribuição construída; caso contrário, use distribuição pública, por exemplo, Chatting com ShareGPT 提示词、代码 using HumanEval──, o valor médio e o diferencial padrão serão transmitidos para LLMPerf──, é necessário evitar o ciclo de envio de single提示词──.

### 应记住的数字 (números que você deve lembrar)

- k6 Operador 1.0 GA:2025 年 9 月。
- k6 v2026.1.0: apoiar o fluxo de percepção
- 典型 LLMPerf 运行:并发 X 下执行 1001000 个请求──
- 典型 CI 门禁: cada PR 运行 3050 次代。
- Quatro modos: estável, ascendente, picante, embutida.

```figure
load-pattern-waves
```

## 动手使用(Use It)

`code/main.py`模拟使用真实提示词分布的负载测试,测量有效 TPOT,并展示单一提示词陷──

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-load-test-plan.md` Baseado em trabalho e SLA 选择工具, desenhar quatro modelos de carga 

## 练习(Exercícios)

1. 运行 `code/main.py`◊ Comparar uma distribuição única com a distribuição real, qual é a diferença?
2. 编写用于 CI 门禁的 k6 脚本:100 并发下 TTFT P95 <800ms,运行 5 分钟──
3. O teste de absorção mostra que a memória cresce 50 MB por hora.
4. De 10 RPS 尖峰升至100 RPS──se já estiverem colocados Karpenter + vLLM produção-stack(fase 17 · 03 + 18), quanto é o tempo de recuperação esperado?
5. Assim como no servidor, GenAI-Perf  relatório TPOT=6ms, LLMPerf  relatório TPOT=11ms── explicação do motivo──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| LLMPerf | “LLM 测试框架” | Anyscale 基准工具，支持流式响应 |
| GenAI-Perf | “NVIDIA 工具” | NVIDIA 参考测试框架 |
| LLM-Locust | “LLM 版 Locust” | 修复 GIL 陷阱的 Locust 扩展 |
| guidellm | “合成基准” | 大规模合成测试工具 |
| k6 Operator | “K8s k6” | 基于 CRD 的分布式 k6 |
| GIL 陷阱（GIL trap） | “Python 客户端开销” | 分词积压抬高报告延迟 |
| 提示词单一化陷阱（Prompt-uniformity trap） | “单提示词假象” | 相同提示词循环命中缓存，抬高吞吐量 |
| 稳态（Steady-state） | “恒定负载” | 保持固定 RPS，运行 N 分钟 |
| 爬升（Ramp） | “线性增加” | 在指定时间内从 0 增加到目标 |
| 尖峰（Spike） | “突发测试” | 突然增加数倍，然后恢复 |
| 浸泡（Soak） | “长时间测试” | 运行数小时以检测泄漏 |

## 延伸阅读(Ler mais)

- [TianPan：LLM 应用负载测试](https://tianpan.co/blog/2026-03-19-load-testing-llm-applications)
- [PremAI：2026 年 LLM 负载测试](https://blog.premai.io/load-testing-llms-tools-metrics-realistic-traffic-simulation-2026/)
- [NVIDIA NIM：LLM 推理基准测试简介](https://docs.nvidia.com/nim/large-language-models/1.0.0/benchmarking.html)
- [TrueFoundry：LLM-Locust](https://www.truefoundry.com/blog/llm-locust-a-tool-for-benchmarking-llm-performance)
- [LLMPerf 仓库](https://github.com/ray-project/llmperf)
- [k6 Operator 仓库](https://github.com/grafana/k6-operator)
