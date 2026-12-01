# Sécurité: clé, API, journal d'audit, garde-corps)

> Utilisation de la clé d'assurance et non statique du rôle de l'IAC, de la clé de la clé de la clé de la clé de l'assurance et de la clé de la clé de la clé de la clé de l'assurance. Utilisation de la clé d'assurance et non statique de l'IAC. Utilisation de la clé de la clé de l'IAC. Utilisation de la clé de l'IAC. Utilisation de la clé de l'IAC. Utilisation de la clé de l'IAC. Utilisation de la clé de l'IAC. Utilisation de la clé de l'IAC. Utilisation de la clé de l'IAC. Utilisation de la clé de l'IAC. Utilisation de la clé de l'IAC. Utilisation de la clé de l'IAC. Utilisation de la clé de l'IAC. Utilisation de la clé de l'IAC. Utilisation de la clé de l'IAC. Utilisation de la clé de l'IAC. Utilisation de la clé de l'IAC.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U.U`api.openai.com`- Je suis là.`api.anthropic.com`L'attaque de la chaîne de fourniture de Vercel en 2026: un attaquant a utilisé des informations de CI/CD envahissantes, en volant des milliers de variables environnementales de la clientèle déployée.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，简化的 PII 清洗器与审计日志写入器）
**Prerequisites:** 阶段 17 · 19（AI 网关），阶段 17 · 13（可观测性）
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- 列出四种密钥管理反模式: config文件在版本控制中的配置文件、硬编码环境变量、电子表格、静态密钥,并指出替代方案──
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- 实现一致性令牌化的 PII 清洗器, la même valeur est mappée en même position, pour conserver la signification.
- ), souligne l'événement de la chaîne d'approvisionnement de Vercel en 2026 et son révélation sur la gestion de la sécurité des données de CI/CD.

## 问题(Le problème)

实习生 a soumis une API contenant des clés `.env`Le système de gestion de la gestion de la gestion des données a été supprimé rapidement. Mais la clé est entrée dans l'histoire de la gestion de la gestion de données.

D'autre part, le terme de référence de l'utilisateur contient le code de sécurité sociale de l'utilisateur (SSN) est 123-45-6789, et il a été envoyé à OpenAI.

D'autre part, le module de l'ECS peut être consulté par n'importe quel hôte Internet.

La sécurité des services de LLM doit traiter ces trois aspects et fournir une preuve après les faits: les justificatifs de soutien de la bibliothèque d'assurance, les PII, le nettoyage, le déploiement du réseau, ainsi que le journal d'audit de la chaîne de preuve.

## 概念(Le concept)

### 集中式保险库与 IAM 角色获取(troupeau centralisé + tirage du rôle de l'IAM)

**保险库（vault）**:HashiCorp Vault、AWS Secrets Manager、Azure Key Vault、GCP Secret Manager, en tant qu'unique source de confiance。

**IAM 角色（IAM role）**L'application ou le net关 passe par son propre IAM Identity Certificate, et non par la clé statique.

**AI 网关模式（AI-gateway pattern）**: Réservation de la demande de l'assurance`OPENAI_API_KEY` Après le changement de la caisse d'assurance, la prochaine fois que vous demandez, vous obtenez une nouvelle clé, sans avoir besoin de la réimplanter

### 轮换周期 ≤90 天(Policy de rotation ≤ 90 jours)

 s'applique à toutes les API 密钥、保险库根令牌和CI/CD 凭证──尽可能自动轮换; manuel轮换必须记录并跟踪──

### 密钥扫描(le scan secret)

- **TruffleHog**: pour le dépôt de l'utilisation des règles d'expression et de contrôle.
- **GitGuardian**: produits commerciaux, taux de précision élevé
- **Gitleaks**: ouverture, dans le CI

Chaque fois que vous soumettez, vous faites le test jusqu'à la nouvelle clé.

### 零信任安全安排 (posture de confiance zéro)

- Les comptes doivent être vérifiés.
- 通过 SAML/OIDC 实现单点登录 (en anglais seulement)
- Utilisation de RBAC basé sur le rôle ou ABAC basé sur l'attribut, réaliser le contrôle de la petite taille.
- Utiliser des ordres à court terme, selon le temps et non le temps.
- L'état de sécurité de l'appareil de vérification, ne permet que l'activation des appareils de la société de disque crypté.

### PII / PHI 清洗(PII / PHI détermineur)

提示词离开基础设施前:

1. 执行实体识别, disponible dans les espaces de la NER, du présidium ou des produits commerciaux.
2. 遮蔽匹配实体:`"My SSN is 123-45-6789"`- Je suis là.`"My SSN is [SSN_TOKEN_A3F]"`, Imminente numéro de remplacement pour le lieu de la place.
3. Unité de formation professionnelle (Mesh 方法): la même valeur est représentée par un même nombre de postes, laissez le LLM conserver la relation.
4. L'exécution de la demande de formation en droit

静态正则过器识别基本模式,NER 能识别更多,应组合使用──

### 输入与输出防护(Rèles de protection entre les entrées et les sorties)

输入: bloquer déjà connu越狱和禁止主题, selon le flux d'utilisateurs.

输出: utiliser le modèle de l'e-mail de l'API 密钥模式, rejeter la réponse dans le texte ci-dessous, reutiliser la stratégie de vérification des catégories de données.

### 网络出站允许列表(liste blanche de sortie du réseau)

LLM 服务位于专用子网:
- 允许列表:`api.openai.com`- Je suis là.`api.anthropic.com`、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、    、                                                                                                                                                                                                                                                                                 
- 其他所有目标: abandonné
- Le DNS utilise uniquement des résolvateurs de l'intérieur du domaine, éviter la transmission extérieure du DNS.

### 审计日志(Log d'audit)

Pour chaque LLM, il est nécessaire de conserver un registre indéfectible, comprenant:
- Le temps est venu.
- Utilisateur et locataire
- 提示词哈希,出于隐私考虑不记录原始提示词──
- 模型与版本──
- 词元数量──
- Je suis en train de le faire.
- Je suis là.
- Toutes les situations de protection.

按监管要求保留:SOC 2 为 1年,HIPAA 为 6年──

### 2026: l'incident de Vercel

 attaque de la chaîne d'approvisionnement en utilisant des certificats CI/CD qui ont été attaqués, en volant des milliers de clients déployés environnementaux.

### 应记住的数字(Les nombres que vous devriez vous souvenir)

- 轮换周期:≤90 天。
- Chaque fois que vous soumettez une analyse:
- Vercel 2026:CI/CD 凭据被攻破 → Le nombre de milliers de clients environnementaux changeant a été révélé.
- 审计日志保留:SOC 2 = 1 année,HIPAA = 6 années。

```figure
i4-vault-rotation
```

## 动手使用(Utilisez-le)

`code/main.py` réaliser une simplification du processus de mise en conformité des ordonnances de nettoyage des données personnelles, ainsi que des journaux d'audit supplémentaires.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-llm-security-plan.md` Il est basé sur la portée de la surveillance et l'état actuel, la planification de la migration de la bibliothèque d'assurance, des machines à nettoyer, des stratégies de sortie et des journaux d'audit.

## 练习(Les exercices)

1. 运行  référencement`code/main.py`, envoyer deux citations du même SSN, confirmer que les deux ont obtenu le même poste.
2. Pour le développement de la stratégie de mise en réseau de l'EKS, il faut utiliser OpenAI, Anthropic et Weaviate.
3. Vous avez trouvé la clé dans l'histoire de deux ans.
4. 审计日志 augmentation quotidienne de 10 Go. 设计保留分层:热层 30 天、温层 12 个月、冷层 6 年。
5. 论证反向令牌化,即将真实值替换回 LLM 响应,相比保留可见占位符,是否值得增加复杂性──

## 关键术语(Conditions clés)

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

## 延伸阅读(Profondir la lecture)

- [Doppler：高级 LLM 安全](https://www.doppler.com/blog/advanced-llm-security)
- [Portkey：通过密钥引用管理 LLM API 密钥](https://portkey.ai/blog/secret-references-ai-api-key-management/)
- [Datadog：LLM 防护最佳实践](https://www.datadoghq.com/blog/llm-guardrails-best-practices/)
- [JumpServer：2026 年密钥管理最佳实践](https://www.jumpserver.com/blog/secret-management-best-practices-2026)
- [Microsoft Presidio](https://github.com/microsoft/presidio):PII 检测和匿名化。
- [HashiCorp Vault 文档](https://developer.hashicorp.com/vault/docs)
