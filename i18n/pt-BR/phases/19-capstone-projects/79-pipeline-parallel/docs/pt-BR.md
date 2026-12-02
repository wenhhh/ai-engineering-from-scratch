# 流水线并行与气泡分析(Análise paralela e bolha do pipeline)

> 张量并行跨级 拆分矩阵乘法,流水线并行跨级 拆分模型,每级 一阶段──微批次沿流水线流动,开始和结束的空时间就是气泡;将它最小化是核心技术──

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 路线 C 第 42–49 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- Para desmantelar o modelo de ordem em N 个阶段, simulara através de N 个 rango de linha de fluxo de água.
- 按GPipe 调度 M 个微批次:先只做前向填充,再反向,并计算气泡比例──
- Com Megatron-LM、PipeDream 调度比较气泡──
- 论证阶段分配: por fase calcular o equilíbrio é mais importante do que o número de números.

## 问题(O problema)

700 mil milhões de parâmetros fp16  Modelo apenas parâmetros precisam de 140 GB, não há consumo de GPU 能装下──ZeRO-3 跨级 分片参数, mas cada vez mais para frente ainda precisa de cada nível todos reunidos 完整层,每层支付 $\log(N)$跳──流水线并行 (→ "parallelismo de pipeline") adotar outro caminho: colocar o modelo em N 阶段, cada um colocado em uma posição.

气泡(Bubble) é o início da linha de fluxo de água, quando esperamos que os primeiros pequenos lotes cheguem à última fase, bem como o fim da fase de espera para os últimos lotes de água em branco.

## 概念(O conceito)

```mermaid
flowchart LR
  R0[rank 0：阶段 0 / 层 0] --> R1[rank 1：阶段 1 / 层 1]
  R1 --> R2[rank 2：阶段 2 / 层 2]
  R2 --> R3[rank 3：阶段 3 / 损失]
  R3 -.反向.-> R2
  R2 -.反向.-> R1
  R1 -.反向.-> R0
```

### GPipe 调度(GPipe programação)

Antes de fazer todo o M 微批次前向填充流水线,再逆序反向排空── cada pequeno lote de atividade deve ser mantido até ao seu contra-directo, portanto, o内存 deve continuar a crescer 线性 M 增长──前向需 M+N-1 周期,反向再需 M+N-1 周期──每段有效工作 2M 周期,气泡 2(N-1) 周期──当前向和反向用各时间单位时,气泡比例为 (N-1) / M+N-1) ─M 远大于 N 可隐藏气泡──

### 1F1B 调度(1F1B programação)

交错执行:某微批次前向一到最后阶段,立即开始其反向并向回流动──每阶段交换一次前向、一次反向──气泡仍然为N-1, mas ativar内存由流水线深度而不是微批次数限制──生产流水线(Megatron、PipeDream) adoção 1F1B──本课先实现更简单的GPipe,将 1F1B 留作练――

### Porquê é importante a computação igual por estágio)

阶段 0 用 50 ms 阶段 1 用 100 ms 时,每周期都受阶段 1 限制。其他阶段 每周期空 50 ms 等它释放。参数相等等是错误维度:Transformer 计算由每层注意力和MLP 主导,嵌层参数多但计算少──应均衡阶段 FLOPs,而不是阶段权重──

### 微批次与批次 (microbatch versus batch)

流水线运行 M 个大小各为 B 的微批次,有效批大小 M*B──流水线一步结束的梯度,就是合并 M*B 个样本的梯度──气泡比例依赖 M,优化器看 M*B──调 M 要权衡气泡(M 大则低) 与微批内存(GPipe 中 M 大使激活内存更高)──

```figure
cd-pipeline-bubble
```

## 动手实现(Construir)

`code/main.py`实现:

- `PipelineStage`: tem um pequeno número de fases`nn.Module`, exposição`forward(activation)`- Não.
- `Pipeline(stages, num_microbatches)`O tempo real é de: utilizando o simulado em cada fase, em fase de simulado em GPipe.
- `bubble_fraction(num_stages, num_microbatches)`:闭式公式 (N-1) /(M+N-1)。
- Quatro fases de apresentação, imprimido por porção de trajetória e proporção de bolhas de ensaio.

运行:

```bash
python3 code/main.py
```

输出: fase e micro-bots de projeção, bem como a relação entre a porcentagem de bolhas e a previsão de fechamento.

## Modelo de produção em silêncio)

Três modos de transporte de água e de transporte de água

**激活检查点与流水线配合。**GPipe em M 个微批次在路上, activar内存 é um micro批次 M 倍――; activar checkpoint em inversor de tempo de pesquisa em frente, para calcular a mudança de内存; ambos combinados para fazer a longa sequência de fluxo de água可行──.

**阶段均衡靠测量，不靠假设。**O grupo de produção analisa os níveis de cálculo reais em hardware de objetivos, e os níveis de cálculo reais são:`--num-layers-per-stage`̇ aceitar a lista, permitindo que os custos de cada nível sejam diferentes em cada fase.

**收发调度必须避免死锁。**Os diferentes estágios são iniciados e terminados em comunicação.

## 实际应用(Use It)

Modelo de produção:

- **Megatron-LM。**O programa de referência de grande escala de fluxos de água, utilizando 1F1B, apoia a quantidade de fluxos de água e a combinação de dados e fluxos de água.
- **DeepSpeed Pipeline。**Com ZeRO 集成;ZeRO-1 + 流水线是最大开放模型的常见组合──
- **PyTorch Pipe。**PyTorch 原生流水线包装器, baseada em `torch.distributed.pipeline.sync.Pipe`- Não.

## 交付成果(Enviá-lo)

Seção 80  课在分片检查点中存逐阶段参数分片── 第 81 课端到端演示组合 DDP + ZeRO + 流水线(理念上如此; 流水线仍为模拟)

## 练习(Exercícios)

1.  Realizar 1F1B, verificando a proporção de bolhas GPipe é igual, mas ativar o interior tem limites.
2. Em modelos mais profundos, analise a realidade por fase do tempo, reequilibrando-se de acordo com a medida real.
3. 跨流水线微批次累积梯度, inspection é igual ao preço do lote inteiro
4. 结结活检查点, Métido de memória decrescente e cálculo custo.
5. 结合流水线与DDP: cada fluid水线 rank 在数据并行组中复制,并推演二维调度──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 流水线（Pipeline） | “沿深度模型并行” | 每 rank 一阶段，激活逐阶段流动 |
| 气泡（Bubble） | “流水线空闲时间” | 开始与结束的 (N-1) 步中，部分阶段无工作 |
| 微批次（Microbatch） | “批次切片” | 一个前向/反向单位；M 增大使气泡缩小 |
| GPipe | “先填后排” | 全部 M 次前向后才反向；激活内存高 |
| 1F1B | “交错调度” | 每阶段一次前向一次反向；激活内存有界 |

## 延伸阅读(Ler mais)

- [Huang 等：GPipe：巨型神经网络高效训练（Efficient Training of Giant Neural Networks）](https://arxiv.org/abs/1811.06965)
- [Narayanan 等：PipeDream：DNN 训练的通用流水线并行（Generalized Pipeline Parallelism for DNN Training）](https://arxiv.org/abs/1806.03377)
- [Megatron-LM 流水线并行（Pipeline parallel）文档](https://github.com/NVIDIA/Megatron-LM)
- 阶段 19 第 76 课:调度使用的发送/recv 原语
- 阶段 19 第 78 课: ZeRO de contacto regular com a corrente de água
