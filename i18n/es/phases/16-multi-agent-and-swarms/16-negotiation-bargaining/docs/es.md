# 协商与议价(Negociación y negociación)

> 智能体协商资源、价格、任务分配与条款──2026年基准结果明确:NegociationArena(arXiv:2402.05863) muestra, personas设操纵(迫切需求) puede mejorar LLM 收益约20%;衡量议价能力(arXiv:2402.15813) muestra comprar más difícil que vender, tamaño sin ayuda,其**OG-Narrator**(determinación de precios + LLM  narrador) a la tasa de conversión de 26.67% 提至 88.88%;**隐藏思维链（Chain-of-thought-concealing）**Los participantes no se han comprometido a divulgar sus ideas; Bhattacharya etc. 2025 años según el Proyecto de Negociación de Harvard Indicatorio de Llama-3 最有效、Claude-3 激进、GPT-4 最公平。 本课实现契约网协议(FIPA 前身,第 02 课),连接 LLM 风格买卖方,运行 OG-Narrator 式分解,测量各结构选择如何转变成交率──

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 02 FIPA-ACL 的传承（FIPA-ACL Heritage）, Phase 16 · 09 并行群体网络（Parallel Swarm Networks）
**Time:** ~75 分钟

## 问题(Problema)

两个智能体需要商定价格――只给自然语言提示词、任其交涉,20242026  LLM 成交率出奇低(arXiv:2402.15813 严格参数化议价中约27%) △规模无济于事:GPT-4 在议价结构上不比GPT-3.5更好,只擅长议价的*语言*──

根因是LLM 混决定报价与表述报价──OG-Narrator Se divide entre dos: determinación de la oferta generador de cálculo de valores

Este llamado clásico de muchos inteligentes encontró: mecanismo y comunicación de nivel de resolución  mejores.

## 概念(Concepto)

### Una frase comprensión de la página de contrato en un párrafo)

Smith 1980 契约网协议:**管理者（Manager）**广播**提案征集（cfp）**El artículo 1**竞标者（Bidder）**Utilizando con precio **propose**消息响应; administrador seleccionar a los ganadores, enviar a los mismos **accept-proposal**, a los transatadores**reject-proposal**△ gana el trabajo △ se puede elegir **refuse**Rechazar la propuesta.`fipa-contract-net`交互协议── también

### OG-Narrador 为何有效 (por qué OG-Narrador gana)

衡量语言模型议价能力(arXiv:2402.15813) observa:

- LLM 常反议价规则,如不合理报价、忽略对方的可能协议区间,ZOPA) 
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

El aumento de las tasas de cambio es debido a:
- 价格留在议价区间──
- Tiene estrategias, y no emociones
- LLM hacer lo que es bueno: escribir.

### NegociaciónArena 发现(NegociaciónArena hallazgos)

El proyecto de ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de los Estados de los Estados de los Estados de los Estados de los Estados.

- 采用人设(我迫切需要周五前卖掉) puede aumentar los beneficios aproximadamente un 20%, 人设操纵是真战术──
- La defensa necesita una estrategia clara de postura opuesta.
- En el 40% de los casos de base, los resultados parecen ser injustos.

No es una buena negociación, sino que es muy similar a la negociación humana, incluyendo partes que pueden ser utilizadas.

### Pensamiento oculto

La mayor parte de los proyectos de investigación se han desarrollado en el sector de la gestión de empresas.

- Si el cuerpo inteligente escribe más en el proyecto público$75，保留价格是 $70, ¡¡¡¡¡Por qué no lo ves!
- 赢家私下计算策略, sólo se ofrece un precio y se cuenta un mínimo de información.

Este es el clásico blog de Aumann 1976  Sobre la razón y la información) en 2026                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         

Conclusión del proyecto: el texto de abajo en el proyecto privado y el texto de abajo en el proyecto público deben ser separados, no son opciones.

### Bhattacharya 等 2025 年模型排名(clasificación de modelos)

根据哈佛谈判项目指标(原则性谈判、尊重最佳替代方案 BATNA、利益互惠):

- **Llama-3**Última eficacia, teniendo en cuenta el porcentaje de cambio y los beneficios.
- **Claude-3**Lo último que hay que hacer es hacer lo mejor.
- **GPT-4**Lo más justo, el menor de los beneficios.

Este es el año 2025 快照. El enfoque no es el de 2026  4 月谁胜出, sino que diferentes modelos de base tienen un estilo de negociación duradero, en cambio, pueden integrarse como una fuente de diversidad.

### 契约网 + LLM 分配任务(Alocación de tareas a través de Contract Net + LLM)

契约网在 LLM 多智能体中的现代复用:

1. 管理智能体把任务分成单元──
2. 向工作者广播含任务描述的 `cfp`¿Qué es eso?
3. Precio de los trabajadores`(price, eta, confidence)`, el precio puede ser un dólar o unidad de cálculo.
4. El administrador selecciona por tarea a uno o más ganadores y se les otorga un premio.
5. En el caso de los trabajadores, el trabajo de la empresa es un trabajo de la empresa.

协调是广播响应而非同步聊天, por lo tanto se expande fácilmente a 100 个以上的工作者――生产使用包括 Microsoft Agent Framework 编排模式、部分 LangGraph 实现――

### MLL 利益相关者交互协商(MLL-Apartes interesadas Negociación interactiva)

NeurIPS 2024https://proceedings.neurips.cc/paper_files/paper/2024/file/984dd3db213db2d1454a163b65b84d08-Paper-Datasets_and_Benchmarks_Track.pdf）提出带**秘密评分（Secret scores）**和**最低接受阈值（Minimum-acceptance thresholds）**的可评分多方博弈。各方有私有效用，LLM                                                                                                                                                                                                                                                              

### 叙述与机制规则 (la regla de la narración contra el mecanismo)

20242026 años de negociación

> 让LLM 叙述,不让LLM 计算报价──

报价为数值 (价格,预计时间,数量) cuando, desde el estado de determinación de la negociación, se genera una nueva propuesta de la MLL, la presentación de una propuesta de la estructura de tareas, la distribución de funciones, la elaboración de una propuesta de la MLL, pero la transmisión previa según el modelo de verificación y la inspección de la estructura.

```figure
a5-og-narrator
```

## 动手实现(Construirlo)

`code/main.py` realización:

- `ContractNetManager`¿Qué es esto?`ContractNetTask`¿Qué es esto?`Bid`El proyecto de ley de la Comisión de Derechos Humanos (CPC) se ha desarrollado en el marco de la aplicación de la ley de derechos humanos.
- `og_narrator_bargain(state, rng)`El narrador se encuentra en el centro de la historia.
- `seller_response(state, rng)`El precio de venta de la empresa es el precio de venta de la empresa.
- `naive_llm_bargain(state, rng)`El precio de la LLM es de un nivel elevado, y el precio de la LLM es de un nivel elevado.
- 测量: 1000 veces el precio de la prueba, por recolección retener el precio.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期:朴素 LLM 成交率约65-75%,OG-Narrator约85-95%;15-25个分点差体现分离报价生成和叙述的结构优势――另有三竞标者、一任务的契约网分配示例――

## 实际应用(Use It)

`outputs/skill-bargainer-designer.md`设计议价协议: quién genera oferta (确定性或 LLM)  quién narra  cómo se separa el proyecto de información pública  cómo se controla la tasa de conversión

## 交付成果(Envío)

Productos de la industria de la producción

- **独立草稿。**El estado privado no entra en el otro, no se puede comprometer.
- **确定性报价生成。**价格、数量、预计时间应计算, no se basa en la sugerencia.
- **按模式验证所有传入报价。**En el acuerdo, el gobierno de la República Federal de China rechazó la oferta de ZOPA.
- **限制轮数。**Última 3-5 rutas, 局升级给调解者──
- **持续测量成交率与收益方差。**Por lo tanto, el cambio de precio es un síntoma de la disminución de la tasa de cambio.
- **记录所有被拒提案及确定性理由。**契约网未中标者 necesita entender la razón.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, confirman OG-Narrador 成交率胜过朴素LLM,差多少?
2.  realización**基于人设的收益提升**(arXiv:2402.05863): ¿Acaso el precio de compra o de venta se ha cambiado?
3. 实现思维链**隐藏**¿Cómo se puede hacer una mala comunicación?
4. ¿Cómo elegir entre el precio mínimo y la calidad máxima cuando todas las ofertas superan el precio de retención? ¿Qué reglas de selección de etiquetas, por qué?
5. 阅读Bhattacharya等 2025 Harvard Negotiation Project 指标研究,实现激进与公平两种风格议议价者,测量对称和非对称配对收益方差──

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [NegotiationArena](https://arxiv.org/abs/2402.05863): base de datos y de información
- [衡量语言模型议价能力（Measuring Bargaining Abilities of Language Models）](https://arxiv.org/abs/2402.15813):OG-Narrador 、 comprar es más difícil que vender
- [大规模自主协商竞赛（Large-Scale Autonomous Negotiation Competition）](https://arxiv.org/abs/2503.06416)En el caso de la empresa, el número de empresas que se encuentran en el mercado de la información se reduce a un 80% en el año.
- [LLM 利益相关者交互协商（LLM-Stakeholders Interactive Negotiation，NeurIPS 2024）](https://proceedings.neurips.cc/paper_files/paper/2024/file/984dd3db213db2d1454a163b65b84d08-Paper-Datasets_and_Benchmarks_Track.pdf):Modo de evaluación de los resultados
- [Smith 1980：契约网协议（The Contract Net Protocol）](https://ieeexplore.ieee.org/document/1675516): clásico mecanismo,IEEE Transacciones en computadoras
