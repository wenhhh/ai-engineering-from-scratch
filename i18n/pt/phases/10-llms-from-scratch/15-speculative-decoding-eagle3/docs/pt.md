# 推测解码与 EAGLE-3(Descodificação especulativa e EAGLE-3)

> 阶段 7 第 16 课已证明数学结论:Leviathan 拒绝规则精确保留验证模型的分布──本课从训练角度解读 2026年生产推测解码──EAGLE-3 将草稿模型从廉价近似变成专门设计的小网络,使用验证模型自隐状态训练,再加入训练时测试循环,使训练与推理分布一致──结果是端到端提升速度3到6.5倍,聊天任务逐词接受率超过0.9,且不牺牲分布精度──2026年每一个生产推都默认提供它──

**Type:** Build
**Languages:** Python (stdlib), Rust
**Prerequisites:** 阶段 7 第 16 课（推测解码数学），阶段 10 第 12 课（推理优化）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- Usar uma frase para apresentar a teoria de Leviathan, e provar a distribuição de modelos e modelos de produção de ciclos de sugestão e de verificação.
- 理从原始推测解码 ((Leviathan,2023) Eagle、Eagle-2 和Eagle-3 两年发展,指出每一步消除的具体限制──
- 根据接受率 `α`Comparado com o custo do modelo de rascunho e de verificação`c`计算预期加速,并为各区间选择最优草稿长度 `N`- Não.
- A partir do zero, o ciclo de avaliação completa é implementado: a partir do 0, a partir do 0, a partir do 0, a partir do 0, a partir do 0, a partir do 0, a partir do 0, a partir do 0, a partir do 0, a partir do 0, a partir do 0, a partir do 0, a partir do 0, a partir do 0, a partir do 0, a partir do 0, a partir do 0, a partir do 0, a partir do 0, a partir do 0, a partir do 0, a partir do 0, a partir do 0, a partir do 0, a partir do 0, a partir do 0, a partir do 0, a partir do 0, e do 0, e do 0, a partir do 0, do 0 e do 0, do 0, do 0, do 0 e do 0, do 0, do 0 e do 0 e do 0, do 0 e do 0, do 0 e do 0 e do 0, do 0 e do 0, do 0 e do 0, do que é o valor de valor de recompensa.

## 问题(O problema)

70B Modelo em H100  上回归解码,可能每秒只生成35个词元──GPU 远未和,上限来自内存带宽: cada palavra元从高带宽内存(HBM) loaded into 70B 权重,执行一步运算,产生一个浮点数──计算单元大多置──

推测解码将将其转化为可解决的吞吐量问题――低成本草稿通过 `N`Próximo artigo Proposta de`N`个词元──验证模型对前和全部 `N`O esboço só funciona uma vez.`i`A diferença entre a distribuição de dados e a distribuição de dados é que a distribuição de dados é uma das principais variáveis de dados que podem ser encontradas.`N+1`个接受词元,而非一个──

关键定理由 Leviathan、Kalman、Matthias em ICML 2023 提出: a distribuição de saída é completamente igual à das amostras de modelos de verificação diretamente, não é quase, mas é totalmente coincidente.

阶段 7 第 16 课提供数学,本课提供训练──优质草稿的加速收益可达到廉价草稿的2倍──EAGLE、EAGLE−2、EAGLE-3;; Li 等,20242025)

## 概念(O conceito)

### Não variação: Leviathan 拒绝采样 (a invariante: levantamento de amostras de rejeição de Leviathan)

Que`p(t)`Para determinar a distribuição de valores do modelo do projeto,`q(t)`Para verificar o modelo distribuído.`d ~ p`, em probabilidade`min(1, q(d) / p(d))` Acceptar  Rejeitar  Distribuir `(q - p)_+ / ||(q - p)_+||_1`采样──最终样本服从 `q`  `p`Há muito, isso tudo é verdade:

- Não .`N`Próximo:`prefix + d_1 + ... + d_N`Apenas executar uma vez o modelo de verificação.`q_1, q_2, ..., q_{N+1}` De esquerda para direita, primeiro em posição `j` rejeitar   rejeitar  rejeitar  rejeitar  rejeitar  rejeitar  rejeitar`residual(q_j, p_j)`采样并停止──全部接受时,从 `q_{N+1}`采样一个奖励词元(Togo de bônus) 』

### 加速由什么决定 (O que determina a velocidade)

Que`α`Para cada um dos termos do projecto,`c = cost(draft) / cost(verifier)`Por custo comparado.

```math
\mathbb{E}[\text{accepted}] = \frac{1 - \alpha^{N+1}}{1 - \alpha}
```

O tempo real de cada palavra aceita é `(N * c + 1) / E[accepted]`- Não.`N`O melhor é encontrar o melhor.`α = 0.8, c = 0.05`, o melhor `N`Cerca de 57, aceleração 3,2 vezes.`α = 0.95, c = 0.02`, o melhor `N`Cerca de 810 vezes, aceleração aproximada de 5 vezes.

O factor mais importante é:`α`Fixação`N = 5`时, de `α = 0.6`(原始草稿) melhorada até `α = 0.9`(EAGLE-3), número de palavras de aceitação pré-eventual de cada experiência para a divulgação aumentou de 2,2 para 4,1

### 两年的演进 (A progressão de dois anos)

**原始推测解码（Vanilla Speculative，Leviathan，2023）。**O rascunho é um modelo de linguagem mais pequeno e grande, facilmente inserido,`α ≈ 0.6`É melhor acelerar duas vezes.

**EAGLE-1（Li 等，2024）。**O esboço é geralmente um pequeno transformador de apenas duas camadas, para inserir a última camada oculta do modelo de verificação, diretamente antecipando o seguinte.`α`提升到0.70.8──

**EAGLE-2（Li 等，2024）。**增加动态草稿树(Dynamic Draft Tree): não mais proposta `N`个词元的单序列, em vez de apresentar um pequeno candidato, usando um modelo de testes uma vez para frente para se propagar através de uma avaliação de atenção, seguindo o caminho da maior probabilidade.`α` ≈ 0,85 ≈

**EAGLE-3（Li 等，2025，NeurIPS）。**Refazer duas modificações. Primeiro, eliminar completamente os traços de perda de previsão: EAGLE-1/2 training drafts matching verification model hidden state, limitando o aumento da receita de dados; EAGLE-3 direct training vocabulary prediction。 posterior introdução:

### 键值缓存回滚(KV cache rollback)

验证在一次传播中将验证模型键值缓存扩展 `N`个条目──如果位置 `j`É rejeitado, localização.`j-1`后后缓存内容就不再正确──常见实现有两种:写入临时缓冲区,接受后提交(vLLM、TensorRT-LLM);或维护物理缓存与逻辑长度,在拒绝时截断──无论哪种,回滚成本都是层次的字节操作,相对前向传播可忽视──

EAGLE-2 树搜索中,验证模型使用遵循树拓的非因果掩码进行注意计算.

### 2026 年草稿架构(Desenhos de arquiteturas em 2026)

| 策略 | 草稿类型 | `α` | 加速 | 训练成本 |
|----------|-----------|-----|---------|---------------|
| 原始方法（Vanilla） | 独立小型大语言模型 | 0.55-0.70 | 1.8-2.3× | 无（复用已有小模型） |
| Medusa | 验证模型上的额外语言模型头 | 0.65-0.75 | 2-3× | ~1B SFT 词元 |
| EAGLE-1 | 基于隐藏状态的单层 Transformer | 0.70-0.80 | 2.5-3× | ~60B 词元 |
| EAGLE-2 | EAGLE-1 + 动态草稿树 | 0.80-0.88 | 3-4× | ~60B 词元 |
| EAGLE-3 | 多层特征融合 + TTT | 0.88-0.92 | 3.5-6.5× | ~60-200B 词元 |
| 前瞻方法（Lookahead） | 无草稿（雅可比迭代，Jacobi Iteration） | 不适用 | 1.3-1.6× | 无 |

Aqui está .`α`列是接受路径上每一个词元的接受率,测量在聊天基准,且草稿模型在匹配的聊天数据上训练――这属于上限区间――阶段 10 · 25 在不同实验配置下引用EAGLE-3 的0.82,而阶段 17 · 05 在规划通用聊天生产部署时按0.6至0.8 估算――在选择.`N`Antes, por favor, primeiro teste o seu próprio tráfego.`α`- Não.

Em 2026 em produção, o VLLM e o SGLang têm um ponto de inspecção disponível em fase de adopção de EAGLE-3, caso contrário, adotará o EAGLE-2.

```figure
l5-spec-decode-eagle
```

## 动手实现(Construir)

- Não .`code/main.py` Este é um ciclo completo de Leviathan 推测, contendo N 词元草稿、验证模型并行传播、逐位置拒绝、残差采样、奖励词元、键值回滚, bem como distribuição de saída e diretamente de `q`采样一致的经验证──

### 第 1 步: rejeitar regras

```python
def accept(q_prob, p_prob, u):
    if p_prob <= 0:
        return True
    return u < min(1.0, q_prob / p_prob)
```

### 第 2 步:残差分布 (fase 2: distribuição residual)

```python
def residual(q, p):
    raw = [max(0.0, qi - pi) for qi, pi in zip(q, p)]
    s = sum(raw)
    if s == 0:
        return list(q)
    return [r / s for r in raw]
```

### 第 3 步:完整推测步骤(Passo 3: um passo especulativo completo)

`spec_step`De`p`起草 `N`个词元, novamente através de uma vez并行 `q`评估验证全部草稿── para cada palavra aplicação rejeição de regras, primeira rejeição quando de residual distribuição de variação `q_{N+1}`输出奖励词元──

### 第 4 步:键值回滚记账(Passo 4: contabilidade de rollback KV)

模拟器为每个工作器跟踪逻辑                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  `kv_length`❖ Aceitar `k`个草稿时, executar `kv_length += k`Posição`j`拒绝时,缓存已写到 `j`后,但逻辑长度设为 `prefix_length + j + 1`, é o termo modificado após um posicionamento.

### 第 5 步: Leviathan 检验(Passo 5: o cheque Leviathan)

运行 50,000 个推测步骤, 统计接受词元的经验分布,与直接从 `q`采样 50.000 样本比较;;卡方统计量(Chi-quadrat Statistics) deve ser muito inferior ao valor clínico, em prática

### 第 6 步: aceleração vs α   步 6: aceleração vs α)

Usando diferentes dimensões`p`- Não .`q`,扫描草稿质量──测量 `α`, re-desenhar o número de palavras-chave pré-espectivas utilizadas para cada teste`α`Com`N`O programa de imprensa da EAGLE-3 é o programa de imprensa da EAGLE-3 (em inglês).`α ≈ 0.9`) como fazer a cada teste de emprego obter 45 个词元──

## 实际应用(Use It)

Utilize EAGLE-3 `vllm serve`- Não .

```bash
vllm serve meta-llama/Llama-3.3-70B-Instruct \
  --speculative-config '{
    "model": "yuhuili/EAGLE3-LLaMA3.3-Instruct-70B",
    "num_speculative_tokens": 5,
    "method": "eagle3"
  }'
```

Segundo o estudo da EAGLE-3, em H100, a SGLang usava a tração da EAGLE-3 cerca de 1,38 vezes maior do que a do original.

适合使用推测解码的场景:

- p50 延迟比峰值吞吐量更重要任何交互聊天负载──
- 代码生成与结构化输出(JSON、SQL) ―― objetivo distribuição altitude previsível, portanto `α` ≈ 0,9 ≈
- 长文本生成(数千词元) ―― A aceleração da venda de mercadorias continua a produzir lucros。

Não adequado:

- 很小的模型(< 3B), o rascunho não é muito mais barato que o modelo de teste.
- Pequeno batch-1 CPU 部署, ras ras ras rasso modelo de memória de expansão pode não valer a pena.
- 导致  `α`骤降的超高温度创作采样──

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-eagle3-tuner.md`                                                                                                                                                                                                                                                                               `N`、 árvore profundidade 、 temperatura 感知切换 ∼

## 练习(Exercícios)

1. 运行 `code/main.py`Confirmar que, no exame de distribuição de 50.000 amostras de Leviathan, a quantidade de carboidratos é inferior a 95% do valor crítico.

2. Fixação`α`Para 0,9`c`Por 0,04 , vai`N`De 1 扫描到10──绘制每次调用预期词元数与每词元实际时间,找出实际时间最小的 `N`, explicação de forma de curva.

3. Modificar código-fonte para o EAGLE-2 树搜索:`[2, 2, 2]`O modelo de verificação é executado uma vez, a maior probabilidade de aceitação é vencida.`α`Com cada experiência de contagem de números de palavras, em comparação com a mesma quantidade de dados de cadeia de ligação.

4. Para dois processos de desenvolvimento para realizar o volume de dados em série A, todos aceitos, os processos B em posição 2 rejeitados.`kv_length`Não há trabalho perdido.

5. 阅读EAGLE-3 论文第 4 节(训练时测试,Training-Time Test) ・・・用两句解释:没有 TTT 的朴素草稿训练为何存在暴露偏差(Exposure Bias),以及训练时输入自预测为何能修改它──联系序列到序列(seq2seq) 中的计划采样(Scheduled Sampling)文献──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Leviathan 规则（Leviathan Rule） | “min(1, q 除以 p)” | 以 `min(1, q(d)/p(d))` 进行伯努利接受或拒绝；拒绝时从残差采样即可精确保留验证分布 |
| 残差分布（Residual Distribution） | “q 减 p 的正部，再归一化” | 将 `(q - p)_+` 截断到非负并重新归一化，是拒绝时应采样的正确分布 |
| 接受率 α（Acceptance Rate α） | “草稿答对的频率” | 拒绝规则下预期的逐词元伯努利成功概率，决定所有加速计算 |
| EAGLE-1 | “隐藏状态草稿” | 以验证模型最后一层隐藏状态为条件的小型 Transformer 草稿（Li 等，2024） |
| EAGLE-2 | “动态草稿树” | EAGLE-1 加候选续接树，通过一次验证传播中的树注意力评分 |
| EAGLE-3 | “训练时测试” | 去掉特征预测损失，直接训练词元预测，训练时向草稿输入自身输出 |
| 训练时测试（Training-time Test，TTT） | “修复暴露偏差” | 训练时自回归运行草稿，使训练与测试输入分布匹配，直接对应计划采样 |
| 键值回滚（KV Rollback） | “撤销拒绝草稿” | 拒绝后将验证模型键值缓存重置到已接受前缀长度的记账操作 |
| 奖励词元（Bonus Token） | “免费那个” | 全部 `N` 个草稿被接受时，从 `q_{N+1}` 额外采样一个，无需额外验证模型成本 |
| 树注意力（Tree Attention） | “一次验证很多候选” | 使用遵循草稿树拓扑的非因果掩码，一次前向传播计算树中每个节点的 `q_i` |

## 延伸阅读(Ler mais)

- [Leviathan、Kalman、Matias：《通过推测解码实现 Transformer 快速推理》（arXiv:2211.17192，ICML 2023）](https://arxiv.org/abs/2211.17192): fundamento e teorema dos preços
- [Chen 等：《使用推测采样加速大语言模型解码》（arXiv:2302.01318）](https://arxiv.org/abs/2302.01318)O método de desenvolvimento da tecnologia é o mesmo que o método de desenvolvimento da tecnologia.
- [Li 等：《EAGLE：推测采样需要重新思考特征不确定性》（arXiv:2401.15077）](https://arxiv.org/abs/2401.15077)AEGLE-1, um esboço condicional em estado oculto
- [Li 等：《EAGLE-2：通过动态草稿树加速语言模型推理》（arXiv:2406.16858）](https://arxiv.org/abs/2406.16858):动态树搜索
- [Li 等：《EAGLE-3：通过训练时测试扩展推理加速》（arXiv:2503.01840，NeurIPS 2025）](https://arxiv.org/abs/2503.01840):2026 ano produção
- [Cai 等：《Medusa：多解码头》（arXiv:2401.10774）](https://arxiv.org/abs/2401.10774): não precisa de um modelo de esboço
- [vLLM 推测解码文档](https://docs.vllm.ai/en/latest/features/spec_decode.html): Integrar todas as estratégias de referência de produção
