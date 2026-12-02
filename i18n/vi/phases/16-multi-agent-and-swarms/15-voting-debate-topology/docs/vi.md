# 投票、自一致性与辩论拓(Voici, Sự nhất quán và Topology tranh luận)

> Sự hợp nhất nhất là mẫu N 个独立智能体并多数投票――Wang 等人 2022 年的自一致性(Sự nhất quán) đối với một mô hình mẫu N 次。多智能体通过**异构（Heterogeneous）**成员扩展它,使用不同模型、提示词、温度、上下文摆脱单一模型生态──除多数投票外,辩论拓也重要:MultiAgentBench(arXiv:2503.01935,ACL 2025)评估星形/链/树/图协调,发现**图最适合研究**, khoảng 4 个智能体以上出现协调税 (Coordination Tax) ──AgentVerse (ICLR 2024) ghi lại hai mô hình hiện diện của hành vi tự nguyện và hành vi của người dân, từ nhiều người là đạt được sự đồng ý, cũng là chức năng của nhóm tư tưởng, 第 24 课)风险──本课映射拓空间、构建各变体并测量协调税──

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 07 心智社会与辩论（Society of Mind and Debate）, Phase 16 · 14 共识与拜占庭容错（Consensus and BFT）
**Time:** ~75 分钟

## 问题(vấn đề)

辩论能提高准确率 (Du 等,arXiv:2305.14325), cũng có thể giảm.

1. 谁与谁交流,即拓──
2. 多少轮(Du 2023: số轮 và số智能体各自独立重要)
3. Có phải không, có thể khác nhau.
4. Có hay không chống lại tiếng ồn, tức là steel-manning) hay 草人化 (Straw-manning)

给任务附加运行 5 智能体再投票的团队常比单智能体退步──失败不是随机,而是随着拓与异构性变化──本课就是拓地图──

## 概念(Concept)

### 自一致性:单模型基线(Tự nhất quán, cơ sở mô hình đơn)

Wang 等人 2022 自一致性改善思维链推理在温度 > 0 时对同模型采样 N 次,按推理路径答案多数投票。GSM8K 上 N=40 相比单次贪心解码有显著收益。自一致性是多智能体投票的单智能体前身──

Ưu điểm: chỉ sử dụng một mô hình cơ bản, lỗi tự nhiên liên quan.

### 多智能体投票:异构扩展(Voi đa đại diện, sự mở rộng đa dạng)

以 N个*不同*智能体替代 N 次采样:不同基础模型(Claude、GPT、Llama) 提示词、工具访问──收益是错误不相关;代价是各智能体成本不同,协调增加开销──

Tên gọi điển hình của cuộc tranh luận năm 2026 là**A-HMAD**, đối kháng với cấu trúc đa năng lực辩论 (Adversarial Heterogeneous Multi-Agent Debate) ⋅ chưa được phổ biến, nhưng bài luận sử dụng nó cho thấy  khác biệt mô hình辩论, giảm các sai lầm liên quan đến sự sụp đổ của một đời ⋅

### 四种拓(Các topology bốn)

```
星形                链形                树形                图

    ┌─A─┐           A─B─C─D         ┌──A──┐              A───B
    │   │                           │     │              │ × │
    B   C                           B     C              D───C
    │   │                          / \   / \
    D   E                         D   E F   G           （全连接）
```

星形(Star): Một trung tâm, còn lại chỉ với trung tâm giao tiếp, tương đương với giám sát viên-nhiệm viên của không bên đường giao tiếp.
链(Chain):线性, mỗi智能体看前一个输出,类似流水线──
树(Cây): cấp, cấp độ hệ thống thông minh sử dụng(第 06 课)。
图(Graph): bất kỳ kết nối, bao gồm cả toàn bộ kết nối và bất kỳ DAG。

### 协调税 (Gi thuế phối hợp,MultiAgentBench)

MultiAgentBench(MARBLE,ACL 2025,arXiv:2503.01935) trong nghiên cứu,编码,规划等任务套件中测试星形、链、树、图──关键实测结果:

- **图**Trong nghiên cứu nhiệm vụ chiến thắng, thông tin bất kỳ giao tiếp, trí thông minh có thể chỉ trích lẫn nhau.
- **星形**Trong một số trường hợp, các nhà khoa học đã tìm thấy một số điều kiện để giải quyết vấn đề này.
- **链**Trong từng bước dòng nước, từng bước trong sự phân biệt,
- 图拓 hơn 4 cơ thể thông minh xuất hiện**协调税**, thời gian và giá trị của từ tăng nhanh hơn chất lượng.

4 智能体上限是经验性的,不是根本限制──它反映 2026 年 LLM 上下文容量: mỗi 上下文被同伴输出填满,当人可见彼此时,加入第 N+1 个的边际价值下降──

### 多智能体辩论策略(Multi-Agent Debate Strategies,Chúng ta nên đi điên?)

ArXiv:2311.17371 là một phát hiện quan trọng của MAD năm 2023 策略综述──经他人复现的关键发现:* cấu trúc giống như *自一致性(独立采样 + 聚合) của MAD 变体, trong cùng ngân sách thường không giống như tự一致性── thực sự khác biệt và có chống cấu trúc(一个智能体反对)

### AgentVerse 涌现模式(AgentVerse mô hình mới nổi)

AgentVerse ((ICLR 2024,https://proceedings.iclr.cc/paper_files/paper/2024/file/578e65cdee35d00c708d4c64bce32971-Paper-Conference.pdf）记录了即使未显式设计也会涌现的两种行为：

- **志愿（Volunteer）。**智能体主动提供帮助: 我可以接下一步──它 phân bổ nhiệm vụ nhỏ cho những người có năng lực nhất, do đó hữu ích──
- **从众（Conformity）。**Ngay cả khi những người phê bình sai lầm,智能体也调整立场迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎迎

Từ nhiều người giải thích tại sao tranh luận cho đến khi kết hợp trao giải cho những người mạnh mẽ.

### 异构性: thực sự ảnh hưởng đến tỷ lệ xác định của维度(Heterogeneity: nút thực tế di chuyển chính xác)

20242026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 2026 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20 20  20 20 20 20 20 20 20 20 20  20 20   20   

Kết luận, các mô hình khác nhau đã thắng số lượng. Trong hầu hết các nhiệm vụ có rõ ràng, ba mô hình khác nhau đã thắng năm bản của mô hình.

### 陪审团方法(Phương pháp của Bồi thẩm đoàn)

Sibyl framework (Minsky-LLM 文献引用)形式化陪审团 (Jury) :少量专职智能体每阶段投票细化答案──不同于普通多数投票,陪审团 có vai trò: một交叉质询, một cung cấp trên 下文, một đánh giá đáng tin cậy── nó giữa bình thường bỏ phiếu ((便宜, đơn giản cuộc đời) và hoàn toàn MAD (昂贵, dễ thương) ──

### 辩论投票何时占优 (Khi bỏ phiếu với tranh luận thống trị)

- 问题有真实基准 ((事实、数学、代码行为), bỏ phiếu nhận  có ý nghĩa。
- 智能体可访问不同来源或工具,能够构建──
- 轮数有界, thường là 2-3, và có thẩm phán hoặc chứng nhân độc lập.
- 预算 hỗ trợ 3-5 cơ quan thông minh, tăng trưởng hơn 5-7 giờ phối hợp thuế chiếm chủ quyền.

### 辩论投票何时有害 (Khi bỏ phiếu với tranh luận đau)

- 问题偏观点, nhận được câu trả lời tự tin nhất chứ không phải chính xác nhất.
- Như mô hình cơ bản, một đời sống làm cho sự đồng ý vô nghĩa.
- 轮数无界,从众总会胜出──
- 任务 đơn giản, đơn thông minh N=5 自一致性更便宜且同样准确──

```figure
sw-debate-topology
```

## 动手实现(Construit It)

`code/main.py`实现:

- `run_star(agents, hub, question)`: Trung tâm tư vấn mọi người làm việc并聚聚
- `run_chain(agents, question)`:顺序细化――
- `run_tree(root, children, question)`: độ sâu 2 聚合的层级结构──
- `run_graph(agents, question, rounds)`Có một số vòng tròn toàn bộ cuộc tranh luận liên kết.
- 脚本化异构性调节: mỗi智能体用 `error_bias`biểu hiện hệ thống lỗi.
- 测量框架在 N=3、5、7 运行各拓, báo cáo (sự chính xác, tổng_tokens, wallclock_simulated)

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出:拓 × N →(准确率、词元、延迟)表――研究型任务 N=3-5 时图胜出,快速事实任务星形胜出;N=7 的图体现协调税,延迟比准确率增长更快──

## 实际应用( Sử dụng nó)

`outputs/skill-topology-picker.md`读取任务描述,推拓(星形/链/树/图) 、N(智能体数) 、异构性配置(使用哪些基础模型) 与轮数上限──

## 交付成果(Ship It)

Bất cứ tập hợp nào:

- Từ cơ sở mạnh mẽ của **N=5 自一致性**开始,作为便宜基线──
- 准确率 quan trọng时升级 **N=3 异构投票**, đo lường giá trị khác nhau.
- Chỉ có nhiệm vụ có cấu trúc (đọc, nghiên cứu) và số lượng vòng có thể kiểm soát được khi, mới được nâng cấp**辩论拓扑**
- 始终记录少数──少数持续正确多样性信号──
- Đồng thời kiểm tra thời gian, từ và tỷ lệ xác thực.

## 练习(Các bài tập)

1. 运行 `code/main.py`, vẽ vẽ vẽ  phối thuế: tỷ lệ chính xác đối với N  từ đối với N  điểm quay ở đâu N?
2. 实现 A-HMAD,三个智能体刻意有不同偏差.
3. Trong hình ảnh tăng không bỏ phiếu, chỉ đánh giá vai trò của thẩm phán đồng ý cuối cùng, sẽ thay đổi sự xuất hiện từ đám đông?
4. 阅读 AgentVerse ((ICLR 2024), chỉ ra thực hiện hành vi nổi bật nhất trong số đó.
5. 阅读 MultiAgentBench(arXiv:2503.01935) 第4节 拓实验, sử dụng khung thử nghiệm của riêng mình trong văn bản

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 自一致性（Self-consistency） | “采样 N 次，投票” | Wang 2022，单模型温度>0 采样 N 次，按推理路径多数投票。 |
| 异构性（Heterogeneity） | “不同模型” | 不同基础模型或提示词族的集成，打破单一生态。 |
| 多智能体辩论（Multi-agent debate，MAD） | “多智能体辩论” | 多轮互评的总称，见 Du 2023。 |
| 对抗异构 MAD（A-HMAD） | “对抗异构多智能体辩论” | 强调不同模型与对抗结构的 MAD 变体。 |
| 拓扑（Topology） | “谁与谁交流” | 星形、链、树、图，决定信息流。 |
| 协调税（Coordination tax） | “收益递减” | 图上约 4 个以上智能体，成本比质量增长更快。 |
| 志愿行为（Volunteer behavior） | “主动帮助” | AgentVerse 涌现模式，智能体主动接一步。 |
| 从众行为（Conformity behavior） | “压力下同意” | AgentVerse 涌现模式，智能体迎合批评者。 |
| 陪审团（Jury） | “小型专职小组” | Sibyl 式角色集成：质询者、上下文提供者、评分者。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Wang 等：自一致性改善思维链推理（Self-Consistency Improves Chain of Thought Reasoning）](https://arxiv.org/abs/2203.11171):单模型基线
- [Du 等：多智能体辩论改善事实性与推理（Improving Factuality and Reasoning via Multiagent Debate）](https://arxiv.org/abs/2305.14325): Số cơ thể thông minh và số vòng có ý nghĩa riêng biệt
- [MultiAgentBench / MARBLE](https://arxiv.org/abs/2503.01935): 拓基准,图最适合研究,链最适合流水线
- [我们应该采用 MAD 吗（Should we be going MAD?）](https://arxiv.org/abs/2311.17371): Chiến lược tổng thể, cùng ngân sách MAD  thường giao cho sự đồng nhất
- [AgentVerse（ICLR 2024）](https://proceedings.iclr.cc/paper_files/paper/2024/file/578e65cdee35d00c708d4c64bce32971-Paper-Conference.pdf): tình nguyện và phong trào nổi tiếng
- [MARBLE 仓库（repo）](https://github.com/ulab-uiuc/MARBLE):基准参考实现
