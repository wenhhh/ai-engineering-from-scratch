# 智能体共识与拜占庭容错(Tình dung và sự dung nạp lỗi của Byzantine đối với các đại lý)

> 经典分布式系统拜占庭容错(Byzantine Fault Tolerance,BFT) gặp phải bất cứ LLM nào.**CP-WBFT**(arXiv:2511.10400)**DecentLLMs**(arXiv:2507.14928) Không có lãnh đạo,工作者并行提案并使用几何中位数聚合;**WBFT**(arXiv:2505.05103) kết hợp quyền tăng bỏ phiếu và cấu trúc cấp độ tập hợp, phân chia lõi và cạnh các điểm. AI 智能体能达成一致吗?(arXiv:2603.01213) kết quả thực hiện không hài lòng: ngày nay连标量一致也脆弱,单个欺骗智能体就能破坏智能体混合(混合-of-agents) BFT cần nhưng không đủ.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 07 心智社会与辩论（Society of Mind and Debate）, Phase 16 · 13 共享记忆（Shared Memory）
**Time:** ~75 分钟

## 问题(vấn đề)

N 个 LLM 智能体各产出答案,彼此不同. 多数投票选错,因为两个智能体相关:同基础模型,同训练数据,同故障模式.

Một lần nữa một cái lừa dối cố ý nói dối, hoặc một cái đồng ý của người phát biểu cuối cùng đón nhận cái thông minh.`f < n/3`, có thể hành động tùy ý. , 2026 năm hiện thực là, LLM 节点 ngay cả khi thực tế cũng随机, qua mô hình liên quan và chịu ảnh hưởng của nhau, không thể là độc lập người bỏ phiếu.

经典 BFT(PBFT, 1999) không phải là sai lầm, mà không hoàn chỉnh. Nó xử lý bất kỳ bit翻转, nhưng không xử lý 三诚实智能体因共享训练数据而共享幻觉──本课以 PBFT为基础,叠加三种20252026年适配──

## 概念(Concept)

### 经典 BFT 提供什么(Điều gì BFT cổ điển cho bạn)

实用拜占庭容错(Practical Byzantine Fault Tolerance,Castro 与 Liskov,OSDI 1999) `f < n/3`个拜占庭节点──协议三阶段:预准备、准备、提交;两种原语:签名消息、法定人数证书(Quorum certificate)`n >= 3f + 1`个诚意或恶意节点间就单个价值达成一致.

Bảo đảm rất mạnh, nhưng giả sử:

1. **独立故障。**拜占庭节点不协调行动。
2. **诚实节点确实诚实。**诚实输出正确性 không phải là vấn đề, thỏa thuận chỉ phối hợp phân biệt.
3. **问题有真实答案。**Sự đồng ý về sự sai lầm vẫn là sự đồng ý.

LLM 智能体违反三者──同基础模型共享故障,诚实LLM 仍会幻觉,模糊问题的真相由智能体决定,没有外部预言机(Oracle)──

### 三种 LLM 特有攻击(Ba cuộc tấn công cụ thể của LLM)

**拜占庭谎言（Byzantine lie）。**Một người thông minh cố tình đưa ra câu trả lời sai lầm.`f < n/3`时经典 BFT 可处理──

**迎合式从众（Sycophantic conformity）。**Một người thông minh bỏ phiếu trước đọc các câu trả lời khác, theo sau người phát biểu cuối cùng. Không có ý xấu, nhưng liên quan đến tiếng lớn nhất.

**相关错误的单一模型生态（Correlated-error monoculture）。**Ba mô hình cơ sở chia sẻ trí tuệ, hình dung ra cùng một sai lầm, đa số sai lầm.

### 20252026 年应对(Những câu trả lời từ 2025-2026)

**CP-WBFT**(arXiv:2511.10400), đặt cược tăng giá BFT(Trust-Probed Weighed BFT)。 Mỗi cử tri cho câu trả lời đặt cược vào điểm cược (provex)  tự báo cáo tỷ lệ hoặc mô hình chuẩn bị độc lập), quyền chọn nhị phân thay đổi theo điểm cược  báo cáo hoàn toàn hình ảnh BFT  nâng cao 85.71%──缓解迎迎式 từ khán giả, vì người xem đối với biểu diễn chủ động thường có điểm cược thấp──

**DecentLLMs**(arXiv:2507.14928),无领导者──工作者并行提案,评估智能体评分,最终答案为评分位置的几何中位数(đối đa hình học)──`f < n/2`时鲁棒──缓解占占庭谎与相关错误:几何中位数抗离群值,拉向密集,而不是模型偏置平均值──

**WBFT**(arXiv:2505.05103), kết hợp cấp độ cấu trúc tập hợp của gia tăng quyền BFT;; theo đáp ứng chất lượng và học lịch sử của tín nhiệm phân phối quyền phiếu;; tập hợp cho cốt lõi (Core) với cạnh (Edge), cốt lõi trước sự đồng thuận, cạnh theo dõi;; cải thiện sự mở rộng, cốt lõi đồng thuận nhỏ và nhanh; cũng phần giảm đi một trạng thái đời sống, vì cốt lõi có thể theo nhiều lựa chọn;.

### 实证:AI 智能体能达成一致吗(Các đại lý AI có thể đồng ý không?

Bài luận qua nhiều mô hình tiên phong đo lường tiêu chuẩn phù hợp, tức là LLM 智能体就单个数值达成一致.

-  Không có đối thủ, nhiều điểm trên tiêu chuẩn số lượng vấn đề phân biệt tỷ lệ cũng vượt quá 30%
- Một bộ phận thông minh được sử dụng để lừa dối có thể làm cho bộ phận thông minh hỗn hợp đồng lạc hướng từ cơ sở trung thực 40 + điểm trăm:
- 分歧率与模型多样性相关:异构集成比同构分歧更多 (好处:错误不相关),但漂移也更慢 (漂移也更慢)

Kết luận:BFT cung cấp cơ chế để chuẩn bị, nhưng không nói rõ kết quả có đúng hay không.

### 精简核心协议(Phòng giao thức cốt lõi, được gỡ bỏ)

LLM 智能体的一轮最小BFT:

```
1. 任务到达；每个智能体 i 产生答案 a_i
2. 每个智能体附加置信度探针 c_i，取值在 [0, 1]
3. 聚合器从所有 n 个智能体收集 (a_i, c_i)
4. 聚合器按语义簇（等价答案）分组
5. 聚合器计算每个簇 C 的权重：
     w(C) = sum_{i in C} c_i
6. winner = 权重最大的簇，条件为 max > threshold * sum(c_i)
   否则：重试或升级处理
7. 记录少数派簇及其来源，以便事后审计
```

语义聚类(Semantic clustering) là LLM đặc biệt có sự thay đổi.  nghiên cứu báo cáo 4.2%  nâng 4.2% thuộc về đồng nghiệp, đơn giản字符串相等 kiểm tra sẽ bị bỏ qua.

### 值调节(Tích chỉnh ngưỡng)

`threshold`Quyết định chấp nhận hoặc thử lại.`n=5-7`时经验范围 0.5-0.67,更小 `n`时更高──低于值则升级给人类或不同智能体集成──

### 共识无助的场景 ((Ở đâu sự đồng thuận không giúp được)

- **模糊问题。**没有真答案,共识就是意见,应明确称其为意见。
- **复合问题。**写代码并解释包含两个答案,应各自独立投票──
- **对抗多轮。**Nếu người thông minh có thể quan sát trước vòng并模仿 (Du 2023 辩论),就会不顾真真相同意──限制轮数, thường là 2-3轮──

```figure
swarm-consensus-wave
```

## 动手实现(Construit It)

`code/main.py`实现:

- `AgentVoter`:包含 (trả lời, tin tưởng) 脚本化策略──
- `MajorityVote`:经典相对多数投票 (tổng số)
- `CPWBFT`:带语义聚类的置信加权投票──
- `DecentLLMs`: 评分 đề xuất trên几何中位数聚聚合――
- `Scenario`Trong 3 cuộc tấn công, các máy sáp lại

实现的攻击:

1. `byzantine`Một người thông minh cao tin nói dối.
2. `sycophancy`: Copy see's đầu tiên câu trả lời và sự tin tưởng của nó.
3. `monoculture`: 3 thông minh trong số đó là:

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出:( tấn công, tổng hợp) -> biểu表 最终答案,突出正确答案──相对多数在单一生态场景失败;CPWBFT 置信加权缓解迎迎合;单一生态少于总体一半时,DecentLLMs 几何中位数拉向诚实──

## 实际应用( Sử dụng nó)

`outputs/skill-consensus-designer.md`Đối với nhiều cơ thể thông minh tích hợp thiết kế đồng thuận: tập hợp, tăng quyền, giá trị, cũng như các chiến lược nâng cấp thấp hơn giá trị.

## 交付成果(Ship It)

交付共识机制前:

- **至少测试上述三种攻击。**协议 nên thất bại theo cách có thể dự đoán, chứ không phải thất bại lặng lẽ.
- **记录每个少数簇及来源。**少数是相关错误的预警系统──
- **强制有界轮数。**Đừng tranh luận cho đến khi kết luận kết luận, thì sẽ có phần thưởng được đón nhận.
- **区分一致与正确。**共识输出交给独立于集成的验证者──
- **监控一致率。**骤升 nghĩa là từ đa số phân biệt, 骤降 nghĩa là mô hình di chuyển.

## 练习(Các bài tập)

1. 运行 `code/main.py` xác nhận so với phần lớn trong cuộc sống đơn tấn công thất bại, trong khi độ tin tưởng thấp hơn 0,7 giờ CPWBFT  phần giảm.
2. 增加第四种攻击:**静默弃权（Silent abstention）**, một cơ thể thông minh từ chối  我不知道 ──各聚合器应如何 đối xử?
3. Để biến từ ngữ nghĩa tập hợp từ các quy tắc của string thành tích hợp tương tự, sử dụng bất kỳ mô hình tích hợp mở nào.
4. 阅读 CP-WBFT(arXiv:2511.10400),实现置信探针校准:独立校准模型检查各智能体自报置信度──测量单一生态场景准确率收益──
5. 阅读AI 智能体能达成一致?(arXiv:2603.01213),复现简化标量一致实验:三个智能体、一个标量问题、欺骗人设提示词──CPWBFT或DecentLLMs 能发现吗?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 拜占庭容错（Byzantine fault tolerance，BFT） | “拜占庭容错” | Castro-Liskov 1999 协议，在 `f < n/3` 任意故障下共识。 |
| 拜占庭行为（Byzantine） | “任意不良行为” | 节点可说谎、丢消息、静默失败，而不只是安全崩溃。 |
| 置信探针（Confidence probe） | “有多确定？” | 投票附带的自报或校准器预测概率。 |
| 语义聚类（Semantic clustering） | “同答案，不同措辞” | 计票前把等价答案分组。 |
| 几何中位数（Geometric median） | “鲁棒中心” | 到样本点距离和最小的点，与均值不同，抗离群值。 |
| 单一模型生态（Monoculture） | “同模型，同故障” | 共享训练数据或基础模型引起相关错误。 |
| 迎合式从众（Sycophantic conformity） | “同意最大声音” | 投票偏向最先或最响亮的发言者。 |
| 核心/边缘（Core/Edge） | “层级 BFT” | WBFT 先由小核心共识、边缘跟随，限制延迟。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Castro 与 Liskov：实用拜占庭容错（Practical Byzantine Fault Tolerance，OSDI 1999）](https://www.usenix.org/conference/osdi-99/practical-byzantine-fault-tolerance)Cơ sở:
- [CP-WBFT：置信探针加权 BFT（Confidence-Probe Weighted BFT）](https://arxiv.org/abs/2511.10400):按置信度加权投票
- [DecentLLMs：无领导者多智能体共识（leaderless multi-agent consensus）](https://arxiv.org/abs/2507.14928):几何中位数聚合
- [WBFT：带层级结构聚类的加权 BFT（Weighted BFT with Hierarchical Structure Clustering）](https://arxiv.org/abs/2505.05103): lõi/边缘划分以限制延迟
- [AI 智能体能达成一致吗（Can AI Agents Agree?）](https://arxiv.org/abs/2603.01213): Đánh giá yếu kém và lừa đảo
