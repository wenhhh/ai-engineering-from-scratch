# 智能体经济、代币激励与声誉(Économies des agents, incitations aux jetons, réputation)

> 长程自主智能体(METR de 1h à 8h) nécessite une autonomie économique―en train de se former**五层技术栈**Oui:**DePIN**(物理计算) → Le référencement**身份（Identity）**(W3C DID + 声誉资本) →**认知（Cognition）**(RAG + MCP) →**结算（Settlement）**(en anglais)**治理（Governance）**(DAO) ―― production classe de l'incitation à l'intelligence**Bittensor**(TAO 子网奖励特定任务模型)**Fetch.ai / ASI Alliance**(ASI-1 Mini LLM + FET 代币), ainsi que **Gonka**(basé sur la preuve de la quantité de travail de Transformer, sera calculé réaffecté à des tâches d'IA produites)**Shapley 值贡献归因（Shapley-value credit attribution）**Le mécanisme de conception du modèle linguistique de Google Research propose de payer le prix de la deuxième catégorie en un seul mode de regroupement.**代币拍卖（token auctions）** Construire un marché intelligent à la moindre échelle, attribuer la valeur de Shapley à la mise en service de plusieurs flux d'eau, et mettre en œuvre des opérations de vente au détail.

**Type:** Learn
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 16 协商与议价（Negotiation and Bargaining）, Phase 16 · 09 并行群体网络（Parallel Swarm Networks）
**Time:** ~75 分钟

## 问题(Problem)

Lorsque les êtres intelligents créent ensemble de la valeur, mais doivent obtenir des récompenses séparément, les systèmes multi-intelligents deviennent complexes. Les mécanismes traditionnels, tels que la distribution moyenne, le dernier contributeur obtient tout, sont à la fois inéquitables et faciles à manipuler.

En plus de contributions attribuées, le domaine est également tourné vers l'intelligence économique réelle:Bittensor TAO  récompense pour le calcul des mines de micro调子网专属模型;Fetch.ai/ASI avec FET 代币 récompense ASI-1 Mini LLM usage;Gonka 将 Transformer 工作量证明重新用于有产出的AI 任务──自主交易的智能体今天已经存在;问题在如何对齐激励──

Ce cours va considérer l'économie de l'esprit comme un ensemble de problèmes spécifiques: contribution à l'attribution, au design de mécanisme, à la réputation, et à la construction de mathématiques séparées, avec le minimum nécessaire, pour aider à comprendre ces idées.

## 概念(Concept)

### 智能体经济五层技术(La pile de 5 couches de l'agent-économie)

1. **DePIN（物理计算）。**Le logiciel de décentralisation de la GPU, le stockage et le bandwidth, y compris le Bittensor 子网, le Render Network, Akash, n'est pas exclusivement conçu pour les smart body, mais les smart body l'utilisent.
2. **身份（Identity）。**W3C 去中心化标识符(DID) pour chaque organisme intelligent de fournir indépendamment de n'importe quelle plateforme de ID permanente;; réputation accumulée dans DID 上;;Agent Network Protocol(ANP) sera utilisé comme un niveau de découverte;;
3. **认知（Cognition）。**Le cycle de la conception du corps intelligent: LLM + RAG + MCP.
4. **结算（Settlement）。**kontoustrase(abstraction de compte,ERC-4337) faire que le smartbody ne soit pas obligé de détenir ETH, il peut également payer le gaz à partir de son résidu personnel.
5. **治理（Governance）。**智能体 DAO(Agentic DAO): humains* et* intelligents ensemble à l'accord de changement de vote, le droit de vote et la réputation liée à la structure gouvernementale。

Il n'est pas nécessaire de créer un système de production qui utilise tous les 5 niveaux.

### Bittensor、Fetch.ai、Gonka: content de la fonctionnement réel

**Bittensor（TAO）。**                                                                                                                                                                                                                                                              

**Fetch.ai / ASI Alliance。**ASI-1 Mini LLM 运行在 Fetch.ai 网络; utilisateur à FET 代币支付推理费用──

**Gonka。**Le transformateur 工作量证明: so-called工作是 transformateur 的前向传播──矿工通过运行具有已知正确输出──来自训练数据) 推理任务获利──这是能产出有效计算的PoW,而不是基于哈希的PoW──

截至2026年4月,三者均达到生产级──收益分配方式不同──Bittensor 按子网验证人评估的相对质量奖励;Fetch 按付费用户量度效用奖励;Gonka 奖励可验证推理工作──

### Shapley 值贡献归因(attribution de crédit à la valeur de Shapley)

Trois projets de collaboration intelligents ont été réalisés, avec un score de 0,8...

Shapley  Value: unique satisfaction à quatre critères de l'efficacité, de la comparaison, de la ligne, de la contribution à la distribution de l'énergie.`i`- Le numéro de la liste:

```
shapley(i) = (1/N!) * sum over all orderings O of (v(S_i_O ∪ {i}) - v(S_i_O))
```

Parmi eux,`S_i_O`est la répartition`O`Le centre de la ville`i`之前的智能体集合──实际做法:枚举全部排列,记录各智能体在每个排列中的边际贡献,再取平均──

N=3 个智能体时有6种排列; N=10 时有360万种,因此实际会采样排列,而不是枚举.

### Utilisation de la deuxième vente au détail pour l'agrégation

Google Research (en anglais seulement) propose une deuxième vente au détail à prix de 2,0 millions de dollars pour la fusion de LLM 输出.

Cela signifie que vous pouvez compléter l'ensemble des tâches de l'entreprise en fournissant à plusieurs smartphones différents prix; les enchères choisissent le meilleur programme et paiement équitable, et les smartphones n'ont pas d'incitation à faire de faux rapports.

### 声誉资本(capital de réputation)

Le nombre de réputations liées à la DID est calculé par la somme des contributions confirmées.

```math
\text{rep}(i, t+1) = \alpha \cdot \text{rep}(i, t) + (1 - \alpha) \cdot \text{contribution\_quality}(i, t)
```

衰减因子  réaction`alpha`接近 1──声誉 possède les caractéristiques suivantes:

- Pour le processus de prise de décision, le coût de la lecture est faible.
- 伪造成本高 (随时累积,与DID 绑定)
- Les frais de participation à la formation sont réduits.

### AAMAS 2025 去中心化 LaMAS(LaMAS décentralisée)

La proposition de la LAMAS (AAMAS 2025) combine le DID Identity Shappley  Value contribution attribution et simple vente au détail mécanisme.

### 经济机失效之处 (lorsque l'économie est en ruine)

- **价格预言机操纵（Price oracle manipulation）。**Si une fonction contributive peut être utilisée, le corps intelligent l'utilisera.
- **女巫攻击（Sybil attacks）。**Un opérateur lance un faux esprit, exagère sa propre contribution.
- **验证成本（Verification cost）。**贡献归因的公平性受验证人限制──如果验证便宜((小型 LLM),就可能被操纵;如果昂贵(人工评审组),系统便无法扩展──
- **监管不确定性（Regulatory overhang）。**智能体经济与金融监管相交──截至2026年,Bittensor、Fetch 和 Gonka dans certains territoires de compétence sont tous en zone de grises de la loi──

### 智能体经济何时合理 (Quand les économies d'agents ont du sens)

- **具有异构运营方的开放网络（Open networks with heterogeneous operators）。**Il n'y a pas de groupe qui contrôle tous les êtres intelligents.
- **可验证输出（Verifiable outputs）。**没有验证, contributions attribuées à la seule supposition.
- **长程工作流（Long-horizon workflows）。**Une tâche de nature ne peut être bénéficiée de la réputation accumulée.
- Dans votre juridiction,**代币化支付在法律上可行（Tokenized payments are legally viable）**Il y a une autre.

Dans le système d'entreprise fermé, le mécanisme économique permet de simplifier la distribution des tâches des gestionnaires, en utilisant les indicateurs internes.

```figure
swarm-auction
```

## 动手构建(Cachez-le)

`code/main.py`实现:

- `shapley(value_fn, agents)`: dans N 较小时通过枚举精确计算 Shapley 值──
- `second_price_auction(bids)`Le prix de vente est de 0,5% pour les entreprises.
- `Reputation`Le taux de déficit de l'emploi est de 0,5% en moyenne.
- 演示 1: trois intelligentes corps collaborations, en précisant la valeur de distribution de Shapley contribution。
- 演示 2: Five intelligentes body auction tâche nomenclature; second prix auction décider le gagnant et le montant de paiement.
- 演示 3: Répartition des tâches de distribution de différents êtres intelligents à la réputation,共 100 轮; réputation accrue

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出: Shapley 值 de chaque intelligent; afficher des résultats de vente équilibrés; réputation augmentée en termes de qualité de 1020% par rapport à l'accélération de la qualité de l'ensemble des circuits.

## 实际使用(Use It)

`outputs/skill-economy-designer.md`design minimisation de l'économie intelligente: sélection de niveau de statut, contribution attribution mécanisme, mécanisme de paiement et de réputation

## 交付上线(Viaillez le faire)

2026 années de fonctionnement de l'économie intelligente:

- **从声誉开始，而非代币（Start with reputation, not tokens）。**La réputation de réaliser des prix avantageux, en soi, a une valeur; la popularité de la monnaie augmente la complexité juridique et économique.
- **先验证，再奖励（Verify before you reward）。**Il n'y a pas de processus de vérification indépendants, aucune contribution n'est jamais distribuée.
- **采用 Shapley 采样，而非精确枚举（Shapley-sample, not Shapley-exact）。**采样 1001000 排序; 精确枚举无法扩展──
- **限制衰减因子，并设置声誉下限（Cap decay factor and floor reputation）。**无界衰减会抹掉正当贡献者;衰减过慢会奖励声誉已过时的高分智能体──
- **以对抗方式审计机制（Audit mechanisms adversarially）。**开放网络前运行红队场景── chaque mécanisme a une logique logique; il faut que vous découvriez les failles en premier lieu, et non l'attaquant──

## 练习(Les exercices)

1. 运行  référencement`code/main.py` Confirmer Shapley 值之和等于总价值 (%) 效率公理)  Modifier la fonction de valeur; Shapley 分配是否 selon la direction prévue de changement?
2. 实现 Shapley *采样(échantillonnage) *((pour effectuer des séries de K 排序 à la séquence de K 卡洛) ◊ Comment K 如何影响近似精度?
3. Dans le cadre de la mise en vente, les liens peuvent être regroupés en équipe, à un prix global.
4. Lire le mécanisme de conception de Google Research. Il souligne une hypothèse qui, si elle est violée, va détruire l'intégrité.
5. 阅读AAMAS 2025's Decentralization LaMAS 论文──在合成任务上,为10智能体实现其Shapley 步骤──精确计算需要多久?采样100次能多接近精确值?

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [智能体经济（The Agent Economy）](https://arxiv.org/abs/2602.14219):2026 综述──
- [Google Research：大语言模型机制设计（Mechanism design for large language models）](https://research.google/blog/mechanism-design-for-large-language-models/)Le prix de vente est de 0,5%
- [AAMAS 2025：去中心化 LaMAS（decentralized LaMAS）](https://www.ifaamas.org/Proceedings/aamas2025/pdfs/p2896.pdf):Shapley 值贡献归因──
- [Bittensor TAO 文档（documentation）](https://docs.bittensor.com/):子网结构与奖励分配──
- [Fetch.ai / ASI Alliance](https://fetch.ai/):ASI-1 Mini LLM avec FET 代币。
- [W3C 去中心化标识符（Decentralized Identifiers，DID）规范](https://www.w3.org/TR/did-core/)La base de la personne
