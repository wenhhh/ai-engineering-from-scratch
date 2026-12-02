# Fikirler ve düşünceler ağacı: Kasıtlı arama)

> 单条思维链(Chain-of-thought,CoT)轨迹没有回溯空间──思维树(Tree of Thoughts,ToT,Yao 等人,2023) düşünceyi ağaca çevirir, ve her noktaya kendi kendini değerlendirir.

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 01（智能体循环，Agent Loop）、阶段 14 · 03（Reflexion）
**Time:** ~75 分钟

## 学习目标(Eğitim hedefleri)

- Bu nedenle, değerli değerler, değerli değerler ve değerli değerler, değerli değerler ve değerler, değerli değerler ve değerler, değerler ve değerler, değerler ve değerler, değerler ve değerler, değerler ve değerler, değerler ve değerler, değerler ve değerler, değerler ve değerler, değerler ve değerler, değerler ve değerler, değerler ve değerler, değerler ve değerler, değerler ve değerler, değerler ve değerler, değerler, değerler ve değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler.
- Sınıfı kullanmak için kullanın.
- 扩展为玩具 LATS MCTS 循环,包含选择、扩展、模拟和反向传播──
- 判断何时值得承受搜索带来的词元倍增,如24点游戏、代码生成;何时单条轨迹就够用,如简单问答──

## 问题(Problem)

Düşünce zinciri, tek bir yol boyunca adım adım düşünülür. Eğer ilk adım hata yapılırsa, sonraki her adım yanlış bir öneme dayanır. 24 noktalık oyun boyunca, dört rakam ve + − × ÷ ile hesaplanan 24, GPT-4 CoT'nin doğruluk oranı sadece %4'dir.

推理, birçok aday sunmak, değerlendirmek, seçmek ve ölüm yoluna doğru geri dönme yeteneği gerekir.

## 概念(Konsep)

### Düşünceler Ağacı, Yao 等人, NeurIPS 2023)

Her nokta bir bağlantılı orta adımdır, yani 一段思考── her nokta K 个子思考──LLM kullanın.

```
                     (根节点（root）: "find 24 from 4 6 4 1")
                    /               |            \
           ("6 - 4 = 2")    ("4 + 1 = 5")    ("4 * 6 = 24")  <- 评分（Score）: HIGH
              /   \              |                  |
          ...    ...          ...                finish
```

Özö değerlendirmesi önemli bir süreçtir.`sure / likely / impossible`- Evet.`1..10`24 puanlık oyunda, üç kişi de CoT, GPT-4'in doğruluk oranından %4'ten %74'e yükseldi.

### LATS(Zhou 等人,ICML 2024)

LATS  MCTS  framework 统一 ToT、ReAct 和 Reflection──LLM  role:

- **策略（Policy）**: öneri Next step candidat行动, ReAct 风格──
- **价值函数（Value function）**:为部分轨迹评分, ToT 风格的自我评估──
- **自我反思器（Self-reflector）**Başarısız olduğunda, Reflexion biçimini kullanarak, gelecekte bir biçim biçimi oluşturmak için yeniden bir başlangıç yaptırmak için yazın.

环境反,即观察结果, will mix into value function, make search based on real tool results,而不只是模型意见──论文发表时的结果是: GPT-4 kullanımı HumanEval 上 92.7% 通过@1,为当时最佳; GPT-3.5 kullanımı WebShop 上平均得分 75.9, 基于梯度的微调──

### MCTS 最简说明(MCTS, en az)

Her zaman dört aşama vardır:

1. **选择（Select）**Ağaçlara bağlı yüksek güven, UCT), kök noktasından yaprak noktasına kadar.
2. **扩展（Expand）**K 个子节点的策略生成: K 个子节点的策略生成: K 个子节点的策略生成: K 个子节点的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略的策略
3. **模拟（Simulate）**Bu nedenle, değer fonksiyonları veya çevresel ödüller için değer noktası değerlendirmeleri için, stratejileri kullanmak ve bu yöntemleri kullanmak için, değer fonksiyonları veya çevresel ödüller için değerlendirmeleri kullanmak için, değer değerlendirmeleri ve değerlendirmeleri kullanmak için, değerlendirmeleri ve değerlendirmeleri kullanmak için, değerlendirmeleri ve değerlendirmeleri kullanmak için, değerlendirmeleri ve değerlendirmeleri kullanmak için, değerlendirmeleri ve değerlendirmeleri kullanmak için, değerlendirmeleri ve değerlendirmeleri kullanmak için.
4. **反向传播（Backpropagate）**Yol boyunca ziyaret sayısı ve değer değerlendirmeyi güncelleme

UCT 公式:`Q(s, a) + c * sqrt(ln N(s) / N(s, a))`◊ 1. hedef kullanmak, 2. hedef keşfetmek, 2. hedef ayarlamak.`c`- Evet.

### 成本现实(Kost gerçekliği)

搜索使词元使用量激增──24点游戏上 ToT 使用 CoT 的 1001000 倍词元,LATS 也类似──

- 已证明单条轨迹不够的任务,如24点游戏、复杂代码──
- Gerçeklik, gerçekte daha önemli bir görevdir.
- ¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢

Eğer görev sadece bir doğru cevap ise, değerlendirme cihazının gürültüsü çok büyükse, arama durumunu daha da kötüleştirir: Bu bir                                                                                                                                                                                                                                                

### 2026 yılının konumlandırılması

Büyük çoğunluk akıllı beden üretir LATS değil, ancak KRAKT'e göre birleştirilmiş araçlar üretir.

- Test, HumanEval gibi değer fonksiyonlarının kodlanmış akıllı bir vücut olarak kullanılır.
- 探索多条查询路径的深度研究智能体──
- LangGraph 子图中高度依赖规划工作流──

AlphaEvolve (第 11 课) 2025 yılının en önemli örneği: kod geliştirme arama (代码进行进化搜索) Evolutionary search),机器可检查的适应度 (机器可检查的适应度) Fitness) , 56 yıl içinde ilk kez 4x4 矩阵乘法 (矩阵乘法)  geliştirme (前沿的进步) 

```figure
tree-of-thoughts
```

## 动手实现(Build It)

`code/main.py`实现:

-                                                                                                                                                                                                                                                               
- Aynı görev üzerinde çalıştırılan oyuncaklar LATS MCTS döngüsü, seçimi içerir, genişletilir, benzerlik gösterir, ters yönde yayılır ve UCT seçimini kullanır.
- Görevi değer fonksiyonu, karakter değerlendirmesi ile kendi kendini değerlendirmek için bir grup oluşturulur.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

轨迹展示 ToT 如何使用BFS为每个节点扩展三个候选,并与LATS 通过MCTS 收到最佳模拟轨迹的过程对比──两者都会印字元数──

## 实际应用(Use It)

LangGraph 以子图模式提供 ToT 式探索;LangChain 团队 2024 yıl Mayıs LATS hakkında bloglar is reference tuturs。LlamaIndex 提供 `TreeOfThoughts`智能体── 2026 yılının çoğu için, bu model`if task_complexity > threshold: use_search()`门禁后;参见第 05 课的评估器-优化器 (Buyuncusu-Optimizer) 模式──

## 交付成果(Gemiş Yap)

`outputs/skill-search-policy.md`Görev biçimi, bütçe ve değerlendirme cihazı güvenliği üzerine, tek bir çizgiyle ReAct、ToT、LATS ve gelişmiş arama arasında seçim yapın.

## 练习(Eğitimler)

1. UCT c=0.1 ve c=2.0 ile ayrılığı 运行玩具 LATS──轨迹有什么变化?
2. 换成噪音更大的价值评分器,即加入随机扰动――MCTS'in en iyi noktalarını bulabilecek mi?
3. 实现束搜索 ToT,每层保留前 k 个节点,并与BFS比较──词元预算紧张时哪一种更好?
4. 阅读 LATS 第 5.1 节──复现 HumanEval'ın yol sayısı: ulaşmak için hangi yöntemleri kullanmak gerekir?
5. 阅读LATS 论文关于LATS 何时帮助较小的讨论──写一段决策规则,将任务形态映射到搜索策略──

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 思维树（Tree of Thoughts） | “分支式 CoT” | Yao 等人提出，由带自我评估的思考节点构成的树 |
| LATS | “面向 LLM 的 MCTS” | Zhou 等人提出，在 MCTS 下统一 ToT + ReAct + Reflexion |
| 树置信上界（UCT） | “置信上界” | 平衡利用（Q）与探索（ln N / n）的选择公式 |
| 价值函数（Value function） | “这个状态有多好” | 提示词诱导的 LLM 评分或环境奖励，用于反向传播 |
| 策略（Policy） | “行动提议器” | ReAct 式生成器，输出下一步候选思考或行动 |
| 模拟轨迹（Rollout） | “模拟的轨迹” | 使用策略从节点走到叶节点，再用价值函数评分 |
| 反向传播（Backpropagate） | “更新祖先节点” | 将叶节点奖励沿路径向上传递，更新访问次数与 Q |
| 搜索成本（Search cost） | “词元激增” | 24 点游戏中为 CoT 的 100-1000 倍，采用之前先做预算 |

## 延伸阅读(Daha Fazla Okumak)

- [Yao 等人，思维树（Tree of Thoughts，arXiv:2305.10601）](https://arxiv.org/abs/2305.10601)Klasik makale:
- [Zhou 等人，LATS（arXiv:2310.04406）](https://arxiv.org/abs/2310.04406)Bu yüzden, bu konuda bir şey yapmamalıyız.
- [LangGraph 概览（Overview）](https://docs.langchain.com/oss/python/langgraph/overview): arama için kullanılır
- [AlphaEvolve（arXiv:2506.13131）](https://arxiv.org/abs/2506.13131): Uses of proceduralisation evaluator's evolution search
