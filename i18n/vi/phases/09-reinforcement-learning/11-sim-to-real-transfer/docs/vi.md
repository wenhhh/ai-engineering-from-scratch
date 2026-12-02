# Từ仿真迁移到现实 (Sự chuyển đổi từ Sim đến Real)

> Trong thực hành giả mạo, tập luyện là một chiến lược thất bại trên phần cứng, là ghi nhớ chiến lược của máy giả mạo.

**Type:** Learn
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 9 · 08（PPO），阶段 2 · 10（偏差 / 方差）
**Time:** 约 45 分钟

## 问题(Vấn đề)

训练真足机器人缓慢、危险且昂贵──双足机器人 cần hàng triệu người tập tập hợp để học cách đi bộ; thực tế双足机器人 dù rơi một lần, cũng có thể làm hỏng các phần cứng──仿真 cung cấp không giới hạn lần đặt lại、 xác định tính tái hiện、 đồng hành môi trường, và sẽ không gây ra thiệt hại vật lý──

Nhưng thiết bị giả mạo không chính xác. Phân có độ gầy hơn giá trị mô hình MuJoCo mô tả,相机 tồn tại giả mạo không chứa các biến đổi ống kính, máy có 99% 模仿 mô hình bỏ qua sự chậm trễ, trở lại và 和── gió, bụi, biến đổi ánh sáng sẽ phá hủy chiến lược đào tạo trên hình ảnh lý tưởng.**现实差距（Reality Gap）**, tức là sự khác biệt hệ thống giữa phân bố thực tế và phân bố thực tế, là vấn đề cốt lõi của việc triển khai máy tính.

Bạn cần phải* đối phó với giả thuyết để phân phối thực tế chuyển hướng ổn định* của chiến lược. Trong lịch sử có ba tuyến: tự động hóa giả thuyết (随机化仿真器), sử dụng ít dữ liệu thực tế (trực tế) để ứng dụng chiến lược (域适应 / 微调), hoặc nhận ra các hệ thống thực tế (系统识别) ⋅ 2026 năm chính thức kết hợp với ba người và quy mô lớn và thực hành giả thuyết, như Isaac Sim, Isaac Lab, GPU trên Mujoco MJX.

## 概念(The Concept)

![三种仿真到现实范式：域随机化、域适应、系统辨识](../assets/sim-to-real.svg)

**域随机化（Domain Randomization，DR）。**Tobin 等(2017) Peng 等(2018) đề xuất. Trong đào tạo, bất cứ thứ gì có thể được tự động hóa với các mô phỏng khác nhau với máy tính thực sự: chất lượng, hệ số摩擦, tỷ lệ máy tính phân số nhỏ.

- **优点：**Không cần dữ liệu thực. Một bộ các giải pháp có thể được sử dụng cho nhiều loại máy.
- **缺点：** quá tự nhiên sẽ tạo ra phổ biến nhưng quá thận trọng                                                                                                                                                                                                                                                       

**系统辨识（System Identification，SI）。**训练前使用真实数据拟合真实参数――若能测量真实机器人机械臂关节摩擦,就将它填入真实器,再训练预期这些参数值的策略――需要接触真实系统,但能直接缩小真实差距――

- **优点：**训练目标精确、噪声低――
- **缺点：**策略看不到剩余模型错误; những tác dụng nhỏ không được nhận ra, ví dụ như điện机死区, vẫn sẽ dẫn đến thất bại triển khai.

**域适应（Domain Adaptation）。**Trong thực tập, sử dụng lại một số lượng nhỏ dữ liệu thực tế.

- **现实—仿真—现实（Real2Sim2Real）：**用真实轨迹学习残差仿真器 $f(s, a, z) - f_{\text{sim}}(s, a)$, tái sửa đổi trong thực tập trong thực tập không cần có một lượng lớn dữ liệu thực để có thể giảm khoảng cách.
- **观测适应（Observation Adaptation）：**Sử dụng các mô hình học tập đặc điểm, ví dụ như tạo ra các mô hình đối kháng mạng (GAN) của mô hình để mô hình hình ảnh, đào tạo sẽ chuyển thực sự quan sát thành chiến lược của mô hình thực sự quan sát.

**特权学习 / 教师—学生（Privileged Learning / Teacher-Student）。**Miki 等(2022,ANYmal 四足机器人) đề xuất:──在仿真中训练能访问特权信息的* giáo viên*, chẳng hạn như摩擦真值、地形高度、惯性测量单元(Inertial Measurement Unit,IMU)漂移──蒸出只看真传感器观测的*学生*──学生学会从历史推断特权特征,从而适应不同的物理参数──

**大规模并行仿真（Massively Parallel Simulation）。**20242026 năm, Isaac Lab、Mujoco MJX、Brax 都能在单张 GPU上运行数千个并行机器人──PPO 配合4,096 个并行人形机器人,数小时就能收集数年的经验──训练分布越广,现实差距越小;当这4,096 个环境各自采用不同随机参数时,DR 几乎没有额外成本──

**2026 年实际方案，以四足行走为例：**

1. Tăng cường công suất, tăng cường công suất, tăng cường công suất, tăng cường công suất, tăng cường công suất, tăng cường công suất, tăng cường công suất, tăng cường công suất, tăng cường công suất, tăng cường công suất, tăng cường công suất, tăng cường công suất, tăng cường công suất, tăng cường công suất, tăng cường công suất, tăng cường công suất, tăng cường công suất, tăng cường công suất, tăng cường công suất, tăng cường công suất, tăng cường công suất, tăng cường công suất, tăng cường công suất, tăng cường công suất, tăng cường công suất, tăng cường công suất, tăng cường công suất, tăng cường công suất, tăng cường công suất, tăng cường công suất.
2. Sử dụng đặc quyền thông tin đào tạo các phương pháp giáo viên, bao gồm hình dạng, vận thể tốc độ thực giá trị.
3. Từ các phương pháp của giáo viên, học sinh chỉ sử dụng cảm giác cơ thể, ví dụ như bộ phận bộ phận lập trình.
4. 可选: thông qua thực tế IMU 上的自编码器进行观测适应.
5. 部署, trong 10 以上の環境零サンプルテスト──失败時, sử dụng PPO với các ràng buộc an toàn để làm vài phút thực tế môi trường

```figure
f3-reality-gap
```

## 动手实现(Construit It)

Các phương pháp đào tạo có thể trực tiếp đối phó với sự di chuyển của các bộ phận trong quá trình thực tế, trong đó có sự phân tích các phương pháp di chuyển không thể được sử dụng trong quá trình đào tạo.

### 第 1 步:参数化仿真(Bước 1: tham số hóa sim)

```python
def step(state, action, slip):
    if rng.random() < slip:
        action = random_perpendicular(action)
    ...
```

`slip`Trong thực tế, nó có thể đối phó với độ gạt, chất lượng, lợi ích máy móc, hoặc bất kỳ sự thay đổi nào giữa thực tế và thực tế.

### 第 2 步: sử dụng DR 训练(Step 2: đào tạo với DR)

Mỗi lần bắt đầu bắt đầu`slip ~ Uniform[0.0, 0.4]`, đào tạo PPO、Q 学习或其他算法,重复许多回合──

### 第3 步: 在真滑移水平上零样本评估(Bước 3: đánh giá không bắn)

Trong `slip ∈ {0.0, 0.1, 0.2, 0.3, 0.5, 0.7}`上评估──前四在训练支持集内;`0.5`和 `0.7`Trong khi đó, các phương pháp tập luyện ở bên ngoài  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D  D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D D

### 第 4 步:与狭范围训练比较(Bước 4: so sánh với đào tạo hẹp)

另训一个只使用 `slip = 0.0`n, trong cùng một cách `slip`扫描范围评估── thực tế滑移 once > 0,就应看到性能大幅下降──

## 常见陷(Thân thủng)

- **随机化过多。**Trong `slip ∈ [0, 0.9]`Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên: Ưu tiên:
- **随机化过少。**训练范围太狭,策略完全无法泛化――使用自动域随机化(Automatic Domain Randomization,ADR) tự thích ứng khóa học,随策略改进扩大分布――
- **参数空间识别错误。**随机化错误对象, ví dụ: sự khác biệt thực sự là máy máy chậm, nhưng có thể thay đổi màu sắc của máy, DR về không hiệu quả.
- **特权信息泄漏。**Giáo viên sử dụng toàn diện trạng thái quyết định động tác, không chỉ phụ thuộc vào quan sát, có thể khiến học sinh không thể theo dõi.
- **仿真到仿真迁移失败。**策略 đối với những biến thể giả mạo khó hơn đều không ổn định, đối với thế giới thực cũng không ổn định.
- **没有真实安全包络。**Chiến lược có hiệu quả trong thực tế thực tế, nhưng không có trở ngại an ninh cơ bản, vẫn có thể làm hỏng phần cứng.

## 实际应用( Sử dụng nó)

2026 年仿真到现实技术:

| 领域 | 技术栈 |
|--------|-------|
| 足式移动（ANYmal、Spot、人形机器人） | Isaac Lab + DR + 特权教师 / 学生 |
| 操作（灵巧手、抓取放置） | Isaac Lab + DR + 视觉 DR-GAN |
| 自动驾驶 | CARLA / NVIDIA DRIVE Sim + DR + 真实数据微调 |
| 无人机竞速 | RotorS / Flightmare + DR + 在线适应 |
| 手指 / 手内操作 | OpenAI Dactyl，前所未有规模的 DR |
| 工业机械臂 | MuJoCo-Warp + SI + 少量真实数据微调 |

Bất kỳ nhiệm vụ kiểm soát quy mô nào đều theo một dòng công việc nhất quán: cố gắng phù hợp với thực tế, tự nhiên không phù hợp với phần, đào tạo chiến lược quy mô lớn, bốc hơi, có những rào cản.

## 交付成果(Ship It)

保存为 `outputs/skill-sim2real-planner.md`- Có thể là:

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

## 练习(Các bài tập)

1. **简单。**Trong thế giới cố định滑移网格世界(slip=0.0) 训练 Q 学习智能体, trong $\text{slip} \in \lbrace 0.0, 0.1, 0.3, 0.5 \rbrace$上评估, vẽ lại báo cáo theo đường cong thay đổi
2. **中等。**采样 `slip ~ Uniform[0, 0.3]`训练 DR Q 学习智能体, sử dụng cùng một quét phạm vi đánh giá.
3. **困难。**实现课程: từ slip=0.0 开始, mỗi khi chiến lược đạt 90% tối ưu, hãy mở rộng phạm vi DR ∼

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

## 延伸阅读(Vì tiếp tục đọc)

- [Tobin 等（2017）：用于深度神经网络从仿真迁移到现实的域随机化](https://arxiv.org/abs/1703.06907):原始 DR 论文, nhắm vào máy tính视觉──
- [Peng 等（2018）：通过动力学随机化实现机器人控制从仿真到现实的迁移](https://arxiv.org/abs/1710.06537):动力学 DR、四足移动。
- [OpenAI 等（2019）：用机械手解魔方](https://arxiv.org/abs/1910.07113):Dactyl, quy mô lớn ADR
- [Miki 等（2022）：学习野外四足机器人的稳健感知移动](https://www.science.org/doi/10.1126/scirobotics.abk2822):Animal của giáo viên学生方法。
- [Makoviychuk 等（2021）：Isaac Gym，用于机器人学习的高性能 GPU 物理仿真](https://arxiv.org/abs/2108.10470): thúc đẩy 20252026 年部署
- [Akkaya 等（2019）：自动域随机化](https://arxiv.org/abs/1910.07113):ADR 课程方法──
- [Sutton 与 Barto（2018）：第 8 章，表格方法的规划与学习](http://incompleteideas.net/book/RLbook2020.pdf)Dyna 框架, sử dụng mô hình làm kế hoạch và theo dõi, là nền tảng của hiện đại giống như thực tế dòng nước.
- [Zhao、Queralta 与 Westerlund（2020）：机器人深度强化学习中的仿真到现实迁移综述](https://arxiv.org/abs/2009.13303):仿真到现实方法分类及基准结果──
