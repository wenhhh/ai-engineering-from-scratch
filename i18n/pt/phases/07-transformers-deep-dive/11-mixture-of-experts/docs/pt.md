# 混合专家(Mixura de Especialistas, Ministério da Economia)

> 密 70B Transformer 为每词元激活所有参数;671B MoE 每词元只激活 37B,但在各种基准测试中胜出──稀疏性是这十年最重要的扩展思想──

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 7 · 07（GPT）
**Time:** ~45 分钟

## 问题(O problema)

密 推理浮点运算量等于参数乘以 2 ((前向传播) ⋅扩大密模型, cada palavra deve pagar todo o custo── até 2024, modelo da frente bate no muro de cálculo: para ser claramente inteligente, por palavra FLOPs, é necessário que o índice cresça──

混合专家打破 this关联──将每个FFN 替换为 $E$个独立专家,加一个为每词元选择 $k$个专家的路由器──总参数 = $E \times \text{FFN size}$, cada palavra activa = $k \times \text{FFN size}$◊2026 ano típico$E=256$- Não.$k=8$ armazenamento$E$扩展,计算随 $k$扩展──

2026 年前沿模型几乎全是MoE:DeepSeek-V3(总计 671B / 激活 37B) ✓ Mixtral 8×22B、Qwen2.5-MoE、Llama 4、Kimi K2、gpt-oss──Artificial Analysis 独立排行榜前 10 名开源模型全部是MoE──

## 概念(O conceito)

![MoE 层：路由器为每词元从 E 个专家中选择 k 个](../assets/moe.svg)

### 替换 FFN(O swap FFN)

密 Transformador 模块:

```
h = x + attn(norm(x))
h = h + FFN(norm(h))
```

MoE 模块:

```
h = x + attn(norm(x))
scores = router(norm(h))              # (N_tokens, E)
top_k = argmax_k(scores)              # 每词元从 E 个专家中选择 k 个
h = h + sum_{e in top_k}(
        gate(scores[e]) * Expert_e(norm(h))
    )
```

Cada especialista é FFN independente, geralmente chamado de SwiGLU.`k`个专家, obter sua saída de entrada controlada mistura

### 负载均衡问题 (Problema de equilíbrio de carga)

Se o roteador mandar 90% das palavras para especialistas 3, outros especialistas vão ficar com fome.

1. **辅助负载均衡损失（Auxiliary load-balancing loss）**(Switch Transformer、Mixtral)──Add with expert use rate方差比例的惩罚──有效, mas aumentar um superparamento e um segundo grau de sinal──
2. **专家容量与词元丢弃（Expert capacity + token dropping）**(Switch) ⋅ Cada especialista mais tratamento $C \times N/E$O que é que se passa?
3. **无辅助损失均衡（Auxiliary-loss-free balancing）**(DeepSeek-V3)── aumentar cada especialidade que pode ser aprendida, mudar o routers top-k 选择──偏置在训练损失之外更新,不惩罚主目标, é um grande avanço para 2024.

A prática do DeepSeek-V3 é: após cada passo de treinamento, a taxa de utilização de cada especialista de pesquisa é alta ou baixa do objetivo, será desviada.`±γ`△ escolher usar `scores + bias`, para o controlo de portos, a probabilidade de especialistas ainda é constante.`scores`                                                                                                                                                                                                                                                              

### 共享专家(Expertos compartilhados)

DeepSeek-V2/V3 também vai dividir especialistas em *compartilhar* e *rourouvel* duas categorias.

### 细粒度专家(expertos em grãos finos)

经典 MoE(GShard、Switch) 中, cada especialista é um FFN com um volume de FFN.`E`较小(864),`k`较小(12)。

现代细粒度 MoE(DeepSeek-V3、Qwen-MoE) 中, cada especialista é mais estreito, para FFN$E$较大(256+),$k$Também é maior (8+) ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼  ∼ ∼ ∼   ∼ ∼                                                                                                                                                                  $\binom{256}{8} \approx 400$Milhares de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de milhões de

### 成本概况 (O perfil de custos)

Cada palavra, cada nível:

| 配置 | 每词元激活参数 | 总参数 |
|--------|-----------------------|--------------|
| Mixtral 8×22B | ~39B | 141B |
| Llama 3 70B（稠密） | 70B | 70B |
| DeepSeek-V3 | 37B | 671B |
| Kimi K2（MoE） | ~32B | 1T |

DeepSeek-V3 superou quase todos os testes de base, enquanto o Llama 3 70B foi derrotado.**每词元实际激活 FLOPs 更少**◊ Parâmetros mais significa conhecimento mais, ativar FLOPs ◊ Más significa cada palavra que calcula mais.

### 代价:内存(A captura: memória)

Não importa quais especialistas ativados, todos os especialistas estão em GPUs. fp16 do modelo  671B   权重需要约1.3 TB 显存──部署前沿 MoE 需要专家并行(Expert Parallelism):将专家分片到多个 GPU,经网络路由词元──延迟由全互连(All-to-All)通信而非矩阵乘法主导──

```figure
expert-routing
```

## 动手实现(Construir)

参见 `code/main.py` Com base em normas, a construção de níveis de MoE, inclui:

- `n_experts=8`个类 SwiGLU 专家(para demonstração, cada apenas um nível linear)
- Top-k=2 路由
- softmax 归一化门控权重
-  através de cada especialista em posicionamento

`code/main.rs`Rust 移植 version do Rust 移植 é uma versão de Rust 移植, que contém a mesma função e a mesma demonstração, apenas usando o padrão de dados.

```bash
python3 code/main.py
rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson
```

### 第 1 步:路由器(Passo 1: o roteador)

```python
def route(hidden, W_router, top_k, bias):
    scores = [sum(h * w for h, w in zip(hidden, W_router[e])) for e in range(len(W_router))]
    biased = [s + b for s, b in zip(scores, bias)]
    top_idx = sorted(range(len(biased)), key=lambda i: -biased[i])[:top_k]
    # softmax over ORIGINAL scores of the chosen experts
    chosen = [scores[i] for i in top_idx]
    m = max(chosen)
    exps = [math.exp(c - m) for c in chosen]
    s = sum(exps)
    gates = [e / s for e in exps]
    return top_idx, gates
```

偏置影响选择,不影响门控制权重―― é a técnica do DeepSeek-V3:

### 第 2 步: fazer 100 个词元 através do router

Seguir os especialistas activar freqüência. Não há qualquer parcialidade, a taxa de utilização tende;`-γ`, utilizão insuficiente especialistas`+γ`), número de vezes                                                                                                                                                                                                                                                             

### 第 3 步:比较参数量(Passo 3: comparação de contagem de parâmetros)

印印 MoE 配置的密等效参数──仿 DeepSeek-V3:256 个路由专家、1 个共享专家、8 个激活专家,d_model=7168──总参数惊人,激活数是密 Llama 3 70B 的七分之一──

## 实际应用(Use It)

Abraços Face 加载方式:

```python
from transformers import AutoModelForCausalLM, AutoTokenizer
model = AutoModelForCausalLM.from_pretrained("mistralai/Mixtral-8x22B-v0.1")
```

2026 anos de produção, vLLM 原生支持 MoE 路由, SGLang 提供最快专家并行路径──两者均自动处理 top-k 选择与专家并行──

**何时选择 MoE：**
- Esperamos obter uma qualidade de linha de frente em custos de cálculo por palavra mais baixos.
- Há uma existência suficiente de especialistas e infraestrutura de gestão.
- 工作负载侧重词元生成(聊天、代码),而非长上下文(长文档) 』

**何时不选 MoE：**
- 边缘部署:不管激活多少FLOP, gotta pay the entire storage cost──
- 延迟关键的单用户服务:专家路由增加开销──
- 小模型(<7B):O MoE de qualidade vantagem só surge após o cálculo de valor de ativar o parâmetro de aproximadamente 6B 

## 交付成果(Enviá-lo)

参见 `outputs/skill-moe-configurator.md` Esta habilidade baseia-se no orçamento, na formação e na implementação de objetivos, para o novo MEE  escolher E、k 和

## 练习(Exercícios)

1. **简单。**运行 `code/main.py`Observar o que é o uso de especialistas em 50 vezes a nível da geração.
2. **中等。**Usar routers baseados em hash para substituir routers de aprendizagem (definitividade, não precisa de aprendizagem)
3. **困难。**实现组相对策略优化 (Group Relative Policy Optimization, GRPO)式轨迹匹配路由(DeepSeek-V3.2 技巧): registar os especialistas em sugestões,

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 专家（Expert） | “许多 FFN 之一” | 独立前馈网络，其参数专用于 FFN 计算的稀疏部分。 |
| 路由器（Router） | “门控” | 为每词元对各专家打分的小型线性层，再做 top-k 选择。 |
| Top-k 路由（Top-k routing） | “每词元 k 个激活专家” | 每词元的 FFN 计算恰好经过 k 个专家，按门控加权。 |
| 辅助损失（Auxiliary loss） | “负载均衡惩罚” | 惩罚专家使用率倾斜的额外损失项。 |
| 无辅助损失（Auxiliary-loss-free） | “DeepSeek-V3 的技巧” | 只在路由器选择上使用每专家偏置实现均衡，不增加梯度。 |
| 共享专家（Shared expert） | “始终启用” | 所有词元都经过的额外专家，用于捕捉共同知识。 |
| 专家并行（Expert parallelism） | “按专家分片” | 将不同专家分布到不同 GPU，经网络路由词元。 |
| 稀疏性（Sparsity） | “激活参数小于总参数” | 比值 $k \times \text{expert size} / (E \times \text{expert size})$；DeepSeek-V3 为 37/671 ≈ 5.5%。 |

## 延伸阅读(Ler mais)

- [Shazeer 等（2017）：超大规模神经网络：稀疏门控混合专家层（Outrageously Large Neural Networks: The Sparsely-Gated Mixture-of-Experts Layer）](https://arxiv.org/abs/1701.06538)O que é que se passa?
- [Fedus、Zoph、Shazeer（2022）：Switch Transformer：用简单高效的稀疏性扩展至万亿参数模型（Switch Transformer: Scaling to Trillion Parameter Models with Simple and Efficient Sparsity）](https://arxiv.org/abs/2101.03961)O que é que é?
- [Jiang 等（2024）：Mixtral 专家混合（Mixtral of Experts）](https://arxiv.org/abs/2401.04088): Mistura 8×7B
- [DeepSeek-AI（2024）：DeepSeek-V3 技术报告（DeepSeek-V3 Technical Report）](https://arxiv.org/abs/2412.19437)MLA、无辅助损失 MoE 与多词元预测(Multi-Token Prediction, MTP) ⋅
- [Wang 等（2024）：混合专家的无辅助损失负载均衡策略（Auxiliary-Loss-Free Load Balancing Strategy for Mixture-of-Experts）](https://arxiv.org/abs/2408.15664)O estudo foi concluído em 15 de Julho de 2005.
- [Dai 等（2024）：DeepSeekMoE：迈向混合专家语言模型的极致专家专门化（DeepSeekMoE: Towards Ultimate Expert Specialization in Mixture-of-Experts Language Models）](https://arxiv.org/abs/2401.06066)O estudo foi realizado em uma área de investigação e pesquisa.
- [Kim 等（2022）：DeepSpeed-MoE：推进混合专家推理与训练（DeepSpeed-MoE: Advancing Mixture-of-Experts Inference and Training）](https://arxiv.org/abs/2201.05596)O que é o "Professor" de Educação?
