# 梯度累积(Acumulação gradiente)

>  Processamento por micro-bato, em memória não pode ter capacidade de um único treinamento em massa válido                                                                                                                                                                                                                                                 

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 42 至 45 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- 推导有效批量 (Bate efetiva) 恒等式:`effective_batch = micro_batch * accum_steps * world_size`, em um único equipamento utilizado neste curso.`micro_batch * accum_steps`- Não.
-  a realização de um pequeno lote de micro-parceiras, que permitam que a acumulação de dados seja combinada com um lote completo de dados reversos à propagação.
- Última etapa: Sincronização no último passo.
- 阅读吞吐量与有效批量曲线,解释收益递减――

## 问题(O problema)

Você espera que o lote válido seja de 512, porque a curva de perda é mais lisa, o optimizador nesta escala é mais razoável. O acelerador na mesa só pode acomodar 32 amostras, mais não há suficiente armazenamento. O lote é duplicável, o modelo reduzido a metade também é impossível. A indústria desde 2017 usa até hoje a técnica de executar 16 vezes contra-direção de propagação, permitindo que a gradiência na área de acumulamento de parâmetros, o número de acessórios atinja o objetivo.

风险是损失不再与大批次一样. 风险是损失不再与大批次一样. 风险是损失不再与大批次一样. 风险是损失不再与大批次一样. 风险是损失不再与大批次一样. 风险是损失不再与大批次一样. 风险是损失不再与大批次一样. 风险是损失不再与大批次一样. 风险是损失不再与大批次一样. 风险是损失不再与大批次一样. 风险是损失不再与大批次一样. 风险是损失不再与大批次交叉. 直接累加 16 小批次交叉,将得到完整批次损失的16 倍. 不缩小时梯度方向正确,幅度却错误,优化器步步长长了16 倍. 修复只需要一次除法,也很容易忘掉.

## 概念(O conceito)

```mermaid
flowchart LR
  start[开始] --> zero[清空梯度]
  zero --> mb1[微批次 1：前向 + 缩放后反向]
  mb1 --> mb2[微批次 2：前向 + 缩放后反向]
  mb2 --> dots[...]
  dots --> mbN[微批次 N：前向 + 缩放后反向 + 同步]
  mbN --> step[优化器更新]
  step --> next[下一个有效步骤]
```

- Não sei.

- Cada pequeno lote de perdas está em`backward()`Antes de`accum_steps`PyTorch 默认将梯度累加到 `param.grad`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,
- Após a última bateria de contra-direção de propagação, cada bateria válida apenas desencadeia uma atualização do optimizador.
- 优化器状态 (→ 动量缓冲区、Adam 矩) cada passo válido é avançado uma vez, e não uma vez por cada lote, caso contrário, o índice de média móvel exponencial (→                                                                                                                                                                                                                                      
- Em um único dispositivo, isto é apenas gestão contábil; em vários grupos de processos, o mesmo modelo não será o último lote de processos envolvidos.`no_sync`上下文,跳过梯度全归约(All-reduce) ・・・最后微批次一次归约全部累积梯度, evitar pagar N 次网络成本。

### Use代码证明等价性 (a prova de equivalência no código)

```python
loss = criterion(model(x_full), y_full)
loss.backward()
opt.step()
```

É o que significa:

```python
for x, y in chunks(x_full, y_full, n):
    scaled = criterion(model(x), y) / n
    scaled.backward()
opt.step()
```

∆ diferença apenas provém do ponto de procura e da ordem                                                                                                                                                                                                                                                        `equivalence_check`No final, o maior diferença absoluta é menor que 1e-4, verificando isso.

### 成本在哪里 (onde o custo vai)

Cada micro-boto precisa de uma vez para frente e para trás de propagada.`outputs/accum-curve.json`A curva de produção mostra o que ocorre no que diz respeito ao crescimento de massa:

```mermaid
flowchart TD
  micro[固定微批次] --> small[累积少：损失噪声预算低，优化器频繁更新]
  micro --> large[累积多：损失平滑，优化器少更新]
  small --> sps1[每秒样本数在硬件上限饱和]
  large --> sps2[每秒样本数仍达到硬件上限]
  sps1 --> note[每次优化器更新的总样本数随累积线性增长]
  sps2 --> note
```

Não há receita gratuita.`accum_steps`O aumento da quantidade de produtos e serviços de qualidade é o resultado de uma redução do número de produtos e serviços de qualidade.

```figure
cc-grad-accumulation
```

## 动手实现(Construir)

`code/main.py`É possível fazer entrega, fazer três coisas.

### 第 1 步:等价性检查(Passo 1: verificação da equivalência)

`equivalence_check()`Usando a mesma semente, construem duas cópias da mesma rede. Uma vez, a frente e para frente, processam 16 batches de amostras, a outra processam quatro blocos de dados de cada 4 amostras, e a perda será dividida em quatro.`max_abs_diff < 1e-4`- Não.

### 第 2 步:末步同步模式(Passo 2: padrão de sincronização no último passo)

`train_one_optimizer_step`Passa por pequenos grupos, exceto o último, todos entram.`no_sync_context(model)` Em um único processo, não há operação; em um conjunto de dados distribuídos, o sistema de gestão de contas é igual.`sync_counter`记录离开 no_sync 范围次数;N 个微批次, per有效步骤计数为一,而不是N。

### 第 3 步:吞吐量曲线(Passo 3: a curva de rendimento)

`sweep_effective_batches`Em unidades de micro-grupo e de um conjunto de etapas acumuladas de operação do mesmo modelo, cada configuração registra:

- `samples_per_sec`: Total de amostras processadas, dividido em tempo de consumo real
- `median_step_ms`: 50 percentual de cada passo válido
- `sync_calls`: execução de pontos de comunicação coletiva
- `avg_loss`: Perda média de cada passo de análise

输出写到 `outputs/accum-curve.json`, pode ser usado em blocos de notas.

运行:

```bash
python3 code/main.py
```

脚本依次印等价格差值、扫描表格和JSON 路径,退出码为零──

## 实际应用(Use It)

Em um treino de produção, a gradiência acumula-se por um regimento de controle.`accumulation_steps = effective_batch // (micro_batch * world_size)` Este curso não permite o uso de um quadro também envolve o mesmo ciclo, os passos ainda são: redução de perdas ▌ não-finais batches saltando ▌ acumulação ▌ renovando novamente ▌

实际使用的三种模式:

- 微批次大小按占满设备内存选择──更小浪费加速器计算周期,更大会崩──
- Éficaz em termos de taxa de aprendizagem. É necessário que a taxa de aprendizagem seja reduzida a uma taxa de pre-calor.
- 累积次数连接二者, também não é o único parâmetro de um data loader capaz de freely adjust durante a operação.

## 交付成果(Enviá-lo)

`outputs/skill-gradient-accumulation.md`记录操作方案, facilita o acesso de companheiros a novos armazéns:`accum_steps`缩放,非末微批次跳过优化器同步, cada batch válido atualiza uma vez o optimizador, em JSON 记录吞吐量与有效批量,让权衡可见――

## 练习(Exercícios)

1. - Não .`--num-steps 100`Re-escaneamento, desenho por segundo número de amostras e relação de massa válida.
2. 添加错误缩放变体(不做除法), demonstrar o primeiro passo em relação ao valor diferencial de referência.
3. Usar o AdamW  substituir SGD, confirmar o estado do optimizador por cada passo válido avançar uma vez, e não por cada pequeno lote de uma vez.
4. 引入真实  Introdução real`DistributedDataParallel`包装器,将 `no_sync_context`路由到其方法── confirmar cada bateria válida de sincronização_calls  reduzir N-1──
5. 修改等价性检查,比较不同分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分分

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 微批次（Micro batch） | 前向传播的批次 | 单次前向传播中能放入内存的切片 |
| 累积步数（Accum steps） | 每步反向传播次数 | 一次优化器更新前累加的反向传播次数 |
| 有效批量（Effective batch） | 批量 | 微批次大小乘累积步数再乘数据并行进程总数 |
| 损失缩放（Loss scaling） | 除以 N | 每微批次做除法，使梯度总和匹配完整批次 |
| 末步同步（Sync on last） | 跳过其余 | 只在窗口最后一次反向传播执行梯度集合通信 |

## 延伸阅读(Ler mais)

- PyTorch `DistributedDataParallel.no_sync`文档:末步同步技巧的生产版本──
- Goyal 等人 2017 Big Batch Training Linear Encrementation Research:关注有效批量经典理由──
- PyTorch  problema seguidor: interação entre gradiência acumulada e mistura de precisão contra contração.
- 阶段 19 第 42 至 45 课:本课假定已有的模型、数据加载器、优化器及训练器基础──
- 阶段 19 第 47 课: checkpoint with recovery,让长时间累积训练能应对运行时间限──
