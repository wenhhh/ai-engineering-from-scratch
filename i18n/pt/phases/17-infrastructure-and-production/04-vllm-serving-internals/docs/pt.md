# 服务引擎内部机制(Serving Engine Internals):PageAttention、连续批处理与分块预填充

> A capacidade de transmissão do motor de serviço moderno depende de três mecanismos padrão mutuamente reforçados, e não de uma única técnica. A atenção pagada 始终开启──连续批处理 (continuous batching) entre as gerações irá fazer novos pedidos em lote ativo.`code/main.py`Implementar a simplificação do processador de lote contínuo, com o modo de VLLM, a regulação do preenchimento e o código.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化连续批处理调度器)
**Prerequisites:** 阶段 17 · 01（模型服务，Model Serving）、阶段 11（LLM 工程，LLM Engineering）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- 将 PagedAttention  explicação para KV 缓存分配器, explicação de blocos 块表, e por que a taxa de fragmentos sob carga de produção é inferior a 4%
- 按代绘制连续批处理过程:完成的序列如何离开,新序列如何加入,而无需清空批次──
- Use um frase descrever o bloco de preenchimento, e indicar que ela protege o indicador de atraso.
- Ao mesmo tempo, ativar todas as optimizações, antes de fazer o controle da versão usada de compatibilidade de matrizes de verificação vLLM.

## 问题背景 (O problema)

O ciclo de serviço de PyTorch é simplesmente executado por um usuário, mas ele vai preencher cada pedido até o prazo mais longo, o que levará a que o lote seja adiado.

VLLM 同时解决三个问题──经典连续内存分配会让KV 缓存碎片占用60-80% GPU 显存,PagedAttention 避免这种浪费──连续批处理让请求在每次解码代之间加入和离开批次,使批次始终承担实际工作──分块预填将32k 词元提示词切成约512 词元的片段,与解码交错执行,避免长提示词结结 GPU 上所有解码词元──

A prática de produção em 2026 é totalmente aberta. Você precisa entender o seu papel, porque os modelos de falhas são produzidos no regulador, e não no modelo.

## 核心概念 (O conceito)

### 将 PagedAttention entender为虚拟内存系统(PagedAttention como um sistema de memória virtual)

Cada sequência de KV 缓存大小为 `num_layers × 2 × num_heads × head_dim × seq_len × bytes_per_element` Para Llama 3.3 70B, BF16 下 por sequência de 8192 词元, aproximadamente 1.25 GB.

PagedAttention 借借鉴操作系统虚拟内存: cada sequência de KV 缓存不必连续,而是按固定大小的块分配,默认每块16 词元。 cada sequência tem blocs表(Block table),将逻辑词元位置映射到物理块 ID。序列超过已分配块时再加一块,完成时将块归归池中。

碎片率 de 60-80% do programa clássico 降低到 PagedAttention 的 4% 以下──无需通过开关启动 PagedAttention,它是vLLM 唯一提供的分配器──可调参数是`--gpu-memory-utilization`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,

### 代级连续批处理(Batchagem contínua no nível de iteração)

旧式动态批处理等一个窗口 (例如 10 ms) 齐批次,然后执行预填充和多轮解码,直到所有序列完成──快序列提前完成后,其位置置,等 GPU 处理完慢序列──

连续批处理在每个解码步骤之间运行―― será chamado de conjunto de processos no funcionamento `RUNNING`Lista de trabalhos:

1. De`RUNNING`移除刚达到 EOS 或 max_tokens 的序列──
2. 调度器检查等队列; se houver blocos de KV em aberto, então, aceitar uma nova sequência, incluindo a sequência de preenchimento ou de recuperação de execução.
3. Para o presente`RUNNING`A sequência do meio executa o cálculo, cada sequência produz um novo valor.

批次大小从不填充到固定数量――输出进度 序列共享一次融合前向计算――2026年 vLLM将其称为 `V1 scheduler`                                                                                                                                                                                                                                                              

### 分块预填充保护 ITL 尾延迟(O preenchimento em pedaços protege a cauda do ITL)

预填受计算限制──一块 H100 上,Llama 3.3 70B 处理 32k 词元提示词,仅预填就耗时约800 ms──预填运行时,预填运行时,批次中其他序列的解码词元都在等待──在服务循环中,一个长提示词的首词元延迟(TTFT),将变成其他数十位用户的词元间延迟(Inter-token latency,ITL) 尖峰──

O bloco pré-reemplindo será preenchido dividido em blocos de tamanho fixo, padrão 512 palavras, por bloco de ajuste. O bloco intermodulador pode fazer o processo de desencodeamento avançar em um único termo. O preço é um aumento absoluto de atraso, por bloco de ms, os benefícios são o desencodeamento.

### 三种默认机制的交互 (As três configurações interagem)

Três funções interdependentes. Atenção pagada para o redutor fornecer pequenas partículas KV recursos, para medir a distribuição de peso.`RUNNING`A decisão tomada pela lista é uma outra estratégia de regulação, e não um sistema independente.

Você não precisa lembrar cada parâmetro, mas precisa entender o objetivo de otimização do módulo: dentro do orçamento de blocos KV, e receber blocos pré-reempleados, optimize o tótoto eficaz (Goodput) ⋅

### 核查兼容性矩阵

Antes de ativar várias funções, cada um deve comparar com a combinação de matriz de compatibilidade de versões específicas de vLLM, pois as combinações de versões diferentes suportadas variam. A matriz de funções de v0.18.0 irá sugerir o código desligado com o bloco de preenchimento prévio; a página de avaliação de código desligado também lista duas situações de incompatibilidade conhecidas: até v0.15.0 de fluxo de água, e até v0.10.0 de modelo de esboço de código desligado.`"method": "eagle3"`),详见阶段 17 · 05。

### 应记住的数值 (números que você deve lembrar)

- Llama 3.3 70B FP8、H100 SXM5、128 并发, 三项全开:2,200-2,400 tok/s。
- Como um modelo,默认 vLLM(无分块预填充): cerca de 1.800 tok/s。
- Assim como um modelo, simples PyTorch 前向循环: cerca de 600 tok/s
- 生产负载下 PagedAttention 的 KV 碎片浪费:<4%──
- 混合负载 P99 ITL: activado分块预填充约15 ms,未启用约50 ms──

### 调度器的样子(Como o agendador parece)

```
while True:
    finished = [s for s in RUNNING if s.is_done()]
    for s in finished: release_blocks(s); RUNNING.remove(s)

    while WAITING and have_free_blocks_for(WAITING[0]):
        s = WAITING.pop(0)
        allocate_initial_blocks(s)
        RUNNING.append(s)

    # schedule prefill chunks + decode in one batch
    batch = []
    for s in RUNNING:
        if s.in_prefill:
            batch.append(next_prefill_chunk(s))   # e.g. 512 tokens
        else:
            batch.append(decode_one_token(s))     # 1 token

    run_forward(batch)                            # one fused GPU call
```

`code/main.py`É o que acontece com o Python standards library, usando o número de palavras em formato e o tempo de cálculo de adiamento.

```figure
tensor-parallel
```

## 实际应用(Use It)

`code/main.py`模拟支持功能开关的 vLLM 式调度器──运行它, observar:

- `NAIVE`模式: uma vez, uma solicitação, não é processada em lote.
- `STATIC`模式: fill fill fill并等待,即经典批处理──
- `CONTINUOUS`Modelo: cada geração executar aceitação e liberação.
- `CONTINUOUS + CHUNKED`模式: pré-remplão片段与解码交错执行──

输出展示总吞吐量(每虚拟秒词元数) 、平均 TTFT 和 P99 ITL──混合流量下,`CONTINUOUS + CHUNKED`Esta linha deve ser a melhor.

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-vllm-scheduler-reader.md` Configuração de serviços de entrada, incluindo a utilização de grandes volumes de KV, a utilização de grandes volumes de KV, a preenchimento de grandes volumes de blocos e a avaliação de configuração, o que permite o diagnóstico do regulador, a indicação de quais dos três mecanismos de preferência constituem a embalagem e o que deve ser ajustado.

## 练习(Exercícios)

1. 运行 `code/main.py`◊ em longa-curso requisito de trabalho mixto`STATIC`Com`CONTINUOUS`◊ A diferença de volume de transmissão é a de pre-reempimento, de decodificação ou de atraso?
2. Modificar simplificar o módulo, aumentar`--max-num-batched-tokens` H100 上运行 Llama 3.3 70B FP8 时,正确值是多少?提示: depender de KV 块大小和空块数,而不是原始 HBM 容量──
3. 重读 vLLM v0.18.0 发行说明,列出互斥参数组合──
4. Para 1.000 个请求的轨迹计算 KV 缓存碎片浪费:平均输出 1,500 词元,标准差 600 词元――比较(a) Por pedido, de acordo com o máximo de 8192 连续分配,(b) PagedAttention Per block 16 词元――
5. Use um parágrafo para explicar por que o bloco de preenchimento melhorou o P99 ITL, mas o uso individual não aumentou a produção.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| PagedAttention | “KV 技巧” | KV 缓存固定大小块分配器，碎片率 <4% |
| 块表（Block table） | “页表” | 每序列从逻辑词元位置到物理 KV 块的映射 |
| 连续批处理（Continuous batching） | “正确的动态批处理” | 每次解码迭代都做出接纳与释放决策 |
| 分块预填充（Chunked prefill） | “拆分预填充” | 将长预填充分成 512 词元片段，与解码交错执行 |
| 首词元延迟（TTFT） | “首个词元时间” | 预填充、排队与网络耗时之和，长提示词下由预填充主导 |
| 词元间延迟（ITL） | “词元之间的延迟” | 相邻解码词元的时间间隔，主要受批次大小影响 |
| 有效吞吐量（Goodput） | “满足 SLO 的吞吐量” | 仍能达到 TTFT 和 ITL 目标的请求/秒（阶段 17 · 08 将其报告为满足要求的请求占比） |
| V1 调度器 | “新调度器” | vLLM 在 2026 年使用的调度器；通过分块预填充执行连续批处理 |
| `--gpu-memory-utilization` | “显存旋钮” | 加载权重和激活后，为 KV 块预留的 HBM 比例 |

## 延伸阅读(Ler mais)

- [vLLM 文档：推测解码](https://docs.vllm.ai/en/latest/features/spec_decode/)O que é o "computador" de um sistema de dados?
- [vLLM 发行说明（NVIDIA）](https://docs.nvidia.com/deeplearning/frameworks/vllm-release-notes/index.html):2026 Ano de publicação ritmo e versão
- [vLLM 博客：PagedAttention](https://blog.vllm.ai/2023/06/20/vllm.html)O sistema de distribuição é um sistema de distribuição de dados.
- [PagedAttention 论文（arXiv:2309.06180）](https://arxiv.org/abs/2309.06180): análise de fragmentos e design de módulos
- [Aleksa Gordic：深入 vLLM](https://www.aleksagordic.com/blog/vllm)O V1 do motor de regulação
