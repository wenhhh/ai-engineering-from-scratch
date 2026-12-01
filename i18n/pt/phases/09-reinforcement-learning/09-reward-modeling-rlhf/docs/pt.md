# 奖励建模与人类反强化学习(Reward Modeling & RLHF)

> O humano não pode responder para um bom assistente para escrever uma função de recompensa, mas pode comparar duas respostas e escolher uma melhor. De acordo com estes modelos de recompensa adequados, o modelo de linguagem é dirigido a um estudo de fortalecimento.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 05（情感分析），阶段 9 · 08（PPO）
**Time:** 约 45 分钟

## 问题(O problema)

Você usa o seguinte previo previo objetivo para treinar um modelo de linguagem. Pode escrever um texto de linguagem correto, mas também pode mentir.

Você precisa de um * indicador de recompensa*, expressão  para instrução X, responder A a resposta B 🏼 ♂🏼 ♂🏼 ♂🏼 ♂🏼 ♂🏼 ♂🏼 ♂🏼 ♂🏼 ♂🏼 ♂🏼 ♂🏼 ♂🏼 ♂🏼 ♂🏼 ♂🏼 ♂🏼 ♂🏼 ♂🏼 ♂🏼 ♂🏼 ♂🏼 ♂🏼 ♂🏼 ♂🏼 ♂🏼 ♂🏼 ♂🏼 ♂🏼 ♂🏼 ♂🏼 ♂🏼 ♂🏼 ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♂ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ ♀ 

Baseada em humanos反的强化学习(Reinforcement Learning from Human Feedback,RLHF;Christiano等,2017;Ouyang等,2022) Transformar preferências em modelos de recompensa, reaprovando PPO 根据该奖励优化语言模型──三步是:监督微调(Supervised Fine-Tuning,SFT)→ 奖励模型(Reward Model,RM)→ PPO── é o programa de ChatGPT,Claude,Gemini 及其他方案对大语言模型──

Em 2026, o PPO 步骤大多被直接偏好优化 (Optimização de Preferências Direitas, PPO;阶段 10 · 08) é substituído, pois o custo é menor, o efeito é quase igual. Mas o modelo de recompensa* ainda é todo o melhor de todos os modelos, bem como o modelo de avaliação do processo de utilização do modelo de recompensa.

## 概念(O conceito)

![三阶段 RLHF：SFT、根据成对偏好训练 RM、带 KL 惩罚的 PPO](../assets/rlhf.svg)

**阶段 1：监督微调（SFT）。**A partir do modelo pré-treinamento base, a demonstração de comportamento de objetivos de escrita humana é moderada, como seguir as respostas de instruções, respostas úteis, etc. O resultado é um modelo de comportamento orientado para o bom comportamento.$\pi_{\text{SFT}}$Mas o seu espaço de movimento ainda é infinito.

**阶段 2：奖励模型训练。**

- 收集提示词 $x$                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             $(y_+, y_-)$, 优于 y_──
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              $R_\phi(x, y)$- Deixa-me dar-te .$y_+$Mais alto.
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              **Bradley-Terry 成对逻辑损失**- Não .

  $L(\phi) = -\mathbb{E}[ \log \sigma(R_\phi(x, y_+) - R_\phi(x, y_-)) ]$

  $\sigma$É um sigmoide 函数。 recompensa之差对应偏好的对数胜算。BT desde 1952 Bradley-Terry)起就是标准模型,也是现代 RLHF 的主流选择。

- $R_\phi$Normalmente, a partir de SFT  modelo inicial, cima de um adicionador de volume de saída.

**阶段 3：针对 RM 运行带 KL 惩罚的 PPO。**

- De$\pi_{\text{SFT}}$Inicializações estratégias de treinamento$\pi_\theta$, reter结的* referência模型* $\pi_{\text{ref}} = \pi_{\text{SFT}}$- Não.
-  resposta $y$结束时的奖励:
  $r_{\text{total}}(x, y) = R_\phi(x, y) - \beta \cdot \mathrm{KL}(\pi_\theta(\cdot \mid x) \Vert \pi_{\text{ref}}(\cdot \mid x))$

  KL 惩罚防止 $\pi_\theta$任意偏离 $\pi_{\text{SFT}}$É um "normal" e não é um "hard faith"$\beta$Normalmente, 0,01 a 0,05
- Utilize este incentivo para operar PPO (第 08 课) ⋅优势在词元级轨迹上计算,但RM apenas deu uma resposta completa

**为什么需要 KL？**没有它,PPO 很容易找到奖励投机策略,因为RM apenas está distribuído em completa instrução.$\pi_\theta$留在 RM 训练时的流形附近, é RLHF o mais importante único paramétrio de regulação.

**2026 年现状：**

- **DPO**(Rafailov, 2023): através do número de números fechados, será a fase 2+3 合并为偏好数据上的单个监督损失――无需RM和PPO,只用一小部分计算量就在对齐基准上达到相同质量――见阶段 10 · 08──
- **组相对策略优化（Group Relative Policy Optimization，GRPO）**(DeepSeek,20242025): utilizou o grupo de PPO em relação ao seu comentador, o prêmio provém de *verificador* ((code运行 / 数学答案匹配), e não do RM de treinamento humano.
- **过程奖励模型（Process Reward Model，PRM）：**Para a parte de solução, é o que significa que cada passo de avaliação é usado para avaliar a RLHF e GRPO                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 
- **宪法式 AI（Constitutional AI）/ 基于 AI 反馈的强化学习（Reinforcement Learning from AI Feedback，RLAIF）：**Usar um modelo de linguagem grande já preparado para substituir a preferência de geração humana, expandir a preferência e orçamento de dados.

```figure
reward-model
```

## 动手实现(Construir)

O RM é um sistema de avaliação de linguagem em um formato de letra. Não é usado um modelo de linguagem real, o foco é na estrutura de um fluxo de água, não na dimensão.`code/main.py`- Não.

### 第 1 步: sintetizado preferência dados (Step 1: preferência sintética dados)

```python
PROMPTS = ["help me", "answer me", "explain this"]
GOOD_WORDS = {"clear", "specific", "kind", "thorough"}
BAD_WORDS = {"vague", "rude", "wrong", "short"}

def make_pair(rng):
    x = rng.choice(PROMPTS)
    y_good = rng.choice(list(GOOD_WORDS)) + " " + rng.choice(list(GOOD_WORDS))
    y_bad = rng.choice(list(BAD_WORDS)) + " " + rng.choice(list(BAD_WORDS))
    return (x, y_good, y_bad)
```

Na verdade, no RLHF, este passo é feito por um marcador humano.`(prompt, preferred_response, rejected_response)`- Não.

### 第 2 步:Bradley-Terry 奖励模型(Step 2: modelo de recompensa Bradley-Terry)

线性评分为 `R(x, y) = w · bag(y)`❖ Minimizar o BT 成对对数损失:

```python
def rm_train_step(w, x, y_pos, y_neg, lr):
    r_pos = dot(w, bag(y_pos))
    r_neg = dot(w, bag(y_neg))
    p = sigmoid(r_pos - r_neg)
    for tok, cnt in bag(y_pos).items():
        w[tok] += lr * (1 - p) * cnt
    for tok, cnt in bag(y_neg).items():
        w[tok] -= lr * (1 - p) * cnt
```

Depois de algumas centenas de atualizações,`w`"Vamos dar-lhe o peso de um bom termo".

### 第 3 步:在 RM 上训练类 PPO 策略(Passo 3: Política de PPO em cima do RM)

玩具策略 词表中生成一个词元──使用 RM 评分,计算 $\log \pi_\theta(\text{token} \mid \text{prompt})$,加入相对参考模型的 KL 惩罚, reaplicar PPO 剪替目标──

```python
def rlhf_step(theta, ref, w, prompt, rng, eps=0.2, beta=0.1, lr=0.05):
    logits_theta = policy_logits(theta, prompt)
    probs = softmax(logits_theta)
    token = sample(probs, rng)
    logits_ref = policy_logits(ref, prompt)
    probs_ref = softmax(logits_ref)
    reward = dot(w, bag([token])) - beta * kl(probs, probs_ref)
    # ppo-style update on theta, treating reward as the return
    ...
```

### 第 4 步:监控 KL(Passo 4: monitorar o KL)

Cada atualização segue a média.$\mathrm{KL}(\pi_\theta \Vert \pi_{\text{ref}})$ Se gradualmente ultrapassar `~5-10`(de acordo com a resposta agregada de cada palavra KL,单位为 nat, ou seja, TRL 记录的单位), estratégia já foi distante $\pi_{\text{SFT}}$- Não .$\beta$过低(提高它以拉回策略), ou os investimentos de recompensa começam a surgir.

### 第 5 步: utilizar TRL 的生产方案(Étodo 5: a receita de produção com TRL)

Para entender o fluxo de água do brinquedo, abaixo mostramos como os usuários de biblioteca real podem escrever um ciclo.[TRL 库](https://huggingface.co/docs/trl)É referência realização:阶段 2 使用 `RewardTrainer`,fase 3 Utilize-se um modelo de referência`PPOTrainer`- Não.

```python
# Stage 2: reward model from pairwise preferences
from trl import RewardTrainer, RewardConfig
from transformers import AutoModelForSequenceClassification, AutoTokenizer

tok = AutoTokenizer.from_pretrained("meta-llama/Llama-3.1-8B-Instruct")
rm = AutoModelForSequenceClassification.from_pretrained(
    "meta-llama/Llama-3.1-8B-Instruct", num_labels=1
)

# dataset rows: {"prompt", "chosen", "rejected"} — Bradley-Terry format
trainer = RewardTrainer(
    model=rm,
    tokenizer=tok,
    train_dataset=preference_data,
    args=RewardConfig(output_dir="./rm", num_train_epochs=1, learning_rate=1e-5),
)
trainer.train()
```

```python
# Stage 3: PPO against the RM with KL penalty to the SFT reference
from trl import PPOTrainer, PPOConfig, AutoModelForCausalLMWithValueHead

policy = AutoModelForCausalLMWithValueHead.from_pretrained("./sft-checkpoint")
ref    = AutoModelForCausalLMWithValueHead.from_pretrained("./sft-checkpoint")  # frozen

ppo = PPOTrainer(
    config=PPOConfig(learning_rate=1.41e-5, batch_size=64, init_kl_coef=0.05,
                     target_kl=6.0, adap_kl_ctrl=True),
    model=policy, ref_model=ref, tokenizer=tok,
)

for batch in dataloader:
    responses = ppo.generate(batch["query_ids"], max_new_tokens=128)
    rewards   = rm(torch.cat([batch["query_ids"], responses], dim=-1)).logits[:, 0]
    stats     = ppo.step(batch["query_ids"], responses, rewards)
    # stats includes: mean_kl, clip_frac, value_loss — the three PPO diagnostics
```

Eu ajudo-te a fazer três coisas.`adap_kl_ctrl=True`实现自适应 β 调度:观测 KL 超过 `target_kl`时 β 翻倍,低于一半时 β 减半―― referência modelo de acordo com o acordo, não pode ser imprevisível com `policy`Compartilhar os elementos.`AutoModelForCausalLMWithValueHead`Vou adicionar um padrão de MLP  saída de cabeçalho, é o TRL segmentação relatório `policy/kl`和 `value/loss`A razão é que...

## 常见陷(Pitfalls)

- **过度优化 / 奖励投机。**RM não está perfeito,$\pi_\theta$O resultado é um aumento contínuo da remuneração, enquanto a avaliação artificial está paralisando ou diminuindo.$\beta$、 ampliar RM                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          
- **长度投机（Length Hacking）。**Usar um treinamento de resposta útil para RM sempre implica recompensa de duração, estratégia de assim aprender a irrigar água.
- **RM 太小。**RM pelo menos precisa ser tão grande quanto a estratégia.
- **KL 调参。**β 太低会导致漂移和奖励投机,太高则让策略几乎不变──标准技巧是使用*自适应* β,将每步 KL 控制在固定目标──
- **偏好数据噪声。**Cerca de 30% dos dados de etiquetas humanas são ruidosos ou difíceis de identificar.
- **离策略问题。**Após a primeira rodada, a OPPO deu um pequeno passo para a estratégia de corte de proporções de dados.

## 实际应用(Use It)

O RLHF de 2026 é dividido em vários níveis:

| 层次 | 目标 | 方法 |
|-------|--------|--------|
| 指令遵循、有帮助性、无害性 | 对齐 | 优先使用 DPO（阶段 10 · 08），而非 RLHF-PPO。 |
| 推理正确性（数学、代码） | 能力 | 使用验证器奖励的 GRPO（阶段 9 · 12）。 |
| 长时域多步任务 | 智能体式能力 | PPO / GRPO，结合逐步过程奖励模型。 |
| 安全 / 拒绝行为 | 安全 | 带独立安全 RM 的 RLHF-PPO，或宪法式 AI。 |
| 推理时 N 选优 | 快速对齐 | 解码时使用 RM，无需训练策略。 |
| 奖励蒸馏 | 推理计算 | 在冻结语言模型上训练小型“奖励输出头”。 |

O RLHF é um método central de 2022-2024 anos. Em 2026, a produção de linhas de água está priorizada pela utilização de DPO, apenas dependendo da RM ou de medidas importantes para a segurança.

## 交付成果(Enviá-lo)

保存为 `outputs/skill-rlhf-architect.md`- Não .

```markdown
---
name: rlhf-architect
description: 为语言模型设计 RLHF / DPO / GRPO 对齐流水线，包含 RM、KL 与数据策略。
version: 1.0.0
phase: 9
lesson: 9
tags: [rl, rlhf, alignment, llm]
---

给定基座语言模型、目标行为（对齐 / 推理 / 拒绝 / 智能体）及偏好或验证器预算，输出：

1. 阶段。SFT？RM？DPO？GRPO？说明选择依据。
2. 偏好或验证器来源。人类、AI 反馈、规则、单元测试通过，或奖励蒸馏。
3. KL 策略。固定 β、自适应 β，或 DPO（隐式 KL）。
4. 诊断。平均 KL、奖励稳定性、过度优化防护（留出人工评估）。
5. 安全门槛。红队测试集、拒绝率，安全 RM 与有帮助性 RM 分离。

没有 KL 监控时，拒绝交付 RLHF-PPO。拒绝使用小于目标策略的 RM。拒绝仅按长度给奖励。没有保留盲测人工评估集的流水线，标记为缺乏过度优化防护。
```

## 练习(Exercícios)

1. **简单。**Usou 500 para treinar dados de preferência sintética .`code/main.py`O modelo de recompensa de Bradley-Terry, em média, deve ser superior a 90% dos dados emitidos.
2. **中等。**取 $\beta \in \lbrace 0.0, 0.1, 1.0 \rbrace$运行玩具 PPO-RLHF 循环──分别绘制更新过程中 RM 得分与参考模型 KL 的关系── quais são as operações que ocorreram?
3. **困难。**Em comparação com o RLHF-PPO 流水线, o consumo de água calculado e o RM final ganha-se:

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 人类反馈强化学习（RLHF） | “对齐强化学习” | SFT + RM + PPO 三阶段流水线（Christiano，2017；Ouyang，2022）。 |
| 奖励模型（RM） | “评分网络” | 通过 Bradley-Terry 拟合成对偏好的标量函数。 |
| Bradley-Terry | “成对逻辑损失” | $P(y_+ \succ y_-) = \sigma(R(y_+) - R(y_-))$；标准 RM 目标。 |
| KL 惩罚（KL Penalty） | “留在参考模型附近” | 奖励中的 $\beta \cdot \mathrm{KL}(\pi_\theta \Vert \pi_{\text{ref}})$，抵御奖励投机的正则项。 |
| 奖励投机（Reward Hacking） | “古德哈特定律” | 策略利用 RM 缺陷；症状是奖励上升、人工评估不变。 |
| AI 反馈强化学习（RLAIF） | “AI 标注偏好” | 标签来自其他语言模型而非人类的 RLHF。 |
| 过程奖励模型（PRM） | “过程评分模型” | 对部分推理步骤评分，用于推理流水线。 |
| 宪法式 AI（Constitutional AI） | “Anthropic 的方法” | 根据明确规则引导 AI 生成偏好。 |

## 延伸阅读(Ler mais)

- [Christiano 等（2017）：从人类偏好进行深度强化学习](https://arxiv.org/abs/1706.03741): abre o artigo RLHF
- [Ouyang 等（2022）：InstructGPT，利用人类反馈训练语言模型遵循指令](https://arxiv.org/abs/2203.02155)O programa de discussão é o seguinte:
- [Stiennon 等（2020）：利用人类反馈学习摘要](https://arxiv.org/abs/2009.01325)RLHF: mais cedo para extração de RLHF:
- [Rafailov 等（2023）：直接偏好优化](https://arxiv.org/abs/2305.18290)O RLHF 时代的默认选择──
- [Bai 等（2022）：宪法式 AI，从 AI 反馈学习无害性](https://arxiv.org/abs/2212.08073)RLAIF e ciclo de auto-crítica.
- [Anthropic 的 RLHF 论文，Bai 等（2022）：训练有帮助且无害的助手](https://arxiv.org/abs/2204.05862)- Não, não.
- [Hugging Face TRL 库](https://huggingface.co/docs/trl): produção `RewardTrainer`和 `PPOTrainer`❖ Ler o código-fonte do treinador, entender a sua adaptação KL a valores e resultados
- [Hugging Face：图解基于人类反馈的强化学习](https://huggingface.co/blog/rlhf), Autor Lambert、Castricato、von Werra、Havrilla:带图示讲解三阶段流水线的经典导读──
- [von Werra 等（2020）：TRL，Transformer 强化学习](https://github.com/huggingface/trl):对应库;`examples/`提供 Llama、Mistral、Qwen 的端到端 RLHF 脚本。
- [Sutton 与 Barto（2018）：第 17.4 节，设计奖励信号](http://incompleteideas.net/book/RLbook2020.pdf)O resultado é o resultado da análise de resultados.
