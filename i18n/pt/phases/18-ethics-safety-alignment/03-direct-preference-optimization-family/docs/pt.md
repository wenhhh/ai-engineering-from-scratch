# 直接偏好优化系列(A família de otimização de preferências diretas)

> Rafailov  et al. ([[2023) } provou que a melhor solução do RLHF pode ser usada para expressar dados preferenciais em forma fechada, de modo a poder saltar um modelo de recompensa evidente, estratégias de otimização direta.

**Type:** Learn
**Languages:** Python (stdlib, six-variant preference-loss comparator), TypeScript
**Prerequisites:** 阶段 18 · 01（InstructGPT）、阶段 18 · 02（奖励投机（Reward hacking））、阶段 10 · 08（直接偏好优化基础（DPO basics））
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- Desde o KL 约束 RLHF 最优解推导 DPO 的闭式形式──
- Explicar o IPO, KTO, SimPO, ORPO e BPO, reparando quais são os erros do DPO.
- 区分隐式奖励差距 (implicit reward gap) 与偏好强度 (preferência) ,并解释 IPO 恒等映射 (identity mapping)
- 解释 Rafailov 等人(NeurIPS 2024) Por que provam que, mesmo sem um modelo de recompensa evidente, a DAA 仍将过度优化──

## 问题(O problema)

第 1 课的 RLHF 目标:

```math
\max_{\pi} \; \mathbb{E}_{x, y \sim \pi} \big[ r(x, y) \big] - \beta \, \mathrm{KL}(\pi \,\|\, \pi_{\text{ref}})
```

具有已知的最优解:

```math
\pi^*(y \mid x) = \frac{1}{Z(x)} \, \pi_{\text{ref}}(y \mid x) \exp\!\left(\frac{r(x, y)}{\beta}\right)
```

Assim, a recompensa pode ser definida de forma oculta por meio das melhores estratégias e das estratégias de referência:

```math
r(x, y) = \beta \log \frac{\pi^*(y \mid x)}{\pi_{\text{ref}}(y \mid x)} + \beta \log Z(x)
```

Para transformá-lo em Bradley-Terry 偏像然后,配分函数 (Função de partição)`Z(x)`Vai ser eliminado, porque depende apenas de...`x`                                                                                                                                                                                                                                                              

O problema é que esta suposta suposição de que a melhor solução possível, a preferência de dados, está distribuída, e a estratégia de referência é o modelo real.

## 概念(O conceito)

### 直接偏好优化(DPO, Rafaelov etc,2023)

```math
L_{\text{DPO}} = -\log \sigma\!\left(
  \beta \log \frac{\pi(y_w \mid x)}{\pi_{\text{ref}}(y_w \mid x)}
  - \beta \log \frac{\pi(y_l \mid x)}{\pi_{\text{ref}}(y_l \mid x)}
\right)
```

Pode surgir uma questão:

- 隐式奖励差 `beta * (log(pi/pi_ref)_w - log(pi/pi_ref)_l)`没有上界──微小的偏好也可能产生任意大的差距──
- 损失会推动被选回答与被拒回答的对对数概率朝相反方向变化──只要被拒答下降得更快,被选回答的绝对对数概率也可以被压低──这是被选回答退化 (degraded Chosen Response) fenómeno──
- Distribuição de preferências (de acordo com a estratégia de referência, as duas respostas são muito raras) e geram recompensas arbitrárias.

### 恒等偏好优化 ((IPO,Azar etc., 2024)

恒等偏好优化(Identity Preference Optimization) utiliza o tipo de projeção de preferências em substituição ao número de sigmoid──perda para variação de erro quadrado em relação a um objetivo de divisão:

```math
L_{\text{IPO}} = \left( \log \frac{\pi(y_w \mid x)}{\pi_{\text{ref}}(y_w \mid x)} - \log \frac{\pi(y_l \mid x)}{\pi_{\text{ref}}(y_l \mid x)} - \frac{1}{2\beta} \right)^2
```

间隔受 `1/(2 beta)` limitação, não aumentando de forma ilimitada, a diferença entre a intensidade de preferência e a recompensa oculta.

### 卡尼曼特沃斯基优化(KTO,Ethayarajh etc,2024)

Otimizar Kahneman-Tversky) completamente abandonado à estrutura.

```math
v(x, y) = \sigma\!\left(\beta \log \frac{\pi(y \mid x)}{\pi_{\text{ref}}(y \mid x)} - z_{\text{ref}}\right)
```

Profícios e perdas em diferentes pesos, Profícios e perdas em diferentes pesos, Profícios e perdas em diferentes pesos, Profícios e perdas em diferentes pesos, Profícios e perdas em diferentes pesos, Profícios e perdas em diferentes pesos, Profícios e perdas em diferentes pesos, Profícios e perdas em diferentes pesos, Profícios e perdas em diferentes pesos, Profícios e perdas em diferentes pesos, Profícios e perdas em diferentes pesos, Profícios e perdas em diferentes pesos, Profícios e perdas em diferentes pesos, 

### 简单偏好优化(SimPO,Meng etc,2024)

简单偏好优化(Simple Preference Optimization) faz com que o treinamento de sinais coincida com o processo de geração.

```math
L_{\text{SimPO}} = -\log \sigma\!\left(
  \frac{\beta}{|y_w|} \log \pi(y_w \mid x)
  - \frac{\beta}{|y_l|} \log \pi(y_l \mid x)
  - \gamma
\right)
```

Entre eles,`gamma`保持稳定──长度归结消除了利用DPO 长度偏差失效模式的动机; 根据构建方式,更长的 `y_w`Trará uma maior diferença de probabilidade de contra-número.

### 优势比偏好优化(ORPO,Hong etc., 2024)

优势比偏好优化 (Odds-Ratio Preference Optimization) ⇒ SFT 负对数似然 (Negativo log-probabilidade) ⇒

```math
\begin{aligned}
L_{\text{ORPO}} &= L_{\text{NLL}}(y_w) + \lambda L_{\text{OR}} \\
L_{\text{OR}} &= -\log \sigma\!\left(\log \frac{\text{odds}(y_w)}{\text{odds}(y_l)}\right)
\end{aligned}
```

Não usa estratégias de referência, mas é feita por SFTs. O treinamento requer apenas uma fase, para conseguir um modelo de base, não precisa de um SFTs.

### 行为保持优化(BPO,ICLR 2026 投稿,OpenReview id=b97EwMUWu7)

O método indica que os candidatos responderam ao problema de regresso:`y_w > y_l`Mas ...`y_w`O relatório de estudo, em relação ao DPO, no trabalho de cálculo matemático de Llama-3.1-8B-Instruct, a taxa de precisão aumentou +10,1%[2].

### 普遍结论:DAA 仍会过度优化 (O resultado universal: os DAA ainda se otimizam demais)

Rafailov e outros  diretamente em conjunto  algoritmo de recompensa                                                                                                                                                                                                                                                       

DAA  não pode se livrar do antigo fenómeno de Hard-Hart. Eles apenas vão colocar o problema em posição de ocorrência, de um modelo de recompensa super-otimizado para um modelo de referência comparado com um valor super-otimizado.

### 如何选择(Escolher entre eles,2026)

- Se houver grande quantidade de dados de preferência, use o DPO de beta conservado; se a diferença de comprimento é evidente, use o SimPO.
- Se houver não-contra-de-valores, use KTO.
- Se quisermos começar a utilizar o modelo básico de um único ciclo de fluxo de água, usemos o ORPO.
- Se DPO aparecer no dia-a-dia, usar BPO.
- Se a diferença de intensidade preferencial é grande, e o DPO está a tendência de

Cada laboratório realizará uma série de testes em todos os cinco métodos, e novamente escolherá o melhor método para cada tarefa. Não há razão para pensar que a melhor escolha das tarefas matemáticas e de segurança seja necessariamente a mesma.

```figure
dpo-margin
```

## 实际应用(Use It)

`code/main.py`Em um conjunto de dados de preferências de brinquedos, comparar seis perdas: DPO, IPO, KTO, SimPO, ORPO e BPO, entre as quais a intensidade de preferência real varia com o parâmetro.

## 交付成果(Enviá-lo)

本课生成 `outputs/skill-preference-loss-selector.md` dados dados dados dados de conjunto (incluindo: ), recomendar uma perda de preferência e relatar o seu modo de prevenção de falhas;

## 练习(Exercícios)

1. 运行 `code/main.py`, relatório DPO e BPO, resposta final dos selecionados à redução da probabilidade numérica.

2. Modificar os dados preferenciais, para que todos os pares tenham a mesma intensidade.

3. 让被拒绝回答的平均长度达到被选中回答的两倍――, em caso de não alterar outras configurações, use valores numéricos para mostrar a utilização do DPO para a duração, bem como a correção do SimPO para esta questão――.

4. Rafailov 等人(NeurIPS 2024) considera que a DAA 会过度优化──复现一个单点版本: desenho selecionado para responder a redução de rejeição de resposta KL 散度,并观察 beta 较大时 DPO 过度优化──

5. 阅读 BPO 论文摘要(OpenReview b97EwMUWu7) 』写出 BPO 在 DPO 上添加那一行修正,并与 `code/main.py`O desenvolvimento nuclear

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 直接偏好优化（DPO） | “没有奖励模型的 RLHF” | 从 RLHF 闭式最优解推导的损失，只涉及策略参数 |
| 隐式奖励（Implicit reward） | “对数比” | `beta * log(pi(y\|x) / pi_ref(y\|x))`，即 DPO 隐含的奖励 |
| 恒等偏好优化（IPO） | “有界 DPO” | 用恒等映射替代对数 sigmoid；隐式奖励差距以 `1/(2 beta)` 为上限 |
| 卡尼曼–特沃斯基优化（KTO） | “非配对 DPO” | 在单个标签上使用带损失厌恶的前景理论效用 |
| 简单偏好优化（SimPO） | “无参考策略的 DPO” | 长度归一化对数似然加间隔，不使用参考策略 |
| 优势比偏好优化（ORPO） | “单阶段 DPO” | 负对数似然加优势比偏好项，从基础模型开始一次完成训练 |
| 行为保持优化（BPO） | “保持被选中回答的 DPO” | 在 DPO 上增加惩罚项，惩罚被选中回答绝对对数概率的下降 |
| 被选中回答退化（Degraded Chosen） | “被选中的也下降了” | 只要被拒绝回答下降得更快，DPO 就会降低被选中回答的对数概率 |
| 直接对齐算法（DAA） | “直接对齐算法” | 任何跳过显式奖励模型的偏好损失方法 |

## 延伸阅读(Ler mais)

- [Rafailov 等：直接偏好优化（Direct Preference Optimization，NeurIPS 2023，arXiv:2305.18290）](https://arxiv.org/abs/2305.18290)
- [Azar 等：理解从人类偏好中学习的通用理论范式（A General Theoretical Paradigm to Understand Learning from Human Preferences，AISTATS 2024，arXiv:2310.12036）](https://arxiv.org/abs/2310.12036)O que é o "IPO"?
- [Ethayarajh 等：KTO，将模型对齐视为前景理论优化（KTO: Model Alignment as Prospect Theoretic Optimization，arXiv:2402.01306）](https://arxiv.org/abs/2402.01306)
- [Meng、Xia、Chen：简单偏好优化（SimPO，NeurIPS 2024，arXiv:2405.14734）](https://arxiv.org/abs/2405.14734)
- [Hong、Lee、Thorne：优势比偏好优化（ORPO，EMNLP 2024，arXiv:2403.07691）](https://arxiv.org/abs/2403.07691)
- [BPO：行为保持优化（Behavior Preservation Optimization，ICLR 2026，OpenReview b97EwMUWu7）](https://openreview.net/forum?id=b97EwMUWu7)
- [Rafailov 等：直接对齐算法中奖励模型过度优化的缩放定律（Scaling Laws for RM Overoptimization in DAAs，NeurIPS 2024，arXiv:2406.02900）](https://arxiv.org/abs/2406.02900)
