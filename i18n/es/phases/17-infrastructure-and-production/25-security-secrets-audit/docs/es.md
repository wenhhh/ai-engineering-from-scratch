# Seguridad: clave, API  clave de cambio, auditoría y protección

> Utiliza una validez de seguros centralizada, como HashiCorp Vault, AWS Secrets Manager, Azure Key Vault, elimina la clave dispersa, no debe colocar su validez en un archivo de configuración, o en un archivo electrónico controlado de versión. Utiliza la clave de IAM como clave no estática, CI/CD. Utiliza OIDC.`api.openai.com`¿Qué es esto?`api.anthropic.com`Para bloquear el tráfico de todas las demás emisoras, el evento de alerta de 2026 fue un ataque a la cadena de suministro de Vercel: los atacantes utilizaron los datos de CI/CD que habían sido atacados, robando el medio ambiente de miles de clientes.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，简化的 PII 清洗器与审计日志写入器）
**Prerequisites:** 阶段 17 · 19（AI 网关），阶段 17 · 13（可观测性）
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 列出四种密钥管理反模式: version controlled配置文件,硬编码环境变量,电子表格,静态密钥,并指出替代方案,
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- 实现一致性令牌化的 PII 清洗器, el mismo valor se mapea como el mismo ocupando, para conservar el significado.
- nota el evento de la cadena de suministro de Vercel en 2026, así como su revelación sobre la gestión de la seguridad de los datos de CI/CD 

## 问题(El problema)

实习生 ha presentado contenidos API 密钥 `.env`, luego se eliminó rápidamente. Pero la clave ya entró en la historia de Git, GitGuardian la exploración lo encontró. Su proceso de cambio está en Slack. Notificar al equipo, actualizar 40 archivos de configuración, volver a desplegar todos los servicios.

Por otro lado, el usuario de la información de usuario (en inglés) tiene un código de seguridad social (en inglés) de 123-45-6789, y no se ha enviado a OpenAI.

Por otra parte, el pod de LLM en el grupo EKS puede acceder a cualquier ordenador de Internet.

La seguridad de los servicios de LLM debe tratar estas tres direcciones y después proporcionar pruebas: acreditación de apoyo de la biblioteca de seguros, PII, limpieza, salida de la red, así como el diario de auditoría de la cadena de pruebas.

## 概念(El concepto)

### 集中式保险库与 IAM 角色获取(Bolsa centralizada + Pull de rol de IAM)

**保险库（vault）**: HashiCorp Vault、AWS Secrets Manager、Azure Key Vault、GCP Secret Manager, como única fuente de confianza。

**IAM 角色（IAM role）**Aplicación: aplicaciones o net关 a través de su propia IAM Identificación, y no clave estática.

**AI 网关模式（AI-gateway pattern）**: 网关在请求时从保险库获取 `OPENAI_API_KEY` Después de la renovación de la caja de seguros, la próxima vez que se solicite obtener una nueva clave, no se necesita volver a desplegar

### 轮换周期 ≤90 天(Política de rotación ≤ 90 días)

 Aplicable a todas las API 密钥、保险库根令牌和CI/CD 凭证──尽可能自动轮换; manual轮换必须记录并跟踪──

### 密钥扫描(escaneo secreto)

- **TruffleHog**• para la presentación de la aplicación de la norma de expresión y la evaluación de la información.
- **GitGuardian**: productos comerciales, índice de precisión alto
- **Gitleaks**: Open Source, en el centro de CI

Cada vez que se envían, se ejecutan.

### 零信任安全安排 (Posición de cero confianza)

- El número de empresas que tienen un contrato de crédito se reduce a un 50% en el año.
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- Utilizando RBAC basado en el papel o ABAC basado en la propiedad, lograr el control de acceso de la gran cantidad de datos.
- Utilizaciones de corto plazo, según el tiempo y no el tiempo.
- Control de seguridad de los dispositivos, sólo permite activar los dispositivos de la compañía en el disco de cifrado ∙

### PII / PHI 清洗(PII / PHI limpieza)

提示词离开基础设施前:

1. 执行实体识别,可用空间NER、Presidio o productos comerciales。
2. 遮蔽匹配实体:`"My SSN is 123-45-6789"`¿ Qué es esto ?`"My SSN is [SSN_TOKEN_A3F]"`, ¡¡¡¡ ¡¡¡ ¡¡ ¡¡ ¡¡¡ ¡¡ ¡¡¡ ¡¡¡ ¡¡¡ ¡¡¡ ¡¡¡ ¡¡¡ ¡¡¡ ¡¡¡¡ ¡¡¡ ¡¡¡¡ ¡¡¡ ¡¡¡ ¡¡¡ ¡¡¡¡¡ ¡¡¡¡¡ ¡¡¡¡¡ ¡¡¡¡¡¡¡¡ ¡¡¡¡¡¡ ¡¡¡¡¡¡ ¡¡¡¡¡ ¡¡¡¡¡ ¡¡¡¡ ¡¡¡¡ ¡¡¡¡¡ ¡¡¡ ¡¡¡¡ ¡¡¡ ¡¡¡¡ ¡¡ ¡¡¡ ¡¡¡ ¡¡¡ ¡¡¡ ¡¡ ¡¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡ ¡
3. Una致性令牌化(Mesh 方法): el mismo valor se asigna para el mismo ocupante, hacer LLM mantener relaciones。
4. • Capacidad para la realización de la MLL

静态正则过器识别基本模式,NER 能识别更多,应组合使用──

### 输入与输出防护 (protecciones de entrada y salida)

输入: bloquear el número de personas que han sido arrestadas y prohibir el tema, según el número de usuarios limitados.

输出: utilizar el código de limpieza de la clave de fuga, por ejemplo, el código de API 密钥模式、 rechazar el código de correo electrónico en el texto siguiente, reutilizar la estrategia de inspección de los ordenadores de clasificación 

### 网络出站允许列表 (lista blanca de salida de red)

LLM 服务位于专用子网:
- 允许列表:`api.openai.com`¿Qué es esto?`api.anthropic.com`、 ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼ ∼  ∼   ∼ ∼ ∼ ∼ ∼ ∼   ∼ ∼     ∼ ∼   ∼ ∼            ∼                                                          
- 其他所有目标: dejarlo
- El uso de DNS sólo permite que los resuelvadores de la lista dentro de dominio, evitar DNS 道外传──

### 审计日志(Log de auditoría)

Para cada LLM 调用保留不可变日志, incluye:
- 时间──
- Usuario y arrendatario.
- 提示词哈希,出于隐私考虑不记录原始提示词──
- 模型与版本──: el modelo y la versión
- 词元数量──
- ¿Qué es esto?
- ¿Qué es eso?
- 任何防护触发情况──

按监管要求保留:SOC 2 为 1年,HIPAA 为 6年──

### 2026 años Vercel 事件(El incidente de 2026 Vercel)

 La cadena de suministro ataca utilizando los títulos de CI/CD que han sido invadidos, robando miles de clientes de la empresa.

### 应记住的数字(Números que debes recordar)

- 轮换周期:≤90 天。
- Cada vez que envíe un sonido:
- Vercel 2026:CI/CD 凭据被攻破 → Muchos miles de clientes han sufrido una pérdida de información sobre el medio ambiente.
- 审计日志保留:SOC 2 = 1 año,HIPAA = 6 años。

```figure
i4-vault-rotation
```

## 动手使用(Use It)

`code/main.py` la simplificación de la orden de conformidad de las PII                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                

## 交付成果(Envío)

本课产 出  `outputs/skill-llm-security-plan.md` De acuerdo con el ámbito de la supervisión y el estado actual, la planificación de la transferencia de la caja de seguros, la limpieza, la estrategia de salida y el diario de auditoría.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, enviando dos citas de la misma SSN, confirma que ambos obtuvieron el mismo ocupante.
2. Para EKS de la estrategia de desarrollo de la red de salida de la implementación de vLLM, necesita utilizar OpenAI, Anthropic y Weaviate.
3. ¿Encuentras la clave en la historia de dos años atrás? ¿Reacción correcta es la de cambio de clave?
4. 审计日志 por día incremento 10 GB──design retención
5. 论证反向令牌化,即将真实值替换回 LLM 响应,相比保留可见占位符,是否值得增加复杂性──

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [Doppler：高级 LLM 安全](https://www.doppler.com/blog/advanced-llm-security)
- [Portkey：通过密钥引用管理 LLM API 密钥](https://portkey.ai/blog/secret-references-ai-api-key-management/)
- [Datadog：LLM 防护最佳实践](https://www.datadoghq.com/blog/llm-guardrails-best-practices/)
- [JumpServer：2026 年密钥管理最佳实践](https://www.jumpserver.com/blog/secret-management-best-practices-2026)
- [Microsoft Presidio](https://github.com/microsoft/presidio):PII 检测和匿名化──
- [HashiCorp Vault 文档](https://developer.hashicorp.com/vault/docs)
