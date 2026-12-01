# 直接偏好优化系列 (直接偏好优化系列)

> 拉斐洛夫等 (Rafailov et al.) 证实,RLHF的最优化可以使用偏好数据表示为闭式形式,因此可以跳过显式奖励模型,直接优化策略. 这种见解衍生出一系列的方法,每种方法都修复了DPO的一种失效模式.

**Type:** Learn
**Languages:** Python (stdlib, six-variant preference-loss comparator), TypeScript
**Prerequisites:** 阶段 18 · 01（InstructGPT）、阶段 18 · 02（奖励投机（Reward hacking））、阶段 10 · 08（直接偏好优化基础（DPO basics））
**Time:** ~75 分钟

## 学习目标 (学习目标)

- 从带 KL 约束的 RLHF 最优解推导 DPO 的闭式形式──
- 解释IPO、KTO、SimPO、ORPO 和 BPO 分别修复了DPO的哪种失效模式.
- 区分隐式奖励差距 (隐含奖励差距) 与偏好强度 (偏好强度) ,并解释IPO的恒等映射 (身份映射) 为什么重要──
- 解释拉斐洛夫等(NeurIPS 2024) 为何证明,即使没有显式奖励模型,DAA 仍会过度优化──

## 问题问题问题

第1课的RLHF目标:

```math
\max_{\pi} \; \mathbb{E}_{x, y \sim \pi} \big[ r(x, y) \big] - \beta \, \mathrm{KL}(\pi \,\|\, \pi_{\text{ref}})
```

具有已知的最优解:

```math
\pi^*(y \mid x) = \frac{1}{Z(x)} \, \pi_{\text{ref}}(y \mid x) \exp\!\left(\frac{r(x, y)}{\beta}\right)
```

因此,奖励可以由最佳策略和参考策略来定义:

```math
r(x, y) = \beta \log \frac{\pi^*(y \mid x)}{\pi_{\text{ref}}(y \mid x)} + \beta \log Z(x)
```

将它代入布拉德利-特利 偏像然后,配分函数(分区函数)`Z(x)`会被消灭,因为它只依赖于`x`,剩下的只是一个涉及策略参数的损失函数,不再需要奖励模型.

问题在于,这个推假设最优化可达,偏好数据位于分布内,并且参考策略是真正的模式点.

## 概念:概念

### 直接偏好优化(DPO,拉斐洛夫等,2023年

```math
L_{\text{DPO}} = -\log \sigma\!\left(
  \beta \log \frac{\pi(y_w \mid x)}{\pi_{\text{ref}}(y_w \mid x)}
  - \beta \log \frac{\pi(y_l \mid x)}{\pi_{\text{ref}}(y_l \mid x)}
\right)
```

可能出现的问题:

- 隐式奖励差距`beta * (log(pi/pi_ref)_w - log(pi/pi_ref)_l)`没有上界. 微小的偏好也可能产生任意大的差距.
- 损失将推动被选回答与被拒回答的对数概率朝相反方向变化. 只要被拒绝回答下降更快,被选回答的绝对对数概率也可以被压低.
- 根据参考策略,两个回答都很罕见,

### 恒等偏好优化(IPO,Azar等,2024)

恒等偏好优化 (恒等偏好优化) 用偏好概率上的恒等映射替代数量标志性.

```math
L_{\text{IPO}} = \left( \log \frac{\pi(y_w \mid x)}{\pi_{\text{ref}}(y_w \mid x)} - \log \frac{\pi(y_l \mid x)}{\pi_{\text{ref}}(y_l \mid x)} - \frac{1}{2\beta} \right)^2
```

间隔受`1/(2 beta)`限制――偏好强度与隐式奖励差距成正比,不会无限膨胀――

### 卡尼曼特沃斯基优化(KTO,Ethayarajh等,2024)

卡尼曼特沃斯基优化 (卡尼曼-特沃斯基优化) 完全放弃了结构――给定单个已标记输出,以及期望或不期望的二元信号,它将映射到前景理论 (前景理论) 效果:

```math
v(x, y) = \sigma\!\left(\beta \log \frac{\pi(y \mid x)}{\pi_{\text{ref}}(y \mid x)} - z_{\text{ref}}\right)
```

收益与损失采用不同权重,体现损失厌恶,损失厌恶,利是可以使用大量无配对数据.

### 简单偏好优化(SimPO,Meng等,2024)

简单偏好优化 (简单偏好优化) 使训练信号与生成过程一致. 它完全移除了参考策略,并按长度归结到数似然:

```math
L_{\text{SimPO}} = -\log \sigma\!\left(
  \frac{\beta}{|y_w|} \log \pi(y_w \mid x)
  - \frac{\beta}{|y_l|} \log \pi(y_l \mid x)
  - \gamma
\right)
```

其中使用间隔`gamma`保持稳定.长度归化消除了利用DPO长度偏差失效模式的动机.`y_w`结果是对数概率差距更大.

### 优势比偏好优化(ORPO,Hong等,2024)

优势比偏好优化 (Odds-Ratio 偏好优化) 在标准 SFT 负对数似然 (Negative log-likelihood) 中添加偏好项:

```math
\begin{aligned}
L_{\text{ORPO}} &= L_{\text{NLL}}(y_w) + \lambda L_{\text{OR}} \\
L_{\text{OR}} &= -\log \sigma\!\left(\log \frac{\text{odds}(y_w)}{\text{odds}(y_l)}\right)
\end{aligned}
```

它不使用参考策略,而是由SFT项充满正规化项.

### 行为保持优化(BPO,ICLR 2026 投稿,OpenReview id=b97EwMUWu7)

方法指出被选中回答退化问题:DPO保留排序`y_w > y_l`虽然`y_w`论文报告,在Llama-3.1-8B-Instruct的数学推理任务上,与DPO相比,准确率提高了10.1%──

### 普遍结论:DAA 仍会过度优化(普遍结果:DAA仍然过度优化)

拉斐洛夫等人的直接对齐算法中奖励模型过度优化缩放定律(NeurIPS 2024) 在多个数据集和不同KL 预算下,使用DPO、IPO、SLiC 训练策略金标准奖励与KL 变化的曲线,与高等人的曲线一样,呈现前达到峰值再崩的形状.

它们只是将问题发生的位置从奖励模型过度优化转化参考策略比值过度优化.

### 如何选择(在其中选择,2026)

- 如果有大量的偏好数据,使用保守的beta的DPO;如果长度偏差明显,则使用SimpO.
- 如果有非配对二元反,使用KTO──
- 如果您希望从基础模型开始采用单阶段流水线,请使用ORPO.
- 如果在DPO日志中出现被选中回答的对数概率退化,使用BPO──
- 如果偏好强度差异很大,而且DPO正趋于和,使用IPO.

每个实验室都会对所有五种方法进行一系列测试,再选择每一个任务的最佳方法.

```figure
dpo-margin
```

## 实际应用 (使用它)

`code/main.py`在玩具偏好数据集中,比较六种损失:DPO、IPO、KTO、SimPO、ORPO和BPO,其中真实偏好强度随着配对而变化.每个损失都使用一个小型软max策略,在相同的500个样本上优化.程序绘制了每个方法的最终胜率,选择答案的数量概率偏移,以及隐式奖励的分散程度.

## 交付成果(发送它)

本课生成 `outputs/skill-preference-loss-selector.md`△给定数据集统计信息 (配对或非配对,偏好强度可变或一致,长度分布) 和训练目标 (单阶段,或先SFT再偏好训练),推一种偏好损失,并报告其防范失效模式――

## 练习(练习)

1. 运行`code/main.py`报告DPO和BPO 最终被选中回答数量概率下降量.

2. 修改偏好数据,使所有配对具有相同强度.

3. 让被拒绝回答的平均长度达到被选中回答的2倍. 在不改变其他设置的情况下,使用数值展示DPO对长度的利用,以及SIMPO对此问题的修复.

4. 拉斐洛夫等 (Rafailov等) 认为DAA 会过度优化──复现一个单点版本:绘画被选中回答减去被拒绝回答的 KL 散度,并观察到beta 较大时 DPO 的过度优化──

5. 阅读BPO论文摘要(OpenReview b97EwMUWu7) 』写出BPO 在DPO上添加的那一行修正,并与 `code/main.py`中核核对应的实现

## 关键术语(关键条款)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 直接偏好优化（DPO） | “没有奖励模型的 RLHF” | 从 RLHF 闭式最优解推导的损失，只涉及策略参数 |
| 隐式奖励（Implicit reward） | “对数比” | `beta * log(pi(y\|x) / pi_ref(y\|x))`，即 DPO 隐含的奖励 |
| 恒等偏好优化（IPO） | “有界 DPO” | 用恒等映射替代对数 sigmoid；隐式奖励差距以 `1/(2 beta)` 为上限 |
| 卡尼曼–特沃斯基优化（KTO） | “非配对 DPO” | 在单个标签上使用带损失厌恶的前景理论效用 |
| 简单偏好优化（SimPO） | “无参考策略的 DPO” | 长度归一化对数似然加间隔，不使用参考策略 |
| 优势比偏好优化（ORPO） | “单阶段 DPO” | 负对数似然加优势比偏好项，从基础模型开始一次完成训练 |
| 行为保持优化（BPO） | “保持被选中回答的 DPO” | 在 DPO 上增加惩罚项，惩罚被选中回答绝对对数概率的下降 |
| 被选中回答退化（Degraded Chosen） | “被选中的也下降了” | 只要被拒绝回答下降得更快，DPO 就会降低被选中回答的对数概率 |
| 直接对齐算法（DAA） | “直接对齐算法” | 任何跳过显式奖励模型的偏好损失方法 |

## 延伸阅读(进一步阅读)

- [Rafailov 等：直接偏好优化（Direct Preference Optimization，NeurIPS 2023，arXiv:2305.18290）](https://arxiv.org/abs/2305.18290)
- [Azar 等：理解从人类偏好中学习的通用理论范式（A General Theoretical Paradigm to Understand Learning from Human Preferences，AISTATS 2024，arXiv:2310.12036）](https://arxiv.org/abs/2310.12036)标签:
- [Ethayarajh 等：KTO，将模型对齐视为前景理论优化（KTO: Model Alignment as Prospect Theoretic Optimization，arXiv:2402.01306）](https://arxiv.org/abs/2402.01306)
- [Meng、Xia、Chen：简单偏好优化（SimPO，NeurIPS 2024，arXiv:2405.14734）](https://arxiv.org/abs/2405.14734)
- [Hong、Lee、Thorne：优势比偏好优化（ORPO，EMNLP 2024，arXiv:2403.07691）](https://arxiv.org/abs/2403.07691)
- [BPO：行为保持优化（Behavior Preservation Optimization，ICLR 2026，OpenReview b97EwMUWu7）](https://openreview.net/forum?id=b97EwMUWu7)
- [Rafailov 等：直接对齐算法中奖励模型过度优化的缩放定律（Scaling Laws for RM Overoptimization in DAAs，NeurIPS 2024，arXiv:2406.02900）](https://arxiv.org/abs/2406.02900)
