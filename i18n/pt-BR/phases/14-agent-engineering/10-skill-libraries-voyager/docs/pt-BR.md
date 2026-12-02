# 技能库与终身学习(Bibliotecas de habilidades e aprendizagem ao longo da vida,Voyager)

> Voyager(Wang 等人,TMLR 2024) vai executar código de forma a obter habilidades(Skill) ─ habilidades nomeações、可检索、可组合,并由环境反推动改进──这是Claude Agent SDK 技能、skillkit 和 2026年技能库模式的参考架构──

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 07（MemGPT）、阶段 14 · 08（Letta 记忆块，Letta Blocks）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- Exposição de três componentes da Voyager: auto-curriculum (Automatic Curriculum) 技能库 (Skill Library) 代提示 (Iterative prompting) , bem como seu papel.
- Explica por que a Voyager vai operar em espaço (Action Space) e não em comando original.
- Utilizando a base de padrões para a implementação de bases de habilidades para a registo, a pesquisa, a combinação e a falha, que conduzem à melhoria.
- A partir de 2026, a Voyager será projetada para o ano de 2026.

## 问题(O problema)

A cada reunião, com o objetivo de reconstruir todos os seus poderes, comete três erros:

1. **浪费词元（Waste tokens）。**Cada tarefa é re-introduzida a mesma ideia.
2. **丢失进展（Lose progress）。**A conversa A aprendido não pode ser transferida para a conversa B.
3. **无法完成长时程组合（Fail on long-horizon composition）。**As tarefas complexas exigem níveis de capacidade, as simples dicas não podem ser realizadas.

A resposta da Voyager é: "Via ver cada item de capacidade reutiliável como um pedaço de código de nome, armazenado na biblioteca, de acordo com a pesquisa de similaridade, com outros conjuntos de habilidades, e de acordo com a execução de melhorias".

## 概念(O conceito)

### Três componentes)

Voyager ((arXiv:2305.16291) em torno dos seguintes componentes organizações inteligentes:

1. **自动课程（Automatic curriculum）。**O que é que você quer fazer?
2. **技能库（Skill library）。**Cada habilidade é executável. Quando a tarefa é bem sucedida, adicione novas habilidades, de acordo com a comparação entre a consulta e a descrição.
3. **迭代提示机制（Iterative prompting mechanism）。**失败时,智能体接收执行错误、环境反和自我验证输出,再改进技能──

Minecraft 评估(Wang 等人,2024) mostra,相比基线, número de objetos únicos é de 3,3 vezes, obter ferramentas de pedra de velocidade de 8,5 vezes, ferramentas de ferro de 6,4 vezes, mapa explorar distância de 2,3 vezes.

### 行动空间 = 代码(espaço de ação = código)

大多数智能体输出原始命令,Voyager 输出 JavaScript 函数──一项技能如下:

```
async function craftIronPickaxe(bot) {
  await mineIron(bot, 3);
  await mineStick(bot, 2);
  await placeCraftingTable(bot);
  await craft(bot, 'iron_pickaxe');
}
```

É composto por habilidades, conforme descrito e embutidos em índice de armazenamento, o retorno é obtido pelo processo, e não por palavras de instrução.

É o que o SDK de 2026 Claude Agente tem como habilidades: nomear, fazer código-fonte, fazer com que o corpo inteligente o carregue.

### 技能检索(Descoberta de habilidades)

Faça frente a novas tarefas.

1. Para a descrição de tarefas gerar emplacamentos.
2. 查询技能库中最相似的顶级技能──
3. 检索 `craftIronPickaxe`- Não.`mineDiamond`- Não.`placeCraftingTable`E assim...
4. Usar as habilidades básicas de pesquisa para adicionar novas habilidades de lógica.

É o modo de implementação das habilidades do MCP 资源 (阶段 13) e do SDK do Agente: em conhecimento e código, e em busca de tarefas atuais.

### 代改进 (refinamento iterativo)

O ciclo de viagem:

1. 智能体编写技能──
2. 技能在环境中运行──
3. 返回三种信号之一:`success`- Não.`error`(带堆轨迹)`self-verification failure`- Não.
4. 智能体以信号为上下文重写技能──
5. Circulação até o sucesso ou alcançar o máximo número de rotas.

É o que vai ser Auto-Refino (第 05 课) aplicado à geração de código, e verificado em base ao ambiente.

### 课程与探索 (Curriculum e exploração)

Modulo de curso de Voyager baseado em capacidades de corpo inteligente e trabalhos ainda não concluídos, propondo tarefas como o estado ambiental e a lista de habilidades para os dispositivos de proposição, selecionando um pouco mais alto do que a capacidade atual, isso é a dificuldade adequada para explorar.

Para a produção de inteligentes, isso é uma operação que deve ser mantida: dado o banco de habilidades atual e um campo, quais habilidades ainda não foram cobertas?

### Este modelo vai estar errado (onde este padrão vai mal)

- **技能库腐化（Skill library rot）。**A mesma habilidade tem uma descrição diferente adicione 10 vezes.
- **组合技能偏移（Composed-skill drift）。**O padre habilidades dependentes de filhos são melhoradas.
- **检索质量（Retrieval quality）。**技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 技能库 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 能力 `category=tooling`De habilidades.

```figure
voyager-skills
```

## 动手实现(Construir)

`code/main.py`实现标准库技能库:

- `Skill`:nome, descrição, código, forma de código, versão, tags, dependências,
- `SkillLibrary`O que é que você está fazendo?
- 脚本化智能体注册三个基础技能、组合出第四、遇见失败并改进──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹展示技能库写入、检索、组合、一次执行失败, bem como v2 改进,端到端呈现波杰循环──

## 实际应用(Use It)

- **Claude Agent SDK 技能（Skills）**(Antropico):2026 Referência realizada, cada habilidade tem descrição, código e instrução, em conversa em um smartphone.
- **skillkit**(npm: skillkit): face a 32+ 个 AI 编码智能体的跨智能体技能管理──
- **自定义技能库（Custom skill libraries）**Para áreas específicas, como SQL  habilidades de dados inteligentes, infraestrutura inteligente Terraform  habilidades, Modelo de viagem também se aplica a realização em pequena escala.
- **OpenAI Agents SDK `tools`**Na forma mais simples, cada ferramenta é uma habilidade leve.

## 交付成果(Enviá-lo)

`outputs/skill-skill-library.md`Para qualquer objetivo de operação, gerar a base de habilidades Voyager, obter registro, pesquisa, gerenciamento e melhoria de versões.

## 练习(Exercícios)

1. Por`compose()`A competência A depende de B, e B também depende de A. Como será?
2. 实现每技能版本固定──父技能组合子技能 `crafting@1`时,改进为 `crafting@2`Não tenho habilidades de treinamento.
3. Usar transformadores de frases 嵌入或标准库 BM25 实现替换词元重叠检索──在含50技能的玩具库上测量 retrieval@5──
4. 添加课程智能体:给定当前技能库和领域描述,提出 5 项缺失技能──每周调用一次──
5. 阅读Antropic's Claude Agent SDK 技能文档――调整示例技能库,使其符合SDK's技能结构定义(Schema) ―― há quais alterações visíveis nas habilidades?

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 技能（Skill） | “可复用能力” | 命名代码片段 + 描述，可按相似度检索 |
| 技能库（Skill library） | “智能体的操作经验记忆” | 技能的持久存储，可搜索、可组合 |
| 课程（Curriculum） | “任务提议器” | 由当前能力差距驱动、自底向上的目标生成器 |
| 组合（Composition） | “技能 DAG” | 技能调用技能，执行时按拓扑排序 |
| 迭代改进（Iterative refinement） | “自我纠错循环” | 环境反馈、错误、自我验证被纳入下一版本 |
| 代码即行动空间（Action-space-as-code） | “程序化行动” | 输出函数而不是原始命令，以支持跨时间延展的行为 |
| 写入去重（Dedup on write） | “技能合并” | 将近似重复描述合并为一个规范技能 |

## 延伸阅读(Ler mais)

- [Wang 等人，Voyager（arXiv:2305.16291）](https://arxiv.org/abs/2305.16291)O que é um "protocol de aprendizagem"?
- [Claude Agent SDK 概览（Overview）](https://platform.claude.com/docs/en/agent-sdk/overview)O que é o que acontece com o produto?
- [Anthropic，用 Claude Agent SDK 构建智能体（Building agents with the Claude Agent SDK）](https://www.anthropic.com/engineering/building-agents-with-the-claude-agent-sdk)O que é um "tempo de vida"?
- [Madaan 等人，Self-Refine（arXiv:2303.17651）](https://arxiv.org/abs/2303.17651)O "Voyager" é um "ciclo de melhoria" de nível inferior.
