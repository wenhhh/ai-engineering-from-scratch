# 智能体共识与拜占庭容错(Consenso y tolerancia bizantina por la culpa de los agentes)

> 经典分布式系统拜占庭容错(BFT) se encuentra en el LLM.**CP-WBFT**(arXiv:2511.10400) ¡Ejercicio de la confianza en la votación;**DecentLLMs**(arXiv:2507.14928) sin líderes, trabajadores y propuestas y aglomeración de números en geometría;**WBFT**(arXiv:2505.05103) combinando el poder de votación y la estructura de nivel de aglomeración, la división de núcleo y borde de los puntos. ¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿¿

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 07 心智社会与辩论（Society of Mind and Debate）, Phase 16 · 13 共享记忆（Shared Memory）
**Time:** ~75 分钟

## 问题(Problema)

Los dos cuerpos inteligentes están relacionados: con el modelo básico, con los datos de entrenamiento, con los problemas de salud, y el tercer, de nuevo, responde a errores de manera diferente, por lo que la mayoría es la mayoría de errores.

Una vez más, una mentira intencionada de engaño inteligente, o un acuerdo con el último hablante para recibir un inteligente.`f < n/3`,可任意行动──2026年现实是,LLM 节点即使诚实也随机,跨模型相关且受影响彼此输出,不能当独立伯努利选民──

经典 BFT(PBFT, 1999) no es un error, sino incompleto.

## 概念(Concepto)

### 经典 BFT 提供什么(Qué te da el BFT clásico)

实用拜占庭容错(Practical Byzantine Fault Tolerance,Castro 与 Liskov,OSDI 1999) tolerancia `f < n/3`个拜占庭节点──协议三阶段:预准备、准备、提交;两种原语:签名消息、法定人数证书(círculo de quorum)`n >= 3f + 1`个诚意或恶意节点间就单个价值达成一致.

La seguridad es fuerte, pero supongamos:

1. **独立故障。**拜占庭节点不协调行动──
2. **诚实节点确实诚实。**诚实输出正确性 no es un problema, el acuerdo sólo coordina分歧.
3. **问题有真实答案。**El consenso alcanzado sobre los errores sigue siendo un consenso.

LLM 智能体违反三者──同基础模型共享故障,诚实LLM 仍会幻觉,模糊问题真相由智能体决定,没有外部预言机(Oracle)──

### Tres tipos de ataques específicos de LLM

**拜占庭谎言（Byzantine lie）。**Un cuerpo inteligente deliberadamente ha dado una respuesta equivocada.`f < n/3`时经典 BFT 可处理──

**迎合式从众（Sycophantic conformity）。**Una inteligencia votante pre-read otra respuesta, seguir al último hablante. No es malintención, pero está relacionado con el mayor sonido.

**相关错误的单一模型生态（Correlated-error monoculture）。**Tres modelos inteligentes compartidos, hallazgos del mismo error, mayoría de errores.

### 20252026 年应对 (Las respuestas de 2025-2026)

**CP-WBFT**(arXiv:2511.10400), la confianza en la confianza aumentó en el BFT (BFT)  La confianza probada ponderada en el BFT (BFT)  Los votantes han respondido con la confianza en la confianza en la confianza en la confianza (BFT)  Los votantes han tenido un alto índice de confianza (BFT)  Los votantes han tenido un alto índice de confianza (BFT)  Los votantes han tenido un alto índice de confianza (BFT)  Los votantes han tenido un alto índice de confianza (BFT)  Los votantes han tenido un alto índice de confianza (BFT)  Los votantes han tenido un alto índice de confianza (BFT)  Los votantes han tenido un alto índice de confianza (BFT)  Los votantes han tenido un alto índice de confianza (BFT)  Los votantes han tenido un alto índice de confianza (BFT)  Los votantes han aumentado en el BFT (BFT)  Los votantes han aumentado un 85,71% (BFT)  Los votantes han aumentado un alto índice de confianza (BFT)  Los votantes han aumentado un alto índice de confianza (BFT)  Los votantes han aumentado un porcentaje de confianza (BFT)  Los votantes han aumentado un porcentaje de confianza (BFT)  Los votos (BFT)  Los votantes (BFT)  Los votantes (BFT) 

**DecentLLMs**(arXiv:2507.14928), sin líder.`f < n/2`时鲁棒──缓解占占占庭谎与相关错误:几何中位数抗离群值,拉向密集,而不是模型偏置平均值──

**WBFT**(arXiv:2505.05103), combinado con la estructura de nivel agregado de la agregación de derechos BFT;; según la respuesta calidad y el historiado de aprendizaje de la confianza por ciento distribuir el derecho de voto;;聚类为核心 (core) y边缘 (Edge),核心先共识,边缘跟随;; mejorar la expansión,核心共识小且快; también parte de la reducción de la vida única, ya que el núcleo puede ser elegido en una variedad de formas;;

### ¿Pueden los agentes de la IA estar de acuerdo?

论文跨多前沿模型测量标量一致, es decir, LLM 智能体就单个数值达成一致, encontró inquietante:

-  Cuando no hay controversia, la diferencia entre los diferentes tipos de problemas también supera el 30%
-  Un solo cuerpo inteligente que utiliza engañosos puede hacer que el cuerpo inteligente mezcla consenso de la línea de la verdad 40 + % puntos 
- Diferencias entre los tipos de trabajo y los tipos de trabajo:

结论:BFT 提供对齐输出机制,但不说明对齐结果是否正确──要结合验证(阶段 16 · 08 角色专门化) 多样性(阶段 16 · 15 辩论变体) 评估智能体(阶段 16 · 24 基准) ⋅

### 精简核心协议(El protocolo central, despojado)

LLM 智能体 de una ronda mínima BFT:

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

语义聚类(Clustering semántico) es LLM especial tiene cambios.  Research report 4.2%  升级 4.2%  pertenece a la misma, simples y simples 字串相等.

### 值调节(Tuning de umbral)

`threshold`Decide aceptar o volver a intentar.`n=5-7`时经验范围 0.5-0.67,更小 `n`时更高──低于值则升级为人类或不同智能体集成──

### 共识无助的场景 ((Donde el consenso no ayuda)

- **模糊问题。**没有真实答案,共识就是意见,应明确称其为意见──
- **复合问题。**写代码并解释包含两个答案,应各自独立投票──
- **对抗多轮。**Si el cuerpo inteligente observa la primera ronda y se parece a la del 2023, se puede tener un acuerdo entre sí.

```figure
swarm-consensus-wave
```

## 动手实现(Construirlo)

`code/main.py` realización:

- `AgentVoter`:包含 (respuesta, confianza)
- `MajorityVote`El voto es un tema de debate.
- `CPWBFT`El derecho de voto es el derecho de voto.
- `DecentLLMs`El número de puntos de encuentro en la propuesta de evaluación
- `Scenario`En el caso de los grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos de grupos

实现的攻击:

1. `byzantine`Un hombre inteligente que dice mentiras.
2. `sycophancy`La primera respuesta de la copia y su credibilidad.
3. `monoculture`El problema es que el sistema de inteligencia de la información no es un sistema de inteligencia de la información.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出:(ataque, agregador) -> Lista de resultados,突出正确答案── en comparación con la mayoría en un solo escenario de vida fracaso;CPWBFT 置信加权缓解迎迎合;单一生态少于总体一半时,DecentLLMs 几何中位数拉向诚实──

## 实际应用(Use It)

`outputs/skill-consensus-designer.md`Para el protocolo de concientización de diseño de múltiples cuerpos inteligentes: agrupación, aumento de poder, valor, así como estrategias de mejoramiento de la red de valores inferiores.

## 交付成果(Envío)

交付共识机制前:

- **至少测试上述三种攻击。**El acuerdo debe fracasar de manera previsible, y no silenciosamente.
- **记录每个少数簇及来源。**少数是相关错误的预警系统──
- **强制有界轮数。**No debatas hasta que se unan, entonces se recibirá el premio.
- **区分一致与正确。**El conocimiento de las exportaciones se entrega a los verificadores independientes de la integración.
- **监控一致率。**骤升 significa de la variedad de la población, 骤降 significa modelo de desplazamiento.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` Confirmar que la mayoría en comparación con los ataques de una sola vida ha fracasado, mientras que la confianza en la parte de CPWBFT es inferior a 0,7 horas 
2. 增加第四种攻击:**静默弃权（Silent abstention）**, un cuerpo inteligente rechazó I don't know ── cómo deben tratarse todos los agregadores?
3. ¿Qué cambios hay en el uso de un modelo de inserción abierto de cualquier tipo?
4. 阅读 CP-WBFT(arXiv:2511.10400),实现置信探针校准:独立校准模型检查各智能体自报置信度──测量单一生态场景准确率收益──
5. ¿Cómo se puede encontrar un sistema inteligente que pueda ser un sistema inteligente? ¿Cómo puede ser un sistema inteligente que pueda ser un sistema inteligente?

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [Castro 与 Liskov：实用拜占庭容错（Practical Byzantine Fault Tolerance，OSDI 1999）](https://www.usenix.org/conference/osdi-99/practical-byzantine-fault-tolerance): base
- [CP-WBFT：置信探针加权 BFT（Confidence-Probe Weighted BFT）](https://arxiv.org/abs/2511.10400): según la confianza
- [DecentLLMs：无领导者多智能体共识（leaderless multi-agent consensus）](https://arxiv.org/abs/2507.14928): ¿Cuál es el número de puntos de concentración ?
- [WBFT：带层级结构聚类的加权 BFT（Weighted BFT with Hierarchical Structure Clustering）](https://arxiv.org/abs/2505.05103): núcleo/margen de distribución para limitar el retraso
- [AI 智能体能达成一致吗（Can AI Agents Agree?）](https://arxiv.org/abs/2603.01213): la vulnerabilidad y el engaño de los atacantes
