# 生成式智能体与涌现模拟 (Agentes geracionais e simulação emergente)

> Parque 等 2023 anos (UIST '23, arXiv:2304.03442) Usou três partes de arquitetura construção 25 智能体沙箱 **Smallville**- Não .**记忆流（Memory stream）**É um livro de literatura natural.**反思（Reflection）**É um corpo inteligente com um alto nível de memória.**计划（Plan）**Antes de organizar o dia, o comportamento foi re-desclassificado. O resultado é a surgência de festas de namoro: apenas um corpo inteligente que pretende organizar festas de namoro. O objetivo inicial é deixar de organizar o guião, convidar a divulgação, coordinar o dia, e a reunião acabará por acontecer. O resto dos 24 organismos inteligentes mostram que o comportamento de confiança requer três pessoas.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）, Phase 16 · 13 共享记忆（Shared Memory）
**Time:** ~75 分钟

## 问题(Problema)

A maioria dos sistemas inteligentes são um grupo de escrituração rigorosa: planejador, codificador, revisor, revisor. Ele se adapta a tarefas definidas, mas não consegue capturar os sistemas inteligentes com memória, prioridade, comportamento não-escriturado que surge no mundo aberto.

Smallville 架构是这一方向的基准. Até 2023, o melhor modelo também era apenas um seguidor de guião de baixo nível; depois, tornou-se um modelo de modelo de design de design inteligente em aberto.

## 概念(Concept)

### Os três componentes)

**记忆流（Memory stream）。**观察、行动、反思、计划的仅额外日志──每条含时间、类型、自然语言描述及派生元数据:**近因性（Recency）**- Não.**重要性（Importance）**(智能体自评 1-10)**相关性（Relevance）**(Com a similaridade do que se faz com o inquérito)

```
[2026-02-14 09:12:03] observation: Isabella Rodriguez 问我是否喜欢爵士乐
[2026-02-14 09:14:22] reflection:   我喜欢长时间谈论音乐
[2026-02-14 10:05:00] plan:         今晚参加 Isabella 的情人节派对
```

检索结合三项分数:`score = w_recency * e^(-decay * age) + w_importance * importance + w_relevance * cos_sim`◊  条进入当前提示词──

**反思（Reflection）。**定期(每 N 条记忆或重要事件时) da memória recente gera alta阶段综合──反思写回流, como outras memórias, como se pode pesquisar, de forma a formar理解, isto é, a crença de longo prazo da estrutura──

**计划（Plan）。**Previamente, o plano de trabalho foi alterado, mas não foi possível alterar o plano.

### 三者为何都重要:消融(Por que as três coisas importam, ablação)

Parque 等分别 move observations、反思、 plan de fazer desmoldamento, cada vez todos reduzem a credibilidade do comportamento:

- Não há**观察**, errão sobre o seguinte, baseado em o passado convicção de acção.
- Não há**反思**Não podemos formar uma fé de alto nível,
- Não há**计划**, comportamento se transforma em ruído reactivo, objetivo

Três pessoas estão prontas para a maior credibilidade do avaliador humano; eliminar qualquer uma das cidades produzirá uma degradação.

### 情人节涌现 (A emergência do Dia dos Namorados)

给伊莎贝拉罗德里格斯 初始目标:2月14日下午5点在霍布斯咖啡馆 举办情人节聚会──剩余24个没有这个目标──在模拟几天内:

1. Isabella planeja convidar outras pessoas.
2. Cada um convidou para entrar no vizinho de memória e tornar-se observador.
3. A vizinha pensa que Isabella está a organizar uma reunião.
4. 邻居计划加入2月14日 participar em reunião──
5. O vizinho diz ao outro vizinho, convida sem necessidade de coordenação e disseminação do centro.
6. 2 月 14 日下午 5 点, vários seres inteligentes se reuniram no Hobbs Cafe.

É a emergência de um significado técnico: o comportamento de uma reunião de nível sistêmico vem de um intercâmbio local de convite bilateral e de planejamento pessoal, sem um organizador central.

### 已记录故障 (Os modos de falha documentados)

Park等明确记录:

- **空间规范错误（Spatial norm errors）。** entrar em lojas fechadas  simultaneamente usar um único sanitário  em não-refeições  não pode ser apenas o modelo de um ambiente que supor as normas sociais físicas
- **记忆溢出。**Processo de recuperação de dados e de informação sobre o uso de dados e informações sobre o uso de dados e informações sobre o uso de dados e informações sobre o uso de dados e informações sobre o uso de dados e informações sobre o uso de dados e informações sobre o uso de dados e informações sobre o uso de dados e informações sobre os dados e informações sobre os dados.
- **反思幻觉。**O pensamento pode ser construído em um fluxo de memória.

Estes problemas relacionados à produção, qualquer modelo de 2026 está ligado a esses problemas.

### 三组件实现规则(Regulamentações de implementação de três componentes)

1. **记忆仅追加。**从不修改条目,纠正为新条目──
2. **重要性评分便宜。**写入时调用 LLM 评 1-10 分,缓存结果──
3. **检索排序，不硬过滤。**综合分前 k 条, não preciso de perder o que está escrito.
4. **定期反思。**Não tratam a importância da memória e exceder o valor (como 150)
5. **计划可修改。**Novo observador e conflito de planejamento, apenas reproduzido como parte afetada, não reescreve o plano inteiro.

### Agentes geracionais além de Smallville)

20242026 后续文献扩展架构:

- **政策/市场研究的多智能体社会模拟。**Smallville 式群体模拟用户对功能的反应,比A/B 测试快,但准确性有争议──
- **游戏 NPC AI。**Utilize Smallville 智能体  RPG 产生涌现剧情而不是脚本任务──
- **生成式智能体评估基准。**Indicadores de tarefa de precisão de taxa de transformação em credibilidade + longo tempo de comportamento de coerência.

A estrutura é referência. • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • • •

### Sobre o significado do projeto multi-inteligente (por que isso importa para a engenharia multi-agente)

A estrutura já está em aberto modelo de repetição, a credibilidade do pequeno LLM está bem bem, mas não de repente, diminuição.**涌现社会行为**O sistema de produção adotou esta estrutura, necessária**严格任务执行**de sistemas de adoção de este estágio anterior de supervisor/角色/原语模式──

```figure
a5-memory-reflection
```

## 动手实现(Construir)

`code/main.py`Usar Python e script para implementar três componentes, não tem LLM real, abreviado

- `MemoryStream`: apenas adicional日志, por proximidade/importância/relatividade
- `reflect(stream)`A recém-descoberta foi a primeira vez que o grupo de trabalho foi formado em uma área de pesquisa.
- `plan(agent_state)`Baseado em crenças atuais, o dia-a-dia e o horário de planejamento.
- 场景:5 个智能体,智能体 1 初始目标下午5 点办聚会──模拟时间步进进,邀请传播、智能体聚集──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期逐时间步轨迹──最后至少5 个中3 个把聚会写入计划,并到聚会地点聚集──单个初始目标无需编排者即产生协调到达──

## 实际应用(Use It)

`outputs/skill-simulation-designer.md`设计生成式模拟: número de seres inteligentes, modo de memória, ritmo de reflexão, plano, tempo de planejamento, índice de avaliação.

## 交付成果(Enviá-lo)

Regras de produção:

- **记忆就是数据库。**规模化用真实存储 (true storage) 向量数据库、Postgres),内存标准库 (内存标准库) 
- **记录检索轨迹。**Cada registro de ação impulsiona a sua memória anterior, é a capacidade de调试.
- **为各智能体设词元预算。**Cada passo de tempo de pesquisa + reflexo + planejamento para$O(k)$Próximo LLM 调用──N 智能体 × T 时间步 × 每步调用数可远超预算──
- **定期压缩记忆。**Para baixo importância, a estratégia de retenção é a decisão de design, não os detalhes.
- 显式**检测空间/社会规范违规**, arquitetura não aprender estas regras.

## 练习(Exercícios)

1. 运行 `code/main.py`Confirmar pelo menos 3 reuniões... aumentar para 10, ainda há?
2. 移除反思步骤, comportamentuais?对应Park 2023 消融发现──
3. Introdução à competição Objectivo 5h da tarde Klaus 想作研究報告, inteligência física ou um objetivo dominante?
4. 增加空间约束:Hobbs Cafe 最多容纳 4 个.
5. 阅读 Park等(arXiv:2304.03442) 第 6 节涌现实验,找一个缩小版无法复现的行为,需要增强哪组件?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 记忆流（Memory stream） | “智能体日记” | 观察、行动、反思、计划的仅追加日志。 |
| 近因性（Recency） | “记忆多新” | 按时间指数衰减评分。 |
| 重要性（Importance） | “多在意” | 写入时自评 1-10 并缓存。 |
| 相关性（Relevance） | “与当前查询多相关” | 基于嵌入的余弦相似度。 |
| 反思（Reflection） | “高阶信念” | 近期记忆的综合，重新作为记忆摄入。 |
| 计划（Plan） | “日/小时/行动分解” | 自顶向下计划树，观察矛盾时可修订。 |
| Smallville | “Park 2023 沙箱” | 产生情人节涌现的 25 智能体模拟。 |
| 行为可信度（Believability） | “质量指标” | 人类评估行为是否像可信智能体的评分。 |

## 延伸阅读(Ler mais)

- [Park 等：生成式智能体，人类行为交互模拟（Generative Agents: Interactive Simulacra of Human Behavior）](https://arxiv.org/abs/2304.03442)Referência: arquitetura
- [UIST '23 论文页面（paper page）](https://dl.acm.org/doi/10.1145/3586183.3606763): publicar informações
- [Smallville 代码发布（code release）](https://github.com/joonspk-research/generative_agents)Python 参考实现
- [Hayes-Roth 1985：控制的黑板架构（A Blackboard Architecture for Control）](https://www.sciencedirect.com/science/article/abs/pii/0004370285900639): estruturação da memória intelectual
