# 差分注意力 V2(Attenção Diferencial (V2))

> Softmax atenção concentração distribuição de menor probabilidade para cada palavra não correspondente. Depois de transcorrê-lo, o ruído acumula e inunda o sinal. Diferença Transformer.

**Type:** Build
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 7 第 02 课（自注意力）、阶段 7 第 15 课（注意力变体）、阶段 10 第 14 课（架构详解）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- 准确说明 softmax 注意力为什么存在噪音底 (噪楼)),以及为什么它随着下文长度增长──
- 推导差分注意力公式,解释减法为什么能抵消共享噪音分量,同时保留信号──
- As diferenças entre os V1 e V2: quais são mais rápidos, mais simples e mais estáveis, bem como as mudanças que são necessárias para a produção de treinamento prévio.
- Usar Python puro para realizar a diferença de atenção e sintetizar sinais e pesquisas de ruído para verificar a qualidade do ruído.

## 问题(O problema)

标准 softmax Atenção é um assunto de natureza matemática, em grande escala, transformado em problema de execução.`q`, atenção`softmax(qK^T / sqrt(d))` Softmax 永远不能产生精确零值:每个不匹配词元都会获得正概率质量──这些残余概率质量是噪音,随上下文长度增加──在128k词元下,即使每个不匹配词元只占0.0001% 概率,127,999 相加也占总量的13%.

实测表现为注意力头干扰:长上下文检索增强生成(RAG) 幻觉引用,100k 词元检索任务中的中间信息丢失(Lost in the Middle), bem como mais de 32k 后大海捞针(Needle-in-haystack) 基准上的细微准确性下降──差分 Transformer 论文(arXiv:2410.05258, ICLR 2025)

Os três problemas do DIFF V1 deixaram-no incapaz de entrar no fluxo de treinamento prévio: cada passo de código precisa de carregar dois valores de cache; exigir auto-definição CUDA 内核, destruir FlashAttention 兼容性; cada RMSNorm usar 70B acima de tamanho de treinamento de longo prazo não está estável.

## 概念(O conceito)

### Softmax 的噪音底 (O chão de ruído do softmax)

 para consulta `q`Com o que se passa`K = [k_1, ..., k_N]`, atenção

```math
w_i = \frac{\exp(q \cdot k_i / \sqrt{d})}{\sum_j \exp(q \cdot k_j / \sqrt{d})}
```

Não há nada .`w_i`Se eu fosse.`k_i`Com`q`完全无关,分数 `q . k_i`Também não é 0, mas em 0 perto de 0 , os valores variam.`||q||^2 / d` Softmax                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          `O(1/N)`△无关词元总贡献为 `O((N-1)/N) = O(1)`Não é uma pequena quantidade.

模型想要类似硬顶-k 的行为:匹配词元权重高,其他位置接近零──Softmax 太平滑,无法直接做到──

### 差分思想 (a ideia diferencial)

Dividir cada Q e K em duas partes:$Q = (Q_1, Q_2)$- Não .$K = (K_1, K_2)$△计算两个注意力图:

```math
\begin{aligned}
A_1 &= \mathop{\mathrm{softmax}}(Q_1 K_1^T / \sqrt{d}) \\
A_2 &= \mathop{\mathrm{softmax}}(Q_2 K_2^T / \sqrt{d})
\end{aligned}
```

输出:

```math
\mathop{\mathrm{DiffAttn}} = (A_1 - \lambda \cdot A_2) V
```

减法抵消两个图共享的噪声分布――如果两个图在127,000 无关词元上有近似均权重,随时初始化时就这样,这些权重就会抵消――信号,即少数真正相关词元上尖峰权重,只有在两个图中幅相同时抵消;模型训练后不会这样――

`lambda`É um estudo de forma individual.`lambda = exp(lambda_q1 dot lambda_k1) - exp(lambda_q2 dot lambda_k2) + lambda_init`Pode ser negativo.`lambda_init`De acordo com o meu conhecimento, é 0,8 assim.

### Por que isso coincide com a cancelamento de ruído)

Imaginem dois sistemas de gravação de som com ruído, que recolhem as mesmas vozes, e que se relacionam com o ruído de contexto.`lambda`É assim que o aprendizado é equilibrado.

### Diferença entre V1 e V2 (V1 vs V2: a diferença)

V1                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            

V2 irá duplicar o número de cabeças de consulta, manter o KV  não mudar, de cima projeção de empréstimo de parâmetros.$O_W$投影──Tres coisas aconteceram ao mesmo tempo:

1. A velocidade de decodificação é equivalente à linha de base, o arquivo de valor de chave só é carregado uma vez.
2. FlashAttention 无需修改,不用自定义内核──
3. 解码算术强度(Arithmetic Intensity) melhorar, cada um de HBM 载入一字节, executar mais calcular。

O V2 também mudou o V1 para a redução de estabilidade RMSNorm.

### 适用时机(Quando chegar para ele)

| 工作负载 | 收益 |
|----------|---------|
| 长上下文 RAG（64k 以上） | 更干净的注意力图，更少幻觉引用 |
| 大海捞针基准 | 超过 32k 后准确性明显提升 |
| 多文档问答（Multi-document QA） | 减少跨文档干扰 |
| 8k 代码补全 | 收益很小，不值得修改架构 |
| 短对话（< 4k） | 与基线基本无法区分 |

O valor aumenta com a duração da tradução. Quando o ruído é pequeno, a atenção está bem.

### Com 2026 anos outros designs 组合(Como ele se apila com outros botões 2026)

| 特性 | 是否兼容 DIFF V2？ |
|---------|------------------------|
| GQA | 是，V2 增加 Q 头而非 KV 头 |
| MLA（DeepSeek） | 原理上可以，但尚无将两者结合的公开论文 |
| MoE | 是，注意力独立于 MLP 块 |
| RoPE | 是，无变化 |
| YaRN / 长上下文缩放 | 是，正是 DIFF 最有帮助的场景 |
| FlashAttention | V2 兼容，V1 不兼容 |
| 推测解码（Speculative Decoding） | 是，注意力变化对推测解码循环不可见 |

```figure
differential-attention
```

## 动手实现(Construir)

`code/main.py`Usar Python para realizar diferença de atenção.

### 第 1 步: 标准 softmax 注意力(Passo 1: 标准 softmax atenção)

Utilize standard library matrices: listemememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememememem

```python
def softmax(row):
    m = max(row)
    exps = [math.exp(x - m) for x in row]
    s = sum(exps)
    return [e / s for e in exps]
```

### 第 2 步:将 Q、K 拆为两半(Passo 2: divide Q, K em duas metades)

V1 方式是头维度减半; V2 方式是保持头维度、头数翻倍──教学实现为清晰起见采用 V1,数学完全相同,只是维度管理不同──

### 第 3 步: duas ramificações de suavidade 分支再相减(Passo 3: duas ramificações de suavidade + subtração)

```python
A1 = [softmax([dot(q1, k) / scale for k in K1]) for q1 in Q1]
A2 = [softmax([dot(q2, k) / scale for k in K2]) for q2 in Q2]
diff_weights = [[a1 - lam * a2 for a1, a2 in zip(r1, r2)] for r1, r2 in zip(A1, A2)]
out = [[sum(w * v[j] for w, v in zip(row, V)) for j in range(d_v)] for row in diff_weights]
```

Nota: O valor de saída pode ser negativo. Não há problema, o valor de reserva ainda pode ser processado com o símbolo contribuição, posterior V 投投会吸收符号.

### 第 4 步:测量噪声抵消(Passo 4: medição de cancelamento de ruído)

Construir um longo conjunto de 1024 palavras de sinal em uma posição conhecida, restante de preenchimento de ruído.

### 第 5 步: V1 vs V2 参数核算(Passo 5: Contabilidade de parâmetros V1 vs V2)

给定配置 ((hidden=4096  heads=32  heads=128), impressão:

- 基线 Transformer: Q、K、V                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   `hidden * hidden`, MLP é 4 * escondido
- DIFF V1: Q、K                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      `hidden * hidden`- Não, não.`hidden * hidden`, não muda; interior dimen­tão reduzida a metade, aumentada a cada vez `lambda`参数 $(O(\text{heads} \cdot d_{\text{head}}))$- Não.
- DIFF V2: Q`2 * hidden * hidden`- Não.`hidden * hidden`- Não, não.`hidden * hidden`◊ Extra-dimensional$O_W$Antes de projeção, a redução é igual.`lambda`- É o que é?

O custo extra de parâmetros do V2 é aumentado por cada bloco de atenção.`hidden * hidden`- Não.

## 实际应用(Use It)

截至2026年4月,DIFF V2  ainda não apareceu em todos os servidores de produção, mas vLLM e SGLang estão em integração.

- Microsoft 内部长上下文生产模型──
- Multe-je façadas para 256k ou mais
- Em交替层组合 DIFF Atenção e estrutura mista de atenção de janela deslizante。

2026:

- Desde zero treinamento novo modelo, o objetivo válido sobre o texto abaixo é superior a 64k.
- 微调长上下文模型,且评估失败主要来自中间信息丢失――在 Q 投影上进行低排适配 (Low-Rank Adaptation, LoRA), pode ser aproximada de DIFF 结构――

Não adequada à utilização:

- O custo de reestruturação geralmente não é recebível para os pesos já autorizados.
- A primeira é que o volume é inferior a 16K.

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-diff-attention-integrator.md` Uma estrutura de modelo definida, um objetivo de longo prazo, imagens e orçamento de treinamento, gerando uma diferença de atenção para a integração de novos treinamentos ou programas de treinamento de baixa intensidade.

## 练习(Exercícios)

1. 运行 `code/main.py` Verificação de pesquisas sintéticas sobre diferença de atenção de relatório de sinal de ruído superior ao padrão de softmax atenção.

2. Para o modelo de classe 7B ((hidden=4096]], cabeças=32、d_head=128、32 层), calcular o diferencial de parâmetros do DIFF V1、基线 do DIFF V2, mostrar quais componentes aumentam os parâmetros, quais permanecem inalterados¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

3. 阅读DIFF V1 论文(arXiv:2410.05258) 节 3与DIFF V2 Hugging Face 博客第 2 节──用两句话解释V1的逐头RMSNorm为何必要,以及V2为何能移除它而不导致训练发散──

4. 实现消融实验(Ablação): usar `lambda = 0`(pura primeira softmax)`lambda = 1`(Fase completa diminuição) Calculação de diferença de atenção.`lambda`- Não.

5. Para implementar a expansão do ensino, é necessário utilizar 8 cabeças KV e 32 cabeças Q.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 差分注意力（Differential Attention） | “两个 softmax 相减” | 将 Q、K 各拆成两半，计算两个 softmax 图，从第一个中减去经 $\lambda$ 缩放的第二个，再乘 V |
| 噪声底（Noise Floor） | “softmax 非零尾部” | softmax 为每个无关词元分配 $O(1/N)$ 权重，在长上下文中总和为 $O(1)$ |
| lambda | “相减缩放量” | 逐头可学习标量，参数化为 `exp(lq1.lk1) - exp(lq2.lk2) + lambda_init`，可为负 |
| DIFF V1 | “ICLR 2025 版本” | 原始差分 Transformer，为保持参数量而将头维度减半，需要自定义内核，解码较慢 |
| DIFF V2 | “2026 年 1 月修正版” | Q 头翻倍、KV 头不变，解码速度与基线相当，兼容 FlashAttention |
| 逐头 RMSNorm（Per-head RMSNorm） | “V1 稳定器” | V1 在相减后应用的额外归一化，V2 为防止训练后期不稳定而移除 |
| 信噪比（Signal-to-noise Ratio） | “多少注意力被浪费” | 真实信号位置权重与无关位置平均权重之比 |
| 中间信息丢失（Lost in the Middle） | “长上下文故障模式” | 长上下文中间文档的检索准确性下降的经验现象，DIFF 可缓解 |
| 算术强度（Arithmetic Intensity） | “每载入字节的 FLOPs” | V2 通过每次 KV 载入处理双倍查询，提高解码算术强度，对内存受限解码很重要 |

## 延伸阅读(Ler mais)

- [Ye 等：《差分 Transformer》（arXiv:2410.05258，ICLR 2025）](https://arxiv.org/abs/2410.05258)O estudo foi publicado em 18 de janeiro de 2005 e foi publicado em 18 de janeiro de 2009.
- [Microsoft unilm：《差分 Transformer V2》（Hugging Face 博客，2026 年 1 月）](https://huggingface.co/blog/microsoft/diff-attn-v2): produção重写,解码与基线相当,兼容 FlashAttention
- [《理解差分 Transformer 如何释放预训练自注意力》（arXiv:2505.16333）](https://arxiv.org/abs/2505.16333): análise redução de teoricos para o que pode recuperar o treinamento prévio
- [《共享 DIFF Transformer》（arXiv:2501.17900）](https://arxiv.org/html/2501.17900): Parâmetros de partilha
- [Vaswani 等：《注意力就是你所需要的一切》（arXiv:1706.03762）](https://arxiv.org/abs/1706.03762)Transformador baseado em DIFF
- [Liu 等：《迷失在中间》（arXiv:2307.03172）](https://arxiv.org/abs/2307.03172)DIFF Atenção dirigida a longo e baixo
