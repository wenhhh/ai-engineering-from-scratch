# 推测解码与 EAGLE(Descodificação especulativa e EAGLE)

> O modelo de linguagem (Large Language Model, LLM) gera um termo, precisa executar bilhões de parâmetros completamente.

**Type:** Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 10 第 12 课（推理优化）、阶段 10 第 04 课（预训练 Mini-GPT）
**Time:** 约 75 分钟

## 问题(O problema)

O modelo de classe 70B em H100 tem um teor de resolução de 40 80 词元/s. Cada palavra precisa de uma pronúncia completa, de alta banda larga, alta memória de banda larga, HBM) para o peso total. O modelo de menor dimensão pode alterar a saída, o volume de grande dimensão não pode ultrapassar a limitação de memória.

A auto-regressão parece natural.`x_{t+1} = sample(p(· | x_{1:t}))`Mas existe uma oportunidade: se o preço barato prevê que o preço seja o mesmo, então pode ser o mesmo.**大模型的一次前向中**验证全部 5 个位置,接受最长匹配前(Prefix)

Leviathan, Kalai, Matias, 2023,  através de sugestões para a implementação do Transformer 快速推理) através de adquisito aceitação/recusar regras para manter o objetivo de distribuição, fazer o método de forma precisa.

## 概念(O conceito)

### 双模型配置 (A configuração de dois modelos)

- **目标模型（Target Model）** `M_p`O modelo de alta qualidade é distribuído por:`p(x)`- Não.
- **草稿模型（Draft Model）** `M_q`Modelo de menor qualidade, distribuído por`q(x)`, tamanho 530 倍──

Cada passo:

1. 草稿模型自归提议 `K`个词元:`x_1, x_2, ..., x_K ~ q`- Não.
2. 目標模型一次前向并行处理全部 `K+1`个位置,为各提议词元产生 `p(x_k)`- Não.
3. 按下述修正拒绝采样 (Refusal Sampling) 规则, de esquerda para a direita aceitar ou rejeitar todos os termos, aceitar
4. Se algum termo for rejeitado, o termo será substituído por outro termo; se não, o termo será rejeitado.`p(· | x_1...x_K)`额外采样一个奖励词元(Togo de bônus) ⋅

草稿 totalmente correspondente quando o objetivo, cada objetivo anterior para obter K + 1 词元; se a primeira posição está errada, só obtém 1 个.

### 精确性规则 (Regular da Exactitude)

推测解码**在分布上可证明等价于从 p 采样**                                                                                                                                                                                                                                                              

```
对每个草稿词元 x_t：
    r ~ Uniform(0, 1)
    if r < p(x_t) / q(x_t):
        接受 x_t
    else:
        从残差分布采样替代词元：(p - q)+ / ||(p - q)+||_1
        停止
```

Entre eles `(p - q)+`Expressão de valor de diferença de pontos.`p ≈ q`) quando a probabilidade de aceitação é próxima de 1; quando não é coincidência, a distribuição residual)`p`- Não.

**贪心情况（Greedy Case）。**Temperatura = 0 时, só precisa de inspecção `argmax(p) == x_t` 相等则接受,否则输出 `argmax(p)`Não parou.

### 预期加速(Expectado Speedup)

Rate de aceitação (Rate of Acceptance)`α`, por objetivo prévio de prévio palavras-favorecidos:

```math
\mathbb{E}[\text{tokens}] = \frac{1 - \alpha^{K+1}}{1 - \alpha} \qquad K = \text{draft length}, \ \alpha \in [0, 1]
```

Em`α = 0.8, K = 4`时, cada vez que você vai para a frente `(1 - 0.8^5)/(1 - 0.8) = 3.36`个词元──一轮目标前向总成本约为 `cost_q * K + cost_p`, é o K 步草稿加一次目标验证──若 `cost_p >> cost_q * K`, porção de massa`3.36× / 1 = 3.36×`- Não.

Os parâmetros verdadeiros são apenas `α`, depende totalmente da qualidade do projecto e do seu objetivo.

### 训练草稿:蒸(Trenagem do Projeto: Distilação)

随机小模型不是好草稿──标准方法是从目标模型蒸(Distillation):

1. 选择小架构:70B 目标配约 1B,7B 目标配约 500M。
2. Em grande texto, o modelo objetivo é executado em um texto.
3. Utilize com objetivo distribuído KullbackLeibler 散度(KullbackLeibler Divergência,KL) treinamento rascunho, em vez de对照真实词元训练──

Resultado: Programação de tarefas`α`Normalmente é de 0,60,8, natural language chat chatting é de 0,70,85, produção em aceleração 23 倍──

### AIGLE:树状草稿与特征复用(AIGLE: Arbitragem + Reutilização de características)

Li、Wei、Zhang、Zhang(2024,EAGLE:

1. O projecto executa K 个串行步骤, cada passo atravessando a rede completa. Mas ele pode ser repetido com características calculadas pela última vez pelo objetivo de verificação, ou seja, estado oculto.
2. 草稿输出线性链──若改为候选树(cada ponto tem várias conjecturas), objetivo é conseguir usar a árvore Atenção mascara (Tree Attention Mask)

A mudança de Eagle-1:
- 草稿输入为目标在位置 t 的最终隐藏状态,而不是原始词元──
- 草稿架构为 1层 Transformer 解码器,而非独立小模型──
- 输出为树, per depth K = 48 个候选, depth 46──

EAGLE-2(2024) aumentar o movimento de árvores expandidas (Dynamic Tree Topology):`α_effective`Não aumentam os custos de verificação.

EAGLE-3(Li 等人,2025,EAGLE-3: através do treinamento em teste expandido modelo de linguagem raciocínio acelera) remover a dependência de características de nível superior fixo, usando o novo  teste em simulação  perda de treinamento rascunho.

### 树注意力验证(Tree Attention Verification)

草稿输出树时, objetivo us**树注意力掩码**Em uma única perspectiva, a teoria da forma de um arco é uma forma de um arco que se encontra em um arco.

```
        根（Root）
       /    \
      a      b
     / \    / \
    c  d   e   f
```

- Não .`a, b`É o primeiro candidato da competição,`c, d, e, f`É o segundo termo em que se pode afirmar que todas as seis posições são de uma forma ou outra.

### 何时获益,何时不获益 ((quando ganha, quando não ganha)

**获益：**
- 文本可预测的聊天或补充, por exemplo, código 常见英语 结构化输出,`α`- Mais alto.
- 解码时 GPU 计算能力置,即内存受限(Memory-Bound)阶段,树状草稿可利用空浮点运算能力(Floating-Point Operations,FLOPs) ⋅

**亏损或无收益：**
- Alta saída acidental, por exemplo alta temperatura`α`Para o`1/|vocab|`Baixa-te.
- Não há muito serviço em massa, o processamento em massa já está cheio de FLOPs, há muito pouco espaço para testes.
- 目標模型很小,草稿没有小很多──

O grupo de produção geralmente relata: o tempo de conversas real acelera 23 倍, a geração de código 35 倍, a criação de ideias é quase zero.

```figure
speculative-decoding
```

## 动手实现(Construir)

`code/main.py`- Não .

- 参考实现 `speculative_decode(target, draft, prompt, K, temperature)`, realçar a precisão de rejeição de regras,并验证保持目标分布:相对直接目标采样式经验 KL < 0.01──
- AGLE 式树状草稿生成器,按核采样(Top-p)分支构建深度 K 的树──
- 树注意力掩码构建器, para verificador produzir um modelo de causa correta.
- 接受率测试工具,在微型语言模型 (Language Model,LM) 上运行两种方法: do GPT-2-medium 目标蒸 GPT-2-small。

```python
def speculative_step(p_target, q_draft, K, temperature=1.0):
    """One round of speculative decoding. Returns list of accepted tokens."""
    # 1. Draft K tokens
    draft_tokens = []
    q_dists = []
    state = draft_state_init()
    for _ in range(K):
        probs = softmax(q_draft(state) / temperature)
        t = np.random.choice(len(probs), p=probs)
        draft_tokens.append(t)
        q_dists.append(probs)
        state = draft_step(state, t)

    # 2. Target computes p at every drafted position + 1 extra
    p_probs_all = target_forward_batched(p_target, draft_tokens, temperature)

    # 3. Accept/reject left-to-right
    accepted = []
    for k, tok in enumerate(draft_tokens):
        r = np.random.uniform()
        if r < p_probs_all[k][tok] / q_dists[k][tok]:
            accepted.append(tok)
        else:
            residual = np.maximum(p_probs_all[k] - q_dists[k], 0)
            residual /= residual.sum()
            accepted.append(np.random.choice(len(residual), p=residual))
            return accepted
    # 4. All K accepted → sample bonus token from target
    accepted.append(np.random.choice(len(p_probs_all[-1]), p=p_probs_all[-1]))
    return accepted
```

## Use It)

- **vLLM**和 **SGLang**Todos os sistemas de controle de dados são utilizados para a análise de dados.`--speculative-config`传入包含 `method`- Não.`model`和 `num_speculative_tokens`de objetos JSON;`"method": "eagle3"`- Não.
- **NVIDIA TensorRT-LLM**Orig生支持 Medusa 和 Eagle 树──
- **参考草稿模型：** `Qwen/Qwen3-0.6B`(Para Qwen3-32B 生成草稿)`meta-llama/Llama-3.2-1B-Instruct`(为 Llama 3.x 70B 生成草稿)
- **Medusa 头（Medusa Heads）**(Cai 等人,2024,Medusa: Based on multiple solutions 推理加速框架): não utiliza um modelo de esboço, mas tem como objetivo aumentar o K 个并行预测头, em vez disso, a taxa de aceitação é menor do que a EAGLE.

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-speculative-tuning.md`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,

## 练习(Exercícios)

1. 实现精确拒绝规则并实测验证──分别用 `speculative_decode`和直接目标采样生成 10K 样本,计算两个输出分布的总变差距 (Total Variation Distance,TV),应小于0.01──

2. 計算加速公式──给定固定 `α`和 `K`, desenhar o número de palavras pré-espectativas de cada objetivo,$\alpha \in \lbrace 0.5, 0.7, 0.9 \rbrace$时的最佳  时的最佳$K$- Não.

3. 訓練微型草稿──以 124M GPT-2 为目标,在 100M 词元上使用 KL 损失蒸 30M GPT-2 草稿──在留出文本上测量 `α`, pré-especto é de 0,60,7

4.                                                                                                                                                                                                                                                               

5. 测量失败模式──在温度=1.5的高随机性下运行推测解码,显示 α 大幅下降,且因草稿开销导致算法比普通解码更慢──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 目标模型（Target Model） | “大模型” | 希望从中采样的慢速高质量模型，服从 p 分布 |
| 草稿模型（Draft Model） | “推测者” | 小型快速预测器，服从 q 分布，规模小 5–30 倍 |
| K / 草稿长度（Draft Length） | “向前看” | 每轮验证所推测的词元数 |
| α / 接受率（Acceptance Rate） | “命中率” | 每词元草稿提议被接受的概率 |
| 精确拒绝规则（Exact Rejection Rule） | “接受测试” | 保持目标分布的 r < p/q 比较 |
| 残差分布（Residual Distribution） | “修正后的 p-q” | (p - q)+ / ||(p - q)+||_1，拒绝时用于采样的分布 |
| 树状草稿（Tree Drafting） | “分支推测” | 草稿输出候选树，用树结构注意力掩码一次验证 |
| 树注意力掩码（Tree Attention Mask） | “拓扑掩码” | 编码树拓扑的因果掩码，各节点只关注祖先 |
| Medusa 头（Medusa Heads） | “并行头” | 在目标本身增加 K 个预测头，不需要独立草稿模型 |
| EAGLE 特征复用（EAGLE Feature Reuse） | “隐藏状态草稿” | 输入为目标最后隐藏状态而非原始词元，从而缩小草稿 |
| 测试时模拟损失（Test-Time Simulation Loss） | “EAGLE-3 训练” | 用匹配目标测试时分布的输出训练草稿，而非教师强制 |

## 延伸阅读(Ler mais)

- [Leviathan、Kalai、Matias，2023：通过推测解码实现 Transformer 快速推理](https://arxiv.org/abs/2211.17192)O que é o "rejeitamento" de um sistema de dados?
- [Chen、Borgeaud、Irving 等人，2023：用推测采样加速大语言模型解码](https://arxiv.org/abs/2302.01318)O que é que é o "profundismo"?
- [Cai、Li、Geng、Wang、Wang、Zhu、Dao，2024：Medusa，基于多个解码头的简单 LLM 推理加速框架](https://arxiv.org/abs/2401.10774)E é um modelo de esboço.
- [Li、Wei、Zhang、Zhang，2024：EAGLE，推测采样需要重新思考特征不确定性](https://arxiv.org/abs/2401.15077): Features reuse and tree状草稿──
- [Li 等人，2024：EAGLE-2，通过动态草稿树加速语言模型推理](https://arxiv.org/abs/2406.16858)A partir de agora, o número de pessoas que estão em situação de risco é de 5,6%.
- [Li 等人，2025：EAGLE-3，通过训练时测试扩大大语言模型推理加速](https://arxiv.org/abs/2503.01840)A formação e a distribuição de testes são adequadas.
- [Fu、Haotian、Peng 等人，2024：用前瞻解码打破 LLM 推理的顺序依赖](https://arxiv.org/abs/2402.02057)Não é necessário que o modelo seja substituído.
