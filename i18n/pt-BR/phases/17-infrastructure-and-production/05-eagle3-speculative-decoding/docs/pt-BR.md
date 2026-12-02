# O processo de decodificação especulativa em produção (Eagle-3)

> 推测解码(Dekodificação especulativa) vai aumentar a taxa de aceitação do modelo de esboço rápido com o modelo de objetivo: o esboço propõe K 个词元, o modelo de objetivo uma vez mais para o cálculo, os dados aceites não geram custos extras. Em 2026, a EAGLE-3 é uma variante de nível de produção, baseada no modelo de objetivo oculto, e não no estado original do código de treinamento.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化接受率模拟器)
**Prerequisites:** 阶段 17 · 04（服务引擎内部机制，Serving Engine Internals）、阶段 10 · 18（多词元预测，Multi-Token Prediction）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- Explicar o que mudou o modelo de esboço clássico em comparação com o EAGLE-2.
- 定義接受率 (%) 接受率 (%) alpha, baseada em alfa 和草稿长度 K 计算预期加速比,识别目标并发下亏平衡 alpha──
- Explicação de por que o 2026 vLLM de avaliação de código deve ser ativado, e não iniciado de forma padrão, e por que não medir alfa, é ativado de forma produtiva-anti-modular.
- 编写测量计划,明确基准、提示词分布、并发测试点和门禁指标──

## 问题背景 (O problema)

解码受内存带宽限制──H100 上运行 Llama 3.3 70B FP8 时, cada passo de resolução deve ser de HBM 读取全部约70 GB 权重,并为每个序列输出一个词元──解码期间 GPU 计算单元几乎置,瓶是 HBM 带宽,而不是矩阵乘法吞吐量──

推测解码利用这个空隙──先使用低成本草稿模型生成 K 个候选词元,再让目标模型一次前向计算验证全部 K 个── cada palavra do teste na prática não custa extras, pois o custo entra no modelo objetivo deveria ser realizado K 元批量前向计算──

O método de modelo de esboço clássico usa a mesma série de pequenos modelos, por exemplo Llama 3.2 1B para Llama 3.3 70B 起草── é válido, mas a taxa de aceitação é geral, pois o pequeno modelo está desviado do objetivo──EAGLE、EAGLE-2、EAGLE-3 直接在目标模型内部状态上训练轻量草稿头,使草稿分布更接近目标,因此, alpha 提升到 EAGLE-3 的 0.6-0.8──

O EAGLE-3 do vLLM de 2026 ano deve ser ativado, claramente configurado.`speculative_config`Não se pode acelerar, mas não se pode medir o fluxo real, mas se a equipa começar a medir, é sempre possível encontrar que o final não é lento, não é lento, não é lento, não é rápido.

## 核心概念 (O conceito)

### 推测解码 realmente trazendo os benefícios (o que a descodificação especulativa realmente compra)

没有推测解码时, per词元成本为一次目标模型前向计算──草稿长度 K、接受率 alpha 下, per目标前向的预期词元数为 `1 + K * alpha`◊ acelerar-se`(1 + K * alpha) / (1 + epsilon)`, em que o epsilon é um rascunho:`(1 + 5*0.7) / (1 + 0.1) = 4.5 / 1.1 = 4.1x`◊ O resultado real é normalmente de 2-3 vezes, pois o fluxo de produção alfa   muito pouco  tão alto, e grande lote                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 

### Por que o alfa é o único indicador importante ((Por que o alfa é a única métrica que importa)

拒绝的词元不会随空消失:第一个被拒绝的词元需要目标模型再做一次前向计算──alpha 降至0.4 时,你应承担草稿、验证和再生成的开销──高并发,例如 256 并发时,解码批量已经足够大,仅目标模型与目标模型加验的内存带宽差小缩小──在大多数2026年硬件上,alpha 低于0.55 时推测解码收益为负.

Alpha 随工作负载变化──在 ShareGPT 式通用聊天,使用 ShareGPT 训练的EAGLE-3 达到0.6-0.8──在代码、医疗、法律等领域流通上,通用数据训练的草稿头将降至0.4-0.6──在训练领域专用草稿头可以恢复 alpha; em comparação com o modelo objetivo, é uma tarefa de treinamento leve e rápida.

### A ÁGuila, cada geração de ÁGuila, num só olhar.

- **经典草稿模型（Classic draft model）**O primeiro é o primeiro, que é o primeiro, que é o segundo.
- **EAGLE-1（2024）**O objetivo é aumentar a quantidade de parâmetros em um modelo de meta.
- **EAGLE-2（2025）**O processo de elaboração de um projeto de lei de um novo projeto de lei de um novo projeto de lei de um novo projeto de lei de um novo projeto de lei de um novo projeto de lei de um novo projeto de lei de um novo projeto de lei de um novo projeto de lei de um novo projeto de lei de um novo projeto de lei de um novo projeto de lei de um novo projeto de lei de um novo projeto de lei de um novo projeto de lei de um novo projeto de lei de um novo projeto de lei de um novo projeto de lei de lei de um novo projeto de lei de um novo projeto de lei de lei de um novo projeto de lei de lei de um novo projeto de lei de lei de um novo projeto de lei de lei de um novo projeto de lei de lei de um novo projeto de lei de lei de um novo projeto de lei de lei de um novo projeto de lei de lei de lei de um novo projeto de lei de lei de lei de um novo projeto de lei de lei de lei de lei de um novo.
- **EAGLE-3（2025-2026）**O programa de formação é um programa de formação de formação em vários níveis, em vez de apenas um treino de formação de nível final.

### 2026 年生产实施步骤 (A receita de produção de 2026)

1. Primeiro deplojam modelo de meta pura, em meta e desenvolvimento de meta base TTFT、ITL 和吞吐量──
2.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `speculative_config`Initial 草稿, re- running基准──
3. 记录接受率 alpha──vLLM V1 通过 `spec_decode_metrics.accepted_tokens_per_request`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             
4. Se a distribuição de fluxo de produção em alfa < 0,55, ou em campo de treinamento,
5. Em produção, confirma P99 ITL                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      

### 生产陷:P99 尾延迟(A armadilha de produção: P99 rabo)

推测解码会降低平均 ITL,但不调优可能使P99 变差──被拒绝的草稿触发双遍执行序列:草稿、验证失败、再生成──满批次时,两次执行会串行化──应观察P99 ITL,而不是P50──

### EAGLE-3 已部署在哪里 (onde a EAGLE-3 já está implantada)

O Google em 2025 implementou o código de teste de inteligência artificial, para fornecer uma resposta mais rápida da mesma qualidade.`speculative_config`Como interface documentada, sua função é proporcional ao código de execução e ao preenchimento de blocos.

### Uma linha de cálculo (Break-even maths in one line)

预期加速比:`S(alpha, K) = (1 + K*alpha) / (1 + verify_overhead)`- Não.`S = 1`- Não .`alpha_breakeven = verify_overhead / K` Tipo de verificação ≈ 0,15 ≈ K= 5 时:`alpha_breakeven = 0.03`Mas é apenas o cálculo original. O custo de leitura de lote de código também está na sequência, de modo que o efeito real do alfa_breakeven aumentará para cerca de 0,45-0,55

### 何时不使用推测解码 ((quando não usar descodificação especulativa)

- 延迟不重要、批次为 1 的离线生成, usando modelo de objetivo puro。
- 输出很短,少于50 词元时,草稿与验证成本占主导.
- 专业领域没有领域训练的草稿头时,alpha 太低──
- 想当然地认为任意两项功能都能组合──应核查所使用的版本的vLLM 兼容性矩阵:v0.18.0 将推测解码与分块预填标记为兼容──

```figure
mx-speculative-tree
```

## 实际应用(Use It)

`code/main.py`针对不同 alfa与草稿长度 K,模拟启用和不启用推测解码的解码循环,印亏平衡 alpha、实测加速比和尾延迟行为──运行多组 (alpha, K),精确观察推测解码何时不再划算──

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-eagle3-rollout.md` De acordo com o modelo de metas  Descrição e desenvolvimento de tráfego  Desenvolvimento de metas  Programa EAGLE-3  Métido de linha de base  Ativação de configuração  Métido alfa  alfa >= 0,55  Imóveis  Monitoramento P99 ITL 

## 练习(Exercícios)

1. 运行 `code/main.py`◊K=5 时,2 倍和3 倍加速分别需要多少alpha?
2. Suponha que o volume de produção seja de 70%  30%  Código                                                                                                                                                                                                                                                      
3. 阅读 vLLM 的 `speculative_config`文档──列出三种模式(草稿模型、EAGLE、N-gram),并核查您使用的vLLM 版本中,它们分别可以与哪些功能组合──
4.  Após o início da EAGLE-3, a média de TIL  reduziu 25%, mas a P99 TIL  aumentou 15%― diagnóstico e proposta de medidas de alívio―
5. 计算 Llama 3.3 70B  EAGLE-3 草稿头显存成本, com运行 Llama 3.2 1B 作为经典草稿相比怎么样?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 推测解码（Speculative decoding） | “草稿加验证” | 低成本模型提出 K 词元，目标模型一次前向验证全部 K 个 |
| 接受率 alpha（Acceptance rate alpha） | “推测接受率” | 目标接受的草稿词元比例，是唯一重要的指标 |
| 草稿长度 K（Draft length K） | “spec k” | 每次目标前向前草稿提出的词元数，典型为 4-8 |
| 验证开销 epsilon（Verify overhead epsilon） | “推测开销” | 验证加重新生成相对纯目标前向的额外成本，随批次增大 |
| EAGLE-3 | “最新 EAGLE” | 2025-2026 年变体，多目标层训练草稿头，聊天 alpha 为 0.6-0.8 |
| `speculative_config` | “vLLM 推测配置” | vLLM V1 的显式启用入口，不默认启用就没有加速 |
| N-gram 推测解码（N-gram spec decode） | “N-gram 草稿” | 在 GPU 上查找提示词 N-gram 起草，兼容分块预填充 |
| 盈亏平衡 alpha（Break-even alpha） | “无收益 alpha” | 推测解码加速收益为零时的 alpha，应在生产并发下观察 |
| 被拒草稿双遍执行（Rejected-draft two-pass） | “重新生成成本” | 草稿被拒后执行两次目标前向，是 P99 尾延迟来源 |

## 延伸阅读(Ler mais)

- [vLLM：推测解码文档](https://docs.vllm.ai/en/latest/features/spec_decode/)- Não .`speculative_config`E V1 分块预填兼容性权威资料──
- [vLLM 推测配置 API](https://docs.vllm.ai/en/latest/api/vllm/config/speculative/)É um bom momento.
- [EAGLE 论文（arXiv:2401.15077）](https://arxiv.org/abs/2401.15077)O que é o "Eagle" original?
- [EAGLE-2 论文（arXiv:2406.16858）](https://arxiv.org/abs/2406.16858)O que é um "projeto de construção"
- [UC Berkeley EECS-2025-224 技术报告](https://www2.eecs.berkeley.edu/Pubs/TechRpts/2025/EECS-2025-224.html)O sistema de ensino superior é um sistema de ensino superior.
- [BentoML：推测解码](https://bentoml.com/llm/inference-optimization/speculative-decoding)A produção é muito mais rápida.
