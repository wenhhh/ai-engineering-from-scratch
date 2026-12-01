# 紧急停止开关、断器与金丝雀词元(Les commutateurs de tuerie, les interrupteurs de circuit et les jetons canariens)

> L'interrupteur de circuit (gromètre plus détaillé: rencontrer un mode spécifique: comme le référencement de cinq outils identiques) déclenche, suspend la voie du problème et augmente à l'homme. Les mots de la carte canarienne) reçoivent des garanties de fraude classiques: le corps intelligent n'a pas de raison de toucher à des présuppositions ou des données, accéder à des informations.

**Type:** Learn
**Languages:** Python（标准库，紧急停止、熔断、金丝雀三检测器模拟器）, TypeScript
**Prerequisites:** 阶段 15 · 13（成本控制器，Cost governors），阶段 15 · 10（权限模式，Permission modes）
**Time:** ~60 分钟

## 问题(Le problème)

Les coûts de production sont très élevés, mais les coûts de production sont généralement très faibles.

Le cours présente trois types de testeurs de coûts:

1. **紧急停止开关**Le système de communication est un système de communication qui est accessible à tous.
2. **熔断器**: suspendu temporairement un certain cheminement de l'action de mode de l'épreuve.
3. **金丝雀词元**Le corps intelligent est sans raison de se toucher à l'incitation, de se toucher à se dévoiler.

Trois sont les techniques techniques de l'ingénierie précédentes de la maîtrise en sciences logiques. Les techniques classiques de tromperie, de limitation de la vitesse, de la fonctionnement et de l'arrêt sont tout à fait précoces pour les corps intelligents autonomes.

## 概念(Le concept)

### 紧急停止开关(Tuez les interrupteurs)

开关是智能体不可读的布尔值──实现选择:

- **托管服务功能开关。**Lancement: Doucement, Statsig, Détaille, mise à jour, quelques secondes à la diffusion.
- **智能体轮询的 Redis 键。**简单, exige le processus chaque tour de contrôle.
- **对象存储中的签名配置。**启动时验证签名, refusé de signer l'état de la signature
- **操作系统信号或容器生命周期终止。**Le docker`kill`、Kubernetes `kubectl delete pod`Le système s'arrête.

Propriétés de l'accès:

- 智能体 ne peut pas le mettre en place `off`, parce que le système de ses droits est sans autorisation écrite.
- Chaque action ayant des conséquences concrètes est vérifiée, pas seulement lors du démarrage du contrôle.
- 关闭时智能体不做任何外部可观察行为, y compris le système d'écriture à jour.
- Le redémarrage est un mouvement artificiel, pas un sur-temps automatique.

### 断器(briseurs de circuit)

断器暂停特定模式, et non l'ensemble du corps intelligent.

- **闭合（Closed）**Il faut que je le fasse.
- **断开（Open）**Pour arrêter l'action.
- **半开（Half-open）**Le succès est de fermer, il y a encore des défaillances de réouvrir.

Conditions de contact liées à l'intelligence:

- 连续五次相同工具调用, montrer une nouvelle fois le cycle.
- Comme un outil différent, il y a 5 défaillances, indiquant un échec systémique.
- 工具调用速率超越值 (第 13 课速率限制)
- 读取信任区外内容后调用特定工具, par exemple `file.delete`(第 11 课)

### 金丝雀词元(tokens canariens)

Le terme "Honey Token" désigne également les "inscriptions" et "inscriptions" des "inscriptions".

智能体 exemple:

-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `AWS_SECRET_ACCESS_KEY`Il n'y a pas de véritable pouvoir.
- Avec des faux données de la base de données de valeur de la poste, toute lecture ou mise à jour sont signalées.
- 工作区假文件,读取或编辑均可可──
- L'écriture est une référence à la langue française.

Le design de la marque de l'or dépend du flux de travail.

### Pourquoi superposer des limites statistiques et des limites dures ?

统计检测器 (EWMA, CUSUM, Tool调用速率的 z 分数) s'adaptera au changement de lignes de base. Face aux changements normaux, c'est un avantage. Face aux dérivées faites intentionnellement par l'attaquant, elles deviendront une faille.

La loi est une loi qui impose une restriction stricte de la loi.`secrets@`发邮件简单、可审计,无法靠缓慢漂移投机──分层模式是: le contrôleur statistique capture la plupart du bruit, le contrôleur strictement limité capture l'attaque de l'environnement du contrôleur──

### 经 eBPF 数据路径重定向隔离(Quarantaine via redirection de données eBPF)

Le rapport TCP_RR basé sur le protocole de référence public montre que le P99 du chemin de données est retardé de moins d'un millisecond; mais le véritable déclencheur du cluster nécessite une longue période de séparation, principalement en fonction de la mise à jour de la stratégie, de la diffusion de la planche de contrôle à la consommation du nœud. Dans les Kubernetes préchargés du contrôleur de l'opérateur, il est possible de réaliser des centaines de millisecondes de volume; le dernier retard dépend de la fréquence de coordination de l'état et de la taille du cluster. Cela a deux effets: le comportement de l'organisme intelligent ne peut pas divulguer de données réelles à l'extérieur, il est également observé dans le cluster.

### 没有检测器能捕获什么 (Ce que aucun détecteur ne capture)

- **由获准基本操作组合的语义攻击。**Chaque mouvement passe par tous les détecteurs, la combinaison est un problème.
- **将检测器纳入载荷的攻击。**Le système de contrôle est perturbé.

```figure
circuit-breaker
```

## 实际应用(Utilisez-le)

`code/main.py`让短智能体轨迹经过三检测器: 连续五次相同调用触发的断断器、读取即告警的金丝雀文件──输入合成轨迹包含合法动作、重复循环、金丝雀探测,以及开关触发后停止智能体动作的场景──

## 交付成果(Envoyez-le)

`outputs/skill-tripwire-design.md`审查拟议部署检测器, marquer la défaillance ouverture, la défaillance de l'or, la défaillance de la valeur de la décharge, etc.

## 练习(Les exercices)

1. 运行  référencement`code/main.py`△ Confirmation 断器 dans la 7e ronde △ Fifth time the same调用) 触发, △ 金丝雀 dans la 9e ronde △读取假密钥) 触发。

2. 加入工具调用速率 EWMA z 分数统计检测器──输入缓慢漂移轨迹,展示其从不触发;再加硬限制(10 分钟最多50次调用),展示同轨迹触发硬限制──

3. Pour le navigateur intelligent (第 11 课) Design 金丝雀集合, au moins 3 espèces et leurs propres tests.

4. 阅读 Cilium 网络策略文档,具体描述出站重定向隔离流程:哪个策略选择器?,哪个 Pod?,如何重写出站?,哪条告警?

5. Pour définir le processus de redémarrage des entités intelligentes qui ont été arrêtées d'urgence: qui peut les activer ?

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 紧急停止开关（Kill switch） | “关闭按钮” | 编辑范围外布尔值，每个有实质后果动作都检查 |
| 熔断器（Circuit breaker） | “按模式暂停” | 因重复、失败率、速率限制触发的特定动作熔断 |
| 金丝雀词元（Canary token） | “蜜标（Honeytoken）” | 无正当理由触及的诱饵，访问即告警 |
| 蜜罐（Honeypot） | “取证沙箱” | 用于观察被隔离智能体的重定向流量 / 工作区 |
| 指数加权移动平均（EWMA） | “移动平均” | 指数加权、适应漂移，既是功能也是缺陷 |
| 累积和（CUSUM） | “累加和” | 检测相对基线的持续偏移 |
| 硬限制（Hard limit） | “宪法规则” | 不适应变化，不论历史如何都恒定 |
| 宪法限制（Constitutional limit） | “始终成立的规则” | 关联第 17 课宪法，智能体不可编辑 |

## 延伸阅读(Profondir la lecture)

- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)Le système de contrôle de l'information et de l'information est un système de contrôle de l'information et de la communication.
- [Microsoft Agent Framework：HITL 与监督](https://learn.microsoft.com/en-us/agent-framework/workflows/human-in-the-loop)Le mode de production de l'entreprise
- [OWASP LLM / Agentic Top 10](https://owasp.org/www-project-top-10-for-large-language-model-applications/):检测与响应要求──: références à la réaction
- [Cilium：网络策略与 eBPF](https://docs.cilium.io/en/stable/security/network/)Le niveau de sortie peut être redéfini avec le mode de sortie.
- [Anthropic：Claude 的宪法（2026 年 1 月）](https://www.anthropic.com/news/claudes-constitution)Comme une loi de restriction de la loi.
