# 评估:FID、CLIP 分数与人类偏好(Evaluation  FID, CLIP Score, Preferência Humana)

> Cada classificação de modelos gerados cita o FID, o CLIP, o número de partições e a taxa de ganhos dos seres humanos.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 8 · 01（分类），阶段 2 · 04（评估指标）
**Time:** ~45 分钟

## 问题(O problema)

O modelo deve ser feito em conformidade com a qualidade da amostra. A qualidade da amostra deve ser feita em conformidade com a condição de adesão.

- **弗雷歇起始距离（Fréchet Inception Distance，FID）。**Incepção 网络特征空间中真实与生成分布间的距离,越低越好──
- **CLIP 分数（CLIP Score）。**Clip de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem em formato de imagem de imagem em formato de imagem de imagem em formato de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de imagem de
- **人类偏好（Human Preference）。**两个模型在同一提示词上对决,由人类 (或 GPT-4级模型) 选择更好,再汇总为 Elo 分数――

Você também encontrará: 起始分数(Inception Score,IS;基本退役) 核起始距离(Kernel Inception Distance,KID) 、CMMD、ImageReward、PickScore、HPSv2、MJHQ-30k──每种都修正前一种的某项不足──

## 概念(O conceito)

![FID、CLIP 与偏好：三个维度，不同失效模式](../assets/evaluation.svg)

### FID:样本质量(FID  qualidade da amostra)

Heusel 等(2017)。步骤:

1. 提取 N 张真实图像与 N 张生成图像的Inception-v3特征(2048 维) 』
2. Para cada grupo, a média de distribuição é calculada.$\mu_r, \mu_g$Com relação à diferença$\Sigma_r, \Sigma_g$- Não.
3. $\text{FID} = \lVert \mu_r - \mu_g \rVert^2 + \mathop{\mathrm{Tr}}\left(\Sigma_r + \Sigma_g - 2 \cdot (\Sigma_r \cdot \Sigma_g)^{0.5}\right)$- Não.

Explicação: características do espaço distribuído entre dois múltiplos valores de diferença entre as distâncias.

失效模式:
- **小 N 时有偏。**FID em características distribuídas calculadas em média, pequena N 低估协方差, giveout虚低 FID──始终使用 $N \ge 10{,}000$- Não.
- **依赖 Inception。**Inception-v3 em ImageNet 上訓練──远离 ImageNet's domain ([[人脸]],美术、文字图像) ]]) vai ser obtido sem sentido FID──应使用领域专用特征提取器──
- **刷分。**过拟合Inception 先验可降低 FID,但不提升视觉质量──用下文 CMMD 应对──

### CLIP 分数:提示词遵循(Clip pontuação  adesão rápida)

Radford 等(2021)。对生成图像与提示词:

```text
clip_score = cos_sim( CLIP_image(x_gen), CLIP_text(prompt) )
```

Em 30k 张 张 图片生成上平均, obtém um modelo entre comparação de escala.

失效模式:
- **CLIP 自身盲点。**O modelo pode ser CLIP dividido em números elevados, mas não segue um complexo argumento.
- **短提示词偏差。**现实数据中短提示词有更多 CLIP 图像匹配──长提示词在机器上分数较低──
- **提示词刷分。**提示词加入高质量、4k、杰作会升高 CLIP 分数,但没有改善图文绑定──

CMMD(Jayasumana 等,2024)修复部分问题: us CLIP特征替换Inception, us μέγιστο μέσο τιμή差异 (MMD) substituir Frequência Distância,更能检测细微质量差异,

### O que é que é o "preferimento humano" (página 1)

提示选择词集合,用模型 A、B 生成,将配对展示给人类或强大语言模型 (LLM) 提示选择词集合,把胜负汇总为 Elo 或 Bradley-Terry 分数――基准包括:

- **PartiPrompts（Google）**:1,600 个多样提示词,12 类──
- **HPSv2**:107k 人类标注, amplamente utilizado como indicador de agente automático.
- **ImageReward**O que é que é que é o que é?
- **PickScore**O que é que é isso?
- **Chatbot Arena 式图像竞技场**- Não .https://imagearena.ai/E assim...

失效模式:
- **裁判差异。**Não especialistas e especialistas preferem diferentes, ambos são usados.
- **提示词分布。**精选提示词可能偏某类模型, deve registar a distribuição.
- **LLM 裁判奖励投机（Reward Hacking）。**O GPT-4 será um juiz de guerra que será enganado por uma fraude de saída.

## 组合使用(Use juntos)

O relatório de avaliação do produto deve incluir:

1. Em 10k a 30k amostras, em comparação deixaram fora de distribuição real de FID ((sample quality) ⋅
2. Compartilhar a informação com os dados do grupo de dados.
3. Por exemplo, a taxa de vitória de um jogo de futebol é de 0,5% em relação ao modelo anterior.
4. 失效模式分析:随机抽取 50 输出,标记已知问题 (), 标记已知问题 (), 标记已知问题 (), 标记已知问题 (), 标记已知问题 (), 标记已知问题 (), 标记已知问题 (), 标记已知问题 (), 标记已知问题 (), 标记已知问题 (), 标记已知问题 (), 标记已知问题 (), 标记已知问题 (), 标记已知问题 (), 标记已知问题 (), 标记已知问题 (), 标记已知问题 (), 标记已知问题 (), 标记已知问题 (), 标记已知问题 (), 标记已知问题 (), 标记已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已已

单一指标都不可信――三相互佐证的指标加定性评审,才支结论――

```figure
gx-fid-distributions
```

## 动手实现(Construir)

`code/main.py`Em sintese 特征向量上实现 FID、类 CLIP 分数与 Elo 汇总(u using 四维向量替代Inception特征) 你会看到:

- 小 N 与大 N 的 FID 计算及其偏差──
- Características do conjunto entre o restante do conjunto de partes de forma semelhante.
- 合成偏好流驱动的 Elo 更新规则──

### 第 1 步:四行实现 FID(Passo 1: FID em quatro linhas)

```python
def fid(real_features, gen_features):
    mu_r, cov_r = mean_and_cov(real_features)
    mu_g, cov_g = mean_and_cov(gen_features)
    mean_diff = sum((a - b) ** 2 for a, b in zip(mu_r, mu_g))
    trace_term = trace(cov_r) + trace(cov_g) - 2 * sqrt_cov_product(cov_r, cov_g)
    return mean_diff + trace_term
```

### 第 2 步:CLIP 式余弦相似度 ((Étapes 2: similaridade cosínica de estilo CLIP)

```python
def clip_like(image_feat, text_feat):
    dot = sum(a * b for a, b in zip(image_feat, text_feat))
    norm = math.sqrt(dot_self(image_feat) * dot_self(text_feat))
    return dot / max(norm, 1e-8)
```

### 第 3 步:Elo 汇总(Passo 3: Agregação de Elo)

```python
def elo_update(r_a, r_b, winner, k=32):
    expected_a = 1 / (1 + 10 ** ((r_b - r_a) / 400))
    actual_a = 1.0 if winner == "a" else 0.0
    r_a_new = r_a + k * (actual_a - expected_a)
    r_b_new = r_b - k * (actual_a - expected_a)
    return r_a_new, r_b_new
```

## 常见陷(Pitfalls)

- **N=1000 的 FID。**N 低于 10k 时这种启发式不可靠――报告低 N FID 的论文是刷分――
- **跨分辨率比较 FID。**A criação de 299×299 缩放会改变特征分布, apenas em correspondência de resolução abaixo comparar:
- **仅报告一个种子。**Pelo menos, 3 sementes, segundo os padrões.
- **负向提示词抬高 CLIP 分数。**Alguns fluxos de água passaram por cima de um ponto de encontro.
- **提示词重叠造成 Elo 偏差。**两模型若训练时都见过基准提示词,Elo 就无意义──使用留出提示词集──
- **付费众包人评偏差。**Prolific、MTurk 标注者偏年轻、偏技术友好──混合招募美术/设计专家──

## 实际应用(Use It)

Programa de avaliação da produção de 2026:

| 支柱 | 最低要求 | 推荐 |
|--------|---------|-------------|
| 样本质量 | 10k 样本对留出真实集的 FID | 加 5k CMMD 与逐类子集 FID |
| 提示词遵循 | 30k CLIP 分数 | 加 HPSv2、ImageReward、视觉问答（Visual Question Answering，VQA）式问答 |
| 偏好 | 相对基线的 200 对盲测 | 加 2000 对人评、LLM 裁判、Chatbot Arena |
| 失效分析 | 人工标记 50 个 | 人工标记 500 个，加自动安全分类器 |

Os quatro pilares são colocados num relatório para formar conclusões.

## 交付成果(Enviá-lo)

保存 `outputs/skill-eval-report.md` habilidades de recepção de novos modelos de inspecção e de base, produção de um plano de avaliação completo: quantidade de amostras, indicadores, modelos de inefficiência,

## 练习(Exercícios)

1. **简单。**运行 `code/main.py`❖ Em comparação com a distribuição do mesmo composto, N=100 e N=1000, o FID, relatar a amplitude de diferença.
2. **中等。**Com a utilização de características sintéticas CLIP 式 para a realização do CMMD (formula see Jayasumana etc. 2024) , compará-lo com a sensibilidade da FID à diferença de qualidade.
3. **困难。**复现 HPSv2 设置:从 Pick-a-Pic 子集取 1000 个图像与提示词对, de acordo com preferências

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| FID | “弗雷歇起始距离” | 真实与生成 Inception 特征高斯拟合之间的弗雷歇距离。 |
| CLIP 分数（CLIP Score） | “图文相似度” | CLIP 图像与文本嵌入间余弦相似度。 |
| CMMD | “FID 替代品” | CLIP 特征 MMD，偏差更小，无高斯假设。 |
| IS | “起始分数” | Exp KL(p(y|x) || p(y))；与现代模型质量相关性差，已退役。 |
| HPSv2 / ImageReward / PickScore | “学习得到的偏好代理” | 在人类偏好上训练的小模型，用作自动裁判。 |
| Elo | “国际象棋等级分” | 配对胜负的 Bradley-Terry 汇总。 |
| PartiPrompts | “基准提示词集” | Google 精选的 1,600 个提示词，覆盖 12 类。 |
| FD-DINO | “自监督替代品” | 使用 DINOv2 特征的弗雷歇距离（FD），更适合 ImageNet 之外领域。 |

## 生产说明:评估也是推理负载(Nota de produção: a avaliação também é uma carga de trabalho de inferência)

Para 10k de amostras calcular FID, significa gerar 10k de imagens 张图像──单张 L4 上,10242、50 步 SDXL base de um único pedido de cálculo requer cerca de 11 horas── avaliar o orçamento real existência, totalmente pertencente à offline 推理情形: maximization吞吐量, ignorar o tempo das palavras TTFT)──

- **增大批次，忽略延迟。**O valor de transferência é o máximo de carga de armazenamento estático de 80 GB H100`pipe(...).images`和 `num_images_per_prompt=8`, o tempo de utilização real é de 4 a 6 vezes maior do que o de um único pedido.
- **缓存真实特征。**Tráfico de referência de Inception (FID) ou CLIP (CLIP)`.npz`Não reconsidere cada avaliação.

持续集成 (Continuous Integration,CI) /回归门禁: cada PR 在 500 样本子集上运行 FID 与 CLIP 分数(约 30 分钟);

## 延伸阅读(Ler mais)

- [Heusel 等（2017）：双时间尺度更新规则训练的 GAN 收敛到局部纳什均衡（GANs Trained by a Two Time-Scale Update Rule Converge to a Local Nash Equilibrium，FID）](https://arxiv.org/abs/1706.08500)O que é o "FID"
- [Jayasumana 等（2024）：重新思考 FID：迈向更好的图像生成评估指标（Rethinking FID: Towards a Better Evaluation Metric for Image Generation，CMMD）](https://arxiv.org/abs/2401.09603)- Sim, sim.
- [Radford 等（2021）：从自然语言监督学习可迁移视觉模型（Learning Transferable Visual Models from Natural Language Supervision，CLIP）](https://arxiv.org/abs/2103.00020)- Não, não.
- [Wu 等（2023）：HPSv2：全面的人类偏好分数（HPSv2: A Comprehensive Human Preference Score）](https://arxiv.org/abs/2306.09341)- Não, não.
- [Xu 等（2023）：ImageReward：学习和评估文生图的人类偏好（ImageReward: Learning and Evaluating Human Preferences for Text-to-Image Generation）](https://arxiv.org/abs/2304.05977)ImagemReward:
- [Yu 等（2023）：扩展自回归模型以生成内容丰富的文生图（Scaling Autoregressive Models for Content-Rich Text-to-Image Generation，Parti + PartiPrompts）](https://arxiv.org/abs/2206.10789)PartiPrompts.
- [Stein 等（2023）：揭示生成模型评估指标的缺陷（Exposing flaws of generative model evaluation metrics）](https://arxiv.org/abs/2306.04675)O que é que é o problema?
