# 先定义成效,再选择产出 (Définir le résultat avant de choisir la sortie)

> 快速实现会大选错问题的代价――先界定成效,让速度指向正确方向――

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 无
**Time:** 约 60 分钟

## Objectifs d'apprentissage)

- 编写不指定解决方案的成效框架 (en anglais seulement)
- Identifier les utilisateurs, les situations, les changements de comportement et d'attentes actuels.
- Il est clair que les objectifs sont différents.
- Dans la solution, il est intégré et consolidé pour la reconnaissance préalable.

## 产出不是成效(La sortie n'est pas le résultat)

L'assistant d'accident de construction a désigné la production, mais n'a pas précisé qui en avait besoin, ce qui allait s'améliorer et ce qui devait être maintenu en sécurité.

Il est écrit:

> Lorsque l'avis de production arrive, l'ingénieur de classe doit identifier les défauts du service et la sécurité dans les deux minutes, tout en maintenant le diagnostic en lecture et en vérification.

Le logiciel, le manuel d'exploitation, la réparation des données ou les changements d'interface plus petits peuvent satisfaire cette phrase.

## 六部分框架 (la partie de six)

| 部分 | 问题 |
|---|---|
| 用户（User） | 谁直接经历问题？ |
| 情境（Situation） | 问题何时、何地发生？ |
| 当前行为（Current Behavior） | 今天实际发生什么，包括变通办法？ |
| 期望成效（Desired Outcome） | 哪种可观察状态应改善？ |
| 约束（Constraints） | 哪些安全、政策、成本或兼容性限制是固定的？ |
| 非目标（Non-goals） | 排除哪些有诱惑力的相邻工作？ |

```mermaid
flowchart LR
  U[用户与情境] --> C[当前行为]
  C --> O[期望成效]
  O --> K[约束]
  K --> N[非目标]
  N --> E[证据问题]
```

## 发现解决方案入(Trouver une solution fuite)

Si une déclaration de résultats contient des produits de forme, de interface, de modèle de choix, de cadre ou d'architecture qui n'ont pas encore été prouvés, il peut y avoir une fuite de solution.

-  Les utilisateurs reçoivent chaque semaine des résumés  pré-établi la forme et la fréquence des résumés 
-  l'utilisateur a reçu la permission de comprendre le changement de compte  la déclaration est le résultat 
- La base de données de la MTS a été fixée à l'avance.
-  examen  obtenir des preuves de politique  déclarations sont des capacités 

Si les exigences de compatibilité limitent vraiment le choix technique, on peut écrire la technologie dans un ensemble, tout en enregistrant pourquoi il doit être utilisé.

## 约束保护成效 (Constraints protègent le résultat)

Le résultat n'est pas la réalisation des détails, mais une partie de l'objectif réel:

- 诊断期间不写入生产;
- Réponse dans le budget de l'accident;
-  les événements d'audit existants sont toujours des documents d'autorité;
- non-réactifs;
- 保持无障碍行为完整──

La réalisation de la violation de la convention n'a pas été réalisée.

## Non objectif de créer une frontière

Non objectif de prévenir les petits morceaux utiles de devenir une plateforme.

- non automatique;
- Système de route de police non nouvelle;
- Non remplaçant l'agent de contrôle;
- On ne fait pas d'analyse historique.

## 动手实现(Cachez-le)

实验验证  références`OutcomeFrame`,并写入 `outputs/outcome-frame.json`Il y a une autre.

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

L'utilisation de l'assistant d'incident (en anglais:                                                                                                                                                                                                                                                      

## 练习(Les exercices)

1. La demande de fonctionnement dans la liste d'attente sera rédigée en cadre de mise en œuvre.
2. Ajouter un ensemble de solutions qui changera la façon dont elles fonctionnent.
3. Ajouter deux non-objectifs, faire les premiers morceaux garder un petit problème.
4. 找出最早能否定期望成效的观察──
5. 写出三个不同的产品,使其都能满足相同的成效.

## 延伸阅读(Profondir la lecture)

- [Nuseibeh 与 Easterbrook：需求工程路线图（Requirements Engineering: A Roadmap）](https://www.cs.toronto.edu/~sme/papers/2000/ICSE2000.pdf), discutera des objectifs réels en tant que points de travail du logiciel.
- [Dardenne、van Lamsweerde 与 Fickas：目标导向需求获取（Goal-Directed Requirements Acquisition）](https://doi.org/10.1016/0167-6423(93)90021-G), la discussion sur la réduction des objectifs de haut niveau en fonction des besoins opérationnels.

## 保留产物(Ce que vous gardez)

Garder à l' écoute`outputs/outcome-frame.json`下一课将用人们实际执行工作流检查它
