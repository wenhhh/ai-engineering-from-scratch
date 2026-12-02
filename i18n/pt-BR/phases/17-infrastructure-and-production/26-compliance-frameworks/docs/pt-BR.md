# 合规:SOC 2、HIPAA、GDPR、PCI-DSS、EU AI Act、ISO 42001(Compliance  SOC 2, HIPAA, GDPR, PCI-DSS, EU AI Act, ISO 42001)

> O multi-frame cover é a porta básica para o negócio de 2026:**欧盟人工智能法案（EU AI Act）**Desde 1 de agosto de 2024 , a maioria dos riscos exigidos é executada em 2 de agosto de 2026 . A multa por infração ao sistema de riscos altos é de até 15 milhões de euros ou 3% do volume anual global de negócios.**科罗拉多州人工智能法案（Colorado AI Act）**Em 30 de junho de 2026, o SB25B-004 será originalmente adiado para o dia de 2 de janeiro de 2026.**SOC 2 Type II**É a requisição de IA B2B; a tecnologia financeira requer o tipo II, e não o tipo I.**GDPR**A maior multa de AI  especializado registrada foi a agência holandesa de proteção de dados em setembro de 2024 contra a Clearview AI em € 30,5 milhões; a italiana Garante em dezembro de 2024 contra a OpenAI em € 15 milhões, depois de ser revogada em março de 2026 sobre a apelação.**HIPAA**适用于医疗:没有BAA,不能将PHI 发送给外部AI服务──**PCI-DSS**A cobertura das camadas de IA não é obtida automaticamente.**ISO 42001**É um novo padrão de gestão de IA, que se torna necessário para a compra de produtos, incluindo os requisitos de ISO 27001 e os requisitos de compra.

**Type:** Learn
**Languages:** （Python 可选；合规依靠策略与流程，而非代码）, TypeScript
**Prerequisites:** 阶段 17 · 25（安全），阶段 17 · 13（可观测性）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

-  Listas de sete quadros relacionados com os produtos LLM em 2026, e de cada um dos quais serão adaptados aos clientes:
- 引用 EU AI Act 执行时间线:2024 年 8 月生效,2026 年 8 月执行高风险要求;说明两档罚款上限:高风险义务 €15M / 3%,禁止性实践 €35M / 7%──
- Explicar por que a eliminação de PII não é suficiente para satisfazer a defesa do RGPD, e salientar que a redução de nível de sensibilidade é um padrão de referência.
- 描述跨框架控制映射,例如访问控制对应 ISO 27001 A.5.15-5.18 + GDPR Art. 32 + HIPAA §164.312(a)。

## 问题(O problema)

企业客户采购要求 SOC 2 Type II、GDPR、HIPAA BAA、ISO 27001 和EU AI Act 合规声明──

O multi framework não é um problema exclusivo do LLM, mas um problema de SaaS empresarial, superpondo um requisito especial do LLM.

## 概念(O conceito)

### 七个框架 (Os sete quadros)

| 框架 | 范围 | LLM 特有要求 |
|-----------|-------|--------------------------|
| SOC 2 Type II | B2B SaaS 基准 | 对持续运行 6–12 个月的流程控制进行审计 |
| HIPAA | 美国医疗 | 必须有 BAA；未签署协议时，PHI 不能离开基础设施 |
| GDPR | 欧盟用户 | 实时 PII 脱敏、数据主体权利、第 30 条记录 |
| PCI-DSS | 支付数据 | 涉及支付的 AI 需要配置与合同 |
| EU AI Act | 服务欧盟用户 | 风险分级；高风险系统需合格评定、文档、日志 |
| Colorado AI Act | 服务科罗拉多州居民 | 影响评估、申诉权 |
| ISO 42001 | AI 治理 | 新兴标准，与 ISO 27001 配套 |

### Lei da UE sobre IA 时间线(Línea de tempo da Lei da UE sobre IA)

- 2024 年 8 月 1 日:生效──
- 2025 年 2 月 2 日: Execução proibida de IA  prática
- 2026 年 8 月 2 日: Execução de requisitos de sistema de risco, incluindo avaliações qualificadas, documentos, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros, registros de registros, registros, registros, registros, registros, registros de registros de registros, registros de registros, registros de registros, registros de registros, registros de registros de registros de registros de registros de, registros de registros de, registros de registros de, registros de, registros de, registros de, registros de, registros de,
- 2027 年 8 月: aplica­do para coordenação legisla­ção

风险等级为不可接受 (proibido) 高风险 (合格评定与日志) 有限风险 (transparência) 最低风险 (lowest风险) 无约束 (no)  A maioria dos programas de ensino B2B pertencem a um escopo limitado de risco;

                                                                                                                                                                                                                                                              

### GDPR:实时脱敏是标准(GDPR  redação em tempo real é o padrão)

O facto de o LLM ter visto dados e não ter tido acesso a PII, não pode constituir um arranjo de defesa, pois o modelo já tem acesso a dados.

- LLM 调用前进行实体识别──
- Uma致性令牌化 (Mesh 方法) reter语义──
- 仅存脱敏提示词,以及用户同意主动选择保留的原文──

Recent period Enforcement: a agência holandesa de proteção de dados em setembro de 2024 foi multada com 30,5 milhões de euros contra a Clearview AI, a maior multa registrada até agora em matéria de IA   GDPR ; a Itália garantiu em dezembro de 2024 a multa de 15 milhões de euros contra a OpenAI, a maior multa contra a LLM  especialidade, mas foi revogada na apelação em março de 2026, a decisão ainda está em análise adicional.

### HIPAA:BAA 不是可选项(HIPAA  BAA não é opcional)

Não há acordo de parceiro de negócios assinado, não há acordo de parceiro de negócios, não há como enviar PHI para serviços de inteligência artificial externa.

### SOC 2 Tipo II  的要求(SOC 2 Tipo II)

Tipo I: controle já foi projetado e formou arquivo.
Tipo II: controlo de funcionamento válido em 612 个月内.

2026 采购默认要求 B2B 采购默认要求 Type II──Type I é起点,Type II 才是门──

常见审计关注点包括访问日志(谁看到了什么) 变更管理(如何部署) 季度风险评估,以及事件响应是否经过测试──阶段 17 · 25 审计日志可以直接复用──

### 跨框架映射(Mapa de quadros cruzados)

Uma estratégia de controle de visitas pode atender a vários quadros de controle:

| 控制 | 框架 |
|---------|-----------|
| 访问日志 | ISO 27001 A.5.15-5.18、GDPR Art. 32、HIPAA §164.312(a) |
| 变更管理 | ISO 27001 A.8.32、PCI DSS Req. 6、HIPAA 泄露通知范围 |
| 传输中加密 | ISO 27001 A.8.24、GDPR Art. 32、HIPAA §164.312(e) |
| 密钥管理 | ISO 27001 A.8.19、PCI DSS Req. 8、SOC 2 CC6.1 |

Drata、Vanta、Secureframe 等合规工具可以自动完成映射──大规模扩大后,这笔费用值得投入──

### ISO 42001: 新兴标准(ISO 42001  emergente)

Publicado em 2023, a ISO 27001 tornou-se uma exigência de compra cada vez mais comum.

### Referência de OpenAI (OpenAI)

O OpenAI  mantenha SOC 2 Tipo 2 ISO/IEC 27001:2022 ISO/IEC 27701:2019 DATA/CCPA/HIPAA(BAA) /FERPA, bem como PCI-DSS dos componentes de pagamento ChatGPT   este é o ponto de partida fundamental do mercado empresarial de 2026 ‒

### 应记住的数字 (números que você deve lembrar)

- Lei da UE sobre IA 罚款:高风险义务最高15M € / 3% ((artigo 99(4)); proibição de prática de IA ≤35M € / 7% ((artigo 99(3))
- Lei da UE sobre IA 高风险要求执行:2026 年 8 月 2 日──
- Há registos de maior IA 专项 GDPR 罚款:Clearview AI,€30.5M, holandês data protection agency,2024 年 9 月。
- Maximum LLM 专项 GDPR 罚款:OpenAI,€15M,Itália Garante,2024 年 12 月;2026 年 3 月上诉撤销──
- SOC 2 Tipo II 时间窗口:控制运行 612 个月。
- Colorado AI Act 生效日期:2026 年 6 月 30 日, por SB25B-004 从 2026 年 2 月推迟.

```figure
i4-control-matrix
```

## 动手使用(Use It)

`code/main.py`É um quadro de mapeamento de conexões que é implementado em Python:

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-compliance-matrix.md` Dependendo do grupo de clientes e da região, especificar os requisitos de estrutura e controlo.

## 练习(Exercícios)

1. 首个企业客户要求 SOC 2 Type II, HIPAA BAA 和 EU AI Act 声明, WINNING交易所所需的最低可行合规安排是什么?
2. O que é que é exigido para a entrada em risco de alta qualidade, segundo a Lei da UE sobre IA, para as três categorias de produtos de Mestrado em Direito Jurídico?
3. Você não espera que o PHI seja enviado a um fornecedor sem BAA.
4. 论证 ISO 42001 para os fornecedores de IA de mercado médio, será o                                                                                                                                                                                                                                                     
5. O Mestrado em Direito Jurídico (LLM) 审计日志字段(阶段 17 · 25) é projetado em pelo menos três quadros de controlo.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| SOC 2 Type II | “经审计的控制” | 控制运行 6–12 个月，并经独立鉴证 |
| HIPAA BAA | “医疗合同” | 业务伙伴协议，处理 PHI 所必需 |
| GDPR | “欧盟隐私” | 实时 PII 脱敏是 2026 年可辩护的标准 |
| EU AI Act | “欧盟 AI 规则” | 2026 年 8 月执行高风险要求；高风险义务 €15M / 3%，禁止性实践 €35M / 7% |
| Colorado AI Act | “美国州级 AI 法” | 2026 年 6 月 30 日生效，由 SB25B-004 推迟，要求影响评估 |
| ISO 42001 | “AI 治理” | AI 风险与透明度的新兴框架 |
| ISO 27001 | “安全 ISMS” | 信息安全管理体系基准 |
| 合格评定（Conformity assessment） | “欧盟 AI 文档包” | 高风险要求：文档、测试、日志 |
| 跨框架映射（Cross-framework mapping） | “一项控制，多个框架” | 一项策略满足多个框架控制 |

## 延伸阅读(Ler mais)

- [OpenAI 安全与隐私](https://openai.com/security-and-privacy/)Referência: 合规概况。
- [GuardionAI：2026 年 LLM 合规，ISO 42001、EU AI Act、SOC 2、GDPR](https://guardion.ai/blog/llm-compliance-guide-iso-42001-eu-ai-act-soc2-gdpr-2026)
- [Dsalta：2026 年 SOC 2 Type 2 审计指南，10 项 AI 控制](https://www.dsalta.com/resources/ai-compliance/soc-2-type-2-audit-guide-2026-10-ai-powered-controls-every-saas-team-needs)
- [EU AI Act 官方文本](https://eur-lex.europa.eu/eli/reg/2024/1689/oj)- Não, não.
- [Colorado AI Act 法案文本](https://leg.colorado.gov/bills/sb24-205)- Não, não.
- [ISO/IEC 42001:2023](https://www.iso.org/standard/81230.html)A definição de um sistema de gestão de dados é:
