# Gerçekte sim transfer (Sim-to-Real Transfer)

> Simulatif eğitimde, simülatörün taktiğini hatırlamak, simülatörün taktiğini hatırlamak, öğrenme kontrolcüsünün gerçeklik farkını aşmasını sağlamak için üç araçtır.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 08（PPO），阶段 2 · 10（偏差 / 方差）
**Time:** 约 45 分钟

## 问题(Problem)

訓練真足机器人缓慢、危险且昂贵──双足机器人需要数百万的训练回合才能学会走路;真足机器人哪怕摔倒一次,也可能损坏硬件──仿真提供无限次重置、确定性复现、并行环境,并不会造成物理损坏──

Ancak simülasyon makinesi doğru değildir. MuJoCo modelinin tanımladığı değerden daha büyük bir ıntııntılıktır.**现实差距（Reality Gap）**, yani gerçek dağılım ile gerçek dağılım arasındaki sistematik fark, makinelerin güçlendirilmesi için bir temel sorundur.

您需要*对仿真到现实分布偏移稳健*的策略──历史上 üç 条路线:随机化仿真器,随机化域), az miktarda gerçek veri uyarlama stratejisi ile (域适应/微调), veya 识别真实系统参数并匹配 (系统识别)──2026 yılının ana programı, Isaac Sim gibi üç kişi ve büyük çapta paralellik yaparak, Isaac Lab、GPU'nun Mujoco MJXi gibi.

## 概念(Konsep)

![三种仿真到现实范式：域随机化、域适应、系统辨识](../assets/sim-to-real.svg)

**域随机化（Domain Randomization，DR）。**Tobin 等(2017) Peng 等(2018) önerdi. Eğitim sırasında gerçek makinelerin tüm olası simülasyon parametreleri ile farklı simülasyonlar: kalitesi, 摩擦系数,电机比例微分:  Proportional-Derivative,PD) 益, 传感器 noise,相机位置,光照,纹理,接触模型.

- **优点：**Gerçek verilere ihtiyaç yok. Bir dizi program çok sayıda makine için kullanılabilir.
- **缺点：**过度随机化会产生通用而过于谨慎的策略── 过度噪音── 过度噪音── 过度噪音── 过度噪音──

**系统辨识（System Identification，SI）。**訓練前用真データ拟合真相参数──若能测量真机器人机械臂关节摩擦,就将它填入真相机,再训练预期这些参数值的策略──需要接触真相系统,但能直接缩小现实差距──

- **优点：**訓練目標精确、噪声低──
- **缺点：**策略看不到剩余模型错误; örneğin, elektro机死区 gibi küçük belirlenmeyen etkileri, yine de dağıtım başarısızlığına yol açar.

**域适应（Domain Adaptation）。**Bu nedenle, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir sürece, bir sürececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececece

- **现实—仿真—现实（Real2Sim2Real）：**Gerçek yolculuk öğrenmek için bir benzerlik yapın.$f(s, a, z) - f_{\text{sim}}(s, a)$Bu nedenle, bu yeniliklerin gerçek verilere ihtiyaç duyulmadığı için, farkı azaltmak için daha fazla gerçek verilere ihtiyaç duyulmaktadır.
- **观测适应（Observation Adaptation）：**Öğrenme tip özellik çekicisi ile, örneğin, karşı karşı ağı oluşturmak için bir görüntü ile bir görüntü haritalama, eğitim gerçek gözlem dönüştürmek için gerçek gözlem biçimi simülasyon stratejisi olacaktır. Kontrol makinesi hala gerçek yönünde vardır.

**特权学习 / 教师—学生（Privileged Learning / Teacher-Student）。**Miki 等(2022,ANYmal 四足机器人) önermiştir.

**大规模并行仿真（Massively Parallel Simulation）。**20242026 yıl, Isaac Lab、Mujoco MJX、Brax şehirden binlerce paralel robotlar üzerinde tek bir GPU üzerinde çalışabilmektedir.

**2026 年实际方案，以四足行走为例：**

1. Büyük ölçekli paralellik, ağırlık, ırmak, elektrik artışı, yük alanı otomatikleşme
2. Özel bilgi eğitimi öğretmen stratejileri kullanın, yeryüzü çizimleri, 机体速度真值,
3. Öğretmenlerin öğrenci stratejisinden öğrenciler sadece kendi vücutlarını kullanırlar.
4. Seçilebilir: Gerçek IMU'nun kendi kodlayıcı tarafından izlenme uygulanması
5. 部署,在10 以上环境零样本测试――失败时,安全束带的PPO kullanarak birkaç dakikalık gerçek ortamı değiştirmek―

```figure
f3-reality-gap
```

## 动手实现(Build It)

Bu ders kodu,                                                                                                                                                                                                                                                             

### 第 1 步:参数化仿真(Adım 1: parametre sim)

```python
def step(state, action, slip):
    if rng.random() < slip:
        action = random_perpendicular(action)
    ...
```

`slip`Gerçek makinelerde ise, ırmak, kalite, makinelerin artışına, ya da gerçek ile simülasyon arasındaki herhangi bir değişimin miktarına karşı koyabilir.

### 第 2 步: DR kullan 訓練(Adım 2: DR ile tren edin)

Her seferinde bir tane var .`slip ~ Uniform[0.0, 0.4]`, PPO 、Q 学习或其他算法,重复许多回合──

### 第3 步:在真滑移水平上零样本评估 (Büyük 3: sıfır çekim değerlendirmek)

- Evet .`slip ∈ {0.0, 0.1, 0.2, 0.3, 0.5, 0.7}`Ünce değerlendirme.`0.5`和 `0.7`Dışarıda DR trenman stratejisi, dışda ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak ırmak 

### 第 4 步:与狭范围训练比较(4 . adım: dar eğitimle karşılaştırın)

另训一个仅使用 `slip = 0.0`Bu da bir taktik.`slip`扫描范围评估──真实滑移 once > 0,就应看到性能大幅下降──

## 常见陷(Şeytanlar)

- **随机化过多。**- Evet .`slip ∈ [0, 0.9]`Ünce eğitim, stratejiyi çok kötü hale getirecek, 连优优路径都不尝试──应匹配*预期* gerçek dağılım, değil 任何事情都可能发生──
- **随机化过少。**訓練範囲太狭,策略完全不泛化──自動域随机化 (ADR) kullanmak, 策略改进扩散分布──
- **参数空间识别错误。**随机化错误对象, örneğin gerçek farkı, gerçek makineler için geç saatler, fakat gerçek makineler için geçersiz.
- **特权信息泄漏。**Öğretmen, sadece gözlemden bağımsız olarak, tüm düzeyde bir karar vererek, öğrencilerin takip etmesini engelleyebilir.
- **仿真到仿真迁移失败。**策略对更难的仿真变体都不稳健,对真实世界也不会稳健──部署前始终在留下的仿真变体上测试──
- **没有真实安全包络。**策略 in imitation and  real                                                                                                                                                                                                                                                          

## 实际应用(Use It)

2026 yıl simil gerçekle gerçek teknoloji:

| 领域 | 技术栈 |
|--------|-------|
| 足式移动（ANYmal、Spot、人形机器人） | Isaac Lab + DR + 特权教师 / 学生 |
| 操作（灵巧手、抓取放置） | Isaac Lab + DR + 视觉 DR-GAN |
| 自动驾驶 | CARLA / NVIDIA DRIVE Sim + DR + 真实数据微调 |
| 无人机竞速 | RotorS / Flightmare + DR + 在线适应 |
| 手指 / 手内操作 | OpenAI Dactyl，前所未有规模的 DR |
| 工业机械臂 | MuJoCo-Warp + SI + 少量真实数据微调 |

Her türlü kontrol görevleri uyumlu çalışma akımlarına uyar: mümkün olduğunca uygulanabilir, uygunsuzluk uygun olmayan bölümler, büyük çaplı stratejileri eğitmek, boğulmak, güvenlik engellerini sağlamak,

## 交付成果(Gemiş Yap)

保存为 `outputs/skill-sim2real-planner.md`- ...

```markdown
---
name: sim2real-planner
description: 为给定机器人与任务规划仿真到现实迁移流水线，覆盖 DR、SI 与安全。
version: 1.0.0
phase: 9
lesson: 11
tags: [rl, sim2real, robotics, domain-randomization]
---

给定机器人平台、任务及可用真实硬件时间，输出：

1. 现实差距清单。按预期影响排序列出疑似来源，包括接触、感知、执行延迟、视觉。
2. DR 参数。精确列表、范围、分布；根据真实测量论证各范围。
3. SI 步骤。需要测量哪些参数，以及测量方法。
4. 教师 / 学生划分。教师使用哪些特权信息，学生使用哪些观测。
5. 安全包络。底层限制、急停、备用控制器。

缺少 (a) 零样本仿真变体测试、(b) 安全屏障、(c) 回滚计划中的任一项，都拒绝部署。若 DR 范围宽于实测真实变化幅度的 3 倍，标记为可能过度随机化。
```

## 练习(Eğitimler)

1. **简单。**Bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden, bu yüzden,$\text{slip} \in \lbrace 0.0, 0.1, 0.3, 0.5 \rbrace$Ün değerlendirmek, çizim yapmak ve değişimlerin eğilimi ile ilgili bir rapor oluşturmak.
2. **中等。**采样 `slip ~ Uniform[0, 0.3]`訓練 DR Q 学习智能体, aynı tarama ölçeğini değerlendirmek için kullanmak.
3. **困难。**实现课程: slip=0.0 开始,每当策略达到最优的90% 扩大 DR 范围――与固定 DR 基线相比,达到 slip=0.3 零样本能力共需多少环境步――

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|-----------------------|
| 现实差距（Reality Gap） | “仿真到现实的差异” | 训练与部署之间物理 / 感知的分布偏移。 |
| 域随机化（DR） | “跨随机仿真训练” | 训练时随机化仿真参数，使策略泛化。 |
| 系统辨识（SI） | “测量现实并拟合仿真” | 估计真实物理参数，设置仿真以匹配。 |
| 域适应（Domain Adaptation） | “用真实数据微调” | 仿真训练后进行少量真实环境微调，可适应观测或动力学。 |
| 特权信息（Privileged Info） | “教师的真值” | 只有仿真拥有的信息，学生必须从观测历史推断。 |
| 教师 / 学生（Teacher/Student） | “将特权信息蒸馏到可观测信息” | 教师训练时走捷径，学生学习在没有捷径时模仿。 |
| 自动域随机化（ADR） | “自动扩大随机化” | 随策略改进扩大 DR 范围的课程。 |
| 现实到仿真（Real2Sim） | “用真实数据缩小差距” | 学习残差，使仿真模仿真实轨迹。 |

## 延伸阅读(Daha Fazla Okumak)

- [Tobin 等（2017）：用于深度神经网络从仿真迁移到现实的域随机化](https://arxiv.org/abs/1703.06907):原始 DR 论文,针对机器人视觉──
- [Peng 等（2018）：通过动力学随机化实现机器人控制从仿真到现实的迁移](https://arxiv.org/abs/1710.06537):动力学 DR、四足移动。
- [OpenAI 等（2019）：用机械手解魔方](https://arxiv.org/abs/1910.07113):Dactyl, büyük boyutta ADR
- [Miki 等（2022）：学习野外四足机器人的稳健感知移动](https://www.science.org/doi/10.1126/scirobotics.abk2822)Öğretmen: ANYmal 学生方法。
- [Makoviychuk 等（2021）：Isaac Gym，用于机器人学习的高性能 GPU 物理仿真](https://arxiv.org/abs/2108.10470)2025'te, 2026'da büyük çapta yapılan bir işleme başlatılmasını sağlayacak.
- [Akkaya 等（2019）：自动域随机化](https://arxiv.org/abs/1910.07113):ADR 课程方法──
- [Sutton 与 Barto（2018）：第 8 章，表格方法的规划与学习](http://incompleteideas.net/book/RLbook2020.pdf)Dyna  framework, model kullanılarak planlama ve rota şeklinde, modernin gerçek su akımının temelini oluşturur.
- [Zhao、Queralta 与 Westerlund（2020）：机器人深度强化学习中的仿真到现实迁移综述](https://arxiv.org/abs/2009.13303): simül gerçekli yöntemler 分类及基准结果──
