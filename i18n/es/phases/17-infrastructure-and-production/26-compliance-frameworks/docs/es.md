# 合规:SOC 2、HIPAA、GDPR、PCI-DSS、EU AI Act、ISO 42001(Cumplimiento  SOC 2, HIPAA, GDPR, PCI-DSS, EU AI Act, ISO 42001)

> La cobertura de múltiples marcos es la puerta básica de las operaciones empresariales de 2026.**欧盟人工智能法案（EU AI Act）**Desde el 1 de agosto de 2024 en vigor, la mayoría de las exigencias de alto riesgo se ejecutarán desde el 2 de agosto de 2026 en la medida en que la multa por infracción de las obligaciones del sistema de alto riesgo sea de hasta 15 millones de euros o del 3% del volumen de negocios anual mundial (artículo 99 (4)); la multa por infracción de la prohibición de la IA sea de hasta 35 millones de euros o del 7% (artículo 99 (3)).**科罗拉多州人工智能法案（Colorado AI Act）** 2026  30 de junio  30 de junio  , SB25B-004                                                                                                                                                                                                                                                    **SOC 2 Type II**Es un requisito de la IA B2B; las finanzas y las tecnologías necesitan tipo II, no tipo I.**GDPR**El mayor pago de AI  especializado en el registro fue el de la Agencia Holandesa de Protección de Datos en septiembre de 2024 a Clearview AI con 30,5 millones de euros; Italia Garante en diciembre de 2024 a OpenAI con 15 millones de euros, luego fue revocada en la demanda de marzo de 2026 推理时实时 PII 脱敏是可辩辩护的标准,后清理不够──**HIPAA**适用于医疗: no hay BAA, no puede enviar PHI 发送给外部 AI 服务──**PCI-DSS**La cobertura de la IA en la interacción con los niveles de necesidad de configuración y contrato no se obtiene automáticamente.**ISO 42001**Es el primer paso en el desarrollo de la tecnología de gestión de datos en el mundo, y es el primer paso en el desarrollo de la tecnología de gestión de datos.

**Type:** Learn
**Languages:** （Python 可选；合规依靠策略与流程，而非代码）, TypeScript
**Prerequisites:** 阶段 17 · 25（安全），阶段 17 · 13（可观测性）
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- Se han establecido siete marcos relacionados con los productos de LLM en 2026 y se han adaptado a los clientes.
- 引用 EU AI Act 执行时间线:2024 年 8 月生效,2026 年 8 月执行高风险要求;说明两档罚款上限:高风险义务 15M / 3%,禁止性实践 35M / 7%──
- Explicar por qué la eliminación de PII posterior es insuficiente para satisfacer la disposición de GDPR de forma justificable, y señalar que el nivel de vulnerabilidad real es el estándar.
- 描述跨框架控制映射,例如访问控制对应 ISO 27001 A.5.15-5.18 + GDPR Art. 32 + HIPAA §164.312(a)。

## 问题(El problema)

企业客户采购要求 SOC 2 Tipo II, GDPR, HIPAA BAA, ISO 27001 和EU AI Act 合规声明──Su equipo solo SOC 2 Tipo I, distancia del Tipo II aún hay seis meses,连 GDPR 第30条记录都没开始准备──

El multi-frame cover no es un problema exclusivo de LLM, sino un problema de SaaS empresarial, superpuesto por requisitos especiales de LLM.

## 概念(El concepto)

### 七个框架 (Los siete marcos)

| 框架 | 范围 | LLM 特有要求 |
|-----------|-------|--------------------------|
| SOC 2 Type II | B2B SaaS 基准 | 对持续运行 6–12 个月的流程控制进行审计 |
| HIPAA | 美国医疗 | 必须有 BAA；未签署协议时，PHI 不能离开基础设施 |
| GDPR | 欧盟用户 | 实时 PII 脱敏、数据主体权利、第 30 条记录 |
| PCI-DSS | 支付数据 | 涉及支付的 AI 需要配置与合同 |
| EU AI Act | 服务欧盟用户 | 风险分级；高风险系统需合格评定、文档、日志 |
| Colorado AI Act | 服务科罗拉多州居民 | 影响评估、申诉权 |
| ISO 42001 | AI 治理 | 新兴标准，与 ISO 27001 配套 |

### La Ley de IA de la UE 时间线(Linea de tiempo de la Ley de IA de la UE)

- 2024 年 8 月 1 日:生效──
- 2025 年 2 月 2 日: ejecutar prohibición de la IA 实践规则──
- 2026 年 8 月 2 日: ejecutar requisitos del sistema de riesgo, incluyendo evaluación de calificación, documentos, registros y registros.
- 2027 年 8 月: aplicable a coordinar legislación

风险等级为不可接受 (prohibido) 高风险 (合格评定与日志) 有限风险 (transparencia) ✓最低风险 (no restricción) ✓ La mayoría de los programas de gestión de empresas B2B pertenecen a un ámbito de riesgo limitado; la mayoría de los programas de gestión de empresas B2B pertenecen a un ámbito de riesgo limitado; la mayoría de los programas de gestión de empresas B2B pertenecen a un ámbito de riesgo limitado; la mayoría de los programas de gestión de empresas B2B pertenecen a un ámbito de riesgo limitado; la mayoría de los programas de gestión de empresas B2B pertenecen a un ámbito de riesgo limitado; la mayoría de los programas de gestión de empresas B2B pertenecen a un ámbito de riesgo limitado; la mayoría de los programas de gestión de empresas B2B pertenecen a un ámbito de riesgo limitado.

¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢

### GDPR:实时脱敏是标准(GDPR  redacción en tiempo real es el estándar)

El proceso de liquidación, es decir, el LLM ha visto datos y ha desatendido PII, no puede constituir un arreglo de defensa, ya que el modelo ya ha contactado datos.

- LLM 调用前 realizar el reconocimiento físico.
- Una致性令牌化 (Mesh 方法) retener el significado.
- 仅存脱敏提示词,以及用户同意主动选择保留的原文──

Reciente aplicación: la agencia holandesa de protección de datos paga una multa de 30,5 millones de euros a Clearview AI en septiembre de 2024, la mayor multa registrada en la UE en materia de inteligencia artificial; Italia garantiza que la multa de 15 millones de euros a OpenAI en diciembre de 2024, la mayor multa a la UE en materia de LLM, pero que ha sido revocada en la demanda de marzo de 2026, la decisión sigue siendo objeto de un examen adicional.

### HIPAA:BAA 不是可选项(HIPAA  BAA no es opcional)

没有签署业务伙伴协议(Business Associate Agreement),就不能将PHI 发送给外部AI服务──三家超大规模云的 LLM 平台 Bedrock、Azure OpenAI、Vertex 都提供BAA──OpenAI直连API 和人类直连API也提供BA──发送PHI 前必须确认──

### SOC 2 Tipo II 的要求(SOC 2 Tipo II)

Tipo I: control has diseñado y ha formado archivos.
Tipo II: control en 612 个月内有效运行.

2026 años B2B 采购默认要求 Tipo II。Tipo I es起点,Tipo II 才是门──

常见审计关注点包括访问日志(谁看到了什么) 变更管理(如何部署) 季度风险评估,以及事件响应是否经过测试──阶段 17 · 25 审计日志的可以直接复用──

### 跨框架映射(Mapaje de marco cruzado)

Una estrategia de control de visitas puede satisfacer varios marcos de control:

| 控制 | 框架 |
|---------|-----------|
| 访问日志 | ISO 27001 A.5.15-5.18、GDPR Art. 32、HIPAA §164.312(a) |
| 变更管理 | ISO 27001 A.8.32、PCI DSS Req. 6、HIPAA 泄露通知范围 |
| 传输中加密 | ISO 27001 A.8.24、GDPR Art. 32、HIPAA §164.312(e) |
| 密钥管理 | ISO 27001 A.8.19、PCI DSS Req. 8、SOC 2 CC6.1 |

Drata, Vanta, Secureframe etc. Los instrumentos de la normativa pueden realizarse automáticamente la mapeo.

### ISO 42001: 新兴标准(ISO 42001  emergente)

Se publicó a finales de 2023, y se ha convertido en un requisito de compra cada vez más común junto con ISO 27001.

### Referencia de OpenAI (en inglés)

OpenAI  mantener SOC 2 Tipo 2 ISO/IEC 27001:2022 ISO/IEC 27701:2019 GDPR/CCPA/HIPAA(BAA) /FERPA, así como cubrir PCI-DSS de los componentes de pago de ChatGPT ;; esto es casi la puerta básica del mercado empresarial de 2026 ;;

### 应记住的数字(Números que debes recordar)

- Ley de IA de la UE 罚款:高风险义务最高15M € / 3%(Artículo 99(4)); prohibición de prácticas de IA máximo35M € / 7%(Artículo 99(3))
- La Ley de IA de la UE 高风险要求执行:2026 年 8 月 2 日──
- Tiene el mayor número de datos registrados en AI 专项 GDPR 罚款:Clearview AI,€30.5M, holandés de protección de datos, 2024年9月―
- La mayor cantidad de LLM 专项 GDPR 罚款:OpenAI,€15M,Italy Garante,2024 年 12 月;2026 年 3 月上诉撤销──
- SOC 2 Tipo II 时间窗口: control运行 612 个月。
- Colorado AI Act 生效日期:2026 年 6 月 30 日, por SB25B-004 desde 2026 年 2 月推迟.

```figure
i4-control-matrix
```

## 动手使用(Use It)

`code/main.py`Es un programa de programación de Python que se realiza con un control determinado, y se establece un marco para ello.

## 交付成果(Envío)

本课产 出  `outputs/skill-compliance-matrix.md` En función de los grupos de clientes y de la región, especifique el marco y el control necesarios.

## 练习(Ejercicios)

1. 首个企业客户要求 SOC 2 Type II, HIPAA BAA y EU AI Act 声明, WINNING交易所所需的最低可行合规安排是什么?
2. ¿Qué cambios se requieren después de entrar en alta riesgo, según la Ley de IA de la UE, en los tres tipos de productos de LLM?
3. Usted inesperadamente enviará PHI 发给没有BAA的供应商──一步一步说明事件响应流程──
4. 论证 ISO 42001 para el mercado medio de la IA 供应商, ¿es indispensable en el año 2026 ︎
5. La gestión de la gestión de la gestión de proyectos de capital de la empresa se debe a que el proyecto de gestión de proyectos de capital de la empresa sea un proyecto de desarrollo de la empresa.

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [OpenAI 安全与隐私](https://openai.com/security-and-privacy/)En el caso de las empresas, el precio de la compra es de un precio de venta.
- [GuardionAI：2026 年 LLM 合规，ISO 42001、EU AI Act、SOC 2、GDPR](https://guardion.ai/blog/llm-compliance-guide-iso-42001-eu-ai-act-soc2-gdpr-2026)
- [Dsalta：2026 年 SOC 2 Type 2 审计指南，10 项 AI 控制](https://www.dsalta.com/resources/ai-compliance/soc-2-type-2-audit-guide-2026-10-ai-powered-controls-every-saas-team-needs)
- [EU AI Act 官方文本](https://eur-lex.europa.eu/eli/reg/2024/1689/oj)Una mano de origen.
- [Colorado AI Act 法案文本](https://leg.colorado.gov/bills/sb24-205)Una mano de origen.
- [ISO/IEC 42001:2023](https://www.iso.org/standard/81230.html):AI 管理体系标准。
