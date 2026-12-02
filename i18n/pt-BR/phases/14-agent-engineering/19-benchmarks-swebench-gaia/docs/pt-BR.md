# 基准测试:SWE-bench、GAIA、AgentBench(Benchmarks: SWE-bench, GAIA, AgentBench)

> Três bases de construção para a avaliação de sistemas inteligentes em 2026: o banco de dados da SWE, o banco de testes, o banco de dados, o banco de testes, o banco de dados, o banco de testes, o banco de testes, o banco de testes, o banco de testes, o banco de testes, o banco de testes, o banco de testes, o banco de testes, o banco de testes, o banco de testes, o banco de testes, o banco de testes, o banco de testes, o banco de testes, o banco de testes, o banco de testes, o banco de testes, o banco de testes, o banco de testes, o banco de testes, o banco de testes, o banco de testes, o banco de testes, o banco de testes, o banco de testes, o banco de testes, o banco de testes, o banco de testes, o banco de testes, o banco de dados e o banco de dados, o banco de dados e o banco de dados.

**Type:** Learn
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 06（工具使用）
**Time:** 约 60 分钟

## Objectivos de aprendizagem)

- Explicar por que é que o teste de um único banco é proibido.
- Explicação de SWE-bench Verificado ((OpenAI,500 个任务) por que existe, bem como por que existe.
- Descrição de design da GAIA: para humanos simples, para IA dificuldade; dividido em três níveis de dificuldade.
- 列出 AgentBench's八个环境及开源 LLM 面临的主要障碍──
- 概述 SWE-bench+ 关于数据污染的发现及其影响

## 问题(O problema)

A classificação diz-te qual modelo vence num determinado nível, mas não diz-te:

- 基准是否污染,例如解答进入训练数据、测试泄漏──
- 基准是否衡量你关心的能力,例如代码、浏览或通用能力──
-  avaliação de se o dispositivo está estável, por exemplo, se adota um método de análise de dados em abstração 

Antes de citar o número, devemos primeiro entender estes três principais fundamentos e seus modelos de falha.

## 概念(O conceito)

### O relatório de avaliação da situação da indústria de energia (ICLR 2024)

- Doze questões em Python em 2.294 reais em GitHub.
- 智能体获得:修复前提交对应的代码库,以及自然语言问题描述──
- 智能体产出:补丁。
- 评估器:应用补丁,运行仓库测试套件──补丁必须让 FAIL_TO_PASS 测试从此前失败变为通过,且不能破坏 PASS_TO_PASS 测试──

SWE-agent ((Yang 等,2024) alcançou 12,5% na publicação, focando na otimização da interface entre os corpos inteligentes e os computadores, incluindo ordens de edição de documentos e métodos de pesquisa que podem ser entendidos.

### O valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de um valor de valor de valor de valor de valor de um valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de valor de

A OpenAI foi lançada em agosto de 2024 com um conjunto de seleções de seres humanos, contendo 500 tarefas. Ele elimina questões obscuras, testes não confiáveis e tarefas não definidas.

### Número de dados contaminados

-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- **SWE-bench+**O estudo mostrou que 32,67% dos resultados de sucesso dos patentes de resposta ao problema foram encontrados em uma descrição do modelo, que mostrava um método de reparação; 31,08% também, porque a cobertura do teste é fraca e vale a pena duvidar.
- Verificado mais limpo, mas não totalmente sem contaminação.

实际影响:在SWE-bench 上得分 50% 的模型,在SWE-bench+ 上可能只有 35%──如果宣称SWE-bench 性能,应始终同时报告二者──

### GAIA(Mialon 等,2023 年 11 月)

- 共 466 个问题; 其中 300 个保留给 huggingface.co/gaia-benchmark 上的私有排行榜──
- 设计理念:概念上对人类简单(92%), mas para AI 困难(带插件的GPT-4:15%) 
- 测试推理、多模态、网页和工具使用──
- Três níveis de dificuldade; 3o grau requer transmodo de longo ferramenta cadeia.

A GAIA é usada para medir a capacidade geral, não a misture com os princípios básicos de código orientado especificamente.

### Agente Bench ((Liu 等, ICLR 2024)

- 8 个环境,覆盖代码(Bash、DB、KG)、游戏(Alfworld、LTP)、网页(WebShop、Mind2Web) 和开放式生成──
- Muitas rotas, cada data divide cerca de 4.000 a 13.000 rotas.
- A principal descoberta: a longo prazo de raciocínio, de decisão e de instrução seguido, é a abertura de fontes LLM                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              

### Estes não medem o que eles não medem)

- 现实运行成本, por exemplo, palavras e o actual consumo de tempo.
- À conduta de segurança sob condições de resistência.
- O desempenho do seu campo, deve ser avaliado por si mesmo.
- 尾部失败:基准关注平均值,而生产运维人员关心最差的1%──

### 基准测试的误区(onde a avaliação de referência vai mal)

- **执着于单个数字（Single-number fixation）。**SWE-banco 50%  informação fornecida não é como P50/P75/P95 成本加步数分布──
- **受污染的性能宣称（Contaminated claims）。**报告 SWE-bench 却不提 Verificados ou SWE-bench+, produzirá erros.
- **把基准当作开发目标（Benchmark-as-development-target）。** a utilização de um sistema de gestão de dados e de dados para a gestão de dados e de dados.

```figure
ae-swebench-gate
```

## 动手实现(Construir)

`code/main.py` Realizar um quadro de execução de avaliação experimental similar ao SWE-bench:

- 合成的缺陷修复任务,共 3 个.
- Propõe o texto de correcção
- 检查 FAIL_TO_PASS(缺陷已修复)
- 根据问题分解深度分类的GAIA 式难度分类器──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

output demonstrar a taxa de resolução de cada tarefa e de cada nível de dificuldade, tornando concretas as regras de avaliação.

## 实际应用(Use It)

- **SWE-bench Verified**O que é o "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "Codex" de "
- **GAIA**: Fação para o uso geral de inteligência.
- **AgentBench**Para uso em diversos ambientes:
- **自定义评估（Custom evals）**(第 30 课): forma real do produto em questão.

## 交付成果(Enviá-lo)

`outputs/skill-benchmark-harness.md`Para qualquer código-báuku e conjunto de tarefas construir SWE-bench 式评估执行框架 (Brasil), usar FAIL_TO_PASS / PASS_TO_PASS 门禁──

## 练习(Exercícios)

1. 选择一个自己的真实仓库,将实验性评估执行框架(Harness)移植过去──为已知缺陷编写3个 FAIL_TO_PASS 测试──
2. Adicionar número de passos. Nestas três tarefas, quanto passo inteligente é necessário para resolver cada problema?
3. 阅读 SWE-bench+ 论文──实现解答泄漏检查,将问题文本与差异内容做模式匹配──
4. A GPT-4 é uma ferramenta de gestão de dados.
5. 阅读 AgentBench 根据环境划分的结果──哪个环境与您的产品使用场景相近?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| SWE-bench | “代码智能体基准” | 2,294 个 GitHub 问题；补丁必须使 FAIL_TO_PASS 测试转为通过 |
| SWE-bench Verified | “干净的 SWE-bench” | OpenAI 人工筛选的 500 个任务 |
| FAIL_TO_PASS | “修复门禁” | 此前失败、补丁后必须通过的测试 |
| PASS_TO_PASS | “无回归门禁” | 此前通过、之后必须继续通过的测试 |
| GAIA | “通用能力基准” | 466 个对人类简单、对 AI 困难的多工具问题 |
| AgentBench | “多环境基准” | 8 个环境，长周期多轮交互 |
| 数据污染（Contamination） | “训练集泄漏” | 基准任务出现在模型训练中 |
| SWE-bench+ | “污染审计” | 在成功的 SWE-bench 补丁中发现 32.67% 存在解答泄漏 |

## 延伸阅读(Ler mais)

- [Jimenez 等，SWE-bench（arXiv:2310.06770）](https://arxiv.org/abs/2310.06770): original基准
- [OpenAI，SWE-bench Verified](https://openai.com/index/introducing-swe-bench-verified/): Artificial 选子集
- [Mialon 等，GAIA（arXiv:2311.12983）](https://arxiv.org/abs/2311.12983): base de capacidade de uso
- [Liu 等，AgentBench（arXiv:2308.03688）](https://arxiv.org/abs/2308.03688):多环境套件
