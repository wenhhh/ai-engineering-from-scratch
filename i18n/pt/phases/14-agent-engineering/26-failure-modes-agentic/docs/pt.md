# 失效模式:智能体为什么出错(Fail Mode: Por que os agentes quebrar)

> MASFT(Berkeley, 2025) classifica 14 tipos de modelos de falha de vários inteligentes em 3 categorias. Microsoft classificou sistemas de dados que registram como a AI falha em grande escala no cenário de inteligência.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 05（自我改进（Self-Refine）与 CRITIC），第 14 阶段 · 24（可观测性）
**Time:** 约 60 分钟

## Objectivos de aprendizagem)

- 列出 MASFT's three fail categories, e listar pelo menos quatro modelos específicos em cada classe.
- Explicar por que o fracasso do corpo inteligente aumentará os modelos de fracasso da IA existentes, como preconceitos e ilusões.
- Descrição dos cinco modos de repetição e medidas de alívio do sector:
- Utilize standard library implement tester, para rastrear o corpo inteligente.

## 问题(O problema)

Do ponto de vista do rastreamento de operações, os inteligentes entregues pela equipe podem ter 90% de funcionamento normal. Os 10% restantes de falhas não são ruídos aleatórios, mas se encontram entre as poucas categorias que aparecem repetidamente.

## 概念(O conceito)

### Mas não é o que eu quero dizer.

多智能体系统失败分类体系 (Multi-Agent System Failure Taxonomy)  14 种失效模式聚聚为 3 类.

O problema é que o sistema de Mestrado em Ciências Humanas não é um sistema de gestão de dados.

### Microsoft 智能体 AI 系统失效模式分类(Taxonomia da Microsoft do modo de falha em sistemas de IA agênticos)

-  existentes falhas de IA, tais como preconceitos, ilusões e vazamentos de dados, são ampliadas no cenário do corpo inteligente.
- Autonomia traz novos fracassos: movimentos massivos não esperados, erros de uso de ferramentas, deslocamento de tarefas.
- O livro branco é um registro de risco de produtos inteligentes.

### 智能体 AI 故障特征(Caracterizando Falhas na IA Agêntica,arXiv:2603.06847)

- 失败来自编排,内部状态演化和环境交互――
- Não é só um mau código ou um mau modelo de saída.

### LLM 智能体幻觉综述(LLM Agente Alucinações Survey,arXiv:2509.18970)

两种主要表现:

1. **指令遵循偏离（Instruction-following Deviation）**O corpo inteligente não segue o sistema de palavras de ordem.
2. **长距离上下文误用（Long-range Contextual Misuse）**O que é um problema de saúde?

子意图错误(Erros de sub-intenção):遗漏(Omissão,漏掉步骤)、冗余(Redundancia,重复步骤)、乱序(Desordem,步骤顺序错误)。

### Indústria Reaparecimento de cinco modos

Arize, Galileo, NimbleBrain, em análise de terreno de 2024-2026 anos, comemoraram:

1. **幻觉动作（Hallucinated actions）。**智能体调用不存在的工具或捏造参数──
2. **范围蔓延（Scope creep）。**O sistema inteligente vai expandir as suas tarefas para além das exigências dos usuários, como criar PR extra  enviar email extra 
3. **级联错误（Cascading errors）。**Uma errônea de configuração de um sistema de configuração de um sistema de configuração de um sistema de configuração de um sistema de configuração de um sistema de configuração de configuração de um sistema de configuração de configuração de um sistema de configuração de configuração de um sistema de configuração de configuração de configuração de um sistema de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configuração de configura
4. **上下文丢失（Context loss）。**长周期任务忘记早期轮次的约束──
5. **工具误用（Tool misuse）。**Usar o erro de parâmetros para usar o instrumento correto, ou usar completamente o instrumento errado.

O nível de inteligência não consegue distinguir entre o fracasso e a impossibilidade de realizar a missão, sempre recebendo 400 erros na hora de criar uma mensagem de sucesso para terminar o ciclo.

### 缓解措施:每步设置门禁(Mitigação: portas em cada passo)

Em cada etapa da cadeia de recomendação, a configuração de auto-verificação é imposta, em função do facto de o estado ambiental de verificação ser verificado.

- 逐步步安全分类器 (→ "Segundo passo")
- 工具调用参数校验 (第 06 课)
- O processo de análise de dados e de dados é um processo de análise de dados e de dados.
- 重新探测状态,检测成功幻觉,例如文件是否真的创建了──

### 失败监控的误区 (onde o monitoramento de falhas vai mal)

- **只标注崩溃（Tagging only crashes）。**A maioria dos sistemas inteligentes falha para produzir um resultado parecido eficaz, exigindo um controle de nível de conteúdo.
- **没有基线（No baseline）。**漂移检测 necessita de uma última versão normal conhecida; caso contrário, não é possível determinar que a situação está a mudar.
- **过度告警（Over-alerting）。**Cada vez que falham, chamam-nos a pessoal de trabalho.

```figure
failure-cascade
```

## 动手实现(Construir)

`code/main.py`Use standard库实现失效模式标注器:

- 覆盖五种模式的合成追踪数据集──
- Cada tipo de função de teste, em ferramentas de manipulação, saída e repetição, tem características de correspondência.
- Para cada artigo de rastreamento de marcas e de relatórios de marcas de modo distribuído.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: 追踪标签与汇总分布,以低成本复现 追踪聚类揭示的内容──

## 实际应用(Use It)

- **Phoenix**A produção de produtos de produção e de produção de produtos de produção
- **Langfuse**Para uso em reuniões e re-lançamento.
- **自定义实现（Custom）**• "Plataforma de detecção de dados"

## 交付成果(Enviá-lo)

`outputs/skill-failure-detector.md`Produção de detectores de padrões de falha em seu próprio domínio, e ligação ao arquivo de rastreamento.

## 练习(Exercícios)

1. 添加成功幻觉检测器:智能体回归成功, mas o estado-alvo não mudou.
2. 标注自开发产品的100条真实追踪―― que modelo é o principal?
3.                                                                                                                                                                                                                                                               
4. 阅读 MASFT's 14 种失效模式,select三种适用你的产品模式,编写检测器──
5. Conectar um testeiro a CI: se >=5% de rastreamento marcar algum tipo de padrão, a construção falhará.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| MASFT | “多智能体失败分类体系” | Berkeley 的 14 模式分类 |
| 级联错误（Cascading error） | “连锁失败” | 一个早期错误传播到 N 个步骤 |
| 上下文丢失（Context loss） | “忘了约束” | 长周期轮次丢失早期事实 |
| 工具误用（Tool misuse） | “工具错 / 参数错” | 调用形式有效，实际使用错误 |
| 成功幻觉（Success hallucination） | “伪造完成” | 收到 400 时声称成功，但状态未变 |
| 范围蔓延（Scope creep） | “越界” | 智能体做得比要求更多 |
| 指令遵循偏离（Instruction-following deviation） | “不服从” | 忽略系统提示词或用户约束 |
| 子意图错误（Sub-intention errors） | “计划缺陷” | 执行计划时遗漏、冗余或乱序 |

## 延伸阅读(Ler mais)

- [Cemri 等，MASFT（arXiv:2503.13657）](https://arxiv.org/abs/2503.13657)14 种模式, 3 个类别
- [Microsoft《智能体 AI 系统失效模式分类》（Taxonomy of Failure Mode in Agentic AI Systems）](https://cdn-dynmedia-1.microsoft.com/is/content/microsoftcorp/microsoft/final/en-us/microsoft-brand/documents/Taxonomy-of-Failure-Mode-in-Agentic-AI-Systems-Whitepaper.pdf)O que é o "R"
- [Arize Phoenix](https://docs.arize.com/phoenix)A:漂移聚类实践
- [Anthropic《构建有效的智能体》（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)Quando é possível usar um modelo mais simples para evitar completamente o modelo de falha
