# 智能体共识与拜占庭容错(Consenso e Tolerança Bizantina à Falta para Agentes)

> 经典分布式系统拜占庭容错(BFT) encontrada em cada LLM──20252026 anos surgem três direções:**CP-WBFT**(arXiv:2511.10400)**DecentLLMs**(arXiv:2507.14928) Não há líderes, trabalhadores e propostas não são utilizados em geometria.**WBFT**(arXiv:2505.05103) combinando o poder de votação e a estrutura de nível, dividindo o núcleo e o limite de pontos. AI 智能体能达成一致吗?(arXiv:2603.01213) Os resultados da prova não são positivos: hoje连标量一致也脆弱, individual fraudulent smart体就能破坏智能体混合(Mixture-of-Agents) BFT necessário, mas não suficiente.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 07 心智社会与辩论（Society of Mind and Debate）, Phase 16 · 13 共享记忆（Shared Memory）
**Time:** ~75 分钟

## 问题(Problema)

N 个 LLM 智能体各产出答案,彼此不同──多数投票选错,因为两个智能体相关:同基础模型、同训练数据、同故障模式──第三个又以新方式答错,因此多数是错误多数──

Mais uma vez, um mente mentiroso enganador, ou um que concorda com o último orador, para se juntar a um homem inteligente.`f < n/3`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,

经典 BFT(PBFT, 1999) não é um erro, mas não é completo.

## 概念(Concept)

### 经典 BFT 提供什么(O que o BFT clássico lhe dá)

实用拜占庭容错(Practica de Tolerança de Falha Bizantina,Castro 与 Liskov,OSDI 1999) tolerância `f < n/3`个拜占庭节点──协议三阶段:预准备、准备、提交;两种原语:签名消息、法定人数证书(quorum certificate)──在 `n >= 3f + 1`个诚意或恶意节点间就单个价值达成一致.

A garantia é forte, mas suponha:

1. **独立故障。**拜占庭节点不协调行动──
2. **诚实节点确实诚实。**诚实输出正确性 não é um problema, o acordo é apenas coordenação.
3. **问题有真实答案。**O consenso sobre os erros ainda é consenso.

LLM 智能体违反三者──同基础模型共享故障,诚实LLM 仍会幻觉,模糊问题真相由智能体决定,没有外部预言机(Oracle)──

### Os três ataques específicos do LLM)

**拜占庭谎言（Byzantine lie）。**Um corpo inteligente deliberadamente saiu com uma resposta errada.`f < n/3`时经典 BFT 可处理──

**迎合式从众（Sycophantic conformity）。**O BFT não pode ser evitado, pois não é um problema de segurança.

**相关错误的单一模型生态（Correlated-error monoculture）。**Três modelos de base de partilha de inteligência, ilusão de identidade, maioria de erros,

### 20252026年应对(As respostas de 2025-2026)

**CP-WBFT**(arXiv:2511.10400), posições de confiança aumentadas BFT (Confidence-Probed Weighed BFT) ⋅ Todos os eleitores responderam por posições de confiança em relação a uma apresentação de opiniões positivas, o que significa que a sua posição sobre a apresentação de opiniões positivas é muito baixa.

**DecentLLMs**(arXiv:2507.14928), não líder.`f < n/2`时鲁棒──缓解占占占庭谎与相关错误:几何中位数抗离群值,拉向密集,而不是模型偏置平均值──

**WBFT**(arXiv:2505.05103), combinado ao nível estruturas de aglomeração de aumento de poder BFT;; conforme a resposta qualidade e histórico aprendizado de confiança dividido distribuição de poder de voto;; aglomeração para o núcleo (Core) e margem (Edge), núcleo (core) de acordo com o margem (Edge), núcleo (core) de acordo com o margem (Edge), margem (edge) de acordo com o margem (edge) de acordo com o núcleo (core) de acordo com o núcleo (core) de acordo com o núcleo (core) de acordo com o núcleo (core) de acordo com o núcleo (core) de acordo com o núcleo (core) de acordo com o núcleo (core) de acordo com o núcleo (core) de acordo com o núcleo (core) de acordo com o núcleo (core) de acordo com o núcleo (core) de acordo com o núcleo (core) de acordo com o núcleo (core) de acordo com o núcleo (core) de acordo com o núcleo (core) e (core) de acordo com o núcleo (core) de acordo com o núcleo (core) de acordo com o núcleo (core) de acordo com o núcleo (core) e (c.

### 实证:AI 智能体能达成一致?

O estudo foi publicado em 18 de janeiro de 2005 e foi publicado em 18 de janeiro de 2009.

-  sem contraste, a taxa de diferença entre os vários tipos de referência e a quantidade de questões também excede 30%
- Singularmente, um corpo inteligente que utiliza o engajamento pode fazer com que o corpo inteligente misture o consenso de uma base de honestidade 40 + % pontos
- Diferença de diferença entre os modelos: diferença de diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os modelos: diferença entre os tipos de diferença entre os tipos de diferença entre os tipos de diferença entre os tipos de diferença entre os tipos de diferença entre os tipos de diferença entre os tipos de diferença entre os tipos de diferença entre os tipos de diferença entre os tipos de diferença entre os tipos de diferença entre os tipos de diferença entre os tipos de diferença entre os tipos de diferências entre os tipos de diferências entre os tipos de diferências entre os tipos de diferências entre as diferenças entre as diferenças entre as diferenças entre as diferenças entre as diferenças entre as diferenças entre as diferenças entre as diferenças entre as diferenças entre as diferenças entre as diferenças entre as diferenças entre as diferenças entre as diferenças entre as diferenças entre as diferenças entre as diferenças entre as diferenças entre as diferenças entre as diferenças entre as

结论:BFT 提供对齐输出机制,但不说明对齐结果是否正确──要结合验证(阶段 16 · 08 角色专门化) 多样性(阶段 16 · 15 辩论变体) 评估智能体(阶段 16 · 24 基准) ⋅

### 精简核心协议(O protocolo central, despojado)

LLM 智能体 一轮最小 BFT:

```
1. 任务到达；每个智能体 i 产生答案 a_i
2. 每个智能体附加置信度探针 c_i，取值在 [0, 1]
3. 聚合器从所有 n 个智能体收集 (a_i, c_i)
4. 聚合器按语义簇（等价答案）分组
5. 聚合器计算每个簇 C 的权重：
     w(C) = sum_{i in C} c_i
6. winner = 权重最大的簇，条件为 max > threshold * sum(c_i)
   否则：重试或升级处理
7. 记录少数派簇及其来源，以便事后审计
```

语义聚类(Cluster semântico) é LLM especial de variação.

### 值调节(Tuning de limiar)

`threshold`Decidir aceitar ou retestar.`n=5-7`时经验范围 0.5-0.67,更小 `n`时更高──低于值则升级为人类或不同智能体集成──

### 共识无助的场景 ((onde o consenso não ajuda)

- **模糊问题。**没有真实答案,共识就是意见,应明确称其为意见──
- **复合问题。**写代码并解释包含两个答案,应各自独立投票──
- **对抗多轮。**Se o corpo inteligente observar antes de fazer o mesmo, em 2023 (deliberação), o número de rotas limitadas é normalmente de 2 a 3 rotas.

```figure
swarm-consensus-wave
```

## 动手实现(Construir)

`code/main.py`实现:

- `AgentVoter`O que é um "confiança"
- `MajorityVote`O que é que é o "povo"?
- `CPWBFT`O que é que é o direito de voto?
- `DecentLLMs`A proposta de avaliação é de um modo geral:
- `Scenario`O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?

实现的攻击:

1. `byzantine`Um homem inteligente diz mentira.
2. `sycophancy`A primeira resposta e a sua credibilidade.
3. `monoculture`O que é um erro de confiança?

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出:(ataque, agregador) -> Lista de respostas finais,突出正确答案── em relação à maioria dos casos em um único estado de vida falha;

## 实际应用(Use It)

`outputs/skill-consensus-designer.md`Para o protocolo de consenso de design de integração de vários organismos inteligentes: aglutinação, aumento de poder, valor, bem como estratégias de melhoria de valores inferiores a                                                                                                                                                                                                                                          

## 交付成果(Enviá-lo)

交付共识机机前:

- **至少测试上述三种攻击。**O acordo deve ser previo, mas não silencioso.
- **记录每个少数簇及来源。**少数是相关错误的预警系统──
- **强制有界轮数。**Não debatas até chegarmos a um acordo, então o prêmio vai ser recebido.
- **区分一致与正确。**Compreensão de resultados entregues independentemente de um verificador integrado.
- **监控一致率。**骤升意味着众偏差,骤降意味着模型漂移.

## 练习(Exercícios)

1. 运行 `code/main.py` Confirmar a sua maioria fracassou durante a sua vida, enquanto a sua confiança foi inferior a 0,7 horas.
2. 增加第四种攻击:**静默弃权（Silent abstention）**, um corpo inteligente rejeita  我不知道 ── Como todos os aglomeradores devem ser tratados?
3. Para transformar o grupo de palavras de um código de código para um modelo de semelhança, use um modelo de inserção de código aberto.
4. 阅读 CP-WBFT(arXiv:2511.10400),实现置信探针校准:独立校准模型检查各智能体自报置信度──测量单一生态场景准确率收益──
5. 阅读AI 智能体能达成一致?(arXiv:2603.01213),复现简化标量一致实验:三个智能体、一个标量问题、欺骗人设提示词──CPWBFT或DecentLLMs 能发现吗?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 拜占庭容错（Byzantine fault tolerance，BFT） | “拜占庭容错” | Castro-Liskov 1999 协议，在 `f < n/3` 任意故障下共识。 |
| 拜占庭行为（Byzantine） | “任意不良行为” | 节点可说谎、丢消息、静默失败，而不只是安全崩溃。 |
| 置信探针（Confidence probe） | “有多确定？” | 投票附带的自报或校准器预测概率。 |
| 语义聚类（Semantic clustering） | “同答案，不同措辞” | 计票前把等价答案分组。 |
| 几何中位数（Geometric median） | “鲁棒中心” | 到样本点距离和最小的点，与均值不同，抗离群值。 |
| 单一模型生态（Monoculture） | “同模型，同故障” | 共享训练数据或基础模型引起相关错误。 |
| 迎合式从众（Sycophantic conformity） | “同意最大声音” | 投票偏向最先或最响亮的发言者。 |
| 核心/边缘（Core/Edge） | “层级 BFT” | WBFT 先由小核心共识、边缘跟随，限制延迟。 |

## 延伸阅读(Ler mais)

- [Castro 与 Liskov：实用拜占庭容错（Practical Byzantine Fault Tolerance，OSDI 1999）](https://www.usenix.org/conference/osdi-99/practical-byzantine-fault-tolerance)Base:
- [CP-WBFT：置信探针加权 BFT（Confidence-Probe Weighted BFT）](https://arxiv.org/abs/2511.10400): em conformidade com o direito de voto
- [DecentLLMs：无领导者多智能体共识（leaderless multi-agent consensus）](https://arxiv.org/abs/2507.14928):几何中位数聚合
- [WBFT：带层级结构聚类的加权 BFT（Weighted BFT with Hierarchical Structure Clustering）](https://arxiv.org/abs/2505.05103): núcleo/margem de separação para limite de atraso
- [AI 智能体能达成一致吗（Can AI Agents Agree?）](https://arxiv.org/abs/2603.01213): Fragilidade e fragilidade combinadas com ataques de pessoas enganosas
