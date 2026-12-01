# Pour chaque correction intelligente, il faut changer la correction de chaque agent en une amélioration du système.

> Il suffit de rester dans le chat pour corriger, de corriger une seule fois la fonctionnement.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 37 至 41 课
**Time:** 约 65 分钟

## Objectifs d'apprentissage)

- La réparation de l'intelligence se transforme en mesure de contrôle durable.
- Mettre le contrôle sur chaque élément jusqu'à ce qu'il puisse empêcher le réapparition au plus tôt.
- Avec des traits de doigt, on peut refaire des expériences de reprise.
- Le contrôle des risques réels a cessé d'être utilisé.

## Les corrections sont des preuves)

告诉智能体不要编辑文件时,你发现范围边界不可执行时,你发现输出格式错误时,你发现缺少示例或测试时,环境准备再次失败时,你发现环境知识应进入自动化时,你发现环境知识应进入自动化时,你发现环境知识应进入自动化时,你发现环境知识应进入自动化时,你发现环境知识应进入自动化时,你发现环境知识应进入自动化时,你发现环境知识应进入自动化时,你发现环境知识应进入自动化时,你发现范围边界不可执行.

Régler comme observation du système de travail, et non comme suggestion de l'échec de la rédaction.

## 提升至最早有效层 (Promotion vers la couche la plus efficace)

按以下顺序处理:

| 反复失败 | 持久化归宿 |
|---|---|
| 错误结果或回归 | 测试或评估 |
| 范围外或不安全操作 | 范围或权限政策 |
| 反复发生的环境准备或命令错误 | 自动化或工具 |
| 反复发生的输出格式错误 | 规范示例加验证器 |
| 含糊的本地惯例 | 带场景检查的指令 |
| 产品分歧 | 人工决策记录 |

Le coût de contrôle plus tôt est plus bas. Le type de blocage de l'état inefficace est plus fort.

```mermaid
flowchart LR
  O[观察到的纠正] --> C[寻找根因]
  C --> T{最早责任层}
  T --> E[示例或类型]
  T --> V[测试或评估]
  T --> S[范围或政策]
  T --> A[自动化]
  T --> H[人工决定]
  E --> N[下次运行从更强基础开始]
  V --> N
  S --> N
  A --> N
  H --> N
```

## 棘轮记录 (le dossier du ratchet)

记录:

- symptômes;
- 根因;
- 后果;
- 复发次数;
- la gestion des ressources;
- 控制的验证方式;
-  responsable;
- 复查或退役日期──

Il n'est pas nécessaire de fixer chaque préférence temporaire. Seule la fréquence de réapparition des problèmes ou les conséquences qui valent la peine d'être ajoutées à la complexité du système à long terme permettent de corriger cette correction.

## 区分原因与症状(Cauze séparée du symptôme)

智能体编辑了 README是症状──:

- 任务允许修改仓库根目录;
- 文档被隐含视为安全;
- 计划把实现和文档捆绑;
- 两个工作者所有权重叠──

Chaque cause est contrôlée différemment. Il y a des règles de répétition des symptômes, mais elles échoueront dans les cas suivants.

## 控制也会退化(Les contrôles aussi déclinent)

Les mesures de contrôle anciennes peuvent être en conflit entre elles, ou encore continuer à utiliser le système dans des conditions qui ne sont plus disponibles.

- Modification de l'architecture de base;
- Le contrôle exécutable est remplacé par un contrôle exécutable plus fort;
- Dans un sens, la fenêtre d'observation n'a pas été réinitialisée;
- La résistance du contrôle dépasse la résistance de la protection.

L'objectif n'est pas le plus long du document d'instruction, mais le plus petit système de réserve de pouvoir de jugement.

## 动手实现(Cachez-le)

 expérimenter les classes de correction, les améliorer pour les contrôler, utiliser des traits d'empreintes reconnaissance de récapitulations,并写入 `outputs/feedback-ratchet.json`Il y a une autre.

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

添加两条措辞不同但原因相同的纠正──改进规范化,直到它们合并为一个控制,同时不合并无关失败──

## 练习(Les exercices)

1. Depuis le récent programme, il y a eu cinq corrections, et il y a eu une récente réforme.
2. Utilisation de l'écriture
3. En plus de ce qui est arrivé, il faut que les problèmes graves soient immédiatement mis en place pour les contrôler.
4. Pour expérimenter, faire des expérimentations, ajouter des responsables et des élus.
5. 审查 une directive existante sur les êtres intelligents, seulement prouver qu'il y a un contrôle plus fort après l'avoir supprimée.

## 延伸阅读(Profondir la lecture)

- [Basili、Caldiera 与 Rombach：目标—问题—度量方法（The Goal Question Metric Approach）](https://www.cs.toronto.edu/~sme/CSC444F/handouts/GQM-paper.pdf), la discussion se tournera vers des questions et des mesures exploitables.
- [Shinn 等：Reflexion](https://arxiv.org/abs/2303.11366), discuss不改变模型权重, utilisez le contr轨迹 pour améliorer les décisions ultérieures.
- [Madaan 等：自我改进（Self-Refine）](https://arxiv.org/abs/2303.17651), discutent des tâches dans le cycle des réformes et des modifications.

## 保留产物(Ce que vous gardez)

Garder à l' écoute`outputs/feedback-ratchet.json`.It is intelligent body assist engineering (en ingénierie assistée par un agent) route finale laissé sous le produit durable, est également la dernière étape de la transformation de l'entrée.
