# 检查点保存与恢复(Checkpoint Salvar e Relançar)

> 訓練中断会终止运行,检查点让它继续;; 原子地保存模型、优化器、调度器、损失历史、步数计与随机生成器状态, para que qualquer momento seja terminado, todos os arquivos válidos permaneçam no disco;;

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 42 至 45 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- O estado de treinamento completo será capturado em carga única, que pode ser recarregada no novo processo.
- Antes de escrever o documento provisório, re-nomear, implementar o armazenamento atômico, não deixar que o que se passa seja escrito até metade do documento.
- Restaurar Python、NumPy 和 PyTorch's random number generator(RNG) estado, fazendo a recuperação de perdas posteriores não se encaixar em uma linha de base interrupta。
- Por não poder colocar em um único modelo de arquivo.

## 问题(O problema)

Você define tarefa de treinamento para funcionar 18 horas, o ajustador irá distribuir o limite de distribuição individual para 4 horas, de modo que todo o treinamento em si é uma série de tarefas de execução.

O material de entrega é um conjunto de documentos que contém todas as informações necessárias para continuar a funcionar: parametros do modelo, estado do optimizador, estado do regulador, perda de cartão histórico, passos atuais, rotas, contato de lote em rotas, bem como todos os RNG de qualquer fonte.

原子保存是契约的另一半──直接写最终文件名,中途崩就留下损坏文件,恢复会读到错误内容──写同目录临时文件重命名,中途崩仍保留此前完善文件──POSIX 文件系统上的重命名是原子的──

## 概念(O conceito)

```mermaid
flowchart TD
  ckpt[检查点载荷] --> m[模型 state_dict]
  ckpt --> o[优化器 state_dict]
  ckpt --> s[调度器 state_dict]
  ckpt --> tr[训练状态：step, epoch, batch_in_epoch, losses]
  ckpt --> rng[随机状态：python, numpy, torch_cpu, torch_cuda]
  ckpt --> meta[wall_saved_at, schema]
  ckpt --> write[原子写入：临时文件再 os.replace]
```

### 五类状态 ((Os cinco baldes do estado)

| 类别 | 重要原因 |
|--------|----------------|
| 模型（Model） | 权重与缓冲区，定义模型本身。 |
| 优化器（Optimizer） | 动量与自适应矩；缺失后下一步就是不同的优化问题。 |
| 调度器（Scheduler） | 学习率在曲线上的位置，余弦调度尤其依赖它。 |
| 训练计数（Train counters） | 步骤、轮次、轮内批次，以及用于看板绘图的损失历史。 |
| RNG 状态（RNG state） | 保证随机失活、数据打乱及模型内任何采样的确定性。 |

### 原子保存 (Atomic save)

```mermaid
flowchart LR
  payload[载荷] --> tmpf[写入 .ckpt.pt.XXXX.tmp]
  tmpf --> rename[os.replace 为 ckpt.pt]
  rename --> done[ckpt.pt 有效]
  crash1[重命名前崩溃] --> orig[ckpt.pt 不变]
  crash2[重命名后崩溃] --> done
```

两条规则──第一, documentos provisórios devem estar em contato com o objetivo e o catálogo, fazer o renome permanecer no mesmo sistema de documentos;跨设备重命名不原子──第二, cada vez tentar usar o único nome provisório, impedir que dois autores se sobrepõam──

### 分片检查点(Pontos de controlo separados)

O modelo é grande, o único arquivo carregado é grande, difícil de carregar e verificar rapidamente, a rede compartilha no meio do caminho de leitura.

```mermaid
flowchart LR
  state[state_dict] --> split[按键轮询拆入 N 个分片]
  split --> s0[model.shard-000.pt]
  split --> s1[model.shard-001.pt]
  split --> sN[model.shard-NNN.pt]
  s0 --> idx[index.json]
  s1 --> idx
  sN --> idx
  meta[meta.pt：optimizer + scheduler + train_state + rng] --> idx
```

索引记录分片数、各分片 sha256 和元数据文件 sha256──任意哈希不符,加载器明确报错──分片可放置不同物理磁盘;元数据很小,优先读取──

### Em sua viagem de recuperação (Resume continua no meio da época)

Salto direto para a próxima rodada de recuperação, vai desperdiçar alguns minutos até um dia de trabalho.`(epoch, batch_in_epoch)`Adi RNG  estado                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         `batch_in_epoch`Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuar. ⇒ Continuing. ⇒ Continuing. ⇒ Continuing. ⇒ Continuing. ⇒ Continuing. ⇒ Continuing. ⇒ Continuing. ⇒ Continuing. ⇒ Continuing. ⇒ Continuing.

```figure
cc-atomic-checkpoint
```

## 动手实现(Construir)

`code/main.py`Fornecer quatro operações básicas e um motor de demonstração.

### 第 1 步: Capture and Recovery RNG  status ((estado 1: captura e restauração do estado do RNG)

`capture_rng_state`返回一个字典, contendo Python `random.getstate`Numero de pessoas.`np.random.get_state`, bem como o estado de caracteres do PyTorch CPU e CUDA 随机数生成器 (RNG) ⋅ todos os componentes são conservados para Python numeral ⋅元组和列表 ⋅NumPy ⋅键数组 ⋅`tolist()`转换), portanto, o carregador do passo 3 não precisa ser contro- sequenciado em qualquer objeto.`restore_rng_state`执行逆向恢复──CPU 张量是 PyTorch RNG 能够读取的 uint8 字节缓冲区──

### 第 2 步:原子保存(Passo 2: salvação atômica)

`atomic_save`Colocar o carregamento no catálogo do objetivo, reutilizar.`os.replace`换成最终名称──`atomic_write_json`Para a secção de índice executar a mesma operação.

### 第 3 步:完整检查点往返(Passo 3: volta completa ao posto de controlo)

`save_checkpoint`O modelo, otimizador, o regulador, o estado de treinamento e o RNG estão em seu livro.`load_checkpoint`Contracarga, volta.`TrainState`△模式字段(Schema field) é um campo de substituição 子: 以后形式变化时提升版本字符串,由加载器分派──

`load_checkpoint`调用 `torch.load(..., weights_only=True)`- Não.`.pt`文件采用 pickle 格式,以 `weights_only=False`Quando o documento não é credível, será executado o código especificado pelo documento. Apenas o peso-carregador aceita a quantidade de carga e o recipiente básico, rejeita outros objetos, portanto, o passo 1 irá preservar o estado de RNG para a lista comum.`ValueError`Não se dependa de que seja.`python -O`移除的 `assert`❖ Por favor, use torcha 2.6 ou updated version:`weights_only=True`A existência de falhas já conhecidas (CVE-2025-32434), esta garantia de segurança depende de 2,6 ̊.

### 第 4 步:分片变体(Passo 4: variante em fragmentos)

`save_sharded_checkpoint`Distribuir o roteiro de chave parâmetro para N 个分片, escrever os segmentos de operações de armazenamento de átomos, reescrever os arquivos de dados que contêm o estado de otimização, regulador e treinamento, bem como a encomenda JSON de armazenamento de segmentos sha256.`load_sharded_checkpoint`Em conjunto, em cada um dos testes, rejeita qualquer análise posterior que esteja fora do catálogo de pontos de verificação.

### 第 5 步: recuperação demonstrativo

`run_resume_demo`训练小模型 `total_steps`步, em `interrupt_at`保存检查点后继续──第二个进程恢复检查点,运行余下步骤──函数返回中断点后两条损失轨迹的最大绝对差──恢复 RNG 后,差值为零或浮点噪声──

运行:

```bash
python3 code/main.py
```

单文件与分片演示都断言最大差小于 1e-4,汇总写入 `outputs/resume-demo.json`- Não.

## 实际应用(Use It)

O modelo aumentou o seu valor e o seu valor foi reduzido para o número de unidades de produção.

 devem ser implementados quatro modelos:

- **使用 `weights_only=True` 加载。**O ponto de verificação do disco compartilhado ou download pertence a entrada incrível.
- **载荷中的模式是字符串（Schema is a string in the payload）。**迁移按它分支; senão, forma de evolução destruirá o antigo funcionamento.
- **每个分片做 sha256（Sha256 every shard）。**O download é o pior erro; o carregador não é um fracasso tão cedo, é um fracasso de arrastar até depois.
- **保存频率必须可靠（Keep checkpoint cadence honest）。**Cada passo é conservado em minutos de intervalo, em menos intervalos.

## 交付成果(Enviá-lo)

`outputs/skill-checkpoint-save-resume.md`Por outro lado, o programa de formação de um novo grupo de estudantes de ensino superior é um dos principais programas de formação de estudantes de ensino superior.`save_checkpoint`, iniciação , ligação`load_checkpoint`, operar em recuperação do fim do ciclo.

## 练习(Exercícios)

1. O que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?`.weight`和 `.bias`O que é melhor para cada um?
2. 扩展保存循环, apenas manter o último K 个检查点并清理更旧的;;
3. 添加 `--ckpt-every-seconds`标志,按实际时间间隔触发保存, não apenas按步骤──
4. Adicionar o caminho de teste do início, todos os pontos de verificação no catálogo de escavação, relatar quais são os deteriorados.
5.  realização `migrate_v1_to_v2`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 原子保存（Atomic save） | “写完后祈祷” | 写同目录临时文件，再用 os.replace 替换目标名 |
| 状态字典（State dict） | “权重” | 以参数名为键的模型参数与缓冲区 |
| 分片检查点（Sharded checkpoint） | “大模型文件” | 每分片一个文件，加元数据文件和带 sha256 的 JSON 索引 |
| RNG 状态（RNG state） | “随机种子” | 捕获 python random、numpy、torch CPU、torch CUDA 状态，而非仅种子 |
| 轮中恢复（Mid-epoch resume） | “重启” | 快进 RNG，从同一轮的下一个批次继续 |

## 延伸阅读(Ler mais)

- POSIX `rename`语义:`os.replace`Base de dependência atômica
- PyTorch `torch.save`和 `torch.load`文档, incluindo 跨设备恢复使用的 `map_location`, e carregamento de documentos de uso incrédulo `weights_only`- Não.
- 阶段 19 第 46 课: 本课检查点载荷能够跨越保存的梯度累积──
- 阶段 19 第 48 课:本方案适应其状态字典格式的分布式包装器.
- Linux 内核 `fsync`文档:原子重命名背后的持久性保证──
