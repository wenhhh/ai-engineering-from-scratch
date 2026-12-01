# 推测解码:起草、验证、重复(Descodificação especulativa  Draft, Verify, Repeat)

> O modelo de baixa custo inicia N 个词元, o modelo de alta custo uma vez para frente verifica todo N 个──esboço correta, uma vez para frente realiza N 次生成──

**Type:** Build
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 07（GPT 因果语言模型），阶段 7 · 12（KV 缓存与 Flash Attention）
**Time:** ~60 分钟

## 问题(O problema)

70B grande linguagem modelo em H100 上采样一个词元约30 ms,3B 草稿模型约3 ms──如果让3B 提前起草 5 词元,再使用70B *一次*验证全部 5 词,总计 $5 \times 3 + 30 = 45$ms, mais aceita 5 个词元; diretamente gerar `5×30 = 150 ms`                                                                                                                                                                                                                                                              

Esta técnica deve manter-se distribuída. Leviathan e assim por diante) e Chen e assim por diante, garantindo que a série de saída seja gerada independentemente do grande modelo.**分布完全相同**Não sacrifique a qualidade, apenas aceleração.

4 tipos de projetos 验证组合主导 2026 年推理:

1. **标准推测解码（Vanilla speculative，Leviathan，2023）。**独立草稿模型,如 Llama 3 1B,加验证模型,如 Llama 3 70B──
2. **Medusa（Cai，2024）。**验证模型多个解码头并行预测位置 `t+1..t+k`, não precisa de um modelo de rascunho independente.
3. **EAGLE 家族（Li，2024、2025）。**轻量草稿复用验证模型隐藏状态, 轻量草稿复用验证模型隐藏状态, 轻量草稿复用验证模型隐藏状态, 轻量草稿复用验证模型隐藏状态, 轻量草稿复用验证模型隐藏状态, 轻量草稿复用验证模型隐藏状态, 轻量草稿复用验证模型隐藏状态, 轻量草稿复用验证模型隐藏状态, 轻量草稿复用验证模型隐藏状态, 轻量草稿复用验证模型隐藏状态, 轻量草稿复用验证模型隐藏状态, 轻量草稿复用验证模型隐藏状态, 轻量草稿复用验证模型隐藏状态, 隐藏状态, 隐藏状态, 隐藏状态, 隐藏的验证模型隐藏状态, 隐藏的验证模型隐藏状态, 隐藏的验证率, 隐藏的验证率, 隐藏的的 隐藏的 隐藏的 隐藏的 隐藏的 隐藏的 隐藏的 隐藏的 隐藏 隐藏 隐藏 隐藏 隐藏 隐藏 隐藏 隐藏 隐藏 隐藏 隐藏 隐藏 隐藏 隐藏 隐藏 隐藏 隐藏 隐藏 隐藏 隐藏 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏 的 隐藏
4. **前瞻解码（Lookahead decoding，Fu，2024）。**Jacobi 代, totalmente não precisa de um modelo de rascunho.

2026 Todos os produtos de produção são aprovados para fornecer soluções de avaliação.

## 概念(O conceito)

### 核心算法 (o algoritmo central)

给定验证模型 $M_q$Com modelo de esboço mais barato$M_p$- Não .

1. 设 $x_1 \ldots x_k$Já se resolveu.
2. **起草**:用 $M_p$Autoreferência$d_{k+1}, d_{k+2}, \ldots, d_{k+N}$,草稿概率为 $p_1 \ldots p_N$- Não.
3. **并行验证**- Não .$x_1 \ldots x_k, d_{k+1}, \ldots, d_{k+N}$- Não .$M_q$- Não .$k+1 \ldots k+N+1$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $q_1 \ldots q_{N+1}$- Não.
4. **从左至右接受或拒绝草稿词元**Para cada um .$i$, em probabilidade$\min(1, q_i(d_i) / p_i(d_i))$- Aceitação.
5. Em posição$j$ Primeira rejeição,  distribuição  restante  $(q_j - p_j)_+$采样 $t_j$- Desistindo.$j$Depois de tudo o que escrevi.
6. Se todos$N$- Não, não.$q_{N+1}$额外采样一个                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        $t_{N+1}$, é o nome do prêmio.

O restante diferença de distribuição técnica é fundamental para a matemática, fazendo a distribuição de saída exata igual a $M_q$Desde o zero.

### 什么决定加速比(O que determina a aceleração)

设 $\alpha$Para cada projecto, a taxa de aceitação prevista é de 1,5% para o ano seguinte.$c$Para o projecto e o custo de verificação:

- 朴素生成每词元调用一次大模型──
- $\alpha$较高时,推测解码每 $(1 - \alpha^{N+1}) / (1 - \alpha) \approx 1/(1-\alpha)$个词元调用一次大模型──

Experiência típica:$\alpha = 0.75$- Não.$N = 5$时,大模型调用减少3倍──草稿成本是5倍低调用成本,总实际耗时减少约2.5倍──

**$\alpha$ 取决于：**

- 草稿近近验证模型程度──同家族、同训数据可显著提高$\alpha$- Não.
- 解码策略──贪心草稿对贪心验证模型时 $\alpha$Alta temperatura, mais difícil de se adequar, taxa de aceitação baixa.
- 任务类型──代码和结构化输出更可预测, taxa de aceitação mais alta; taxa de aceitação de liberdade de criação mais baixa──

### Medusa:没有草稿模型的草稿(Medusa  projetos sem um modelo de projeto)

Medusa utilizou o modelo de teste extra-output para substituir o modelo de esboço.`t`- Não .

```
共享主干 → 隐藏状态 h_t
    ├── head_0：预测 t+1 的词元（标准语言模型头）
    ├── head_1：预测 t+2 的词元
    ├── head_2：预测 t+3 的词元
    ├── head_3：预测 t+4 的词元
```

Cada um dos principais resultados de seu próprio valor lógico. Ao fazer uma avaliação, ele deve reutilizar o programa de atenção para uma análise de antecedência, ao mesmo tempo em que considera a totalidade dos candidatos.

优点是没有第二模型──缺点是增加可训练参数,需要约1B 词元的监督微调阶段,接受率略低于具有优质草稿模型的标准推测解码──

### AEGLE: Reutilizando o estado oculto obtém melhor rascunho

EAGLE-1/2/3(Li 等,20242025) utiliza o modelo de transformer de pequeno tipo, geralmente de 1 camada, o modelo de recepção de testes de última camada estado oculto. O esboço vê as características do modelo de testes de indicação, previsão e produção de testes de distribuição altamente correlacionadas, a taxa de aceitação de cerca de 0,6  aumentou para 0,85 +. Estes são os valores de aceitação de palavras em chat base, e o modelo de esboço em dados de chat correspondentes.

EAGLE-3(2025) aumentar candidatos续写树搜索──vLLM 和 SGLang 将EAGLE-2/3 作为Llama 3/4 与Qwen 3 的默认推测路径──

### KV 缓存的协调(A dança do cache KV)

验证把 $N$个草稿词元一次前向送入验证模型,其 KV 缓存增长 $N$ Se rejeitar parte do projecto, deve voltar a ser mantido até a duração prevista.

Produção de realização`--speculative-config`、TensorRT-LLM's LookaheadDecoder) usando temporário KV 缓冲区 para tratar este problema: primeiro escrever, em um esboço foi aceito e depois enviado.

```figure
draft-verify-tokens
```

## 动手实现(Construir)

参见 `code/main.py` Realizar o algoritmo de avaliação central, ou seja, rejeitar os passos e a distribuição dos resíduos, inclui:

- 大模型:对手写分布执行确定性软max,便于解析验证接受概率数学──
- 草稿模型: para a distribuição do grande modelo
-  aceitar/recusar o ciclo, produzindo uma distribuição de margens igual à de um modelo direto

`code/main.rs`Rust 移植 version do Rust 移植 é uma versão de Rust 移植, que contém a mesma função e a mesma demonstração, apenas usando o padrão de dados.

```bash
python3 code/main.py
rustc --edition 2021 -O code/main.rs -o /tmp/lesson && /tmp/lesson
```

### 第 1 步: rejeitar 步骤(Passo 1: o passo de rejeição)

```python
def accept_or_reject(q_prob, p_prob, draft_token, u):
    ratio = q_prob / p_prob if p_prob > 0 else float("inf")
    return u < min(1.0, ratio)
```

`u`É um número de proporções,`q_prob`É um modelo de verificação que dá probabilidade de um esboço de palavras,`p_prob`É a probabilidade do modelo de esboço.

### 第 2 步:残差分布 (fase 2: distribuição residual)

```python
def residual_dist(q, p):
    raw = [max(0.0, qi - pi) for qi, pi in zip(q, p)]
    s = sum(raw)
    return [r / s for r in raw]
```

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `q`减去 `p`, valor negativo de 0, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, reclassificação, rec

### 第 3 步:一次推测步骤(Passo 3: um passo especulativo)

```python
def spec_step(prefix, q_model, p_model, N, rng):
    drafts = []
    p_probs = []
    ctx = list(prefix)
    for _ in range(N):
        p_dist = p_model(ctx)
        d = sample(p_dist, rng)
        drafts.append(d)
        p_probs.append(p_dist[d])
        ctx.append(d)

    q_dists = [q_model(prefix + drafts[:i]) for i in range(N + 1)]

    for i, d in enumerate(drafts):
        u = rng.random()
        q_prob = q_dists[i][d]
        p_prob = p_probs[i]
        if u < min(1.0, q_prob / p_prob if p_prob > 0 else float("inf")):
            prefix = prefix + [d]
        else:
            res = residual_dist(q_dists[i], p_model(prefix))
            prefix = prefix + [sample(res, rng)]
            return prefix
    prefix = prefix + [sample(q_dists[N], rng)]
    return prefix
```

接受五个,加一个奖励词元,一次验证前向产生六个词元──

### 第 4 步:测量接受率 (Taxa de aceitação da medida)

Em diferentes rascunhos, a relação entre a taxa de aceitação e a distribuição de rascunhos e de verificações (Kullback, Leibler Divergência, KL, Scatter) deve ser definida.

### 第 5 步:验证分布等价性 (fase 5: verificação da equivalência da distribuição)

实测推测循环生成词元的直方图,应与直接从验证模型采样的直方图一致── é a prática do teorema Leviathan, a qual demonstra que a probabilidade de verificação pode ser confirmada diferença em um erro de

## 实际应用(Use It)

Produção:

```bash
# vLLM with EAGLE
vllm serve meta-llama/Llama-3.1-70B-Instruct \
    --speculative-config '{"method": "eagle", "model": "/models/llama-3.1-eagle-70b", "draft_tensor_parallel_size": 1, "num_speculative_tokens": 5}'

# vLLM with vanilla draft model
vllm serve meta-llama/Llama-3.1-70B-Instruct \
    --speculative-config '{"method": "draft_model", "model": "meta-llama/Llama-3.2-1B-Instruct", "num_speculative_tokens": 5}'
```

截至2026年中,TensorRT-LLM 提供最快的梅杜萨路径──`faster-whisper`Por um grande sussurro, encobrimos o modelo de pequeno esboço.

**选择草稿方案：**

| 策略 | 何时选择 | 加速比 |
|----------|--------------|---------|
| 标准草稿（1B/3B Llama 家族） | 快速原型，无需训练 | 1.8–2.3× |
| Medusa 头 | 可以微调验证模型 | 2–3× |
| EAGLE-2 / 3 | 生产环境，追求最高速度 | 3–4× |
| 前瞻解码 | 无草稿、无训练、无额外参数 | 1.3–1.6× |

**何时不使用推测解码：**

- 单序列只生成15个词元,额外开销占主导.
- Alta criatividade ou alta temperatura,$\alpha$Vai cair.
- O modelo de rascunho aumentará a sua existência.

## 交付成果(Enviá-lo)

参见 `outputs/skill-spec-decode-picker.md`△ Esse habilidade é utilizada para a nova teoria △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △                                                                      

## 练习(Exercícios)

1. **简单。**运行 `code/main.py`, em 50.000 词元, confirmar distribuição de sugestão com o modelo de verificação de distribuição de forma directa, p > 0,05 ⋅
2. **中等。**Em$\alpha = 0.5, 0.7, 0.85$下绘制加速比(每大模型前向产生的词元数) Sobre $N$De função, encontrar$\alpha$Última$N$△  提示: 每验证调用的预期词元数 = $(1 - \alpha^{N+1}) / (1 - \alpha)$◊)
3. **困难。**实现微型Medusa:取第14 课综合实践 GPT,添加 3 额外语言模型头,预测 t+2、t+3、t+4── 上用联合多头损失训练,与截断同模型得到的标准草稿比较接受率在小小小小小小小小小小小小时内, 上用联合多头损失训练,与截断同模型得到的标准草稿比较接受率──
4. **困难。**实现回滚:从 10 词元前 KV 缓存开始,输入 5 草稿,模拟在位置 3 拒绝――验证下次代读取缓存正确对应前加前 2 已接受草稿──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 草稿模型（Draft model） | “便宜的那个” | 提出候选词元的较小模型，通常比验证模型便宜 10–50 倍。 |
| 验证模型（Verifier） | “大的那个” | 我们要保持其分布的目标模型，每推测步骤运行一次。 |
| 接受率（Acceptance rate，$\alpha$） | “草稿多常正确” | 验证模型接受草稿的逐词元概率，通常 0.7–0.9。 |
| 残差分布（Residual distribution） | “拒绝后的备用分布” | 归一化的 `(q - p)_+`，拒绝时从中采样可保留验证模型分布。 |
| 奖励词元（Bonus token） | “免费的那个” | 全部 N 个草稿被接受时，再从验证模型下一步分布采样一个。 |
| Medusa | “无独立草稿的推测” | 验证模型上的多个语言模型头并行预测 t+1..t+k。 |
| EAGLE | “隐藏状态草稿” | 以验证模型最后一层隐藏状态为条件的微型 Transformer 草稿。 |
| 前瞻解码（Lookahead decoding） | “Jacobi 迭代” | 通过不动点迭代自我推测，无需草稿模型。 |
| 树注意力（Tree attention） | “同时验证多个候选” | 同时考虑多条草稿续写的分支验证。 |
| KV 回滚（KV rollback） | “撤销拒绝的草稿” | 临时 KV 缓冲区，接受时提交，拒绝时丢弃。 |

## 延伸阅读(Ler mais)

- [Leviathan、Kalman、Matias（2023）：通过推测解码实现 Transformer 快速推理（Fast Inference from Transformers via Speculative Decoding）](https://arxiv.org/abs/2211.17192)O processo de desenvolvimento de um sistema de gestão de custos e de gestão de custos
- [Chen 等（2023）：用推测采样加速大语言模型解码（Accelerating Large Language Model Decoding with Speculative Sampling）](https://arxiv.org/abs/2302.01318)O mesmo período proposto, Bernouli recusou provar claramente.
- [Cai 等（2024）：Medusa：具有多个解码头的简易大语言模型推理加速框架（Medusa: Simple LLM Inference Acceleration Framework with Multiple Decoding Heads）](https://arxiv.org/abs/2401.10774)Medusa 论文与树注意力验证──
- [Li 等（2024）：EAGLE：推测采样需要重新思考特征不确定性（EAGLE: Speculative Sampling Requires Rethinking Feature Uncertainty）](https://arxiv.org/abs/2401.15077)A AEGLE-1, Hid Hid Hidden Status Conditions 草稿
- [Li 等（2024）：EAGLE-2：用动态草稿树加速语言模型推理（EAGLE-2: Faster Inference of Language Models with Dynamic Draft Trees）](https://arxiv.org/abs/2406.16858)A AEGLE-2, a AEGLE-2, a AEGLE-2, a AEGLE-2, a AEGLE-2, a AEGLE-2, a AEGLE-2, a AEGLE-2, a AEGLE-2, a AEGLE-2, a AEGLE-2, aEGLE-2, aEGLE-2, aEGLE-2, aEGLE-2, aEGLE-2, aEGLE, aEGLE, aEGLE, aEGLE, aEGLE, aEGLE, aEGLE, aEGLE, aEGLE, aEGLE, aEGLE, aEGLE, aEGLE, aEGLE, aEGLE, aEGLE, aEGLE, aEGLE, aEGLE, aEGL, aEGL, aEG, aEGL, aEG, aEGL, aEG, aEGL, aEGL, aEG, aEGL, aEGL, aEGL, aEGL, aEGL, aEGL, aEGL, aEGL, aEGL, aEGL, aEGL, aEGL, aEGL, aEGL, aEGL, aEGL, aEGL, aEGL, aEGL, a, em inglês
- [Li 等（2025）：EAGLE-3：通过训练时测试扩大大语言模型推理加速（EAGLE-3: Scaling up Inference Acceleration of Large Language Models via Training-Time Test）](https://arxiv.org/abs/2503.01840)A ÁGuila 3...
- [Fu 等（2024）：用前瞻解码打破大语言模型推理的串行依赖（Break the Sequential Dependency of LLM Inference Using Lookahead Decoding）](https://arxiv.org/abs/2402.02057)O projecto de um projecto de lei foi aprovado em 1 de janeiro de 2003.
- [vLLM 文档：推测解码（Speculative Decoding）](https://docs.vllm.ai/en/latest/features/spec_decode.html)O processo de produção é um processo de produção de dados.
- [SafeAILab / EAGLE 参考实现](https://github.com/SafeAILab/EAGLE)A seguir, o programa de programação será lançado no próximo dia 23 de dezembro.
