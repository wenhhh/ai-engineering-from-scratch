# 智能体初始化脚本(Initialização Escrits para Agentes)

> Cada sessão de inicialização deve pagar o custo de preparação: o corpo inteligente ler o mesmo documento, tentar novamente a mesma pesquisa, descobrir novamente o mesmo caminho, o primeiro roteiro só paga uma vez, vai escrever a resposta em estado.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 32（最小工作台），第 14 阶段 · 34（仓库记忆）
**Time:** 约 45 分钟

## Objectivos de aprendizagem)

- Identificar o corpo inteligente em cada reunião não deve repetir o trabalho.
-  Construção de segurança inicial, exploração de operações  dependência e saúde de depósito
- 持久化探测结果,让智能体读取,而非重跑检查──
- Inicialmente, quando não conseguimos, rapidamente, claramente, não conseguimos, e fornecemos uma única linha de busca de posição.

## 问题(O problema)

打开会话,智能体猜 Python 版本、猜测命令、列五次仓库根目录寻找入口、尝试导入未安装包、问用户配置文件在哪里──等到真正修改,已花了十万字元做本应由单脚本完成的准备工作──

 solução é um script de inicialização: executar antes de qualquer outra coisa, escrever quando iniciar ler `init_report.json`- Não.

## 概念(O conceito)

```mermaid
flowchart TD
  Start[会话开始] --> Init[init_agent.py]
  Init --> Probes[探测运行时与依赖与路径与环境与测试]
  Probes --> Report[init_report.json]
  Report --> Decision{健康?}
  Decision -- 是 --> Agent[智能体循环]
  Decision -- 否 --> Halt[明确报错并中止并告知人工]
```

### Ini始化脚本探测什么 (o que o script inicial investiga)

| 探测项 | 为什么重要 |
|-------|----------------|
| 运行时版本 | 错误 Python 或 Node 版本会产生静默版本缺陷 |
| 依赖可用性 | 稍后才发现缺包，成本是现在捕获的十倍 |
| 测试命令 | 智能体必须知道如何验证；命令缺失说明工作台损坏 |
| 仓库路径 | 硬编码路径会漂移，应一次解析并固定 |
| 环境变量 | 缺少 `OPENAI_API_KEY` 是明确失效点，不是运行时谜团 |
| 状态与任务板新鲜度 | 崩溃会话留下的陈旧状态易造成误操作 |
| 最后已知正常提交 | 会话结束时交接差异的锚点 |

### 明确、快速、集中地失败 ((Falha alto, falha rápido, falha em um lugar)

探测失败就停止并向人报告, não aceita 智能体会想办法── inicialização é o objetivo de trabalhar quando está mal, não iniciar──

### 等性(Idempotente)

连续运行两次,第二次除更新时间,应不发生变──等性让脚本能连接 CI、子或任务前斜命令──

### Iniciação e inicialização (Initial versus startup rules)

规则(第 14 阶段 · 33) estipula que as condições de operação antes devem ser satisfeitas, inicialização script é assegurar que estas regras possam ser verificadas.

```figure
wb-init-probes
```

## 动手实现(Construir)

`code/main.py` realização `init_agent.py`- Não .

- 五项探测:Python 版本、通过 `importlib.util.find_spec`检查列出的依赖、测试命令能否解析、必需环境变量、状态文件新鲜度──
- Cada um de volta`(name, status, detail)`- Não.
- 写入包含全部探测结果的 `init_report.json`Quando qualquer detecção de nível de bloqueio falhar, o código de saída é de valor não-zero.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本打印探测表, escrever `init_report.json`• o caminho normal é zero-retiro, caso contrário, a lista de falhas de detecção não é zero-retiro.

## Modelo de produção em silêncio)

A prática de inicialização de um livro de texto tem um papel real, evitando que seja um ritual habitual.

**锚定最后已知正常提交。**Será a presente submissão e a última sucesso juntamente com a escrita`LKG`文件对照──如果差异超过预算,默认 50文件,拒绝启动并要求人工认可新基线──这是Cloudflare AI Code Review的方法来审查智能体有限范围:每个审查会话定定同一最后已知正常点,不让跨会话漂移累积──

**带生存时间（TTL）的锁文件。**首次探测全部成功后写入 `prereqs.lock`◊ suós operar em N 小时内信任锁,默认 24 小时,跳过昂贵探测──初始化先读锁,新鲜且依赖清单哈希匹配就直接返回──与Docker层缓存同模式:等探测 + 内容哈希 = 跳过──

**热路径无网络、无 LLM、无意外。**A primeira fase da pesquisa é a base de determinação. A primeira fase é a fase de pesquisa, que é a fase de pesquisa de um programa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa de pesquisa

## 实际应用(Use It)

Produção:

- **Claude Code 钩子。** `pre-task`子调用初始化脚本,失败就拒绝启动智能体──
- **GitHub Actions。** `setup-agent`作业运行初始化脚本,智能体作业依赖于它.
- **Docker 入口点。**智能体容器先运行初始化,再执行 智能体运行时;失败时展示日志。

Iniciación de guião não utiliza um quadro específico, portanto pode ser transferido.

## 交付成果(Enviá-lo)

`outputs/skill-init-script.md`调研项目,将准备工作归类为探测,输出项目特定 `init_agent.py`Com o fluxo de trabalho da CI, em qualquer fase de funcionamento inteligente.

## 练习(Exercícios)

1. Additional investigation, em comparação com a presente submissão e a última já conhecida submissão normal, mais de 50 alterações em arquivos foram rejeitadas.
2. 让脚本写 `prereqs.lock`Não posso fazer isso.
3. 添加 `--fix`标志, auto instalação falta desenvolvimento dependência, mas não aprovada absolutamente não modificação
4. A pesquisa será transferida de função de código duro para o registro de YAML,
5. Para cada exploração, adicionar o orçamento de tempo, mais de 3 segundos é o trabalho de design de informação.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 探测（Probe） | “检查” | 返回 `(name, status, detail)` 的确定性函数 |
| 初始化报告（Init report） | “准备输出” | 写在状态旁、包含探测结果的 JSON |
| 幂等（Idempotent） | “可安全重跑” | 连续两次报告除时间戳外完全相同 |
| 明确失败（Fail loud） | “不要吞错” | 停止并向人报告，不静默回退 |
| 准备成本（Setup tax） | “引导成本” | 智能体每个会话重新发现显而易见内容消耗的词元 |

## 延伸阅读(Ler mais)

- [Anthropic《长时间运行智能体的有效执行框架》（Effective harnesses for long-running agents）](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- [GitHub Actions：用于准备工作的复合动作（Composite actions for setup）](https://docs.github.com/en/actions/sharing-automations/creating-actions/creating-a-composite-action)
- [microservices.io，GenAI 开发平台：护栏（Guardrails）](https://microservices.io/post/architecture/2026/03/09/genai-development-platform-part-1-development-guardrails.html)• submetido a um inquérito de informação como inicialização
- [Augment Code《如何构建 AGENTS.md》（How to Build Your AGENTS.md，2026）](https://www.augmentcode.com/guides/how-to-build-agents-md): inicialmente pré-
- [Codex Blog《Codex CLI 上下文压缩》（Codex CLI Context Compaction）](https://codex.danielvaughan.com/2026/03/31/codex-cli-context-compaction-architecture/)A reunião será iniciada como iniciação da compressão cognitiva.
- 第 14 阶段 · 33: Regras de iniciação do livro
- 第 14 阶段 · 34: O estado do início do livro
- 第 14 阶段 · 38: Iniciar o script fornecimento de certificados de verificação
- 第 14 阶段 · 40: Consumo inicial do relatório de última conhecida ponto normal de ligação
