# 面向 LLM 的群体优化(Swarm Optimization for LLM,PSO、ACO)

> 仿生优化 đang quay trở lại lĩnh vực LLM.**LMPSO**(arXiv:2504.09247) sử dụng PSO, sẽ chỉ tốc độ của từng hạt như một gợi ý, bởi LLM 生成下一个候选; nó phù hợp với cấu trúc chuỗi输出 (mathematical expression 式、程序)**Model Swarms**(arXiv:2410.11163) sẽ đạt được mỗi LLM  chuyên gia nhìn vào các hạt PSO trên hình thức trọng lượng của mô hình, chỉ sử dụng 200 ví dụ, trong 9 tập dữ liệu so với 12 cơ sở**平均 13.3% 的提升****SwarmPrompt**(ICAART 2025) hỗn hợp PSO với Grey Wolf**AMRO-S**(arXiv:2603.12933) 借借 ACO 的信息素专家机制,用于多智能体 LLM 路由,获得 **4.7 倍加速**、có thể giải thích bằng chứng đường, cũng như sẽ được đưa ra và giải thích về các bước kiểm soát chất lượng.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 09 并行群体网络（Parallel Swarm Networks）, Phase 16 · 14 共识与拜占庭容错（Consensus and BFT）
**Time:** ~75 分钟

## 问题(vấn đề)

Các gợi ý của bạn trong đánh giá nhiệm vụ đạt điểm 62%, bạn muốn cải thiện nó. Cách đơn giản nhất là chuyển động nhỏ không thang, nhưng sự mở rộng của nó rất kém.

                                                                                                                                                                                                                                                              

Một mô hình tương tự cũng áp dụng cho các hệ thống thông minh trong nhiều hệ thống thông minh.

## 概念(Concept)

### PSO hồi tưởng

粒子群优化(Particle Swarm Optimization):连续搜索空间中的粒子群──每个粒子具有位置`x_i`Và tốc độ`v_i`❖ Mỗi lần:

```
v_i <- w * v_i + c1 * r1 * (p_best_i - x_i) + c2 * r2 * (g_best - x_i)
x_i <- x_i + v_i
评估 fitness(x_i)
若有改善，更新 p_best_i
若为全局最优，更新 g_best
```

Trong số đó,`p_best`Đó là lịch sử của hạt chính nó,`g_best`Đó là nhóm tốt nhất,`w, c1, c2`phân biệt là thói quen, nhận thức và quyền lực xã hội,`r1, r2`Đó là một yếu tố.

### LLM 输出上 PSO:LMPSO(PSO về kết quả LLM  LMPSO)

arXiv:2504.09247 将 PSO 适应到 LLM 生成的结构化输出(数学表达式、程序) ・・・ Mỗi hạt đều là ứng cử viên输出。速度是一个*提示(快速)*, mô tả cách hướng về cá nhân hoặc toàn局最佳方向修改当前输出──LLM 根据速度提示生成新输出──速度的惯性可表现为进行小幅增量修改这样的提示──

Điều kiện dưới đây hiệu quả tốt:
- 输出具有结构(可解析、可评估)
- 适应度(fitness)可自动计算(运行测试、算术求值)
- 群体较小 ((约 1030 个粒子), do đó LLM 调用总数可控。

Khi thích ứng cần kiểm tra nhân tạo thì hiệu quả không tốt, vì chi phí của mỗi thế hệ sẽ trở nên khó chịu.

### Mô hình Swarms

ArXiv:2410.11163 sẽ chuyển PSO từ lớp xuất sang * mô hình* tầng。 mỗi hạt là một chuyên gia LLM(phụ lục)。 nhóm thông qua không thang nâng cấp, sẽ chuyển các tham số sang vị trí tốt nhất của tập thể。 Kết quả báo cáo: mỗi lần代 chỉ sử dụng 200 ví dụ, đạt được trung bình 13.3% tăng trưởng so với 12 cục dữ liệu trên 9 cục dữ liệu。

关键洞见是:LLM 专家模型在共享参数流形 ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  () )  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  ()  () )  ()  ()  () )  ()  ()  ()  () )  ()  ()  ()  () )  ()  ()  ()  ()  ()  () )  ()  ()  ()  ()

### ACO hồi hồi: ((ACO refresher,Dorigo,1992)

群优化(Ant Colony Optimization): 遍历图, mỗi条路径 có đường mòn thông tin.

### AMRO-S:用于智能体路由的 ACO(ACO cho chuyển hướng đại lý)

ArXiv:2603.12933 sẽ sử dụng ACO cho nhiều tuyến đường thông minh. Mỗi loại nhiệm vụ là một mục tiêu, mỗi tuyến đường thông minh là một tuyến đường có thể chọn.

- **可解释的路由证据（Interpretable routing evidence）。**信息素强度 là tín hiệu có thể đọc được của con người.
- **质量门控异步更新（Quality-gated asynchronous update）。**Chỉ sau khi kiểm tra chất lượng thông qua mới cập nhật thông tin, sẽ được đưa ra với việc tìm hiểu giải pháp.
- Trong nhiều cơ thể thông minh đường từ cơ sở để thực hiện**4.7 倍加速**

质量控制 rất quan trọng: không có nó, tốc độ nhanh nhưng trả lời sai, các cơ thể thông minh cũng sẽ tích lũy thông tin, khiến hệ thống bị khóa trên một tuyến đường tồi tệ.

### 何时将 PSO / ACO 用于 LLM(Khi sử dụng PSO / ACO cho LLM)

**以下情况使用 PSO：**
- 搜索空间连续,或能映射为连续参数(提示嵌入、LoRA 权重、数值生成参数)
- 适应度计算成本低且可自动完成──
- 群体可以比较小 ((1030) ⋅

**以下情况使用 ACO：**
- 问题涉及路由或路径选择──
- 决策随时间强化 (nói giống như các loại nhiệm vụ sẽ xuất hiện lặp lại)
- 需要可解释的路由决策证据──

**以下情况两者都不要使用：**
- 适应度需要人工审查 (代代过于昂贵)
- 搜索空间以 PSO 无法覆盖的方式呈现离散组合结构 (tạm dịch: 搜索空间)
- Thực tế thời gian quyết định có yêu cầu trì hoãn nghiêm ngặt (trong phương pháp đơn toàn bắt đầu, PSO/ACO 收较慢) 

### 仿生方法为何仍有优势 (((Tại sao nguồn cảm hứng sinh học vẫn thắng)

Phương pháp dựa trên thang cần có tín hiệu nhỏ. Phương pháp LCM không phải là tự nhiên có thể có được. Phương pháp giả tạo thang cần có hiệu quả nhưng cần có sự đào tạo đắt tiền.

PSO và ACO chỉ cần một hàm đánh giá (evaluator) chỉ cần có thể đánh giá cho các ứng viên ra hoặc đưa ra quyết định, bạn có thể tối ưu hóa trong không gian này.

### 实际限制 (trên giới hạn thực tế)

- **群体预算（Population budget）。**N 个粒子 × T 次代 × 单次评估成本――若 LLM 评估约为每次调用 $0.02，20 个粒子的 PSO 运行 50 次迭代约花费 $20 ❖ Đáng lẽ theo quy hoạch này
- **探索与利用（Exploration vs exploitation）。**信息素衰减率与PSO惯性涉及权衡;衰减过快会遗忘解,过慢会困在早期局部最优──
- **灾难性漂移（Catastrophic drift）。**Nếu thích ứng với sự thay đổi về khung cảnh (New Data Distribution), hai thuật toán đều có thể trước tiên nhận được sự phát triển lại.

```figure
swarm-stigmergy
```

## 动手构建(Xây dựng nó)

`code/main.py`实现:

- `LMPSO`Trong các phân tử này, các hàm có thể được sử dụng để tạo ra các hàm có thể được sử dụng trong các phân tử khác nhau.
- `AMRO_S`:ACO 风格路由──3 个智能体、4 种任务类型、信息素矩阵、100 个路由任务──印随时间变化的(任务_type → 智能体选择) phân bố, hiển thị轨迹 hình thành──
- So sánh: trong dòng nhiệm vụ tương đương so với các đường tự động và đường ACO, đo chất lượng và chậm lại.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出:
- LMPSO: g_best 适应度在30次代中 从随机水平升至接近最佳.
- AMRO-S: Thông tin tính năng ổn định đến mỗi loại nhiệm vụ phù hợp với các nhiệm vụ; chất lượng của ACO 路由比随机路由高约30~40%,延迟也降低(重试更少) 

## 实际使用(Tận dụng nó)

`outputs/skill-swarm-optimizer.md` giúp cho vấn đề tối ưu hóa LLM / 智能体选择 PSO、ACO、遗传算法或基于梯度的优化器──

## 交付上线(Ship It)

- **从小规模开始（Start small）。**1020 hạt,2050 lần 代── chỉ có đường thu nhập hiển thị rõ ràng thu nhập khi mở rộng quy mô──
- **逐次迭代记录信息素或 g_best（Log pheromones or g_best per iteration）。**Không có ghi chép, điều tra rất khó.
- **对更新施加质量门控（Quality-gate updates）。**Đặc biệt là ACO: tốc độ nhanh nhưng câu trả lời sai:
- **分布变化时重设衰减（Reset decay on distribution shift）。**评估 phân bố thay đổi, old信息素会过时; tái đặt chúng, hoặc tạm thời sẽ tăng tỷ lệ suy giảm gấp đôi.
- **限制单次迭代成本（Cap the per-iteration cost）。**输出每次代成本指标──每次代花费$500──只有提升0.5% PSO 无法交付──

## 练习(Các bài tập)

1. 运行 `code/main.py`, quan sát LMPSO 收──将群体大小设为5、10、20、50── đạt đến một quy mô lớn như thế nào sau đó,收时间的收益趋向和?
2. 实现灾难性漂移实验: 在第30 次代后改变适应度函数──PSO 适应有多快?重置 `p_best`Có giúp gì không?
3. Vì AMRO-S  tăng chất lượng kiểm soát: chỉ trong đánh giá điểm > 0.7 时沉积信息素―― so với phiên bản không kiểm soát, nhận thay đổi như thế nào?
4. 阅读 LMPSO(arXiv:2504.09247)。将论文的速度即提示映射回你的数值速度──模拟丢失了什么,又保留了什么?
5. 阅读 AMRO-S(arXiv:2603.12933)。实现解的推理快速路径,异步更新信息素──这如何改变持续负载下的系统延迟?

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

## 延伸阅读(Vì tiếp tục đọc)

- [Kennedy 与 Eberhart：粒子群优化（Particle Swarm Optimization）](https://ieeexplore.ieee.org/document/488968): 19995 năm PSO 论文──
- [Dorigo：蚁群优化（Ant Colony Optimization）](https://www.aco-metaheuristic.org/about.html):1992 năm ACO 基础。
- [LMPSO：语言模型粒子群优化（Language Model Particle Swarm Optimization）](https://arxiv.org/abs/2504.09247): Façãng cấu trúc LLM 输出 PSO。
- [Model Swarms：无梯度 LLM 专家优化（gradient-free LLM expert optimization）](https://arxiv.org/abs/2410.11163):模型权重子空间上的 PSO。
- [AMRO-S：蚁群多智能体路由（ant-colony multi-agent routing）](https://arxiv.org/abs/2603.12933): có chất lượng kiểm soát thông tin
