# 从零构建 Transformer:综合实践(Construir um Transformer a partir do zero  A Capstone)

> Não me deixe ir.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 7 · 01 至 13，不要跳过。
**Time:** ~120 分钟

## 问题(O problema)

Você já leu todos os artigos, realizou a atenção, muitos divisões, codificação de localização, codificadores e módulos de codificação, BERT e GPT  perda, MOE, KV 缓存. Agora deixe-os trabalhar em conjunto em tarefas reais.

综合实践(Capstone): em um trabalho de construção de línguas de classe alfabética, treinar de ponta a ponta um pequeno só-descodificador Transformer── é ler Shakespeare, gerar novos textos de Shakespeare── modelo é pequeno, no seu bloco de notas é pequeno, não pode ser treinado em 10 minutos; realizar o suficiente de forma correta, transformar o maior conjunto de dados e prolongar o treinamento para obter um modelo de linguagem real──

É o que o Curso de NanoGPT 🏼 Não é original: Karpathy 2023 NanoGPT Curso é um curso de referência que cada aluno escreve pelo menos uma vez realizando.

## 概念(O conceito)

![从零构建 Transformer 的模块图](../assets/capstone.svg)

带注释的架构如下:

```
输入词元 (B, N)
   │
   ▼
词元嵌入 + 位置嵌入                     ◀── 第 04 课（RoPE 可选）
   │
   ▼
┌──── 模块 × L ────────────────────┐
│  RMSNorm                          │  ◀── 第 05 课
│  MultiHeadAttention（因果）        │  ◀── 第 03 + 07 课（因果掩码）
│  残差连接                         │
│  RMSNorm                          │
│  SwiGLU FFN                       │  ◀── 第 05 课
│  残差连接                         │
└────────────────────────────────── ┘
   │
   ▼
最终 RMSNorm
   │
   ▼
lm_head（与词元嵌入绑定）
   │
   ▼
逻辑值 (B, N, V)
   │
   ▼
错位一个词元的交叉熵                  ◀── 第 07 课
```

### 交付内容(O que enviamos)

- `GPTConfig`A concentração de todas as super-parâmetros.
- `MultiHeadAttention`Por exemplo, a tecnologia de processamento de massa pode ser utilizada para a produção de um sistema de processamento de massa.`scaled_dot_product_attention`- Não.
- `SwiGLUFFN`Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Moderno: Mod: Moderno: Moderno: Mod: Mod: Moderno: Mod: Mod: Mod: Mod: Mod
- `Block`O que é o problema é que o que é o problema é que o que é o problema é que o que é o problema é que o que é o problema é que o que é o problema é que o que é o problema é que o que é o problema é que o que é o problema é que o que é o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que o problema é que é que o problema é que o problema é que é que o problema é que é que o problema é que é que o problema é que é que o problema é que é que o problema é que é que é que o problema é que é que o problema é que é que é que o problema é que é que é que é que o problema é que é que é que é que o problema é que é que é que é que é que o problema é que é que é que é que é que é que é que é que o problema é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que está a questão está a questão é que está a questão é que está a seguir.
- `GPT`:嵌入、堆叠模块、语言模型头、generear() ・・・
- 带 AdamW、余弦学习率和梯度剪裁的训练循环──
- Usado em letras do texto de Shakespeare.

### Não entregamos o que enviamos.

- RoPE: 第 04 课已概念性实现──这里为简单起见使用可学习位置嵌入,练习要求转换到 RoPE──
- Cachem de KV: cada passo gerado é dedicado à atenção completa, mais lento mas mais simples.
- Atenção Flash:PyTorch 2.0+ em Input Match`F.scaled_dot_product_attention`- Não.
- MoE: cada módulo de um FFN──第 11 课已介绍 MoE──

### 目标指标(metricas de metas)

Mac M2 笔记本上,4 层、4 头、d_model=128 de GPT em `tinyshakespeare.txt`上训练 2000 步:

-                                                                                                                                                                                                                                                               
- 采样输出具有莎士比亚风格:出现古语、换行及 "ROMEO:" 这样专名──
- 验证损失 (% 10), em conformidade com o treinamento, não foi adequado para o orçamento.

```figure
n5-block-stack
```

## 动手实现(Construir)

本课使用 PyTorch,安装 `torch`É o que eu quero dizer.`code/main.py`❖ 脚本负责:

- 缺少 `tinyshakespeare.txt`时下载,或读取本地副本──
- 字节级字符分词器──
- 按 90/10 划分训练/验证集──
- Em hardware de apoio, usar o ciclo de treinamento de transformação de tipo automático bf16
- O treino terminou.

### 第 1 步: dados(Passo 1: dados)

```python
text = open("tinyshakespeare.txt").read()
chars = sorted(set(text))
stoi = {c: i for i, c in enumerate(chars)}
itos = {i: c for c, i in stoi.items()}
encode = lambda s: [stoi[c] for c in s]
decode = lambda xs: "".join(itos[x] for x in xs)
```

65 个不同字符,词表很小,vocacab_size 可用 4 字节表示──不用 BPE,也没有分词器复杂问题──

### 第 2 步:模型(Passo 2: modelo)

参见 `code/main.py`◊ Modulo de adotamento directo do n° 05                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 

### 第 3 步: training loop (fase 3: ciclo de treinamento)

随机取一批长度 256 的词元窗口,前向传播、错位一个词元的交叉、反向传播、AdamW 更新、记录日志,再重复──

```python
for step in range(max_steps):
    x, y = get_batch("train")
    logits = model(x)
    loss = F.cross_entropy(logits.view(-1, vocab_size), y.view(-1))
    loss.backward()
    torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
    opt.step()
    opt.zero_grad()
```

### 第 4 步:采样(Passo 4: amostra)

给定提示词,反复前向传播, de cima para baixo 逻辑值分布采样,追加并继续──500 个词元后停止──

### 第 5 步:阅读输出(Passo 5: ler a saída)

2000 步后:

```
ROMEO:
Away and mild will not thy friend, that thou shalt wit:
The chief that well shame and hath been his friends,
...
```

Não é a própria Shakespeare, mas tem a forma de Shakespeare.

## 实际应用(Use It)

Esta prática global é uma estrutura de referência.

1. **替换分词器。**Utilize BPE, por exemplo `tiktoken.get_encoding("cl100k_base")`◊ O volume de modelos deve também aumentar ◊
2. **用更大语料训练。**Utilização `OpenWebText`Ou abraçando a cara`fineweb-edu`◊ 125M 参数 GPT 在单张 A100 上训练 10B 词元约需24小时──
3. **添加 RoPE、KV 缓存与 Flash Attention。**Próximo exercício de cada um.

Finalmente, pode ser gerado o fluxo de 125M em inglês GPT. Não é um modelo de vanguarda, mas o mesmo código de rota, apenas de maior escala, é o mesmo que o Karpathy, EleutherAI e Allen Institute em 2026 treinamento e pesquisa de pontos de inspeção.

## 交付成果(Enviá-lo)

参见 `outputs/skill-transformer-review.md` Esta habilidade baseada em 13 课检查从零实现变压器的正确性──

## 练习(Exercícios)

1. **简单。**运行 `code/main.py`, Modelo de verificação O último passo de verificação perda inferior a 2,0 .`max_steps`De 2.000 para 5.000, a perda de certificados continua a melhorar?
2. **中等。**Usar RoPE  substituir-se-á em um local de aprendizagem em emplaçado.`MultiHeadAttention`Introdução ao Q、K  aplicação rotação, treinamento e verificação de perda de verificação pelo menos igual baixa.
3. **中等。**Em um ciclo de produção de KV 缓存──分别有缓存和无缓存产生 500 词元,笔记本实际耗时应改善520 倍──
4. **困难。**Para fazer isso, você pode usar o método de "Multi-Token Prediction" para fazer uma análise de dados.
5. **困难。**Substituir cada módulo de FFN por 4  especialistas em MoE, usando routers e top-2 路由── observar alterações na perda de atividade no mesmo parâmetro 

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| nanoGPT | “Karpathy 的教程仓库” | 约 300 行的极简仅解码器 Transformer 训练代码，是典型参考实现。 |
| tinyshakespeare | “标准玩具语料” | 约 1.1 MB 文本，2015 年以来字符语言模型教程都使用它。 |
| 绑定嵌入（Tied embeddings） | “共享输入/输出矩阵” | 语言模型头权重等于词元嵌入矩阵的转置，节省参数、改善质量。 |
| bf16 自动类型转换（bf16 autocast） | “训练精度技巧” | 前向/反向用 bf16，优化器状态保留 fp32；2021 年以来的标准。 |
| 梯度裁剪（Gradient clipping） | “阻止尖峰” | 将全局梯度范数上限设为 1.0，防止训练爆炸。 |
| 余弦学习率调度（Cosine LR schedule） | “2020 年后的默认方案” | 学习率先线性预热，再按余弦衰减到峰值的 10%。 |
| 模型 FLOPs 利用率（Model FLOP Utilization，MFU） | “模型计算利用率” | 实际 FLOPs / 理论峰值；2026 年稠密 40%、MoE 30% 已很出色。 |
| 验证损失（Val loss） | “留出集损失” | 模型未见数据上的交叉熵，用来检测过拟合。 |

## 延伸阅读(Ler mais)

- [带注释的 Transformer（The Annotated Transformer，Harvard NLP）](https://nlp.seas.harvard.edu/annotated-transformer/)O que é que é o "conhecimento"?
