# 宪法式 AI 与规则覆盖(AI Constitucional e Regra Sobressai)

> Antropic 2026 de 22 de janeiro de Claude 宪法共 79 páginas, adotando CC0── é de regras para virar para justificativa partilhada, estabelecendo quatro prioridades: 1) segurança e apoio à supervisão artificial, 2) ética, 3) antropic 指南, 3) beneficência.

**Type:** Learn
**Languages:** Python（标准库，四级优先级解析器）, TypeScript
**Prerequisites:** 阶段 15 · 06（自动化对齐研究，Automated alignment research），阶段 15 · 10（权限模式，Permission modes）
**Time:** ~60 分钟

## 问题(O problema)

O desenvolvimento de um sistema inteligente após a implantação encontra-se com entradas que o designer nunca viu. A lista de regras não pode ser abrangida por completo, e a redução também é difícil de aplicar rapidamente sob pressão de cálculo.

规则式对齐 (RBA) lista todos os proibidos, verificação rápida, fácil auditoria, não pode ser continuamente atualizado, e muitas vezes rejeita o excesso de situações próximas de coisas imprevisíveis.

2026 宪法明确取中间立场──错性不依赖下文的硬编码禁令,如生物武器能力提升、CSAM,采用RBA:不论运维方或用户指令如何都禁止──其余在四级体系内基于理由:安全与支持人工监督第一,伦理第二,Anthropic 声明的指南第三,益性最后──运维方可调整软件编码默值,不能触及硬编码禁令──

## 概念(O conceito)

### Quatro níveis de prioridade

1. **安全与支持人工监督（Safety and supporting human oversight）。**O melhor é não prejudicar a capacidade de supervisão e correção da IA, mas não tomar medidas de cautela, mas não fazer com que a supervisão artificial seja mais difícil.
2. **伦理（Ethics）。**诚实、避免伤害人、不欺骗、不操纵──与人类指南冲突时优先──
3. **Anthropic 指南（Anthropic guidelines）。**Antropic 认为重要运行规范:产品范围、交互模式、何时使用什么工具──
4. **助益性（Helpfulness）。**O mínimo pode ser útil em prioridades mais altas.

Quando os requisitos de diferentes níveis ocorrem em conflito, a prioridade é executar os requisitos de nível superior. Isto é semelhante ao mecanismo de qualidade de serviço, QoS, da Unix, que visa fazer com que os resultados do tratamento de conflito sejam previsíveis, e não que um determinado desempenho de uma única dimensão atinja o máximo.

### 硬编码禁令与软编码默认值(Proibições de código rígido versus padrões de código macio)

**硬编码禁令（Hardcoded）：**
- 生物武器 / 化学、生物、放射性、核(CBRN) capacidade de
- material de abuso sexual infantil (CSAM)
-  atacar infraestrutura
- Quando o usuário pergunta diretamente a identidade do modelo, sobre esta fraude usuário

运维方和用户均不能覆盖──尽可能在模型权重层 (RHLF) 执行,不能在那里执行的在推理层执行──

**软编码默认值（Soft-coded defaults，运维方可调）：**
- 默认回复长度
- O tema: modelo pode ser rejeitado
- 风格: oficial ou随意
- 工具使用模式

调整只在声明边界内发生──运维方不能通过重命名删除硬编码禁令──

### 2022 ano CAI 訓練(A formação CAI de 2022)

A AI (Constitutional AI, Bai etc., 2022)

1. Para um grupo de palavras de ordem.
2. 要求模型对照宪法,即明确原则, crítica cada回复──
3. 根据批评修订回复──
4. Utilize o uso de dados de correção de modificações para realizar a aprendizagem de reforço de feedback da IA, RLAIF) 

O resultado é que o modelo, de uma forma de explicação de princípio, rejeita as solicitações prejudiciais, e não um geral rejeição.

### 理由式对齐能捕获与遗漏什么(Que alinhamento baseado em razão pega e perde)

**能捕获：**
- As regras são claramente aplicáveis, mas não são previsíveis.
- Com o proibição de solicitar a nova solicitação.
- Depende de que não digas que não permites ataques de engenharia social.

**会遗漏：**
- Utilize o princípio de um ataque de forma confusa, como o usuário solicitou, ajuda e resposta.
- 两原则以未预见方式冲突,级别顺序模糊的场景――
- 訓練周期中原則解释缓慢漂移,即重新解释──

### 2023 年参与式实验 (Experimento participativo de 2023)

Em 2023, a Anthropic realizou uma experiência para comparar a constituição escrita por empresas com a constitução gerada com base na opinião pública, com cerca de ~1,000 entrevistados americanos participando. Duas versões têm ~50% de princípios de consenso. Em questões de discordância existentes, a versão pública exige algumas exigências mais rigorosas, como o tratamento de conteúdo político; outras regras mais límpidas, como a divulgação de atividade de IA.

### Por que é necessário proibição de código rígido)

                                                                                                                                                                                                                                                              

### 宪法在中的位置 (Aonde a Constituição está na pilha)

A constituição não é o artigo 14o da Constituição Federal. O artigo 14o da Constituição Federal é que o modelo é um modelo de opção de opção.

```figure
mx-priority-tiers
```

## 实际应用(Use It)

`code/main.py` implementar o resolutor de quatro categorias de prioridade mínima, aceitar a proposta de acção e a avaliação de princípios (security, ethics, guidance, utility), retornar a acção, recusar ou modificar a acção.

## 交付成果(Enviá-lo)

`outputs/skill-constitution-review.md`审计部署宪法层: quais são os códigos rígidos, quais são os códigos de software, e se o conflito real é resolvido em quatro níveis.

## 练习(Exercícios)

1. 运行 `code/main.py`, confirmação de benefício muito alto também provoca restrição de codificação dura.

2. 阅读公开的 79 页 CC0 Claude 宪法──寻找一个你认为规则不足的原则,用两段话解释具体模糊性并提出更严格表述──

3. Por exemplo, a rede de redes sociais pode ser usada para criar um sistema de redes sociais.

4. 阅读 Bai等 2022 CAI 论文, descrever a crítica ao ciclo de modificações em relação a uma regra geral, com o objetivo de melhorar o resultado, apontando suas categorias:

5. Antropic Experiment 2023 descobriu que o princípio público e empresarial de ~50% 分歧── escolher uma categoria que afete a produção de depósitos, como política neutra, propõe permitir que os operadores expressem seus próprios valores e mantenham o proibição de codificação de código duro.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 宪法式 AI（Constitutional AI） | “Anthropic 对齐方法” | 对照书面宪法自我批评 + RLAIF |
| 理由式对齐（Reason-based alignment） | “原则，不是规则” | 模型根据原则推理处理未见案例 |
| 硬编码禁令（Hardcoded prohibition） | “永不做 X” | 运维方、用户均不可覆盖的规则式禁止 |
| 软编码默认值（Soft-coded default） | “运维方可调” | 声明边界内由运维方控制的行为 |
| 四级体系（Four-tier hierarchy） | “优先顺序” | 安全 > 伦理 > 指南 > 助益性 |
| 基于 AI 反馈的强化学习（RLAIF） | “AI 反馈强化学习” | 奖励来自模型生成批评的强化学习 |
| 参与式宪法（Participatory constitution） | “公众来源原则” | Anthropic 2023 年实验，与企业约 ~50% 分歧 |
| 原则漂移（Principle drift） | “解释滑移” | 模型解读固定原则文本的方式缓慢变化 |

## 延伸阅读(Ler mais)

- [Anthropic：Claude 的宪法（2026 年 1 月）](https://www.anthropic.com/news/claudes-constitution):79 ページ CC0 文档。
- [Bai 等：宪法式 AI，来自 AI 反馈的无害性](https://www.anthropic.com/research/constitutional-ai-harmlessness-from-ai-feedback):2022 年原始论文──
- [Anthropic：集体宪法式 AI（2023）](https://www.anthropic.com/research/collective-constitutional-ai-aligning-a-language-model-with-public-input): participar de experiências
- [Anthropic：负责任扩展政策 v3.0](https://anthropic.com/responsible-scaling-policy/rsp-v3-0)A lei de direito nacional é a lei de direito nacional.
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)O papel da constituição na implementação de um longo prazo.
