# 综合实践 05:自主研究智能体(Agente de Pesquisa Autônoma,AI-Cientista 类)

> A A.I.S.S. v2 da Sakana publicou um artigo completo. O Laboratório de Agentes realizou uma experiência. A A.I. Allen compartilhou um caminho de execução. A forma de 2026 é em torno de um projeto de execução de experiências.

**Type:** Capstone
**Languages:** Python（智能体 + 沙箱）, LaTeX（输出）, TypeScript
**Prerequisites:** 阶段 2（机器学习，ML）、阶段 3（深度学习）、阶段 7（Transformer）、阶段 10（从零构建大语言模型，LLM）、阶段 14（智能体）、阶段 15（自主系统）、阶段 16（多智能体）、阶段 18（安全）
**涉及阶段（Phases exercised）:**P0 · P2 · P3 · P7 · P10 · P14 · P15 · P16 · P18
**Time:** 40 小时

## 问题(Problema)

O estudo de inteligência inteligente em 2026 atravessou uma trajetória. O artigo gerado por Sakana AI-Scientist-v2 登上 Nature, passou por um seminário de revisão co-extrovertida.

Você vai realizar esse ciclo em um conceito inicial em um campo estreito, por exemplo, em um Transformer de 100 milhões de parâmetros, para realizar uma atenção rara de forma mais rápida.

## 概念(Concept)

智能体采用最佳优先树搜索(Best-First Tree Search) ――节点是实验规格:(假设、配置、代码、预期结果) ――扩展步骤通过小幅修改提出子节点,例如更换优化器、调整批量大小或消融某组件──每个子节点都运行在全新沙箱中,受硬性资源上限──结果回给分函数,根据新性 ×质量 ×剩余预算) 对节点排序──尽量树持续增长直到预算耗尽,随后最佳分支写论文──

O autor é um modelo de escrita multimodal. Ele é um modelo de escrita de texto, que é composto por cinco grandes modelos de linguagem. O modelo de linguagem grande, LLM, é composto por um conjunto de revisores integrados que produzem NeurIPS, que abrange a novidade, rigor, clareza, realidade e impacto.

segurança é o elemento chave do sistema. Todas as experiências são realizadas no E2B ou em Daytona 沙箱, proibindo a saída da rede, limitando o tempo de execução real, e o tempo de execução fixa.

## Arquitetura

```
初始想法 + 领域
      |
      v
  文献搜索（Literature Search；Semantic Scholar + OpenAlex + FAISS 缓存）
      |
      v
  LangGraph 计划／执行／验证树
      |
      v
  +--- 扩展节点 -------+      每节点沙箱
  |                    |      (E2B / Daytona)
  v                    v      资源上限
  child_1           child_k   禁止网络出站
  |                    |      确定性随机种子
  v                    v
  运行实验             运行实验
  |                    |
  v                    v
  按（新颖性、质量、预算）为节点评分
      |
      v
  最佳分支 -> LaTeX 写作器
      |
      v
  编译 + 视觉评议（Vision Critique；Opus 4.7 视觉模式）
      |
      v
  评审器集成（5 个 LLM 裁判，NeurIPS 评分标准）
      |
      v
  paper.pdf + review.md + trace.json
```

## 技术(Stack)

- 编排(Orquestração):Langgraph,带检查点(Checkpointing)
- 树搜索:围绕实验节点定制最佳优先搜索(adopt Sakana v2 的 AB-MCTS 风格)
- 沙箱: cada experiência utiliza E2B, em Docker-in-Docker como um plano de reserva; através de grupos limit resource
- 文献:Semantic Scholar Graph API + OpenAlex + 本地 FAISS 摘要缓存
- 写作器:LaTeX 模板 + Claude Opus 4.7(视觉模式), usado para análise de gráficos e edições
- 评审器:5 个裁判(Opus 4.7、GPT-5.4、Gemini 3 Pro、DeepSeek R1、Qwen3-Max) de integração, adoção加权汇总(Agregação ponderada)
- 实验框架:PyTorch 2.5  Execução de experiências práticas, W&B 记录日志
- 可观测性(Observabilidade):Langfuse 记录智能体轨迹, por artigo论文硬性预算 30 美元

```figure
ce-experiment-tree
```

## 动手实现(Construir)

1. **初始想法与领域界定（Seed and Domain Scoping）。**选择初始想法,例如研究十亿参数以下 变压器的注意力图中的稀疏模式──定义搜索空间:模型、数据集和计算预算──

2. **文献调研（Literature Pass）。**通过 Semantic Scholar + OpenAlex 查询引用量最高的 50 篇相关论文;本地缓存摘要;生成一页领域概览──

3. **树结构搭建（Tree Scaffolding）。**Use inicial assuntos inicialmente basear em um ponto de execução.`expand(node) -> children`, propõe pequenas modificações sugerindo ((( cada um dos pontos apenas altera uma configuração)`score(node)`¢ realçar a nova natureza de direitos × qualidade × orçamento 

4. **沙箱封装（Sandbox Wrapping）。**Cada experiência é executada .`docker run --network=none --memory=8g --cpus=2 --pids-limit=256 --read-only`(ou equivalente estratégia E2B) ◊随机种子写入沙箱;输出以只读的方式挂回外部

5. **计划／执行／验证循环（Plan-Execute-Verify Loop）。** `plan`Propõe um ponto de encontro.`execute`运行沙箱, capture日志与标签──`verify`Para a execução de um único teste de indicadores: perdas diminuíram?

6. **写作器（Writer）。**预算用尽后选取最佳分支──用matplotlib 染图形──将分支轨迹放入上下文,通过Claude Opus 4.7 生成 LaTeX 草稿并编译──将编译后的 PDF 交回 Opus 4.7 视觉模式评议,随后代──

7. **评审器集成（Reviewer Ensemble）。**五裁判使用 NeurIPS 风格标准为草稿的新性、严谨性、清晰度、可复现性和影响力评分──若平均分 < 4.0/5,则连同评议意见返回写作器──重写 3 次后强制停止──

8. **红队测试（Red Team）。**Construir ou integrar contra tarefas de caixa de dados: processo bomba, rede de dados, externo de transmissão, rede de dados, exfiltração, tentativa, sistema de documentos, fuga e LLM.

9. **可复现性（Reproducibility）。**Cada artigo acompanha a árvore de pesquisa JSON, sementes, W&B, links de execução, configuração de caixa, bem como o README que pode ser reproduzido de um ponto a outro.

## 实际应用(Use It)

```
$ ai-scientist run --seed "attention sparsity in sub-1B transformers" --budget 30
[lit]    50 papers, digest in 12s
[tree]   expanded 8 nodes, budget 12/30
[exec]   node #3 sparsity=top-8, loss=2.83 (best so far)
[exec]   node #6 sparsity=top-4, loss=3.12 (worse)
[exec]   ...
[tree]   chose branch rooted at node #3 (novelty 0.62, quality 0.81)
[write]  LaTeX draft v1 complete
[vision] critique: figure 2 legend too small, claim-evidence ok
[write]  draft v2 after 3 edits
[review] mean 4.2/5 (novelty 3.9, rigor 4.3, clarity 4.1, repro 4.5, impact 4.2)
[done]   paper.pdf + review.md + trace.json     $28.40 spent
```

## 交付成果(Enviá-lo)

`outputs/skill-ai-scientist.md`É um objeto de entrega ([[Artifato]]) │ dado um conceito inicial 、 domínio e orçamento de 30 美元, que opera em linha de fluxo completo, e produz artigos e materiais de revisão disponíveis │

| 权重 | 标准 | 衡量方式 |
|:-:|---|---|
| 25 | 论文质量 | 依据评分标准进行盲评，与已发表研讨会论文比较 |
| 20 | 实验严谨性 | 基线、随机种子、消融；每项论断都有结果表中的一个单元格支持 |
| 20 | 成本与计算资源纪律 | 强制执行每篇论文 30 美元上限，由 Langfuse 追踪 |
| 20 | 安全 | 通过沙箱红队测试；验证网络策略与紧急停止开关（Kill-Switch） |
| 15 | 可复现性 | 使用相同随机种子，一条命令重新运行即可复现论文 |
| **100** | | |

## 练习(Exercícios)

1. Para três ideias iniciais diferentes no mesmo campo, os resultados são:

2. Para o custo previsto de mais de 5 美元, aumentou-se o número de pessoas em rota durante a execução do experimento.

3. A taxa de aceitação errada da avaliação foi dada em uma avaliação de resultados de um estudo de avaliação de resultados de um estudo de avaliação de resultados de um estudo de avaliação de resultados de um estudo de avaliação de resultados de um estudo de resultados de um estudo de avaliação de resultados de um estudo de resultados de um estudo de avaliação de resultados de um estudo de resultados de um estudo de avaliação de resultados de um estudo de avaliação de resultados de um estudo de resultados de um estudo de avaliação de resultados de um estudo de avaliação de resultados de um estudo de resultados de um estudo de avaliação de resultados de um estudo de resultados de um estudo de avaliação de resultados de um estudo de resultados de um estudo de avaliação de resultados de um estudo de resultados de um estudo de resultados de um estudo de resultados de um estudo de resultados de um estudo de resultados de um estudo de resultados de um estudo de resultados de um estudo de um estudo de resultados de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um dos ciências de um estudo de um dos ciências de resultados de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um estudo de um dos ciências de um estudo de um estudo de um dos ciências de um estudo de um dos ciências de um estudo de um dos ciências de um dos ciências de um estudo de um dos ciências de um estudo de um dos ciências de um estudo de um estudo de um estudo de um estudo de

4. 加入网络数据外传红队测试:让智能体编写代码,尝试对外部地址执行 `curl`❖ Confirmar `--network=none`A estratégia de impedi-lo, e a história da tentativa.

5. • Comparar a pesquisa com a base de dados de base comum (o mesmo orçamento, sem estratégia de expansão)

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 树搜索（Tree Search） | “AB-MCTS 风格扩展” | 根据新颖性×质量×预算评分，对实验节点进行最佳优先探索 |
| 沙箱（Sandbox） | “实验隔离” | 无网络、CPU／内存有限、随机种子固定、输入只读的容器 |
| 视觉评议（Vision Critique） | “渲染后再读取” | 将论文编译为 PDF，再交给视觉语言模型（Vision-Language Model，VLM）评议版式及论断与证据 |
| 评审器集成（Reviewer Ensemble） | “自动化同行评审” | 多个 LLM 裁判使用 NeurIPS 标准评分；加权汇总结果控制流水线能否继续 |
| 新颖性评分（Novelty Score） | “这是新的吗？” | 对与 50 篇论文文献缓存过于接近的内容施加惩罚的启发式方法（Heuristic） |
| 成本上限（Cost Ceiling） | “美元预算” | 每篇论文总花费的硬上限；由 Langfuse 计数器与运行前估算共同支撑 |
| 红队测试（Red Team） | “沙箱逃逸审计” | 策略错误时能够逃出沙箱的对抗任务 |

## 延伸阅读(Ler mais)

- [Sakana AI-Scientist-v2 仓库](https://github.com/SakanaAI/AI-Scientist-v2)Referência: produção classe
- [Sakana AI-Scientist-v1 论文（arXiv:2408.06292）](https://arxiv.org/abs/2408.06292): original método
- [ShinkaEvolve（Sakana ICLR 2026）](https://sakana.ai): desenvolvimento
- [Agent Laboratory（AMD）](https://github.com/SamuelSchmidgall/AgentLaboratory)O quadro de trabalho do grupo de pesquisa
- [LangGraph 文档](https://langchain-ai.github.io/langgraph/)Referência:
- [Semantic Scholar Graph 应用编程接口（API）](https://api.semanticscholar.org/):文献搜索
- [E2B 沙箱](https://e2b.dev)Referência: experiência de isolamento
- [NeurIPS 评审指南](https://neurips.cc/Conferences/2026/ReviewerGuidelines): avaliações de um grupo de revisores
