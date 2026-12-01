# 合规:SOC 2、HIPAA、GDPR、PCI-DSS、EU AI Act、ISO 42001(Conformité  SOC 2, HIPAA, GDPR, PCI-DSS, EU AI Act, ISO 42001)

> La couverture multi-cadres est l'ouverture de base des échanges d'entreprises en 2026.**欧盟人工智能法案（EU AI Act）**Depuis le 1er août 2024, la plupart des exigences de risque élevé sont exécutées à partir du 2 août 2026. Les sanctions imposées par les infractions à l'obligation de système de risque élevé ne peuvent atteindre que 15 millions d'euros ou 3% du volume annuel mondial de l'activité (article 99 (4)); les sanctions imposées par les infractions à l'interdiction de l'IA ne peuvent atteindre que 35 millions d'euros ou 7% (article 99 (3)).**科罗拉多州人工智能法案（Colorado AI Act）**Le 30 juin 2026 , SB25B-004 sera fixé à la date de retard de la 2e de janvier 2026; exige que le système de haute réserve soit évalué et qu'il soit accordé au droit de présenter une plainte à la décision de l'IA.**SOC 2 Type II**C'est une exigence de l'IA B2B; les technologies financières et technologiques ont besoin de type II, et non de type I.**GDPR**Le plus gros paiement de l'AI en particulier enregistré est le paiement par l'organisme néerlandais de protection des données de Clearview AI à 30,5 M€ en septembre 2024; l'Italie Garante à OpenAI à 15 M€ en décembre 2024, puis le retrait de la plainte en mars 2026[6].**HIPAA**适用于医疗: pas de BAA, ne peut pas envoyer de PHI 发送给外部AI服务──**PCI-DSS**La couverture des niveaux d'interaction entre l'IA et les contrats ne s'effectue pas automatiquement.**ISO 42001**Il est également important de noter que les normes de gestion de l'IA sont en vigueur dans le cadre de la norme ISO 27001 et de la norme ISO 27001 et sont en cours de mise en œuvre pour les besoins d'achat.

**Type:** Learn
**Languages:** （Python 可选；合规依靠策略与流程，而非代码）, TypeScript
**Prerequisites:** 阶段 17 · 25（安全），阶段 17 · 13（可观测性）
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- L'année 2026 a été marquée par sept cadres liés aux produits LLM et sera mis en place pour répondre aux besoins des clients.
- 引用 EU AI Act 执行时间线:2024 年 8 月生效,2026 年 8 月执行高风险要求;说明两档罚款上限:高风险义务 €15M / 3%,禁止性实践 €35M / 7%──
-  expliquer pourquoi les PII                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      
- 描述跨框架控制映射, ex.访问控制对应 ISO 27001 A.5.15-5.18 + RGPD Art. 32 + HIPAA §164.312 (a) 

## 问题(Le problème)

企业客户采购要求 SOC 2 Type II、GDPR、HIPAA BAA、ISO 27001 和EU AI Act 合规声明── Votre équipe n'est que SOC 2 Type I, distance de type II est encore six mois,连 GDPR 第30条 条记录都没开始准备────

Les projets de recherche de l'année 2026 ne sont pas des questions de gestion de la gestion de la gestion de ressources humaines, mais des questions de gestion de la gestion de ressources humaines.

## 概念(Le concept)

### 七个框架(Les sept cadres)

| 框架 | 范围 | LLM 特有要求 |
|-----------|-------|--------------------------|
| SOC 2 Type II | B2B SaaS 基准 | 对持续运行 6–12 个月的流程控制进行审计 |
| HIPAA | 美国医疗 | 必须有 BAA；未签署协议时，PHI 不能离开基础设施 |
| GDPR | 欧盟用户 | 实时 PII 脱敏、数据主体权利、第 30 条记录 |
| PCI-DSS | 支付数据 | 涉及支付的 AI 需要配置与合同 |
| EU AI Act | 服务欧盟用户 | 风险分级；高风险系统需合格评定、文档、日志 |
| Colorado AI Act | 服务科罗拉多州居民 | 影响评估、申诉权 |
| ISO 42001 | AI 治理 | 新兴标准，与 ISO 27001 配套 |

### Loi sur l'IA de l'UE 时间线(Ligne de temps de l'IA de l'UE)

- 2024 年 8 月 1 日:生效──
- 2025 年 2 月 2 日: exécution prohibitive de l'IA 实践规则──
- 2026 年 8 月 2 日:执行高风险系统要求, comprenant les évaluations de qualification, les documents, les journaux.
- 2027 年 8 月: applicable à la coordination législative

La plupart des entreprises B2B LLM SaaS appartiennent à un scope de risque limité; les entreprises, les prêts, l'éducation, la législation, l'immigration et les services de base entrent dans le scope de risque élevé.

¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢

### RGPD:实时脱敏是标准(RGPD  rédaction en temps réel est la norme)

Le fait de se débarrasser des données, c'est-à-dire que le LLM a vu des données et a été détaché des PII, ne peut constituer un arrangement défensible, car le modèle a déjà été contacté par les données.

- LLM 调用前 réaliser la reconnaissance physique.
- Unité de la mise en œuvre de la loi
- 仅存脱敏提示词,以及用户同意主动选择保留的原文──

Récemment appliqué: l'organisme néerlandais de protection des données a été condamné à une amende de 30,5 millions d'euros pour Clearview AI en septembre 2024; l'Italie a été condamnée à une amende de 15 millions d'euros pour OpenAI en décembre 2024; la garante italienne a été condamnée à une amende de 15 millions d'euros pour OpenAI en décembre 2024; elle a été révoquée dans sa requête en mars 2026, la décision étant toujours en cours d'examen.

### HIPAA:BAA 不是可选项(HIPAA  BAA n'est pas facultatif)

没有签署业务伙伴协议(Business Associate Agreement),就不能将PHI 发送给外部AI服务──三家超大规模云的 LLM 平台 Bedrock、Azure OpenAI、Vertex 都提供BAA──OpenAI直连API 和人类直连API也提供BA──发送PHI 前必须确认──

### SOC 2 Type II 的要求(SOC 2 Type II)

Type I: contrôle déjà conçu et formé un dossier.
Type II: contrôle en cours de fonctionnement pendant 6 à 12 mois.

2026 采购默认要求 Type II──Type I est de mise en place,Type II 才是门──

常见审计关注点包括访问日志(谁看到了什么) 变更管理(如何部署) 季度风险评估,以及事件响应是否经过测试──阶段 17 · 25 审计日志的可以直接复用──

### 跨框架映射(Mapping à travers le cadre)

Une stratégie de contrôle de visite peut répondre à plusieurs cadres de contrôle:

| 控制 | 框架 |
|---------|-----------|
| 访问日志 | ISO 27001 A.5.15-5.18、GDPR Art. 32、HIPAA §164.312(a) |
| 变更管理 | ISO 27001 A.8.32、PCI DSS Req. 6、HIPAA 泄露通知范围 |
| 传输中加密 | ISO 27001 A.8.24、GDPR Art. 32、HIPAA §164.312(e) |
| 密钥管理 | ISO 27001 A.8.19、PCI DSS Req. 8、SOC 2 CC6.1 |

Les drata, Vanta, Secureframe et autres outils de conformité peuvent être automatiquement réalisés.

### ISO 42001: nouveaux standards (ISO 42001  émergents)

Il est publié à la fin de l'année 2023 et est devenu, avec ISO 27001, un requête d'achat de plus en plus courante. Il s'agit d'un cadre de gestion de l'IA, couvrant la gestion des risques, la qualité des données, la transparence et la surveillance artificielle.

### Résumé du projet de loi de l'OpenAI

L'OpenAI  maintient le SOC 2 Type 2 ‧ISO/IEC 27001:2022 ‧ISO/IEC 27701:2019 ‧GDPR/CCPA/HIPAA(BAA) /FERPA, ainsi que le PCI-DSS des composants de paiement ChatGPT │

### 应记住的数字(Les nombres que vous devriez vous souvenir)

- Loi sur l'IA de l'UE 罚款:高风险义务最高 de 15 M€ / 3%(article 99(4)); prohib性实践 maximum de 35 M€ / 7%(article 99(3))
- Loi sur l'IA de l'UE 高风险要求执行:2026 年 8 月 2 日──
- Une amende de 30 millions d'euros pour la protection des données en Hollande, en septembre 2024.
- La loi de l'Union européenne sur les droits de l'homme et de la femme (GDR) est une loi de l'Union européenne sur les droits de l'homme et de la femme.
- SOC 2 Type II 时间窗口: contrôle运行 612 个月。
- Loi sur l'IA du Colorado 生效日期:2026 年 6 月 30 日, par SB25B-004 du 2 月 2026 年推迟。

```figure
i4-control-matrix
```

## 动手使用(Utilisez-le)

`code/main.py`C'est le cas de Python:

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-compliance-matrix.md` Il est basé sur les clients et les régions, spécifiant les cadres et les contrôles nécessaires.

## 练习(Les exercices)

1. 首个企业客户要求 SOC 2 Type II, HIPAA BAA 和 EU AI Act 声明, 赢得交易所需的最低可行合规安排是什么?
2. En vertu de la loi sur l'IA de l'UE, quelles modifications sont requises pour les trois catégories de produits de la formation professionnelle à risque ?
3. Vous allez émettre des PHI à des fournisseurs sans BAA.
4. 论证 ISO 42001 pour les fournisseurs d'IA sur le marché moyen, est-ce qu'il est indispensable en 2026 ?
5. Le projet de loi de l'AML est présenté dans les trois cadres de contrôle.

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [OpenAI 安全与隐私](https://openai.com/security-and-privacy/): référence à la situation de la société civile
- [GuardionAI：2026 年 LLM 合规，ISO 42001、EU AI Act、SOC 2、GDPR](https://guardion.ai/blog/llm-compliance-guide-iso-42001-eu-ai-act-soc2-gdpr-2026)
- [Dsalta：2026 年 SOC 2 Type 2 审计指南，10 项 AI 控制](https://www.dsalta.com/resources/ai-compliance/soc-2-type-2-audit-guide-2026-10-ai-powered-controls-every-saas-team-needs)
- [EU AI Act 官方文本](https://eur-lex.europa.eu/eli/reg/2024/1689/oj)Une main de source.
- [Colorado AI Act 法案文本](https://leg.colorado.gov/bills/sb24-205)Une main de source.
- [ISO/IEC 42001:2023](https://www.iso.org/standard/81230.html):AI 管理体系标准。
