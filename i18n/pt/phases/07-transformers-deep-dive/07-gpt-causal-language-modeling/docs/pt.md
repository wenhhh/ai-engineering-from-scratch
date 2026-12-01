# GPT:因果语言建模(GPT  Modelagem de Língua Causal)

> BERT 看两侧,GPT 只看过去──三角掩码是现代AI中影响最深远的一行代码──

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 02（自注意力），阶段 7 · 05（完整 Transformer），阶段 7 · 06（BERT）
**Time:** ~75 分钟

## 问题(O problema)

语言模型回答一个问题:给定前 `t-1`个词元,第 `t`Como é que a probabilidade de distribuição de um termo é tão grande que o seu texto pode ser gerado por um termo?

Para realizar treinamento de ponta a ponta em toda a sequência, a previsão de cada posição deve depender apenas da posição anterior.

O resultado é que a mascara causal (Causal Mask) conseguiu isso:`-inf`A sua posição é de 0, mas depois, cada posição pode apenas se concentrar em si mesma e em sua posição anterior.

GPT-1(2018)、GPT-2(2019)、GPT-3(2020)、GPT-4(2023)、GPT-5(2025)、Claude、Llama、Qwen、Mistral、DeepSeek、Kimi, são todos com o mesmo ciclo de apenas resolver o processo de transformação.

## 概念(O conceito)

![因果掩码形成三角注意力矩阵](../assets/causal-attention.svg)

### Mascara.

给定长度为 $N$de sequência, construção$N \times N$- Não .

```math
M_{ij} = \begin{cases} 0 & \text{if } j \le i \\ -\infty & \text{if } j > i \end{cases}
```

Em suavemax`M`Adição ao número de atenção inicial.$\exp(-\infty) = 0$, o peso da posição obstruída é de zero. A linha da matriz de atenção é apenas a distribuição de probabilidade da posição anterior.

实现成本: uma vez `torch.tril()`调用──计算耗时:纳秒── impacto sobre todo o domínio:无处不在──

### 三角形从何而来 ((De onde vem o triângulo)

O ocultamento é frequentemente falado como um complemento adicionado à atenção. Não é misterioso que a atenção seja a terceira melhoria da média anterior, enquanto o triângulo apenas escreve a circunferência da média como uma matriz.

**阶段 1：前缀平均。**Última página:$i$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $0 \ldots i$O valor médio é de`out[i] = X[:i+1].mean(0)`△ O mesmo cálculo pode ser feito com uma única matriz multiplicada:

```python
import numpy as np

A = np.tril(np.ones((n, n)))
A = A / A.sum(axis=1, keepdims=True)
out = A @ X
```

$A$- Não .$i$ comportamento $[1/(i+1), \ldots, 1/(i+1), 0, \ldots, 0]$O futuro nunca entrou em busca e procura.

**阶段 2：学习权重。**均平均认为每个过去词元同样相关──用学习到的分数矩阵 `S`│ substituir 1──此时行和不再自然为1, portanto, use softmax 归结每行,而不是除以计数──Softmax 从不输出精确的零,会破坏因果性;除非未来分数以`-inf`输入,因为 `exp(-inf) = 0`- Não .

```python
def softmax(x, axis):
    e = np.exp(x - np.max(x, axis=axis, keepdims=True))
    return e / e.sum(axis=axis, keepdims=True)

S = S + np.triu(np.full((n, n), -np.inf), k=1)
A = softmax(S, axis=1)
out = A @ X
```

O mesmo triângulo, o mesmo caminho, a mesma matriz, a mesma matriz multiplicada.`-inf`O masquerade não é um novo mecanismo, apenas o elemento zero da fase 1 será transformado em softmax 输入域。

**阶段 3：内容相关权重。**阶段 2 中,`S`Em treino, o peso do elemento é igual ao do outro.`S = Q @ K.T / sqrt(d_k)`其他部分不变,掩码、softmax、矩阵乘法完全相同──

Três fases, um invariable: baixos três ângulos de uma linha com uma matriz multiplicada por uma sequência.

```figure
mask-derivation
```

### Não fizemos treinamento, não fizemos treinamento paralelo, não fizemos inferências em série.

Treinamento, para todo o mundo.`(N, d_model)`序列做一次前向传播,计算 N 个交叉损失(每位置一个),求和并反向传播──沿序列并行, portanto, GPT 训练能够扩展:一次 GPU 计算可处理单批 1M 个词元──

推理时逐词元生成──输入 `[t1, t2, t3]`- Não .`t4`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,`[t1, t2, t3, t4]`- Não .`t5`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,`[t1, t2, t3, t4, t5]`- Não .`t6`△Keyvalue缓存(KV Cache,第 12 课) 保存 `t1…tn`O concebido estado, evitar cada passo de recalculação. Mas o teor de profundidade de linha é igual à extensão de saída, que é o custo de auto-regressão, também é o motivo pelo qual o código se tornou o problema de todos os grandes modelos de linguagem.

### 损失:错位一个词元(A perda  mudança por uma)

给定词元 `[t1, t2, t3, t4]`- Não .

- 输入:`[t1, t2, t3]`
- 目標:`[t2, t3, t4]`

Para cada posição .`i`计算 `-log P(target_i | inputs[:i+1])`, re-requer e, ou seja, obter a intersecção de toda a sequência.

Todos os modelos de Transformador que você já ouviu são feitos com este tipo de perda de treinamento.

### 解码策略(estratégias de decodificação)

Depois de treinar, a escolha é mais importante do que as pessoas pensam.

| 方法 | 作用 | 使用时机 |
|--------|--------------|-------------|
| 贪心（Greedy） | 每步取最大值位置 | 确定性任务、代码补全 |
| 温度（Temperature） | 逻辑值除以 T 后采样 | 创作任务；T 越高，多样性越强 |
| Top-k | 仅从概率最高的 k 个词元采样 | 去掉低概率尾部 |
| Top-p（核采样，Nucleus Sampling） | 从累计概率 ≥ p 的最小集合采样 | 2020 年后的默认方案，适应分布形状 |
| Min-p | 保留满足 `p > min_p * max_p` 的词元 | 2024 年后使用；比 top-p 更擅长排除长尾 |
| 推测解码（Speculative decoding） | 草稿模型提出 N 个词元，大模型验证 | 相同质量下延迟降低 2–3 倍 |

2026 ano, min-p 配合温度 0.7 é o valor razoável de um modelo de peso aberto.

### GPT 配方为何有效(O que fez funcionar a "receita do GPT")

1. **仅解码器。**Não há código, cada nível é um esforço.
2. **扩展。**124M → 1.5B → 175B → 万亿──Chinchilla 扩展定律 (第 13 课) dizer-te como花计算预算──
3. **上下文学习（In-Context Learning）。**Em cerca de 6B13B 时涌现, modelo sem necessidade de microeconomia é possível seguir um pequeno exemplo de exemplo.
4. **RLHF。**Baseado em preconceitos humanos, o modelo original de treinamento previo se transformará em um assistente de conversação.
5. **前置归一化、RoPE 与 SwiGLU。**让大规模训练保持稳定――

Desde o GPT-2, a estrutura central não mudou muito. Progressos interessantes ocorreram na data ̇ escala e no treinamento posterior.

```figure
causal-mask
```

## 动手实现(Construir)

### 第 1 步:因果掩码(Passo 1: a máscara causal)

参见 `code/main.py`, só precisa de uma linha:

```python
def causal_mask(n):
    return [[0.0 if j <= i else float("-inf") for j in range(n)] for i in range(n)]
```

Em suavemax, antes de adicioná-lo ao número de concentrações, é o mecanismo inteiro.

### 第 2 步:两层类 GPT 模型(Passo 2: um modelo GPT de 2 camadas)

堆叠两个解码器模块(带掩码自注意力与FFN,没有交叉注意力)。添加词元嵌入、位置编码和反嵌入(Unembedding),后者与词元嵌入矩阵共享权重,这是GPT-2 以来的标准技巧──

### 第 3 步:端到端下一词元预测(Passo 3: previsão do próximo token, de ponta a ponta)

Em 20 palavras, para cada posição gerar um valor lógico.

### 第 4 步:采样(Passo 4: amostragem)

实现贪心、温度、top-k、top-p、min-p──对固定提示词分别运行并比较输出──一个采样函数约10 行──

## 实际应用(Use It)

PyTorch 惯用写法 de 2026:

```python
from transformers import AutoModelForCausalLM, AutoTokenizer
model = AutoModelForCausalLM.from_pretrained("meta-llama/Llama-3.2-3B-Instruct")
tok = AutoTokenizer.from_pretrained("meta-llama/Llama-3.2-3B-Instruct")

prompt = "Attention is all you need because"
inputs = tok(prompt, return_tensors="pt")
out = model.generate(
    **inputs,
    max_new_tokens=64,
    temperature=0.7,
    top_p=0.9,
    do_sample=True,
)
print(tok.decode(out[0]))
```

 interno `generate()`执行前向传播,取最终位置逻辑值,采样下一词元并追加,然后重复──所有生产大语言模型推理技术(vLLM、TensorRT-LLM、llama.cpp、Ollama、MLX) todos realizaram o mesmo ciclo, e realizaram uma grande quantidade de otimização:

**GPT 与 BERT，各用一行解释：**GPT 预测 $P(x_t \mid x_{<t})$,BERT 预测 $P(x_{\text{masked}} \mid x_{\text{unmasked}})$                                                                                                                                                                                                                                                              

## 交付成果(Enviá-lo)

参见 `outputs/skill-sampling-tuner.md` Esta habilidade para a nova geração de tarefas selecionar parâmetros, e marcar quando deve determinar o código de execução.

## 练习(Exercícios)

1. **简单。**运行 `code/main.py`,verificação softmax 后因果注意力矩阵为下三角──抽查第 3 行,它应只在第 03 列有权重──
2. **中等。**实现宽度为 4 的束搜索(Beam Search) ―― 在 10 个短提示词上比较beam-4 与贪心的困惑度──束搜索总能胜出吗?
3. **困难。**实现推测解码: usar um modelo de dois níveis para gerar um esboço, um modelo de seis níveis de verificação.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 因果掩码（Causal mask） | “三角形” | 向注意力分数添加上三角 `-inf` 矩阵，使位置 `i` 只看到位置 `≤ i`。 |
| 下一词元预测（Next-token prediction） | “损失” | 每个位置上，模型分布相对于真实下一词元的交叉熵。 |
| 自回归（Autoregressive） | “每次生成一个” | 将输出反馈为输入；只有训练时并行，生成时不并行。 |
| 逻辑值（Logits） | “softmax 前的分数” | 语言模型头在 softmax 前的原始输出，采样基于这些值。 |
| 温度（Temperature） | “创造力旋钮” | 逻辑值除以 $T$；$T \to 0$ 为贪心，$T \to \infty$ 为均匀分布。 |
| Top-p | “核采样” | 将分布截断为概率和 $\ge p$ 的最小集合，再从剩余部分采样。 |
| Min-p | “比 top-p 更好” | 保留满足 `p ≥ min_p × max_p` 的词元；截断阈值随分布尖锐程度适应。 |
| 推测解码（Speculative decoding） | “草稿与验证” | 低成本模型提出 N 个词元，大模型并行验证。 |
| 教师强制（Teacher forcing） | “训练技巧” | 训练时输入真实的前一词元，而非模型预测，是序列到序列语言模型的标准做法。 |

## 延伸阅读(Ler mais)

- [Radford 等（2018）：通过生成式预训练改进语言理解（Improving Language Understanding by Generative Pre-Training）](https://cdn.openai.com/research-covers/language-unsupervised/language_understanding_paper.pdf)GPT-1:
- [Radford 等（2019）：语言模型是无监督多任务学习者（Language Models are Unsupervised Multitask Learners）](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf)GPT-2:
- [Brown 等（2020）：语言模型是少样本学习者（Language Models are Few-Shot Learners）](https://arxiv.org/abs/2005.14165)GPT-3 与上下文学习──
- [Leviathan、Kalman、Matias（2023）：通过推测解码实现 Transformer 快速推理（Fast Inference from Transformers via Speculative Decoding）](https://arxiv.org/abs/2211.17192)O que é que é que é?
- [HuggingFace 的 `modeling_llama.py`](https://github.com/huggingface/transformers/blob/main/src/transformers/models/llama/modeling_llama.py)O código de código é o código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de
