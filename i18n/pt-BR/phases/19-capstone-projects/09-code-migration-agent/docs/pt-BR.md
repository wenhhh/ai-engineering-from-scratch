# 综合实践 09:代码迁移智能体(Code Migration Agent, depósito级语言/运行时升级)

> O Amazon MigrationBench ((Java 8 a 17) e o Google App Engine Py2-to-Py3 迁移器 estabeleceram os padrões de 2026: Modern OpenRewrite em larga escala de execução de determinação abstrato 语法树(Abstract Syntax Tree,AST) reescrever. Grit usando código modificação ferramenta ((Codemod) estilo de domínio linguagem especializada(Domain-Specific Language,DSL) processamento e problemas de produção mode vai combinar dois: determinação base  Determinista Substrate) responsável por segurança reescrever, inteligência corpo nível processamento de diferenças de sentido, caixa de areia (sandbox) suporte por divisão de construção, teste em criação  Request P Request,PR)  Pré-pasação                                                                                                                                                                 

**Type:** Capstone
**Languages:** Python（智能体）, Java / Python（目标）, TypeScript（仪表盘，agent scaffold）
**Prerequisites:** 阶段 5（自然语言处理，NLP）、阶段 7（Transformer）、阶段 11（大语言模型工程）、阶段 13（工具）、阶段 14（智能体）、阶段 15（自主系统）、阶段 17（基础设施）
**涉及阶段（Phases exercised）:**P5 · P7 · P11 · P13 · P14 · P15 · P17
**Time:** 30 小时

## 问题(Problema)

O código de grande escala de migração é uma das aplicações de produção mais claras do código de inteligência em 2026. A verdade é que o código de migração é um dos principais padrões de referência para o sistema de inteligência.

Você vai construir um corpo inteligente, receber Java 8 ou Python 2 depósito, gerar uma integração contínua, através da Integração contínua, CI.

## 概念(Concept)

A linha de água tem duas camadas.**确定性底层（Deterministic Substrate）**, isto é, o OpenRewrite de Java ou o Python, é capaz de completar a maior parte das máquinas de reescrever:**智能体层（Agent Layer）**Utilize OpenAI Agents SDK ou LangGraph,调用 Claude Opus 4.7 和 GPT-5.4-Codex,处理配方无法处理的情况:构建文件升级(Maven/Gradle/pyproject) 传递依赖冲突、偶发测试失败(Test Flake) 、自定义注解──

Cada armazém obteve um pre-construção objetivo de operação de Daytona 沙箱。智能体代执行:运行构建分类失败、应用修复、重跑。硬性限制为每仓库 30 分钟、8 美元、20 轮智能体交互──若全部测试通过且覆盖率下降不超过2百分点,则该分支建立PR;否则将仓库归纳入失败类并附证──

失败分类体系就是交付物品──50 仓库中,what's out of the problem?传递依赖、自定义注解、构建工具版本,还是与迁移无关的偶发测试失败?

## Arquitetura

```
目标仓库
      |
      v
OpenRewrite / libcst 确定性配方
   （安全、快速、可审计，约占修复的 70–80%）
      |
      v
每分支 Daytona 沙箱
      |
      v
智能体循环（Agent Loop；Claude Opus 4.7 / GPT-5.4-Codex）：
   - 运行构建 -> 捕获失败
   - 分类失败（构建、测试、静态检查）
   - 应用修复（补丁或重试配方）
   - 重新运行
   - 预算：30 分钟、8 美元、20 轮
      |
      v
测试与覆盖率变化关卡（Coverage Delta Gate）
      |
      v（通过）
创建 PR
      |
      v（失败）
归入失败类别 + 附复现材料
```

## 技术(Stack)

- 确定性底层:OpenRewrite(Java) ou libcst(Python)
- 智能体:OpenAI Agents SDK ou LangGraph,调用 Claude Opus 4.7 + GPT-5.4-Codex
- 沙箱:每分支使用 Daytona 开发容器(Devcontainer),预装目标运行时(Java 17 / Python 3.12)
- 构建系统:Maven、Gradle、uv(Python)
- 基准测试(Benchmark):50 仓库子集(Java 8 até 17)  Google App Engine Py2-to-Py3 仓库
- 测试框架:并行运行器, cobertura rate by Jacoco (Java) ou cobertura.py (Python)
- 可观测性(Observabilidade):Langfuse + cada armazenamento轨迹包, contendo cada diferença bloco
- Dispositivos de instrumentos: fracassado, mostrando a diferença entre o número e a representação de cada classe

```figure
ce-migration-funnel
```

## 动手实现(Construir)

1. **配方处理（Recipe Pass）。**Previamente operou OpenRewrite (Java) ou libcst (Python)

2. **构建试验（Build Trial）。**Em Daytona 沙箱安装目标运行时并运行构建.

3. **智能体循环（Agent Loop）。**LangGraph Utility `run_build`- Não.`read_file`- Não.`edit_file`- Não.`run_test`- Não.`git_diff`△ inteligência (dependência, linguagem, teste, construção de ferramentas), aplicação de modificações e refazcimentos.

4. **预算上限（Budget Caps）。**Cada armazém tempo de funcionamento real 30 minutos  custos 8 美元 智能体 20 轮── qualquer limite de tempo, registo  orçamento_exhausted并附前差异──

5. **测试与覆盖率关卡（Test + Coverage Gate）。**构建通过后运行测试套件──与基础仓库比较覆盖率──若下降超过2个百分点,归归入覆盖_regression──

6. **创建拉取请求（PR Open）。**Success time推送分支并创建 PR,附差异,以及应用了哪些配方,哪些提交了智能体编写的摘要──

7. **失败分类体系（Failure Taxonomy）。**Cada armazenamento fracassado marca uma categoria:`dep_upgrade_required`- Não.`build_tool_drift`- Não.`custom_annotation`- Não.`test_flake`- Não.`syntax_edge_case`- Não.`budget_exhausted`❖ Construção de instrumentos

8. **50 仓库运行（50-Repo Run）。**O relatório, por categoria, apresenta a taxa de aprovação, os custos de armazenamento, a taxa de cobertura e a comparação com a base de determinação pura.

## 实际应用(Use It)

```
$ migrate legacy-java-service --target java17
[recipe]   27 rewrites applied (JUnit 4->5, HashMap initializer, try-with-resources)
[build]    FAIL: cannot find symbol sun.misc.BASE64Encoder
[agent]    turn 1 classify: removed_jdk_api
[agent]    turn 2 apply: sun.misc.BASE64Encoder -> java.util.Base64
[build]    OK
[tests]    412/412 passing; coverage 84.1% -> 84.3%
[pr]       opened #1841  cost=$3.20  turns=4
```

## 交付成果(Enviá-lo)

`outputs/skill-migration-agent.md`É um material de entrega. É dado um depósito, primeiro executar uma configuração de determinação, re-aplicar um ciclo de inteligência, produzir um teste de transferência, ou o depósito é classificado como fracassado.

| 权重 | 标准 | 衡量方式 |
|:-:|---|---|
| 25 | MigrationBench 通过率 | 50 仓库子集的 pass@1 |
| 20 | 测试覆盖率保留 | 相比基础版本的平均覆盖率变化 |
| 20 | 每个已迁移仓库的成本 | 成功运行的每仓库美元成本 |
| 20 | 智能体／确定性工具集成 | OpenRewrite 处理与智能体编写的修复比例 |
| 15 | 失败分析报告 | 分类体系完整度，附代表性示例 |
| **100** | | |

## 练习(Exercícios)

1. Em comparação com a taxa de passagem de uma linha de fluxo de água completa, a identificação é apenas de casos de sucesso em se juntar a um corpo inteligente.

2. 实现静态检查无新增问题(Lint-Clean) 检查:迁移后运行风格检查器(Java 用无,Python 用 ruff) ⋅ Se houver um novo erro de controle de estado,则令PR 失败──

3. 增加最小差异 (Minimal-Diff) 优化器:智能体分支测试通过后,第二轮清除不必要改动──报告差异大小减少多少──

4. 扩展第三种迁移:Node 18 até Node 22──复用沙箱封装,以自定义代码模式 替换配方层──

5. Será a primeira construção através do tempo gasto (TIME-to-First-Green-Build,TTFGB) como um indicador de experiência do usuário.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 确定性底层（Deterministic Substrate） | “配方引擎” | OpenRewrite / libcst：具有安全保障的声明式 AST 重写 |
| 代码修改工具（Codemod） | “修改代码的程序” | 机械改变源代码的重写规则 |
| 构建漂移（Build Drift） | “工具版本偏差” | Maven / Gradle / uv 大版本间细微的行为变化 |
| 失败类别（Failure Class） | “分类桶” | 仓库未迁移成功的已标记原因：依赖、语法、测试、构建工具、预算 |
| 覆盖率变化（Coverage Delta） | “覆盖率保留” | 从基础版本到迁移分支的测试覆盖率百分比变化 |
| 智能体轮次（Agent Turn） | “工具调用轮” | 智能体循环中一次计划 -> 行动 -> 观察循环 |
| 预算耗尽（Budget Exhaustion） | “触及上限” | 仓库用尽 30 分钟／8 美元／20 轮限制，仍未通过 |

## 延伸阅读(Ler mais)

- [Amazon MigrationBench](https://aws.amazon.com/blogs/devops/amazon-introduces-two-benchmark-datasets-for-evaluating-ai-agents-ability-on-code-migration/):2026 典型基准
- [Moderne.io OpenRewrite 平台](https://www.moderne.io)Referência:
- [OpenRewrite 文档](https://docs.openrewrite.org)- Ação:
- [Grit.io](https://www.grit.io): outro código DSL
- [OpenAI 沙箱代码迁移实践指南](https://developers.openai.com/cookbook/examples/agents_sdk/sandboxed-code-migration/sandboxed_code_migration_agent)Agentes SDK 参考
- [Google App Engine Py2 到 Py3 迁移器](https://cloud.google.com/appengine): outro tipo de migração
- [libcst](https://github.com/Instagram/LibCST)Python 确定性底层
- [Daytona 沙箱](https://daytona.io): cada minuto
