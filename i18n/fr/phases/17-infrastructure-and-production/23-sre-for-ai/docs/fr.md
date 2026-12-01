# Résultats de recherche et de recherche sur les données de l'IA (en anglais seulement)

> AI SRE                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

**Type:** Learn
**Languages:** Python, TypeScript（标准库，简化的多智能体事件初步诊断模拟器）
**Prerequisites:** 阶段 17 · 13（可观测性），阶段 17 · 24（混沌工程）
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- 绘制多智能体 AI SRE 架构:监督智能体、日志/指标/运行手册专用智能体,以及人工审批门禁──
- Expliquer pourquoi l'automatisation de réparation devrait se limiter au redémarrage du Pod、 à la réinstallation, et non à une structure de services de réparation étendue.
-  pointant à l'effet de l'évaluation du modèle de NeuBird Hawkeye: deux modèles concordent pour améliorer la confiance, incongruent pour améliorer le traitement
- 引用 MIT 提前检测 89% résultat de la maladie,并说明运维约束: aucun suivi de l'opération prédiction est simplement un instrument.

## 问题(Le problème)

值班工程师凌晨3点收到警报:结账服务错误率高──他查看 Datadog、Loki、三份运行手册和部署日志──30 minutes later,才发现根因是KV 缓存增长导致VLLM内存不足(OOM)──重启 Pod 后,错误消失──

En 2026, les enquêtes peuvent être automatisées en 20 minutes. Selon le journal de l'organisation des services.

完全自主修复是另一个问题──重启 Pod:安全──扩大GPU池:策略允许时安全──重设计服务架构:绝对不行──关键是明确划出狭窄权限边界──

## 概念(Le concept)

### 多智能体架构 (architecture multi-agents)

```
             事件
              │
              ▼
          监督智能体
         /    |    \
        ▼     ▼     ▼
   日志智能体 指标智能体 运行手册智能体
        │     │     │
        └─────┴─────┘
              │
              ▼
          假设与证据
              │
              ▼
           人工审批
              │
              ▼
        行动（有限集合）
```

监督智能体将事件拆为子查询――专用智能体可访问日志搜索、PromQL、文档检索等工具――监督智能体综合结果,将假设和证据呈现给人工――人工批准或调整调查方向――

### Autonomie de la réparation

**安全的有限操作**: Retourner le Pod, restaurer le déploiement désigné, étendre la pile de ressources dans le cadre de la pré-réception, activer la fonction de la pré-réception, ouvrir la fonction.

**不安全的广泛操作**: modifier le service à étendre, modifier la limite de ressources, déployer de nouveaux codes, modifier l'IAM, modifier la base de données.

宣称设置后就不用管的说法夸大能力──随着AI SRE mature, la sécurité opérationnelle collecte se développe, mais les limites existent réellement──

### Pour les autres, il est nécessaire de prendre en compte les données de l'équipe de formation.

两个模型独立分析相同事件──如果根因判断一致,置信度较高;如果不一致,则向人工升级,同时展示两种假设──

### 运维记忆 (mémoire opérationnelle)

团队流动会在不易察觉的情况下削弱传统SRE,因为经验知识随人离开──AI SRE va fonctionner manuel et événements réapprovisionnement en données de courant, chaque fois que de nouveaux événements se produisent, il est inscrit par le test de l'intelligence.

### 事前事件预测(Prévision de l'incident)

MIT 2025 étude: LLM de formation en mode erreur en utilisant l'historique, la température et l'API, prévoit 89% de défauts en 10 à 15 minutes.

现实检查: aucune action de prédiction est simplement un instrument de calcul.

### Produits de 2026

- **Datadog Bits AI**:Datadog 內托管 SRE 助手。
- **Azure SRE Agent**Le rouge.
- **NeuBird Hawkeye**L'équipe de recherche a été créée par le gouvernement de la République de Suède.
- **PagerDuty AIOps**Le diagnostic initial et le rétablissement
- **Incident.io Autopilot**Les actions de l'entreprise sont les suivantes:

### 运行手册即代码(Livres de conduite en tant que code)

运行手册正从 Confluence 页面演进为版本化 Markdown, use symptoms、假设、验证、行动等结构化章节。 运行手册能改善RAG 检索──任何AI SRE 推进都应先将非结构化运行手册改为结构化形式──

### 应记住的数字(Les nombres que vous devriez vous souvenir)

- Le MIT 提前检测:89% 的故障,提前 1015 分钟──
- Diagnostic initial du corps intelligent: surveillance du corps intelligent + 日志/指标/运行手册 du corps intelligent + 人工。
- Sécurité automatique réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation du programme de réinitialisation de réinitialisation du programme de réinitialisation de réinitialisation de réinitialisation de réinitialisation du programme de réinitialisation de réinitialisation de réinitialisation de réinitialisation de réinitialisation de réinitialisation de réinitialisation de réinitialisation de réinitialisation.
- Pour l'évaluation de la résistance: deux modèles analysés indépendamment, l'accord augmente la confiance.

```figure
i4-incident-agents
```

## 动手使用(Utilisez-le)

`code/main.py`模拟多智能体初步诊断:日志智能体发现错误,指标智能体发现 CPU 激增,运行手册智能体匹配已知问题――监督智能体对假设排序――

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-ai-sre-plan.md` Il est basé sur l'organisation de la classe actuelle, le nombre d'événements et la maturité de l'équipe, la conception de l'AI SRE  promotion de programme 

## 练习(Les exercices)

1. 运行  référencement`code/main.py` Si le journal et l'indicateur sont différents, comment régler le contrôle de l'intelligence ?
2. Pour votre service définir trois types de sécurité, et chaque explication de la raison.
3. 编写结构化运行手册模板,包含章节、必填字段和验证命令──
4. Votre stratégie est-elle: appeler des employés à l'emploi, ou faire les deux ?
5. 论证三人团队 devrait adopter l'IA SRE en 2026 , ou encore attendre.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| AI SRE | “值班智能体” | 由 LLM 支持的事件调查与协调 |
| 监督智能体（Supervisor agent） | “编排器” | 将事件拆为子查询的顶层智能体 |
| 专用智能体（Specialized agent） | “领域智能体” | 可访问日志、指标、运行手册工具的子智能体 |
| 自动修复（Auto-remediation） | “AI 来修” | 有限的预批准动作，不是广泛重构架构 |
| 运维记忆（Operational memory） | “向量化运行手册” | 向量数据库中的复盘与运行手册，供 RAG 使用 |
| 对抗式评估（Adversarial eval） | “双模型检查” | 独立分析，一致则提高置信度 |
| NeuBird Hawkeye | “对抗式的那个” | 采用对抗式评估与记忆模式的产品 |
| Bits AI | “Datadog 的 SRE 智能体” | Datadog 托管的 AI SRE |
| 事前事件预测（Pre-incident prediction） | “提前检测” | 提前 10–15 分钟预测故障 |

## 延伸阅读(Profondir la lecture)

- [incident.io：2026 年 AI SRE 完整指南](https://incident.io/blog/what-is-ai-sre-complete-guide-2026)
- [InfoQ：以人为中心的 SRE AI](https://www.infoq.com/news/2026/01/opsworker-ai-sre/)
- [DZone：2026 年 SRE 中的 AI](https://dzone.com/articles/ai-in-sre-whats-actually-coming-in-2026)
- [Datadog Bits AI 产品页](https://www.datadoghq.com/product/bits-ai/)
- [NeuBird Hawkeye 产品页](https://www.neubird.ai/)
- [awesome-ai-sre 资源列表](https://github.com/agamm/awesome-ai-sre)
