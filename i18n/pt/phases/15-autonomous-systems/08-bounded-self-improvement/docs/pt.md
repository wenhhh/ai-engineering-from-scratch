# Há um grupo de auto-reconhecimento (Designs for Self Improvement)

> Os estudos têm sido atribuídos a quatro mecanismos básicos do ciclo de auto-melhoria: cada edição tem que manter condições formalizadas imutáveis; ponto de integração imutável; exigir segurança, equidade, robustez, etc. Cada dimensão é satisfeita, e não apenas de observação de natureza; histórico indicador de capacidade de sugestão de interrupção de ciclo de regresso de teste. Não são provas de segurança: resultados de informação: Kolmogorov complexidade  lógica  lógica) restringem o sistema pode provar o que depois de si mesma. Eles são medidas de alívio de aumento de preço sem falhas.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，带不变条件检查的有界循环）
**Prerequisites:** 阶段 15 · 07（递归自我改进，RSI），阶段 15 · 04（DGM）
**Time:** ~60 分钟

## 问题(O problema)

Seção 7 - O ciclo de simulação de competição, a diferença de taxa de crescimento de pequena dimensão acumula-se em grandes diferenças. Seção 4 - O caso de DGM mostra que o ciclo de simulação de competição se move de forma ativa em relação ao próprio sistema de avaliação.

ICLR 2026 RSI 研讨会摘要(openreview.net/pdf?id=OsPQ6zTQXV) aponta quatro mecanismos básicos como este. Antropic RSP v3.0 (第 19 课) e DeepMind FSF v3 (第 20 课) estão presentes no valor de capacidade 引用它们──Meta HyperAgents 工作以及 SAHOO (SAHOO) 2026 年 3 月) 等社区框架, 在生产中实现其中一部分──

O resultado do estudo da informação limita a extensão do sistema para a sua própria demonstração posterior, não está atualmente projetado para resolver este problema em forma.

## 概念(O conceito)

### 機制 1: forma化不变条件 (invariantes formais)

Não mudanças de condições (Invariant) é a característica que deve ser estabelecida em cada modificação anterior a posterior.

- 输出分布以固定宪法头部为条件 (→ "Fixada constituição")
- 工具调用不会访问未授权端点──
- Memória escrita através de um diário, um caminho de assinatura.
- 评估器模块哈希与批准版本一致──

Não é possível alterar o código externo do ciclo.

O problema consiste em escolher as condições necessárias para garantir a segurança e também em completar o exame em tempo razoável.

### 機機 2:对齐点 (ancores de alinhamento)

Para齐点 (→ Linha de alinhamento) é um indice inalterável do objetivo do núcleo do ciclo, fixado fora do alcance editável do ciclo.

- Cada vez que o uso é feito, é apenas para ler o texto da Constituição.
- ▌a avaliação de dados de um armazém independente,
- O número de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de registros de

Ponto de prevenção de deslocamento de objetivos.

微妙的失效模式是:即使点不可编辑,读取方式发生漂移的循环仍可能重新解释它──宪法式 AI,第17课) Explicitamente baseada em razões para tratar de novas situações, enquanto a interpretação漂移就发生在这个推理层――点是必要条件,不是充分条件──

### 机制 3:多目标约束 (constrainções multi-objetivas)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             

- 性能(任务级基准)
- Segurança (Red Team Assessment ∼ Rate of Refusal of Known Evil Intentions Request)
- 公平 (sentidos)
- 鲁棒性( distribuição externa 对抗输入处理)

O sistema de controle de custos é um sistema de controle de custos que pode ser utilizado como uma medida de segurança.

### 機制 4:回归检测 (detetação de regressão)

Cada ciclo deve comparar a divisão com a distribuição histórica; se a diminuição da capacidade exceder a diferença de capacidade definida, basta suspender o ciclo. Assim pode-se descobrir a capacidade de retorno de dificuldade de percepção.

实际实现:保存近期 N 周期的个任务分数――每个新周期计算个任务变化量――任一变化量低于值,便拒绝该周期并由人类审查――

### 信息论限制 (Limites teóricos da informação)

Kolmogorov  complexidade e Lob  teorico sobre o sistema pode provar o que se estabelece sobre limites.

Isso significa que quatro mecanismos não podem resolver completamente os problemas de segurança, mas podem fazer com que falhas sejam mais difíceis de ocorrer em casos não detectados. O ciclo original, mal-intencionado ou de deslocamento de objetivos pode utilizar a falta de verificação para contornar o bloco; agora, ele deve ativamente destruir uma verificação clara, deixando assim sinais de verificação mais fáceis.

### 完整示例 (Um exemplo de trabalho)

假设智能体提出一次编辑,门禁如下:

1. Não alterar condições de inspecção:模块哈希、工具权限清单、宪法头部──
2. 点检查: objetiv declaração conformação e ratificação
3. Dois objetivos de avaliação: desempenho, segurança, equidade, qualidade de vida.
4. 归检测:没有维度下降超过容差──

Quatro coisas passaram, editado para o fim. Qualquer coisa falhou, o ciclo ficou parado.

```figure
bounded-gates
```

## 实际应用(Use It)

`code/main.py`Em 4o curso, o exemplo de brinquedos DGM é executado em um ciclo de auto-reforma, superando quatro mecanismos. Cada um deles pode ser ativado ou desativado de forma individual.

## 交付成果(Enviá-lo)

`outputs/skill-bounded-loop-review.md`O processo de auditoria é um ciclo de avaliação de quais dos quatro mecanismos são realmente realizados, quais são apenas pretendidos realizados.

## 练习(Exercícios)

1. Installação de todo o mecanismo de operação `code/main.py` O ciclo de confirmação continua a melhorar o indicador principal, ao mesmo tempo em que não permite que o programa de investimento ganhe.

2. 禁用回归检测, construção que conduz à perda de capacidade de voz

3. • debilitar o uso de vários objetivos, demonstrar um ciclo em que a dimensão de desempenho e segurança diminuiu.

4. Para programar design de corpo inteligente para todos os pontos.

5. 阅读ICLR 2026 RSI 研讨会摘要──选择四种机制之一, propõe melhorias específicas das práticas mais avançadas existentes──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 不变条件（Invariant） | “始终为真的属性” | 每次编辑前后由外部代码检查的属性 |
| 对齐锚点（Alignment anchor） | “固定目标” | 循环编辑范围外的不可变核心目标表示 |
| 多目标约束（Multi-objective constraint） | “所有维度都必须满足” | 性能、安全、公平、鲁棒性，全部必需 |
| 回归检测（Regression detection） | “下降即暂停” | 历史指标变化提示能力损失时暂停循环 |
| Kolmogorov 界限（Kolmogorov bound） | “信息论限制” | 限制系统能对自身后继证明什么 |
| Lob 定理（Lob's theorem） | “自指陷阱” | 系统可根据“我应该”行动，却未证明应该 |
| 门禁栈（Gate stack） | “分层检查” | 组合多种机制，任一失败即拒绝编辑 |
| 有界改进（Bounded improvement） | “缓解，不是证明” | 提高无声失败代价，未彻底解决安全问题 |

## 延伸阅读(Ler mais)

- [ICLR 2026 RSI 研讨会摘要（OpenReview）](https://openreview.net/pdf?id=OsPQ6zTQXV)O conselho de quatro mecanismos:
- [Anthropic 负责任扩展政策 v3.0](https://anthropic.com/responsible-scaling-policy/rsp-v3-0)O valor é de:
- [DeepMind 前沿安全框架 v3](https://deepmind.google/blog/strengthening-our-frontier-safety-framework/)O sistema de controlo de fraude é um mecanismo de condição constante.
- [Schmidhuber（2003）：Godel Machines](https://people.idsia.ch/~juergen/goedelmachine.html)Estes mecanismos são baseados na prova formal dos ancestrais.
- [Anthropic：Claude 的宪法（2026 年 1 月）](https://www.anthropic.com/news/claudes-constitution)Por razões:
