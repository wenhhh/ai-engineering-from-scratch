# Cientista de IA v2:研讨会水平的自主研究(Workshop-Level Autonomous Research)

> O estudo completo de Sakana foi realizado em um ciclo de estudos completo: hipóteses, códigos, experiências, gráficos, redações, postos. Foi o primeiro artigo de geração publicado no ICLR 2025 研讨会同行评审的系统――独立评估.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，研究循环状态机玩具示例）
**Prerequisites:** 阶段 15 · 03（AlphaEvolve），阶段 15 · 04（DGM）
**Time:** ~60 分钟

## 问题(O problema)

O estudo é uma tarefa aberta. Diferente do algoritmo de AlphaEvolve, o resultado não tem padrões de corretão que podem ser verificados por máquinas. O estudo é feito por um avaliador, não por um teste de uma unidade. Isso torna o processo mais difícil de realizar.

AI Scientist v1(Sakana,2024) com um modelo escrito por humanos para iniciar a realização de estudos fechados, LLM em um quadro fixo de apoio.

O documento foi recebido pela ICLR em 2025 após a divulgação.

## 概念(O conceito)

### 架构(A arquitetura)

1. **想法生成（Idea generation）。**O LLM, baseado em temas e publicações já existentes, propõe ideias de estudo.
2. **新颖性检查（Novelty check）。**文献检查检查思想是否已发表──Beel 等的评价在此发现误标:已有方法经常归类为新方法──
3. **实验计划（Experiment plan）。**智能体起草实验方案并编写代码──
4. **执行（Execution）。**Em todas as medições, 42% das experiências foram feitas por erros de codificação.
5. **图表生成（Figure generation）。**视觉语言模型读取已生成图表,再修改图表,使其表达更清楚──这是新增的关键技术──
6. **写作（Writeup）。**LLM 起草论文,与内部评审者代──
7. **可选：投稿（submission）。**O artigo será submetido a publicação.

### 研讨会接收结果 significa o que significa

O artigo v2 生成的论文通过 ICLR 2025 研讨会同行评审――作者向程序委员会披露论文来源――收取是一个数据点,不是声称系统会做研究的许可――

重要背景: Seminar论文的门低于主会议论文──同行评审存在噪音,在某次评审中总有少部分投稿被收到──一次成功是概念验证,不是可靠性声明──2026年自然论文记录端到终循环,且本身由人类研究人员共同签署;这不是一个系统写了一篇自然论文──

### 独立评估发现了什么 (o que a avaliação independente encontrou)

Beel 等(arXiv:2502.14297) realizou avaliações externas, encontrando:

- **实验失败（Experiment failures）。**42% das experiências foram erradas por erros de codificação, incluindo errões de introdução, forma não correspondente, variação não definida, o ciclo de re-teste capturou parte, mas não toda.
- **新颖性误标（Novelty mislabeling）。**文献检索步骤 frequentemente把已有概念标为新── isto é equivalente a iluminação em estudo (Hallucinação)──
- **呈现与研究质量的差距（Presentation-quality gap）。**O modelo visual linguístico permite que a imagem obtenha efeitos visuais de qualidade de publicação, mas esconde as falhas da própria experiência.

O último ponto é especialmente importante para esta fase. Não foi feito nenhum estudo de confiança, mas pode gerar um sistema de saída de confiança, mais perigoso do que um sistema que claramente falha, mas não mais seguro.

### O problema da fuga da caixa de areia)

Sakana 自己仓库's README 警告:

> Como este software executa o código do LLM, não podemos garantir a segurança. Há um pacote de software perigoso.

É assim que, no campo de não-verificação, a forma de funcionamento autónoma é: LLM escreve código, executa código, o código pode fazer qualquer coisa que o processo obtenha. Se não houver uma caixa de dados de sistemas de documentos, redes e processos rigorosamente restringidos, o corpo inteligente de auto-investigação poderá roubar dados, consumir arquitetura ou reescrever a si mesmo.

O problema da caixa de dados do AlphaEvolve é mais fácil de lidar, pois o avaliador é restrito de forma rigorosa.

### V2 está na pica de fronteira)

| 系统 | 目标 | 输出种类 | 评估器 | 已知失败 |
|---|---|---|---|---|
| AlphaEvolve | 算法 | 代码 | 单元测试 + 基准测试 | 受评估器严谨性约束 |
| DGM | 智能体支撑框架 | 代码 | SWE-bench | 奖励投机 |
| AI Scientist v2 | 研究论文 | 文本 + 代码 + 图表 | 同行评审（弱） | 实验失败、误标、润色掩盖弱点 |

Destes três sistemas, o avaliador automático do v2 é o mais fraco, a maior extensão do conteúdo de saída e os resultados gerados também são mais fáceis de entrar diretamente no âmbito de divulgação pública.

```figure
mx-research-loop
```

## 实际应用(Use It)

`code/main.py`将 v2 循环模拟为状态机(State machine): ideia → 新性检查 → 实验 → 图表 → 写作 → 评审 → 接收或代―― cada estado tem probabilidade de falha disponível, tirada da descoberta de Beel e outros――运行 N 次循环并统计:

- Há muitas ideias para entrar em postagem.
- Poucos posts têm falhas de experiências-chave ocultas em artigos.
- O orçamento deve ser ponderado em termos de qualidade e de produção.

## 交付成果(Enviá-lo)

`outputs/skill-ai-scientist-sandbox-review.md`Para o estudo de qualquer produto do ciclo inteligente fornecido para sair da caixa de armazenamento

## 练习(Exercícios)

1. Usando o código de código`code/main.py`• Quantas proporções de ciclos de produção foram produzidos sem falhas?

2. 默认值已使用 Beel 等的 42% / 25%──先用 `--experiment-failure 0.20 --novelty-mislabel 0.10`Cravate, reutilize`--experiment-failure 0.60 --novelty-mislabel 0.40`◊ Em duas operações, como mudou a proporção de artigos com deficiências?

3. 阅读 Sakana AI Scientist v2 仓库 README 的沙箱要求──指出多日自主运行增加的两项限制(除Docker 外)──

4. 阅读Beel等 第4节的展示质量差距――design extra assessment machine, capturar exteriores bem, mas experiências com falhas de artigos――

5. Para o estudo do produto inteligente propôs um protocolo de revisão de recursos humanos mais fácil de expandir.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| AI Scientist v1 | “Sakana 的模板式研究智能体” | 在固定支撑框架中填入实验 |
| AI Scientist v2 | “无需模板的研究智能体” | 智能体式树搜索，结合视觉语言模型（VLM）图表批评 |
| 智能体式树搜索（Agentic tree search） | “分支研究智能体” | 并行展开多个实验计划，由内部批评者剪枝 |
| 视觉语言模型评议（Vision-language critique） | “VLM 润色图表” | 多模态模型读取并修改图表，使表达更清楚 |
| 文献检索（Literature retrieval） | “新颖性检查” | 搜索已有工作以确认想法新颖性，已有误标记录 |
| 润色掩盖（Polish masking） | “论文漂亮，研究有问题” | 展示质量超过实验质量，隐藏弱点 |
| 沙箱逃逸（Sandbox escape） | “LLM 代码突破限制” | 智能体执行的代码做了循环设计者未预期的事 |

## 延伸阅读(Ler mais)

- [Yamada 等（2025）：The AI Scientist-v2](https://arxiv.org/abs/2504.08066)O artigo 1.o do Tratado de Maastricht.
- [Sakana 关于 2026 年 Nature 发表的博客](https://sakana.ai/ai-scientist-nature/)A partir de hoje, a empresa tem uma grande participação na produção de produtos de qualidade.
- [Beel 等（2025）：The AI Scientist 的独立评估](https://arxiv.org/abs/2502.14297): dados de avaliação externa.
- [Sakana AI Scientist v1 论文](https://arxiv.org/abs/2408.06292)O que é que é isso?
- [Anthropic：衡量 AI 智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy): Open-Study estudo mais amplo do corpo inteligente.
