# LLM 生产环境的混沌工程 (ingénierie du chaos pour la production de LLM)

> Dès 2026, le projet de gestion de chaos est devenu une pratique indépendante. Avant de s'exécuter dans la production, il doit disposer d'un SLI/SLO/chaîne/indicateur/journal clair, de roulements automatiques, de manuels de fonctionnement et de mécanismes de travail. L'architecture a quatre plans: plan de contrôle, de réglage des expériences, de plan d'objectif, de service, d'infrastructure, de stockage de données, de sécurité, de contrôle des flux de données, de contrôle des flux de données, de contrôle des signaux, de chaîne de contrôle, de contrôle des circuits de données, ainsi que de contrôle des circuits de données, utilisés pour l'ensemble du projet de loi. Chaque jour, le budget d'erreur dépasse le temps prévu, le taux de consommation dépasse le 2 fois, le taux de désabonnement des expériences est suspendu; la chaîne de contrôle et la trace sont utilisées pour éliminer le bruit de la police, les systèmes de contrôle de journées, les outils de stockage de données, les tests de contrôle de journées, les tests de temps de travail, les tests de dépôt de temps et de travail, les tests de dépôt de temps, les tests de dépôt de temps, les tests de dépôt et de dépôt de temps, les tests de dépôt de temps, les tests de dépôt de temps et de dépôt de temps.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，简化的混沌实验运行器）
**Prerequisites:** 阶段 17 · 23（AI 的 SRE），阶段 17 · 13（可观测性）
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- 列出五项混沌工程前提:SLI/SLO、可观测性、回滚、运行手册、值班,并解释为什么缺少任何一项都破坏实践──
- 図図制御、目標、安全、可观测性四平面, ainsi que de retour à l'angle de SLO
- 列出五种LLM特有实验:内存过载、网络故障、提供商中断、形提示词、KV 驱逐风暴──
- Selon la technique, il faut choisir les outils.

## 问题(Le problème)

Le test de chaos du service traditionnel est devenu très mature, le service LLM a augmenté un nouveau mode d'échec. Il contient des caractères 4K.

Ces problèmes ne se produisent pas dans les tests unitaires.

## 概念(Le concept)

### Préalable à la mise en œuvre de la politique de sécurité

缺少以下条件时, ne pas faire l'expérience de chaos dans la production:

1. **SLI/SLO**: Definit service class indice et objectif
2. **可观测性（observability）**:链路、指标、日志 est connecté à la carte de l'appareil
3. **自动回滚（automated rollback）**Résumé: Étapes 17 · 20
4. **运行手册（runbooks）**: structurée, voir la section 17 · 23。
5. **值班（on-call）**Quelqu'un est responsable de la réponse.

Il manque tout, l'expérience du chaos peut devenir un événement réel.

### Quatre plans + retour d'information)

**控制平面（control plane）**: expérience de référencement, comme Litmus 工作流、Chaos Mesh 调度、Harness UI。

**目标平面（target plane）**Le système de gestion des données est un système de gestion des données.

**安全平面（safety plane）**: arrêtez d'ouvrir, arrêtez de fermer les fenêtres, limiter la portée de l'action, éviter de faire des erreurs budgétaires.

**可观测性平面（observability plane）**: habituel indiquant plus trace-ID 关联, utilisé pour distinguer le chaos induisant la faillite et la faillite naturelle

**反馈环路（feedback loop）**: sera trouvé pour SLO 调整、运行手册更新和代码修复。

### Les gardiens sont obligatoires)

- **消耗速率告警（burn-rate alert）**: Les dépenses budgétaires quotidiennes dépassent les 2 fois les prévisions, suspendu l'expérience.
- **抑制窗口（suppression windows）**: pendant l'expérimentation, la silence est affectée par la police non expérimentée.
- **trace-ID 关联（trace-ID correlation）**Toutes les expériences induisent des erreurs avec des étiquettes, facilite le retour du personnel.

### 五种 LLM 特有实验 (cinq expériences spécifiques à la LLM)

1. **内存过载（memory overload）**Le service de surveillance est un service de surveillance, ou un service de surveillance.

2. **网络故障（network failure）**: coupure de la connexion des fournisseurs et des réseaux.

3. **提供商中断模拟（provider outage simulation）**:让 OpenAI 100% 返回 429──观察路由是否故障转移到人类,参见阶段 17 · 16、19──

4. **畸形提示词（malformed prompt）**: injection pour faire un blocage de la charge, par exemple un emplacement profond en Unicode, un super grand UTF-8 code point, pour observer si une seule requête est accrochée à un processus de travail,

5. **KV 驱逐风暴（KV eviction storm）**Le gouvernement a décidé de mettre fin à la réforme de la situation en matière de logement et de logement.

### La suite

- **每周**Dans un environnement pré-édition, des expériences de petite échelle peuvent également être réalisées en utilisant 5% du flux de production.
- **每月**Pour les situations spécifiques, les équipes participent à la révision et à la révision.
- **每季度**Le projet de loi de la Commission sur les droits de l'homme est un projet de loi de la Commission.

### 工具(outils)

- **Harness Chaos Engineering**Les produits commerciaux, l'IA, les expériences suggèrent, réduisent la portée de l'impact, intégrent les instruments de gestion de l'information et de l'information.
- **LitmusChaos**Le projet de formation de la CNF, basé sur Kubernetes 工作流──
- **Chaos Mesh**Le projet de la CNCF, en utilisant Kubernetes
- **Gremlin**: produits commerciaux, soutien large
- **AWS FIS**- Je suis là .**Azure Chaos Studio**:托管云产品。

### 从小处开始(Commençant petit)

Première expérience: mettre fin à un Pod de décodage en continu, observer le redirigement et le redressement. Si elle est efficace et semble sûre, elle se réintroduit dans le chaos du réseau.

La première expérience de LLM: faire en sorte qu'un fournisseur continue à 5 minutes de retour 429, observer le retour.

### 应记住的数字(Les nombres que vous devriez vous souvenir)

- 4 plans: contrôle, objectif, sécurité, capacité d'observation
- Rate de consommation: 2 fois la valeur de la consommation budgétaire quotidienne prévue.
- 节奏: chaque semaine, chaque mois, chaque année, chaque mois, chaque mois.
- Il y a aussi des projets de recherche en ligne, qui ont été réalisés par des chercheurs.

```figure
i4-chaos-guard
```

## 动手使用(Utilisez-le)

`code/main.py`模拟三带安全平面门禁的混沌实验,报告哪些实验会触发消耗速率停止──

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-chaos-plan.md` il est basé sur la maturité et le service, choisir les trois premiers expériences et outils

## 练习(Les exercices)

1. 运行  référencement`code/main.py`Quelles expériences ont été interdites pour la consommation de gaz ?
2. Pour RAG service design basé sur vLLM, les cinq premières expériences de chaos comprennent des critères de réussite.
3. Comment déterminer si la cause de l'expérience est un défaut naturel ou un chaos ?
4. 论证混沌 devrait être en production ou seulement en pré-édition.
5. 列出三种通用网络混沌无法复制的LLM特有失效模式──

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| SLI / SLO | “服务目标” | 指标与目标，必备前提 |
| 影响范围（Blast radius） | “范围” | 受实验影响的服务或用户集合 |
| 消耗速率告警（Burn-rate alert） | “预算门禁” | 错误预算消耗速率超过预期 2 倍时触发 |
| 演练日（Game day） | “月度演练” | 计划内跨团队混沌演习 |
| LitmusChaos | “CNCF 工作流” | CNCF 毕业的 Kubernetes 混沌工具 |
| Chaos Mesh | “CNCF CRD” | CNCF 沙箱中的 Kubernetes 原生混沌工具 |
| Harness CE | “商业 AI 辅助” | 提供 AI 建议的 Harness 混沌产品 |
| 畸形提示词（Malformed prompt） | “分词器炸弹” | 导致分词停滞的输入 |
| KV 驱逐风暴（KV eviction storm） | “抢占级联” | 大规模驱逐引发重复预填充 |

## 延伸阅读(Profondir la lecture)

- [DevSecOps School：2026 年混沌工程指南](https://devsecopsschool.com/blog/chaos-engineering/)
- [Ankush Sharma：大语言模型可观测性（Observability for Large Language Models，Apress，2026）](https://link.springer.com/book/10.1007/979-8-8688-2827-0)
- [LitmusChaos（CNCF）项目](https://litmuschaos.io/)
- [Chaos Mesh（CNCF）项目](https://chaos-mesh.org/)
- [Harness Chaos Engineering 产品页](https://www.harness.io/products/chaos-engineering)
- [AWS FIS 产品页](https://aws.amazon.com/fis/)
