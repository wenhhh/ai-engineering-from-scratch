# 混合记忆:向量 + 图 + KV(Memória híbrida: Vector + Graphic + KV)

> 混合记忆 (Híbrida memória)并行运行三种储存:向量用于语义相似度,键值(KV)用于快速事实查询,图用于实体关系推理,再由评分层在检索时融合结果──这是广泛使用的生产外部记忆模式;Mem0(Chhikara 等人,2025) é uma das realizações de referência──

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 07（MemGPT）、阶段 14 · 08（Letta 记忆块，Letta Blocks）
**Time:** ~75 分钟

## Objectivos de aprendizagem)

- Explicação de por que um único armazenamento, seja apenas em volume, seja apenas em KV, não é suficiente para satisfazer as necessidades de memória do corpo inteligente.
- Explicar três tipos de memória em linha, bem como os objetivos de otimização de cada tipo.
- 描述 Mem0的融合评分(Fusion scoring):相关性,重要性,近期性,以及为什么它是加权和而不是层级结构──
- Usando o padrão de implementar o sistema de memória de três armazéns,`add()`写入全部三种储存,`search()`融合結果──

## 问题(O problema)

Cada tipo de armazenamento só se adapta a uma das três categorias de consultas:

- **语义相似度（Semantic similarity）**A semana passada, discutimos quais são os problemas de deslocamento de corpos inteligentes?
- **事实查询（Fact lookup）**O número de telefone do usuário é o que?
- **关系推理（Relationship reasoning）**O que é que os clientes compartilham do mesmo corpo de contabilidade?

O 生产智能体会 emitiu esta categoria de perguntas em uma mesma sessão.`add`- Não .`search`接接后连接三者, re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re re

## 概念(O conceito)

### 三种存储并行(Três lojas em paralelo)

Mem0(arXiv:2504.19413,2025 年 4 月) executar `add(text, user_id, metadata)`时:

1. A partir do texto extraído de candidato facto, este é um passo impulsionado pelo LLM.
2. Para escrever cada fato em seu arquivo, use emplacamento (emplacamento)
3. Para escrever cada fato em KV  armazém, em (user_id, fact_type, entity)$O(1)$- Pergunta.
4. • "Correção de dados" (Correção de dados)

 Execução `search(query, user_id)`时:

1. Para armazenamento de quantidade em termos de similaridade de inserção de fios, retornar para cima-k.
2. KV 存储按从查询推导出的 (user_id, type, entity) 键返回直接命中──
3. 图库回归从查询实体可达的子图.
4. 评分层融合三者──

### 融合评分(Ponto de pontuação da fusão)

```
score = w_relevance * relevance(q, record)
      + w_importance * importance(record)
      + w_recency * recency(record)
```

- **相关性（Relevance）**:                                                                                                                                                                                                                                                               
- **重要性（Importance）**O que é mais importante é que o nome, a identidade, a política, sejam:
- **近期性（Recency）**A redução do índice é feita de acordo com o tempo de inscrição ou leitura anterior.

权重按产品调整──聊天智能体提高 `w_recency`, 合规智能体提高 `w_importance`,检索智能体提高 `w_relevance`- Não.

### Memorandum de acordo com o calendário

Mem0g 增加冲突检测器──新事实与已有边缘矛盾时,已有边缘被标记为无效,但不删除──时态查询,例如用户三月份居住在哪个城市?,遍历指定时间有效的子图──

É o comportamento de classe de conformidade promovido pelo Letta 失效处理模式.

### 基准测试数字(Números de referência)

Mem0 论文报告了以下结果(2025):

- **LoCoMo**(长对话记忆): 91.6
- **LongMemEval**(长时程情景记忆): 93.4
- **BEAM 1M**(1M 词元记忆基准): 64,1

Para a base de dados, incluindo o total de 128k LLM, o plano de fluxo de armazenamento de massa, o plano de KV, está em segundo lugar 10 talvez.

### 作用域分类(Taxonomia do escopo)

Mem0 按作用域划分记忆:

- **用户记忆（User memory）**A transição entre os Estados-Membros`user_id`É o que eu quero.
- **会话记忆（Session memory）**A existência continua num único caminho.
- **智能体记忆（Agent memory）**: Estado de cada instante de inteligência.

Cada vez que você escreve, selecione um domínio de trabalho. A pesquisa pode ser feita através de um domínio de trabalho.

### Este modelo vai estar errado (onde este padrão vai mal)

- **嵌入偏移（Embedding drift）。**Antes de 100 vezes de consulta parece ser um resultado de vector de verdade, irá aumentar e diminuir com o material de linguagem.
- **KV 结构定义无序扩张（KV schema creep）。** `(user_id, type, entity)`Parece simples, mas cada equipa tem o seu próprio.`type`后就不再如此──每季审计类型集合──
- **图膨胀（Graph explosion）。**Uma máquina de extração de ruído por mensagem aumenta 50 条边――limitando por vez `add`De um lado, a sua capacidade de fazer o trabalho é de fazer o trabalho.

```figure
ae-memory-fusion
```

## 动手实现(Construir)

`code/main.py`Utilize o padrão de armazenamento para implementar três modos de armazenamento:

- `VectorStore`Em vez de inserir, é necessário que o sistema seja mais simples.
- `KVStore`- A:`(user_id, fact_type, entity)`Por isso, não me esqueça.
- `GraphStore`:带类型的边 (subjeto, relação, objeto, válido)
- `Mem0`: top层门面(Facade),提供 `add()`- Não.`search()`、 análise do domínio de avaliação e percepção de funções.
- Um exemplo completo de um diálogo de vários usuários.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出展示三条独立召回路径和融合后的顶-k---调整 `main()`顶部的评分权重,观察排序变化──

## 实际应用(Use It)

- **Mem0（Apache 2.0）**: Pode ser utilizado para produção::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::
- **Letta**O que é um dos principais aspectos da vida humana?
- **Zep**O programa de desenvolvimento de um ambiente de trabalho e de trabalho é um dos principais instrumentos de desenvolvimento de um ambiente de trabalho.
- **自定义构建（Custom builds）**O sistema de controle de peso é um sistema de controle de peso de um dispositivo de extrato, que é adaptado à necessidade de controle preciso de um extrator, como o de um dispositivo de controle de peso, ou de um sistema de controle de peso de concentração, como o de um sistema de controle de peso de voz inteligente, como o de um dispositivo de controle de peso de extrato.

## 交付成果(Enviá-lo)

`outputs/skill-hybrid-memory.md`O processo de produção de dados e de dados é o processo de produção de dados e de dados.

## 练习(Exercícios)

1. Usar modelos real embutidos para substituir a semelhança de tamanho de brinquedos, como transformadores de frases, Ollama, OpenAI embutidos.
2. 添加时态查询:`search(query, as_of=timestamp)` Retorno ao tempo ou registros válidos anteriores  Qual é o tipo de armazenamento que mais precisa ser alterado?
3. 实现冲突检测器:传入事实与图边矛盾时,使旧边失效并记录两者──使用用户居住在柏林 -> 用户居住在里斯本测试──
4. 扩展融合评分器,加入 `user_feedback`Como evitar que o corpo inteligente retorne apenas ao que já gosta?
5. 阅读 Mem0 文档(`docs.mem0.ai`O desenvolvimento da tecnologia de informação e comunicação`mem0`客户端调用, usando o mesmo 20 条测试查询比较检索质量──

## 关键术语(Condimentos-chave)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 混合记忆（Hybrid memory） | “向量加图加 KV” | 并行写入三种存储，检索时融合 |
| 事实抽取（Fact extraction） | “记忆摄入” | 用 LLM 将文本分解为 (entity, relation, fact) 元组 |
| 融合评分（Fusion scoring） | “相关性排序” | 相关性、重要性、近期性的加权和 |
| 作用域（Scope） | “记忆命名空间” | user / session / agent，决定谁能看到什么 |
| Mem0g | “记忆图” | 带时态有效性的类型化边，用于关系查询 |
| 时态失效（Temporal invalidation） | “软删除” | 将被反驳的边标记为无效，绝不删除 |
| 嵌入偏移（Embedding drift） | “检索腐化” | 向量质量随语料增长而退化，应定期重新嵌入 |

## 延伸阅读(Ler mais)

- [Chhikara 等人，Mem0（arXiv:2504.19413）](https://arxiv.org/abs/2504.19413)O que é que é o que é?
- [Mem0 文档（Docs）](https://docs.mem0.ai/platform/overview)A produção de API、SDK、托管云──
- [Packer 等人，MemGPT（arXiv:2310.08560）](https://arxiv.org/abs/2310.08560)A história é muito interessante.
- [Letta，记忆块博客（Memory Blocks）](https://www.letta.com/blog/memory-blocks)A partir de agora, o projeto é de três níveis.
