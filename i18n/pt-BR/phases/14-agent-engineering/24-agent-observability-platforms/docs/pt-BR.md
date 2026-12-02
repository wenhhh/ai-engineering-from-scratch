# 智能体可观测性:Langfuse、Fênix、Opik(Agente Observabilidade: Langfuse, Phoenix, Opik)

> Três plataformas de observação de inteligência de autotestável são geradas em 2026: Langefuse (MIT): por mês, mais de 600 milhões de unidades de instalação, fornecendo rastreamento, orientação, gestão, avaliação e re-instalação.

**Type:** Learn
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 23（OTel GenAI）
**Time:** 约 45 分钟

## Objectivos de aprendizagem)

- Lista de três principais plataformas de observação de inteligência artificial e suas licenças, e indica quais licenças não pertencem ao OSI.
- 区分各自最强的领域:Langfuse (Langfuse) 提示词管理与会话) Phoenix (RAG) RAG与自动插 (RAG与自动插) Opik (Opik) 优化与护 (Opik) 
- Explicar por que até 2026, 89% dos relatórios organizacionais já estão implantados em inteligência.
- Utilizando o padrão de implementação do rastreamento ao fluxo de dados do painel, contém avaliação do LLM.

## 问题(O problema)

OTel GenAI (第 23 课) fornecer dados modelo (Schema) ⋅ Você ainda precisa de uma plataforma para receber a transmissão ⋅ operar avaliação ⋅ armazenamento ⋅ sugerências ⋅ versão e encontrar o retorno de qualidade ⋅ estas três plataformas candidatas separadamente em diferentes partes do ciclo de vida ⋅

## 概念(O conceito)

### Langfuse (MIT)

- SDK, volume de instalação mensal superior a 600.000, GitHub 星标超 19.000.
- Função: acompanhamento, controle e teste de jogos, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação, avaliação,
- 2025 年 6 月:此前商业化模块(LLM 作为裁判、标注队列、提示词实验、Playground) Em MIT 许可开源──
- O cenário mais forte: o ciclo de gestão de palavras de ponta a ponta é estreitamente ligado à observação.

### Arize Phoenix (Licença Elastica 2.0)

- Mais aprofundada avaliação especial de inteligentes: rastreamento de grupos, exames anormais, RAG, exames de correlação.
- Originalmente, a OpenInference
- Em ambiente de produção e gestão Arize AX 配合──
- Não fornece um guia para o controle de versões, o que permite a utilização de ferramentas de transferência e regresso de comportamento em uma plataforma mais ampla.
- O que é que é o melhor?

### Cometa Opik (Apache 2.0)

- 通過 A/B 实验自动优化提示词──
- 护:PII 脱敏、主题约束──
- LLM 裁判幻觉检测──
- Cometa auto-testada: Opik 日志与评估耗时 23.44秒,Langfuse为 327.15秒,差距约14倍──厂商基准只能作为方向参考──
- O melhor cenário é o ciclo de optimização, a experiência automática, a execução.

### 行业数据(Dados da indústria)

De acordo com a análise real de Maxim de 2026, 89% das organizações já implementaram inteligência; a qualidade é o principal obstáculo à produção, 32% dos entrevistados mencionaram isso.

### 如何选择(Pelhando um)

| 需求 | 选择 |
|------|------|
| 包含提示词管理的一体化平台 | Langfuse |
| 深入 RAG 评估与漂移检测 | Phoenix |
| 自动优化与护栏 | Opik |
| 开放许可，不使用 ELv2 | Langfuse（MIT）或 Opik（Apache 2.0） |
| Datadog / New Relic 集成 | 任意一个，三者都导出 OTel |

### 模式的失效点 ((onde este padrão vai mal)

- **没有评估策略（No eval strategy）。**Não há nenhuma avaliação, apenas um caro diário.
- **自制 LLM 裁判缺乏事实依据（Self-rolled LLM-judge without grounding）。**CRITA 模式 (第 05 课) igualmente adaptado: Tribunal precisa de ferramentas externas
- **提示词版本未关联追踪（Prompt versions not tied to traces）。**Quando o nascimento ocorre, não se pode dividir para o resultado do regresso.

```figure
wb-trace-ingest
```

## 动手实现(Construir)

`code/main.py`Utilize standard库 implement tracking collector e LLM 裁判评估器:

- 接收 GenAI 形式的跨度──
- 按会话分组,标记失败运行, por exemplo, protecção e avaliação de baixa confiança.
- 脚本化 LLM 裁判,按评分量规 (Rubric)
- 仪表盘式摘要: rate of failure, principal causa de fracasso, avaliação da distribuição de números.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: por reunião avaliação分数和失败分类,对应 Langfuse/Phoenix/Opik 会展示的内容──

## 实际应用(Use It)

- **Langfuse**O sistema de gestão de dados é um sistema de gestão de dados.
- **Arize Phoenix**:自托管, usar OpenInference 自动插──
- **Comet Opik**O sistema de gestão de dados é um sistema de gestão de dados.
- **Datadog LLM Observability**Adaptado ao grupo de dados já executado.

## 交付成果(Enviá-lo)

`outputs/skill-obs-platform-wiring.md`选择平台,将追踪、评估和提示词版本 选择平台,将追踪、评估和提示词版本 选择平台,将追踪、评估和提示词版本 选择平台,将追踪、评估和提示词版本 选择平台,将追踪、评估和提示词版本 选择平台,将追踪、评估和提示词版本 选择平台,将追踪,将追踪,将评估和提示词版本 选择平台,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追踪,将追追追追追追追追,将追追,将追追,将追,将追追追,将追追,将追追,将追,将追追,将追,将追追,将追追,将追,将追追,将追,将追追,将追,将追,将追,将追,将追追,将将将将将追追,将将将将将将将将将将追追,将将将将将将将将将追追追,将将将将将将将将将将将将将将将将将将将追追追追,追追, 追, 追, 追, 追, 追, 追, 追, 追, 追, 追, 追, 追, 追, 追, 追, 追, 追, 追, 追, 追, 追, 追, 追, 追, 追, 追, 追, 追, 追, 追, 追, 追, 追, 追, 追, 追

## 练习(Exercícios)

1. Vai ter um tempo de transmissão para Langfuse.
2. Para o seu campo de trabalho, escrever o Mestrado em Direito Jurídico, abrangendo a factual correctness, o contexto, o alcance, a sequência, os 50 artigos, os testes e as avaliações.
3. Comparado com o Langfuse 提示词版本控制与 Phoenix 追踪聚类... qual é mais rápido para dizer-te qual é o problema?
4. 阅读 Opik 护文档──为一次智能体运行接入 PII 脱敏护──
5. Em seu próprio discurso, fazer testes de base em três plataformas.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 追踪（Tracing） | “跨度收集器” | 接收 OTel / SDK 跨度，按会话索引 |
| 提示词管理（Prompt management） | “提示词 CMS” | 与追踪关联的版本化提示词 |
| LLM 作为裁判（LLM-as-judge） | “自动评估” | 独立 LLM 按评分量规对智能体输出评分 |
| 会话回放（Session replay） | “追踪播放” | 逐步查看过去运行以调试 |
| RAG 相关性（RAG relevancy） | “检索质量” | 检索到的上下文是否匹配查询 |
| 追踪聚类（Trace clustering） | “行为分组” | 聚类相似运行，以检测漂移 |
| 护栏执行（Guardrail enforcement） | “记录日志时应用策略” | 对记录内容检查 PII、有害性和范围 |

## 延伸阅读(Ler mais)

- [Langfuse 文档](https://langfuse.com/): acompanhamento, avaliação, orientação e gestão
- [Arize Phoenix 文档](https://docs.arize.com/phoenix): Automaticamente
- [Comet Opik](https://www.comet.com/site/products/opik/)Otimizar e cuidar
- [OpenTelemetry GenAI 语义约定](https://opentelemetry.io/docs/specs/semconv/gen-ai/): 三者共同使用的数据模式 (esquema)
