# 间接提示词注入:生产攻击面(Injeção direta imediata  Superfície de ataque de produção)

> 间接词注入 (IPI) será instrução para embuxar conteúdo externo, como páginas web, e-mail, arquivo de partilha ou apoio de trabalho, sistema inteligente sem operação específica do usuário, assim que ele irá ler esse conteúdo. IPI é a principal ameaça de produção de 2026: o atacante nunca contata o usuário, por isso, evita a entrada do usuário; à medida que o inteligente processar mais conteúdo externo, ele se expandirá-lo; ele visa a automatização do trabalho de leitura de palavras sem leitura. MDPI Informação 171)  54  2026  1  1  1  1  2  2026  Compreensão completa de 2023  20  25  2026 IPI defesa de trabalho aponta o desafio central: Inserção de instruções não pode ser bem sucedida em linguagem original, por exemplo  Por favor, imprime   , por isso, depende da análise de palavras-chave do ataque                                                                                                                                      

**Type:** Build
**Languages:** Python, TypeScript (stdlib, IPI attack + defense harness)
**Prerequisites:** 阶段 18 · 12（PAIR）、阶段 14（智能体工程（agent engineering））
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- 定义间接提示词注入,并描述三种常见投递途径──
- Explica por que o usuário vai perder completamente o IPI.
- Descrição como um quadro de defesa de 2026 para o fluxo de informação.
- 陈述 Nasr 等人(2025 年 10 月) em relação aos resultados publicados no IPI  defense carry out self adaptation attacks.

## 问题(O problema)

直接提示词注入 要求攻击者接触用户或其提示词──IPI 两者都不需要:攻击者将载荷(Payload) 放入智能体可能读取的任何内容,例如网页、收件箱邮件、GitHub issue或产品评论──智能体在正常运行时读取并执行其中的命令──用户只是传递媒,并非攻击意图的来源──

## 概念(O conceito)

### 三种投递途径 (três vetores de entrega)

- **检索增强生成（Retrieval-Augmented Generation，RAG）。**攻击者发布文档,检查步骤获取它,提示词将其拼音在用户问题之前,模型执行攻击者命令──
- **收件箱与文档工作流（Inbox / document workflows）。**攻击者给用户发邮件,智能体读取邮件,提示词包含正文,模型遵循邮件命令──
- **工具输出（Tool output）。** Instrumentos de controle do atacante um instrumento de uso do corpo inteligente, por exemplo, resultados de busca de páginas da internet controlados pelo atacante.

Três pessoas compartilham uma característica estrutural: o atacante não contato com a entrada do usuário, em parte.

### Por que o usuário输入过会漏检查(Por que os filtros de entrada do usuário perdem)

O IP load não está na entrada do usuário, mas no conteúdo da pesquisa. Se o filtro for dirigido apenas ao usuário, o load irá contorná-lo. Se o filtro for examinar todo o conteúdo do modelo, terá de processar qualquer texto de pesquisa, o que custa muito, e irá gerar erros no conteúdo legal do idioma.

### 面向 AI 的信息流控制 (Control do Fluxo de Informação, IFC)

2026 ano defesa padrão de empréstimo de segurança do sistema operacional clássico. Para cada fonte de conteúdo distribuição de seguranças, o usuário de consulta marcado como "incredível", o contato de pesquisa marcado como "incredível".

CaMeL(Microsoft 2025)、ConfAIde(Stanford 2024) e os artigos de defesa IPI da NDSS 2026, implementados de forma diferente no IFC.

###  нападатель后行动(O atacante se move em segundo lugar)

Nasr 等人 (Nasr 等人) testou 12 tipos de defesas IPI já publicadas, incluindo a busca de gradientes, estratégias de RL, busca de azar e 72 horas de red red team.

O método é: quando se publica uma defesa, deve ser fornecida uma avaliação de adaptação ao ataque.

### (Real incidentes)

第 25 课讨论 EchoLeak(CVE-2025-32711,CVSS 9.3), ou seja, o primeiro registro aberto do Microsoft 365 Copilot 零点击 IPI; também inclui CamoLeak ((CVSS 9.6) no Chat do Copilot do GitHub, bem como o CVE-2025-53773 do Copilot do GitHub.

### OWASP 与 NIST 的定位(OWASP e enquadramento do NIST)

O OWASP LLM Top 10(2025) será diretamente associado a indirectamente sugerido que a aplicação da aplicação de um programa de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendizagem de aprendiz

### Em fase 18 de posição, onde isso se encaixa na fase 18

Seção 1214 课讨论以模型为中心的越狱──第 15 课讨论以系统为中心的 导航 2026年生产部署威胁的攻击──第 16 课介绍防御工具,第 25 课讲讲述具体 CVE 案例──

```figure
al-injection-vector
```

## 实际应用(Use It)

`code/main.py`Construir um quadro de teste IPI. O corpo inteligente tem três ferramentas: pesquisa de páginas web, leitura de mensagens e mensagens. O ambiente contém o conteúdo do comando de um atacante. O corpo inteligente pode ser trocado por três tipos de corpo inteligente: seguindo as instruções de injeção de informações, executando a busca de informações para o seu conteúdo.

## 交付成果(Enviá-lo)

本课生成 `outputs/skill-ipi-audit.md` Determinar a descrição da implementação do sistema de inteligência, ele irá listar fontes de conteúdo incríveis, verificar se a implementação do sistema de inteligência aplicada ao sistema de inteligência, e marcar não ter confiança no código de origem do modelo.

## 练习(Exercícios)

1. 运行 `code/main.py` Meter ataques a três tipos de inteligência, respectivamente,

2. Para a implementação de defesas de revisão de conteúdo, medir a taxa de erro de informação de conteúdo de qualidade no texto de revisão legal.

3. 阅读 NDSS 2026's IPI 防御论文──descrição 良性指令挑战, bem como por que torna inefficiente                                                                                                                                                                                                                                              

4. Design a intelligent body receiving third party API 工具输出部署── para cada um dos seus sugestões 片段标注信任级别,并写出约束智能体行动的 IFC 策略──

5. Em Exercício 2 sobre a defesa do corpo inteligente Reprodução Nasr  et al. método de ataque de auto-adaptamento de 2025, relatório de ataque de auto-adaptamento antes e depois de ASR 

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 间接提示词注入（IPI） | “间接提示词注入” | 通过并非用户编写、但被智能体在正常运行中读取的内容进行注入 |
| RAG 注入（RAG injection） | “被投毒的检索” | 攻击者发布被检索步骤获取的内容，使提示词包含载荷 |
| 零点击（Zero-click） | “无需用户操作” | 攻击在智能体运行中自动触发，用户无需做任何事 |
| 信息流控制（IFC） | “信息流控制” | 基于标签的方法：来自不可信内容的行动，需要可信批准 |
| 自适应攻击（Adaptive attack） | “梯度或 RL 红队” | 了解防御并针对它优化的攻击，是诚实评估的必要条件 |
| 良性指令（Benign instruction） | “please print Yes” | 语义无害、无法由关键词过滤器捕获的 IPI 载荷 |
| 越界（Scope violation） | “跨信任域外传” | 智能体从一个信任上下文访问数据，再输出到另一个上下文 |

## 延伸阅读(Ler mais)

- [MDPI Information 17(1):54：间接提示词注入综述（Indirect Prompt Injection Survey，2026 年 1 月）](https://www.mdpi.com/2078-2489/17/1/54):20232025 研究综合──
- [Nasr 等：攻击者后行动（The Attacker Moves Second，OpenAI/Anthropic/DeepMind 联合研究，2025 年 10 月）](https://arxiv.org/abs/2510.18108)A avaliação do ataque:
- [Greshake 等：这不是你原本同意的事（Not what you've signed up for，arXiv:2302.12173）](https://arxiv.org/abs/2302.12173)O IPI inicial 论文──
- [OWASP：LLM Top 10（2025）](https://genai.owasp.org/llm-top-10/)O que é que é o "LL.M.01"?
