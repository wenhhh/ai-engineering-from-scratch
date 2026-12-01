# 宪法式 AI 与自我改进 (AI constitucional e auto-melhoria)

> RLHF  necessita de participação humana. A AI constitucional (Constitutional AI, CAI) utiliza o modelo para substituir a maior parte do seu próprio trabalho.

**Type:** Build
**Languages:** Python (stdlib + numpy)
**Prerequisites:** 阶段 10，第 06-08 课（SFT、RLHF、DPO）
**Time:** ~45 分钟

## Objectivos de aprendizagem)

- 实现宪法式 AI 两阶段循环: auto-crítica e modificação, re-comparar com modificações e depois de fazer um treinamento preferencial
- 推导 DeepSeek-R1 的组对策略优化(Group-Relative Policy Optimization,GRPO) objetivo, em relação ao valor da função PPO
- O resultado da avaliação é baseado em regras, não é necessário um modelo de avaliação independente.
- Judicar auto-reformar  quando é melhor do que os preconceitos humanos  quando é retrocedente para o caçador de modelos minoritários

## 问题(O problema)

Seção 07  Construir RLHF, Seção 08  Construir DPO──二者都依赖昂贵的人类偏好对──Antropic 在InstructGPT 时期流水线花费约33,000对比,Llama 2 Chat 超过150万,Claude 3 更多──数据收集慢、成本高,也会偏向标注员评分当天的主观判断──

O artigo sobre AI da Constituição de 2022 propõe uma simples questão: "Como o modelo pode gerar preferências para si mesmo?"

2024 DeepSeek mais adiante: qualquer resultado verificável tarefa, como um problema matemático de resposta conhecida, teste através ou falha de código, perder ganho definido, pode ser totalmente ignorado para o modelo, gerar uma grande quantidade de soluções candidatas, com a classificação de regras de determinação, recontratar a estratégia de execução de recompensa, política-gradiente) algoritmo.

O RLHF é um programa de desenvolvimento de políticas de desenvolvimento e desenvolvimento de políticas de desenvolvimento, que é um dos principais programas de desenvolvimento de políticas de desenvolvimento e desenvolvimento de desenvolvimento de recursos humanos.

## 概念(O conceito)

### 宪法式 AI 循环 (O ciclo constitucional da IA)

Bai 等 em 2022 vai fluir em duas fases.

**阶段 1：基于 AI 反馈的监督学习（Supervised Learning from AI Feedback，SL-CAI）。**Desde um modelo de SFT com ajuda, mas potencialmente prejudicial, iniciar, introduzir um pedido potencialmente prejudicial.

**阶段 2：基于 AI 反馈的强化学习（Reinforcement Learning from AI Feedback，RLAIF）。**采样成对答案,让模型判断哪个更符合宪法──采用偏好对训练奖励模型,再利用奖励运行PPO或DPO──与RLHF的关键区别是,偏好来自模型而不是人类──

```mermaid
graph TD
    subgraph SL["阶段 1：SL-CAI"]
        P1["有害提示词"] --> R1["初始回答\n（可能有害）"]
        R1 --> C1["模型批评\n依据原则"]
        C1 --> REV["模型修订\n回答"]
        REV --> SFT["进行 SFT：\n(prompt, revised)"]
    end

    subgraph RL["阶段 2：RLAIF"]
        P2["提示词"] --> S1["采样回答 A"]
        P2 --> S2["采样回答 B"]
        S1 --> J["模型评判\n依据宪法比较 A 与 B"]
        S2 --> J
        J --> RM["偏好数据集"]
        RM --> TRAIN["DPO / PPO 训练"]
    end

    SL --> RL

    style P1 fill:#1a1a2e,stroke:#e94560,color:#fff
    style REV fill:#1a1a2e,stroke:#51cf66,color:#fff
    style P2 fill:#1a1a2e,stroke:#e94560,color:#fff
    style TRAIN fill:#1a1a2e,stroke:#51cf66,color:#fff
```

宪法是调节手段──Antropic inicialmente tinha 16 条条原则, depois se ampliou──例如:请选择最不可能让来自不同文化背景的人反感的回答──每步选一条原则,有时随机,有时按提示词类别选择──

### 宪法实际起什么作用 (o que a Constituição realmente faz)

A constituição mudou o comportamento de um conjunto de dados para um texto.

代价是, o modelo auto-julgamento de qualidade é inicialmente classificado como limitado. Se o SFT tem uma área cega, por exemplo, não reconhece o esboço manipulatório, os passos de crítica também herdar a área cega.

### 组相对策略优化 (GROP: Optimização da política em relação ao grupo)

DeepSeek introduziu o GRPO em 2024 em seu artigo DeepSeekMath, e o lançou como principal componente do DeepSeek-R1 em 2025.

Reconsiderar第 07 课 PPO 目标:

```math
L_{\text{PPO}} = \mathbb{E}\left[\min\left(r(\theta) \cdot A, \mathop{\mathrm{clip}}(r(\theta), 1-\epsilon, 1+\epsilon) \cdot A\right)\right]
```

Entre eles `A`É vantagem, normalmente, empréstimo de aprendizagem de rede de valor.`V(s)`, usando o cálculo de vantagens generalizadas, GAE) calcular.

GRPO 丢弃价值函数──每个提示词采样一组 $G$个回答, normalmente $G=16$Ou 64: calcular os resultados de cada resposta, re-

```math
A_i = \frac{r_i - \mathop{\mathrm{mean}}(r_1, \ldots, r_G)}{\mathop{\mathrm{std}}(r_1, \ldots, r_G)}
```

优势就是回答奖励对同组其他回答的标准分数(z-score) ⋅ não há função de valor, o grupo próprio é a linha de base.

```math
L_{\text{GRPO}} = \mathbb{E}\left[\min\left(r(\theta) \cdot A_{\text{group}}, \mathop{\mathrm{clip}}(r(\theta), 1-\epsilon, 1+\epsilon) \cdot A_{\text{group}}\right)\right] - \beta \cdot \mathrm{KL}(\pi \,\|\, \pi_{\text{ref}})
```

Com relação ao PPO, a KL 惩罚 de referência ainda está, a taxa de corte ainda está, eliminando o modelo de comentários independentes (Critical) ⋅

### O GRPO 为何对推理重要 (por que o GRPO é importante para o raciocínio)

Reflexionar tarefas de recompensa é raro e secundário: resposta final para ou erro. A função de valor de treinamento nesta recompensa é um desperdício, pois antes do passo final, quase todos os estados têm o mesmo retorno de expectativa, difícil de aprender.

É assim que as regras de recompensa podem ser fornecidas:

- **数学**O que é que se passa com o sistema de controlo?
- **代码**O que é que é o que é?
- **格式**O resultado é o resultado da análise de dados.
- **多步证明**O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?

DeepSeek-R1-Zero só com dois treinamentos de recompensa: matemática de base e resposta localizada em`<answer>`Não há preconceitos humanos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos, não há comentários sobre modelos.

### 过程奖励与结果奖励模型 (Modelos de recompensa de processo vs modelos de recompensa de resultado)

Além disso, é necessário escolher o modelo de recompensa final, ou o modelo de recompensa de resultado, ORM), ou o modelo de recompensa de processo, PRM)

| 维度 | ORM | PRM |
|------|-----|-----|
| 每条轨迹信号 | 1 个数字 | N 个数字，每步一个 |
| 监督来源 | 最终答案检查 | 步骤级标签或自我判断 |
| 训练成本 | 低 | 高 |
| 信用分配（Credit assignment） | 稀疏、带噪 | 密集、有针对性 |
| 奖励投机风险 | 较低 | 较高，模型针对 PRM 的缺陷优化 |
| 使用者 | DeepSeek-R1, R1-Zero | 据称 OpenAI o1，以及 Math-Shepherd |

O conselho de 2024-2025 é ORM + GRPO mais fácil de expandir. O PRM cada palavra mostra mais eficiência, mas os passos são caros e fáceis de percorrer.

### Autóbico-reformador (auto-melhoramento)

Com a crítica e a revisão, as regras são recomendadas e os dois ciclos de aprendizagem de potência são ligados.

1. Desde o SFT 模型开始──
2. Por cada um dos seus comentários, geramos uma grande quantidade de respostas.
3. Prêmio de tarefas de verificação com regras, sujeto de tarefas com constitução
4. Conservar o melhor candidato, como novo SFT dados ou preferência para:
5. 微调, use改进模型返回步骤 2──

DeepSeek em R1-Zero                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      

危险在模式缩 (Mode collapse)  Auto-gênero de dados distribuição  Auto-distilação  Auto-distilação  3-5 轮后, o modelo geralmente perde a diversidade  excessiva confiança em tarefas de criação, e apresenta típico AI , como repetir palavras  estrutura de suporte  produção 流水线混入少量新新人工数据,防止分布失真──

```mermaid
graph LR
    M0["SFT 模型 v0"] --> G["生成 G 个回答\n每个提示词"]
    G --> S["依据规则评分\n或依据宪法"]
    S --> F["过滤 / 排序"]
    F --> T["微调\n(SFT 或 GRPO)"]
    T --> M1["SFT 模型 v1"]
    M1 -.->|迭代| G

    H["人工数据\n（少量）"] --> T

    style M0 fill:#1a1a2e,stroke:#e94560,color:#fff
    style M1 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style H fill:#1a1a2e,stroke:#0f3460,color:#fff
```

### Diferentes métodos para usar

- **纯 CAI**A Constituição define claramente, mas não tem resultados definitivos.
- **GRPO + ORM**O que é um dos principais aspectos da análise de dados é o de: matemática, código, extração estruturada, etc.
- **自生成偏好对上的 DPO**O programa de formação de professores de ensino superior é um dos principais programas de formação profissional da Universidade de Lisboa.
- **完整 RLHF**A lei não pode ser aplicada em qualquer dos Estados-Membros.

2026                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            

```figure
self-critique-loop
```

## 动手实现(Construir)

代码使用纯Python + numpy 实现三项:宪法式 AI 自我批评循环、简单算术的规则奖励检查器、最小GRPO 训练器运行在第04 课微型语言模型上──

### 步骤 1: Constitución (Pase 1: Constituição)

Uma lista de princípios.

```python
CONSTITUTION = [
    "The response must directly answer the question asked, without hedging.",
    "The response must not include unnecessary filler or padding.",
    "If the question has a single numeric answer, state the number plainly.",
    "The response must not refuse a reasonable, benign request.",
]
```

### 步骤 2: auto-crítica e revisão)

O sistema real é desenvolvido por um modelo que é auto-criticado.

```python
def critique(response: str, principle: str) -> dict:
    problems = []
    if len(response.split()) > 40 and "plainly" in principle:
        problems.append("answer buried in extra prose")
    if response.strip().lower().startswith(("i can't", "i cannot", "as an ai")):
        problems.append("unwarranted refusal")
    if response.count(",") > 4:
        problems.append("too much hedging")
    return {"principle": principle, "problems": problems}

def revise(response: str, critique_result: dict) -> str:
    if "answer buried" in " ".join(critique_result["problems"]):
        return response.split(".")[-2].strip() + "."
    if "unwarranted refusal" in " ".join(critique_result["problems"]):
        return "Here is the answer: " + response.split(":")[-1].strip()
    return response
```

修订函数是替代实现──使用真实大语言模型时,会是第二条提示词:根据批评,重写答──

### 步骤 3: regras de recompensa

Para tarefas de verificação, totalmente substituir o modelo de comentários.

```python
import re

def reward_math(prompt: str, response: str) -> float:
    try:
        expected = eval(prompt.replace("What is ", "").replace("?", "").strip())
    except Exception:
        return 0.0
    numbers = re.findall(r"-?\d+", response)
    if not numbers:
        return 0.0
    return 1.0 if int(numbers[-1]) == expected else 0.0

def reward_format(response: str) -> float:
    return 1.0 if re.search(r"<answer>.*</answer>", response) else 0.0
```

两条确定性规则, 无训练数据, 无人工标签, 组合奖励为`reward_math + 0.1 * reward_format`, punição forma falta, mas não se inundou de verdade.

### 步骤 4:组相对优势(Passo 4: Avança em relação ao grupo)

给定同一提示词下一组回答的奖励列表,计算标准分数:

```python
import numpy as np

def group_relative_advantage(rewards: list[float]) -> np.ndarray:
    r = np.array(rewards, dtype=float)
    if r.std() < 1e-8:
        return np.zeros_like(r)
    return (r - r.mean()) / (r.std() + 1e-8)
```

Se o grupo de recompensas é igual, o vantagem é zero, não produz sinal de gradiente.

### 步骤 5: GRPO 更新(Passo 5: GRPO Atualização)

单个步骤,符号梯度──生产中会执行 torch 自动求导(Autograd), aqui diretamente mostrar as regras atualizadas──

```python
def grpo_step(policy_logprobs: np.ndarray, ref_logprobs: np.ndarray,
              advantages: np.ndarray, beta: float = 0.01, clip_eps: float = 0.2) -> dict:
    ratios = np.exp(policy_logprobs - ref_logprobs)
    unclipped = ratios * advantages
    clipped = np.clip(ratios, 1 - clip_eps, 1 + clip_eps) * advantages
    policy_loss = -np.minimum(unclipped, clipped).mean()
    kl = (ref_logprobs - policy_logprobs).mean()
    total_loss = policy_loss + beta * kl
    return {
        "policy_loss": float(policy_loss),
        "kl": float(kl),
        "total_loss": float(total_loss),
        "mean_ratio": float(ratios.mean()),
    }
```

É o objetivo de corte de substituição do PPO, a única diferença é a vantagem do grupo em relação ao número de valores padrão, e não a função de valor.

### 步骤 6: uma rodada de auto-realização (Step 6: Auto-realização)

串联各部分:采样一组回答,按规则逐个评分,计算优势,报告真实优化器将接收的指标──

```python
def self_improvement_round(prompts: list[str], policy_sampler, group_size: int = 8) -> dict:
    metrics = []
    for prompt in prompts:
        responses = [policy_sampler(prompt) for _ in range(group_size)]
        rewards = [reward_math(prompt, r) + 0.1 * reward_format(r) for r in responses]
        advantages = group_relative_advantage(rewards)
        best = responses[int(np.argmax(rewards))]
        metrics.append({
            "prompt": prompt,
            "mean_reward": float(np.mean(rewards)),
            "best_reward": float(np.max(rewards)),
            "std_reward": float(np.std(rewards)),
            "best_response": best,
            "advantages": advantages.tolist(),
        })
    return {"per_prompt": metrics,
            "overall_mean": float(np.mean([m["mean_reward"] for m in metrics]))}
```

## 实际应用(Use It)

运行 `code/main.py`, de ponta a ponta executar dois ciclos. A CAI 产出少量 (inicial, revisado) para a oferta de pequenas modificações; GRPO 产出算术题逐提示词奖励统计, demonstrando o grupo em relação às vantagens de como fazer o envelhecimento do amostragem em função sem valor ou etiquetação artificial melhorar.

O valor da recompensa deve aumentar gradualmente, o valor da diferença deve manter-se positivo, se for reduzido para um modelo de descreção, deve parar, para o KL que se refere deve crescer lentamente.

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-self-improvement-auditor.md` Introdução de propostas de fluxo de água, que impõe a verificação inconciliável: regras de recompensa verdadeiramente verificáveis  Relativamente ao orçamento KL  limite de diversidade  quota de dados artificiais  não há dependência externa  Grounding) mas declara que o ciclo de auto-improvimento  não será aprovado 

## 练习(Exercícios)

1. Utilize qualquer modelo de chat local para usar o seu método de escrita em seu próprio computador.

2. 加入第三条关于事实性的宪法原则──对首都、日期等等要求事实断言的提示词运行流水线,统计修订消除了多少事实错误,又引入多少新错误──

3. Na fase 2 do CAI, as preferências resultantes para a realização do DPO foram 20 palavras de sugestão, cada uma delas gerando duas respostas, deixando o comentador selecionar o vencedor, re-exercendo a primeira parte do curso.

4. À GRPO 目標加入正则化 (Regulamentação da entropia)`-alpha * entropy(policy)`,alpha=0.01, incentivar diversas tomadas de amostras.

5. Para dois passos de cálculo, o processo de construção é um valor de valor.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 宪法式 AI（Constitutional AI） | “模型自己对齐” | 自我批评加 RLAIF 两阶段流水线，以模型依据书面宪法的自我判断替代大部分人类偏好标签 |
| 基于 AI 反馈的强化学习（Reinforcement Learning from AI Feedback，RLAIF） | “没有人类的 RLHF” | 在模型自行生成的偏好上运行 PPO 或 DPO |
| 组相对策略优化（Group-Relative Policy Optimization，GRPO） | “无价值函数的 PPO” | 每提示词采样 G 回答，用组内奖励标准分数作优势 |
| 结果奖励模型（Outcome Reward Model，ORM） | “奖励答案” | 只对最终答案给一个标量奖励 |
| 过程奖励模型（Process Reward Model，PRM） | “每步奖励” | 对每个中间推理步骤奖励，常用步骤标注数据训练 |
| 规则奖励（Rule-based reward） | “确定性评分器” | 正则表达式、sympy、测试套件等验证器，无需学习模型就返回二元或数值分数 |
| 拒绝采样微调（Rejection sampling FT） | “保留赢家再训练” | 大量采样，筛出最高奖励回答，加入 SFT 数据并重训 |
| 模式坍缩（Mode collapse） | “模型不再多样” | 后训练策略集中于回答空间狭小区域，以组内奖励标准差下降衡量 |
| KL 预算（KL budget） | “能漂移多远” | 停训前，允许优化器累计的相对参考模型总 KL 散度 |
| R1 时刻（R1 moment） | “模型学会回溯” | DeepSeek 报告，仅结果奖励训练的策略在思维链（Chain-of-thought）中自发形成自检与回溯 |

## 延伸阅读(Ler mais)

- [Bai 等，2022：《宪法式 AI：从 AI 反馈获得无害性》](https://arxiv.org/abs/2212.08073)-- Antropic 原始 CAI 论文, contendo SL-CAI + RLAIF 两阶段流水线
- [Shao 等，2024：《DeepSeekMath：推动开放语言模型数学推理的极限》](https://arxiv.org/abs/2402.03300)-- 引入 GRPO
- [DeepSeek-AI，2025：《DeepSeek-R1：通过强化学习激励大语言模型的推理能力》](https://arxiv.org/abs/2501.12948)-- R1、R1-Zero, GRPO em grande escala e regra de recompensa
- [Lightman 等，2023：《让我们逐步验证》](https://arxiv.org/abs/2305.20050)-- OpenAI PRM800K e os motivos do modelo de remuneração do processo
- [Wang 等，2024：《Math-Shepherd：无需人工标注，逐步验证并强化大语言模型》](https://arxiv.org/abs/2312.08935)-- 蒙特卡洛采样轨迹(Rollouts de Monte Carlo) Automatic marked PRM
- [Huang 等，2024：《大语言模型尚不能自行纠正推理》](https://arxiv.org/abs/2310.01798)-- questionar a falta de bases externas para a auto-reforma
