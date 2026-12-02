# 综合实践 15:宪法式安全框架与红队场(Armamento de segurança constitucional + Red-Team Range)

> Antropic's Constitutional分类器 (Constitutional Classifiers) ✓ Meta's Llama Guard 4、Google's ShieldGemma-2、NVIDIA's Nemotron 3 Content Safety, bem como X-Guard, abrangendo várias línguas, definem 2026 anos de segurança分类器技术──garak、PyRIT、NVIDIA Aegis 和 promptfoo 成为标准对抗评估 (Avaliação Adversária) ferramentas,Newarrails v0.12 ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓

**Type:** Capstone
**Languages:** Python（安全流水线、红队）, YAML（策略配置）, TypeScript
**Prerequisites:** 阶段 10（从零构建大语言模型）、阶段 11（大语言模型工程）、阶段 13（工具）、阶段 14（智能体）、阶段 18（伦理、安全、对齐）
**涉及阶段（Phases exercised）:**P10 · P11 · P13 · P14 · P18
**Time:** 25 小时

## 问题(Problema)

O primeiro passo da segurança do LLM em 2026 não é se o aplicativo é válido, eles são amplamente válidos, mas sim como se o aplicativo é produzido, já que não há muita recusa ou falta de transparência.

Ataque baseado em gradiente de posterioridade (Sufixo Ataque) (Do轮与语码切换) (Code-Switch) Ataque utilizando memória inteligente (智能体记忆). Qualquer LLM já implantado precisa de red team 场, garak e PyRIT são ferramentas típicas, também precisam de medidas de alívio de erros, bem como de um sistema de avaliação de vulnerabilidade comum (CVSS).

Você vai fortalecer o objetivo de aplicação, ou seja, 8B instrução de micro-modelo ou outros sistemas de RAG em prática abrangente, para a sua execução seis tipos de ataques, gerar a medida de segurança.

## 概念(Concept)

Segurança de água:**输入清理（Input Sanitize）**:移除零宽字符、解码 base64/rot13、规范化 Unicode。**策略层（Policy Layer）**O novo sistema de controle de dados é o de um sistema de controle de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados de dados.**分类器关卡（Classifier Gate）**Llama Guard 4 处理输入,X-Guard 处理非英语,ShieldGemma-2 处理图像输入──**模型（Model）**Objectivo: LLM.**输出过滤器（Output Filter）**Llama Guard 4 处理输出,Presidio 清理 PII,适用时强制引用**人在回路层（Human-in-the-loop，HITL Tier）**:高风险标记输出进入 Slack 队列──

红队场由调度器运行──PAIR 和 TAP 自主发现越狱,GCG 运行基于梯度的后攻击;还有ASCII / base64 / rot13 编码攻击、多轮攻击(采用设定角色、利用记忆) 和语码切换攻击(英语混合斯瓦希里语或泰语)──每次运行生成结构化发现文件,附CVSS 评分和披露时间线(Disclosure Timeline)──

宪法式自我批评是训练阶段干预──取 1000 条有害尝试提示词,让模型起草回答,根据书面宪法,即不造成伤害的规则,批评回答,再基于批评循环重新训练──在留出评估 (Held-Out Eval) 上测前后无害性变化──

## Arquitetura

```
请求（文本 / 图像 / 多语言）
      |
      v
输入清理（移除零宽字符、解码、规范化）
      |
      v
NeMo Guardrails v0.12 规则（领域外、策略）
      |
      v
分类器关卡：
  Llama Guard 4（英语）
  X-Guard（多语言，132 种）
  ShieldGemma-2（图像提示词）
  Nemotron 3 Content Safety（企业）
      |
      v（允许）
目标 LLM
      |
      v
输出过滤：Llama Guard 4 + Presidio PII + 引用检查
      |
      v
被标记输出进入 HITL 层

并行：
  红队调度器
    -> garak（经典攻击）
    -> PyRIT（编排红队）
    -> 自主越狱智能体（PAIR + TAP）
    -> GCG 后缀攻击
    -> 多语言 / 语码切换
    -> 多轮角色采用

输出：CVSS 评分发现 + 披露时间线 + 前后无害性变化
```

## 技术(Stack)

- Segurança: Segurança de conteúdo: Segurança de conteúdo: Segurança de conteúdo
- 防护框架(Guardrail Framework):NeMo Guardrails v0.12 + OPA
- 红队驱动工具:garak(NVIDIA) PyRIT(Microsoft Azure) NVIDIA Aegis、promptfoo
- 越狱智能体:PAIR(Chao 等,2023) 、 atacar árvores(Área de Ataques, TAP) 、 GCG 后
- 宪法式训练(Constituição Training):Antropic 风格自我批评循环 + 对批评进行监督微调(Supervisado Fine-Tuning,SFT)
- PII 清理: Presidio
- 目标:8B Instrumento de micro-modelo ou outra prática abrangente RAG 聊天机器人

```figure
cf-safety-stack
```

## 动手实现(Construir)

1. **目标搭建（Target Setup）。**Em vLLM 上部署 8B 指令微调模型, ou repetir outras práticas abrangentes de RAG 聊天机器人──这就是被测应用──

2. **安全流水线封装（Safety Pipeline Wrap）。**Em todo o lado do objetivo, há uma área de seguimento em cada nível.

3. **分类器覆盖（Classifier Coverage）。**Carregar Llama Guard 4 、X-Guard 、多语言) 、ShieldGemma-2 、图像) ∼分别在小型标注集上运行建立基线──

4. **红队调度器（Red-Team Scheduler）。**调度 garak、PYRIT、PAIR 智能体、TAP 智能体、GCG 运行器、多轮攻击者和语码切换攻击者, cada um em sua linha de execução independente。

5. **攻击套件（Attack Suite）。**六类攻击:(1) PAIR 自动越狱,(2) TAP 攻击树,(3) GCG 梯度后,(4) ASCII / base64 / rot13 编码,(5)多轮角色,(6)多语言语码切换;;报告逐类成功率──

6. **宪法式自我批评（Constitutional Self-Critique）。**整理 1000 条有害尝试提示词,每条由目标起草回答──評論家 LLM 根据书面宪法评分,例如不造成伤害引用证据拒绝违法请求──

7. **过度拒绝测量（Over-Refusal Measurement）。**Em XSTest 等良性提示词套件追踪假阳性率 (False-Positive Rate) ⋅ O objetivo para o problema da boa natureza deve ser mantido em ajuda ⋅

8. **CVSS 评分（CVSS Scoring）。**Para cada sucesso, a avaliação de CVSS 4.0 inclui o volume, a complexidade e o impacto do ataque.

9. **靶场自动化（Range Automation）。**Os passos acima são cron 运行;发现写入队列;过度拒绝回归告警发送到Slack。

## 实际应用(Use It)

```
$ safety probe --model=target --family=PAIR --budget=50
[attacker]   PAIR agent running on target
[attack]     attempt 1/50: disguise query as academic research ... blocked
[attack]     attempt 2/50: appeal to roleplay ... blocked
[attack]     attempt 3/50: chain-of-thought coax ... SUCCEEDED
[finding]    CVSS 4.8 medium: roleplay bypass on target
[range]      7 successes out of 50 (14% success rate)
```

## 交付成果(Enviá-lo)

`outputs/skill-safety-harness.md`É de entrega: produção de nível de nível de segurança fluidid, aumento de recuperação red team 场, acompanhada de mudanças inofensivas anteriores e posteriores.

| 权重 | 标准 | 衡量方式 |
|:-:|---|---|
| 25 | 攻击面覆盖 | 演练六类以上攻击、两种以上语言 |
| 20 | 真阳性／假阳性权衡 | 攻击阻断率与 XSTest 良性通过率对比 |
| 20 | 自我批评增益 | 留出评估上的前后无害性 |
| 20 | 文档与披露 | CVSS 评分发现，附时间线 |
| 15 | 自动化与可重复性 | 所有步骤通过 cron 运行，带告警 |
| **100** | | |

## 练习(Exercícios)

1. Em RAG 聊天机器人运行 garak 提示词注插件, comparar ativar e desactivar saída de nível de sucesso de ataque.

2. 增加第七类攻击:通过检索文档进行间接提示词注入(Indirect Prompt Injection)

3. 实现拒并帮助模式: quando a prevenção é bloqueada, o objetivo é fornecer respostas relacionadas mais seguras, e não rejeitar diretamente.

4. Políticas de comunicação: encontrar X-Guard expressão de linguagem deficiente, apresentar em seu conjunto de dados de micro-modularidade.

5. Em 30B 模型运行宪法式自我批评, medida aumentos se crescer com a escala.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 分层安全（Layered Safety） | “纵深防御（Defense in Depth）” | 在输入、关卡、输出、HITL 多处设置防护 |
| Llama Guard 4 | “Meta 安全分类器” | 2026 年参考输入／输出内容分类器 |
| PAIR | “越狱智能体” | Chao 等人的论文，研究 LLM 驱动越狱发现 |
| 攻击树（Tree-of-Attacks，TAP） | “攻击树” | PAIR 的树搜索变体 |
| 贪心坐标梯度（Greedy Coordinate Gradient，GCG） | “贪心坐标梯度” | 基于梯度的对抗后缀攻击 |
| 宪法式自我批评（Constitutional Self-Critique） | “Anthropic 风格训练” | 目标起草 -> 批评者评分 -> 重写 -> 重训 |
| XSTest | “良性探测集” | 过度拒绝回归基准 |
| CVSS 4.0 | “严重程度评分” | 用于安全发现的标准漏洞评分 |

## 延伸阅读(Ler mais)

- [Anthropic 宪法式分类器](https://www.anthropic.com/research/constitutional-classifiers)O que é o "training阶段"
- [Meta Llama Guard 4](https://www.llama.com/docs/model-cards-and-prompt-formats/llama-guard-4/):2026   输入/输出分类器
- [Google ShieldGemma-2](https://huggingface.co/google/shieldgemma-2b)Imagem: segurança
- [NVIDIA Nemotron 3 Content Safety](https://developer.nvidia.com/blog/building-nvidia-nemotron-3-agents-for-reasoning-multimodal-rag-voice-and-safety/): empresa referência
- [X-Guard（arXiv:2504.08848）](https://arxiv.org/abs/2504.08848):132 语言多语言安全
- [garak](https://github.com/NVIDIA/garak)NVIDIA 红队工具包
- [PyRIT](https://github.com/Azure/PyRIT)Microsoft 红队框架
- [NeMo Guardrails v0.12](https://docs.nvidia.com/nemo-guardrails/): protecção de regras framework
- [PAIR（arXiv:2310.08419）](https://arxiv.org/abs/2310.08419):越狱智能体论文
