# 托管 LLM 平台(Platforms de gestion de la LLM):Bedrock、Vertex AI、Azure OpenAI

> Les trois fournisseurs de services cloud à grande échelle (Hyperscaler) adoptent trois stratégies. AWS Bedrock est un marché de modèles, grâce à la même API, fournissant Claude、Llama、Titan、Stability 和 Cohere.Azure OpenAI par la coopération exclusive avec OpenAI, ainsi que par la fourniture d'unités de capacité de débit préalable et de capacité de débit spéciale.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，成本与延迟的简化比较器)
**Prerequisites:** 阶段 11（LLM 工程，LLM Engineering）、阶段 13（工具与协议，Tools & Protocols）
**Time:** ~60 分钟

## Objectifs d'apprentissage)

- Il est également possible de décrire les différentes stratégies de la plateforme et de les utiliser pour chaque modèle.
- Expliquer ce que l'unité de débit pré-déployée d'Azure OpenAI (PTU) apporte, et pourquoi, à l'échelle de 405B, le retard de test de Bedrock est généralement d'environ 25 ms.
- 绘制各平台的FinOps 归因能力图:Bedrock Application Inference Profiles、Vertex 每团队一个项目、Azure 作用域加PTU 预留──
-  Écrire une stratégie d'au moins deux fournisseurs de services , expliquant pourquoi en 2026, un seul fournisseur devrait payer des prix élevés

## 问题背景 (le problème)

Vous avez choisi le produit Claude 3.7 Sonnet, maintenant vous avez besoin de fournir des conseils de service. Vous pouvez directement utiliser l'API Anthropic, ou vous pouvez utiliser l'API AWS Bedrock ou encore utiliser l'API Web.

Le problème le plus profond est le catalogue de modèles. Si le même produit nécessite Claude、Llama 和 Gemini, il est impossible d'acheter tous les modèles à la même place, à moins que cette entrée n'intègre simultanément Bedrock、Vertex et Azure OpenAI. Les super-grands serveurs cloud ne peuvent pas se remplacer les uns les autres: ils mettent des paris différents sur qui maîtriseront le modèle.

Ce cours est consacré à ces trois types d'échecs, ainsi qu'à la différence de retard, aux différences et aux risques de localisation des fournisseurs.

## 核心概念 (Le concept)

### 3 stratégies)

**AWS Bedrock**Il est également possible de trouver des solutions de recherche et de recherche pour les clients qui souhaitent créer des outils de recherche et de recherche.

**Azure OpenAI**

**Vertex AI**Pour la première fois, il est possible de mettre les Gémeaux en premier lieu, les autres modèles en second lieu.

### 规模化部署的延迟差距 (différence de retard dans l'échelle)

L'analyse artificielle continuer à réaliser des tests de base ∼ en même temps que Llama 3.1 405B ∼ déploiement,Azure utilise PTU ∼ Temps à premier jeton,TTFT) Le nombre moyen est d'environ 50 ms,Bedrock utilise le mode partage à la demande d'environ 75 ms. La différence n'est pas un échec d'AWS, mais une différence de mode de capacité ∼Azure vend PTU, pour votre clientèle pré-reserve de GPU ∼ capacité.

Les capacités de distribution par demande seront en concurrence avec les autres capacités de distribution de clients. Si le contrat de niveau de service (SLA) exige un TTFT de P99 < 100 ms, vous devez acheter un TTFT Azure ou un TPU fourni par Bedrock, ou accepter une capacité sous forme standard.

### 预配吞吐量的经济性 (économie du débit fourni)

Pour une charge de travail prévisible, le maximum est d'économiser environ 70% par rapport au mode de demande à la charge.

Le prix du débit fourni par Bedrock est pour chaque heure $21-$50, dépend du modèle et de la région. Le calcul est similaire, le taux d'utilisation de la valeur de la perte est d'environ la moitié du taux d'utilisation de la valeur de la perte, il faut un engagement mensuel.

Vertex  selon Gemini SKU  Vente de capacité de pré-installation, prix déterminé avec modèle et changement régional, public disclosure moins。

### FinOps 能力: réellement différencier où se trouve la surface de FinOps  le différenciateur réel)

**Bedrock Application Inference Profiles** a fourni le moyen de attribution le plus direct du marché du modèle                                                                                                                                                                                                                                                       `team`- Je suis là.`product`- Je suis là.`feature`L'étiquette, que tous les modèles soient modifiés, passe par le dossier; CloudWatch peut décomposer le coût par dossier, sans traitement ultérieur nécessaire.

**Vertex**Le mode de référence est que chaque équipe est un projet, et pour tous les ressources ajouter des étiquettes. Vous allez créer un équipe pour GCP  projets, pour chaque ressource étiqueter, reutiliser BigQuery facturation Export + DataStudio 汇总.

**Azure**En fonction de la participation ou du rôle du groupe de ressources, le PTU est conservé comme un objet de premier coût.

总体模式是:Bedrock 原生能力最直接,Vertex 借助BigQuery 最灵活;Azure

### 供应商锁定是 2026 年的风险(Lock-in est le risque de 2026)

Lorsque un modèle occupe la position dominante, l'engagement d'utiliser uniquement un serveur cloud n'est pas un obstacle. En 2026, le modèle avant-goût change chaque mois: ce trimestre est Claude 3.7, le prochain trimestre est Gemini 2.5, le prochain trimestre est GPT-5[6].

Le modèle d'adoption de la pratique du groupe est: produit clé LLM 调用至少接入两服务商──常见组合是 Bedrock加 Azure OpenAI:一家提供Claude,另一家提供GPT,通过同一网关进行故障转移──网关会选择最优路由,因此成本增幅可以忽视; mais pendant la période de故障, comme le Azure OpenAI 事故 de janvier 2025 et la rupture d'AWS us-east-1, ses bénéfices de disponibilité sont décisifs.

### Les entreprises de gestion des données et de gestion des données (BAA)

La plupart des régions offrent des mécanismes de protection et de protection (BAA, VPC, etc.), ce qui est une option commune dans les domaines de la finance et de la technologie.
Azure OpenAI: fournit HIPAA, SOC 2, ISO 27001 et la résidence des données de l'UE, est le choix par défaut des entreprises réglementées.
Vertex: fournit HIPAA, RGPD, résidence de données régionales, ainsi que le système de réglementation de Google Cloud.

Les différences sont les stratégies de conservation des données, les méthodes de traitement des journaux, ainsi que la surveillance de l'abus (surveillance de l'abus) de la lecture de votre trafic.

### 应记住的数值 (Les nombres que vous devez vous rappeler)

- Azure OpenAI est équivalent à Llama 3.1 405B.
- Le TTFT moyen du mode de couchage à la demande est d'environ 75 ms.
- Travail fourni par la couche: chaque unité $21-$50/小时──
- Azure PTU  Loss Balance Point: taux d'utilisation continue est d'environ 40-60%。
- Le taux d'utilisation élevé des PTU par rapport au mode de demande est le plus élevé de 70% en économie.

```figure
i4-platform-lanes
```

## 实际应用(Utilisez-le)

`code/main.py`Dans la comparaison des trois plateformes de travail synthétique, la construction par demande et l'économie de la PTU, la TTFT et la volatilité et la coût attribution sont plus précises.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-managed-platform-picker.md` la mise en œuvre de la mise en œuvre de la stratégie de mise en œuvre de la stratégie de mise en œuvre de la stratégie de mise en œuvre de la stratégie de mise en œuvre de la stratégie de mise en œuvre de la stratégie de mise en œuvre de la stratégie de mise en œuvre de la stratégie de mise en œuvre de la stratégie de mise en œuvre de la stratégie de mise en œuvre de la stratégie de mise en œuvre de la stratégie de mise en œuvre de la stratégie de mise en œuvre de la stratégie de mise en œuvre de la stratégie de mise en œuvre de la stratégie de mise en œuvre de la stratégie de mise en œuvre de la stratégie de mise en œuvre de la stratégie de mise en œuvre de la stratégie de mise en œuvre de la stratégie de mise en œuvre de la stratégie de mise en œuvre de la stratégie de mise en œuvre de la stratégie de mise en œuvre de la stratégie de mise en œuvre de la stratégie de mise en œuvre de la stratégie de mise en œuvre de la stratégie de mise en œuvre de la stratégie de mise en œuvre de la stratégie de mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de la mise en œuvre de mise en en en en œuvre de la mise en en en en en en en en en en en en en œuvre de mise en œuvre.

## 练习(Les exercices)

1. 运行  référencement`code/main.py`Pour les modèles de classe 70B, le taux d'utilisation continue atteint combien de fois Azure PTU est moins cher que le modèle de demande?
2. 产品需要Claude 3.7 Sonnet 和 GPT-4o。设计双服务商部署:各模型部署到哪个云服务商,前端使用什么网关,故障转移策略是什么?
3. Un client médical réglementé exige un BAA, un US-East, un P99 TTFT inférieur à 100ms, choisir une plateforme et utiliser trois raisons de capacité spécifiques.
4. Vous avez trouvé que le nombre de pages de Bedrock a augmenté de 4 fois, et que le trafic n'a pas changé.
5. Pour chaque mois 100 millions de mots de Claude 工作负载, direct Antropic API、Bedrock 按需模式和Bedrock Provisioned Throughput 哪个更便宜?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| Bedrock | “AWS 的 LLM 服务” | 覆盖 Claude、Llama、Titan、Mistral、Cohere 的模型市场 |
| Azure OpenAI | “Azure 的 ChatGPT” | 在 Azure 数据中心提供专属 OpenAI 模型，附带企业级管控 |
| Vertex AI | “Google 的 LLM” | 以 Gemini 为先，并通过 Model Garden 提供第三方模型的平台 |
| 预配吞吐量单位（PTU） | “专用容量” | Provisioned Throughput Unit，预留推理 GPU，按小时计费 |
| Application Inference Profile | “Bedrock 打标签” | 按产品记录成本和用量的带标签配置档案，由 CloudWatch 原生支持 |
| Model Garden | “Vertex 模型目录” | Vertex AI 的第三方模型区域，与 Gemini 分开 |
| 至少两家服务商（Two-provider minimum） | “LLM 冗余” | 每条关键 LLM 路径跨 ≥2 家超大规模云服务商运行的策略 |
| 业务伙伴协议（BAA） | “HIPAA 文书” | Business Associate Agreement，处理受保护健康信息（PHI）所必需，三家均提供 |
| 滥用监控（Abuse monitoring） | “日志监视器” | 服务商对提示词和输出执行安全扫描，企业客户可以退出 |

## 延伸阅读(Profondir la lecture)

- [AWS Bedrock 定价](https://aws.amazon.com/bedrock/pricing/): autorité rate表及 Débit fourni 定价──
- [Azure OpenAI Service 定价](https://azure.microsoft.com/en-us/pricing/details/azure-openai/):PTU 经济性及费率表
- [Vertex AI 生成式 AI 定价](https://cloud.google.com/vertex-ai/generative-ai/pricing): Gémeaux 档位及 modèle jardin 附加费用。
- [Artificial Analysis LLM 排行榜](https://artificialanalysis.ai/)Le taux de débit de l'entreprise est de 0,5% en moyenne.
- [The AI Journal：AWS Bedrock 与 Azure OpenAI 的 2026 年 CTO 指南](https://theaijournal.co/2026/03/aws-bedrock-vs-azure-openai/)Le cadre de décision d'entreprise:
- [Finout：Bedrock、Vertex 与 Azure 的 FinOps 对比](https://www.finout.io/blog/bedrock-vs.-vertex-vs.-azure-cognitive-a-finops-comparison-for-ai-spend):并排比较成本归因机制──
