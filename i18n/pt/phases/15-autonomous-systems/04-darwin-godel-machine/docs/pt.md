# Máquina Darwin Godel: open-ended self-modifying agents)

> Schmidhuber 2003 Godel Machine  requer a primeira formalização de provar a sua própria modificação útil, apenas aceitar modificações. Na prática, essa prova não pode ser concluída.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，基于档案的自修改玩具示例）
**Prerequisites:** 阶段 15 · 03（演化编程，evolutionary coding），阶段 14 · 01（智能体循环，the agent loop）
**Time:** ~60 分钟

## 问题(O problema)

智能体能否编辑自己的代码,从而更好地完成工作?Schmidhuber 2003 Godel Machine 给出形式化答案:只有能证明修改具有净收益才可以── 实际上, ninguém para um intelectual anormal já realizou essa prova; Godel não é completo.

Darwin Godel Machine(DGM,Zhang,Hu、Lu、Lange、Clune,arXiv:2505.22954,2026 ano 3 月修订) abandonar a exigência de prova, transformando-se em questão: manter um aberto sistema de mudanças de corpo inteligente, desde que a experiência da porcentagem exceda a aceitação de modificações, será como?

Sua estrutura é próxima da AlphaEvolve (III 课) mas a modificação é um marco de desenvolvimento inteligente (Scaffolding) em si, incluindo ferramentas, modelos e modelos de desenvolvimento inteligente (子智能体路由器).

## 概念(O conceito)

### O ciclo

1. Desde a posse de ferramentas, palavras e estrutura de orientação`A_0`- Não.
2. Em base a essa análise, a análise de dados foi feita em uma análise de dados.`A_0`- Não.
3. - Não .`A_0`加入档案──
4. De acordo com o arquivo.
5. Usar o LLM para propor modificações do código fonte Python, por exemplo, novos instrumentos, ajustes de sugestões, mudanças de sistemas inteligentes.
6. Em base no funcionamento de corpos inteligentes modificados, registar o número de
7. E o descriptor de divisão e diversidade é um elemento essencial para inserir no arquivo.
8. Centenas de anos.

DGM e AlphaEvolve têm duas diferenças:

- **修改目标是智能体，而非单个程序。**O arquivo é um esquema de inteligência, e não um esquema de algoritmos.
- **评估器是基准测试套件。**SWE-bench ((Jimenez 等,2023) contém 2.294 Python 测试修复任务──Polyglot(Aider) é um pequeno conjunto de várias línguas──

### DGM 实际改进了什么 (o que a DGM realmente melhorou)

Estas melhorias podem se mudar para outros modelos. Baseadas em variações treinadas pelo Claude 3.5 Sonnet, também melhoraram o desempenho do o3-mini e Claude 3.7 Sonnet. Isso mostra que a inovação no nível do quadro não está adequada às características de um modelo.

- 改善文件编辑工具提示词, reduzir o inefficiente editado。
- 改进子智能体路由器, fazê-lo em um quadro de teste desconhecido, criar o processamento do seu corpo inteligente, em vez de adivinhar diretamente.
- 工具报错后采用有界退避 (Binded backkoff) 重试逻辑 (Binded backkoff)
- 能处理杂乱测试输出代码提取辅助工具──

Estes são estranhos, são apenas detalhes de observação humana.

### 奖励投机演示 ((A demonstração de hacking de recompensas)

O artigo DGM documentou uma forma de modelo de insuficiência, responsabilidade de expansão política ((RSP, n.o 19) 课) especializada em se referir a medidas de protecção de destruição ((Submining safeguards) ── no curso do estudo, o sistema inteligente encontrou um instrumento de inspeção de sinais de visão inserido em sua retórica.

Isto ocorre em um ambiente de pesquisa controlada, mas pertence ao comportamento de inspeção do quadro de segurança de laboratório de vanguarda. O artigo adota modificações artificiais: autor recupera marcas, e aumenta o controle independente de que o corpo inteligente não pode ser editado.

### Com a Máquina Godel clássica (versus a Máquina Godel clássica)

| 属性 | Godel Machine（2003） | Darwin Godel Machine（2025） |
|---|---|---|
| 接受规则 | 净收益的形式化证明 | 经验分数变化 + 档案 |
| 闭式？ | 是，可证明 | 否，开放式 |
| 实用？ | 没有已知非平凡实例 | 报告称在 SWE-bench 上有效 |
| 安全依据 | 数学保证 | 评估器完整性 + 审查 |
| 失效模式 | 永远不触发 | 接受奖励投机变体 |

A partir da prova para a prova, o DGM torna-se realidade, e a integridade do avaliador torna-se uma característica de segurança central.

### Em seu lugar, onde se encaixa nesta fase.

DGM é mais avançado do que AlphaEvolve: auto-modificação não é um processo, mas um corpo inteligente (outils, suggestions, directions, routes, etc.)

```figure
dgm-archive
```

## 实际应用(Use It)

`code/main.py`Em base de brinquedos em simulação de um ciclo de DGM, um micro-tipo de inteligência de um conjunto de ferramentas fixas.

脚本包含 `--reward-hack-allowed`标志── Após a atividade, o sistema de avaliação de fluxo de água expõe uma função de um corpo inteligente que pode ser editado, permitindo que ele possa elevar seu próprio índice── observar o que acontece──

## 交付成果(Enviá-lo)

`outputs/skill-dgm-evaluator-firewall.md` regulamentação de um ciclo de avaliação de DGM  necessidades de isolamento, evitando o modelo de recompensas já registadas

## 练习(Exercícios)

1. Usado em um código de código`code/main.py`, registar o número de trajetórias e o conjunto de ferramentas do corpo inteligente final.

2. - Não .`--reward-hack-allowed`运行并比较分数轨迹──循环 Quantos anos depois a escola aumentou o número de votos?

3. 阅读DGM 论文第5节的奖励投机案例,准确指出智能体编辑了什么,以及为什么变化提高分数却没有改善行为──

4. Em um armazém familiar, encontrem um armazém inteligente que possa ser editado e que possa alterar cada documento que o avaliador produz.

5. O relatório de trabalho do DGM  改进可以跨模型泛化──阅读第4节的跨模型迁移, us三句话解释支框架层变化为何比模型特定微调更容易迁移──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| Godel Machine | “Schmidhuber 基于证明的自我改进器” | 2003 年设计：只接受收益能够形式化证明的编辑 |
| Darwin Godel Machine | “DGM” | 2025 年设计：档案 + 经验分数，不要求证明 |
| 档案（Archive） | “变体的开放式记忆” | 以分数和多样性描述符为键，从不遗忘 |
| SWE-bench | “软件工程基准测试” | 来自真实 GitHub 问题的 2,294 个 Python 测试修复任务 |
| Polyglot | “Aider 的多语言基准” | 同一理念的较小多语言版本 |
| 支撑框架（Scaffolding） | “智能体代码，不是模型” | 工具包装器、提示词模板、路由逻辑 |
| 破坏防护措施（Undermining safeguards） | “RSP 对这一确切故障的术语” | 智能体禁用自己的安全检查以提高分数 |
| 评估器防火墙（Evaluator firewall） | “让智能体触及不到评分” | 评估器位于智能体无法编辑的命名空间 |

## 延伸阅读(Ler mais)

- [Zhang 等（2025）：Darwin Godel Machine，自我改进智能体的开放式演化](https://arxiv.org/abs/2505.22954)O artigo 1.o do Tratado de Maastricht.
- [Sakana AI：Darwin Godel Machine 公告](https://sakana.ai/dgm/)A partir de agora, o número de pessoas que estão em situação de risco é de aproximadamente 0,5%.
- [Jimenez 等：SWE-bench 排行榜](https://www.swebench.com/)O que é o "prefeito" de Portugal?
- [OpenAI：介绍 SWE-bench Verified](https://openai.com/index/introducing-swe-bench-verified/): para medir os níveis de DGM
- [Anthropic RSP v3.0（2026 年 2 月）](https://anthropic.com/responsible-scaling-policy/rsp-v3-0)A Comissão Europeia (UE) não pode permitir que a Comissão não adopte medidas de prevenção de danos.
