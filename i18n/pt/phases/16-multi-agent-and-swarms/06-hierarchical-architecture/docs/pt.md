# 层级架构及其故障模式 (Arquitetura Hierárquica e seu modo de falha)

> 层级结构 ( hierarquical) é um sistema de gestão de um sistema de gestão de um sistema de gestão de um sistema de gestão de um sistema de gestão de um sistema de gestão de um sistema de gestão de um sistema de gestão de um sistema de gestão de um sistema de gestão de um sistema de gestão de um sistema de gestão de um sistema de gestão de um sistema de gestão de um sistema de gestão de um sistema de gestão de um sistema de gestão de um sistema de gestão de um sistema de gestão de um sistema de gestão de um sistema de gestão de um sistema de gestão de um sistema de gestão de sistemas de gestão de sistemas de gestão de sistemas de gestão de sistemas de gestão de sistemas de gestão de sistemas de gestão de sistemas de gestão de sistemas de gestão de sistemas de gestão de sistemas de gestão de sistemas de gestão de sistemas de gestão de sistemas de gestão de sistemas de gestão de sistemas de gestão de sistemas de gestão de sistemas de gestão de sistemas de gestão de sistemas de gestão de sistemas de gestão de sistemas de gestão de sistemas de gestão de sistemas de gestão de sistemas de sistemas de gestão de sistemas de gestão de sistemas de sistemas de gestão de sistemas de sistemas de gestão de sistemas de gestão de sistemas de sistemas de gestão de sistemas de sistemas de gestão de sistemas de sistemas de gestão de sistemas de sistemas de gestão de sistemas de sistemas de sistemas de sistemas de gestão de sistemas de sistemas de sistemas de gestão de sistemas de sistemas de sistemas de sistemas de gestão de sistemas de sistemas de sistemas de sistemas de gestão de sistemas de sistemas de sistemas de sistemas de sistemas de sistemas de sistemas de sistemas de gestão de sistemas de sistemas de sistemas de sistemas de sistemas de sistemas de sistemas de sistemas de base.`Process.hierarchical`É uma versão do livro:`manager_llm`动态委派任务并验证输出──LangGraph 对应形式为 `create_supervisor(create_supervisor(...))` Quando a tarefa realmente apresenta uma estrutura organizacional, esse modelo é natural. Mas também é mais fácil de cair no ciclo de gestão: gerir o trabalho de distribuição errada do corpo inteligente  errores de produção ou não conseguir chegar a um consenso.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 05 监督者模式（Supervisor Pattern）
**Time:** ~60 分钟

## 问题(Problema)

Compreender o modelo de supervisor, a natureza irá perguntar: se o trabalhador em si mesmo é também supervisor?

O problema é que o gerente de LLM não é igual ao gerente humano. O ser humano sabe o que há de estável para os seus descendentes.

## 概念(Concept)

### 结构(A forma)

```
                 管理者
                 ┌─────┐
                 └──┬──┘
           ┌────────┴────────┐
           ▼                 ▼
       子管理者 A        子管理者 B
       ┌─────┐           ┌─────┐
       └──┬──┘           └──┬──┘
         ┌┴──┬──┐          ┌┴──┐
         ▼   ▼  ▼          ▼   ▼
       W1  W2  W3         W4  W5
```

Cada ponto interno é responsável pelo planejamento, comissão e integração, apenas o ponto executivo.

### 适用优势 ((onde brilha)

- **明确的组织映射。**Se as tarefas reais são divididas por setor, o nível de relações é evidente.
- **局部汇总（Local summarization）。**Cada filho gerente primeiro integra o grupo de resultados, depois entrega-los ao gerente de topo.

### 失效之处 (onde quebra)

2026 年复盘反复发现三种故障模式:

1. **任务分配错误（Task assignment error）。**管理者读目标时臆造分解方案,把任务交给错误子管理者──子管理者忠实执行收到的任务,错误直到顶层综合才显现,已经离人类原本可发现错误的位置远一层── já fora da posição do erro originário do ser humano.
2. **输出误解（Output misinterpretation）。**子管理者返回无法验证断言 X,顶层概括为断言 X未获确认──含义在每层漂移──
3. **共识循环（Consensus loops）。**两个子管理者意见不一;顶层要求协调;它们重新向下委派;工作者重跑;子管理者回归有点不同的答案;如此循环──CrewAI 的 `Process.hierarchical`Usando o número de passos para limitar a defesa, mas o limite em si mesmo tornou-se um superparâmetro.

### Quaisquer questões decisivas

串行 (線性流水線) ou nível: tarefa realmente tem um grupo independente, também é um processo linear de árvore? Se é o último, use 串行; se é o primeiro, use nível, mas deve ser para regras de coordenação claras pré-reserva orçamento.

### 角色框架实现 (implementação do quadro de funções)

A tripulação da`Process.hierarchical`Em especial, a empresa de gestão de empresas de gestão de empresas de gestão de empresas de gestão de empresas de gestão de empresas de gestão de empresas de gestão de empresas de gestão de empresas de gestão de empresas de gestão de empresas de gestão de empresas de gestão de empresas de gestão de empresas de gestão de empresas de gestão de empresas de gestão de empresas de gestão de empresas de gestão de empresas de gestão de empresas de empresas de gestão de empresas de empresas de gestão de empresas de empresas de gestão de empresas de empresas de gestão de empresas de empresas de gestão de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de empresas de

- 接收顶层任务,
- Dividir as tarefas para a equipa,
- 评估团队输出,
- Decidir aceitar a re-comissão ou não.

文档:https://docs.crewai.com/en/introduction（在核心概念Conceptos fundamentais 下查找层级流程 (processo hierárquico) )

### 图框架实现 (implementação do quadro gráfico)

LangGraph usando um conjunto de`create_supervisor`调用──内层监督人拥有自己的图,外层把内层图视为不透明节点──调试时比CrewAI更清晰,因为可以分别单步检查每张图;但更难表达树结构的动态重塑──

 referência:https://reference.langchain.com/python/langgraph-supervisor。

```figure
swarm-hierarchy-token
```

## 动手实现(Construir)

`code/main.py`运行一个3层结构:

- 顶层管理员:把任务拆为工程和法务分支,
- 工程子管理者: demolição para 前端和后端工作者,
- 法务子管理者: 一个工作者──

演示对比正常路径 (conformidade)**扰动路径（Perturbed path）**O que é que se passa quando o sistema financeiro é dividido em dois grupos:

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出并排展示 两条路中提出了什么要求与交付了什么──

## 实际应用(Use It)

`outputs/skill-hierarchy-fitness.md` avaliação de determinadas tarefas deve ser utilizada por nível 串行还是平监督者──输入: task description、组织结构、协调预算──输出:模式建议及需要防范的具体故障模式──

## 交付成果(Enviá-lo)

交付层级模式时:

- **树深度上限设为 2。**Três níveis permitem que a maioria dos erros seja separada do alcance de observação.
- **明确协调预算。**O gerente de nível superior deve tomar uma decisão final antes do número máximo de rotas, geralmente de 2 ⋅
- **每次综合保留来源（Provenance）。**O resumo de cada ponto deve ser citado para gerar seu ponto de saída.
- **分解漂移告警。**Cada passo do administrador de registros, descompõe o resultado, comparado com a consulta do usuário.

## 练习(Exercícios)

1. 运行 `code/main.py`, em relação ao normal e perturbador caminho. através de vários níveis de gestão de contato, o topo de nível de saída vai ficar completamente desviado do usuário problema?
2. 增加第三层(顶层 → 子层 → 子子层 → 工作者) ・・・ medida profundidade aumenta, perturbação do caminho auto-correção e frequência de ocorrência de total desvio ⋅
3. Em cada filho administrador, realiza um trabalho de um trabalhador, sempre original, recebe um problema de usuário original.
4. 阅读 CrewAI `Process.hierarchical`文档,指出一一具体防护机制 (步数限制, gerente_llm 约束), descrever o seu modelo de falência.
5. Comparar os modelos de nível de LangGraph e CrewAI. Qual é o ciclo de coordenação de inspeção de menor custo?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 层级结构（Hierarchical） | “组织结构图模式” | 监督者之上还有监督者，只有叶节点执行工作。 |
| 管理者 LLM（Manager LLM） | “老板” | 在内部节点负责分解、分配和验证的 LLM。 |
| 分解漂移（Decomposition drift） | “老板偏离了主题” | 顶层管理者的拆分不再覆盖原始问题。 |
| 协调循环（Reconciliation loop） | “无休止开会” | 子管理者有分歧，顶层重新委派，工作者重跑，循环到预算耗尽。 |
| 深度 2 上限（Depth-2 ceiling） | “别超过 2 层” | 经验防护机制：3 层及以上会摧毁可观测性。 |
| 金丝雀问题（Canary question） | “每层都有真实基准” | 始终原样接收原始查询、用于检测漂移的工作者。 |
| 来源链（Provenance chain） | “谁说了什么” | 从每次综合追溯到生成它的叶节点输出。 |

## 延伸阅读(Ler mais)

- [CrewAI 简介：Process.hierarchical（CrewAI introduction）](https://docs.crewai.com/en/introduction)Modelo de nível de ensino de Mestrado em Direito
- [LangGraph 监督者参考（LangGraph supervisor reference）](https://reference.langchain.com/python/langgraph-supervisor)Por aqui .`create_supervisor`嵌套监督者
- [Anthropic 工程：Research 系统（Research system）](https://www.anthropic.com/engineering/multi-agent-research-system)Modelo antropológico porquê querer escolher um supervisor e não um nível
- [Cemri 等：多智能体 LLM 系统为何失败（Why Do Multi-Agent LLM Systems Fail?）](https://arxiv.org/abs/2503.13657)MAST 分类法; coordão故障章节记录了分解漂移
