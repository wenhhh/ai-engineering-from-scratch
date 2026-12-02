# Auto-refinamento e CRITICOS: 代改进输出 (Iterativo Melhoria da Produção)

> Auto-refinamento (Madaan 等人, 2023) fazer um LLM desempenhar três papéis no ciclo: geração, reversão, melhoria. Em 7 tarefas, a média absoluta aumenta para 20 pontos de percentual.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 14 · 03（Reflexion）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- Não é preciso que o homem seja um homem que não tenha a capacidade de fazer o que ele quer.
- 解释 CRITIC的关键认识:没有外部依据时,LLM 的自我验证不可靠──
- Utilize o padrão de implementação com registros históricos e auto-refinamento de circuitos de verificadores externos selecionáveis.
- O modelo será mapeado para o mecanismo de avaliação-otimizador e de proteção de saída do OpenAI Agents SDK.

## 问题(O problema)

O sistema inteligente gerou uma resposta mais próxima da verdade. Pode haver erros de linguagem, pode ser que o sistema tenha perdido a sua linha de saída.

Auto-refinamento  indica que um único modelo não precisa de treinamento de dados ou RL, é capaz de fazer isso. Mas há um problema: LLM não é bom em verificar o fato real.

Estes dois artigos definem em conjunto a prática de melhoria de 2026: gerar, verificar, utilizar o máximo possível o teste externo, melhorar, parar quando o testeiro for usado.

## 概念(O conceito)

### Auto-refinado (Madaan 等人, NeurIPS 2023)

Um LLM, três cargos:

```
generate(task)            -> output_0
feedback(task, output_0)  -> critique_0
refine(task, output_0, critique_0, history) -> output_1
feedback(task, output_1)  -> critique_1
refine(task, output_1, critique_1, history) -> output_2
...
反馈为 "no issues"（没有问题）或预算耗尽时停止。
```

关键细节:`refine`O artigo foi publicado em 17 de janeiro de 2012 e foi publicado em 18 de janeiro de 2012 e foi publicado em 18 de janeiro de 2012 e foi publicado em 18 de janeiro de 2012 e publicado em 18 de janeiro de 2014.

Resultado principal: em matemática, código, abrévios, diálogo, etc. em 7 tarefas, a média absoluta aumenta para 20 pontos centíferos, o modelo de teste inclui GPT-4;.

### CRITA: (Gou 等人,arXiv:2305.11738,v4,2024 年 2 月)

O ponto fraco da auto-refinação é o passo contrário da avaliação própria do LLM.`feedback(task, output)`替换为 `verify(task, output, tools)`, entre os `tools`Incluem:

- Usado em um mecanismo de busca de afirmações faciais.
- Usando um código de código de verdade.
- Utilizando um calculador de cálculo.
- 领域专用验证器,如单元测试、类检查器和代码检查器(Linter) ⋅

O testador é gerado com base nas opiniões de crítica estrutural baseadas nos resultados, o revisor é reescrevido com base nessas opiniões.

CONCLUSÃO:CRITA é superior à Auto-Refinação em tarefas de facto, pois a crítica tem bases externas.

### 停止条件 (a condição de parada)

两种常见形式:

1. **验证器通过（Verifier passes）。**Exterior Test returns success. Há condições para que seja adotado em primeiro lugar, como testes individuais, tipos de verificadores, declarações de proteção.
2. **没有反馈（No feedback issued）。**模型说输出没问题── custo menor, mas não confiável; deve acompanhar o máximo número de vezes ──

O método de referência é o seguinte:

### 评估器-优化器(Evaluator-Optimizer,Antropic,2024)

Anthropic em artigo de 12 de dezembro de 2024, classificará como um dos cinco tipos de trabalho.

- 评估器(Evaluator):为输出评分并生成批评意见──
- 优化器(Optimizer): baseado em opiniões

循环直到评估器判定通过──这就是人类表述下自精/CRITIC──人类补充的关键工程细节是: avaliação器与优化器的提示词应明显不同,避免模型只是不加审查地认可自己──

### OpenAI Agents SDK 输出防护机制(output guardrails)

O OpenAI Agents SDK é um modelo de protetor de saída que é utilizado para fornecer o protetor de saída.`OutputGuardrailTripwireTriggered`, output é rejeitado, o corpo inteligente pode ser reprovado.

### 2026 ano de armadilhas

- **盲目认可循环（Rubber-stamp loop）。**O mesmo modelo com o mesmo estilo de tipografia é gerado e criticado, recebe até que eu sinto que não está errado.
- **过度改进（Over-refinement）。**Cada melhoramento aumenta o atraso e o uso de palavras. O orçamento é de 1 a 3 turnas, depois de ser promovido para avaliação artificial.
- **在简单任务上使用 CRITIC。** sem testadores externos, CRITIC 会退化为自理化; não pagar custos atrasados para ocupar os testadores 

```figure
self-refine
```

## 动手实现(Construir)

`code/main.py`Em tarefas de brinquedo, realizar Auto-refinamento e CRITIC: baseado no tema gerar lista de símbolos de projeto em breve.

组件如下:

- `generate`O que é o "Show"
- `feedback`:LLM 式自我批评──
- `verify_external`A Comissão Europeia, em nome da Comissão,
- `refine`De acordo com o histórico, o resultado foi:
- 停止条件: aprovado pelo verificador, ou atingido no máximo 4 vezes 代。

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

Comparar Auto-Refinação e CRITAÇÃO de operações.

## 实际应用(Use It)

O Antropic's assessment-optimizer é usado para se adequar à linguagem de Claude. O mecanismo de proteção de saída do OpenAI Agents SDK tem um formato CRITIC, pois o mecanismo de proteção pode ser usado para ferramentas. O LangGraph fornece uma reflexão semelhante ao Self-Refine. O uso do Google Gemini 2.5 Computador aumentou o sistema de avaliação de segurança gradual, que é uma variação do CRITIC: cada ação deve ser verificada antes de ser enviada e executada.

## 交付成果(Enviá-lo)

`outputs/skill-refine-loop.md`De acordo com a forma de tarefa, a disponibilidade do verificador e o ciclo de configuração do orçamento do avaliador-otimizador, a informação sobre os resultados do trabalho, o avaliador ou o verificador, bem como a estratégia de suspensão.

## 练习(Exercícios)

1. 以 max_iterations=1 运行玩具示例──CRITIC Ainda há ajuda?
2. Como funciona o ciclo? Esta é a realidade da maioria das técnicas de proteção em 2026?
3. 实现生成器和批评器使用不同模型的变体:大模型生成,小模型批评── é melhor que usar o mesmo modelo?
4. 阅读CRITIC 第 3 节(arXiv:2305.11738 v4)。说出三类验证工具,并分别举例──
5. O OpenAI Agents SDK`output_guardrails`映射到 CRITIC的验证器角色──SDK 哪些地方做错了,哪些地方做对了?

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Self-Refine | “会修正自己的 LLM” | 单模型中的生成 -> 反馈 -> 改进循环，带历史记录 |
| CRITIC | “以工具为依据的验证” | 用外部验证器替代反馈，如搜索、代码、计算器、测试 |
| 评估器-优化器（Evaluator-Optimizer） | “Anthropic 工作流模式” | 两个角色：评估器评分、优化器修改，循环到收敛 |
| 输出防护机制（Output guardrail） | “事后检查” | 智能体产生输出后运行的 OpenAI Agents SDK 验证器 |
| 验证步骤（Verify step） | “批评阶段” | 关键决策在于使用外部依据还是自我评分 |
| 改进历史（Refine history） | “模型已经尝试过什么” | 将先前输出和批评意见前置到改进提示词；去掉后质量会崩塌 |
| 盲目认可循环（Rubber-stamp loop） | “自我赞同故障” | 同提示词批评只返回“看起来不错”，用结构不同的提示词修复 |
| 停止条件（Stop condition） | “收敛测试” | 验证器通过 OR 没有反馈 AND 迭代上限，绝不只用单一条件 |

## 延伸阅读(Ler mais)

- [Madaan 等人，Self-Refine（arXiv:2303.17651）](https://arxiv.org/abs/2303.17651)O que é que é isso?
- [Gou 等人，CRITIC（arXiv:2305.11738）](https://arxiv.org/abs/2305.11738)A avaliação é baseada em instrumentos:
- [Anthropic，构建有效智能体（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)O método de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de trabalho de um sistema de avaliação de um sistema de avaliação de um sistema de avaliação de um sistema de desempenho de um sistema de desempenho.
- [OpenAI Agents SDK 文档（Docs）](https://openai.github.io/openai-agents-python/)O sistema de segurança é utilizado como um teste crítico.
