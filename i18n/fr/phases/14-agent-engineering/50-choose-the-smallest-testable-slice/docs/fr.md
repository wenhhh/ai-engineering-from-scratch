# 选择能够改变决定的最小切片(Choisissez la plus petite tranche qui peut changer la décision)

> La réduction de la portée n'a de valeur que lorsqu'elle est capable de prouver des choses importantes. Une réalisation très petite, si elle ne peut pas modifier la décision de l'étape suivante, n'est qu'une réalisation incomplète.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 49 课
**Time:** 约 65 分钟

## Objectifs d'apprentissage)

- Selon l'hypothèse de la preuve de coupe, elle le définit.
- Balance de valeur de l'effet de production ∞ incertitude de réduction ∞ investissement et résultat ∞
-  priorités pour obtenir des preuves de contrefaçon, éviter de mettre la production en phase précoce
- 拒绝遗漏工作流风险部分的切片──

## 垂直 signifie " bout à bout "

Il peut limiter la portée de l'utilisateur, la quantité de données, le temps de durée et la capacité, mais ne peut pas, dans le but de réduire la portée, éliminer l'incertitude de l'examen.

Par exemple:

- Pour 10 accidents réels, il faut lire et lire seulement, tester service identification et confiance de l'opérateur.
- Il est possible de tester la compréhension de données synthétiques, mais pas la faisabilité des données.
- Produire automatiquement réparateur une fois test tout le contenu, les résultats sont inacceptables.

## 先定義必需证明 (définir la preuve requise en premier)

Les épisodes de la série sont les plus élevés et les plus élevés.

Puis comparer les pièces qualifiées:

| 维度 | 方向 |
|---|---|
| 成效价值（Outcome Value） | 越多越好 |
| 降低的不确定性（Uncertainty Reduced） | 越多越好 |
| 投入（Effort） | 越少越好 |
| 后果（Consequence） | 越小越好 |
| 可逆性（Reversibility） | 越高越好 |

实验评分刻意保持简单――资格关卡比算术更重要――

```mermaid
flowchart TD
  R[必需证明] --> C1[候选切片 1]
  R --> C2[候选切片 2]
  R --> C3[候选切片 3]
  C1 --> G{覆盖全部证明?}
  C2 --> G
  C3 --> G
  G -->|否| X[拒绝]
  G -->|是| S[比较每个候选切片：单位投入与风险获得的证据]
  S --> B[构建一个切片]
```

## 常见的伪最小方案(Les faux minima communs)

- **仅 UI 的最小方案：**∆ Élimination des données et de l'incertitude de fonctionnement¬
- **仅基础设施的最小方案：**证明技术可能性,但没有用户价值──
- **仅正常路径的最小方案：**遗漏 générer la plupart des risques de l'abnormal¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬
- **演示型最小方案：**产出有说服力的产品, mais pas de mesure répétable.
- **平台型最小方案：**Il n'existe pas encore de méthode de travail qui prouve la rationalité de la situation.

## 添加停止规则(Ajouter une règle d'arrêt)

实现前写明切片失败时怎么办:

-  abandonner cet effet;
-  modifier l'utilisateur cible ou la situation;
- 测试不同机制;
- 收集更好证据;
-  plus de restrictions 

Si chaque résultat est orienté vers la construction, les pièces ne sont pas une expérience.

## 动手实现(Cachez-le)

实验根据必需证明 选选候选人,对合格切片评分,并写入 `outputs/slice-decision.json`Il y a une autre.

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

Ajouter un plus bon marché, mais seulement prouver une candidature nécessaire à l'hypothèse. Même si la valeur de la note est très élevée, elle devrait également rester non qualifiée.

## 练习(Les exercices)

1. Pour le même résultat, trois coupes de différents niveaux de résultats.
2. 评分前说明 评分前说明 评分前说明 评分前说明 评分前说明 评分前说明 评分前说明 评分前说明 评分前说明 评分前说明 评分前说明 评分前说明 评分前说明 评分前说明 评分前说明 评分前
3. 移除一项能力, tout en conservant des preuves décisives.
4. Pour échouer, essayez de mettre en place des règles de suspension.
5.  trouver un composant de plateforme réutilisable à reconstruire après avoir terminé le processus de construction 

## 延伸阅读(Profondir la lecture)

- [Barry Boehm：软件开发与改进的螺旋模型（A Spiral Model of Software Development and Enhancement）](https://dl.acm.org/doi/10.1145/12944.12948), discutent de la nécessité de faire correspondre chaque cycle de développement à la résolution des risques.
- [Lenarduzzi 与 Taibi：MVP 释义，最小可行产品定义的系统映射研究（MVP Explained: A Systematic Mapping Study on the Definitions of Minimal Viable Product）](https://arxiv.org/abs/1609.07592), discutent des différences entre les produits logiciels et les pratiques pratiques minimales.

## 保留产物(Ce que vous gardez)

Garder à l' écoute`outputs/slice-decision.json`Il raconte pourquoi cette pièce est la plus petite des solutions qui peuvent changer la décision.
