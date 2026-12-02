# 综合实践第 39 课:通过监督微调进行指令调优(Capstone Lesson 39: Instrumento de sintonização por supervisão de sintonização fina)

> Pre-training base model pode continuar a escrever sequência, mas não seguir instruções.`ignore_index=-100`掩蔽指令词元,在200指令回复对上训练,并留出分分上使用完全匹配评估──

**Type:** Build
**Languages:** Python (torch, numpy)
**Prerequisites:** 阶段 19 第 30–37 课（NLP LLM 路线：分词器、嵌入表、注意力块、Transformer 主体、预训练循环、检查点保存、生成、困惑度）
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- Usando expressos limites palavras serão transformados em instruções-reprodução de dados formatizados em uma única sequência de fatores.
- 构建批次整理函数 (construir) Collate função),掩蔽指令词元,使交叉只计算回复词元──
- 按 SFT 目标训练微型变压器 主体,观察评估指标变化──
- 实现遵守回复起始边界的贪心生成 (Gravid generation) 和温度采样生成 (Gravid generation) 实现遵守回复起始边界的贪心生成 (Gravid generation)
- Para a produção completa de cálculos em conjunto, a correspondência exacta.

## 问题(O problema)

Para fazer isso, o modelo básico do treinamento não sabe o que é instrução.`"What is the capital of France?"`, continuará a fazer essa questão, ou outra frase. O modelo domina a linguagem, mas não tem um contrato de formato.

O SFT 契约 é um padrão de código. Cada padrão de treinamento é dividido em três regiões:

```text
<INST> 法国的首都是什么？ <RESP> 法国的首都是巴黎。
```

边界词元是训练时预留的特殊词元──模型学会 `<RESP>` todo o conteúdo posterior é repetido, enquanto o repetido é parte do valorizado

Mas há um problema: se enviar todo o sequência para o sistema de transferência, o modelo também será treinado para prever instruções.

## 概念(O conceito)

```mermaid
flowchart LR
  Pair[指令 + 回复] --> Tmpl[应用模板<br/>INST + RESP 词元]
  Tmpl --> Tokens[词元 ID]
  Tokens --> Mask[损失掩码<br/>指令位置设为 -100]
  Mask --> Model[Transformer 主体 + 语言模型头]
  Model --> CE[交叉熵<br/>ignore_index=-100]
  CE --> Step[反向传播 + 优化器更新]
```

`ignore_index`Sim `torch.nn.functional.cross_entropy`Funções. Qualquer coisa.`ignore_index`O objetivo da posição é contribuir para zero perda e zero gradiente.`-100`◊ Função de montagem por lote para cada amostra`input_ids`(Précédito completo)`labels`(`input_ids`O vice-presidente da Comissão de Direitos Humanos`-100`)。

Antes de se espalhar, o modelo vê a sequência completa, a atenção pode concentrar-se na instrução.

## O número de dados

`main.py`确定性生成 200 instruções-回复对, abrangendo seis classes de tarefas:

- 单次事实问答 (qualquer país)
- 算术
- Lista de produtos
- Uma frase
- 代码(打印、排序)
-  definição

Cada classe de tarefas tem instruções de modelagem e determinação de resposta, é um processo de simplificação.

划分为160 条训练、40 条测试──测试集覆盖全部六类任务,因此可报告每类完全匹配──

## 分词与填充(Tokenisation e Padding)

分词器(Tokenizer) baseado em字节,预留三个特殊词元:

- `INST_ID = 256`O que é o "marcado"?
- `RESP_ID = 257`O seu nome é "Marketing".
- `PAD_ID = 258`Para: para a transformação de lote de carga

序列形式为 `[INST] inst_bytes [RESP] resp_bytes [PAD]*`❖ Batas de organização de funções:

1. Para cada um dos seus exemplos.
2. Encher cada amostra de lote até a maior sequência de lote.
3. Construção`labels`,即移位一位的 `input_ids`(因果语言模型目标),并进行以下处理:
   - 将命令区域替换为 `-100`- Não.
   - O preenchimento do espaço será substituído por`-100`- Não.
   - - Não .`RESP_ID`边界位置本身替换为 `-100`( não treinando modelos pré-estimarem o seu conteúdo)

```mermaid
flowchart TD
  Batch[(样本)] --> Tok[编码 + 插入特殊词元]
  Tok --> Pad[填充到最长]
  Pad --> Shift[标签移位一位]
  Shift --> Mask[将指令／填充／边界<br/>设为 -100]
  Mask --> Out[(input_ids, labels)]
```

移位是标准因果技巧:`input_ids`De posição`i`预测 posição `i+1`, Então `labels[i] = input_ids[i+1]`(输入丢弃最后位置,目标丢弃首位置)

## 训练(Formação)

```mermaid
flowchart LR
  DL[训练加载器<br/>200 对] --> Fwd[前向传播]
  Fwd --> Logits[B x T x V]
  Logits --> Loss[带 -100 掩码的交叉熵]
  Loss --> Bwd[反向传播]
  Bwd --> Opt[Adam 优化器]
  Opt --> Body[(更新后的主体)]
```

循环是标准 PyTorch SFT 循环:Adam、学习率约3e-4至1e-3,在本具上训练十到二十轮,不使用调度器──模型足够小(隐藏维度 96、2个块、最大长度 64),可在CPU上两分钟内训练至收──

Cada rodada em que se deixa o material, é executada uma pequena avaliação e imprimido o correspondimento completo.

## 生成 (Geração)

评估时模型收到命令前  avaliação`[INST] inst_bytes [RESP]`, genere词元直至满足以下任一条件:

- 序列 atingir `max_len`, ou
- 模型触发特殊停止启发式(Stop heurística):连续两个句末字节(`.`- Não.`!`- Não.`?`)。

Este curso fornece um sistema de análise de temperatura e de seleção. É totalmente adequado ao sistema de análise de temperatura, pois a temperatura faz com que os indicadores se acelerem.

## 完全匹配评估 (Avaliação de correspondência exacta)

完全匹配是最严格的文本指标――对预测回复字串做规范化(转小写、除首尾空白、合并双空格),再与按相同方式规范化的参考回复比较── cada amostra tem uma pontuação de 1 ou 0,汇总值为平均数──

O modelo de juiz (Juge Model) completa perfeitamente o correspondimento. O correspondimento completo ainda é útil, pois não tem diferença: se o resultado for 0,7, é que 70% das instruções de teste geraram uma saída de correspondência com o padrão de repetidão por caracteres.

```figure
cc-sft-loss-mask
```

## Você vai construir o que você vai construir)

实现包含一个 `main.py`E testei.

1. `InstructionTokenizer`:带预留特殊词元的字节级编码器,编码指令前或完整数据对──
2. `make_dataset`A produção de dados de 200 de seis tipos de tarefas com sementes fixas.
3. `SFTDataset`Para cada amostra de volta está pronto para ser escondido.`(input_ids, labels)`- Não.
4. `sft_collate`• atividades de preenchimento, construção de lote de volume, instruções e posições de preenchimento`-100`- Não.
5. `TinyGPT`Transformador 主体加绑定或不绑定权重的语言模型头――
6. `train_sft`O processo de avaliação é um processo de avaliação de cada vez.
7. `generate`A partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a partir de agora, a, a.
8. `exact_match`:规范化字符串比较, retornar `[0, 1]`范围的浮点数──
9. `run_demo`A formação de dados, treinamento, avaliação, impressão por classe, sucesso e zero saída.

## Por que a máscara importa?

 sem cobrança, a perda vai considerar a instrução de palavras como objetivo, o modelo por isso aprender a previsão de instruções. Este diferente objetivo vai reduzir o desempenho do modelo em dois aspectos.

## 拓展目标(Street metas)

- 添加学习率预热(Warmup)及后续余弦衰减(Cosine decay)。SFT para a taxa de aprendizagem em comparação com o treinamento previo。
- 添加逐词元损失日志并绘制训练损失曲线──注意早期轮次由模板词元(`<RESP>`、常见前) é dominada, o último período é dominado por palavras de resposta prática.
- A avaliação será alargada para BLEU-1 ou chrF.
- Adicionar um modelo de chat em formato multi-rotor, em que você pode encontrar um exemplo de um tipo de chat.

 Realizar para que você forneça um formato de acordo, encoberta e ciclo.
