# 检查点与回滚(Pôts de contrôle et roulements)

> Le projet de loi de l'UE sur l'IA, article 14, prévoit la mise en œuvre d'un système de contrôle des personnes à risque élevé; dans la pratique, cela signifie que le contrôle des personnes à risque élevé doit être effectué à partir de points de contrôle, et le contrôle des données doit être effectué après le redéploiement.

**Type:** Learn
**Languages:** Python（标准库，检查点与回滚状态机）, TypeScript
**Prerequisites:** 阶段 15 · 12（持久执行，Durable execution），阶段 15 · 15（先提案后提交，Propose-then-commit）
**Time:** ~60 分钟

## 问题(Le problème)

持久执行 (第 12 课) 让智能体能在崩后恢复; 先提案后提交 (第 15 课) 让批准操作有可查可见―― 本课将两者结合起来: si l'opération approuvée est exécutée jusqu'à la moitié du moment de l'effondrement, que se passe-t-il après la récupération?

Le système de connexion est différent:

- **LangGraph**Pour chaque graphique, le changement d'état de l'échantillon est effectué à partir du dernier point de contrôle.`interrupt()`Il faut que ce soit lui-même qui soit maintenu.
- **Cloudflare Durable Objects**按键保持状态数小时到数周, seront placés ensemble avec le calcul et le stockage des opérations qui ont été approuvées.
- **Microsoft Agent Framework**Dans le flux de travail API  exposé `Checkpoint`Le mécanisme de base, à la fois le recouvrement et la réévaluation de la situation

Dans chaque cas, la composition réellement efficace est: 等键防重复执行 + 前置条件检查确认状态仍符合批准时依据 + 动作后验证确认副作用发生 + 验证失败时回滚──

## 概念(Le concept)

### Chaque transition persiste.

图状态转移, est un flux de travail qui passe d'un état nommé à un autre état. 简单实现只在特定提交点持续化;生产实现则将持续每次状态转移. 如此只增加少量写入,但能从任一记录的状态恢复,并租交接后准确继续执行,可靠性收益远大于成本.

### 租约恢复 (Récupération du bail)

Après l'effondrement du processus de travail, le flux de travail ne sera pas perdu; le bail détenu par ce processus, c'est-à-dire la déclaration d'exécution de cette tâche pendant une période limitée, sera épuisé, un autre processus pourra lire le dernier point de contrôle et continuer à l'exécuter.

### 等性加前置条件(Indépendance plus conditions préalables)

等性不够──设工作流获准余额 > $1000 时从 A 向 B 转账 $Si le seul contrôle est effectué une fois, il est correct. Mais si le contrôle est effectué jusqu'à ce que le résultat soit atteint, un autre flux de travail réduit le résultat à 500 $, le contrôle est toujours passé, les conditions de mise en place ne sont pas valides.

Chaque action ayant des conséquences concrètes nécessite:

- **幂等键（Idempotency key）**:防重复执行。
- **前置条件检查（Precondition check）**: confirmer l'état est toujours conforme au contenu déjà approuvé

### 动作后验证(Vérification post-action)

工具返回 200不是验证──真实验证重新读取目标状态, confirmer les effets secondaires survenus──模式包括:

- Date de mise à jour:`UPDATE ... RETURNING *`, reaffirmation de retour à la ligne conforme à l'état prévu.
- 邮件发送: déposé après avoir envoyé un dossier 检查消息 ID──
- 文件写入:回读文件并计算哈希──
- API 调用: ensuite à l' objectif`GET`Il y a une autre.

L'échec de la vérification signifie un état d'urgence connu, démarrer le rollout.

### Retour à la planche

Les projets de développement et de développement de l'économie de marché sont en cours de réalisation.

- **带内回滚（In-band rollback）**: effets secondaires directe inverse,`INSERT`后 `DELETE`, envoi après`Send-correction-email`Il y a une autre.
- **补偿事务（Compensating transaction）**: avec le nouveau mouvement抵消原动作, SATANDE SAGA 模式。
- **带外回滚（Out-of-band rollback）**:L'information à l'humanité, le processus de travail, la rétention des enquêtes sur l'état anormal.

Il faut une réponse à la question de la réforme de l'entreprise.

### 欧盟 AI 法案第 14 条的运行解读(article 14 de la loi sur l'IA de l'UE Lire la suite)

Article 14 de la loi relative à la surveillance des activités de l'entreprise

- Le vérificateur peut effectuer des vérifications.
- Retour à l'exercice, au moins une fois de bout en bout de test.
- Les enregistrements d'audit restent conservés après le nouveau déploiement, le point d'audit doit être fourni en stockage permanent à la fin du déploiement.
- Il est un homme qui a perdu son père.

Si le flux de travail est soumis à l'instauration de l'article 14 du règlement (CE) no 1272/2003, il est impossible de le faire.

### 关键失效模式:重复执行(Le mode défaillance aiguë: le double exécuteur)

Dans ce domaine, les accidents de production les plus fréquents:

1. 动作获批, 等键 k⋅
2. 提交开始,执行, retourner 200 ⋅
3. 持久化已提交状态前崩──
4. 恢复后见已批准但未提交,重新执行
5. Les effets secondaires sont survenus deux fois.

缓解: execution pré-duration  carry out 意图,带等键 execution, merely in the movement after verification success only mark  has been submitted ──

```figure
checkpoint-replay
```

## 实际应用(Utilisez-le)

`code/main.py`                                                                                                                                                                                                                                                              

## 交付成果(Envoyez-le)

`outputs/skill-rollback-rehearsal.md`Pour la conception de projets de travail, la révision des projets de recherche et de recherche, la révision des projets de recherche et de recherche, la révision des projets de recherche et de recherche, la révision des projets de recherche et de recherche, la révision des projets de recherche et de recherche, la révision des projets de recherche et de recherche, la révision des projets de recherche et de recherche, la révision des projets de recherche et de recherche, la révision des projets de recherche et de recherche, la révision des projets de recherche et de recherche, la révision des projets de recherche et de recherche, la révision des projets de recherche et de recherche, la révision des projets de recherche et de recherche, la révision des projets de recherche et de recherche et de recherche, la révision des projets de recherche et de recherche, la révision des projets de recherche et de recherche, la révision des projets de recherche et de recherche, la révision des projets de recherche et de recherche, la révision des projets de recherche et de recherche, la révision des projets de recherche et de recherche.

## 练习(Les exercices)

1. 运行  référencement`code/main.py`,验证四场景――提交中崩场景需要确认跨重试动作恰好执行一次――

2. Modification  Précédent complet, réécriture 模式, faire état de l'écriture survenue dans l'action 

3. Pour des actions de production spécifiques telles que:  vers Slack 频道发帖设计回滚计划,分类为带内、补偿、带外并解释──

4. 选择熟悉工作流,找出全部状态转移,标注持久性要求(持久化 / 不持久化),统计当前未持久化的转移──

5. 设计端到端回滚演练测试,运行真实工作流、使其崩、确认回滚路触发──测试断言什么?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 检查点（Checkpoint） | “存档点” | 每次图状态转移都持久化 |
| 租约（Lease） | “工作进程声明” | 执行某次运行的短期声明，崩溃后过期 |
| 前置条件（Precondition） | “状态门禁” | 断言状态仍符合获准动作 |
| 动作后验证（Post-action verify） | “回读检查” | 确认副作用确实在目标系统发生 |
| 带内回滚（In-band rollback） | “直接撤销” | 用逆操作逆转副作用 |
| 补偿事务（Compensating transaction） | “SAGA 撤销” | 用新动作抵消原动作 |
| 先标记完成（Mark-as-done-first） | “状态写入顺序” | 从提交返回前持久化已提交状态 |
| 第 14 条（Article 14） | “欧盟 AI 法案人工监督” | 运行要求：可查询检查点、已演练回滚、可审计轨迹 |

## 延伸阅读(Profondir la lecture)

- [Microsoft Agent Framework：检查点与 HITL](https://learn.microsoft.com/en-us/agent-framework/workflows/human-in-the-loop)Le système de contrôle de la location
- [Cloudflare Agents：人在回路](https://developers.cloudflare.com/agents/concepts/human-in-the-loop/):Objets durables 作为状态底座──
- [欧盟 AI 法案第 14 条：人工监督](https://artificialintelligenceact.eu/article/14/): la surveillance des réseaux sociaux
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)Le cadre de travail est fiable.
- [Anthropic：Claude Code Agent SDK 智能体循环](https://code.claude.com/docs/en/agent-sdk/agent-loop):Code de claude Routines 工作流形态。
