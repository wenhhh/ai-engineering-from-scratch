# Segurança: chave, API, registros de auditoria, guardrails)

> Utilize centralized insurance library(vault), como HashiCorp Vault、AWS Secrets Manager、Azure Key Vault, eliminate key spreads, elimina keys散落。 absolutamente não coloque o credencial em arquivo de configuração、 arquivo de ambiente em versão controlada。 priorizem o uso de IAM 角色而非静态密钥,CI/CD Utilize OIDC。AI 网关模式是2026年解决方案:应用关系 → 网关 → 模型供应商,网关在运行时从保库获取凭据──在保库中,在几分钟内即获得新钥散落,无需重新部署,也无需在问谁有新密钥──轮换周期 ≤90 天,每次提交使用 TruffleHog / 保GBA / 网关 扫描 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网`api.openai.com`- Não.`api.anthropic.com`O ataque de 2026 foi um ataque à cadeia de suprimentos da Vercel: um atacante utilizou os dados de CI/CD que foram invadidos, roubou os dados ambientais de milhares de clientes.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，简化的 PII 清洗器与审计日志写入器）
**Prerequisites:** 阶段 17 · 19（AI 网关），阶段 17 · 13（可观测性）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- 列出四种密钥管理反模式:配置文件在版本控制中"",硬编码环境变量"",电子表格"",静态密钥",并指出替代方案──
- Explicar o modelo de obtenção de credenciais da biblioteca de seguros, por que é o padrão de produção de 2026:
- 实现一致性令牌化 PII 清洗器, igual valor mapeado para igual ocupando, para manter o significado
-  salientar o evento da cadeia de fornecimento da Vercel em 2026 e a sua repercussão sobre a gestão de segurança de dados de CI/CD

## 问题(O problema)

实习生提交含API 密钥的 `.env`O seu processo de rotação está no Slack, notificando a equipe, atualizando 40 arquivos de configuração, redeplocando todos os serviços.

Por outro lado, o usuário sugere que o seu código de segurança social seja 123-45-6789, e que seja enviado para a OpenAI.

Por outro lado, o pod LLM no ECS pode ser acessado a qualquer servidor da Internet.

A segurança dos serviços de LLM deve tratar estas três direções e fornecer prova posterior: o certificado de apoio da biblioteca de seguros, a limpeza de PII, a saída da rede, bem como o registro de auditoria da cadeia de provas.

## 概念(O conceito)

### 集中式保险库与 IAM 角色获取(Centro de cofre centralizado + Pulsão de papel do IAM)

**保险库（vault）**:HashiCorp Vault、AWS Secrets Manager、Azure Key Vault、GCP Secret Manager, como única fonte de confiança。

**IAM 角色（IAM role）**Aplicação: aplicação ou net关 através de seu próprio IAM Identificação, não estático chave.

**AI 网关模式（AI-gateway pattern）**: 网关在请求时从保险库获取 `OPENAI_API_KEY`                                                                                                                                                                                                                                                              

### 轮换周期 ≤90 天(Política de rotação ≤ 90 dias)

 Aplica-se a todas as APIs 密钥、保险库根令牌和CI/CD 凭证──尽可能自动轮换; 动轮换必须记录并跟踪──

### Escanagem secreta)

- **TruffleHog**A Comissão Europeia (UE) adoptou um regulamento relativo à aplicação do regime de controlo dos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados relativos aos dados.
- **GitGuardian**: produtos comerciais, índice de preconização elevado
- **Gitleaks**: Open Source, em CI Central

Cada vez que o enviar, tudo funciona.

### 零信任安全安排 (postura de confiança zero)

- O seu perfil é de acordo com o documento de crédito.
- 通過 SAML/OIDC 实现单点登录 (SOS) 💚
- Utilizando RBAC baseado em papéis ou ABAC baseado em atributos, realizar controle de acesso de pormenores.
- Use um prazo curto, por hora e não por dia.
- Verificação de estado de segurança do equipamento, apenas permite a atividade de equipamentos da empresa em disco de encriptação.

### PII / PHI 清洗(PII / PHI esfregar)

提示词离开基础设施前:

1. 执行实体识别,可用空间NER、Presidio或商业产品──
2. 遮蔽匹配实体:`"My SSN is 123-45-6789"`→ `"My SSN is [SSN_TOKEN_A3F]"`, em breve, o número será substituído por um número de ocupantes.
3. Uma致性令牌化(Mesh 方法): o mesmo valor é mapeado para o mesmo ocupante, deixe o LLM manter a relação。
4. A seleção de um Mestrado em Direito Superior é feita através de uma análise de resultados.

静态正则过器识别基本模式,NER 能识别更多,应组合使用──

### 输入与输出防护 (proteções de entrada e saída)

输入: impedir já conhecidos越狱和禁止主题, por usuário limitado.

输出: Usar o código de limpeza de chave de vazamento, por exemplo, o código de API 密钥模式、拒答上下文中的电子邮件模式, reuse分类器检查策略违规──

### 网络出站允许列表 (Redirecionado de "Redirecionado de "Redirecionado de "Redirecionado de "Redirecionado de "Redirecionado de "Redirecionado de "Redirecionado de "Redirecionado de "Redirecionado de "Redirecionado de "Redirecionado de "Redirecionado de "Redirecionado de "Redirecionado de "Redirecionado de "Redirectionado de "Redirectionado de "Redirectionado de "Redirectionado de "Redirectionado de "Redirectionado de "Redirected de " redirectionado de " redirectioned " redirectioned " redirectioned " redirectioned " redirectioned " redirectioned " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " redirection " red

LLM 服务位于专用子网:
- 允许列表:`api.openai.com`- Não.`api.anthropic.com`、 ∼ Database de dados 、 seguro de dados ∼
- 其他所有目标: abandonar.
- DNS utiliza apenas permite o resolutor de nomes de domínio dentro da lista, evitando DNS 道外传──

### 审计日志(Log de auditoria)

Para cada Mestrado em Direito Jurídico, o prazo de inscrição é de:
- Tempo.
- Utilizador e aluguer.
- 提示词哈希,出于隐私考虑不记录 原始提示词──
- Modelo e versão:
- 词元数量──
- - Não, não.
- Responder.
- Qualquer situação de segurança.

按监管要求保留:SOC 2 为 1年,HIPAA 为 6年──

### 2026 年 Vercel 事件(O incidente de 2026 Vercel)

 cadeia de fornecimento Ataque de utilização de IC / CD credenciais invadidas, roubar milhares de clientes deploídos de variações ambientais.

### 应记住的数字 (números que você deve lembrar)

- 轮换周期:≤90 天。
- Cada vez que você faz o seu trabalho, você pode fazer o seu trabalho.
- Vercel 2026:CI/CD 凭据被攻破 → Variação ambiental de vários mil clientes
- 审计日志保留:SOC 2 = 1 ano,HIPAA = 6 anos。

```figure
i4-vault-rotation
```

## 动手使用(Use It)

`code/main.py` realçar a simplificação da aplicação de ordens de conformidade para a limpeza de PII, bem como apenas o adicionamento de revisores.

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-llm-security-plan.md` Dependendo do âmbito de supervisão e do estado actual, o planejamento da transferência da biblioteca de seguros, da limpeza, da estratégia de saída e do auditório.

## 练习(Exercícios)

1. 运行 `code/main.py`, enviando duas citações da mesma SSN, confirmam que ambos obtiveram o mesmo ocupador.
2. Para a EKS, a implementação de estratégias de desenvolvimento de redes de desenvolvimento, requer a utilização de OpenAI, Anthropic e Weaviate.
3. Você encontrou a chave na história de dois anos atrás.
4. 审计日志 por dia aumento 10 GB──design reserva: 热层 30 天、温层 12 个月、冷层 6 年──
5. 论证反向令牌化,即将真实值替换回 LLM 响应,相比保留可见占位符,是否值得增加复杂性──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 保险库（Vault） | “密钥存储” | 集中式凭据管理服务 |
| IAM 角色（IAM role） | “基于身份认证” | 应用承担的角色，返回短期凭据 |
| CI/CD 的 OIDC（OIDC for CI/CD） | “云签发令牌” | CI 中不用静态密钥，通过 OIDC 建立身份 |
| TruffleHog / GitGuardian / Gitleaks | “密钥扫描器” | 提交时检测密钥 |
| RBAC / ABAC | “访问控制” | 基于角色与基于属性的控制 |
| PII 清洗（PII scrubbing） | “数据遮蔽” | 移除敏感实体或将其令牌化 |
| 一致性令牌化（Consistent tokenization） | “稳定占位符” | 同一值每次映射为同一令牌 |
| Mesh 方法（Mesh approach） | “Mesh 令牌化” | 保留语义的令牌化模式 |
| 出站允许列表（Egress whitelist） | “出站白名单” | 仅可访问获准域名 |
| 审计日志（Audit log） | “不可变历史” | 用于合规的仅追加记录 |

## 延伸阅读(Ler mais)

- [Doppler：高级 LLM 安全](https://www.doppler.com/blog/advanced-llm-security)
- [Portkey：通过密钥引用管理 LLM API 密钥](https://portkey.ai/blog/secret-references-ai-api-key-management/)
- [Datadog：LLM 防护最佳实践](https://www.datadoghq.com/blog/llm-guardrails-best-practices/)
- [JumpServer：2026 年密钥管理最佳实践](https://www.jumpserver.com/blog/secret-management-best-practices-2026)
- [Microsoft Presidio](https://github.com/microsoft/presidio):PII 检测和匿名化──
- [HashiCorp Vault 文档](https://developer.hashicorp.com/vault/docs)
