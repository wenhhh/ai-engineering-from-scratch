# 智能体经济、代币激励与声誉(Thiết kiệm đại lý, Động lực token, danh tiếng)

> 长程自主智能体(METR từ 1 小时 đến 8 小时的工作曲线) cần sự tự chủ kinh tế.**五层技术栈**是:**DePIN**(物理计算) →**身份（Identity）**(W3C DID + 声誉资本) **认知（Cognition）**(RAG + MCP) →**结算（Settlement）**(账户抽象) **治理（Governance）**(智能体 DAO) ◊生产级智能体激励网络包括 **Bittensor**(TAO 子网奖励特定任务模型)**Fetch.ai / ASI Alliance**(ASI-1 Mini LLM + FET 代币), cũng như **Gonka**(Based on Transformer's workload proof, will calculate redistributed to the outputs of AI task) ⋅ Học thuật 工作方面:AAMAS 2025 的去中心化 LaMAS 使用 **Shapley 值贡献归因（Shapley-value credit attribution）**, một phần thưởng công bằng cho những người có năng lực thông minh; thiết kế cơ chế mô hình ngôn ngữ lớn của Google Research được đề xuất để trả giá thứ hai dưới một quy mô tập hợp**代币拍卖（token auctions）**❖ Khóa học xây dựng tối thiểu hóa thị trường điện tử thông minh, sẽ chuyển giá trị Shapley vào các dòng chảy điện tử thông minh, và vận hành bán hàng代币 giá thứ hai, để làm cho cơ chế cụ thể được triển khai.

**Type:** Learn
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 16 协商与议价（Negotiation and Bargaining）, Phase 16 · 09 并行群体网络（Parallel Swarm Networks）
**Time:** ~75 分钟

## 问题(vấn đề)

Khi các cơ quan thông minh cùng nhau tạo ra giá trị, nhưng cần được thưởng riêng biệt, nhiều hệ thống thông minh sẽ trở nên phức tạp. Cơ chế truyền thống, chẳng hạn như phân phối trung bình, người đóng góp cuối cùng đều được nhận được, cả không công bằng và dễ bị thao túng.

Ngoài đóng góp của mình, lĩnh vực này cũng chuyển sang thực tế kinh tế thông minh:Bittensor TAO 奖励用于微调子网专属模型的挖矿计算;Fetch.ai/ASI sử dụng FET 代币奖励 ASI-1 Mini LLM 使用;Gonka 将 Transformer 工作量证明重新用于有产出的AI 任务;;

Bài học này sẽ xem xét kinh tế của cơ thể thông minh như một nhóm các vấn đề cụ thể: đóng góp về nhân tố, thiết kế cơ chế, danh tiếng, và xây dựng các phân biệt toán học tối thiểu cần thiết, giúp hiểu những ý tưởng này.

## 概念(Concept)

### 智能体经济五层技术(The 5 layer agent-economy stack)

1. **DePIN（物理计算）。**Giao dịch GPU, lưu trữ, và cơ sở hạ tầng phân tâm hóa rộng rãi.
2. **身份（Identity）。**W3C 去中心化标识符(DID) sẽ được sử dụng để phát hiện các tầng.
3. **认知（Cognition）。**Chuyển đổi của các hệ thống thông minh: LLM + RAG + MCP.
4. **结算（Settlement）。**账户抽象(Tài trừ tài khoản,ERC-4337) để cho người thông minh không cần phải nắm giữ ETH, cũng có thể trả bằng dư thừa của mình.
5. **治理（Governance）。**智能体 DAO(Agentic DAO): nhân loại* và*智能体 chung đối với hiệp ước thay đổi quyền bầu cử, quyền bầu cử và danh tiếng ràng buộc cấu trúc quản lý。

Không phải mỗi hệ thống sản xuất đều sử dụng toàn bộ năm tầng. Biết thấu sử dụng tầng 1, 2, phần sử dụng tầng 3, 4, không sử dụng tầng 5. OpenAI 智能体 chỉ sử dụng tầng 3.

### Bittensor、Fetch.ai、Gonka: thực tế运行的内容(what runs)

**Bittensor（TAO）。**子网对应专门任务 (语言建模、图像生成、预测) 矿工提交模型输出,验证人对其排序;按质押加权的评分分配 TAO 奖励──每个子网有自己的评估──其经济启示:

**Fetch.ai / ASI Alliance。**ASI-1 Mini LLM 运行在 Fetch.ai 网络; người dùng dùng dùng FET 代币支付推理费用──

**Gonka。**Transformer 工作量证明: so-called工作是Transformer's前向传播──矿工通过运行具有已知正确输出(来自训练数据) 推理任务获利──这是能产出有效计算的PoW,而不是基于哈希的PoW──

截至 2026 年 4 月,三者均达到生产级──收益分配方式不同──Bittensor 按子网验证人评估的相对质量奖励;Fetch 按付费用户测量效用奖励;Gonka 奖励可验证推理工作──

### Shapley 值贡献归因(Shapley-value credit attribution)

Ba nhiệm vụ kết thúc với kết quả kết quả là 0.8... Ai đã đóng góp bao nhiêu?

Shapley  giá trị: duy nhất đáp ứng bốn công lý  hiệu quả, đối xứng tính, tính năng, không đóng góp) phân bổ góp  đối với các thể năng thông minh`i`- Có thể là:

```
shapley(i) = (1/N!) * sum over all orderings O of (v(S_i_O ∪ {i}) - v(S_i_O))
```

Trong số đó,`S_i_O`是排序 `O`Trung `i`之前的智能体集合──实际做法:枚举全部排列,记录各智能体在每个排列中的边际贡献,再取平均──

N=3 个智能体时有6种排列; N=10 时有360万种, do đó thực tế sẽ có quy trình, chứ không phải quy trình.

### 用聚合的第二价拍卖(đầu đấu giá giá thứ hai cho tổng hợp)

Google Research (大语言模型机制设计) đưa ra giá cả thứ hai của cuộc đấu giá, được sử dụng để tập hợp LLM 输出. 设定:N 个智能体各提出一个补充结果,并分别拥有其结果被选中的私人价值.

Điều này có ý nghĩa với hệ thống LLM: bạn có thể bổ sung toàn bộ nhiệm vụ ngoài giá cho nhiều người thông minh khác nhau; đấu giá chọn các chương trình tốt nhất và thanh toán công bằng, và người thông minh không có sự khuyến khích giả mạo.

### 声誉资本(Tuyền danh tiếng)

Số lượng danh tiếng được gắn với DID được tích lũy từ những đóng góp đã xác nhận.

```math
\text{rep}(i, t+1) = \alpha \cdot \text{rep}(i, t) + (1 - \alpha) \cdot \text{contribution\_quality}(i, t)
```

衰减因子 `alpha`接近 1──声誉 có những đặc điểm sau:

- Vì vậy, việc làm cho người ta có thể làm cho họ có thể làm cho họ có thể làm cho họ có thể làm cho họ có thể làm cho họ có thể làm cho họ có thể làm cho họ có thể làm cho họ có thể làm cho họ có thể làm cho họ có thể làm cho họ.
- 伪造成本高 (随时累积,与DID 绑定)
- Có thể giảm phạt: chứng minh thất bại của đóng góp sẽ giảm phần.

### AAMAS 2025 去中心化 LaMAS(Làm chủ hóa LaMAS)

LaMAS  đề xuất(AAMAS 2025) kết hợp DID 身份、Shapley 值贡献归因和简单拍卖机制──核心主张: sẽ đóng góp归因步骤去中心化,使系统可审核,且免受单点操纵──

### 经济机机失效之处 (nơi nền kinh tế bị phá vỡ)

- **价格预言机操纵（Price oracle manipulation）。**Nếu hàm đóng góp có thể được sử dụng, cơ thể thông minh sẽ sử dụng nó.
- **女巫攻击（Sybil attacks）。**Một cách vận hành khởi động N 个假智能体, phóng đại những đóng góp của mình.
- **验证成本（Verification cost）。**贡献归因的公平性受验证人限制──如果验证便宜((小型 LLM),就可能被操纵;如果昂贵(人工评审组),系统便无法扩展──
- **监管不确定性（Regulatory overhang）。**智能体经济与金融监管相交──截至2026年,Bittensor、Fetch 和 Gonka ở một số khu vực pháp lý đều nằm trong vùng màu đen của luật.

### 智能体经济何时合理 (Khi các nền kinh tế đại lý có ý nghĩa)

- **具有异构运营方的开放网络（Open networks with heterogeneous operators）。**Không có một nhóm nào kiểm soát toàn bộ bộ bộ năng lượng.
- **可验证输出（Verifiable outputs）。**Không có chứng minh, đóng góp chỉ là đoán.
- **长程工作流（Long-horizon workflows）。**Một nhiệm vụ không thể được hưởng lợi từ sự tích lũy danh tiếng.
- Trong khu vực pháp lý của bạn,**代币化支付在法律上可行（Tokenized payments are legally viable）**

Trong hệ thống doanh nghiệp đóng cửa, cơ chế kinh tế tạo ra một cách phân phối đơn giản hơn.

```figure
swarm-auction
```

## 动手构建(Xây dựng nó)

`code/main.py`实现:

- `shapley(value_fn, agents)`: trong N 较小时通过枚举精确计算 Shapley 值──
- `second_price_auction(bids)`:诚实机制;赢家支付第二高价――
- `Reputation`: với danh tiếng bị ràng buộc với DID, có chỉ số giảm và phạt giảm.
- 演示 1:三个智能体协作,以精确 Shapley 值分配贡献──
- 演示 2:五个智能体竞拍任务名额;第二价格拍卖决定赢家及支付额――
- 演示 3:  声誉不同智能体分配任务,共 100轮; 声誉加权路由优于随机路由。

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出: Shapley giá trị của các thiết bị thông minh; hiển thị kết quả bán hàng cân bằng giá thực sự; danh tiếng tăng cường quyền hành đường sau khi dự kiến tăng cường chất lượng 1020% so với các đường tự nhiên.

## 实际使用(Tận dụng nó)

`outputs/skill-economy-designer.md`设计最小化智能体经济: chọn身份层, đóng góp cơ chế, cơ chế thanh toán và quy tắc danh tiếng.

## 交付上线(Ship It)

2026 年运行智能体经济时:

- **从声誉开始，而非代币（Start with reputation, not tokens）。**声誉实现便宜, tự nó có giá trị;代币 tăng luật và phức tạp kinh tế.
- **先验证，再奖励（Verify before you reward）。**Không có bước kiểm tra độc lập, không phân bổ đóng góp.
- **采用 Shapley 采样，而非精确枚举（Shapley-sample, not Shapley-exact）。**采样 1001000 排序; 精确枚举无法扩展──
- **限制衰减因子，并设置声誉下限（Cap decay factor and floor reputation）。**无界衰减会抹掉正当贡献者;衰减过慢会奖励声誉已过时的高分智能体──
- **以对抗方式审计机制（Audit mechanisms adversarially）。**开放网络前运行红队场景── Mỗi cơ chế đều có logic; nên là bạn phát hiện ra lỗ hổng trước, chứ không phải kẻ tấn công──

## 练习(Các bài tập)

1. 运行 `code/main.py` xác nhận Shapley 值之和等于总值 (%) 效率公理)  thay đổi hàm giá trị; Shapley 分配是否按预期方向变化?
2. 实现 Shapley *采样(采样) *((对 K种排序进行蒙特卡洛采样) ;; K 如何影响近似精度?在 N=4 时与精确值比较。
3. Trong giai đoạn đầu tiên của cuộc đấu giá, các liên minh có thể hợp nhất với một nhóm, với giá cả tổng thể.
4. 阅读Google Research's Mechanism Design文章. 指出一个违反就会破坏诚实性的假设. 在LLM场景中,这种失败模式是什么样子?
5. 阅读 AAMAS 2025 的去中心化 LaMAS 论文―― 在合成任务上,为10智能体实现其Shapley 步骤――精确计算需要多久?采样100次能多接近精确值?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| DePIN | “去中心化物理基础设施（Decentralized physical infrastructure）” | 代币激励的计算 / 存储 / 带宽。Bittensor、Akash、Render。 |
| 去中心化标识符（DID） | “Decentralized identifier” | W3C 的可移植 ID 规范。智能体声誉绑定到 DID，而非平台。 |
| ERC-4337 | “账户抽象（Account abstraction）” | 可赞助 gas 的合约账户，支持智能体支付。 |
| Shapley 值（Shapley value） | “公平贡献归因” | 唯一满足效率、对称性、线性、零贡献公理的分配。 |
| 第二价格拍卖（Second-price auction） | “维克里拍卖（Vickrey auction）” | 诚实机制：赢家支付第二高出价。兼容单调聚合。 |
| 声誉资本（Reputation capital） | “累积质量分数” | 来自已确认贡献、与 DID 绑定的分数，随时间衰减。 |
| 智能体 DAO（Agentic DAO） | “智能体与人类共同治理” | 将智能体投票者作为一等参与者的 DAO，投票权与声誉绑定。 |
| TAO / FET / GPU 额度 | “代币计价单位” | Bittensor TAO、Fetch.ai FET、各种 DePIN 代币。 |

## 延伸阅读(Vì tiếp tục đọc)

- [智能体经济（The Agent Economy）](https://arxiv.org/abs/2602.14219):2026 年智能体经济五层技术 综述──
- [Google Research：大语言模型机制设计（Mechanism design for large language models）](https://research.google/blog/mechanism-design-for-large-language-models/)Có một quy mô hợp nhất của代币拍卖.
- [AAMAS 2025：去中心化 LaMAS（decentralized LaMAS）](https://www.ifaamas.org/Proceedings/aamas2025/pdfs/p2896.pdf):Shapley 值贡献归因──
- [Bittensor TAO 文档（documentation）](https://docs.bittensor.com/):子网结构与奖励分配
- [Fetch.ai / ASI Alliance](https://fetch.ai/):ASI-1 Mini LLM 与 FET 代币──
- [W3C 去中心化标识符（Decentralized Identifiers，DID）规范](https://www.w3.org/TR/did-core/)Định nghĩa:
