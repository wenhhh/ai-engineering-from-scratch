# 带线性预热的余弦学习率(Cosine LR com Linear Warmup)

> A modulação da taxa de aprendizagem é uma decisão importante apenas segundo a função de perda. O AdamW, em conjunto com a queda de cordas e a pré-calor linear, é o padrão de treinamento do modelo de linguagem moderna: usar um menor passo eficaz durante a primeira milha de vulnerabilidades, subir até o pico de configuração, reaplanar para baixo para perto de zero.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 30–37 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- 实现接入线性预热 (Linear warming) 加余弦学习率调度的 AdamW 优化器──
- Calcule o valor de regulação exacto de qualquer passo, evitando o deslocamento de cada ponto entre os movimentos.
- A nível de aprendizagem, a nível de aprendizagem e a nível de aprendizagem, o nível de aprendizagem e o nível de aprendizagem são observados.
- A partir de agora, o sistema de dados será disponibilizado para todos os usuários.

## 问题(O problema)

O primeiro 1000 vezes de treinamento update波动最大── o peso ainda está perto de inicialização, o segundo estágio no funcionamento do optimizador (o segundo momento) a estimativa ainda não está estável, a escala é grande e barulhenta.

带预热的余弦调度有三个区域――从零步到 零步到 零步到 零步到 零步到 零步到 零步到 零步到 零步到 零步到 零步到 零步到 零步到 零步到`warmup_steps`, taxa de aprendizagem de zero linear ascende ao pico de configuração `lr_max` 〜 `warmup_steps`Até`total_steps`, ao longo do seu caminho,`lr_max` decadência `lr_min`- Não.`total_steps`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `lr_min`, fazendo configurar erros  operar ultrapasso de treinador não vai ficar quieto separado da regulação

O problema é que a modulação é fácil de se tornar um erro de paragem.

## 概念(O conceito)

```mermaid
flowchart TD
  Step[训练步骤] --> Branch{步骤状态}
  Branch -- step <= warmup --> Linear[从 0 线性升至 lr_max]
  Branch -- warmup < step <= total --> Cosine[从 lr_max 余弦衰减至 lr_min]
  Branch -- step > total --> Floor[固定在 lr_min]
  Linear --> Apply[AdamW.step]
  Cosine --> Apply
  Floor --> Apply
  Apply --> GradNorm[计算梯度 L2 范数]
  GradNorm --> Log[步骤日志行]
  Log --> Plot[文本图 + CSV]
```

### 预热公式(Formula de aquecimento)

- Não .`step`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `[0, warmup_steps]`且 `warmup_steps > 0`时, aprendizagem `lr_max * step / warmup_steps` situação de declínio `warmup_steps = 0`视为无预热:零步直接从 `lr_max`開始,立即进入余弦衰减──有些测试框架传入 `warmup_steps = 0`, a revisão da regulação ainda pode produzir curvas disponíveis.

### 余弦公式 (Fórmula de cosinho)

- Não .`step`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `(warmup_steps, total_steps]`时, aprendizagem `lr_min + 0.5 * (lr_max - lr_min) * (1 + cos(pi * progress))`, entre os `progress = (step - warmup_steps) / max(1, total_steps - warmup_steps)`- Não.`step = warmup_steps`- Não .`cos(0) = 1`- Não .`lr_max`, precisamente correspondentes pré-calor final.`step = total_steps`- Não .`cos(pi) = -1`- Não .`lr_min`, precisamente correspondente a decadência final.

A continuidade dos dois pontos não é por acaso.`step`de uma única função, e não de três funções.`lr_max`Quando eu perderia uma fronteira.

### 总步数后的下限 (a praça após os passos totais)

- Não .`step > total_steps`, taxa de aprendizagem manter `lr_min` Capacitação: não se refaça erro, não se refaça, mas se fixar no limite inferior, deixe o treinador registar o aviso.`total_steps`Não é um ciclo.

### Simultaneamente registado nível de frequência e taxa de aprendizagem (Gradiente norma de registro ao lado da taxa)

调度只反映一半训练健康状况,梯度范数是另一半──训练循环逐步记录二者──发散训练的梯度范数会先于损突增;调度好的预热让范数随着学习率线性上升;峰值过激则表现为预热后范数仍然高不低──磁盘数据格式为`step, lr, grad_l2_norm, loss`O CSV é o único registro permanente.

```figure
cap-cosine-warmup
```

## 动手实现(Construir)

`code/main.py`实现:

- `CosineWithWarmup`: por configuração调度提供无状态函数 `lr(step) -> float`- Não.
- `TrainState`O que é que é?`AdamW`优化器和调度包装为一个步骤函数──
- `TrainState.step`A partir de agora, o número de pessoas que estão em situação de risco de morte é de aproximadamente 0,5% do total.`lr(step)`应用于优化器──
- `plot_schedule_ascii`O texto é um texto que pode ser lido.
- `write_schedule_csv`Por exemplo, a taxa de aprendizagem é de 0,5% para cada fase.

底部演示 构建微型 `nn.Linear`模型, em conjuntos de entrada fixa, treinar 20 passos, imprimir taxa de aprendizagem gradual, tamanho e perda de gradiente, e ajustar a coragem para o texto para fazer um exame de saúde visual.

运行:

```bash
python3 code/main.py
```

脚本以零退出, imprimir

## 生产模式 (patrões de produção)

Quatro modos de fazer a regulação se tornarem produtos de produção.

**调度放在配置中，而非代码里（Schedule lives in a config, not in code）。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `warmup_steps`- Não.`total_steps`- Não.`lr_max`- Não.`lr_min` Configuração por conteúdo, torna a regulação reprodutiva;

**步骤计数单调且与轮次解耦（Step counter is monotonic and decoupled from epochs）。**Quando o equipamento de reinicialização de um conjunto de dados ou de um carregador, alguns quadros misturam os passos e rotas.`global_step`, e não contador local. O contador de etapas é um eixo de fixação permanente, por isso a recuperação da operação continuará a partir da posição de regulação correta.

**运行目录中保存调度图（Schedule plot in the run directory）。**Cada treinamento será`outputs/lr_schedule.png`(本课为文本图)写入运行目录──评审浏览目录就能检查调度,无需重运任何内容,从而在PR 阶段发现调度配置错误──

**日志行模式固定（Log row schema is fixed）。** `step, lr, grad_l2_norm, loss`, sequência não muda.

## 实际应用(Use It)

Modelo de produção:

- **先扫描峰值，再扫描其他项（Sweep peak before sweeping anything else）。** `lr_max`Última análise de modelos; melhor`lr_max`Com o modelo grande variação é mais fraca, portanto, o pequeno modelo de varredura fornece um poder de antecipação.
- **预热按总步数比例，而非绝对数量配置（Warmup is a fraction of total steps, not an absolute count）。**两亿步训练若预热 2000 步, quase imediatamente até o pico; 两万步训练使用相同数则预热 10%──按比例(通常13%)配置,调度才能随训时间缩放──
- **刻意让 `lr_min` 非零（Non-zero on purpose）。**Baixo limite para`lr_max`O 10% pode permitir que os melhores aparelhos continuem a aprender.`lr_min = 0`A regulação gerará um bom visual, mas o modelo não completa a curva do treinamento.

## 交付成果(Enviá-lo)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `outputs/skill-cosine-warmup.md`应说明: 哪个配置保存调度、从哪个训练器步骤读取全局计数,以及哪个次 `lr_max`O scan foi feito com o valor da deposição.

## 练习(Exercícios)

1. 添加平方根倒数(Inverse-square-root)调度变体,在200 步玩具训练中比较──哪条曲线最终损失更低?
2. 添加 `--restart`标志, em `total_steps / 2`加入第二次预热──说明热重启(Warm restart) Melhorar ou danificar treinamento de brinquedos──
3. 添加调度连续性单元测试: em `warmup_steps > 0`时,对 `[0, total_steps]`Cada passo, diferença.`|lr(step+1) - lr(step)|`以预热斜率 `lr_max / warmup_steps`和最余弦斜率 `pi * (lr_max - lr_min) / (2 * (total_steps - warmup_steps))`O meio é maior que o limite. O espaço de restantes é menor do que o pré-calor, por isso não se trata de um limite de segurança.
4. Vai fazer o que quiser.`torch.optim.lr_scheduler.LambdaLR`, para torná-lo possível com a estrutura de código.
5. 添加 `--plot-png`- Não, não.`matplotlib`Fotografia real. Fotografia real. Fotografia real. Fotografia real. Fotografia real. Fotografia real. Fotografia real. Fotografia real. Fotografia real. Fotografia real. Fotografia real. Fotografia real. Fotografia real. Fotografia real. Fotografia real. Fotografia real. Fotografia real. Fotografia real. Fotografia real. Fotografia real. Fotografia real. Fotografia real. Fotografia real. Fotografia real. Fotografia real. Fotografia real. Fotografia real. Fotografia real. Fotografia real. Fotografia real. Fotografia real. Fotografia real. Fotografia. Fotografia. Fotografia. Fotografia. Fotografia. Fotografia. Fotografia. Fotografia. Fotografia. Fotografia. Fotografia. Fotografia. Fotografia. Fotografia. Fotografia. Fotografia. Fotografia. Fotografia. Fotografia. Fotografia. Fotografia. Fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fotografia. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot. fot

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 预热（Warmup） | “慢启动（Slow start）” | 前 `warmup_steps` 次更新中，从零线性升至 `lr_max` |
| 余弦衰减（Cosine decay） | “平滑下降（Smooth drop）” | 剩余步骤沿余弦曲线上半部分从 `lr_max` 降至 `lr_min` |
| 下限（Floor） | “训练之后” | 超过 `total_steps` 后固定的 `lr_min` 值 |
| 梯度范数（Gradient norm） | “梯度的 L2” | 拼接梯度向量的欧几里得范数，逐步记录 |
| 全局步骤（Global step） | “调度坐标轴（Schedule axis）” | 重启后保留、驱动调度的单调步骤计数器 |

## 延伸阅读(Ler mais)

- [Loshchilov 与 Hutter，SGDR：带热重启的随机梯度下降（Stochastic Gradient Descent with Warm Restarts，arXiv 1608.03983）](https://arxiv.org/abs/1608.03983)O que é o "resumo"
- [Loshchilov 与 Hutter，解耦权重衰减正则化（Decoupled Weight Decay Regularization，arXiv 1711.05101）](https://arxiv.org/abs/1711.05101):AdamW 参考论文
- [PyTorch torch.optim.lr_scheduler](https://docs.pytorch.org/docs/stable/optim.html#how-to-adjust-learning-rate)Como combinar a função de passo com o frameworm
- 阶段 19 第 42 课: fornecer este módulo de uso do linguagem
- 阶段 19 第 43 课: Com调度 co-evolução de dados carregadores
- 阶段 19 第 45 课: gradiente de corte com AMP, ciclo de baixa camada
