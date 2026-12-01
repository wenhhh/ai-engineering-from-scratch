# STAR、V-STAR、Quiet-STAR:自学推理(Razonamento autodidacta)

> O menor ciclo de auto-reforma ocorre com base em raciocínio (Rationale) interno: o modelo gera raciocínio, mantém a cadeia de respostas corretas, retém-se em pequenas mudanças nessas cadeias. É o STaR. V-STaR.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，自举循环模拟器）
**Prerequisites:** 阶段 13 · 01-03（推理与思维链，Reasoning and CoT），阶段 15 · 01（长时程智能体的背景，long-horizon framing）
**Time:** ~60 分钟

## 问题(O problema)

O método direto de teorizar modelos é a recolha de trilhas de teorizar escritas pelo homem. Isto é caro e lento, mas também limitado à vontade das pessoas de escreverem uma cadeia de pensamento de alta qualidade.

STaR(self-educated推理器, Self-Teached Reasoner, Zelikman etc., 2022) apresentou uma questão:

1. 采样一条推理轨迹及答案──
2. A resposta final é certa, mas não deixe de ser.
3. Em seu caminho de conservação,
4. - Não, não.

É realmente válido: não há necessidade de novos sinais artificiais, GSM8K e CommonsenseQA foram apresentados melhor. Mas existe um ciclo de preconceitos internos: desde que se obtenha uma resposta correta, a raciocínio baseada em raciocínio é reservada, independentemente de se a raciocínio em si é razoável.

## 概念(O conceito)

### STaR: From有效结果自举(bootstrap sobre o que funcionou)

A partir de modelos básicos com menos capacidade de raciocínio, para cada problema de treinamento, a raciocínio baseia-se em bases e respostas.

Uma mudança importante: se o modelo nunca responde a um problema, o ciclo não pode aprender dele.**事后合理化（Rationalization）**Para o problema do fracasso, será injectada a resposta correta como um suporte, reexigir o modelo gerado para a resposta.

Origem de artigo (((Zelikman 等,2022) Resultados: através de várias rotas de rationalização STaR, GPT-J  base modelo em GSM8K de 5,8%  aumentou para 10,7%, absolutamente aumentou cerca de 5 个百分点。 em CommonsenseQA, STaR   treinamento GPT-J 6B  alcançou 72,5%, perto de passagem de micro-modificação GPT-3 175B 约 73%); os últimos são cerca de 30x maiores, e não usam o treinamento base de raciocínio de marcas artificiais。

### V-STaR: Use DPO 训练验证器 (trenar um verificador com DPO)

STaR 丢弃错误的推理依据──Hosseini 等(2024) observe, estes também são dados:

报告的增益:相比较前自我改进基线,GSM8K 和 MATH 提高 +4至 +17个百分点; a maior parte dos benefícios provém do uso de verificadores para a análise e seleção, em vez de geradores de modificações adicionais.

### Quiet-STaR:逐词元内部推理依据(por-token racionais internos)

Zelikman 等(2024) Q: Se o modelo não está apenas entre o problema e a resposta, mas em cada palavra posição de aprendizagem gerar uma pequena base de raciocínio interno, será como?

Resultado: Sem necessidade de micro-mudanças específicas, o Mistral 7B foi lançado em zero-shot, com resultados no GSM8K aumentados de 5,9% para 10,9%, no CommonsenseQA aumentados de 36,3% para 47,2% [...].

### 三者为何有共同安全隐患 (por que os três partilham uma preocupação com a segurança)

Três métodos são utilizados para obter respostas finais como sinais de gradiente. Em função da erroneidade, a resposta correta, por exemplo, através de um método de agilidade, de suposição ou de um modelo de generalização impossível, é fortalecida.

O verificador do V-STaR é capaz de combinar dados do tipo STaR com dois elementos: a) o modelo de supervisão do processo de recompensa, o modelo de intermediário do processo de recompensa e não apenas o resultado da recompensa; b) ser capaz de quebrar um simples caminho de saída de distribuição fora da distribuição, OOD) avaliar.

### Comparar com

| 方法 | 训练信号 | 推理成本 | 数据浪费 | 已知失效模式 |
|---|---|---|---|---|
| STaR | 正确则保留（推理依据、答案） | 1x | 丢弃所有错误推理依据 | 捷径推理依据 |
| STaR + 合理化 | 上述机制 + 提示正确答案后重试 | 1x | 较少 | 合理化依据可能不可信 |
| V-STaR | STaR + 用两类数据训练的 DPO 验证器 | Nx（best-of-N） | 很少 | 验证器可能强化自信的错误 |
| Quiet-STaR | 逐词元推理依据 + 混合权重 | 1.5-3x | 很少 | 仍是以答案为条件的梯度 |

### Em 2026 ano tecnologia中的位置 (Onde esta fica na pilha de 2026)

O STaR  já não é novo, mas seu modelo surgiu repetidamente em 2025-2026 . RL, como DeepSeek-R1  Kimi-k1.5 、o1), é o modelo de recompensa do STaR                                                                                                                                                                                                                                                                                                                                                                                                                                                                            

Compreender o STaR, estes métodos podem ser implementados. É o menor ciclo de auto-reforma possível.

```figure
reflection-loop
```

## 实际应用(Use It)

`code/main.py`Em jogo de cálculo, você pode observar:

- 准确率如何随着轮次上升──
- 捷径如何混入:模拟器包含偷推理依据类,40% das vezes pode responder, mas a generalização é muito diferente.
- O que é que é o "pronto caminho" para o treinamento?

## 交付成果(Enviá-lo)

`outputs/skill-star-loop-reviewer.md` ajudar-te a avaliar o plano de auto-aprendizagem antes de entrar em treinamento 

## 练习(Exercícios)

1. 运行模拟器,将捷径频率先设为零,再设为0.4―― duas vezes, a taxa de precisão na distribuição de treinamento alcançou > 90%, mas a taxa de precisão final diferia muito?

2. 给模拟器增加留下的OOD 测试―― de diferentes distribuições de extração de problemas, em distribuição dentro e OOD 集合, avaliar modelos posteriores, quantificar diferença―

3. 阅读 Quiet-STaR 论文(arXiv:2403.09629) 第 3 节──分别用三句话解释思考结束词元与混合权重头──

4. Em relação ao STaR, a resposta é a de manter os filtros e a de incentivar independentemente o processo de supervisão de cada passo de avaliação, indicando a diferença de custo de marcação e a possível diferença de qualidade.

5. design a forma de capturar o modelo de implementação                                                                                                                                                                                                                                                         

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| STaR | “自学推理器（Self-Taught Reasoner）” | 在模型生成且得到正确答案的推理依据上微调，反复进行 |
| 事后合理化（Rationalization） | “提示后重试” | 对基础模型失败的问题注入正确答案，重新提示生成推理依据 |
| V-STaR | “验证器 STaR” | 在正确和错误推理依据上用 DPO 训练验证器，用于推理时选择 |
| Quiet-STaR | “逐词元推理依据” | 在每个词元位置生成隐藏想法，与基线预测混合 |
| 答案条件梯度（Answer-conditioned gradient） | “基于结果的信号” | 训练循环奖励最终答案，而非推理步骤 |
| 过程奖励模型（Process reward model） | “步骤级验证器” | 按每步正确性而非最终结果训练的奖励模型，与 STaR 相对 |
| 捷径推理依据（Shortcut rationale） | “答案对，推理错” | 通过不可泛化的模式得到标签的推理依据；STaR 会保留它们 |

## 延伸阅读(Ler mais)

- [Zelikman 等（2022）：STaR，用推理自举推理](https://arxiv.org/abs/2203.14465)O que é que é o que é?
- [Hosseini 等（2024）：V-STaR，为自学推理器训练验证器](https://arxiv.org/abs/2402.06457)A Comissão Europeia (UE) não pode fazer qualquer alteração.
- [Zelikman 等（2024）：Quiet-STaR，语言模型能教自己先想后说](https://arxiv.org/abs/2403.09629):逐词元内部推理依据──
- [Lightman 等（2023）：让我们逐步验证](https://arxiv.org/abs/2305.20050)O processo de recompensa é um modelo de outra forma.
- [DeepSeek-R1 论文（arXiv:2501.12948）](https://arxiv.org/abs/2501.12948)A STAR                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          
