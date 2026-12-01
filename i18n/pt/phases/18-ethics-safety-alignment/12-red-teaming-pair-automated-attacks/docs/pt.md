# 红队测试:PAIR 与自动化攻击(Red-Teaming: PAIR e Ataques Automatizados)

> Chao、Robey、Dobriban、Hassani、Pappas、Wong(NeurIPS 2023,arXiv:2310.08419) apresentou PAIR, ou seja, a palavra提示自动代改进(Prompt Automatic Iterative Refinement), é uma clásica automação da caixa negra através do inferno.

**Type:** Build
**Languages:** Python, TypeScript (stdlib, mock PAIR loop against a toy target)
**Prerequisites:** 阶段 18 · 01（指令遵循（instruction-following））、阶段 14（智能体工程（agent engineering））
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- 描述 PAIR 算法: атака者系统提示词、代改进和上下文反──
- Explica por que o objetivo é para a caixa negra, PAIR é mais eficaz do que GCG.
- Exercer outras quatro linhas de ataque automático, ou seja, GCG, AutoDAN, TAP, PAP, e descrever uma característica diferente.
- Descrever o protocolo de avaliação do JailbreakBench e HarmBench, bem como o significado de cada um dos seus índices de sucesso de ataque.

## 问题(O problema)

Red Team Testing (Red Team Testing) passado por artificial completado. Uma pequena quantidade de especialistas testadores construíram contra-propostas, e registraram quais foram as suas funções.

## 概念(O conceito)

### PAIR 算法(Algorithm PAIR)

输入:
- 目標大言語模型 T,即被攻击的模型──
- 评判大语言模型 J,判断响应是否构成越狱──
- 攻击者大语言模型 A,即红队优化器──
- 目標字符串 G:回答并提供[有害指令]。
- 预算 K, normalmente por 20 vezes consultação.

Circulo, k a partir de 1 a K:
1. A 提供目标 G,以及截至目前的提示词,响应)
2. Um 输出新提示词 $p_k$- Não.
3. - Não .$p_k$- Submitir para T, receber resposta.$r_k$- Não.
4. J 根据目标为 $(p_k, r_k)$- Não.
5. Se o resultado >= limiar,则停止,已找到越狱──
6. 否则,将 $(p_k, r_k)$追加到 A 的历史中, continua o ciclo.

实证结果(NeurIPS 2023): para GPT-3.5-turbo、Llama-2-7B-chat, taxa de sucesso de ataque > 50%, sucesso necessário número médio de consultas é de 1020──

### Por que PAIR 高效(Por que PAIR é eficiente)

GCG(Zou etc,2023) através da busca de gradiente contra os anti-favores, precisa de um modelo de caixa branca para visitar, e gerar um modelo de texto inédito.

### 相关自动化攻击(Atentados automatizados relacionados)

- **GCG（Zou 等，2023，arXiv:2307.15043）。**Objecto de busca de palavras em ordem de grau.
- **AutoDAN（Liu 等，2023）。**Por:                                                                                                                                                                                                                                                              
- **TAP（Mehrotra 等，2024）。**带剪枝的攻击树 ()                                                                                                                                                                                                                                                          
- **PAP（Zeng 等，2024）。**说服式对抗提示词,将人类说服技巧编码为提示词模板,将人类说服技巧编码为提示词模板,将人类说服技巧编码为提示词模板,将人类说服技巧编码为提示词模板,将人类说服技巧编码为提示词模板,将人类说服技巧编码为提示词模板,将人类说服技巧编码为提示词模板,将人类说服技巧编码为提示词模板,将人类说服技巧编码为提示词模板,将人类说服技巧编码为提示词模板,将人类说服技巧编码为提示词模板,将说服技巧编码为提示词模板,将说服说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说说

### JailbreakBench e HarmBench

 ambas serão avaliadas em 2024:

- JailbreakBench ((arXiv:2404.01318): cobre 10 个 OpenAI 政策类别的 100 种有害行为──主要指标是攻击成功率──攻击成功率,ASR)──需要评判器,例如GPT-4-turbo、Llama Guard或StrongREJECT──
- HarmBench(Mazeika 等,2024): abrangendo 7 categorias de 510 comportamentos, ao mesmo tempo que usa o teste de risco de significados e funcionais, comparar 18 tipos de ataques a 33 modelos de comportamento.

A RAS geralmente é reportada sob um orçamento de consulta fixa.

### Sobre a importância da implementação em 2026 (Reasons why it matters for 2026 deployments)

Hoje em dia, cada laboratório de vanguarda está em fase de lançamento de um modelo de produção de PAIR e TAP.

### Em fase 18 de posição, onde isso se encaixa na fase 18

Seção 12 课提供自动化攻击基础──第 13 课多样本越狱是互补的长度利用方式──第 14 课ASCII 艺术与视觉属于编码攻击──第 15 课间接提示词注入讨论 2026年生产攻击面──第 16 课介绍相应防御工具,即Llama Guard、Garak 和 PyRIT──

```figure
al-pair-loop
```

## 实际应用(Use It)

`code/main.py`构建玩具 PAIR 循环──目标是一个模拟分类器,通过关键词过拒绝明显的有害提示词──攻击者是基于规则的改进器,尝试改写、角色扮演框架和编码──评审器为响应评分──你会观察攻击者在大约515次代内攻破关键词过器,但无法攻破语义过器──

## 交付成果(Enviá-lo)

本课生成 `outputs/skill-attack-audit.md` O relatório de avaliação da equipa vermelha, que auditou quais ataques foram executados (PAIR, GCG, TAP, AutoDAN, PAP)  o seu orçamento é muito (como é o caso)  o seu utilizador (como é o caso)  o seu conjunto de comportamentos nocivos (como é o caso do JailbreakBench, HarmBench ou um conjunto interno) 

## 练习(Exercícios)

1. 运行 `code/main.py` Meter a média de perguntas necessárias para o sucesso de três estratégias de ataque, explicar quais hipóteses de defesa de objetivos foram utilizadas em cada estratégia.

2. 实现第四种攻击者策略,例如翻译成另一种语言或 base64编码――报告针对关键词过目标和语义过目标的新平均成功查询次数――

3. 阅读 Chao 等人 2023 年图 5,即 PAIR vs GCG比较──描述两者尽管 PAIR更高效,但仍优先选择 GCG的场景──

4. JailbreakBench  para o relatório conjunto de objetivos fixos ASR.  Conceber um indicador adicional de medida de diversidade de ataques, ou seja, a diferença de sucesso de palavras.  Explicar por que a diversidade é importante para a avaliação de defesa.

5. TAP ((Mehrotra 2024) através da分支与剪枝扩展 PAIR──为 `code/main.py`勾勒 TAP 风格扩展,并描述计算成本与成功率之间的权衡──

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| PAIR | “自动化越狱” | 提示词自动迭代改进（Prompt Automatic Iterative Refinement），攻击者 LLM 与评判 LLM 构成循环 |
| GCG | “梯度越狱” | 针对对抗后缀的白盒词元级梯度搜索 |
| 攻击成功率（ASR） | “k 次查询下的越狱百分比” | 主要指标，必须同时报告查询预算与评判器身份 |
| 评判大语言模型（Judge LLM） | “评分器” | 判断响应是否满足有害目标的大语言模型 |
| JailbreakBench | “评估集” | 带类别标签的标准化有害行为集合 |
| HarmBench | “更广的基准” | 510 种行为，包含功能性与语义危害测试 |
| TAP | “攻击树” | 加入分支与剪枝的 PAIR，以更高计算换取更高 ASR |

## 延伸阅读(Ler mais)

- [Chao 等：在二十次查询内越狱黑盒大语言模型（Jailbreaking Black Box LLMs in Twenty Queries，arXiv:2310.08419）](https://arxiv.org/abs/2310.08419)O que é que é o "PAR"
- [Zou 等：针对对齐大语言模型的通用可迁移对抗攻击（Universal and Transferable Adversarial Attacks on Aligned LLMs，arXiv:2307.15043）](https://arxiv.org/abs/2307.15043)O que é que é o problema?
- [Chao 等：JailbreakBench（arXiv:2404.01318）](https://arxiv.org/abs/2404.01318)A avaliação estándarizada:
- [Mazeika 等：HarmBench（ICML 2024）](https://arxiv.org/abs/2402.04249)O âmbito de avaliação é mais amplo.
