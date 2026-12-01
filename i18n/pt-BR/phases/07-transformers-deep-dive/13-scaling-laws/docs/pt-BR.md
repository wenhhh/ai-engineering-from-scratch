# 扩展定律(Lei de Escalação)

> O estudo de Kaplan 2020 diz: modelo cada vez maior, perda cada vez menor. Hoffmann 2022 diz: vocês não estão treinados.

**Type:** Learn
**Languages:** Python, Rust
**Prerequisites:** 阶段 7 · 05（完整 Transformer），阶段 7 · 07（GPT）
**Time:** ~45 分钟

## 问题(O problema)

 possui C FLOPs  treinar orçamento  e desejar obter o melhor modelo, há dois parâmetros de regulação:

1. **多少参数（N）？**模型越大, capacidade越高──
2. **多少训练词元（D）？**O número de dados aumenta, a capacidade de utilização aumenta.

FLOPs 近似按 `6 × N × D`扩展── pode aumentar N、 reduzir D, também pode aumentar D、 reduzir N── qual é melhor?

Antes de 2022, a resposta é: 大力增加 N── GPT-3(2020) há 175B 参数, em aproximadamente 300B 词元上训练, cada参数 é de cerca de 1,7 词元── Kaplan 扩展定律支持这一做法──

Hoffmann 等(2022) treinar Chinchilla 小型模型家族时发现不同结论:最优比例更接近**每参数 20 个词元** O volume de treinamento do GPT-3 é inferior a cerca de 10 vezes.

Em 2026 pertence ao mundo da lei Chinchilla, mas há uma importante reviravolta. Llama 3 8B treinou 15 bilhões de palavras, 1,875 palavras por parâmetro, alcançando a Chinchilla 94 vezes a melhor proporção. Para um modelo de uso em larga escala, o custo de raciocínio é mais importante do que o custo de treinamento, por isso, ultrapassando o excesso de treinamento de Chinchilla, em troca de ocupação de menores unidades, é a prática padrão de 2026.

## 概念(O conceito)

![Chinchilla 曲线：不同 N/D 比例下损失与计算量的关系](../assets/scaling-laws.svg)

### Hoffmann 定律 ((A lei de Hoffmann)

O artigo de Chinchilla 论文给出的损失规律为:

```math
L(N, D) = \frac{A}{N^\alpha} + \frac{B}{D^\beta} + E
```

- $N$= 参数量(不含嵌入)
- $D$= 訓練词元数──
- $\alpha \approx 0.34$- Não.$\beta \approx 0.28$(大致对称)
- $E \approx 1.69$, não há limite de perda.
- $A \approx 406$- Não.$B \approx 411$- Não.

扩展时,两项相互权衡──固定计算量($C = 6ND$), para $N$求导并求解──采用上述 $\alpha$Com$\beta$时, procura de índice de diferença$N$- 0,45$D$O orçamento é de 0,55%, de modo que a melhor percentagem precisa varia lentamente com o orçamento.`code/main.py`通过网格搜索求解――论文中直接测量最优点位置前两种拟合方法将两种指数都定在0.5左右, dá-se, portanto, uma experiência de proporção fixa.$D = 20N$- Não .$C = 6ND$, experiência法则写作:

```math
\begin{aligned}
N_{\text{opt}} &\approx 0.22 \times (C/6)^{0.5} \\
D_{\text{opt}} &\approx 4.5 \times (C/6)^{0.5} \\
D_{\text{opt}} / N_{\text{opt}} &\approx 20
\end{aligned}
```

計算最优: cada参数 20 个词元。

### Por que ainda tens de treinar demais?

Chinchilla, o melhor para cada treinamento FLOP, o mínimo de perda de treinamento.

Para o serviço mensal de um bilhão de palavras, a teoria domina o custo total.

- - Não, não.
- 延迟仅为Chinchilla 最优 70B 模型的一小部分──
- A qualidade para a maioria das tarefas já está suficientemente próxima.

DeepMind 2024  过度训练是新最优(Over-training é o novo ideal) Sobre isso foi formulado.

### 涌现与平滑性 (emergência versus suavidade)

Uma das frases é: o cálculo, a raciocínio, a capacidade de seguir a linha de pensamento, etc. surgem de repente numa certa escala.

Schaeffer etc. (em 2023) considera que esta é uma hipóteses de medição: os indicadores de emergência usam avaliações inconstantes, como precisão de correspondência, atingir a taxa de precisão do valor, ocultando a melhoria de planeamento do valor lógico de nível inferior.

O conselho de 2026 é: baseado na previsão de perdas continuas, base de salto é sempre um pressuposto de avaliador.

### 2026 (The 2026 picture)

扩展定律 ainda vigente, mas:

| 因素 | 如何变化 |
|--------|-------------|
| 数据质量 | 筛选“好”词元（Phi 式）带来 >2× 有效计算量的曲线位移 |
| MoE | 总参数与激活 FLOPs 解耦，按激活 FLOPs 研究扩展定律 |
| 后训练 | 某些能力（指令遵循、代码）受 SFT+RLHF 影响大于预训练 |
| 多模态 | 图像与文本词元共同扩展，各模态有独立曲线 |
| 合成数据 | 模型生成训练数据，有效计算量可产生复合收益 |

Muon 优化器(Kimi Moonlight,2024) 展示约2× 有效计算量收益──部分 2026年训练默认使用 Muon──它改变扩展定律的绝对常数,而不是形状──

```figure
scaling-laws
```

## 动手实现(Construir)

参见 `code/main.py` Nós realizamos a equivalencia de perda de Chinchilla, e não para vários orçamentos de cálculo$(N, D)$- Não.

### 第 1 步: Chinchilla 损失(Passo 1: perda de chinchilla)

```python
def chinchilla_loss(N, D, A=406.4, B=410.7, alpha=0.34, beta=0.28, E=1.69):
    return A / N ** alpha + B / D ** beta + E
```

Em fixação$C = 6ND$Baixo, desenho$L$Sobre o$(N, D)$de igual alta linha não procura o mínimo valor.

### 第 2 步:计算最优前沿 (fase 2: fronteira computacional-ótima)

Para o`1e17`Até`1e25`FLOPs  orçamento, busca satisfação $6ND = C$ e reduzir as perdas $(N, D)$, % de verificação $D/N \approx 20$- Não.

### 第 3 步: custos de formação excessiva

計算訓練小 10 倍模型時付額外損失,即 N 為最佳值的 1/10、D 為最佳值的 10 倍──同時報告換換推理 FLOPs 節省量,它與 N 成比例──

### 第 4 步:与真实模型比较(Passo 4: comparação com modelos reais)

代入 GPT-3、Chinchilla、Llama 3 8B、DeepSeek-V3(activparam) 已知 `(N, D)`Para, comparar perdas de previsão com perdas de relatório.

## 实际应用(Use It)

Você não é muito provável que você treine seu próprio modelo, mas a lei de expansão pode dizer-lhe:

1. **微调数据是否足够。**Se os dados da missão forem inferiores a 20 palavras por parâmetro do modelo base, a perda prevista será em algum limite inferior.
2. **是否选更大基础模型。**Se o orçamento estiver totalmente destinado a conceber, priorizaremos os modelos de formação mais longos.
3. **收益何时递减。**Depois de 1000x, a variação numérica da perda se torna ruído.

**2026 年研究方向：**

- **数据受限区间（Data-constrained regime）。**网络高质量词元有限, 过后的英语约510亿.
- **计算倍增技巧（Compute-multiplier tricks）。**Muon, MoE, melhores dados são selecionados para alterar os números constantes, e não para a linha de aproximação.
- **强化学习扩展定律（Scaling laws for RL）。**尚未解决── Evidências iniciais indicam que a prática de forte química é muito diferente da prática de preparação──

## 交付成果(Enviá-lo)

参见 `outputs/skill-training-budget-estimator.md` Esta habilidade, com base no orçamento de cálculo, na implementação de restrições e perdas de objetivos, é escolhida para novos treinamentos `(N, D, hours, GPU)`- Não.

## 练习(Exercícios)

1. **简单。**运行 `code/main.py`, imprimir orçamento `1e20`- Não.`1e22`- Não.`1e24`Baixo Chinchilla , o melhor .$(N, D)$, Comparar com o modelo real.
2. **中等。**实现 Hoffmann's loss 计算量曲线──为计算最优前沿绘画损失与 `log10(C)`Relação. Descobrir o que é que é o que se espera.$>10^{28}$FLOPs.
3. **困难。**Em um mesmo conjunto de dados, treinar 5 modelos de micro-modelo (parâmetros 100K a 10M), adaptar-se à sua própria lei de expansão, estimativa$\alpha$和 $E$O que é o seu índice de valor?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 参数（Parameters，N） | “模型大小” | 非嵌入权重数量，决定容量。 |
| 词元（Tokens，D） | “训练数据” | 见过的训练词元数量，决定参数利用程度。 |
| 计算量（Compute，C） | “花掉的 FLOPs” | 标准 Transformer 近似为 `6 × N × D`。 |
| Chinchilla 最优（Chinchilla-optimal） | “D/N ≈ 20” | 使每预训练 FLOP 损失最低的比例。 |
| 过度训练（Over-training） | “超过 Chinchilla” | 花额外训练 FLOPs 节省推理 FLOPs；D/N >> 20。 |
| 不可约损失（Irreducible loss） | “下限” | 扩展定律的 $E$ 项，即数据本身的熵。 |
| 涌现能力（Emergent capability） | “规模增大时突然跳跃” | 常是评分器假象；连续损失是平滑的。 |
| 有效计算量（Effective compute） | “训练效率倍增器” | 更好的数据、优化器或架构，使一次 FLOP 发挥更大作用。 |

## 延伸阅读(Ler mais)

- [Kaplan 等（2020）：神经语言模型扩展定律（Scaling Laws for Neural Language Models）](https://arxiv.org/abs/2001.08361)O estudo foi concluído em 18 de janeiro de 2015.
- [Hoffmann 等（2022）：训练计算最优的大语言模型（Training Compute-Optimal Large Language Models）](https://arxiv.org/abs/2203.15556)Chinchilla.
- [Schaeffer 等（2023）：大语言模型的涌现能力是海市蜃楼吗？（Are Emergent Abilities of Large Language Models a Mirage?）](https://arxiv.org/abs/2304.15004)O que é que se passa?
- [Sardana、Frankle（2024）：超越 Chinchilla 最优：在语言模型扩展定律中计入推理（Beyond Chinchilla-Optimal: Accounting for Inference in Language Model Scaling Laws）](https://arxiv.org/abs/2401.00448)O excesso de treinamento de Lama é adequado ao seu peso.
- [Jordan 等（2024）：Muon：神经网络隐藏层优化器（Muon: An optimizer for hidden layers in neural networks）](https://kellerjordan.github.io/posts/muon/)2× 计算倍增器──
