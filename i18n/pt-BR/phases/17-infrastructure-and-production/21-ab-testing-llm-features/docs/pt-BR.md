# A/B Testing LLM Funções A/B 测试:GrowthBook、Statsig 与凭感觉决策问题(A/B Testing LLM Features  GrowthBook, Statsig, and the Vibes Problem)

> 傳統 A/B 測試并不是為不確定的 LLM 設計的. 關鍵区别在于:評測,測試,測試,測試,測試,測試,測試,測試,測試,測試,測試,測試,測試,測試等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等. , A/B 測試,測試,測試,測試,測試等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等等**Statsig**Em setembro de 2025, foi adquirida pela OpenAI em US$ 1,1 bilhão, fornecendo o sistema de inspeção, cupedo e integração.**GrowthBook**O tipo de seleção depende das preferências da equipe para a SQL em relação à data warehouse, bem como da aquisição ou não da OpenAI.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，简化的序贯检验模拟器）
**Prerequisites:** 阶段 17 · 13（可观测性），阶段 17 · 20（渐进式部署）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- 区分评测(模型能完成任务吗)
- 列出三个可测试维度:提示词、模型、参数,并为各维度选择指标──
- 解释 CUPED、序贯检验和 Benjamini-Hochberg 多重比较校正──
- De acordo com o modo de utilização do banco de dados SQL e a atitude de aquisição de empresas, escolha entre Statsig e GrowthBook.

## 问题(O problema)

Você manualmente ajudou o sistema, percebeu melhor, foi publicado. A variação da taxa de conversão é apenas ruído, você culpa o indicador. Ou, você lançou um novo modelo e a taxa de conversão não mudou.

评测回答模型能否完成任务在标注集上,但不能回答用户是否更喜欢输出――只有受控在线实验才能回答后者,而且实验必须具有足够的统计功效、控制不确定性,并校正多重比较――

## 概念(O conceito)

### 评测与 A/B 测试(Evalos versus testes A/B)

**评测（evals）**O resultado é o resultado da análise de dados e de dados.

**A/B 测试（A/B test）**A resposta:  Novos variações alteraram-se importantes indicadores de nível de usuário?

两者缺一不可──评测在暴露给用户前发现退化,A/B 在后确认产品影响──

### 测试什么(O que testar)

1. **提示词工程（prompt engineering）**O que é o resultado da pesquisa?
2. **模型选择（model selection）**O GPT-4 、GPT-3.5-Turbo e Llama-OSS 、 indicador para a taxa de precisão de tarefas 、 por pedido custo e atraso P99, é um problema multi-objectivo ‖
3. **生成参数（generation parameters）**A temperatura, o top-p, o max_tokens, o indicador depende da tarefa, por exemplo, da saída, da diversidade e da determinação.

### CUPED: redução da variância

CUPED é um conjunto de experiências controladas que utilizam dados pré-experimentais.

☐ a realização de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de um projecto de desenvolvimento de um projecto de desenvolvimento de um projecto de um projecto de desenvolvimento de um projecto de um projecto de desenvolvimento de um projecto de um projecto de desenvolvimento de um projecto de um projecto de projecto de

### 序贯检验(Testamento seqüencial)

经典 A/B 假设样本量固定──序贯检查允许查看后决定, controlar falsos positivos em caso de反复查看结果──始终有效的序贯程序,例如 mSPRT 和 Howard's置信序列,可以在优势明确时提前停止──

### 多重比较校正(Correcções de comparação múltipla)

Em 95%  confiança operação 20  A / B  teste, irá por acaso produzir um falso positivo.

### SRM:样本比例失配(SRM  desajuste da proporção de amostras)

Se o plano 50/50, na realidade é 47/53, diz que alguma coisa saiu de errado; o SRM  check-in irá marcar-o.

### Statsig vs GrowthBook (Statsig vs GrowthBook)

**Statsig**- Não .
- Em setembro de 2025, foi adquirido pela OpenAI em US$ 1,1 bilhão, sendo administrado como SaaS.
- 提供序贯检测、CUPED 和保留用户群──
- Integração fornece funções, experiências e observação.
- É o melhor que se pode fazer para usar produtos integrados, e não se importa com a equipe de proprietários da OpenAI.

**GrowthBook**- Não .
- 开源(MIT), dados仓库原生,可直接读取 Snowflake/BigQuery/Redshift。
- Dois tipos de motores:
- 支持 CUPED、SRM、Bonferroni 和 BH 校正──
- Pode ser administrado ou utilizado.
- O melhor para o banco de dados SQL como centro, controlado por um grupo de dados e que deseja usar software de código aberto.

### Não-determinismo complica o poder)

Como um exemplo, a quantidade de amostras necessárias para a produção de amostras é de aproximadamente 1,31,5 vezes, como um restante de segurança.

### 实际案例结果(Resultados reais dos casos)

- 聊天机器人奖励模型变体: prolongamento do diálogo aumentou 70%, reserva aumentou 30%──
- Próximo post 邮件主题行:改进奖励函数后,CTR 提高 1%──
- Khan Academy Khanmigo:代权衡延迟与数学准确率──

### O anti-patrão: transporte em vibrações)

Cada engenheiro de capital pode apresentar uma função de A/B sem sentir melhor. A maioria dessas funções faz com que os indicadores de produtos se retrocedam, mas a equipe não encontra por meses. A/B é a obrigação de a equipe tomar decisões com evidências.

### 应记住的数字 (números que você deve lembrar)

- Statsig 被 OpenAI 收购: $1.1B,2025 年 9 月。
- O livro de crescimento: MIT 开源,贝叶斯、频率学派和序贯引擎──
- CUPED 方差降幅: 30%70%──
- LLM não-confiança → 样本量增加3050% 余量──

```figure
mx-sequential-test
```

## 动手使用(Use It)

`code/main.py`Usando limites fixos e limites de ordem em A/B, demonstrando como o processo permite o pre-suspenso.

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-ab-plan.md` É baseado em funções de mudança  cargas de trabalho e base de preparação, seleção de plataforma  restrição e quantidade de amostras 

## 练习(Exercícios)

1. 运行 `code/main.py` A taxa de conversão base é de 3% e a expectativa de aumento é de 5%, para atingir 80% da eficiência estatística, quanto exames são necessários?
2. Para a gestão de saúde, o Ministério da Saúde seleciona o Statsig ou o GrowthBook.
3. design A/B 测试, por cada um dos custos do processo resolvido comparar GPT-4 com GPT-3.5―
4. O A/B mostra uma queda de 1,2% em conversões.
5.  aplicada CUPED, usando um capaz de explicar 60%  experimento posterior diferença de experimento anterior co-variação                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 评测（Eval） | “离线测试” | 在标注集上评估模型能力 |
| A/B 测试（A/B test） | “实验” | 面向真实用户的在线随机比较 |
| CUPED | “降低方差” | 通过实验前数据回归降低方差 |
| 序贯检验（Sequential test） | “可以中途查看的检验” | 允许提前停止且始终有效的程序 |
| 多重比较（Multiple comparison） | “检验族错误” | 同时运行多个检验会增加假阳性 |
| Bonferroni | “严格校正” | 将 α 除以检验数量 |
| Benjamini-Hochberg | “BH FDR” | 控制错误发现率，较不保守 |
| SRM | “分流不对” | 样本比例失配，可能是分组错误 |
| Statsig | “OpenAI 旗下” | 商业一体化平台，2025 年被收购 |
| GrowthBook | “开源的那个” | MIT 许可的数据仓库原生平台 |
| mSPRT | “序贯概率比检验” | 经典序贯程序 |

## 延伸阅读(Ler mais)

- [GrowthBook：如何对 AI 进行 A/B 测试](https://blog.growthbook.io/how-to-a-b-test-ai-a-practical-guide/)
- [Statsig：超越提示词，以数据驱动 LLM 优化](https://www.statsig.com/blog/llm-optimization-online-experimentation)
- [Statsig 与 GrowthBook 对比](https://www.statsig.com/perspectives/ab-testing-feature-flags-comparison-tools)
- [Deng 等：CUPED](https://www.exp-platform.com/Documents/2013-02-CUPED-ImprovingSensitivityOfControlledExperiments.pdf)
- [Howard：置信序列](https://arxiv.org/abs/1810.08240)
