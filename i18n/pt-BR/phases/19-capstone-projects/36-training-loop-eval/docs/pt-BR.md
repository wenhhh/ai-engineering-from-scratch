# 訓練循環与评估 (Curso de formação e avaliação)

> O ciclo de não-medidação dá uma suposição.`calc_loss_batch`função auxiliar ∞ deixar fora do dados `evaluate_model` avaliar  cada passo executado uma vez `generate_and_print_sample`A pesquisa de determinação, bem como o JSONL 损失日志 de um plano posterior, podem treinar cada um dos seus desenvolvedores no futuro.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 30 至 35 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- 构建训练循环,为下一词元预测 正确对齐输入和目标,计算交叉(Cross-entropy) perda。
- 配置 AdamW, make weight decay (decaimento de peso) (decaimento de peso) (decaimento de peso) (decaimento de peso) (decaimento de peso) (decaimento de peso) (decaimento de peso) (decaimento de peso) (decaimento de peso) (decaimento de peso) (decaimento de peso) (decaimento de peso) (decaimento de peso) (decaimento de peso) (decaimento de peso) (decaimento de peso) (decaimento de peso) (decaimento de peso) (decaimento de peso) (decaimento de peso) (decaimento de peso) (decaimento de peso) (decaimento de peso) (decaimento de peso) (decaimento de peso) (decaimento de peso) (decaimento de peso) (decaimento de peso) (decaimento de peso) (decaimento de peso) (decaimento de peso) (decaimento de peso) (decaimento de peso) (decaimento de peso) (de) (decaimento de peso) (de) (de) (de) (de) (de) (de) (de) (de) (de) (de) (de) (de) (de) (de) (de) (de) (de) (de) (de) (de) (de) (de) (e) (de) (de) (de) (de) (e) (de) (de) (de) (e) (de) (de) (de) (e) (de) (de) (e) (de) (e) (de) (e) (de) (e) (de) (de) (de) (e) (de) (e) (e) (de) (de) (e) (e) (e) (de) (e) (e) (e) (e) (de) (e) (e) (e) (e) (e) (e) (e) (e) (e) (e) (e) (e) (e) (e) (e) (e) (e) (e) (e) (e) (e) (
- 实现线性预热 (→ Aumento do aquecimento linear) 加余弦衰减 (→ A redução do grau de decadência do cosso) 學習率调度,读懂學習率随时变化──
- - Não .`evaluate_model`Em especial, a avaliação de cada operador é comparável.
- Cada passo`generate_and_print_sample`A produção de amostras estática, a obtenção de um resultado mais rápido do que a descoberta de um resultado.
- Perderá a perda gradualmente e perdurará até JSONL, para que possa ser recarregado, desenhado e treinado como um objeto de entrega.

## 问题(O problema)

Apenas imprimir perda, nada mais que fazer, está com três deficiências. Não pode dizer-te se a perda é por causa da razão correta: o modelo pode estar em fase de formação adequada, mas não pode realmente se tornar generalizado. Não pode dizer-te se começa a disseminar.

Este ciclo de aula tem três aspectos: cada passo de medição treinamento batch loss, cada passo de medição deixando batch loss, cada passo de fixação de palavras gerando continuação de escrita.

## 概念(O conceito)

```mermaid
flowchart TB
  D[(词元张量<br/>训练 + 验证)] --> B[构建批次<br/>输入 + 移位一位的目标]
  B --> F[前向传播<br/>逻辑值]
  F --> L[交叉熵<br/>展平批次与时间维度]
  L --> Bw[反向传播]
  Bw --> Cg[裁剪梯度范数]
  Cg --> Step[AdamW 更新]
  Step --> Sched[余弦学习率调度]
  Sched --> JL[追加步骤记录<br/>到 losses.jsonl]
  JL --> Probe{当前是探测步骤吗？}
  Probe -- 是 --> Eval[在验证集执行 evaluate_model]
  Probe -- 是 --> Sample[generate_and_print_sample]
  Probe -- 否 --> Next[下一步]
  Eval --> Next
  Sample --> Next
```

Entre os dois pontos-chave não-observados estão a perda de equilíbrio e a diminuição da divisão de grupos.

### 损失对齐(Loss alinhamento)

模型在每个位置预测下一词元──如果输入批次的词元为 `[t0, t1, t2, t3]`O objectivo é:`[t1, t2, t3, t4]`◊交叉基于展平的 `(batch * seq, vocab)`E o objetivo`(batch * seq,)`計算──忘移位就会训练模型预测自己, 损失虽然趋向零,却学不到有用内容──

### AdamW 衰减分组(AdamW decadência split)

权重减正则化(Regularize)权重张量,但不应作用于归化缩缩缩或偏置──对LayerNorm 缩缩施加减,将逐渐推向零,破坏归化──对偏置施加减在数学上无害,但浪费计算──标准分组是:矩阵形张量(线性权重、嵌入表) use decay, analogo à encoloração ou à câmara de movimento não utiliza参数──

### 预热加余弦调度(Warmup mais cronograma cosino)

预热在100步内将学习率从零升到目标值,让优化器状态有时间建立――余弦衰减在余下步骤将学习率降到零接近,让最后阶段使用小步长微调权重―― é a combinação de调度 mais comum em LLM em peso aberto, pois elimina a maior parte dos problemas de fácil saída nos primeiros mil passos e nos últimos mil passos――

### 留出评估 (a avaliação foi realizada)

`evaluate_model`Em teste de divisão em execução de um número fixo de lote, perda acumulada, retorno após o número de lote. Não é calculado o gradiente, não é permitido o desfecho de tempo.

### 定性采样作为早期信号 (programação qualitativa como sinal inicial)

 training loss decline smoothly  generating sample is completely the same word's model out of the problem  loss curve seems flat generating sample is gradually becoming a coherent word's model is learning  deterministic search is faster than reading the complete curve, capable of capturing the situation of signal omissions

```figure
cap-training-loop
```

## 动手实现(Construir)

`code/main.py`实现:

- `make_batches(token_ids, batch_size, context_length)`O que é o que significa que o "período de entrada" é o "período de entrada" ?
- `calc_loss_batch(model, inputs, targets)`O que é o que se passa?
- `evaluate_model(model, val_loader, max_batches)`Em condições de não-calculação de gradiente, os números de testes de quantidade fixa são devolvidos à perda média.
- `generate_and_print_sample(model, prompt, max_new_tokens)`A função de gerar do texto é:
- `build_param_groups(model, weight_decay)`:生成分成两组的 AdamW 参数列表──
- `cosine_with_warmup(step, warmup_steps, total_steps, max_lr, min_lr)`O nível de aprendizagem é de aproximadamente 2%.
- `train(...)`: execução, ciclo, perpétuação `outputs/losses.jsonl`,并每 `eval_every`步印评估损失和一个样本――
- 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演示: 演

运行:

```bash
python3 code/main.py
```

output inclui a avaliação de perdas e de produção de amostras de cada etapa de exploração, bem como a avaliação final `outputs/losses.jsonl`, pode ser usado`json.loads`Carrega-me.

## 技术(Stack)

- `torch`提供自动微分、优化器和模块──
- `main.py`Na re-realização local do n.o 35`GPTModel` e seu apoio modulo¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

## 实际生产模式 (patrões de produção em estado selvagem)

Três modos de fazer o ciclo de ensino mudar para que possa ser realizado de forma segura.

**梯度范数裁剪不可省略（Gradient norm clipping is non negotiable）。**坏批次(异常数据、学习率突增、数值边界情况) pode produzir uma enorme gradiência, destruindo algumas horas de treinamento.`backward`后,`step`前执行 `torch.nn.utils.clip_grad_norm_(params, max_norm=1.0)`, permite que o optimizador permaneça no alcance de segurança; o valor de corte é ajustável; o valor padrão é aplicável à maioria das configurações.

**使用可恢复的 JSONL 日志，而非 pickle 状态（Resumable JSONL logging, not pickled state）。**Vai perder-se gradualmente.`{"step": int, "train_loss": float, "lr": float}`O JSONL 行保存很耐用:崩后仍留下可读交付物,可用 grep 搜索,三十行 Python 即可绘图,还能读取最后一步恢复训练──pickle 状态绑定到生成文件时的精确模块布局,重构后很容易失效──

**从固定切片获取评估批次（Eval batches drawn from a fixed slice）。**A avaliação de cada um dos processos é totalmente coerente, caso contrário, a perda de avaliação de cada um dos processos é comparada com o modelo de medida, também a medida de mudanças na ordem dos processos.

## 实际应用(Use It)

- Esta aula de ciclo de esqueletos também pode treinar em dados reais 124M modelo.`datasets`风格加载器, ciclo não precisa de modificações.
- JSONL 日志 is going to transformar um treino em um teste de prova.
- A determinação da procura é a análise de base, a perda de quantidade não pode ser substituída.

## 练习(Exercícios)

1. 添加 `weight_decay_groups()`单元测试, confirmation enunciation and biasing parameters into non-default group, linear weight and embedded weight into decay group──
2. Use os caracteres do pequeno texto em seu arquivo substituindo os caracteres do arquivo em seu arquivo, deixe-o ler.
3. Por isso, não é preciso.`max_lr`10% do`min_lr`Baixo limite, redescrever.
4. Além de JSONL 日志外, cada `eval_every`步保存检查点──添加 `resume_from`标志,重新加载模型和优化器状态──
5. Em perda ao lado registro de passo a passo de produção de cada segundo, confirme que ele permanece em estabilização.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 损失对齐（Loss alignment） | “移位一位（Shift by one）” | 输入词元在位置 0..T-1，目标在 1..T；在展平后的形状上计算交叉熵 |
| 衰减分组（Decay split） | “两组（Two groups）” | AdamW 对矩阵形状张量施加权重衰减，对缩放或偏置张量不施加衰减 |
| 预热（Warmup） | “爬升（Ramp）” | 学习率在固定步数内从零升至目标值，让优化器状态得以建立 |
| 评估批次（Eval batches） | “留出批次（Held out batches）” | 验证词元张量的固定切片，脚本启动时切分一次，每次探测使用相同批次 |
| 定性探测（Qualitative probe） | “打印样本（Sample print）” | 每 K 步打印固定提示词的短生成结果，捕捉仅靠损失无法发现的失败模式 |

## 延伸阅读(Ler mais)

- 阶段 19 第 35 课: modelo de ciclo-drive
- 阶段 19 第 37 课:向同一模型加载预训权重──
- 阶段 10 第 04 课(预训练微型 GPT): real data sobre o processo
- 阶段 10 第 10 课 (评估): 交叉损失以外的更广泛评估内容──
