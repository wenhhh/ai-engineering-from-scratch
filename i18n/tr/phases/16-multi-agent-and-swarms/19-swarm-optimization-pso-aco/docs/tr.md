# 面向 LLM 的群体优化(LLM için Swarm Optimization,PSO、ACO)

> 仿生优化正在LLM 领域回归──**LMPSO**(arXiv:2504.09247) kullanılarak, her parçacığın hızını göstermek için bir ipucu olarak, LLM tarafından 生成下一个候选; yapılandırılmış序列输出 için uygundur.**Model Swarms**(arXiv:2410.11163) her LLM 专家 model ağırlık akış şeklinde PSO parçacıkları, sadece 200 örnek kullanarak, 9 veri kümesi karşı 12 temel çizgi elde edilecek**平均 13.3% 的提升**- Evet.**SwarmPrompt**(ICAART 2025) Karışık PSO ile Gray Wolf Algoritmi Optimization提示**AMRO-S**(arXiv:2603.12933) ACO'nun bilgi uzmanlığı mekanizmasını, kullanmak için çok zeki bir LLM 路由,获得 **4.7 倍加速**、 açıklanabilir yol kanıtları, ayrıca akıl yürütme ve öğrenme çözümlerinin kalitesi kontrolü değişikliği yenilecek.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 09 并行群体网络（Parallel Swarm Networks）, Phase 16 · 14 共识与拜占庭容错（Consensus and BFT）
**Time:** ~75 分钟

## 问题(Sorun)

Görev değerlendirmesinde %62 puan alıyorsunuz. Bunu geliştirmek istiyorsunuz. En basit uygulama, dereceli olmayan el düzenlemeleri, ancak genişleme oranı çok düşüktür.

Klasik yaşam gibi optimizasyonlar, sürekli arama alanına yönelik PSO ve yön yönlü yol seçimi ACO'ları da dahil olmak üzere, bu durum için tasarlanmıştır: gereksiz derecede, grup tabanlı, her değerlendirme maliyeti düşük.

Aynı model, çok zeki vücut sistemindeki zeki vücutların* yolundan geçerlidir. * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * * *

## 概念(Könce)

### PSO tekrarla­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­­

粒子群优化(Particle Swarm Optimization):连续搜索空间中的粒子群──每个粒子具有位置`x_i`Ve hız `v_i`❖ Her zaman:

```
v_i <- w * v_i + c1 * r1 * (p_best_i - x_i) + c2 * r2 * (g_best - x_i)
x_i <- x_i + v_i
评估 fitness(x_i)
若有改善，更新 p_best_i
若为全局最优，更新 g_best
```

Bunlardan,`p_best`Partikelin kendi tarihinin en iyisi.`g_best`- Evet, en iyi grup.`w, c1, c2`İstihbarat, anlayış ve sosyal güç,`r1, r2`Bu bir olay.

### LLM 输出上 PSO:LMPSO(PSO on LLM outputs  LMPSO)

arXiv:2504.09247 将 PSO 适应到LLM 生成的结构化输出(mathematical expression 式、程序) ・・・ her parçacık da aday输出。速度是一个*提示(快速)*, describe how朝个体或全局最优方向修改当前输出──LLM 速度提示根据生成新输出──速度的惯性可表现为进行小幅增量修改的提示──

Aşağıdaki koşullar iyi sonuç veriyor:
- 输出具有结构(可解析、可评估)
- 适应度(fitness) 可自动计算(运行测试、算术求值)
- 群体较小 ((約1030 个粒子), bu nedenle LLM 调用总数可控──

Adaptasyon yapay inceleme gerektirdiğinde, sonuçlar kötüdür, çünkü her neslin maliyeti kabul edilebilir olmayacaktır.

### Model Swarms

ArXiv:2410.11163 PSO'yu çıkış seviyesinden model seviyesine taşıyacak. Her  parçacık  bir uzman LLM  parametre  grup,  parametre                                                                                                                                                                                                                                       

关键洞见是:LLM 专家模型在共享参数流形 (PSO) 中本就彼此接近.

### ACO tekrarla ((ACO yenileme,Dorigo,1992)

群优化(Ant Colony Optimization):遍历图,每条路径有信息素轨迹──的移动概率按信息素强度加权──完成任务的按解质比例沉积信息素──信息素随时间衰减──

### AMRO-S:用于智能体路由的 ACO(ACO ajan yönlendirme için)

ArXiv:2603.12933 ACO'yu çok zeki vücut yollarına kullanır. Her görev tipi bir amaçlı yer, her zeki vücut bir seçilebilir yoludur.

- **可解释的路由证据（Interpretable routing evidence）。**信息素强度, insan tarafından okunur.
- **质量门控异步更新（Quality-gated asynchronous update）。**Sadece kalite kontrolü sonrasında bilgiyi yenileyerek, değerlendirilecek ve öğrenilmeye yardımcı olacaktır.
- Çok Akıllı Bir Yöntemle Başlangıçta Başlatılmak**4.7 倍加速**- Evet.

Kalite kontrolü önemlidir: Yanlış bir bilgi sistemi de toplanır ve sistem kötü yollara bağlı olur.

### 何时将 PSO / ACO LLM için kullanılır

**以下情况使用 PSO：**
- 搜索空间连续,或能映射为连续参数(提示嵌入、LoRA 权重、数值生成参数) ⋅
- 适应度计算成本低且可自动完成──
- 群体可以比较小 ((10 30) ⋅

**以下情况使用 ACO：**
- 问题涉及路由或路径选择──
- 决策随时强化 (shame task type will repeat) ⋅
- 需要可解释的路由决策证券──

**以下情况两者都不要使用：**
- 适应度需要人工审查 (Yeni bir kez fazla pahalı)
- 搜索空间 无法覆盖的形式呈现离散组合结构 (PSO) 转用遗传算法)
- Gerçek zaman kararları için sıkı bir gecikme gereksinimleri vardır.

### 仿生方法为何仍有优势 ((Bio-inspired neden hala kazanıyor))

梯度 tabanlı yöntemler kullanılabilir sinyaller ve yol kararları almak için gerekli değildir.

PSO ve ACO sadece bir değerlendirme cihazı (evaluator) * fonksiyonu gerekir.

### 实际限制 (Praktik sınırlar)

- **群体预算（Population budget）。**N 个粒子 × T 次代 × 单次评估成本――若 LLM 评估为每次调用 $0.02，20 个粒子的 PSO 运行 50 次迭代约花费 $20 ❖ Bu planın uygulanması gerekir
- **探索与利用（Exploration vs exploitation）。**信息素衰退率与PSO 惯性涉及权衡; 衰减过快会遗忘解,过慢会困在早期局部最优──
- **灾难性漂移（Catastrophic drift）。**Yeni veri dağılımının değişmesine uygun olarak iki algoritma daha önce gerçekleşebilir.

```figure
swarm-stigmergy
```

## 动手构建(Build It)

`code/main.py`实现了:

- `LMPSO`Bu nedenle, bu işlemin en iyi sonuçları, en iyi sonuçları, en iyi sonuçları, en iyi sonuçları, en iyi sonuçları, en iyi sonuçları, en iyi sonuçları, en iyi sonuçları, en iyi sonuçları, en iyi sonuçları, en iyi sonuçları, en iyi sonuçları, en iyi sonuçları, en iyi sonuçları, en iyi sonuçları, en iyi sonuçları, en iyi sonuçları, en iyi sonuçları, en iyi sonuçları, en iyi sonuçları, en iyi sonuçları, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi sonuçlar, en iyi
- `AMRO_S`:ACO 风格路由──3 个智能体、4 种任务类型、信息素矩阵、100 个路由任务──打印随时变化的(task_type → 智能体选择) dağılım, gösterim轨迹形成──
- Göreş: Aynı görev akımında, ölçüm kalitesi ve gecikmesi ile karşılaştırıldığında,

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出:
- LMPSO:g_best 适应度在30次代中随机水平提升至接近最佳――
- AMRO-S: Bilgi düzeyi her görev sınıfının uygun akıllı bedenine kadar sabit; ACO 路由的质量比随机路由高约30~40%,延迟也降低(重试更少) 

## 实际使用(Yapın)

`outputs/skill-swarm-optimizer.md` yardım için LLM / 智能体优化问题选择PSO、ACO、遗传算法或基于梯度的优化器──

## 交付上线(Gemiş Ol)

- **从小规模开始（Start small）。**10 20 粒子,20 50 代── sadece 曲線 açık 收益时才扩大──
- **逐次迭代记录信息素或 g_best（Log pheromones or g_best per iteration）。**轨迹记录,调试群体优化器会很困难──
- **对更新施加质量门控（Quality-gate updates）。**Özellikle de ACO 路由: hızlı ama yanıt yanlış olan akıllı vücut bilgi birikimi gerekir.
- **分布变化时重设衰减（Reset decay on distribution shift）。**评估分布变化后,旧信息素会过时; 重置它们,或暂时将衰减率翻倍──
- **限制单次迭代成本（Cap the per-iteration cost）。**输出每次代成本指标──每次代花费$500、仅提升0.5%的PSO 无法交付──

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`LMPSO'nun 5、10、20、50 olarak belirlediği büyüklükte bir grup olarak, daha sonra, toplam zamanın kazancı                                                                                                                                                                                                                                               
2. 实现灾难性漂移实验:在第30 次代后改变适应度函数──PSO 适应有多快?重置 `p_best`Yardımcı mıydı?
3. AMRO-S  質量門控: Sadece değerlendirme puanı > 0.7 时沉积信息素── 門控版 ile karşılaştırıldığında, 收 nasıl değişti?
4. LMPSO'nun 阅读 LMPSO(arXiv:2504.09247)                                                                                                                                                                                                                                                    
5. 阅读 AMRO-S(arXiv:2603.12933) ――实现解的推理快速路径,异步更新信息素──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 粒子群优化（PSO） | “Particle Swarm Optimization” | Kennedy 与 Eberhart，1995。基于群体的无梯度优化器。 |
| 蚁群优化（ACO） | “Ant Colony Optimization” | Dorigo，1992。通过信息素轨迹优化路径或路由。 |
| LMPSO | “结合 LLM 生成的 PSO” | arXiv:2504.09247。速度是提示；LLM 产生候选。 |
| Model Swarms | “专家权重上的 PSO” | arXiv:2410.11163。在模型参数子空间执行无梯度更新。 |
| AMRO-S | “用于智能体路由的 ACO” | arXiv:2603.12933。任务类型 × 智能体上的信息素矩阵。 |
| p_best / g_best | “个体 / 全局最优” | 每个粒子及整个群体截至当前发现的最优解。 |
| 信息素（Pheromone） | “路由记忆” | 边上的强度，随时间衰减，依据质量沉积。 |
| 质量门控更新（Quality-gated update） | “只从良好运行中学习” | 以质量检查作为信息素沉积的条件。 |
| 灾难性漂移（Catastrophic drift） | “分布变化” | 适应度景观改变；旧 p_best 和信息素过时。 |

## 延伸阅读(Daha Fazla Okumak)

- [Kennedy 与 Eberhart：粒子群优化（Particle Swarm Optimization）](https://ieeexplore.ieee.org/document/488968):995 yıl PSO 论文──
- [Dorigo：蚁群优化（Ant Colony Optimization）](https://www.aco-metaheuristic.org/about.html)"1992 yıl ACO 基础。
- [LMPSO：语言模型粒子群优化（Language Model Particle Swarm Optimization）](https://arxiv.org/abs/2504.09247)Şirketin kuruluş ve yönetim kurulu üyeleri
- [Model Swarms：无梯度 LLM 专家优化（gradient-free LLM expert optimization）](https://arxiv.org/abs/2410.11163)Model: PSO
- [AMRO-S：蚁群多智能体路由（ant-colony multi-agent routing）](https://arxiv.org/abs/2603.12933): Kalite kontrolü olan bilgi düzeyi
