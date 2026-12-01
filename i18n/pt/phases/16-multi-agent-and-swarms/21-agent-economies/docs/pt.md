# 智能体经济、代币 incentivos & reputação(Agente Economias, Token Incentives, Reputation)

> 长程自主智能体(METR de 1 小时到 8 小时的工作曲线) necessitam de autonomia econômica── está se formando**五层技术栈**É:**DePIN**(物理计算) →**身份（Identity）**(W3C DID + 声誉资本) →**认知（Cognition）**(RAG + MCP) →**结算（Settlement）**(账户抽象) **治理（Governance）**(Dao) ◊ produção de nível de incentivo para o corpo inteligente **Bittensor**(TAO 子网奖励特定任务模型)**Fetch.ai / ASI Alliance**(ASI-1 Mini LLM + FET 代币), bem como **Gonka**(Baseado na prova de trabalho do Transformer, será calculado redistribuído para a AI task produzida)**Shapley 值贡献归因（Shapley-value credit attribution）**O mecanismo de desenvolvimento de um modelo linguístico é proposto por Google Research para a criação de um sistema de ensino de língua inglesa, que é o sistema de ensino de língua inglesa, que é o sistema de ensino de língua inglesa e o sistema de ensino de língua inglesa.**代币拍卖（token auctions）** Esta classe construirá um mercado inteligente minimizado, irá atribuir o valor de Shapley ao fluxo de água de vários sistemas inteligentes, e executar um segundo preço de vendas de moeda, fazer o mecanismo de desenvolvimento específico.

**Type:** Learn
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 16 协商与议价（Negotiation and Bargaining）, Phase 16 · 09 并行群体网络（Parallel Swarm Networks）
**Time:** ~75 分钟

## 问题(Problema)

Quando os inteligentes criam valor em conjunto, mas precisam de receber recompensas separadamente, os sistemas multi-inteligentes tornam-se complexos. O mecanismo tradicional, como a distribuição média, o último contribuinte total, tanto é injusto quanto fácil de manipular.

Além da contribuição atribuída, o domínio também se tornou um verdadeiro intelectual económico:Bittensor TAO  prêmio para o cálculo de mineração de modelos especializados da rede;Fetch.ai/ASI usou o prêmio FET 代币 ASI-1 Mini LLM Utilização;Gonka 将 Transformer 工作量证明重新用于有产出的AI 任务──自主交易的智能体今日已存在;问题在如何对齐激励──

Este curso vai considerar a economia do corpo inteligente como um conjunto de questões específicas: contribuição de atribuição, design de mecanismos, reputação, e construção de matemática, com o mínimo necessário, para ajudar a entender essas ideias.

## 概念(Concept)

### 智能体经济五层技术(A pilha de 5 camadas de agente-economia)

1. **DePIN（物理计算）。**Outra infraestrutura descentralizada de GPU ̇ armazenamento ̇带宽 ̇ incluem Bittensor 子网、Render Network、Akash── não é dedicada ao design de smart body, mas o smart body usa-o―
2. **身份（Identity）。**W3C 去中心化标识符 (DID) para cada organismo inteligente fornecer ID independente de qualquer plataforma.
3. **认知（Cognition）。**O ciclo de pensamento do corpo inteligente: LLM + RAG + MCP.
4. **结算（Settlement）。**konto抽象(Austráção de conta,ERC-4337) 让智能体无需持有ETH,也能自余额支付气气――智能体可以为服务、彼此或计算付――
5. **治理（Governance）。**智能体 DAO(Agente DAO): humanos* e* inteligentes corpo comum a um acordo de mudança de voto, direito de voto e reputação vinculada estrutura de governo。

Não todos os sistemas de produção usam todos os cinco níveis. O bitensor usa o primeiro, segundo, parte usa o terceiro, quarto, não usa o quinto.

### Bittensor、Fetch.ai、Gonka: actually运行的内容(o que é que funciona)

**Bittensor（TAO）。**子网对应专门任务 (语言建模、图像生成、预测) ◦ minerador enviar modelo de saída, verificador para a sua classificação; por质押加权评分分配 TAO 奖励;; cada sub-red tem sua própria avaliação;; seu guia econômico: para uma determinada tarefa de saída de quantidade de pagamento, e não de consumo de quantidade de cálculo;;

**Fetch.ai / ASI Alliance。**ASI-1 Mini LLM 运行在 Fetch.ai 网络; usuário em FET 代币支付推理费用──

**Gonka。**Transformador 工作量证明: so-called工作是Transformer's forward direction propagation── minerador através de operações com conhecido output correcto (de dados de treinamento) de tarefa de sugestão ganho── é capaz de produzir PoW calculado eficazmente, e não baseado em PoW hash──

截至2026年4月,三者均达到生产级──收益分配方式不同──Bittensor 按子网验证者评估的相对质量奖励;Fetch 按付费用户的效用奖励;Gonka 奖励可验证推理工作──

### Shapley 值贡献归因(Atribuição de crédito de valor de Shapley)

Três tarefas de colaboração de inteligência, com pontuação de 0,8 pontos.

Shapley 值: única satisfação de quatro princípios: eficiência, homogeneidade, linearidade, zero contribuições)`i`- Não .

```
shapley(i) = (1/N!) * sum over all orderings O of (v(S_i_O ∪ {i}) - v(S_i_O))
```

Entre eles,`S_i_O`É um ranking .`O`- Não .`i`之前的智能体集合──实际做法:枚举全部排列,记录各智能体在每个排列中的边际贡献,再取平均──

N=3 个智能体时有6种排列; N=10 时有360万种, portanto, na prática, há uma classificação, não uma edição.

### Utilizando o segundo preço do agregado (II-preço do leilão para agregação)

Google Research (大语言模型机制设计) propôs um segundo preço de venda em bolsa, para agrupar LLM 输出.

Isso significa que o sistema LLM pode ser completado por vários smartphones diferentes; que a venda ao leilão selecione o melhor e pague equitativamente, e que os smartphones não tenham incentivos falsos.

### 声誉资本(Capital de reputação)

Com o DID                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          

```math
\text{rep}(i, t+1) = \alpha \cdot \text{rep}(i, t) + (1 - \alpha) \cdot \text{contribution\_quality}(i, t)
```

衰减因子 `alpha`接近 1──声誉 possui as seguintes características:

- Por via de decisão leitura de baixo custo (把难题交给高声誉智能体) ──
- 伪造成本高 (de acordo com o tempo acumulado, com DID 绑定)
- Pode ser reduzida a multa:

### AAMAS 2025 去中心化 LaMAS (LAMAS descentralizada)

A proposta da LaMAS (AAMAS 2025) combina a DID como identidade, valor de contribuição de Shapeley e mecanismo de simples venda.

### 经济机机失效之处 (onde a economia se desmorona)

- **价格预言机操纵（Price oracle manipulation）。**Se a função contributiva for utilizada, o corpo inteligente irá utilizá-la. Todos os mecanismos precisam de resistência a testes.
- **女巫攻击（Sybil attacks）。**Uma forma de operar é iniciar N 个假智能体, exagerar sua própria contribuição.
- **验证成本（Verification cost）。**贡献归因的公平性受验证人限制──如果验证便宜((小型 LLM),就可能被操纵;如果昂贵(人工评审组),系统便无法扩展──
- **监管不确定性（Regulatory overhang）。**智能体经济与金融监管相交──截至2026年,Bittensor、Fetch 和 Gonka em certos jurisdições estão em situação de "loi gris".

### 智能体经济何时合理 (quando as economias de agentes fazem sentido)

- **具有异构运营方的开放网络（Open networks with heterogeneous operators）。**Não há uma equipa que controle todo o corpo inteligente.
- **可验证输出（Verifiable outputs）。**Não há provas, contribuições são apenas suposições.
- **长程工作流（Long-horizon workflows）。**Uma tarefa de natureza não pode beneficiar-se da reputação acumulada.
- Em sua jurisdição,**代币化支付在法律上可行（Tokenized payments are legally viable）**- Não.

封闭企业系统中, o mecanismo económico permite uma distribuição mais simples do trabalho do gerente, o uso interno de indicadores.

```figure
swarm-auction
```

## 动手构建(Construir)

`code/main.py`实现:

- `shapley(value_fn, agents)`: em N 较小时通过枚举精确计算 Shapley 值──
- `second_price_auction(bids)`O resultado foi o resultado da avaliação de resultados.
- `Reputation`A sua reputação é ligada à DID, com índices de declínio e de redução de multa.
- 演示 1:三个智能体协作,以精确 Shapley 值分配贡献──
- 演示 2:五个智能体竞拍任务名额;第二价格拍卖决定赢家及支付额――
- Exposição 3: tarefas de distribuição de diferentes inteligentes para a reputação,共 100 轮; reputação加权路由优于随机路由。

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出: Shapley 值 de cada smartphone; mostrando resultados de venda de preços real e equilibrados; aumento de qualidade de 1020% em relação ao ritmo de viagem após a pré-caldação.

## 实际使用(Use It)

`outputs/skill-economy-designer.md`design minimizar a economia do corpo inteligente: escolher o nível de identidade, contribuir para o mecanismo de atribuição, mecanismo de pagamento e regras de reputação.

## 交付上线(Navio Ele)

2026 运行智能体经济时:

- **从声誉开始，而非代币（Start with reputation, not tokens）。** fama realização barato, em si tem valor; 代币 aumentar a complexidade jurídica e económica
- **先验证，再奖励（Verify before you reward）。**Não há nenhum processo de verificação independente, não há nenhuma contribuição.
- **采用 Shapley 采样，而非精确枚举（Shapley-sample, not Shapley-exact）。**采样 1001000 排序;精确枚举无法扩展──
- **限制衰减因子，并设置声誉下限（Cap decay factor and floor reputation）。**O INFINITÁRIO DE DECAÇÃO elimina os contribuintes justos; a decadência supera a fama de prêmio de prêmio de alta qualidade.
- **以对抗方式审计机制（Audit mechanisms adversarially）。**开放网络前运行红队场景── cada mecanismo tem uma lógica; deve ser você quem primeiro descobre a falha, não o atacante──

## 练习(Exercícios)

1. 运行 `code/main.py` Confirmar o valor de Shapley 之和等于总价值 (%) 效率公理)  alterar a função de valor;
2. 实现 Shapley *采样(采样) *(((对 K 种排序进行蒙特卡洛采样) ⋅ K 如何影响近似精度?在 N=4 时与精确值比较──
3. Em fase de realização de uma união antes da venda: O corpo inteligente pode ser juntado para uma equipe, com um preço total.
4. 阅读Google Research's Mechanism Design文章―― indicar uma hipótese de que, se violar, destruirá a honestidade― na cena do LLM, qual é esse modelo de fracasso?
5. 阅读AAMAS 2025's Decentralization LaMAS 论文──在合成任务上,为10智能体实现其Shapley 步骤──精确计算需要多久?采样100次能多接近精确值?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| DePIN | “去中心化物理基础设施（Decentralized physical infrastructure）” | 代币激励的计算 / 存储 / 带宽。Bittensor、Akash、Render。 |
| 去中心化标识符（DID） | “Decentralized identifier” | W3C 的可移植 ID 规范。智能体声誉绑定到 DID，而非平台。 |
| ERC-4337 | “账户抽象（Account abstraction）” | 可赞助 gas 的合约账户，支持智能体支付。 |
| Shapley 值（Shapley value） | “公平贡献归因” | 唯一满足效率、对称性、线性、零贡献公理的分配。 |
| 第二价格拍卖（Second-price auction） | “维克里拍卖（Vickrey auction）” | 诚实机制：赢家支付第二高出价。兼容单调聚合。 |
| 声誉资本（Reputation capital） | “累积质量分数” | 来自已确认贡献、与 DID 绑定的分数，随时间衰减。 |
| 智能体 DAO（Agentic DAO） | “智能体与人类共同治理” | 将智能体投票者作为一等参与者的 DAO，投票权与声誉绑定。 |
| TAO / FET / GPU 额度 | “代币计价单位” | Bittensor TAO、Fetch.ai FET、各种 DePIN 代币。 |

## 延伸阅读(Ler mais)

- [智能体经济（The Agent Economy）](https://arxiv.org/abs/2602.14219):2026 综述──
- [Google Research：大语言模型机制设计（Mechanism design for large language models）](https://research.google/blog/mechanism-design-for-large-language-models/)A venda de moeda:
- [AAMAS 2025：去中心化 LaMAS（decentralized LaMAS）](https://www.ifaamas.org/Proceedings/aamas2025/pdfs/p2896.pdf):Shapley 值贡献归因──
- [Bittensor TAO 文档（documentation）](https://docs.bittensor.com/):子网结构与奖励分配──
- [Fetch.ai / ASI Alliance](https://fetch.ai/):ASI-1 Mini LLM Com FET 代币──
- [W3C 去中心化标识符（Decentralized Identifiers，DID）规范](https://www.w3.org/TR/did-core/)A base de identidade.
