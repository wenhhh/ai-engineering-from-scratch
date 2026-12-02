# 梯度裁剪与混合精度 (Cartação de gradiente e precisão mista)

> Os melhores equipamentos e os ajustamentos de classificação de gradientes são normais, mas geralmente não são. Uma única série de erros pode aumentar o número de gradientes em três níveis, treinamento de precisão misturada e FP16 sobrecarga de peso por causa da perda.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 30–37 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- 计算所有参数梯度的全局 L2 范数,超配置值时原地剪──
- Usar o gradador automático, adicionando a gradoscaler, para que o FP16 possa lidar com a sobreposição.
- 检测损失或梯度中 NaN 和 Inf,跳过优化器步骤并记录──
- Cada passo de graduação de um fator de escalação, fazendo com que um grande número de saltos aconteçam imediatamente.

## 问题(O problema)

O que é que aconteceu ontem, foi que a curva de perda de 8,217 passos subitamente subiu em linha reta. O motivo de um lote de gradientes alcançou 4.200, para o pico anterior, 20 vezes. Não foi cortado, o optimizador este passo vai eliminar o conteúdo do modelo.

混合精度训练(Mixed-precision training) através do FP16 计算前向和大部分反向传播, aumentará a吞吐量 23倍, preço é FP16 índice range narro. 典型梯度在 FP16 中溢出得到 Inf,传播到后层成为 NaN, 下一次优化器更新将所有权重设为 NaN.  PyTorch GradScaler 解决办法是:反向传播前将损失乘以大缩因子,优化器更新前再梯度除以相同因子.

构建难点是正确连接两者──反缩放前剪切,值作用于已缩缩梯度;反缩放后剪切,则 GradScaler 操作顺序很重要──正确顺序为:`scaler.scale(loss).backward()`- Não.`scaler.unscale_(optimizer)`- Não.`clip_grad_norm_`- Não.`scaler.step(optimizer)`- Não.`scaler.update()` Outros procedimentos todos permitem que o ciclo se calme.

## 概念(O conceito)

```mermaid
flowchart TD
  Forward[在 autocast 中前向传播] --> Loss[FP32 损失]
  Loss --> Scale[scaler.scale loss]
  Scale --> Backward[反向传播 FP16 梯度]
  Backward --> Unscale[scaler.unscale optimizer]
  Unscale --> NormCheck[计算全局 L2 范数]
  NormCheck --> Detect{NaN 或 Inf？}
  Detect -- 是 --> Skip[跳步 + 记录 + scaler.update 减半]
  Detect -- 否 --> Clip[将梯度裁剪到 max_norm]
  Clip --> StepOpt[scaler.step optimizer]
  StepOpt --> Update[scaler.update 翻倍或减半]
  Update --> NextStep[下一步]
  Skip --> NextStep
```

### L2 范数 (Norm global L2)

O conjunto L2 é um conjunto de diferentes tipos de variáveis de um determinado grau, e não um conjunto de variáveis.`torch.nn.utils.clip_grad_norm_(parameters, max_norm)`Implementar: A função retorna ao número de paradigmas anteriores ao corte, de modo que esta aula pode simultaneamente registar o valor original e o valor posterior ao corte, diagnosticando que cada passo é indispensável na situação do corte.

### autocast e GradScaler)

`torch.amp.autocast(device_type)`É o gerador de dados, selecionário e executar operações em conformidade com o FP16 (Most Matrix Multiple Operations)`torch.amp.GradScaler(device_type)`Em contra-direção de propagação, pre-apertura de perda, optimização, actualização, pre-apertura de gradiente.

Este curso usa o autocast da CPU, pois o CI pode ser executado.`device_type="cpu"`改为 `device_type="cuda"`, o mesmo modo é possível transferir para CUDA──CPU 上 GradScaler é(Stub):A auto-casta do CPU 默认已采用BF16,无需损失缩放; mas esta aula retém o ponto de调用, fazendo com que a ligação com o GPU 循环 seja o mesmo──

### 检测 NaN 与 Inf(NaN e Inf detecção)

检测分两处──首先反向传播前用 `torch.isfinite`检查损失本身;Inf or NaN 损失不能产生有用梯度,应跳过、不进入优化器──其次在 `scaler.unscale_(optimizer)`后,用 `has_non_finite_grad(...)`扫描未缩梯度,遇到任意 Inf或 NaN 就跳步──两项检查共同覆盖前向和反向传播故障──

### 缩放因子诊断 (diagnóstico de fatores de escalagem)

缩放因子是 GradScaler 内部状态──每步读取 `scaler.get_scale()`, com a taxa de aprendizagem, a taxa de gradiente e a taxa de formação.`2^17`Ou `2^18`附近和──在异常训练中,因子高低振荡,说明梯度时而在范围内、时而越界──不记录就看不到这个诊断信号──

```figure
grad-clip-monitor
```

## 动手实现(Construir)

`code/main.py`实现:

- `clip_global_l2_norm`: embalagem `torch.nn.utils.clip_grad_norm_`, ao mesmo tempo, voltar ao corte de um segundo fator.
- `has_non_finite_grad`:扫描梯度中 NaN 和 Inf de função auxiliar
- `AmpTrainState`: embalagem modelo`AdamW`优化器、GradScaler 和 autocast 设备, fornecido `step(inputs, targets)`, executar o corte completo, a redução e a aproximação das linhas de tubo.
- `StepLog`Com`SkipLog`A estruturação de cada passo.
- 演示: training小型 `nn.Linear`Modelo 20 步,第5 步向梯度 inject Inf,覆盖跳步路径并印日志──

运行:

```bash
python3 code/main.py
```

O livro é um livro de ficção.`STEP`Ou `SKIP`Pelo menos um ato .`SKIP`- Não.

## 生产模式 (patrões de produção)

Quatro modos fazem do ciclo um processo de formação de produção.

**跳步计数用作告警，而非仅日志行（Skip counter as an alert, not a log line）。**Cada treino de pouca quantidade de saltos normais, cada rodada de centenas de vezes deve ser informado: o modelo está em estado de FP16  intolerável, ciclo de correção estática falha。 Este curso segue 1000 步滚跳步率, produção superior a 5% 时应调值班人员。

**裁剪阈值放在配置中（Clip threshold lives in the config）。** `max_norm = 1.0`É um modelo moderno que possui um valor de referência. O valor deve ser colocado na mesma configuração YAML ou JSON.

**范数与调度记录到同一 CSV（Norm log goes to a CSV with the schedule）。**CSV 列为`step, lr, grad_l2_pre_clip, grad_l2_post_clip, loss, skipped, skip_reason, scaler_scale`◊ avaliar os documentos abertos, uma vez que se pode ver a regulação, a variação de gradiente, a redução de fatores e resultados e causas, a lista será dispersa em diferentes documentos, facilmente causando erros de análise.

**即使跳步，每步也执行 `scaler.update()`（Runs every step, even on skip）。**Normalmente, o compressor de compressão passa a aumentar sem contabilidade, pode aumentar o fator de aumento.`update()`É a razão pela qual o fator não mudou.

## 实际应用(Use It)

Modelo de produção:

- **autocast 设备匹配优化器设备（Autocast device matches optimizer device）。**GPU                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `torch.amp.autocast(device_type="cuda")`, CPU usado `torch.amp.autocast(device_type="cpu")`◊ O equipamento de conexão produz erros de tipo silencioso, a performance para a perda de curvatura parece normal, o modelo não aprendeu o conteúdo ◊
- **反向传播前检查损失（Loss check before backward）。** `torch.isfinite(loss).all()`Só é preciso uma vez, o custo pode ser ignorado, o custo pode ser ignorado, o custo pode ser ignorado, mas a perda pode ser ignorada durante todo o treino.
- **在 `zero_grad` 中使用 `set_to_none=True`（Set gradients to None）。**A escala é de`None`Ao invés de zero, deixe o optimizador saltar sobre o cálculo do parâmetro não afetado.

## 交付成果(Enviá-lo)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `outputs/skill-clip-amp.md`应说明训练步骤使用剪值与自动cast 设备、逐步 CSV 在版本控制中的位置,以及生产跳步率告警值──本课交付引擎──

## 练习(Exercícios)

1. Para fazer a síntese de inf, coloque-a em troca de perda real.
2. 添加 `--bf16`模式,将 autocast de FP16 改为 BF16──BF16 指数范围更宽, muito pouco requer perda de compressão;验证相同演示跳步率降至零──
3. Adicionar testes de unidades, confirmar que não ocorreu corte quando, gradiente corte de embalagem retorna corretamente corte de corte antes de fazer o corte de tipo seguinte.
4. Adicionar o cálculo da taxa de salto de janela e o sinal CLI, se continuarem 100 passos acima do valor de configuração, deixem o funcionamento falhar.
5. 接入规范 CSV 写入(`step, lr, grad_l2_pre_clip, grad_l2_post_clip, loss, skipped, skip_reason, scaler_scale`), cada linha de renovação, confirma Ctrl-C 后文件仍完整──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 全局 L2 范数（Global L2 norm） | “裁剪目标（Clip target）” | 所有可训练参数的拼接梯度向量的欧几里得范数 |
| 自动转换（autocast） | “混合精度（Mixed precision）” | 在 `with` 块中选择性以 FP16 或 BF16 执行符合条件的操作 |
| 梯度缩放器（GradScaler） | “损失缩放器（Loss scaler）” | 反向传播前乘损失、优化器步骤前反缩放梯度的辅助组件 |
| 跳步（Skip） | “坏步骤（Bad step）” | 因梯度或损失非有限而拒绝优化器更新，缩放器将因子减半 |
| 缩放因子（Scaling factor） | “缩放器状态（Scaler state）” | GradScaler 当前乘数；连续正常后翻倍，每次跳步减半 |

## 延伸阅读(Ler mais)

- [Micikevicius 等，混合精度训练（Mixed Precision Training，arXiv 1710.03740）](https://arxiv.org/abs/1710.03740)O que é o problema?
- [Pascanu、Mikolov、Bengio，论循环神经网络的训练困难（On the difficulty of training recurrent neural networks，arXiv 1211.5063）](https://arxiv.org/abs/1211.5063)O artigo 1.o é publicado em
- [PyTorch torch.amp.GradScaler](https://docs.pytorch.org/docs/stable/amp.html): 本课包装的缩放器 API
- [PyTorch torch.nn.utils.clip_grad_norm_](https://docs.pytorch.org/docs/stable/generated/torch.nn.utils.clip_grad_norm_.html): 本课使用的剪裁基本操作
- 阶段 19 第 42 课: For loop supplying speech material's downloader
- 阶段 19 第 43 课: Locação de dados de uso circular
- 阶段 19 第 44 课: Modificação do ciclo
