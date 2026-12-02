# 将模型路由用作降本基础能力 (Rutagem de modelos como um primitivo de redução de custos)

> 动态代理会评估每个请求任务类型、词元长度、嵌入式度和信任度,将简单查询发送给低成本模型,将复杂查询升级到前沿模型──这也称为模型级联 (模型级联) 模型级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级级$20/M 降至约 $0,40/M (cerca de 1/50) ─ redução provém principalmente de serviços mais eficientes (fase 17 · 0409), e não de hardware── caminho pode transformar a queda de preço em aumento da taxa de lucro, evitando ao mesmo tempo o regresso do produto── típico modelo de fracasso é o modelo de baixo custo: caminho vai entregar 40% das solicitações a modelos mais fracos, o que faz com que a qualidade da tarefa decreça 35%, mas durante todo um trimestre não se perceba.

**Type:** Learn
**Languages:** Python（标准库，简化的级联路由模拟器）
**Prerequisites:** 阶段 17 · 01（托管 LLM 平台），阶段 17 · 19（AI 网关）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- 解释模型级联: primeiro usar um modelo de baixo custo e verificar a confiança, em confiança baixa, quando elevação.
- 列出四种路由信号:任务分类、提示词长度、已知高难度集合的嵌入式相似性、首次生成的自信度──
- De acordo com a proporção do objetivo e a perda de qualidade tolerável, calcula-se o esperado mix-composto.
- ntroduzir um indicador de controlo de deslocamento que pode aumentar a gama de modelos de baixo custo, ou seja, um portal de qualidade online (WEB

## 问题(O problema)

Seu serviço gasta US$ 80 mil por mês no GPT-5. Os resultados da análise mostram que 70% das consultas são simples, por exemplo, "Paris agora há algumas horas? ou reescrever esta frase🏼.

Se se reduzir 70% de rota para um modelo de baixo custo, 30% de rota para um modelo caro, a contabilidade será reduzida em cerca de 65%, ao mesmo tempo que se mantém a qualidade do produto.

## 概念(O conceito)

### Quatro sinais de roteamento)

1. **任务分类（task classification）**O modelo de Haiku é de 0,25 €/m, ou é similar ao modelo de inserção de categorias marcadas.

2. **提示词长度（prompt length）**A palavra de adição de mais de 4K 词元往往需要前沿模型来保持连贯性──少于500 词元的提示词通常不需要──

3. **与已知高难度集合的嵌入相似度（embedding similarity to known-hard set）**Se a pesquisa estiver próxima da classe de alta dificuldade já conhecida, então ele será diretamente submetido ao modelo de frente.

4. **首次生成的自置信度（self-confidence from first-pass）**Se o modelo tiver uma probabilidade de baixa quantidade de dados, os log-probs mostram baixa confiança, ou o modelo recusa responder, ou o formulário de saída é muito reservado, retome o modelo de frente.

### 三种模式(Três padrões)

**预路由（pre-route）**: Primeiro operar, aumentar cerca de 510ms 延迟; inteiro velocidade mais rápida。

**级联（cascade）**Primeiro, utilizar modelos de baixo custo, segundo a sua taxa de alta; segundo, o tempo de alta de baixa taxa de alta é de aproximadamente 1,2 vezes.

**集成路由（ensemble route）**Para os pedidos de amostragem, os modelos de baixo custo e de linha de frente são selecionados, mas não são selecionados.

### 实现(Implementação)

AI 网关(阶段 17 · 19) provide路由功能──LiteLLM `router`配置支持回退和成本路由──Portkey 支持防护与路由──Kong AI Gateway 支持插件基于的路由──OpenRouter's模型市场提供推 API──

开源选择包括 RouteLLM(LMSYS)、Prompt Mule;商业产品包括Not Diamond。

### 2026 年の価格曲線 (A curva de preços de 2026)

| 模型级别 | 2022 年末 | 2026 年 | 变化 |
|-------------|-----------|------|--------|
| GPT-4 级别质量 | ~$20/M | ~$0.40/M | 成本降至 1/50 |
| 前沿模型（GPT-5、Claude 4） | — | ~$3-10/M | 新增档位 |

A maior parte da melhoria vem da eficiência do serviço: fase 17 · 0409 o conteúdo central foi transformado em custos de redução do lado do fornecedor.

### 漂移才是真正的风险 (A deriva é o risco real)

路由将 40% de solicitações enviadas para um modelo de baixo custo. Sheshongs, a distribuição de tarefas mudou: o usuário usa mais profundamente, as questões apresentadas também são mais longas.

Used online índice de qualidade

- Cada linha de usuários
- Cada linha de retenção de um pedido de extração de amostras (5%)
- 升级率(escalation rate): se mais de 30% das solicitações de nível associado necessitam de uma melhoria, indique que o modelo de baixo custo aceitou excesso de solicitações。
- Cada linha de viagem de rejeição.

### 应记住的数字 (números que você deve lembrar)

- 2026 ano igual qualidade baixo: caso estudo 2060%──
- O nível de competência igual para o LLM 价格下降:每年约降至原来的1/10;; a16z LLMflation 估算); de 2022 anos a 2026 anos, GPT-4 档位总计约为原来的1/50;;
- Preços de GPT-4 级别, em relação a 2022:~$20/M → ~$0,40/M:
- O impacto do nível de atraso: cerca de 1,2 vezes, o nível de requisição de elevação cerca de 2 vezes (aproximadamente 10% do fluxo)

```figure
model-cascade-router
```

## 动手使用(Use It)

`code/main.py`Em carga de trabalho misturada, simulação de pré-estradas, de nível e de rotação integrada, e relatar a taxa de mistura, perda de qualidade e melhoria de nível.

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-router-plan.md` Ele é baseado na carga de trabalho e no orçamento de qualidade, selecionar o modo de transporte e o sinal.

## 练习(Exercícios)

1. 运行 `code/main.py`Em que nível de precisão é melhor que o de pré-vio?
2. 30% dos seus usuários são usuários empresariais, 70% são usuários gratuitos, e 70% são usuários de redes sociais.
3. 某条路由让质量下降2%,但节省40% 成本──应该上线吗?
4. Utilize OpenAI / Antropic API logprobs 实现置信度检查──你会从什么值开始?
5. 六个月内, a taxa de elevação subiu de 8% para 22%  Diagnostication Three Causes,并分别给出修方案──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 模型路由（Model routing） | “成本代理” | 为每个请求动态选择模型 |
| 模型级联（Model cascade） | “先用便宜的，再升级” | 先运行低成本模型，置信度低时转交前沿模型 |
| 预路由（Pre-route） | “先分类” | 先运行分类器，不重复执行请求 |
| 集成路由（Ensemble route） | “并行择优” | 运行多个模型，由奖励模型选出最佳结果 |
| 升级率（Escalation rate） | “向上路由的百分比” | 级联请求中发生升级的比例 |
| RouteLLM | “LMSYS 路由器” | 开源路由库 |
| Not Diamond | “商业路由器” | SaaS 模型路由产品 |
| 漂移（Drift） | “低成本模型使用范围悄然扩大” | 分布发生变化，路由器却没有察觉 |
| 在线质量门禁（Online quality gate） | “实时检查” | 使用自动 LLM 评判抽查线上流量 |

## 延伸阅读(Ler mais)

- [AbhyashSuchi：2026 年 LLM 模型路由最佳实践](https://web.archive.org/web/20260413143335/https://abhyashsuchi.in/model-routing-llm-2026-best-practices/)
- [Lukas Brunner：2026 年推理优化的兴起](https://dev.to/lukas_brunner/the-rise-of-inference-optimization-the-real-llm-infra-trend-shaping-2026-4e4o)
- [RouteLLM 论文与代码](https://github.com/lm-sys/RouteLLM)
- [Not Diamond：模型路由](https://www.notdiamond.ai/)
- [OpenRouter](https://openrouter.ai/)O sistema de informação é um sistema de informação que permite a informação e a informação.
