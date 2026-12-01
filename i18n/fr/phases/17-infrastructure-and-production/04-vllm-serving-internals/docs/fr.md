# 服务引擎内部机制(Serving Engine Internals):PageAttention、连续批处理与分块预填充

> La capacité de débit du moteur de service moderne repose sur trois mécanismes par défaut mutuellement renforcés, et non sur une seule technique. L'attention payée est toujours ouverte. Le débit continu de nouveaux requêtes entre les générations se fait en série.`code/main.py`En réalisant la simplification du traitement de lots continu, en mode VLLM, la régulation du pré-remplissage et du code.

**Type:** Learn
**Languages:** Python, TypeScript (标准库，简化连续批处理调度器)
**Prerequisites:** 阶段 17 · 01（模型服务，Model Serving）、阶段 11（LLM 工程，LLM Engineering）
**Time:** ~75 分钟

## Objectifs d'apprentissage)

- Pour les autres, il est nécessaire de définir les caractéristiques de la plateforme de stockage de données et de la plateforme de stockage de données.
- 按代绘制连续批处理过程: complet的序列如何离开,新序列如何加入,而无需清空批次──
- Utilisez un mot pour décrire le bloc de préchargement, et soulignez que le retard de traitement de l'ITL est un retard de traitement de l'ITL, et non un retard de débit moyen.
- En même temps, avant de pouvoir utiliser toutes les optimisations, le module de fonctionnement de la version utilisée de la commodité de l'image de l'image de l'image est activé.

## 问题背景 (le problème)

朴素 PyTorch 服务循环每次运行一个请求:分词、预填充、解码直到EOS,然后返回。 un utilisateur peut, c'est à dire, une centaine d'utilisateurs, se transformer en une queue d'attente patiente。直观修复是静态批处理(static batching), mais elle remplira chaque requête jusqu'à la plus longue que le serveur puisse utiliser dans la fenêtre.

VLLM avec résolution de trois problèmes. La classique répartition de la mémoire continue permet à KV de stocker des fragments de 60 à 80% de la mémoire de la GPU.

La production standard de 2026 est entièrement ouverte. Vous devez comprendre leur rôle, car les défauts de mode sont sur le régulateur, et non sur le modèle.

## 核心概念 (Le concept)

### 将 PagedAttention comprendre为虚拟内存系统(PagedAttention comme système de mémoire virtuelle)

Chaque séquence de KV est en stockage`num_layers × 2 × num_heads × head_dim × seq_len × bytes_per_element`Pour les 8192 mots, la Llama 3.3 70B, BF16 下 par séquence est d'environ 1,25 Go. Si chaque requête prévoit 8192 positions, mais utilise en moyenne seulement 1500 mots, on perd environ 82% de la préférence.

PagedAttention  emprunt du système d'exploitation Virtual内存: chaque séquence de KV 缓存不必连续, mais selon la distribution fixe de blocs de taille, en préférence pour chaque bloc 16 词元。 chaque séquence a un tableau de blocs(table de bloc), va maquiller la position des mots logiques dans le bloc physique ID。 la séquence dépasse le bloc distribué lorsqu'il ajoute un bloc, terminé, le bloc retournera dans la pile。

Le taux de déchiffrement est passé de 60 à 80% du programme classique à 4% de PagedAttention.`--gpu-memory-utilization`, par défaut 0.9, dites à VLLM pendant le chargement et l'activation, pour KV blocs prévoir combien HBM.

### 代级连续批处理(partie continue au niveau de l'itération)

旧式动态批处理 attendre une fenêtre ((exemple 10 ms) 齐批次, puis exécuter pré-remplir et多轮解码, jusqu'à ce que tous les processus soient terminés。快序列提前完成后, its position置, attendre GPU 处理完慢序列。

连续批处理在每个解码步骤之间运行――将运行中的序列集合称为 `RUNNING`列表── par cycle:

1. De `RUNNING`移除刚达到 EOS ou max_tokens 序列
2. 调度器检查等队列; si il y a un bloc KV vide, acceptez la nouvelle séquence, y compris la séquence de remplissage ou de restauration de l'exécution.
3. Pour le moment`RUNNING`En moyenne, chaque séquence produit un nouveau mot.

批次大小从不填充到固定数量――输出进度 序列 分享一次融合前向计算――2026年 vLLM 将称之为 `V1 scheduler`◊ Key non change condition est: le régulateur chaque fois décodede fonctionne une fois, plutôt que chaque demande de fonctionne une fois

### 分块预填充保护 ITL 尾延迟(Le préchargement en morceaux protège la queue de l'ITL)

预填充受计算限制──一块 H100 上,Llama 3.3 70B 处理 32k 词元提示词,仅预填充就耗时约800 ms──预填运行时,预填充时,批次中其他序列的解码词元都在等着──在服务循环中,一个长提示词的首词元延迟(TTFT),将变成其他数十位用户的词元间延迟(Inter-token latency,ITL) 尖峰──

Le prix du préchargement est un certain retard de petite augmentation, par bloc, le bénéfice est une réduction significative du décompte.

### 三种默认机制的交互(Les trois défauts interagissent)

Les trois fonctions sont interdépendantes. L'attention payée pour le régulateur fournit une petite portion de KV  ressources, pour mesurer la distribution de poids.`RUNNING`Les décisions prises par la liste sont une autre stratégie de régulation, et non un système indépendant.

Vous n'avez pas besoin de vous souvenir de chaque paramètre, mais vous devez comprendre l'objectif de l'optimisation du régulateur: dans le budget de KV, et recevoir des blocs préremplissés, optimiser la capacité de débit efficace (Goodput) 

### 核查兼容性矩阵

Avant d'activer plusieurs fonctionnalités, chaque matrice de contrôle de la compatibilité de la version vLLM spécifique est contrôlée par une combinaison, car les combinaisons prises en charge par différentes versions changent. La matrice de fonctionnalité de v0.18.0 est censée décomposer le code avec le bloc de préchargement. La page de décomposition de la fonctionnalité de décomposition présente deux situations connues de incompatibilité: la coïncidence des flux de l'eau jusqu'à v0.15.0, ainsi que la coïncidence des modèles de projet jusqu'à v0.10.0.`"method": "eagle3"`),详见阶段 17 · 05。

### 应记住的数值 (Les nombres que vous devez vous rappeler)

- Llama 3.3 70B FP8、H100 SXM5、128 并发, 三项全开:2,200-2,400 tok/s。
- Comme un modèle,默认 vLLM(无分块预填充): environ 1800 tok/s。
- Comme un modèle, simple PyTorch avant vers le cycle: environ 600 tok/s
- 碎片浪费:<4%──
- 混合载荷 P99 ITL: activé分块预填充约15 ms,未启用约50 ms

### 调度器的样子(Comment le planificateur ressemble)

```
while True:
    finished = [s for s in RUNNING if s.is_done()]
    for s in finished: release_blocks(s); RUNNING.remove(s)

    while WAITING and have_free_blocks_for(WAITING[0]):
        s = WAITING.pop(0)
        allocate_initial_blocks(s)
        RUNNING.append(s)

    # schedule prefill chunks + decode in one batch
    batch = []
    for s in RUNNING:
        if s.in_prefill:
            batch.append(next_prefill_chunk(s))   # e.g. 512 tokens
        else:
            batch.append(decode_one_token(s))     # 1 token

    run_forward(batch)                            # one fused GPU call
```

`code/main.py`C'est le cycle de réalisation de Python standard library, en utilisant le nombre de mots simulés et le retard de calcul à l'avant. Après la mise en œuvre, vous pouvez voir comment le pré-remplissage de blocs permet de faire progresser le décompte de séquences pendant le long pré-remplissage.

```figure
tensor-parallel
```

## 实际应用(Utilisez-le)

`code/main.py`模拟支持功能开关的 vLLM 式调度器──运行它, observer:

- `NAIVE`模式: une fois une demande, sans traitement de lots.
- `STATIC`模式: remplir et attendre, é.g.
- `CONTINUOUS`模式: chaque génération exécute la prise et la libération.
- `CONTINUOUS + CHUNKED`模式: pré remplissage 片段与解码交错执行──

输出展示总吞吐量(每虚拟秒词元数) 、平均 TTFT 和 P99 ITL──混合流量下,`CONTINUOUS + CHUNKED`Cette ligne devrait être occupée.

## 交付成果(Envoyez-le)

本课产 出 `outputs/skill-vllm-scheduler-reader.md` Configuration des services d'entrée, y compris la taille des lots, le taux d'utilisation des KV, la taille des blocs et la configuration des codes pré-complètes, le diagnostic du régulateur, la définition des trois mécanismes de configuration et la régulation des éléments.

## 练习(Les exercices)

1. 运行  référencement`code/main.py`◊ dans le long terme demande de travail mixte`STATIC`Avec `CONTINUOUS`◊ La différence de débit est-elle due à l'efficacité de préchargement, à l'efficacité de décode ou au retard final ?
2. Modifier simplifier le régulateur, augmenter`--max-num-batched-tokens` H100 上运行 Llama 3.3 70B FP8 时,正确值是多少?提示: il dépend du nombre de blocs KV 大小和空块, et non de la capacité HBM 原始──
3. Rédaction de l'article suivant:
4. Pour 1000 demandes de parcours calculées KV 缓存碎片浪费: moyenne sortie 1500 词元, standard差 600 词元――比较(a) par demande selon le maximum 8192 连续分配,(b)PageAttention par bloc 16 词元――
5. Utilisation individuelle n'améliore pas la capacité de production.

## 关键术语(Conditions clés)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| PagedAttention | “KV 技巧” | KV 缓存固定大小块分配器，碎片率 <4% |
| 块表（Block table） | “页表” | 每序列从逻辑词元位置到物理 KV 块的映射 |
| 连续批处理（Continuous batching） | “正确的动态批处理” | 每次解码迭代都做出接纳与释放决策 |
| 分块预填充（Chunked prefill） | “拆分预填充” | 将长预填充分成 512 词元片段，与解码交错执行 |
| 首词元延迟（TTFT） | “首个词元时间” | 预填充、排队与网络耗时之和，长提示词下由预填充主导 |
| 词元间延迟（ITL） | “词元之间的延迟” | 相邻解码词元的时间间隔，主要受批次大小影响 |
| 有效吞吐量（Goodput） | “满足 SLO 的吞吐量” | 仍能达到 TTFT 和 ITL 目标的请求/秒（阶段 17 · 08 将其报告为满足要求的请求占比） |
| V1 调度器 | “新调度器” | vLLM 在 2026 年使用的调度器；通过分块预填充执行连续批处理 |
| `--gpu-memory-utilization` | “显存旋钮” | 加载权重和激活后，为 KV 块预留的 HBM 比例 |

## 延伸阅读(Profondir la lecture)

- [vLLM 文档：推测解码](https://docs.vllm.ai/en/latest/features/spec_decode/):分块预填充与推测解码兼容性的官方资料──
- [vLLM 发行说明（NVIDIA）](https://docs.nvidia.com/deeplearning/frameworks/vllm-release-notes/index.html):2026: édition et rythme de diffusion
- [vLLM 博客：PagedAttention](https://blog.vllm.ai/2023/06/20/vllm.html)Le système de distribution est encore en cours de développement.
- [PagedAttention 论文（arXiv:2309.06180）](https://arxiv.org/abs/2309.06180): analyse et modification des fragments
- [Aleksa Gordic：深入 vLLM](https://www.aleksagordic.com/blog/vllm)Le V1 du régulateur
