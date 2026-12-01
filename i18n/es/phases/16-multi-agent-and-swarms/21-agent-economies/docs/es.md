# 智能体经济、代币激励与声誉(Economías de agentes, incentivos de tokens, reputación)

> 长程自主智能体(METR de 1 小时到 8 小时的工作曲线) necesita autonomía económica。 se está formando**五层技术栈**Sí:**DePIN**(物理计算) **身份（Identity）**(W3C DID + 声誉资本) **认知（Cognition）**(RAG + MCP) →**结算（Settlement）**(账户抽象) **治理（Governance）**(Dao) ―― producción de la clase de inteligencia**Bittensor**(TAO 子网奖励特定任务模型)**Fetch.ai / ASI Alliance**(ASI-1 Mini LLM + FET 代币), así como **Gonka**(basado en la prueba de la cantidad de trabajo de Transformer, se calculará la redistribución a las tareas de IA producidas)**Shapley 值贡献归因（Shapley-value credit attribution）**, recompensas equitativas a los cuerpos inteligentes que contribuyen; el diseño del mecanismo de modelos de idiomas de Google Research propone que se paguen a un precio de segundo bajo la combinación de**代币拍卖（token auctions）** Esta clase construye minimizar el mercado de los cuerpos inteligentes, se atribuirá la contribución de Shapley a la aplicación de la línea de flujo de agua de los cuerpos inteligentes, y se ejecutará el segundo precio de la subasta de la moneda, hacer que el mecanismo de la teoría de la inteligencia se concretice.

**Type:** Learn
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 16 协商与议价（Negotiation and Bargaining）, Phase 16 · 09 并行群体网络（Parallel Swarm Networks）
**Time:** ~75 分钟

## 问题(Problema)

Cuando los cuerpos inteligentes crean valor juntos, pero necesitan obtener premios por separado, los sistemas multi-inteligentes se vuelven complejos. Los mecanismos tradicionales, como la distribución media, el último contribuyente obtiene todo, ya sea injusto o fácilmente manipulado. A través de los premios de Shapley, el valor según la unión es justo desde la construcción, pero calculado caro.

Además de la contribución atribuida, el campo también se ha vuelto a utilizar en la economía real:Bittensor TAO  premio para el cálculo de minería de modelos especializados de la red;Fetch.ai/ASI con el premio FET 代币 ASI-1 Mini LLM Uso;Gonka 将 Transformer 工作量证明重新用于有产出的AI 任务──自主交易的智能体如今已经存在;问题在于如何对齐激励──

Este curso se enfocará en la economía del cuerpo inteligente como un conjunto de problemas concretos: contribución a la atribución, diseño de mecanismos, reputación, y con el mínimo necesario de matemáticas, construyendo, ayudar a entender estos ideas.

## 概念(Concepto)

### 智能体经济五层技术(La pila de agentes-economía de 5 capas)

1. **DePIN（物理计算）。**Fuera de la GPU, el almacenamiento, la infraestructura descentralizada de banda ancha, incluyendo Bittensor 子网, Render Network, Akash, no se dedica a diseñar un cuerpo inteligente, pero el cuerpo inteligente lo utiliza.
2. **身份（Identity）。**W3C 去中心化标识符 (DID) para cada organismo inteligente proporcionar un ID permanente independiente de cualquier plataforma. Su reputación se acumula en el protocolo de red de agentes (ANP) será utilizado como un nivel de descubrimiento.
3. **认知（Cognition）。**El ciclo de la concepción del cuerpo inteligente: LLM + RAG + MCP.
4. **结算（Settlement）。**                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             
5. **治理（Governance）。**智能体 DAO(Agente DAO): humanos* y* inteligentes cuerpos comunes a un acuerdo de cambio de voto, derecho a voto y la reputación vinculado a la estructura de gobierno。

No todos los sistemas de producción utilizan todos los cinco niveles. El Bittensor utiliza la primera, la segunda, la tercera y la cuarta, no utiliza la quinta.

### Bittensor、Fetch.ai、Gonka: contenido de operaciones reales

**Bittensor（TAO）。**Los trabajadores de la minería presentan modelos de producción, los verificadores su clasificación; los evaluadores de la calidad y el valor de la clasificación de los mismos; los trabajadores de la minería y la producción de imágenes; los trabajadores de la minería y la producción de imágenes; los trabajadores de la minería y la producción de imágenes; los trabajadores de la minería y la producción de imágenes; los trabajadores de la minería y la producción de imágenes; los trabajadores de la minería y la producción de imágenes; los trabajadores de la minería y la producción de imágenes; los trabajadores de la minería y la producción de imágenes; los trabajadores de la minería y la producción de imágenes; los trabajadores de la minería y la producción de imágenes; los trabajadores de la minería y la producción de imágenes; los trabajadores de la minería y la producción de materiales; los trabajadores de la minería y la industria; los trabajadores de la minería y la industria; los trabajadores de la minería y la industria; los trabajadores de la minería y los trabajadores de la minería y la industria; los trabajadores de la mineros y los trabajadores de la mineros y los trabajadores de la mineros; los trabajadores de la mineros y los trabajadores de la mineros de la mineros y los trabajadores de la mineros de la mineros de la mineros; los trabajadores de la mineros de la mineros de la mineros y de la mineros de la mineros de la mineros de la mineros de la mineros de la mineros de la mineros de la mineros de la mineros de la mineros de la mineros de la mineros de la mineros de la mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de mineros de min

**Fetch.ai / ASI Alliance。**ASI-1 Mini LLM 运行在 Fetch.ai 网络; usuario utiliza FET 代币支付推理费用──

**Gonka。**Transformer 工作量证明: so-called工作是Transformer's pre-orientation propagation──miners through operations with known correct output (con un resultado correcto de datos de entrenamiento)                                                                                                                                                                                                                                         

截至2026年4月,三者均达到生产级──收益分配方式不同──Bittensor 按子网验证人评估的相对质量奖励;Fetch 按付费用户测量的效用奖励;Gonka 奖励可验证推理工作──

### 值贡献归因(Atribución de crédito por valor de Shapley)

Tres tareas de trabajo de inteligencia, con un puntaje de 0.8... ¿quién ha contribuido?

Shapley  Valor: única satisfacción de cuatro criterios de eficiencia ≠ comparabilidad ∞ ∞ contribución)`i`¿Qué es esto ?

```
shapley(i) = (1/N!) * sum over all orderings O of (v(S_i_O ∪ {i}) - v(S_i_O))
```

Entre ellos,`S_i_O`Es el orden`O`En el centro`i`之前的智能体集合──实际做法:枚举全部排列,记录各智能体在每个排列中的边际贡献,再取平均──

N=3 个智能体时有6种排列; N=10 时有360万种, por lo tanto, la organización se toma de forma práctica, no se toma de forma.

### Usó en la segunda oferta de venta de la agregación)

Google Research (大语言模型机制设计) propone una segunda oferta a la venta de divisas, para agrupar LLM 输出. Establecer: N 个智能体各提出一个补充结果,并分别拥有其结果被选中的私人价值.

Esto significa para el sistema LLM: puedes subcontratar a varios cuerpos inteligentes diferentes; la subasta elige el mejor programa y paga equitativamente, y los cuerpos inteligentes no tienen incentivos falsos.

### 声誉资本(Capital de reputación)

El número de reputaciones vinculadas con DID viene acumulado por contribuciones confirmadas.

```math
\text{rep}(i, t+1) = \alpha \cdot \text{rep}(i, t) + (1 - \alpha) \cdot \text{contribution\_quality}(i, t)
```

衰减因子   disminución de la cantidad de`alpha`接近 1──声誉 tiene las siguientes características:

- Por lo tanto, el costo de la lectura de decisiones es bajo.
- 伪造成本高 (con el tiempo acumulado, con el DID 绑定)
- Puede reducir la multa: la contribución de la prueba de fracaso

### AAMAS 2025 去中心化 LaMAS (lamas descentralizadas)

La propuesta de la LAMAS (AAMAS 2025) combina la identidad de DID, el valor de la contribución de Shappley y el mecanismo de simple venta.

### 经济机机失效之处 (en el que la economía se desmorona)

- **价格预言机操纵（Price oracle manipulation）。**Si la función de contribución puede ser utilizada, el cuerpo inteligente lo hará.
- **女巫攻击（Sybil attacks）。**Una operación que inicia N 个假智能体, exagere su propia contribución──DID 能减缓但无法阻止; el método de缓解 es aumentar la reputación y causar falsos efectos──
- **验证成本（Verification cost）。**贡献归因的公平性受验证人限制──如果验证便宜((小型 LLM),就可能被操纵;如果昂贵(人工评审组),系统便无法扩展──
- **监管不确定性（Regulatory overhang）。**智能体经济与金融监管相交──截至2026年,Bittensor、Fetch 和 Gonka en ciertas jurisdicciones están en la zona legal灰色地带──

### 智能体经济何时合理 (cuando las economías de agentes tienen sentido)

- **具有异构运营方的开放网络（Open networks with heterogeneous operators）。**No hay un equipo que controle todo el cuerpo inteligente.
- **可验证输出（Verifiable outputs）。**没有验证, contribución es sólo una conjetura.
- **长程工作流（Long-horizon workflows）。**Una tarea de naturaleza no puede beneficiarse de la reputación acumulada.
- En su jurisdicción,**代币化支付在法律上可行（Tokenized payments are legally viable）**¿Qué es eso?

En el sistema empresarial, el mecanismo económico permite una distribución más simple de la información (administrador distribuye trabajo, indicador de uso interno)

```figure
swarm-auction
```

## 动手构建(Construirlo)

`code/main.py`实现:

- `shapley(value_fn, agents)`: en N 较小时通过枚举精确计算 Shapley 值──
- `second_price_auction(bids)`El precio de la venta de la moneda nacional es el precio de venta de la moneda nacional.
- `Reputation`El valor de la inversión en el sector de la inversión se reduce a un nivel de interés.
- 演示 1:三个智能体协作, en el que se distribuye el valor de Shapley.
- 演示 2:五个智能体竞拍任务名额;第二价格拍卖决定赢家及支付额――
- Exposición 3: tareas de distribución de diferentes cuerpos inteligentes a la reputación,共 100 轮;

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出: valor de Shapley de cada uno de los smartphones; muestra resultados de ventas de equilibrio de precios; reputación aumentada de la calidad de la ruta en la precalentamiento después de obtener 1020% de calidad en relación con las rutas de la ruta en la precalentamiento después de obtener.

## 实际使用(Use It)

`outputs/skill-economy-designer.md`Design minimizing intelligent body economy: seleccionar la categoría de identidad, contribuir a la atribución de mecanismos, mecanismos de pago y normas de reputación.

## 交付上线(Envío)

2026 años de funcionamiento de la economía inteligente:

- **从声誉开始，而非代币（Start with reputation, not tokens）。** La reputación de lograr un precio barato, por sí misma tiene valor; 代币 aumenta la complejidad legal y económica
- **先验证，再奖励（Verify before you reward）。**没有独立验证步骤,绝不分配贡献――自报质量会引来女巫攻击博──
- **采用 Shapley 采样，而非精确枚举（Shapley-sample, not Shapley-exact）。**采样 1001000 排序;精确枚举无法扩展──
- **限制衰减因子，并设置声誉下限（Cap decay factor and floor reputation）。**无界衰减会抹抹掉正当贡献者;衰减过慢会奖励声誉已过时的高分智能体──
- **以对抗方式审计机制（Audit mechanisms adversarially）。**开放网络前运行红队场景── cada mecanismo tiene una lógica; debe ser usted el primero en descubrir la falla, no el atacante──

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` Confirmar que Shapley 值之和等于总价值 (%) 效率公理)  Cambiar la función de valor; ¿Shapley 分配是否 según la dirección prevista de cambio?
2. 实现 Shapley *采样(sampling) *((para realizar la clasificación de K 种 蒙特卡洛采样) ;; ¿Cómo afecta la precisión aproximada?
3. En la fase de realización de la alianza antes de la venta: ¿Qué alianzas se formarán para un equipo, con un precio total? ¿Es el resultado mejor que el precio individual?
4. 阅读Google Research's mecanismo diseño文章―― señalar una hipótesis de que si se infringe se destruirá la honestidad― en el escenario de LLM, ¿qué es este modelo de fracaso?
5. 阅读AAMAS 2025's Decentralization LaMAS 论文── en la misión de composición, ¿para 10 cuerpos inteligentes lograr sus pasos de Shapley── cuánto tiempo necesita el cálculo preciso? ¿Cuánto tiempo necesita el cálculo preciso?

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [智能体经济（The Agent Economy）](https://arxiv.org/abs/2602.14219):2026 综述──
- [Google Research：大语言模型机制设计（Mechanism design for large language models）](https://research.google/blog/mechanism-design-for-large-language-models/)El precio de la venta de la moneda es el precio de la venta de la moneda.
- [AAMAS 2025：去中心化 LaMAS（decentralized LaMAS）](https://www.ifaamas.org/Proceedings/aamas2025/pdfs/p2896.pdf):Shapley 值贡献归因──
- [Bittensor TAO 文档（documentation）](https://docs.bittensor.com/):子网结构与奖励分配──: 网结构与奖励分配
- [Fetch.ai / ASI Alliance](https://fetch.ai/):ASI-1 Mini LLM y FET 代币──
- [W3C 去中心化标识符（Decentralized Identifiers，DID）规范](https://www.w3.org/TR/did-core/)La base de identidad:
