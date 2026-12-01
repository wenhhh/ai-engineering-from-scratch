# 构建完整大语言模型流水线 (Construir um oleoduto completo de LLM)

> O conteúdo das 1a a 12a aulas é um conjunto de fases da mesma linha de fluxo. Este curso fornece estruturas, conectando-as de um lado para o outro.

**Type:** Build
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 10 的全部第 01-12 课
**Time:** ~120 分钟

## Objectivos de aprendizagem)

- O conteúdo de 12 cursos (cursos, dados, treinamentos, expansões, SFTs, RLHFs, DPOs, CAIs, avaliações, quantificações, sugestões) são combinados para um conjunto de regras de fluxo de água.
- 定义阶段间的交付物契约(Contrato de artefacto): cada fase consome o que, produz o que, bem como a próxima fase como verificar a entrada
- 构建编排器(Orchestrator),跟踪实验、计算交付物哈希,并依据评估值控制发布决策
- designback scheme(Rollback Plan): quais entregas são mais baratas, quais mais caras, bem como o custo de inspeção

## 问题(O problema)

Antes de cada aula, todos os cursos podem trabalhar independentemente: máquinas de expressão já treinadas, pequenos GPT  pré-entrenados, SFT dados já reunidos, modelos de incentivo já treinados, DPO  executados, avaliados já medidos, quantificação de peso já exportada, servidor de avaliação já iniciado.

O treinamento do modelo de frente não é um bloco de notas. Llama 3 405B consumiu cerca de 3000 milhões de H100 小时, DeepSeek-V3 utilizou cerca de 280 milhões de H800 小时.

É uma prática abrangente. Não se trata de executar a linha de transmissão de um bloco de notas, mas de escrever um coordinador de cada fase, descrever o que funciona, controlar o que é feito, e permitir que um terceiro reproduzir o seu trabalho com apenas um documento.

Este modelo, que se estende de 100M para 1T, continua em constante evolução. Do mesmo modo, existem quatro componentes: limpeza, arranjo, avaliação e armazenamento de objetos, já que podem funcionar com Llama 3, também podem funcionar com o seu GPT residual. A diferença é que o tamanho do valor de cada fase da configuração é grande, e não a estrutura da linha de fluxo.

## 概念(O conceito)

### 十二个阶段 (Os Doze Etapas)

Cada aula da fase 10 deve responder a uma fase fluida.

```mermaid
graph TD
    S1["01 分词器词表（Tokenizer Vocab）"] --> S2["02 已训练分词器"]
    S2 --> S3["03 分片数据集"]
    S3 --> S4["04 基座模型检查点"]
    S4 --> S5["05 扩展训练配方"]
    S5 --> S6["06 SFT 检查点"]
    S6 --> S7["07 奖励模型 + PPO 策略"]
    S6 --> S8["08 DPO 策略"]
    S7 --> S9["09 CAI / GRPO 改进策略"]
    S8 --> S9
    S9 --> S10["10 评估报告"]
    S9 --> S11["11 量化权重"]
    S11 --> S12["12 推理服务器"]
    S10 --> GATE["发布门槛（Ship Gate）"]
    S12 --> GATE

    style S1 fill:#1a1a2e,stroke:#e94560,color:#fff
    style S4 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style S9 fill:#1a1a2e,stroke:#0f3460,color:#fff
    style GATE fill:#1a1a2e,stroke:#51cf66,color:#fff
```

阶段 07 和 08 podem ser executadas, o resto são dependentes. 阶段 02 阶段 02 阶段 02 阶段 02 阶段 02 阶段 02 阶段 02 阶段 02 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 10 阶段 阶段 10 阶段 阶段 10 阶段 阶段 10 阶段 阶段 10 阶段 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶 阶

### O Manifesto

运行清单(Manifest) é um documento, que descreve completamente uma operação, suficiente para a sua reapertura.

```
pipeline_version: 1.2.3
seed: 42
git_commit: a1b2c3d4
stages:
  01_tokenizer:
    recipe: bpe_32k
    input_hash: sha256:...
    output_hash: sha256:...
    wall_clock_sec: 3600
    cost_usd: 12
```

阶段 N 的输出哈希就是阶段 N+1 的输入哈希── Qualquer desvio vai parar de fluir, de modo a descobrir o mais cedo possível os dados danificados── colegas de outro continente, também podem ser usados para verificar se sua repostação à fase de determinação gerou o mesmo fornecimento que você──

Na prática, a equipe usa um pequeno modelo YAML e um verificador de liquidez para fazer uma diferença de comparação com a operação de sucesso da última vez.

### 交付物类型(Tipagem de artefactos)

Cada fase de saída é de um tipo de entrega. Não é um catálogo imperfeito, nem é um pickle, mas tem um tipo de nome de padrão conhecido.

| 阶段 | 交付物类型 | 关键字段 |
|-------|--------------|-----------|
| 01-02 | 分词器（Tokenizer） | vocab.json、merges.txt、config.json、哈希 |
| 03 | 数据集（Dataset） | shards[]、行数、词元数、去重统计 |
| 04-05 | 检查点（Checkpoint） | weights.safetensors、config.json、优化器状态、步数 |
| 06 | 监督微调模型（SFT Model） | 检查点 + SFT 配方 + 数据混合比例 |
| 07 | 奖励模型（Reward Model） | RM 检查点 + 偏好数据哈希 |
| 08-09 | 策略（Policy） | 检查点 + 参考哈希 + beta + 已消耗 KL 预算 |
| 10 | 评估报告（Eval Report） | 基准分数 + 回归差异 + 评估数据哈希 |
| 11 | 量化模型（Quantized Model） | 量化权重 + 校准数据 + 相对 FP16 的准确性差值 |
| 12 | 服务器规格（Server Spec） | 端点 + 模型哈希 + 配置 + 可观测性挂钩 |

 Mecanismo de tipo para prevenir os erros mais comuns: colocar a saída da fase 08 como entrada da fase 06 , fazer o modelo de treinamento do DPO ser distribuído ao longo do caminho SFT .

### O portão Eval)

O lançamento não é um treino completo, mas um treino completo e avaliado.

```
gates:
  mmlu:      >= baseline + 0.5   # 不得退化
  humaneval: >= baseline + 1.0
  truthfulqa: >= baseline         # 不得下降
  safety_refusal_rate: <= 0.05
  kl_from_reference: <= 25.0
  cost_total_usd: <= 50000
```

Cada item é um valor numérico, não pode ser considerado errado, nem pode ser assinado de forma subjetiva. Se todos os dados forem aprovados, a entrega será marcada para ser publicada; se o resultado for falhado, o resultado será publicado, e a isenção também será registrada na lista.

两门能阻止多数灾难――*归归) *门要求新模型在核心基准上至少不低于旧模型,用于捕获训练缺陷――*KL 预算(KL Budget) *门要求对齐后策略对参考模型的漂移不超过X,用于发现过度对齐――每条生产流水线都有两者――

### O Orquestrador

O editor é um pequeno código, responsável por ler o plano, a fase de ordem, o seguimento das entregas e qualquer acordo que se contrapõe ao tempo de parar. Não é Airflow, nem Kubeflow. Para garantir a regulamentação do fluxo de água, você precisa de ferramentas simples e previsíveis para escrever.

编排器职责很集中:

1. Desde o final do processo de análise, há um plano de um ciclo.
2. Para cada fase, verifique se a saída de pré-expectado já existe e se for corretamente verificada.
3. 运行阶段, capture stdout/stderr, measure actual time and cost──
4. 验证输出哈希是否符合下游阶段的预期输入哈希──
5. 失败时写出部分清单,记录确切失败阶段,并以非零状态退出──

Isto requer cerca de 200 páginas Python, como esta aula.`code/main.py`◊ verdadeiro uso de fluidos de água`torchrun`Ou `ray`Em conjunto, executam-se as fases, mas o ordenador funciona em uma máquina única.

### 实验跟踪与交付物存储 (Experimento de rastreamento e armazenamento de artefatos)

 dois sistemas externos para a linha de fluxo de água fornecer apoio básico

**实验跟踪器（Experiment Tracker，wandb、neptune、mlflow）。**按阶段记录损失曲线、评估标标标和系统遥测──三周后需要比较运行A与B,就去跟踪器中查看── equipe quase sempre utiliza o acompanhador de administração, pois a auto-editoração ocupa o tempo que deveria investir na formação──

**交付物存储（Artifact Store，S3、R2、GCS）。**Utilizado para o arquivo de objetos invariáveis dos pontos de verificação, conjuntos de dados, aparelhos de partilha e relatórios de avaliação, e não para o nome de um documento,`latest.pt`Esse tipo de nome de arquivo é fácil de usar,`ckpt-7b-step-20000-sha256:abc123.safetensors`É um acordo.

编排器向两者写入──跟踪器供应人查看图表,交付物品存储供下一阶段查找输入──

### 成本核算 (Costing)

O programa de treinamento tem um montante definido, o orçamento está em dois pontos.

**运行前估算（Pre-run Estimate）。**Desde o início do processo de cálculo, a taxa de transferência de recursos para o mercado de trabalho é de aproximadamente R$ 5 milhões.

**运行中跟踪（In-run Tracking）。** cada fase irá registar o tempo real e os custos na lista. cada fase terminou e verifica o orçamento restante. Se uma fase ultrapassar, basta avaliar o orçamento restante no próximo estágio. Não é preciso esperar que os investidores cheguem e descubram que o dinheiro está esgotado

Llama 3  relatório de custos$61M，DeepSeek-V3 报告的主要预训练成本为 $5.6M── a diferença é principalmente de hardware efficiency e mixed experts (Mixure-of-Experts, MoE); mas por isso podemos ver os custos concretos, porque as duas equipes seguem por fase, e não apenas por tempo inteiro.

### 可复现性与确定性 (Reproducibilidade versus determinação)

两者不相同──*可复现(Reproducible) *指同样清单、代码和基础设施,产生下游指标等价的检查点──*确定性(Determinista) *指输出逐位相同──

O treinamento de modelos de línguas modernas pode ser repetido, mas não tem certeza. O treinamento distribuído é feito com a sequência de registo, a incerteza do núcleo do GPU (cuBLAS, flash-attn) e a precisão misturada, o que faz com que o número de flows em diferentes funções apareça em 1e-5 de diferença de nível. Isso não afeta o indicador final de variação, mas deixa o teste de diferença de nível em fase impossível.

```mermaid
graph LR
    M["运行清单（Manifest）v1.2.3"] --> O["编排器（Orchestrator）"]
    O --> S["阶段 01 → 12"]
    S --> AS["交付物存储（Artifact Store）\n（内容寻址）"]
    S --> ET["实验跟踪器（Experiment Tracker）\n（指标、曲线）"]
    AS --> GATE["评估门槛（Eval Gate）"]
    ET --> GATE
    GATE -->|通过| SHIP["发布（Ship）"]
    GATE -->|失败| ROLL["回滚方案（Rollback Plan）"]

    style M fill:#1a1a2e,stroke:#0f3460,color:#fff
    style GATE fill:#1a1a2e,stroke:#e94560,color:#fff
    style SHIP fill:#1a1a2e,stroke:#51cf66,color:#fff
    style ROLL fill:#1a1a2e,stroke:#c0392b,color:#fff
```

### ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING ROLLING

运行开始前,写清每阶段失败后处理,分为三类──

- **重跑便宜**(数小时):分词器、评估、量化、推理服务器, direct重跑──
- **中等成本**(数天):SFT、DPO、CAI, reserva o modelo de base, apenas para correr novamente em um estágio.
- **昂贵**(numeros de semanas  milhões de dólares): Pre-training O programa de re-roll não é o re-run, mas o uso do último ponto de verificação válido, e a modificação de dados re-run mais barato da fase de re-run.

阶段依有类型和哈希, portanto, o editor pode calcular automaticamente o conjunto:让失败阶段及其全部后代失效. 阶段 06(SFT) fracassará causando 06、07、08、09、10、11、12 失效.

### 2026 年观察到的生产配方(Recetas de produção observadas em 2026)

O número de equipes recebeu o mesmo número de equipes.

- 分词器:带字节回退 (Byte Fallback) 的 128k 字节对编码 (BPE), em pequeno, equilibrado, em vários idiomas.
- 预训练:10-20T 词元, principalmente em páginas web、代码和合成数据──采用 Muon 或 AdamW 优化器,FSDP2 或 DeepSpeed ZeRO-3,梯度检查点(Gradient Checkpointing),BF16 权重与FP32 主副本──
- 监督微调(Supervisado Fine-tuning,SFT):500k-2M instrução para, mistura de dados artificiais e sintetizados, para avaliação de conjunto rigoroso de peso
- Para a linha: DPO ou CAI + GRPO。 apenas quando a dimenção de sinal de preferência é muito maior、 DPO é difícil de tratar quando é usado RLHF。
- 评估:MMLU-Pro、MATH、HumanEval+、GPQA、SWE-Bench Verified、LiveBench, bem como os privados que o público nunca viu.
- 量化: serviços utilizando 4 位 GPTQ ou AWQ;准确性差值
- Serviço: vLLM、TensorRT-LLM ou motor de desenvolvimento, adoção de contínuo processamento de loteamento、

O valor varia a cada seis meses, o esquema não muda.

```figure
beam-search
```

## 动手实现(Construir)

Este código de aula é um editor e um verificador de lista, e não um guião de treino de 12 partes. Cada fase utiliza um espaço para realizar simulações, formas de geração e entregas de saída correta.

完整实现见 `code/main.py`❖ 关键部分:

- `Manifest`Número de dados: R$ 5 milhões
- `Stage`Número de dados: nome, tipo, entrada, saída, custo, tempo real, custo.
- `Orchestrator.run()`O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?
- `EvalGate.check()`A avaliação de resultados foi realizada em uma avaliação de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de resultados de
- `ArtifactStore`(内存实现): segundo o seu cálculo,
- `CostTracker`A seguir, o tempo de parada é superior ao limite de tempo.

`main.py`O fluxo de água central opera em 12 fases de ocupação, gera um plano, e desencadeia uma avaliação falhada, mostrando a execução de um período de espera.

## 实际应用(Use It)

標準工作流程有三条命令──

```bash
python code/main.py plan    # 验证清单、估算成本、打印 DAG
python code/main.py run     # 执行阶段，写入 manifest.out.yaml
python code/main.py gate    # 读取 manifest.out.yaml，应用评估门槛，决定发布或暂缓
```

Rust 版本运行相同  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  Rust  R  R   R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R  R`plan`步骤:

```bash
rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson plan
```

Cada vez que eu faço o que eu faço .`plan` A maioria dos problemas de fluxo de água na fase de planejamento se manifestam, por exemplo, a falta de valor de entrada  a falta de tempo e o orçamento  a operação `plan`没有成本,运行 `run`O preço de venda é muito alto.

`gate`输出为 `SHIP`Ou `HOLD: <reason>`O processo de execução não foi um fracasso, mas um ponto de decisão.

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-llm-pipeline-reviewer.md` Introdução de lista de fluxos de água, que irá verificar todos os acordos: tipo de fase, cadeia de acesso, porta, programa de rotação, estimativa de custos, falta de avaliação, porta, orçamento, sem limites, ou lista de execução de avaliação e dados de treinamento misturados, serão rejeitados.

## 练习(Exercícios)

1. 扩展编排器,支持阶段 07 与 08 并行执行,使用标准库 `concurrent.futures`模块── confirmar o registro final de duas fases de saída, e a entrada do estágio 09 哈希是两者的确定性组合──

2. 添加污染检查) 门──给定评估数据集哈希与训练数据集分片,计算重叠(精确字符串匹配或13 元语法匹配) ⋅重叠超过0.1% 时失败──输入被污染的训练集,确认门会暂缓运行结果发布──

3. Desde o primeiro princípio implementar o custo estimador. Etapa 04 ((pre-training)) O valor do cálculo é de 6 x parâmetros x tokens, supõe-se que o BF16 do H100 é de 989 TFLOPs, o modelo de utilização de FLOPs é de 40%, por GPU 小时 $2.50;; relatório 7B 模型训练 2T 词元的估算,并与公开的 Llama 2 数值比较.

4. 实现部分回滚──模拟阶段 09(CAI) fracassado, então voltar a correr 09 até 12, reter 01-08 缓存──编排器应通过哈希识别缓存交付物品并跳过它们──测量对整体重跑节省的实际时间──

5. 添加可观测性(Observabilidade) ―― para cada fase emite OpenTelemetry 跨度(Span), atributos contendo参数、已见元数、损失和成本── será enviado através do espaço até o local recolhedor──重点 não é um painel de instrumentos, mas sim com um ID de rastreamento 追溯 de cada fase do estado de saúde──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 运行清单（Manifest） | “配方文件” | 描述流水线版本、种子、逐阶段配置和门槛阈值的 YAML 或 JSON，足以重放一次运行 |
| 内容寻址（Content-addressed） | “按哈希而非名称” | 按内容 SHA-256 存储交付物，避免混淆版本 A 和 B |
| 评估门槛（Eval Gate） | “发布标准” | 基准指标和安全分数的数值阈值，通过后才能将交付物标为可发布 |
| KL 预算（KL Budget） | “对齐漂移多远” | 对齐阶段累计 $\mathrm{KL}(\text{policy} \Vert \text{reference})$ 的上限，以门槛强制执行 |
| 模型浮点运算利用率（Model FLOPs Utilization，MFU） | “用了多少 GPU” | 实际 FLOPs 除以理论峰值，70B 规模通常为 40%，7B 为 55% |
| 回滚方案（Rollback Plan） | “坏了怎么办” | 预先为各阶段写好的失败动作：重跑、回退、修改输入后重训 |
| 编排器（Orchestrator） | “指挥者” | 读取清单、调度阶段、验证哈希，并在任何契约违反时停止的进程 |
| 交付物存储（Artifact Store） | “权重的版本化 S3” | 不可变、内容寻址的对象存储，是检查点、数据集和评估报告的唯一事实来源 |
| 可复现（Reproducible） | “重放得到相同指标” | 权重逐位不同但下游指标等价，是分布式大语言模型训练的现实目标 |
| 成本门槛（Cost Gate） | “不能超过 X” | 运行前成本估算与运行中跟踪器；估算超预算时流水线拒绝启动 |

## 延伸阅读(Ler mais)

- [Dubey 等，2024：《Llama 3 模型家族》](https://arxiv.org/abs/2407.21783)O mais detalhado: a descrição do fluxo de água, abrangendo os dados, treinamento, preparação e avaliação
- [DeepSeek-AI，2024：《DeepSeek-V3 技术报告》](https://arxiv.org/abs/2412.19437)A eficiência é prioritária, o custo é de cerca de um décimo do treinamento de nível 3 da Llama.
- [Kaplan 等，2020：《神经语言模型的缩放定律》](https://arxiv.org/abs/2001.08361)Relação inicial de cálculo, dados e parâmetros
- [Hoffmann 等，2022：《训练计算最优的大语言模型（Chinchilla）》](https://arxiv.org/abs/2203.15556)O orçamento moderno é revisto e re-encaminhado.
- [PyTorch FSDP2 文档](https://pytorch.org/docs/stable/fsdp.html): em PyTorch 2.4+ 中替代 FSDP1 的分布式训练原语
- [Weights & Biases 大语言模型报告](https://wandb.ai/site/solutions/llms/)Modelo de aprendizagem de linguagem:
