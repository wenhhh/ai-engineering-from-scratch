# 协商与议价(Hợp tác và thương lượng)

> 智能体协商资源、价格、任务分配与条款──2026年基准结果明确:NegotiationArena(arXiv:2402.05863)显示,人设操纵(迫切需求) có thể nâng cao LLM 收益约20%;衡议价能力(arXiv:2402.15813)显示买方比卖方更难,规模无助,其**OG-Narrator**(确定性报价生成器 + LLM 叙述者) đưa tỷ lệ giao dịch từ 26,67% 提至 88.88%; quy mô lớn tự chủ协商竞赛(arXiv:2503.06416)运行约180k次协商,发现**隐藏思维链（Chain-of-thought-concealing）**Người dựa không hướng tới người khác thông báo lý luận chiến thắng;Bhattacharya 等 2025 năm theo Dự án đàm phán Harvard 指标评为 Llama-3 最有效、Claude-3 激进、GPT-4 最公平。本课实现契约网协议(FIPA 前身,第 02 课),连接 LLM 风格买卖方,运行 OG-Narrator 式分解,测量各结构选择如何转变成交率。

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 02 FIPA-ACL 的传承（FIPA-ACL Heritage）, Phase 16 · 09 并行群体网络（Parallel Swarm Networks）
**Time:** ~75 分钟

## 问题(vấn đề)

两个智能体需要商定价格――只给自然语言提示词、任其交涉,20242026年 LLM 毕业率异异低(arXiv:2402.15813 严格参数化议议价中约27%) 规模无济于事:GPT-4 在议价结构上不比GPT-3.5更好,只擅长议价的*语言*──

根因是 LLM 混 quyết định giá cả và biểu diễn giá cả.OG-Narrator chia rẽ thành hai: xác định giá cả máy tạo số lượng động tác, LLM chỉ kể, tỷ lệ giao dịch tăng lên khoảng 89%。

Đây là một trong những cơ chế tham gia vào các ngành công nghiệp công nghiệp, trong đó có các ngành công nghiệp công nghiệp công nghiệp, các ngành công nghiệp công nghiệp, các ngành công nghiệp công nghiệp, các ngành công nghiệp công nghiệp, các ngành công nghiệp công nghiệp công nghiệp, các ngành công nghiệp công nghiệp công nghiệp, các ngành công nghiệp công nghiệp công nghiệp công nghiệp, các ngành công nghiệp công nghiệp công nghiệp công nghiệp, các ngành công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp, các ngành công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công nghiệp công

## 概念(Concept)

### 一段话理解契约网(Công ước Net, trong một đoạn)

Smith 1980 契约网协议:**管理者（Manager）**广播**提案征集（cfp）**-**竞标者（Bidder）**用含报价的**propose**消息响应; quản trị viên chọn người chiến thắng, gửi tới **accept-proposal**, gửi đến nhà**reject-proposal**❖ người thắng thực hiện công việc.**refuse**biểu hiện từ chối đề xuất.`fipa-contract-net`交互协议――

### OG-Narrator 为何有效 (Tại sao OG-Narrator thắng)

衡量语言模型议价能力(arXiv:2402.15813) quan sát:

- LLM thường vi phạm quy tắc giá cả, như không hợp lý đề nghị 忽略 đối tác của có thể thỏa thuận区间
-  định không tốt, chấp nhận giá cả đầu tiên tồi tệ, phản giá số tiền biểu tượng chứ không phải chiến lược.
- Chỉ có quy mô lớn không thể sửa chữa, mô hình lớn hơn hợp lý hơn, chiến lược sai lầm giống như vậy.

OG-Narrator 分解如下:

```
           ┌──────────────────┐        ┌──────────────────┐
  状态   → │ 报价生成器       │ 价格 → │  LLM 叙述器      │ → 消息
           │ （确定性）       │        │ （撰写           │
           │                  │        │  人类风格的      │
           └──────────────────┘        │  配套表述）      │
                                       └──────────────────┘
```

报价生成器采用经典协商策略:Rubinstein 议价模型、Zeuthen 策略,或价格上的简单以牙还牙(Tit-for-tat) ・LLM 负责叙述,消息含确定性价格及自然语言表述──

成交率提升 là vì:
- Giá còn lại trong khu vực giá cả.
-  định có chiến lược, chứ không phải tình cảm.
- LLM làm gì tốt: viết作。

### NegotiationArena 发现(NegotiationArena phát hiện)

ArXiv:2402.05863 提供标准基准,关键发现:

- 采用人设(我迫切需要周五前卖掉) có thể tăng lợi nhuận khoảng 20%, người设操纵 là chiến thuật thực sự
- 公平/合作智能体会被对抗者利用, phòng thủ cần có chiến lược phản đối rõ ràng.
- Khoảng 40% trong các trường hợp cơ bản, đối称 đối với kết quả không công bằng.

Không phải là LLM không tốt đàm phán, mà là LLM quá giống như đàm phán con người, bao gồm cả các phần có thể được sử dụng.

### 思维链隐藏 (Tầm kín của suy nghĩ)

Đại diện tự chủ đàm phán竞赛 ((arXiv:2503.06416)跨多种 LLM 策略运行约180k 次协商──赢家向对方隐藏推理:

- Nếu có thể thông minh trong bản thảo công khai viết nhiều nhất$75，保留价格是 $70, đối thủ đã thấy.
- 赢家私下计算策略,输出通道只有报价及最低限叙述──

Đây là bài viết kinh điển của Aumann 1976  Về lý thuyết và thông tin) vào năm 2026: Cảm nhận về lợi nhuận bị mất giá trị cá nhân.

Kết luận: văn bản dưới đây trên bản thảo tư nhân và văn bản dưới đây trên thông tin công khai phải được phân biệt, không phải là một lựa chọn.

### Bhattacharya 等 2025 年模型排名(quảng cáo mô hình)

根据哈佛谈判项目指标(原则性谈判、尊重最佳替代方案 BATNA、利益互惠):

- **Llama-3**∆¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢¢
- **Claude-3**n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n n
- **GPT-4**Cứ như vậy, có thể có lợi nhuận khác nhau.

Đây là năm 2025 快照──重点 không phải là năm 2026  4 月谁胜出, mà là các mô hình cơ bản khác nhau có phong cách đàm phán lâu dài, khác cấu trúc tập hợp (第 15 课) có thể được coi là nguồn đa dạng──

### 契约网 + LLM 分配任务(Tổ chức phân bổ qua Contract Net + LLM)

契约网在 LLM 多智能体中的现代复用:

1. 管理智能体把任务拆分成单元――
2. 向工作者广播含任务描述的 `cfp`
3. Các nhà làm việc`(price, eta, confidence)`, giá có thể là từ元、 tính toán đơn vị hoặc USD.
4. 管理者按任务选选一个或多个赢家并授予奖项.
5. 未中标工作者可自由竞标其他任务──

协调是广播响应而非同步聊天, do đó dễ dàng mở rộng đến 100 个以上工作者――生产使用包括 Microsoft Agent Framework 编排模式、部分 LangGraph 实现――

### LLM 利益相关者交互协商(LLM-Stockholders Interactive Negotiation)

NeurIPS 2024https://proceedings.neurips.cc/paper_files/paper/2024/file/984dd3db213db2d1454a163b65b84d08-Paper-Datasets_and_Benchmarks_Track.pdf）提出带**秘密评分（Secret scores）**和**最低接受阈值（Minimum-acceptance thresholds）**的可评分多方博弈。各方有私有效用，LLM需从消息推断──这将双边议议价推广为 N 方联盟形成,适用于市场生产任务的能力异构――

### 叙述与机制规则 (Điều lệ kể chuyện chống lại cơ chế)

20242026 年协商基准呈现一致工程规则:

> 让LLM 叙述,不让LLM 计算报价──

Khi giá trị được định giá (được định giá, dự đoán thời gian, số lượng) được tạo ra từ trạng thái xác định của cuộc đàm phán, hãy để LLM xuất bản mô tả.

```figure
a5-og-narrator
```

## 动手实现(Construit It)

`code/main.py`实现:

- `ContractNetManager``ContractNetTask``Bid`: quản lý và ứng cử viên,广播 cfp、收集建议、授标──
- `og_narrator_bargain(state, rng)`:OG-Narrator 买方,确定性 Zeuthen 式向中点让步──
- `seller_response(state, rng)`: xác định tính bán hàng phản giá, hai kiểu chung cấu trúc thực tế基准──
- `naive_llm_bargain(state, rng)`:模拟全 LLM 议价者,高方差选价,经常越出 ZOPA。
- 测量:1000 lần thử nghiệm thành công tỷ lệ, mỗi lần tái lấy mẫu giữ giá

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期:朴素 LLM 成交率约65-75%,OG-Narrator约85-95%;15-25个分点差体现分离报价生成和叙述的结构优势――另有三竞标者、一任务的契约网分配示例――

## 实际应用( Sử dụng nó)

`outputs/skill-bargainer-designer.md`设计议价协议: người tạo ra giá  định性或 LLM)  người kể lại  tư有草稿如何与公开消息隔离,如何监测成交率

## 交付成果(Ship It)

生产议价检查清单:

- **独立草稿。**Private status không bao giờ vào bên kia, không thể thỏa hiệp.
- **确定性报价生成。**Giá, số lượng, thời gian dự kiến nên được tính toán, không dựa trên lời khuyên.
- **按模式验证所有传入报价。**Trong thỏa thuận biên giới từ chối vượt qua giá của ZOPA.
- **限制轮数。**Trận đấu 3-5 vòng, 局升级给调解者.
- **持续测量成交率与收益方差。**成交率下降是症状, thường为提示词漂移或对方攻击.
- **记录所有被拒提案及确定性理由。**契约网未中标者 cần hiểu lý do.

## 练习(Các bài tập)

1. 运行 `code/main.py`, xác nhận OG-Narrator 成交率胜过朴素 LLM,差多少?
2. 实现**基于人设的收益提升**(arXiv:2402.05863): Người mua chỉ sử dụng trong câu chuyện 本周迫切想买人设,不改变报价生成器──成交率或收益变化?
3. 实现思维链**隐藏**: giữ không truyền cho người khác của bản thảo riêng ư.
4. Việc mở rộng hợp đồng với giá duy trì được các nhà đấu giá. Khi tất cả các giá cả vượt quá giá duy trì, quản lý làm thế nào để lựa chọn giữa giá thấp nhất và chất lượng cao nhất?
5. 阅读 Bhattacharya 等 2025 năm Harvard Negotiation Project 指标研究,实现激进与公平两种风格议议价者,测量对称和非对称配对收益方差──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 契约网（Contract Net） | “任务市场” | Smith 1980、FIPA 1996，cfp + propose + accept/reject，标准任务市场。 |
| 可能协议区间（Zone of possible agreement，ZOPA） | “可能达成协议的区间” | 买方最高价与卖方最低价的重叠，区间外无法成交。 |
| 谈判协议的最佳替代方案（Best alternative to a negotiated agreement，BATNA） | “最佳替代方案” | 交易失败后的退路，决定保留价格。 |
| OG-Narrator | “报价生成器 + 叙述者” | 确定性报价与 LLM 叙述分离。 |
| Zeuthen 策略（Zeuthen strategy） | “风险最小化让步” | 按风险限制让步的经典报价生成器。 |
| Rubinstein 议价（Rubinstein bargaining） | “交替报价均衡” | 带折扣的无限时域议价博弈模型。 |
| 思维链隐藏（CoT concealment） | “隐藏推理” | arXiv:2503.06416 赢家保留私有草稿，公开通道只展示报价。 |
| 人设操纵（Persona manipulation） | “情绪姿态” | arXiv:2402.05863，迫切/紧急人设带来约 20% 收益。 |

## 延伸阅读(Vì tiếp tục đọc)

- [NegotiationArena](https://arxiv.org/abs/2402.05863):基准、人设操纵与利用发现
- [衡量语言模型议价能力（Measuring Bargaining Abilities of Language Models）](https://arxiv.org/abs/2402.15813):OG-Narrator √ mua cách hơn bán cách khó hơn
- [大规模自主协商竞赛（Large-Scale Autonomous Negotiation Competition）](https://arxiv.org/abs/2503.06416)Khoảng 180k lần đàm phán, ẩn trí tưởng
- [LLM 利益相关者交互协商（LLM-Stakeholders Interactive Negotiation，NeurIPS 2024）](https://proceedings.neurips.cc/paper_files/paper/2024/file/984dd3db213db2d1454a163b65b84d08-Paper-Datasets_and_Benchmarks_Track.pdf): Private有效多方可评分博
- [Smith 1980：契约网协议（The Contract Net Protocol）](https://ieeexplore.ieee.org/document/1675516): Classic Mechanism,IEEE Transactions on Computers
