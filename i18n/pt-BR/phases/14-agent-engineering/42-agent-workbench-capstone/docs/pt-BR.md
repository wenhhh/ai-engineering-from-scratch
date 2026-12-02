# 综合项目:交付可复用智能体工作台包(Capstone: Enviar um pacote de trabalho de agente reutilizável)

> Esta linha de aprendizagem é integrada num catálogo, executando-a.`cp -r`É possível copiar, fazer o corpo inteligente trabalhar de forma confiável na manhã seguinte.

**Type:** Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 · 31 至 14 · 41
**Time:** 约 75 分钟

## Objectivos de aprendizagem)

- 将七项工作台支能力 (Pareças de banco de trabalho) 打包进一个即插即用目录──
- 固定结构定义(Schema) 脚本与模板,让新仓库获得已知良好基线──
- Adicionar um guião de instalação do pacote de trabalho.
- Decidir quais os conteúdos incluídos, quais não, e, por um lado, explicar o que é baseado em:
-  demonstrar uma vez a mudança de armazenamento de auxiliares inteligentes, e acompanhar as provas de revisor reprodutivo.

## 问题(O problema)

散落在Google Doc、聊天历史和三份只记得一半的脚本里的工作台,每季都重建──解决方案是版本化工作台包: um que contém capacidades de apoio, estrutura definida, esquema, script e armazém ou catálogo de um único comando instalador──

Quando terminar esta aula, o disco vai estar no ar.`outputs/agent-workbench-pack/`, e colocá-lo em qualquer armazém de destino .`bin/install.sh`- Não.

## 概念(O conceito)

```mermaid
flowchart TD
  Pack[agent-workbench-pack/] --> Docs[AGENTS.md + docs/]
  Pack --> Schemas[schemas/]
  Pack --> Scripts[scripts/]
  Pack --> Bin[bin/install.sh]
  Bin --> Repo[目标仓库]
  Repo --> Surfaces[七项工作台支撑能力（Workbench Surfaces）全部接通]
```

### O layout do pacote)

```
outputs/agent-workbench-pack/
├── AGENTS.md
├── docs/
│   ├── agent-rules.md
│   ├── reliability-policy.md
│   ├── handoff-protocol.md
│   └── reviewer-rubric.md
├── schemas/
│   ├── agent_state.schema.json
│   ├── task_board.schema.json
│   └── scope_contract.schema.json
├── scripts/
│   ├── init_agent.py
│   ├── run_with_feedback.py
│   ├── verify_agent.py
│   └── generate_handoff.py
├── bin/
│   └── install.sh
└── README.md
```

### 纳入与排除(O que fica dentro, o que fica fora)

纳入:

- 支能力的结构定义 (Schema) 它们就是契约──
- Os quatro guiões acima são executados.
- Quatro documentos: são regras e critérios de avaliação:

 excluir:

- 项目专属任务──任务属于目标仓库看板, não pertence ao trabalho台包──
- 厂商 SDK 调用──工作台包不依赖框架──
- Introdução à informação: o pacote é colocado ao lado do material de entrada existente da equipa, e não inserido nela.

### Anúncio de instalação

Um breve .`bin/install.sh`(ou `bin/install.py`):

1. Não há nada .`--force`时拒绝覆盖已有工作台包──
2. Vai enviar o pacote para o armazém-alvo.
3. Se existirem`.github/workflows/`- Não, não.
4. 打印后续步骤:填写看板、设置验收命令、运行初始化脚本──

### 版本管理(Versionando)

- Não .`VERSION`文件──需要迁移的结构定义升级与脚本变更升升级主版本; 仅文档变更升级补丁版本──目标仓库的 文件──需要迁移的结构定义升级与脚本变更升级主版本; 仅文档变更升级补丁版本──目标仓库的 文件──需要迁移的结构定义升级与脚本变更升级主版本; 仅文档变更升级补丁版本──目标仓库的 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件── 文件`agent_state.json`记录初始化时使用的包版本──

```figure
wb-pack-install
```

## 动手实现(Construir)

`code/main.py`Em curso junto ao conjunto`outputs/agent-workbench-pack/`, definindo a estrutura do curso de primeira linha, o script e o arquivo pre-edito como o conteúdo inicial.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

脚本复制各种支能力所需文件并固定其版本,写入 README,印包目录树,并以退出码 0 退出──重跑具有等性──

## 实际生产中模式 (patrões de produção em estado selvagem)

O trabalho em geral só tem valor por meio de um processo de divisão, de atualização e de desaprovação.

**`VERSION` 是契约，不是营销。**Próxima versão: Requisitos de mudança de estado, segunda versão: Requisitos de recuperação de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio, edição de correio.`.workbench-version`; objectivo de localização de versões e de conexões `VERSION`Não coincidem.`lint_pack.py`Não quero que me faças isso.`npm`- Não.`Cargo`和 `pyproject.toml`经受十年变化的方式; os seres inteligentes não mudaram estas regras.

**跨工具分发采用单一来源（Single Source）。**Não, não.`nx ai-setup`De uma única configuração gerada`AGENTS.md`- Não.`CLAUDE.md`- Não.`.cursor/rules/`- Não.`.github/copilot-instructions.md`和 MCP 服务器──包也应如此;安装器生成符链接(`ln -s AGENTS.md CLAUDE.md`), fazer um único facto fonte de distribuição para todos os programas inteligentes.

**`uninstall.sh` 遇到不可忽略状态时拒绝执行。**卸载不得删除用户的 `agent_state.json`- Não.`task_board.json`Ou `outputs/` descarregador de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento de armazenamento`AGENTS.md`(código de uso)`--keep-agents-md`Conservar); se o documento de estado tiver qualquer alteração não submetida, ele recusa continuar.

**技能作为可发布产物（Skill-as-publishable），采用 SkillKit 风格分发。**工作台包以 SkillKit 技能发布:`skillkit install agent-workbench-pack`De uma única fonte de instalação para 32 tipos de inteligência artificial. O armazém de embalagens é a fonte de fato, o SkillKit é o caminho de distribuição.

## 实际应用(Use It)

包的三种交付形式:

- **放入仓库的目录。** `cp -r outputs/agent-workbench-pack /path/to/repo`- Não.
- **公开模板仓库。**Por meio de um processo de determinação.`VERSION`- Não.
- **SkillKit 技能。**接入智能体产品, use um comando de instalação.

O pacote é uma preparação, cada vez que a instalação é uma peça feita de acordo com a preparação.

## 交付成果(Enviá-lo)

`outputs/skill-workbench-pack.md`O pacote de configuração de projetos é baseado em regras definidas pela equipe, fazendo com que o alcance do modelo de distribuição seja adequado ao armazém, e aumentando o nível de especialização de um campo para os critérios de avaliação.

## 练习(Exercícios)

1. Decidir qual dos cinco documentos elegíveis valha a pena ser incluído no pacote de normas, e explicar a sua base.
2. Usar Python Re-escrever instalação`--dry-run`❖ Comparar com a experiência de uso de bash。
3. 添加 `bin/uninstall.sh`, segurança de transferência de trabalho; se o documento de estado tiver um histórico indispensável, então recusa a execução.
4. 添加 `lint_pack.py`,包与 `VERSION`Não coincide quando falha.
5. 编写从手工工作台迁移到该包的操作手册── que ordem de operação pode minimizar o tempo de parada?

## 职业实践:证明一次仓库变更(Practica de carreira: Prove One Repository Change)

打包演示只证明组装脚本能够运行并生成文件,不证明你的智能体能能完成新任务; não prova que o teste gerado possa provar a tarefa, nem que o sistema já implantado possa funcionar normalmente.

Em seu próprio armazém, você pode escolher uma pequena tarefa real, usando um sistema inteligente programado com acesso autorizado para concluir. Uma tarefa de reparação de falhas, uma função com limites ou um sistema de operação pode ser melhorada; ao mesmo tempo, a instalação de vários sistemas inteligentes não é exigida neste exercício.

Em um ensaio de embalagem, você pode fazer um trabalho em um único período.`learning-artifacts/`No presente, conserve como material de referência os modelos e ferramentas assinados no armazém.

### 1. 界定任务并选择自主度 ((1. Enfrente a tarefa e escolha a autonomia)

Utilize o quadro de missão da Secção 43 e o plano de evidências da Secção 44.

 escolher um modelo de trabalho: orientado a avançar de forma gradual 带检查点的实现, ou a operar de forma autónoma com limites  explicar a incerteza da tarefa  por que a gravidade e a reversão das consequências da tarefa suportam essa escolha  O ponto de inspeção necessário para uma pequena construção local geralmente é menor do que o controle de acesso de mudanças 

 Setar um orçamento de tempo pendente; se o inteligente suportar a exposição de dados de consumo, re-setar Token ou custo acima da limitação.

### 2. Preparar o menor ambiente útil)

检索相关实现代码、调用方、测试以及本地指令──记录为何每项来源应进入上下文,以及哪些现有证据能够推翻过时笔记──不要默认加载整个仓库──

Para cada expansão relacionada, é feita uma escolha clara: habilidade (skill) fornecer um processo repetivel, MCP (instrumental) fornecer capacidade de acesso, 子 (hook) executar verificações de determinação, plugins (plugin) fazer uso de capacidade de expansão.

 recordar um plano de expansão que você decidiu recusar, que lhe trouxe custos de manutenção e/ou manutenção. Reverificar uma memória ou instrução passada; quando a prova é suportada, retirá-la ou substituí-la na sua configuração de manutenção, e depois reiniciar a inspeção de impacto, confirmando que a remoção não vai perder os limites necessários.

### 3. 捕获基线并实施(3. Capturar a linha de base e implementar)

Em revisão anterior ao funcionamento, o mais próximo exame existente, e mostrando o estado atual do comportamento solicitado, reserva de ordens, versões, resultados e posição de evidência. Funções ainda não realizadas também existem.

让智能体在契约边界内实现──维护一个干预日志,记录每次人工纠正、权限变更或计划调整的原因──委派(Delegação) 作为可选项;

### 4. 质疑并检验证据 ((4. Desafiar a evidência)

选择能够直接观察变更表面的证明方式―― Para a UI, reconstruir e verificar o caminho completo do usuário sob a largura de interface relevante; para a API, a resposta após a solicitação de verificação e a sequenciação; para o CLI, executar os comandos após a construção e aceitar o código de saída e saída―― por tarefa, a seleção de um item de verificação e explicar suas limitações――

Independentemente da realização do corpo inteligente, de acordo com o contrato de tarefa, escreve um resultado esperado. Em uma cópia de uma vez, o homem introduz um resultado de erro específico, por exemplo, deixar um valor ilegal ou perder um parágrafo de resposta obrigatório, e depois executar o mesmo teste de recepção: esse teste deve, portanto, falhar.

Se o exame ainda for aprovado, primeiro reforçar as afirmações ou observar os meios de reaproveitá-lo; depois recuperar o real real e re-cargar até o final, manter estes dois títulos de execução.

Para controlar os objetivos originais e permitir a modificação do caminho de revisão, a análise final difere, incluindo os testes posteriores à modificação.

### 5. 演练运行与恢复 (Exercícios de reanimação e recuperação)

Em um único local ou pré-publicação (environment) em que os produtos são executados em mudanças posteriores.`local`- Não.`staging`Ou `live`,并附上精确版本号或产品标识;; O exercício local só pode apoiar o trabalho local; este exercício não requer o Departamento de Produção Ambiental;;

Selecionar um sinal de falha relacionado com a tarefa, desencadear valores, observar a janela e o responsável, e explicar o processo de resposta posterior a valores superiores.

演练回滚到已知良好产品,并验证此前行为是否恢复──若涉及持久化数据,需一并纳入考量只取代二进制文件未必能逆转数据变──记录任何未能验证的恢复步骤──

### 6. 改进下次运行并交接(6. Melhorar a próxima corrida e entregá-la)

O resultado final é comparado à linha de base, incluindo o tempo consumido, os dados de quantidade de consumo disponível e o número de intervenções artificiais. Uma única missão só pode explicar a situação real da missão, não pode provar que o corpo inteligente é mais rápido ou mais confiável no geral.

 Aproveitar o método do 46o curso, vai ser uma vez observada a correção pesada para testar ∞ menores limites de competências ∞ processos de automação ou exemplos mais claros, e re-lançar os controlos afetados ∞ limpar mudanças temporárias, para a próxima reunião deixar a ramificação final ∞ mudanças de documentos ∞ residuos ∞ e a próxima ação ∞

### 人工审查评分标准(Rúbrica de revisão manual)

Por favor, o revisor verifique os documentos de prova, e pelo menos repete o que é mais fraco.`demonstrated`- Não.`needs revision`Ou `unverified`O texto de um documento de instrução e explicação de motivos não pode substituir estas observações reais apenas pelo preenchimento de formulários ou por meio de um manual de instrução.

| 维度 | 审查者应质疑的证据 |
|---|---|
| 任务与自主度 | 起始行为、有边界的目标、有依据的权限、预算以及可用的停止规则 |
| 上下文与环境 | 相关来源、有依据的工具访问权限以及经重新核查的退役决策 |
| 验证 | 真实的变更前/后行为，以及同一检查能够拒绝的刻意错误结果 |
| 审查与运行 | 经检查的 diff、独立质疑、带标签的运行时观察以及演练过的恢复过程 |
| 迭代与交接 | 一项经验证的改进、诚实的局限说明、干净的最终状态以及可复现的下一步行动 |

Em declaração de que a missão é concluída, primeiro resolve tudo.`needs revision`As informações sobre o caso são fornecidas por um banco de dados.`unverified`O conjunto de trabalhos mostra o seu poder de julgamento em tarefas de engenharia em fronteira, e não a garantia de emprego ou de emissão.

## 交付产物(Artefato enviado)

Mantém o seu trabalho de trabalho e o seu preenchimento completo.[career-agent-evidence.md](https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/phases/14-agent-engineering/42-agent-workbench-capstone/outputs/career-agent-evidence.md)O modelo irá definir o quadro de tarefas, o plano de execução, o documento de execução, o registro de revisão, a recuperação de exercícios e a comunicação, em um estudo de caso de revisão.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 工作台包（Workbench Pack） | “启动套件” | 携带全部七项支撑能力的版本化目录 |
| 安装器（Installer） | “设置脚本” | 以幂等方式安装包的 `bin/install.sh` |
| 包版本（Pack Version） | “VERSION” | 结构定义（Schema）／脚本变更提升主版本，仅文档变更提升补丁版本 |
| 即插即用包（Drop-in Pack） | “cp -r 就能用” | 第一天无需逐仓库定制即可工作 |
| 可分叉模板（Forkable Template） | “GitHub 模板” | 可通过 GitHub“使用此模板（Use this template）”克隆的公开仓库 |

## 延伸阅读(Ler mais)

- 阶段 14 · 31 até 14 · 41  包中包含的每项支能力
- [SkillKit](https://github.com/rohitg00/skillkit) Instalar esta habilidade em 32 tipos de IA 智能体
- [Nx Blog：教 AI 智能体如何在单仓库中工作（Teach Your AI Agent How to Work in a Monorepo）](https://nx.dev/blog/nx-ai-agent-skills) 面向六种工具的单一来源生成器  面向六种工具的单一来源生成器 面向六种工具的单一来源生成器 面向六种工具的单一来源生成器 面向六种工具的单一来源生成器 面向六种工具的单一来源生成器 面向六种工具的单一来源生成器 面向六种工具的单一来源生成器 面向六种工具的单一来源生成器 面向六种工具的单一来源生成器
- [agents.md：开放规格（The Open Spec）](https://agents.md/) 包的路由入口  包的路由入口  包的路由入口  包的路由入口  包的路由入口  包的路由入口  包的路由入口  包的路由入口  包的路由入口  包的路由入口  包的路由入口  包的路由入口  包的路由入口  包的路由入口  包的路由入口  包的路由入口  包的路由入口 包的路由入口  包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入口 包的路由入入入入口 包的路由入口
- [HKUDS/OpenHarness](https://github.com/HKUDS/OpenHarness)  等效工作台包的参考实现
- [Augment Code：好的 AGENTS.md 就是模型升级（A Good AGENTS.md Is a Model Upgrade）](https://www.augmentcode.com/blog/how-to-write-good-agents-dot-md-files) 包文档的质量标准
- [Anthropic：长时间运行智能体的有效执行框架（Effective Harnesses for Long-running Agents）](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents)
- [Anthropic：长时间应用开发的执行框架设计（Harness Design for Long-running Application Development）](https://www.anthropic.com/engineering/harness-design-long-running-apps)
- 阶段 14 · 30  消费包中验证关卡的评估驱动智能体发展
- 阶段 14 · 41  O pacote de melhorias
