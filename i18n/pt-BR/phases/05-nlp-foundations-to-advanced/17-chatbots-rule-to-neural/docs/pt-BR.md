# 聊天机器人: de regras para a rede de neurônios,再到 LLM 智能体(Chatbots  Regra-Baseada para Neural para LLM Agentes)

> ELIZA Use Mode Matching Response──DialogFlow 映射意图──GPT 从权重中回答──Claude 运行工具并验证──每时代都解决了上一代最严重失败──

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 5 · 13（问答 Question Answering）、阶段 5 · 14（信息检索 Information Retrieval）
**Time:** 约 75 分钟

## 问题(O problema)

O usuário diz:我想改变签航班──系统必须弄清楚用户想做什么、缺少哪些信息、如何获取信息,以及如何完成操作──接着用户说:等等等,如果我改成取消呢?系统必须记住上下文、切换任务,并保留状态──

Para sistemas de aprendizagem de máquina, o diálogo é difícil. A entrada é aberta, a saída deve ser continuada em várias rotas, o sistema também pode precisar de agir no mundo real, por exemplo, mudar de voo ou pagar.

A estrutura de máquinas passou por quatro paradigmas, cada uma das quais surgiu por causa do fracasso do anterior.

## 概念(O conceito)

![聊天机器人演进：规则 → 检索 → 神经网络 → 智能体](../assets/chatbot.svg)

### 脚本主导的半个世纪,19502001 (The Scripted Half-Century)

O primeiro padrão não é de cinco anos, mas de cinco décadas. É importante entender a sua trajetória de desenvolvimento, pois cada um deles é o mesmo sistema: adaptação de entrada, saída, resposta pré-configurada, nova quantidade de estado.

**1950 年。**Turing, em torno de 机器能思考吗, propôs uma alternativa operacional: se o questionador através da transmissão eletrônica não consegue distinguir entre máquina e homem, o problema filosófico perde significado.

**1956 年。**O seminário de verão de Dartmouth propôs inteligência artificial, cujas suposições de que cada característica da inteligência pode ser descrita de forma precisa, para que a máquina o simule.

**1966 年。**ELIZA realizou as técnicas de reflexão que você irá construir no passo 1: descompondo as regras de entrada e retirada de fragmentos, reorganizar as regras de segmento como resposta a problemas.

**1972 年。**Stanford desenvolveu PARRY para simular o preconceito, que complementa a parte de falta de ELIZA: estado interno. Medo, raiva e desconfiança variação numérica de cada rodada de atualização, e controlar o que desencadeia o script seguinte, de modo que a mesma entrada irá surgir uma resposta diferente de acordo com o diálogo anterior. Em conversas de registro de cego, psiquiatra distingue PARRY e o comportamento do paciente real com as suposições de azar. É o ancestral direto do controle de condições de papel (Persona Conditioning), equivalente a três pontos de fluxo para implementar o sistema de propinas.

**1995 年。**A AIML é uma linguagem XML usada para duplicar modelos e modelos. Cerca de 40.000 categorias de escrita pessoal trazem três vitórias do Prêmio Loebner.

**2001 年。**SmarterChild vai levar este conjunto de formatos para 3.000.000 de usuários de comunicação instantânea, e participar de inquéritos de última hora, irá weather, estoques, cinema, etc. Resultados juntar em padrão.

O modelo terminou, não porque alguém o tenha falsificado, mas porque o custo de manutenção do estado de escrita manual cresceu com o aumento da expectativa de usuários de novos produtos.

```figure
chatbot-lineage
```

**基于规则（Rule-Based：ELIZA、AIML、DialogFlow）。**O modelo de escrita manual corresponde ao usuário de entrada e geração de resposta. O dispositivo de classificação de ideias será solicitado através do processo de predefinição, de um slot de preenchimento de dados.

**基于检索（Retrieval-Based）。**O sistema de FAQ, que codifica cada grupo de palavras e respostas, codifica as mensagens do usuário, faz o recensamento da resposta existente mais próxima, pode ser entendido como um recurso similar ao clássico do Zendesk.

**神经网络（Neural，seq2seq）。**Em diálogo, o processo de aprendizagem de codificação é de zero geração de respostas, mas é fácil dizer que não sei o que é, e que não se pode manter em pé em torno do assunto.

**LLM 智能体（LLM Agents）。**O modelo de linguagem está no ciclo de planejamento, de manipulação de ferramentas e de verificação de resultados. Não é um ciclo de discussão de longos dicas, mas um ciclo de inteligência: planejamento, de manipulação de ferramentas, de observação de resultados, de decisão.

O modelo de produção de 2026 não é uma relação de substituição.

## 动手实现(Construir)

### 步骤 1: baseada em regras de padrão de correspondência

```python
import re


class RulePattern:
    def __init__(self, pattern, response_template):
        self.regex = re.compile(pattern, re.IGNORECASE)
        self.template = response_template


PATTERNS = [
    RulePattern(r"my name is (\w+)", "Nice to meet you, {0}."),
    RulePattern(r"i (need|want) (.+)", "Why do you {0} {1}?"),
    RulePattern(r"i feel (.+)", "Why do you feel {0}?"),
    RulePattern(r"(.*)", "Tell me more about that."),
]


def rule_based_respond(user_input):
    for pattern in PATTERNS:
        m = pattern.regex.match(user_input.strip())
        if m:
            return pattern.template.format(*m.groups())
    return "I don't understand."
```

20 行代码实现 ELIZA──反射技巧, por exemplo我感到难过 → 你为什么感到难过, é o que Weizenbaum, em 1966 apresentação do clássico terapeuta psicológico, ainda tem valor pedagógico──

### 步骤 2: Baseada em FAQs

Esta demonstração é necessária.`pip install sentence-transformers`, vai introduzir uma tocha.`code/main.py`改用标准库实现的Jaccard相似度, portanto, o curso pode não depender do funcionamento externo do livro.

```python
from sentence_transformers import SentenceTransformer
import numpy as np


FAQ = [
    ("how do i reset my password", "Go to Settings > Security > Reset Password."),
    ("how do i cancel my order", "Go to Orders, find the order, click Cancel."),
    ("what is your return policy", "30-day returns on unused items, original packaging."),
]


encoder = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
faq_questions = [q for q, _ in FAQ]
faq_embeddings = encoder.encode(faq_questions, normalize_embeddings=True)


def faq_respond(user_input, threshold=0.5):
    q_emb = encoder.encode([user_input], normalize_embeddings=True)[0]
    sims = faq_embeddings @ q_emb
    best = int(np.argmax(sims))
    if sims[best] < threshold:
        return None
    return FAQ[best][1]
```

Baseado em value, rejeição é a escolha de design.`None`,交由系统升级处理──

### 步骤 3: Neural Generation (Geração Neural)

Usar pequenos comandos micro-modificadores decifradores(FLAN-T5), ou através de um pequeno modelo de diálogo. Em 2026, eles sozinhos não podem ser usados para satisfazer as exigências de produção, surgirão contradições, problemas de corrida e erros de fato, mas ainda são um componente de linguagem natural no sistema misturado.

```python
from transformers import pipeline

chatbot = pipeline("text2text-generation", model="google/flan-t5-small")

response = chatbot("Respond politely to: Hi there!", max_new_tokens=40)
print(response[0]["generated_text"])
```

### 步骤 4:LLM 智能体循环(Agent Loop)

Formação no ambiente de produção de 2026:

```python
def agent_loop(user_message, tools, llm, max_steps=5):
    history = [{"role": "user", "content": user_message}]
    for _ in range(max_steps):
        response = llm(history, tools=tools)
        tool_call = response.get("tool_call")
        if tool_call:
            tool_name = tool_call.get("name")
            args = tool_call.get("arguments")
            if not isinstance(tool_name, str) or tool_name not in tools:
                history.append({"role": "assistant", "tool_call": tool_call})
                history.append({"role": "tool", "name": str(tool_name), "content": f"error: unknown tool {tool_name!r}"})
                continue
            if not isinstance(args, dict):
                history.append({"role": "assistant", "tool_call": tool_call})
                history.append({"role": "tool", "name": tool_name, "content": f"error: arguments must be a dict, got {type(args).__name__}"})
                continue
            fn = tools[tool_name]
            result = fn(**args)
            history.append({"role": "assistant", "tool_call": tool_call})
            history.append({"role": "tool", "name": tool_name, "content": result})
        else:
            return response["content"]
    return "I could not complete the task in the step budget."
```

需要明确三点:工具是 LLM 可以调用函数;当 LLM 返回最终答案而非工具调用时,循环终止;步骤预算可以防止含糊任务导致无限循环──

实际生产也将加入:检索优先依关联,在每次LLM调用前注入相关文档;防护规则,无确认则拒绝破坏性操作;可观测性,记录每一步;以及评估,自动检查智能体行为是否符合规则──

### 步骤 5:混合路由(Routing híbrido)

```python
def hybrid_chat(user_input):
    if is_destructive_action(user_input):
        return structured_flow(user_input)

    faq_answer = faq_respond(user_input, threshold=0.6)
    if faq_answer:
        return faq_answer

    return agent_loop(user_input, tools, llm)


def is_destructive_action(text):
    danger_words = ["delete", "cancel", "charge", "refund", "transfer"]
    return any(w in text.lower() for w in danger_words)
```

模式是:破坏性操作使用确定性规则,预设 FAQ 使用检索,其余使用 LLM 智能体──这是2026年客服系统上线的方案──

## 实际应用(Use It)

Tecnologia de 2026:

| 用例 | 架构 |
|---------|---------------|
| 预订、支付、身份验证 | 规则状态机 + 槽位填充 |
| 客服 FAQ | 检索经过整理的答案 |
| 开放式帮助对话 | 采用 RAG + 工具调用的 LLM 智能体 |
| 内部工具 / IDE 助手 | 具备搜索、读取、写入工具调用的 LLM 智能体 |
| 陪伴 / 角色聊天机器人 | 使用角色系统提示词调优的 LLM，加上知识检索 |

O ambiente de produção sempre adotou uma estrutura misturada. Não há uma única estrutura capaz de lidar com todas as solicitações.

## 生产中仍然存在的失败模式 (Modos de falha que ainda estão na nave)

- **自信地编造（Confident Fabrication）。**LLM 智能体声称完成实际未完成操作──缓解方法:验证结果、记录工具调用,没有成功的工具返回就不允许 LLM 声称已完成操作── não permite que o instrumento retorne à sua função.
- **提示注入（Prompt Injection）。**Users插入覆盖系统提示词的文本──在 OWASP 2025 LLM 应用十大风险中排名 LLM01──分为直接注入(粘贴到聊天中) 和间接注入(藏藏在智能体读取的文档、邮件或工具输出中)──

  ATAKING SUCCESS RATE: ATAKING SUCCESS RATE: ATAKING SUCCESS RATE: ATAKING SUCCESS RATE: ATAKING SUCCESS RATE: ATAKING SUCCESS RATE: ATAKING SUCCESS RATE: ATAKING SUCCESS RATE: ATAKING SUCCESS RATE: ATAKING SUCCESS RATE: ATAKING SUCCESS RATE: ATAKING SUCCESS RATE: ATAKING SUCCESS RATE: ATAKING SUCCESS RATE: ATAKING SUCCESS RATE: ATAKING SUCCESS RATE: ATAKING SUCCESS RATE: ATAKING SUCCESS RATE: ATAKING SUCCESS RATE: ATAKING SUCCESS RATE: ATAKING SUCCESS RATE: ATAKING SUCCESS RATE: ATAKING SUCCESS RATE: ATAKING SUCCESS RATE: ATAKING SUCCESS RATE: ATAKING SUCCESS RATE: ATAKING SUCCESS RATE: ATAKING SUCCESS RATE: ATAKINGS: ATAKINGS: ATAKINGS: ATAKINGS: ATAKINGS: ATAKINGS: ATAKINGS: ATAKINGS: ATAKINGS: ATAKINGS: ATAKINGS: ATAKINGS: ATAKINGS: ATAKING ATAKING ATAKING ATAKING ATAKING ATAKING ATAK ATAKING ATAK ATAKING ATAK ATAKING ATAK ATAKING ATAK ATAK ATAK ATAKING ATAK ATAK ATAK ATAK ATAK ATAK ATAK ATAK ATAK ATAK ATAK ATAK ATAK ATAK ATAK ATAK ATAK ATAK ATAK ATAK ATAK ATAK ATAK ATAK ATAK ATAK ATAK ATAK ATAK

  缓解方法: durante todo o ciclo, o usuário será introduzido como incrível; o instrumento será utilizado para ser limpo; o instrumento será emitido com o principal argumento; o instrumento será separado; o método de execução será adotado; o método de planejamento será executado com o objetivo de verificar o plano; o método de planejamento será executado com o objetivo de verificar o plano e o método de execução será re-implementado; o resultado do instrumento será impedido de ser introduzido em novas operações fora do plano; o requisito de operação destrutivo será confirmado; o alcance do poder de ferramenta será seguido pelo princípio do mínimo de poder.

  O projeto também não pode eliminar completamente este risco.
- **范围蔓延（Scope Creep）。**工具返回旁支相关信息,导致智能体偏离任务──缓解方法: 收窄工具契约,保持系统提示词聚焦,并添加跑题率评估──
- **无限循环（Infinite Loops）。**智能体反复调用同一个工具──缓解方法:步骤预算、工具调用去重, bem como através de LLM 裁判判断是否取得进展──
- **上下文窗口耗尽（Context Window Exhaustion）。**长对话将最早的轮次挤出上下文──缓解方法: resumindo as primeiras rotas, pesquisarem as primeiras rotas históricas, ou usarem um modelo de longo período.

## 交付成果(Enviá-lo)

保存为 `outputs/skill-chatbot-architect.md`- Não .

```markdown
---
name: chatbot-architect
description: 为给定用例设计聊天机器人技术栈。
version: 1.0.0
phase: 5
lesson: 17
tags: [nlp, agents, chatbot]
---

给定产品背景（用户需求、合规约束、可用工具、数据量），输出：

1. 架构（Architecture）。规则、检索、神经网络、LLM 智能体或混合架构，说明各路径的去向。
2. 适用时选择 LLM。指出模型系列（Claude、GPT-4、Llama-3.1、Mixtral），匹配工具使用质量和成本要求。
3. 依据关联策略（Grounding Strategy）。RAG 数据源、检索方法（见第 14 课）、工具契约。
4. 评估计划（Evaluation Plan）。在留出对话上评估任务成功率、工具调用正确率、跑题率和幻觉率。

对于支付、账户删除、数据修改等破坏性操作，如果没有结构化确认流程，拒绝推荐纯 LLM 智能体。只要智能体对任何内容拥有写权限，就拒绝跳过提示注入审计。
```

## 练习(Exercícios)

1. **简单。**实现上述规则响应,编写为咖啡店点单机器人 10 模式――测试重复下单、修改、取消、意图不清等边界情况――
2. **中等。**Construir FAQ + LLM 回退的混合系统── para SaaS 产品准备 50 条预设 FAQ,LLM 回退时检索文档站点── em 100 个真实客服问题测试拒答率和准确率──
3. **困难。** implementar o ciclo de inteligência acima, fornecer pesquisa, leitura de dados do usuário, envio de e-mail, três ferramentas.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 意图（Intent） | 用户想做什么 | 类别标签（book_flight、reset_password），被路由到处理器。 |
| 槽位（Slot） | 一项信息 | 机器人需要的参数，例如日期、目的地。槽位填充是依次询问的过程。 |
| RAG | 检索加生成 | 检索相关文档，再为 LLM 的响应提供依据。 |
| 工具调用（Tool Call） | 函数调用 | LLM 输出包含名称和参数的结构化调用，运行时执行并返回结果。 |
| 智能体循环（Agent Loop） | 规划、行动、验证 | 控制器交替运行 LLM 调用与工具调用，直到任务完成。 |
| 提示注入（Prompt Injection） | 用户攻击提示词 | 试图覆盖系统提示词的恶意输入。 |

## 延伸阅读(Ler mais)

- [Turing（1950）：计算机器与智能（Computing Machinery and Intelligence）](https://academic.oup.com/mind/article/LIX/236/433/986238)O diálogo será estabelecido como um trabalho de base no domínio.
- [Weizenbaum（1966）：ELIZA：研究自然语言交流的计算机程序（ELIZA — A Computer Program For the Study of Natural Language Communication）](https://web.stanford.edu/class/cs124/p36-weizenabaum.pdf)O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?
- [Colby、Weber、Hilf（1971）：人工偏执（Artificial Paranoia）](https://doi.org/10.1016/0004-3702(71)90002-6):PARRY's Emoção de mudança de arquitetura, primeiro está em estado.
- [Thoppilan 等（2022）：LaMDA：面向对话应用的语言模型（LaMDA: Language Models for Dialog Applications）](https://arxiv.org/abs/2201.08239)O Google em LLM 智能体接管之前发表的后期神经聊天机器人论文──
- [Yao 等（2022）：ReAct：协同语言模型的推理与行动（ReAct: Synergizing Reasoning and Acting in Language Models）](https://arxiv.org/abs/2210.03629)O estudo foi publicado em 18 de janeiro de 2015.
- [Anthropic 的有效智能体构建指南](https://www.anthropic.com/research/building-effective-agents):2024                                                                                                                                                                                                                                                              
- [Greshake 等（2023）：非你所愿：利用间接提示注入攻破真实 LLM 集成应用（Not what you've signed up for: Compromising Real-World LLM-Integrated Applications with Indirect Prompt Injection）](https://arxiv.org/abs/2302.12173)O que é que é o problema?
- [OWASP 2025 年 LLM 应用十大风险：LLM01 提示注入](https://genai.owasp.org/llmrisk/llm01-prompt-injection/)A lista de questões de segurança prioritárias será inserida na seguinte categoria:
- [AWS：保护 Amazon Bedrock Agents 免受间接提示注入](https://aws.amazon.com/blogs/machine-learning/securing-amazon-bedrock-agents-a-guide-to-safeguarding-against-indirect-prompt-injections/)• Atividades de segurança e segurança:
- [EchoLeak（CVE-2025-32711）](https://www.vectra.ai/topics/prompt-injection)O CVE clássico de zero-click data extra-leakage, explica por que os inteligentes com autorização para escrever precisam de executar quando a defesa.
