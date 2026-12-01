# Antropic 负责任扩展政策(Política de Escalação Responsável) v3.0

> RSP v3.0 é lançado em 2026 em 24 de fevereiro de 2026, substituindo a política de 2023  medidas de alívio divididas em duas camadas: Antropic vai tomar uma única medida, bem como as recomendações para todo o setor  incluindo RAND SL-4 segurança padrões

**Type:** Learn
**Languages:** Python（标准库，RSP 阈值决策引擎）, TypeScript
**Prerequisites:** 阶段 15 · 06（自动化对齐研究，AAR），阶段 15 · 07（递归自我改进，RSI）
**Time:** 约 45 分钟

## 问题(O problema)

O papel do RSP v3.0 é o Antropic do documento de política atual. Ler detalhadamente é importante, não porque se cumpra com o seu poder de restrição (na verdade não existe), mas porque a sua forma de expressão moldou o laboratório como entender o risco de catástrofe, bem como como como como interpretá-lo ao público.

 Analisar esta política, o método mais útil é a análise de v3.0 e v2.0 de mudanças. O novo é o mapa de segurança da frente, o relatório de risco e o R&D-4 valor da IA.

## 概念(O conceito)

### 两层缓解措施安排 (O calendário de mitigação de dois níveis)

- **Anthropic 单方面行动（unilateral actions）**Não importa o que outras salas de laboratório façam, as cidades antropológicas tomam medidas, incluindo o cumprimento de um valor de "stop training"", medidas de segurança específicas"", implementação específica de um sistema de controle"".
- **全行业建议（industry-wide recommendations）**A Antropic considera que a indústria deve tomar medidas em conjunto, incluindo RAND SL-4 segurança standard.

Não há esta estrutura de dois níveis no v2. Isto significa que o leitor precisa ver cada compromisso que está em cada um.

### R&D-4 da IA 值(O limiar R&D-4 da IA)

É o próximo valor de capacidade importante definido pela RSP v3.0 . Em concreto: o modelo pode ser competitivo em custos, será uma proporção bastante grande de IA e de investigação automática.

Segundo o comunicado de v3.0, Claude Opus 4.6  ainda não ultrapassou este valor. O documento acrescenta: Se tivermos uma ideia clara de excluir essa possibilidade, está a ser cada vez mais difícil. Esta frase reconhece que a capacidade do modelo já está suficientemente perto desse valor, precisa de atenção agora, e não pode apenas ser vista como uma limitação em hipóteses.

Sexta - Classe 7 - Auto-reforma - O valor da automação para os investigadores alcançarem a qualidade do estudo - É uma prova de que a R&D-4 da IA está a aproximar-se.

### Mapa de estrada de segurança fronteiriça e relatórios de riscos)

V3.0 vai ter duas categorias de produtos e produtos para a manutenção contínua do arquivo:

- **前沿安全路线图（Frontier Safety Roadmap）**O documento apresenta um conjunto de trabalhos de segurança, de antecedência de capacidades e de medidas de alívio no plano.
- **风险报告（Risk Report）**Para efeitos do artigo 1.o, n.o 1, do artigo 1.o, n.o 1, do artigo 1.o, n.o 1, do artigo 1.o, n.o 1, do artigo 1.o, n.o 1, do artigo 1.o, n.o 1, do artigo 1.o, n.o 1, do artigo 1.o, n.o 1, do artigo 1.o, n.o 1, do artigo 1.o, n.o 1, do artigo 1.o, n.o 1, do artigo 1.o, n.o 1, do artigo 1.o, n.o 1, do artigo 1.o, n.o 1, do artigo 1.o, n.o 1, do artigo 1.o, n.o 1, do artigo 1.o, n.o 1, do artigo 1.o, n.o 1, do artigo 1.o, n.o 1, do artigo 1.o, n.o 1, do artigo 1.o, n.o 1, do artigo 1.o, n.o 1, do artigo 1.o 1, do artigo 1.o, n.o 1, do artigo 1.o 1, do artigo 1.o, n.o 1, do artigo 1.o, n.o 1, do artigo 1.o 1, do artigo 1.o, n.o 1, do artigo 1.o, n.o 1, do artigo 1.o

两都公开发布,并按声明频率更新──其价值在于: readers are able to look at what anthropic on the road map has to do, as relações reais do relatório no relatório de risco──

### 删除暂停条款(Removendo a cláusula de pausa)

RSP de 2023 incluem um compromisso de suspensão claro: se o modelo atravessar um valor específico, o treinamento de suspensão, até que as medidas de alívio estão disponíveis.

O argumento político que apoia esta mudança é: devido ao próprio quadro de capacidade para reajustar a escala, o valor de quantidade de 2023 para o quadro de capacidade para 2026 pode não ser alcançado.

### SaferAI 的降级(Downgrade de SaferAI)

SaferAI é uma organização independente que avalia os documentos do RSP. Em suas avaliações públicas, o RSP Antropico de 2023 recebeu uma classificação de 2.2 (4,0 na lista de valores, 1.0 na lista de melhores RSPs, 1.0 na lista de políticas de gestão) e 1.9 (v3.0 na lista de valores).

Os factores de redução dados pela SAFERAI incluem:
- O valor da determinação foi substituído pelo valor da determinação.
- O compromisso de suspenso foi eliminado.
- A IA R&D-4  Valor de medidas de alívio de resposta, são descritas como  positivas , e não medidas concretas
- 评审机制依赖Anthropic的安全顾问组(Security Advisory Group), independente监督有限──

### 本课不是什么(O que esta lição não é)

Não é um curso de conformidade. Não há regras ilegais, não há obrigação de Antropic  respeitar as suas restrições. É necessário treinar a capacidade de ler detalhadamente e de modo prudente.

```figure
a5-rsp-ladder
```

## 动手使用(Use It)

`code/main.py` implementar um pequeno motor de decisão, em forma de RSP value assessment structure: given determin candidate model and a group capacity measurement value, returning whether transcredits AI R&D-4 value、 正面论证 must contain which parts, and whether it can continue to deploy── implementing intentionally keep simple;

## 交付成果(Enviá-lo)

`outputs/skill-scaling-policy-review.md`Em seu artigo 3.0, o Conselho de Administração da União Europeia (CEA) reiterou que a política de desenvolvimento de uma nova estrutura de desenvolvimento de empresas (a) e (b) é uma das principais prioridades da União Europeia.

## 练习(Exercícios)

1. 运行 `code/main.py` Introdução de três modelos de síntese de diferentes níveis de competência  Confirmação de que o avaliador de valor está em conformidade com o esperado e gera modelos de avaliação de valor correta 

2. 完整阅读 RSP v3.0(32 页)  Finding out all lying 全行业建议层的承诺── quais dos quais pertencem Anthropic 单方面行动?

3. 阅读SaferAI's RSP 评分方法──将其评分准则应用于文档,复现 v3.0 的 1.9 分──

4. A promessa de suspensão de 2023 foi eliminada. Foi apresentada uma promessa alternativa, a credibilidade da política de conservação, e também reconheceu a questão da reajustação da base de medidas de 2026.

5. Para comparar RSP v3.0 com OpenAI preparedness framework (v2 第 20 课)

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 负责任扩展政策（RSP） | “Anthropic 的扩展政策” | Responsible Scaling Policy；v3.0 于 2026 年 2 月 24 日生效 |
| AI R&D-4 | “研究自动化阈值” | 以有竞争力的成本，将大量 AI 研究自动化的能力 |
| 正面论证（Affirmative case） | “安全性论证” | 公开论证风险已被识别、缓解措施充分 |
| 前沿安全路线图（Frontier Safety Roadmap） | “未来计划” | 持续维护的文档，描述计划中的安全工作及预期能力 |
| 风险报告（Risk Report） | “模型回顾” | 持续维护的文档，描述发布后观察到的能力及残余风险 |
| 两层缓解措施（Two-tier mitigation） | “单方面与行业层面” | 将 Anthropic 的承诺与行业建议分开列示 |
| 暂停承诺（Pause commitment） | “2023 年条款” | 明确承诺暂停训练；v3.0 已删除 |
| SaferAI 评级（SaferAI rating） | “独立 RSP 评分” | 第三方评分准则；v3.0 得分 1.9（v2 为 2.2） |

## 延伸阅读(Ler mais)

- [Anthropic — 负责任扩展政策（Responsible Scaling Policy）v3.0](https://anthropic.com/responsible-scaling-policy/rsp-v3-0) 完整的 32 页政策──
- [Anthropic — RSP v3.0 公告（announcement）](https://www.anthropic.com/news/responsible-scaling-policy-v3) 相比 v2 的变更摘要──
- [Anthropic — 前沿安全路线图（Frontier Safety Roadmap）](https://www.anthropic.com/responsible-scaling-policy/roadmap) RSP v3.0 引用的持续维护文档──
- [Anthropic — 2026 年 2 月风险报告（Risk Report: February 2026）](https://www.anthropic.com/feb-2026-risk-report) Revisando o relatório publicado no momento da publicação do modelo de vanguarda Claude Opus 4.6
- [Anthropic — 测量实际中的智能体自主性（Measuring agent autonomy in practice）](https://www.anthropic.com/research/measuring-agent-autonomy) Conectar a IA R&D-4 com a autonomização da realidade.
