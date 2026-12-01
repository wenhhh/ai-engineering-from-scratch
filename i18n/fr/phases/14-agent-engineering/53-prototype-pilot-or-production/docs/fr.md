# Il faut choisir délibérément le prototype, le pilote ou la production.

> Ces étapes sont utilisées pour obtenir des connaissances dans différentes conditions, la différence n'est pas que le produit soit plus précis.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 50 至 52 课
**Time:** 约 70 分钟

## Objectifs d'apprentissage)

-  Les résultats et les résultats de la sélection des étapes de construction sont déterminés.
- Définir les critères de contrôle et de sortie de chaque étape.
- 防止原型变成生产系统──
- Dans le cas de la réforme, la Commission a décidé de mettre en place un programme de réforme de la structure de l'entreprise.

## 三个不同问题 (trois questions différentes)

| 阶段 | 主要问题 |
|---|---|
| 原型（Prototype） | 该机制是否有可能产生所需证据？ |
| 试点（Pilot） | 在有边界的真实受众和真实条件下，能否安全工作？ |
| 生产（Production） | 能否以承诺的可靠性与风险水平持续承担责任？ |

Même si la technologie est complète, elle peut toujours être abandonnée.

## Prototipe)

Les données de l'utilisateur ou de l'utilisateur sont disponibles pour répondre aux questions suivantes:

- - Il est abandonné.
- - séparation;
-  comportement de la population;
- Le problème de l'apprentissage est précis;
- Il n'y a pas de garantie de service.

Le mécanisme n'a pas encore prouvé qu'il valait la peine d'entrer dans la phase suivante.

## 试点(Pilot)

Les projets inconnus nécessitent un comportement réel, des données ou des flux de travail réels, mais les résultats ou les résultats ne sont pas encore adaptés à une publication large, utilisez les points de recherche.

试点需要:

- 明确受众;
- Responsable de l'emploi;
- Il existe des limites de durée et de pouvoir;
- 审计与回滚;
- Les effets et la valeur de protection;
- 扩大、修订或停止的退出标准──

## Produit (production)

Produit et services de production

- 服务等级目标(Objectif de niveau de service);
- 值班与事故责任归属;
- Sécurité et confidentialité;
- Contrôle de la composition et de la capacité;
- Retour et récupération;
- 持续监控;
- - Je suis en train de vous dire.

```mermaid
flowchart LR
  U[未知项] --> R{需要真实用户或数据?}
  R -->|否| P[原型]
  R -->|是| C{后果有界且运营就绪?}
  C -->|否| L[试点]
  C -->|是| D[生产]
```

## 阶段漂移 (Départ de la scène)

Le code de type original obtient des utilisateurs, des données ou des droits, mais ne parvient pas à assumer les responsabilités de l'attribution, il devient dangereux.

La phase doit être observée par le système lui-même.

## 动手实现(Cachez-le)

实验根据决策上下文选择阶段, retourner à la volonté,并写入 `outputs/stage-decisions.json`Il y a une autre.

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

Pour ce qui est de la production, il faut aussi des preuves pour soutenir la production.

## 练习(Les exercices)

1. 按学习阶段而非部署状态给三个当前项目分类──
2. 写出包含停止决定的试点退出标准──
3. 添加技术控制, bloquer le contact avec la production de données
4. 找出使构建成为生产首项运营责任──
5. Pour une tentative de conception de bord.

## 延伸阅读(Profondir la lecture)

- [Barry Boehm：软件开发与改进的螺旋模型（A Spiral Model of Software Development and Enhancement）](https://dl.acm.org/doi/10.1145/12944.12948)Les débats ont été menés à l'élimination des risques.
- [Fagerholm 等：持续实验的构建模块（Building Blocks for Continuous Experimentation）](https://doi.org/10.1145/2601248.2601276), pour discuter des conditions organisationnelles et techniques nécessaires à la poursuite des expériences.

## 保留产物(Ce que vous gardez)

Garder à l' écoute`outputs/stage-decisions.json`Il enregistre les raisons de chaque étape et les contrôles qu'il faut avoir avant d'entrer dans la phase suivante.
