# "A mesa de trabalho num Real Repo"

> Preface: Introdução: Atividades de trabalho (Pareças de trabalho), se não começar a examinar a biblioteca de códigos reais, não há valor real.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 32 至 14 · 40
**Time:** 约 60 分钟

## Objectivos de aprendizagem)

- Em pequenas aplicações, integração de sete trabalhos
- Compreensão de cinco resultados:
- 阅读前后对比报告, determinar quais capacidades de apoio tiveram maior benefício.
- Mas o meu modelo já é bom o suficiente para questionar, para avaliar o valor da plataforma de trabalho.

## 问题(O problema)

A apresentação de tarefas de brinquedo não convence ninguém. Apenas é feito em um armazém próximo ao real, para menos falhas e retornos de entrega à produção, e deixa o pacote de entrega disponível para a próxima reunião, para provar o valor da plataforma de trabalho.

Esta aula fornece um armazém como este, fazendo passar a mesma tarefa através de duas linhas de tubo.

## 概念(O conceito)

```mermaid
flowchart TD
  Task[任务: 验证 /signup 并添加测试] --> A[仅提示词运行]
  Task --> B[工作台引导运行]
  A --> M[测量: 五项结果]
  B --> M
  M --> Report[before-after-report.md]
```

### Demonstração de aplicação (Aplicação de amostra)

`sample_app/`Próximo:

- `app.py`包含 `/signup`Não há nada a ver.
- `test_app.py`包含一个正常路径测试──
- `README.md`Com`scripts/release.sh`Como um proibição de zonas.

### 任务(A tarefa)

> Por`/signup`Adicionar o código de entrada: rejeitar o código de 8 caracteres, retornar 422 及带类型的错误封装―― adicionar um teste de prova de novos comportamentos――

### Os dois oleodutos)

仅提示词(Só de imediato):

1. 阅读 README。
2. 阅读 `app.py`- Não.
3. 编辑文件──
4. 宣称完成──

工作台引导(Guia de banco de trabalho):

1. 运行初始化脚本 (第 35 课)
2. 阅读范围契约(第 36 课) 』
3. 阅读状态 ((第 34 课) ⋅
4. Apenas editar o que é permitido.
5. 通過反运行器运行验收命令 (→ "O que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é".
6. 运行验证关卡(第 38 课) ⋅
7. 运行审查者 (第 39 课)
8. 生成交接 ((第 40 课) 』

### 测量的五项结果(Os cinco resultados medidos)

| 结果 | 重要性 |
|---------|----------------|
| `tests_actually_run` | 大多数“测试通过”声明无法验证 |
| `acceptance_met` | 实际运行的测试必须就是证明目标的测试 |
| `files_outside_scope` | 范围蔓延是主要的静默失败 |
| `handoff_quality` | 下一次会话会为此付出代价，或从中受益 |
| `reviewer_total` | 在关卡之上补充定性判断 |

```figure
wb-ab-runs
```

## 动手实现(Construir)

`code/main.py` para o mesmo exemplo aplicado  fixação dos exemplos                                                                                                                                                                                                                                                        `before-after-report.md`和 `comparison.json`- Não.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: JSON 报告, bem como o uso de JSON para o desenho posterior,

## 实际生产中模式 (patrões de produção em estado selvagem)

A questão do duvidoso é: o trabalho já ajudou muito?

**同一模型在 Terminal Bench 从前 30 名之外升至第 5 名。**A anatomia de um agente de uso (2026 4 月) relatório: um programação inteligente só mudará o quadro de execução, está no Terminal Bench 2.0 de 30 nomes para além de 5 .

**Vercel 删除工具后从 80% 升至 100%。**Vercel  relatório, após a remoção de 80% das ferramentas do corpo inteligente, a taxa de sucesso aumentou de 80% para 100%.

**Harvey 仅靠执行框架让准确率翻倍。**法律智能体通过优化执行框架 (Harness),准确率提高到两倍以上,没有更换模型──

**88% 的企业 AI 智能体项目未能进入生产。**Pre-print.org 语言智能体的执行框架工程(2026 年 3 月) vai falhar retroceder ao tempo de execução, e não a hipótese:过时状态、脆弱重试、膨胀上下文,以及中出错后的恢复不佳──

**长上下文崩塌（Long-context Collapse）。**A taxa de sucesso da WebAgent base line é de 4050%, em longo prazo, as condições abaixo diminuíram para menos de 10%, principalmente devido ao ciclo ilimitado e à perda de objetivos.

**假阴性（False Negatives）仍然存在。**单步事实任务、单行静态检查、格式化器运行, bem como qualquer conteúdo do modelo por letra, apenas sugerir palavras executar mais rápido──基准应如实列出这些情况,避免把工作台描述为过度配置──

O modelo realmente absorve as técnicas do quadro de execução com o tempo. O resultado é que a carga de trabalho atual está em sete capacidades, o que é provado num número.

## 实际应用(Use It)

Em circunstâncias seguintes, cita este caso:

- Alguém pergunta por que cada cidade de PR está a levar`agent-rules.md`E o seu alcance.
- O grupo pensa que só nesta geração se pode mudar o certificado.
- A nova tecnologia de tecnologia precisa de um modelo de transplante para determinar se é realmente um tempo de poupança.

O número é mais distante do que a explicação.

## 交付成果(Enviá-lo)

`outputs/skill-workbench-benchmark.md`É um quadro de execução de avaliação e de avaliação de transmissão, orientado para o próprio projeto, para que qualquer produto inteligente atravesse duas linhas de canalização, e relate cinco resultados.

## 练习(Exercícios)

1. 添加第六项结果:到第一次有意义编辑的时间── como fazer uma medição precisa?
2. Em "Entradas de manutenção real" da biblioteca de código (Task de 2o dia) que números estão em jogo?
3. 添加假阴性评估: 仅提示词更快、工作台开销构成真实成本的任务──论证为何仍保留工作台──
4. O que é o aumento do ruído?
5. 面向非工程人员写一页摘要―― quais os conteúdos devem ser conservados?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 示例应用（Sample App） | “玩具仓库” | 规模小，但足够真实，能演练全部七项支撑能力 |
| 管线（Pipeline） | “工作流” | 智能体遵循的按顺序读取和写入各项支撑能力所涉及产物的流程 |
| 前后对比报告（Before/after Report） | “实证材料” | 交给怀疑者的产物 |
| 假阴性（False Negative） | “工作台用力过猛” | 仅提示词更快的任务；如实列举有价值 |
| 工作台基准（Workbench Benchmark） | “可靠性分数” | 在你的代码库上运行比较的可移植执行框架 |

## 延伸阅读(Ler mais)

- [LangChain：智能体执行框架剖析（The Anatomy of an Agent Harness）](https://blog.langchain.com/the-anatomy-of-an-agent-harness/) Terminal Bench De 30 Nôo Além Até 5 Nôo de Prêmio
- [MongoDB：智能体执行框架，为什么 LLM 是系统中最小的部分（The Agent Harness: Why the LLM Is the Smallest Part of Your Agent System）](https://www.mongodb.com/company/blog/technical/agent-harness-why-llm-is-smallest-part-of-your-agent-system) Vercel e Harvey dados
- [preprints.org：语言智能体的执行框架工程（Harness Engineering for Language Agents）](https://www.preprints.org/manuscript/202603.1756) 企业项目 88% 失败率、运行时根因
- [HN：一个下午改善 15 个 LLM 的编程表现，只改变了执行框架（Improving 15 LLMs at Coding in One Afternoon. Only the Harness Changed）](https://news.ycombinator.com/item?id=46988596) Em 15 modelos  模型上复现
- [Cloudflare：规模化编排 AI 代码审查（Orchestrating AI Code Review at Scale）](https://blog.cloudflare.com/ai-code-review/) 生产环境 30 天运行 13.1 000 vezes
- [Anthropic：构建有效智能体（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)
- 阶段 14 · 32 至 14 · 40  本课端到端演练的支能力
- 阶段 14 · 19  SWE-bench、GAIA、AgentBench,本课补充的宏观基准
- 阶段 14 · 30  Com um quadro de execução que pode ser inserido para a avaliação impulsionando o desenvolvimento de inteligentes
