# 绘制假设地图,先解决风险最高的一项(Assumptions de carte et résoudre le plus risqué d'abord)

> 路线图把不确定性藏在功能里. 路线图: quelles conditions doivent être établies, ces fonctions ne valent pas la peine d'exister.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 48 课
**Time:** 约 65 分钟

## Objectifs d'apprentissage)

- Le projet de loi sera transposé en une hypothèse définie.
- Les effets de l'évaluation sont définis en termes d'incertitude et d'irréversibilité.
- 根据风险而非热情选择下一项实验──
- Utilisation des preuves et des décisions en remplacement des hypothèses de test.

## Chaque construction contient des paris

事故工具可能依赖以下条件全部成立:

- - le service d'identification des informations suffisamment disponible sur le site;
- 工程师信任并非 recommandation auto-guidé;
- L'attente de réponse est significative dans le transport;
- 无需不安全权限即可访问所需数据;
- La fréquence de l'accumulation de travail est suffisante pour prouver que le maintien est raisonnable.

Ces tâches ne sont pas réalisées, mais constituent des conditions de valeur, utilisables, exploitables et sûres.

## 假设类别(Classes d'hypothèse)

| 类别 | 问题 |
|---|---|
| 价值（Value） | 成效是否足够重要？ |
| 可用性（Usability） | 用户能否理解并据此行动？ |
| 技术可行性（Feasibility） | 系统能否在现有数据与约束下产出它？ |
| 运营可持续性（Viability） | 组织能否承担成本、责任与运营？ |
| 安全性（Safety） | 失败时能否避免不可接受的后果？ |

Faire écrire une hypothèse en faux témoignage.  fonction utile  impossible à tester.                                                                                                                                                                                                                                                    

## 风险不是单个数字 (Le risque n'est pas un seul nombre)

实验使用三个 1 à 5 分维度:

- **影响（Impact）：**假设为假时的损害──
- **不确定性（Uncertainty）：**La faiblesse des preuves
- **不可逆性（Irreversibility）：** après avoir été mis en œuvre, il n'est pas possible de trouver le coût de la nouvelle situation 

Le nombre d'exemples aura un effet sur l'incertitude, la multiplication, la réintégration et l'irréversibilité.

```mermaid
flowchart LR
  A[假设] --> S[风险评分]
  S --> H[最高未解风险]
  H --> X[最便宜的决定性实验]
  X --> E{证据}
  E -->|支持| B[有边界的构建]
  E -->|否定| R[重新界定或停止]
```

## 设计实验,而非确认仪式 (Dessin d'une expérience, pas un rituel de confirmation)

Test équipement utile:

- Peut-être une fausse proposition;
- Les données de l'entreprise sont fournies par le groupe de travail.
- Les résultats observés
- 看到结果前决定的值;
- La décision de la prochaine étape est prise en fonction de la séparation entre les preuves de défaillance et de défaillance.

避免只演示团队能把想法做出来的测试──

## 可逆性改变顺序(La réversibilité change d'ordre)

Les résultats de sélection significatives et irréversibles nécessitent une preuve plus précoce.

La manière dont les travaux de construction sont organisés doit être déterminée par l'incertitude qui est en attente de résolution.

## 动手实现(Cachez-le)

 expérience à la séquence des hypothèses, distinction déjà testée et non résolue`outputs/assumption-map.json`Il y a une autre.

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

改变最高风险假设的证据, observer comment l'expérience suivante a changé.

## 练习(Les exercices)

1. Pour concevoir la fonction de construire, écrivez cinq hypothèses:
2. 添加功能清单遗漏 Une hypothèse de sécurité
3. Définir une valeur qui conduira à l'arrêt de la construction.
4. Avec un test décisif plus abordable, il est remplacé par une expérience de grande envergure.
5. Comparer les priorités de la classification des risques et des priorités des itinéraires, explication inconséquence

## 延伸阅读(Profondir la lecture)

- [Barry Boehm：软件开发与改进的螺旋模型（A Spiral Model of Software Development and Enhancement）](https://dl.acm.org/doi/10.1145/12944.12948), discuter avant de s'enfoncer plus profondément dans le cycle de développement de l'incertitude.
- [Dardenne、van Lamsweerde 与 Fickas：目标导向需求获取（Goal-Directed Requirements Acquisition）](https://doi.org/10.1016/0167-6423(93)90021-G), discutent des objectifs spécifiques, tout en dévoilant les obstacles et les liens.

## 保留产物(Ce que vous gardez)

Garder à l' écoute`outputs/assumption-map.json`️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️️
