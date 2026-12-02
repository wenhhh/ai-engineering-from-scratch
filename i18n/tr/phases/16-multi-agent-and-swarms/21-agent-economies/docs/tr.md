# 智能体经济、代币 激励与声誉(Agent Ekonomileri, Token Incentives, Reputation)

> 长程自主智能体(METR 1 小时到 8 小时的工作曲线) ekonomik bağımsızlık gerektirir── oluşmakta**五层技术栈**Evet:**DePIN**(物理计算)→**身份（Identity）**(W3C DID + 声誉资本)→ **认知（Cognition）**(RAG + MCP)→**结算（Settlement）**(账户抽象)→ **治理（Governance）**(智能体 DAO) ◊ üretim sınıfı**Bittensor**(TAO 子网奖励特定任务模型)**Fetch.ai / ASI Alliance**(ASI-1 Mini LLM + FET 代币), ve **Gonka**(Transformer'ın çalışma miktarı kanıtına dayanarak, hesaplama yeniden üretilen AI  görevlerine dağıtılacak)**Shapley 值贡献归因（Shapley-value credit attribution）**Google Research'ın  büyük dil model mekanizması tasarımı  tek düzenleyici birleştirme altında ikinci fiyatla ödenen akıllı kuruluşlar için adil ödüller**代币拍卖（token auctions）**❖ Bu ders, akıllı beden pazarını en aza indirmek, çok akıllı beden akış su hattına uygulanmaya yönelik Shapley değer katkılarını oluşturmak, ikinci fiyatlı token satışı, let-in-out düzenlemeyi gerçekleştirmek,

**Type:** Learn
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 16 协商与议价（Negotiation and Bargaining）, Phase 16 · 09 并行群体网络（Parallel Swarm Networks）
**Time:** ~75 分钟

## 问题(Sorun)

Akıllı bedenler birlikte değer oluştururken, ayrı ayrı ödüllendirilmesi gerekecek, çok akıllı beden sistemleri karmaşıklaşacak. Ortalama dağılım gibi geleneksel mekanizmalar, hem adil değil hem de kullanılabilir olmayabilir. Shapley değerleri ile birlik ödüllendirilmesi yoluyla, yapısal olarak adil, ancak hesaplama pahalı olan Shapley'den 2025'ten 2026'ya kadar yayınlanmıştır.

Katkıların yanı sıra, bu alan da gerçek ekonomik akıllı bedenlere dönüştü:Bittensor TAO  kazananlık için ödüller;Fetch.ai/ASI ile FET  token ödülleri ASI-1 Mini LLM kullanımı;Gonka 将 Transformer 工作量证明重新用于有产的AI 任务──自主交易的智能体今日已存在;问题在如何对齐激励──

Bu ders, akıllı beden ekonomisini belirli bir grup sorun olarak görüyor: katkı özelliği, mekanizma tasarım, itibar ve en az gerekli matematiksel ayrıntılarla inşa etmek, bu düşünceleri anlamaya yardımcı olmak.

## 概念(Könce)

### 智能体经济五层技术(Binç katmanlı ajan-ekonomik yığın)

1. **DePIN（物理计算）。**Çıkış GPU ̊ depo ̊ genişliğin merkezileştirilmiş altyapısı ‒ Bittensor 子网 ̊ Render Network ‒ Akash ‒ sadece akıllı beden tasarımına özel değil, akıllı bedenler tarafından kullanılır ‒
2. **身份（Identity）。**W3C 去中心化标识符 (DID) her akıllı organizmanın herhangi bir platformdan bağımsız olarak kalıcı bir kimlik sağlaması için kullanılır.
3. **认知（Cognition）。**智能体的推理循环:LLM + RAG + MCP──这是其他阶段构建的内容──
4. **结算（Settlement）。**口座抽象(Hesaba soyutlama,ERC-4337) Zekiciye ETH'yi kullanmak gerekmiyor, kendi ödemesi üzerinden de gaz ödeyebiliyor.
5. **治理（Governance）。**智能体 DAO(Agentic DAO): İnsan* ve* akıllı体 ortak bir anlaşma değişim oylama, oylama hakkı ve itibar bağlı yönetim yapısı。

Not every production system uses all five layers──Bittensor Use 1、2 layer, partially use 3、4 layer, not using 5 layer──OpenAI 智能体 only use 3 layer── bu teknik is reference mapping, not requirement──

### Bittensor、Fetch.ai、Gonka:实际运行的内容(what runs)

**Bittensor（TAO）。**                                                                                                                                                                                                                                                              

**Fetch.ai / ASI Alliance。**ASI-1 Mini LLM 运行在 Fetch.ai 网络; kullanıcı FET 代币支付推理费用──

**Gonka。**Transformer 工作量证明: socal工作是 Transformer'ın ön yönü yayılması── miner工通过运行具有已知正确输出(来自训练数据) 的推理任务获利──这是能产出有效计算的PoW,而不是基于哈希的PoW──

截至2026年4月,三者均达到生产级──收益分配方式不同──Bittensor 按子网验证者评估的相对质量奖励;Fetch 按付费用户的衡量效用奖励;Gonka 奖励可验证推理工作──

### Shapley 值贡献归因(Shapley değer kredisi atribut)

Üç akıllı vücut işbirliği tamamlanmış görev, çıkış puanı 0.8... kim ne kadar katkıda bulundu?

Shapley değer: Tek dört genel ilkeyi tatmin etmek için (efektivlik, karşılaştırma, çizgi, sıfır katkı)`i`- ...

```
shapley(i) = (1/N!) * sum over all orderings O of (v(S_i_O ∪ {i}) - v(S_i_O))
```

Bunlardan,`S_i_O`Evet , evet .`O`İçinde yer alan`i`之前的智能体集合──实际做法:枚举全部排列,记录各智能体在每个排列中边际贡献,再取平均──

N=3 智能体时有6种排列; N=10 时有360万种,因此实际会采样排列,而不是枚举.

### 2) Birleştirme için ikinci fiyat açık artırması

Google Research (大语言模型机制设计) ikinci fiyatlı token satış teklifini, LLM'yi birleştirmek için 输出. 设定:N 个智能体各提出一个补充结果,并分别拥有其结果被选中的私人价值.

Bu LLM'nin anlamı: Tüm görevleri farklı akıllı kurumlara ödeyebilirsiniz; satış en iyi programı seçin ve adil ödeme yapın ve akıllı kurumlar yalanlı bir teşvik yok.

### 声誉资本(İşkence sermayesi)

DID'ye bağlı olan itibar oranı, belirlenmiş katkıların toplanması ile ortaya çıkar.

```math
\text{rep}(i, t+1) = \alpha \cdot \text{rep}(i, t) + (1 - \alpha) \cdot \text{contribution\_quality}(i, t)
```

衰减因子 `alpha`接近 1──声誉 aşağıdaki özelliklere sahiptir:

- Bu nedenle, karar vermenin maliyeti düşüktür.
- 偽造成本高 (zamanla birlikte, DID ile bağlanmış)
- Bu cezaları azaltmak için:

### AAMAS 2025 去中心化 LaMAS (AAMAS 2025 去中心化 LaMAS)

LaMAS 提案(AAMAS 2025) DID 身份、Shapley 価値 貢献归因和简单拍卖机制を结合した.

### 经济机失效之处 (Ekonomik sistemin çöktüğü yer)

- **价格预言机操纵（Price oracle manipulation）。**Eğer katkı fonksiyonu kullanılabilirse, akıllı vücut bunu kullanır.
- **女巫攻击（Sybil attacks）。**Bir işletmeci N 个假智能体, öz katkısını büyütmek için başlatır.
- **验证成本（Verification cost）。**贡献归因的公平性受验证人限制──如果验证便宜(小型 LLM),就可能被操纵;如果昂贵(人工评审组),系统便无法扩展──
- **监管不确定性（Regulatory overhang）。**智能体经济与金融监管相交──截至2026年,Bittensor、Fetch 和 Gonka bazı yargı yönetimleri arasında ise 法律灰色地带──

### 智能体经济何时合理 (Agent ekonomiler anlamlı olduğunda)

- **具有异构运营方的开放网络（Open networks with heterogeneous operators）。**Tüm akıllı bedenleri kontrol eden tek bir ekip yok.
- **可验证输出（Verifiable outputs）。**没有验证,贡献归因只是猜测――
- **长程工作流（Long-horizon workflows）。**Bir eşsiz görev, ün toplamalarından yararlanamaz.
- Yönetim bölgesinde,**代币化支付在法律上可行（Tokenized payments are legally viable）**- Evet.

Kapalı işletme sisteminde, ekonomik mekanizma daha basit bir dağıtım yöntemini yerleştirir.

```figure
swarm-auction
```

## 动手构建(Build It)

`code/main.py`实现了:

- `shapley(value_fn, agents)`Shapley değerini hesaplamak için:
- `second_price_auction(bids)`Bu nedenle, bu durumun bir diğer nedeni de, bu durumun da bir diğer nedeni de olabilir.
- `Reputation`DID'nin                                                                                                                                                                                                                                                             
- 演示 1:三个智能体协作,精确 Shappley 值分配贡献──
- 演示 2:五个智能体竞拍任务名额;第二价拍卖决定赢家及支付额――
- Gösterim 3: Şöhret farklı akıllı vücut dağıtım görevleri,共 100 轮; Şöhret artırmak yolu 优于随机路由。

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出: her akıllı cihazın Shapley değerleri; gerçek fiyat dengesi gösterir satış sonuçları; itibar güçlendirmesi yolu, ön ısının ardından oranla rastlantı yoluyla 1020% kalitede artış elde etmek;

## 实际使用(Yapın)

`outputs/skill-economy-designer.md`设计最小化智能体经济:选择身份层、贡献归因机制、支付机制和声誉规则──

## 交付上线(Gemiş Ol)

2026 yıl运行智能体经济时:

- **从声誉开始，而非代币（Start with reputation, not tokens）。**声誉实现便宜,本身就有价值;代币增加法律与经济复杂性──
- **先验证，再奖励（Verify before you reward）。**没有独立验证步骤,绝不分配贡献――自报质量会引来女巫攻击博──
- **采用 Shapley 采样，而非精确枚举（Shapley-sample, not Shapley-exact）。**采样 1001000 排序;精确枚举无法扩展──
- **限制衰减因子，并设置声誉下限（Cap decay factor and floor reputation）。**无界衰减会抹抹掉正当贡献者;衰减过慢会奖励声誉已过时的高分智能体──
- **以对抗方式审计机制（Audit mechanisms adversarially）。**开放网络前运行红队场景── her mekanizmanın bir 博逻辑 vardır; saldırganın değil, önce bir hata bulmanız gerekir──

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py` Shapley 值之和等于总价值 (%) 效率公理)  价值函数 değişimi; Shapley 分配是否按预期方向变化?
2. 实现 Shapley *采样(样本) *(K 种排序进行蒙特卡洛采样) ;;K 如何影响近似精度?在N=4 时与精确值比较──
3. Satıştan önce birliğin oluşumu aşamaları: Akıllı bedenler bir ekip için birleşebilir, genel fiyatı ile. Hangi birliğin oluşması?
4. Google Araştırma'nın mekanizma tasarımını okuyun. Bir kere ihlal ederse dürüstlüğün bozulması varsayımını belirtir.
5. 阅读AAMAS 2025'in merkezileştirilmesi LaMAS 论文──合成 görevinde, 10 zeki vücut için Shapley 步骤──精确计算需要多久?采样100次能多接近精确值?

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

## 延伸阅读(Daha Fazla Okumak)

- [智能体经济（The Agent Economy）](https://arxiv.org/abs/2602.14219):2026 智能体经济五层技术 综述──
- [Google Research：大语言模型机制设计（Mechanism design for large language models）](https://research.google/blog/mechanism-design-for-large-language-models/)Birlik birliği olan birlik birliği.
- [AAMAS 2025：去中心化 LaMAS（decentralized LaMAS）](https://www.ifaamas.org/Proceedings/aamas2025/pdfs/p2896.pdf)Şapley'in katkı değerini belirle.
- [Bittensor TAO 文档（documentation）](https://docs.bittensor.com/):子网结构与奖励分配──
- [Fetch.ai / ASI Alliance](https://fetch.ai/):ASI-1 Mini LLM ile FET 代币。
- [W3C 去中心化标识符（Decentralized Identifiers，DID）规范](https://www.w3.org/TR/did-core/):身份基础──
