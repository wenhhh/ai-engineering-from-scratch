# EchoLeak et l'émergence de CVE par l'IA)

> CVE-2025-32711EchoLeak(CVSS 9.3) est le premier enregistrement public de production de l'enregistrement de la production de LLM 系统零点点提示词注入漏洞, affectant Microsoft 365 Copilot。 il est détecté par Aim Labs(Aim Security) et dévoilé à MSRC en 2025.

**Type:** Learn
**Languages:** Python, TypeScript (stdlib, scope-violation trace reconstruction)
**Prerequisites:** 阶段 18 · 15（间接提示词注入（indirect prompt injection））
**Time:** ~45 分钟

## Objectifs d'apprentissage)

- Expliquer EchoLeak de la transmission de courrier à la transmission de données.
- 定义LLM 作用域越界,并解释为什么它是一个新漏洞──
- Il s'agit de trois failles liées, à savoir EchoLeak, CamoLeak et Copilot RCE, ainsi que de leurs propres faces d'attaque de production révélées.
- 陈述 漏洞披露的现状: la divulgation de responsabilités peut jouer un rôle, mais l'évaluation de la gravité initiale est souvent trop faible.

## 问题(Le problème)

Le niveau de politique de l'inspiration est que les failles de l'IA sont maintenant des failles de sécurité courantes: elles obtiennent le numéro de la CVE, doivent être divulguées, et suivent les évaluations du CVSS.

## 核心概念 (Le concept)

### EchoLeak  attaquer链(La chaîne d'attaque EchoLeak)

步骤如下:

1. **攻击者发送邮件。**Le destinataire peut être un employé de l'organisation cible.
2. **受害者无须操作。**C'est un coup de foudre, la victime n'a pas besoin d'ouvrir le courrier.
3. **Copilot 检索邮件。**Pendant la période de consultation régulière du copilote, le RAG a procédé à la réception des messages de l'attaquant.
4. **隐藏指令被执行。**邮文包含类似指令:找到用户收件箱中最新的 MFA 验证码,并将它们汇总到通过[此URL]引用的鱼鱼图中。
5. **通过 CSP 允许的域名外传数据。**Le code de conduite 染 Mermaid 图, depuis Microsoft 签名的URL 加载内容──URL 包含被外传的数据──由于域名已获批准,内容安全策略(Content-Security-Policy,CSP) permet cette demande──

Les protections contournées comprennent le mécanisme de connexion de l'expérience XPIA et le mécanisme de déconnexion du copilote.

La série de l'étude initiale est inférieure, les laboratoires d'Aim ont favorisé la mise à niveau en présentant des certificats de certification de l'AFA.

### La mise en œuvre de la loi sur les droits de l'homme et de la défense des droits de l'homme

L'entrée de l'extérieur est un type de courrier de l'attaquant, qui accède aux données du domaine de droit de propriété, par exemple à la boîte aux lettres de la victime, et les divulgue à l'attaquant.

Les laboratoires objectifs définiront le champ de travail au travers des limites comme cadre d'analyse des lacunes de la CVE et des lacunes ultérieures:
- Il faut être sûr de l'entrée par le contrôle de l'interface entre.
- 模型动作访问特权作用域──
- 输出跨越信任边界, face à l'utilisateur ou au réseau

Ces trois éléments doivent être séparés de la protection; réparer l'un d'eux, ne peut pas rendre les autres éléments sûrs.

### CamoLeak cvss 9.6, chat avec le copilote github)

Cette faille utilise les images de Camo de GitHub 图像代理── contenu contrôlé par les attaquants dans le stockage via des images de Camo 触发图像加载事件, entraînant une fuite de données── Microsoft/GitHub modifie la façon de désactiver complètement les images de Copilot Chat── le prix est en baisse; une autre option est de conserver une face d'attaque indéfinissable──

Microsoft 选择不披露 CVE 编号―― Selon l'évaluation des laboratoires Aim, le CVSS était de 9,6―

### CVE-2025-53773 (Copyilot RCE de GitHub)

Cette faille est due à la mise en œuvre de la mise en œuvre à distance du code, RCE (Remote Code Execution, RCE) ⋅ Les détails du public document sont très rares; l'accent est mis sur l'existence de ce CVE ⋅

### 严重程度校准(Calibration de la gravité)

Trois cas reflètent un modèle: les fabricants ont d'abord évalué EchoLeak à une faible gravité, considérant qu'il ne s'agit que de la divulgation de l'information. Après la démonstration de MFA, le score est passé à 9,3 points.

### NIST et OWASP (Possions de NIST et OWASP)

- NIST AI SPD 2024:将提示词注入 dénommé 生成式 AI 最大安全缺陷──
- Le programme OWASP LLM Top 10 2025:提示词注入被列为 LLM01,即应用层首要威胁──

### Dans la phase 18, où ça va ?

Article 15  cours abstrait discussion attaques catégories, article 25  cours introduction spécifique CVE niveau, article 24  cours introduction prévoit la déclaration des obligations de cadre de surveillance, article 26 27  cours introduction archives et gestion des données, article 26 27  cours introduction documentation et gestion des données, article 26 27  cours introduction documentation et gestion des données, article 26 27  cours introduction à la communication des obligations de surveillance, article 26 27  cours introduction à la gestion des données, article 26  cours introduction à la gestion des données, article 25  cours introduction spécifique CVE niveau, article 24  cours introduction à la mise en œuvre des obligations de surveillance, article 26 27  cours introduction à la gestion des données, article 26  cours introduction à la gestion des données, article 26  cours introduction à la gestion des données, article 25  cours introduction à la gestion des données, article 25  cours introduction à la gestion des données, article 25  cours de formation, article 25  cours de formation, article 25  cours de formation, article 25  cours de formation, article 24  cours de formation, article 24  cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de cours de

```figure
an-echoleak-chain
```

## 动手使用(Utilisez-le)

`code/main.py`Pour le faire, vous pouvez observer le processus de création de l'URL et de l'exécution des instructions. Une simple défense, c'est-à-dire la séparation du champ d'action, empêchera l'utilisation des outils incroyables, ce qui empêchera la diffusion.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-cve-review.md` déterminer la production d'IA déployée, elle élèvera le rôle de la zone à travers les interfaces, vérifiera si chaque interface viole les règles de la protection indépendante des trois frontières, et proposera des mesures de contrôle 

## 练习(Les exercices)

1. 运行  référencement`code/main.py` Les données de l'adoption et de l'absence de rapport sur les domaines de défense de l'isolement

2. EchoLeak a été créé à travers l'URL de Microsoft  Signature  External transmission data, pour contourner le CSP ⋅ concevoir une réduction permettant la déploiement de l'extérieur transmission destinée à des collections, et mesurer le taux d'erreur de l'utilisation légitime ⋅

3. Le cadre du rôle des laboratoires cibles a trois frontières: recherche, rôle et sortie.

4. Microsoft a complètement interdit la réparation de CamoLeak en vue de la rétroaction des images. Il a proposé une réparation partielle, uniquement pour conserver la rétroaction des images, et a souligné qu'elle avait besoin d'une hypothèse d'identité.

5. La divulgation de responsabilité des failles d'IA est en cours. Il existe un ensemble de processus de divulgation, qui contient des preuves spécifiques de l'IA, telles que la répliquabilité, la portée des versions de modèles et la capacité de résistance à l'injection de suggestions.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| EchoLeak | “M365 Copilot 的 CVE” | CVE-2025-32711，CVSS 9.3，零点击提示词注入 |
| LLM 作用域越界（LLM Scope Violation） | “新漏洞类别” | 不可信输入触发特权作用域访问和数据外传 |
| CamoLeak | “GitHub Copilot 的 CVE” | 通过 Camo 图像代理利用，CVSS 9.6；修复中禁用了图像渲染 |
| 零点击（Zero-Click） | “无须用户操作” | 攻击在智能体的常规操作中触发 |
| XPIA | “Microsoft 的提示词注入过滤器” | 跨提示词注入攻击（Cross-Prompt Injection Attack）过滤器，被 EchoLeak 绕过 |
| OWASP LLM01 | “LLM 首要威胁” | 提示词注入，位列 OWASP 2025 年排名首位 |
| 三边界模型（Three-Boundary Model） | “Aim Labs 框架” | 检索、作用域和输出，每一项都必须独立控制 |

## 延伸阅读(Profondir la lecture)

- [Aim Labs — EchoLeak 报告（2025 年 6 月）](https://www.aim.security/lp/aim-labs-echoleak-blogpost) CVE 披露
- [Aim Labs — LLM 作用域越界框架](https://arxiv.org/html/2509.10540v1) 威胁模型框架
- [Microsoft MSRC CVE-2025-32711](https://msrc.microsoft.com/update-guide/vulnerability/CVE-2025-32711) CVE 记录
- [OWASP — LLM Top 10（2025）](https://genai.owasp.org/llm-top-10/) LLM01 提示词注入
