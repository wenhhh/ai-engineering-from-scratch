# 协商与议价(Negociação e negociação)

> 智能体协商资源、价格、任务分配与条款──2026年基准结果明确:NegociationArena(arXiv:2402.05863) mostrando, 人设操纵(迫切需求) pode aumentar LLM 收益约20%;衡议价能力(arXiv:2402.15813) mostrando compra-quota mais difícil do que vender, escala sem ajuda,其**OG-Narrator**(determinação de preços + LLM  narrador) - Radar a taxa de conversão de 26,67% 提至88,88%;**隐藏思维链（Chain-of-thought-concealing）**Não se baseia em outros, Bhattacharya etc. 2025 ano, segundo o Projeto de Negociação de Harvard Indicatório de Llama-3 最有效、Claude-3 激进、GPT-4 最公平。本课实现契约网协议(FIPA 前身,第 02 课),连接 LLM 风格买卖方,运行 OG-Narrator 式分解,测量各结构选择如何转变交换率──

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 02 FIPA-ACL 的传承（FIPA-ACL Heritage）, Phase 16 · 09 并行群体网络（Parallel Swarm Networks）
**Time:** ~75 分钟

## 问题(Problema)

两个智能体需要商定价格――只给自然语言提示词、任其交涉,20242026  LLM 成交率出奇低(arXiv:2402.15813 严格参数化议价中约27%) △规模无济于事:GPT-4 在议价结构上不比GPT-3.5更好,只擅长议价的*语言*──

根因是LLM 混决定报价与表述报价──OG-Narrator

O protocolo de contrato de rede, FIPA 1996; Smith 1980) é um mecanismo de referência do mercado de missões.

## 概念(Concept)

### 一段话理解契约网(Contrato Net, em um parágrafo)

Smith 1980 契约网协议:**管理者（Manager）**广播**提案征集（cfp）**O artigo 2.o**竞标者（Bidder）**Utilizando preços **propose**消息响应; administratorselector,                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     **accept-proposal**, para o transmissor**reject-proposal**❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖**refuse**Expressar rejeição da proposta.`fipa-contract-net`交互协议── Não é o que se passa?

### OG-Narrador 为何有效 (Por que OG-Narrador vence)

衡量语言模型议价能力 ((arXiv:2402.15813) observe:

- A LLM 常反议价规则,如不合理报价、忽略对方的可能协议区间 (Zona of Possible Agreement,ZOPA) 
-                                                                                                                                                                                                                                                               
-                                                                                                                                                                                                                                                               

OG-Narrador 分解如下:

```
           ┌──────────────────┐        ┌──────────────────┐
  状态   → │ 报价生成器       │ 价格 → │  LLM 叙述器      │ → 消息
           │ （确定性）       │        │ （撰写           │
           │                  │        │  人类风格的      │
           └──────────────────┘        │  配套表述）      │
                                       └──────────────────┘
```

报价生成器采用经典协商策略:Rubinstein 议价模型、Zeuthen 策略,或价格上的简单以牙还牙(Tit-for-tat) ・LLM 负责叙述,消息含确定性价格及自然语言表述──

A taxa de câmbio é aumentada por:
- Preço permanece em uma área de preços.
- Tem estratégias, não emocionais
- LLM fazer coisas boas: escrever.

### NegociaçãoArena 发现(NegociaçãoArena resultados)

ArXiv:2402.05863 提供标准基准,关键发现:

- 采用人设 (我迫切需要周五前卖掉) 可提高收益约20%,人设操纵是真实战术──
- O sistema de defesa precisa de estratégias de postura reversais claras.
- Cerca de 40% dos casos de base de dados, em relação ao que se refere ao resultado de um aumento de receitas, apresentam resultados injustos.

Não é um bom diálogo, mas é muito como um diálogo humano, incluindo partes utilizáveis.

### Pensa em mim.

Masselha autonomia negociação concurso ((arXiv:2503.06416) 跨多种 LLM 策略运行约180k 次协商──赢家向对方隐藏推理:

- Se o corpo inteligente escrever mais em um esboço público$75，保留价格是 $70, em frente.
- 赢家私下计算策略, saída de passageiros apenas oferta e descrição mínima.

É um dos clássicos blogs sobre a teoria da razão e da informação (Aumann 1976  Sobre a razão e da informação) em 2026: divulgar a perda de lucros da avaliação privada.

Conclusação do projecto: o texto abaixo no esboço privado e o texto abaixo no esboço público devem ser separados, não são opcionais.

### Bhattacharya 等 2025 年模型排名(patente de modelos)

根据哈佛谈判项目指标(原则性谈判、尊重最佳替代方案 BATNA、利益互惠):

- **Llama-3**Última efectiva, de acordo com a taxa de câmbio e os lucros.
- **Claude-3**O último é o último, o último é o último.
- **GPT-4**O máximo de equidade, diferença de diferença entre os lucros é mínimo.

É o ano de 2025 (Fig. 15) e não é o ano de 2026.

### 契约网 + LLM 分配任务(Allocamento de tarefas via Contract Net + LLM)

契约网在 LLM 多智能体中的现代复用:

1. 管理智能体把任务分成单元――
2. 向工作者广播含任务描述的 `cfp`- Não.
3. Diferentes preços de trabalho`(price, eta, confidence)`, preço pode ser palavra元、 unidade de cálculo ou USD¬
4. O gerente seleciona um ou mais vencedores e concede a atribuição.
5. Não está em condições de trabalhar.

协调是广播响应而非同步聊天, portanto, facilmente se expandir para 100 个以上工作者──生产使用包括 Microsoft Agent Framework 编排模式、部分 LangGraph 实现──

### MLC 利益相关者交互协商(MLC-Parteízes Interativas Negociação)

NeurIPS 2024https://proceedings.neurips.cc/paper_files/paper/2024/file/984dd3db213db2d1454a163b65b84d08-Paper-Datasets_and_Benchmarks_Track.pdf）提出带**秘密评分（Secret scores）**和**最低接受阈值（Minimum-acceptance thresholds）**的可评分多方博弈。各方有私有效用，LLMO processo de desenvolvimento de um novo mercado de produção de competências e de competências é o que vai levar a uma maior evolução da indústria da produção.

### 叙述与机制规则 (Regular da narrativa contra o mecanismo)

20242026  negociação基准呈现一致工程规则:

> 让LLM 叙述,不让LLM 计算报价──

报价为数值 (价格,预计时间,数量) 时,从协商状态确定性生成,再让LLM表述,再让LLM表述,再让LLM表述,再让LLM 发起,再让LLM 发起,但发发送前按模式验证并检查约束,

```figure
a5-og-narrator
```

## 动手实现(Construir)

`code/main.py`实现:

- `ContractNetManager`- Não.`ContractNetTask`- Não.`Bid`O programa de trabalho é um dos principais programas de investigação e desenvolvimento da Europa.
- `og_narrator_bargain(state, rng)`O OG-Narrador 买方,确定性 Zeuthen 式向中点让步──
- `seller_response(state, rng)`A definição de preços é a seguinte:
- `naive_llm_bargain(state, rng)`O número de pessoas que recebem o Mestrado em Ciências Sociais (Mestrado em Ciências Sociais e Ciências Sociais) é de aproximadamente 1.
- 测量:1000次试验成交率, por re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期:朴素 LLM 成交率约65-75%,OG-Narrator约85-95%;15-25个分点差体现分离报价生成和叙述的结构优势――另有三竞标者、一任务的契约网分配示例――

## 实际应用(Use It)

`outputs/skill-bargainer-designer.md`设计议价协议: quem gera oferta (definitividade ou Mestrado em Direito) 谁叙述,私有草稿, como se isolar de informação pública, como se monitorar a taxa de conversão,

## 交付成果(Enviá-lo)

Produção de produtos

- **独立草稿。**O estado privado não entra em relação ao outro, não pode ser comprometido.
- **确定性报价生成。**Preço, quantidade, tempo de espera, não por indicação.
- **按模式验证所有传入报价。**Na fronteira do acordo, a empresa recusou a pagar o ZOPA.
- **限制轮数。**O máximo de 3 a 5 voltas, a escala é dada ao moderador.
- **持续测量成交率与收益方差。**A taxa de deslocamento é um sintoma, frequentemente provocado por palavras que se deslocam ou que se atacam.
- **记录所有被拒提案及确定性理由。**O que é que o "não-vivo" precisa de entender?

## 练习(Exercícios)

1. 运行 `code/main.py`Confirmar o OG-Narrador, a taxa de ganho de LLM simples, é muito diferente?
2.  realização**基于人设的收益提升**(arXiv:2402.05863): o comprador adota apenas na narrativa, não altera o preço do produto.
3. 实现思维链**隐藏**O que é que se passa com o "Restaur ne transmettre à personne" ?
4. Quando todas as ofertas superam o preço de retenção, como o gerente escolhe entre o preço mínimo e a qualidade máxima?
5. 阅读Bhattacharya等 2025 Harvard Negotiation Project 指标研究, realçar a dinâmica e a equidade, medir a relação e não a relação entre os lucros e os lucros.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 契约网（Contract Net） | “任务市场” | Smith 1980、FIPA 1996，cfp + propose + accept/reject，标准任务市场。 |
| 可能协议区间（Zone of possible agreement，ZOPA） | “可能达成协议的区间” | 买方最高价与卖方最低价的重叠，区间外无法成交。 |
| 谈判协议的最佳替代方案（Best alternative to a negotiated agreement，BATNA） | “最佳替代方案” | 交易失败后的退路，决定保留价格。 |
| OG-Narrator | “报价生成器 + 叙述者” | 确定性报价与 LLM 叙述分离。 |
| Zeuthen 策略（Zeuthen strategy） | “风险最小化让步” | 按风险限制让步的经典报价生成器。 |
| Rubinstein 议价（Rubinstein bargaining） | “交替报价均衡” | 带折扣的无限时域议价博弈模型。 |
| 思维链隐藏（CoT concealment） | “隐藏推理” | arXiv:2503.06416 赢家保留私有草稿，公开通道只展示报价。 |
| 人设操纵（Persona manipulation） | “情绪姿态” | arXiv:2402.05863，迫切/紧急人设带来约 20% 收益。 |

## 延伸阅读(Ler mais)

- [NegotiationArena](https://arxiv.org/abs/2402.05863)O que é o "conhecimento"
- [衡量语言模型议价能力（Measuring Bargaining Abilities of Language Models）](https://arxiv.org/abs/2402.15813)O narrator é mais difícil de comprar do que vender.
- [大规模自主协商竞赛（Large-Scale Autonomous Negotiation Competition）](https://arxiv.org/abs/2503.06416)Cerca de 180 mil vezes consultadas, ocultas as ideias e as ideias.
- [LLM 利益相关者交互协商（LLM-Stakeholders Interactive Negotiation，NeurIPS 2024）](https://proceedings.neurips.cc/paper_files/paper/2024/file/984dd3db213db2d1454a163b65b84d08-Paper-Datasets_and_Benchmarks_Track.pdf): Private efficacious Multiplicações
- [Smith 1980：契约网协议（The Contract Net Protocol）](https://ieeexplore.ieee.org/document/1675516): Classic Mechanism, IEEE Transações em Computadores
