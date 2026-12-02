# 协商与议价(Bazarlama ve pazarlık)

> 智能体协商资源、价格、任务分配与条款──2026年基准结果明确:NegotiationArena(arXiv:2402.05863) gösterir,人设操纵(迫切需求) LLM 收益约20%;衡量议价能力(arXiv:2402.15813) gösterir, satın alma oranı satıcıdan daha zor, ölçeksiz,其**OG-Narrator**(确定性报价生成器 + LLM 叙述者) %26.67% 提至88.88%; büyük çaplı kendi kendine müzakere yarışması ((arXiv:2503.06416)**隐藏思维链（Chain-of-thought-concealing）**Bhattacharya 等 2025 yıl Harvard müzakere projesi ile Llama-3 olarak değerlendirilmiştir.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 02 FIPA-ACL 的传承（FIPA-ACL Heritage）, Phase 16 · 09 并行群体网络（Parallel Swarm Networks）
**Time:** ~75 分钟

## 问题(Sorun)

两个智能体需要商定价格――只给自然语言提示词、任其交涉,20242026 yıl LLM'nin bitme oranı şaşırtıcı derecede düşük(arXiv:2402.15813 严格参数化议价中约27%) △规模无济于事:GPT-4 在议价结构上不比GPT-3.5更好,只更擅长议价的*语言*──

根因是LLM 混决定报价与表述报价──OG-Narrator 分离两者:确定性报价生成器计算数值动作,LLM 混决定报价与表述报价──OG-Narrator 分离两者:确定性报价生成器计算数值动作,LLM 混决定报价与表述报价──

Bu çağrı klasik çok akıllı beden keşfi: mekanizma ve iletişim seviyesi çözümü  daha iyi.

## 概念(Könce)

### Bir paragraf içinde anlaşma ağı)

Smith 1980 契约网协议:**管理者（Manager）**广播**提案征集（cfp）**- ...**竞标者（Bidder）**Ül containing quote **propose**消息响应; administrator seçen kazanan, ona gönder **accept-proposal**, 送送家 **reject-proposal**❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖**refuse**Yöntem: FIPA'nın kurallarını reddetmek`fipa-contract-net`交互协议。

### OG-Narrator 为何有效 (OG-Narrator neden kazanır)

衡量语言模型议价能力(arXiv:2402.15813) gözlemlenir:

- LLM 常反议价规则如不合理报价、忽略对方的可能协议区间 (Zone of Possible Agreement,ZOPA) 
-                                                                                                                                                                                                                                                               
-                                                                                                                                                                                                                                                               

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

Çılık oranı yükseldi çünkü:
- 价格留在议价区间──
- Tamam bir strateji var, duygusal değil.
- LLM Yapmak İyi Yapmak:

### Arena 发现(Arena bulguları)

ArXiv:2402.05863 提供标准基准,关键发现:

- 采用人设 (我迫切需要周五前卖掉) 收益提高约20%,人设操纵是真战术──
- 公平/合作智能体会对抗者利用,防御需要明确反向姿态策略──
- %40'ın üzerinde, karşılama karşılığı eşitsiz sonuçlara ulaştı.

Bu, insanlık konuşması gibi bir şey değil, ancak kullanılabilir bir bölüm de dahil.

### Düşünce zinciri gizlenmesi)

Büyük çaplı kendi kendine müzakere yarışması ((arXiv:2503.06416)

- Eğer akıllı beden açık taslağda en çok yazmışsa$75，保留价格是 $70'e, karşıma bak.
- 赢家私下计算策略,输出通道只有报价及最低限度叙述──

Bu klasik bir blog teorisi (Aumann 1976                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    

İnşaat sonucu: Özel taslakta aşağıdaki metin açık haberdeki aşağıdaki metin seçilebilir değil, ayrı olmalıdır.

### Bhattacharya 等 2025 年模型排名(model sıralaması)

Harvard müzakere projesine göre, Principle of Negotiation Respect the best alternative BATNA、利益互惠:

- **Llama-3**En iyi, en iyi ve en iyi.
- **Claude-3**En iyi, en iyi, en iyi.
- **GPT-4**En az eşit, farklı gelir oranı en az.

Bu 2025 yılının hızlı bir şekilde gerçekleşmesi değil, farklı temel modellerin devamlı müzakere biçimleri, farklı yapıların birleşmesi ve çeşitlilik kaynağı olarak kullanılmasıdır.

### 契约网 + LLM 分配任务(Task allocation via Contract Net + LLM)

契约网在 LLM 多智能体中的现代复用:

1. 管理智能体把任务分成单元――
2. Görevlerin açıklaması`cfp`- Evet.
3. Çeşitli işçi fiyatları`(price, eta, confidence)`, fiyatı sözcükçe çeçe birim veya dolar olabilir.
4. 管理者 göreviyle bir veya daha fazla kazanan seçmek ve ödül vermek.
5. 未中标工作者可自由竞标其他任务──

koordinasi 广播响应而非同步聊天, bu nedenle kolayca 100 个以上的工作人员に拡大します.

### LLM 利益相关者交互协商(LLM-Stakeholders Interactive Negotiation)

NeurIPS 2024https://proceedings.neurips.cc/paper_files/paper/2024/file/984dd3db213db2d1454a163b65b84d08-Paper-Datasets_and_Benchmarks_Track.pdf）提出带**秘密评分（Secret scores）**和**最低接受阈值（Minimum-acceptance thresholds）**的可评分多方博弈。各方有私有效用，LLMBu, iki taraflı birliğin oluşumu için, farklı kapasite yapılandırma üretim görev pazarına uygulanacak şekilde yayılmaktadır.

### 叙述与机制规则 (Hesaplama ile mekanizma arasındaki kural)

20242026 yılında müzakere基准呈现一致工程规则:

> 让LLM 叙述,不让LLM 计算报价──

报价为数值 (价格,预计时间,数量) olarak, müzakere durum belirlenme sonucu olarak, yeniden LLM'yi ifade etmesi, 报价为提案结构 (任务分解,角色分配) olarak, LLM'yi 起草,但发送前按模式验证并检查约束――

```figure
a5-og-narrator
```

## 动手实现(Build It)

`code/main.py`实现:

- `ContractNetManager`- Evet.`ContractNetTask`- Evet.`Bid`: administratorı ve aday,广播 cfp、收集提案、授标──
- `og_narrator_bargain(state, rng)`ÖG-Narrator 买方,确定性 Zeuthen 式向中点让步──
- `seller_response(state, rng)`Bu, bir diğerinin de bir diğerinin de bir diğerinin de bir diğerinin de bir diğerinin de bir diğerinin de bir diğerinin de bir diğerinin de bir diğerinin de bir diğerinin de bir diğerinin de bir diğerinin de bir diğerinin de bir diğerinin de bir diğerinin de bir diğerinin de bir diğerinin de bir diğerinin de bir diğerinin de bir diğerinin de bir diğerinin de bir diğerinin de bir diğerinin de bir diğerinin de bir diğerinin de bir diğerinin de bir diğerinin de bir diğerinin de bir diğerinin de bir diğerinin de bir diğerinin de bir diğerinin de bir diğerinin de bir diğerinin de birini de bir diğerinin de birinin de bir diğerinin de birini de birinin de bir diğerinin de birini de bir diğerinin de birinden de bir diğerinin de birini de birinden de bir diğerinin de bir diğerinin de bir de diğerini de birinden de bir diğerinin de bir diğerinin de bir de diğerini de bir diğerinin de birinden de bir diğerini de birinden de bir diğerinin de birinden de bir diğerini de bir diğerini de birinden de bir diğerinin de birinden de birinden de bir diğerini de bir diğerini de diğerine de bir diğerine de diğerine de birinden de birinden de bir diğerine de birinden de bir de diğerine de bir de diğerine de diğerine de bir de diğerine de diğerine de bir de diğerine de de de de bir de de bir de de de de de bir de diğerine de de de bir de de bir de de de de bir de bir de de de bir de de de bir de de bir de de de de bir de bir de de de bir de de bir de bir de de bir de bir de bir de de de de bir de de bir de bir de de bir de bir de bir de de de bir de bir de de de de bir de bir de bir de de bir de bir de de de de bir de bir de bir de de bir de de de bir de bir de bir de de de de bir de de de de bir de bir de de de de de bir de bir de de de de de bir de de de de de bir de de de de de bir de bir de de de de de bir de bir de de de bir de de de de de de bir de de de de de de de de de bir de bir de de de de bir de bir de
- `naive_llm_bargain(state, rng)`Şirketin genel kurulu üyeleri, yüksek lisans üyeleri, yüksek lisans üyeleri, yüksek lisans üyeleri, yüksek lisans üyeleri, yüksek lisans üyeleri, yüksek lisans üyeleri, yüksek lisans üyeleri, yüksek lisans üyeleri, yüksek lisans üyeleri, yüksek lisans üyeleri, yüksek lisans üyeleri, yüksek lisans üyeleri, yüksek lisans üyeleri, yüksek lisans üyeleri, yüksek lisans üyeleri, yüksek lisans üyeleri, yüksek lisans üyeleri, yüksek lisans üyeleri, yüksek lisans üyeleri, yüksek lisans üyeleri, yüksek lisans üyeleri, yüksek lisans üyeleri, yüksek lisans üyeleri, yüksek lisans üyeleri, yüksek lisans üyeleri, yüksek lisans üyeleri, yüksek lisans üyeleri ve yüksek lisans üyeleri
- 测量:1000 kez deneme dönüşüm oranı, her kez yeniden alınan fiyatı korumak

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期:朴素 LLM 成交率约65-75%,OG-Narrator约85-95%;15-25个分点差体现分离报价生成和叙述的结构优势──另有三竞标者、一任务的契约网分配示例──

## 实际应用(Use It)

`outputs/skill-bargainer-designer.md`设计议价协议: kim üretir teklifleri (确定性或LLM) 谁叙述私有草稿如何与公开消息隔离如何监测成交率

## 交付成果(Gemiş Yap)

Çekim fiyatı:

- **独立草稿。**Özel durum kesinlikle diğerine girmez, anlaşılmaz.
- **确定性报价生成。**价格、数量、预计时间应计算, not on the basis of the word 
- **按模式验证所有传入报价。**Örgütler, anlaşma sınırları arasında ZOPA'nın teklifini reddetmektedir.
- **限制轮数。**En fazla 3-5 tur, 局升级给调解者──
- **持续测量成交率与收益方差。**成交率下降是症状,常为提示词漂移或对方攻击──
- **记录所有被拒提案及确定性理由。**契约网未中标者 nedenini anlamalıdır.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`OG-Narrator'ın basit bir LLM'den daha başarılı olduğunu nasıl anlayabilirsin?
2.  gerçekleştirmek**基于人设的收益提升**(arXiv:2402.05863): Satıcı sadece anlatımda kullanıyor mu?
3. 实现思维链**隐藏**Bu yüzden, bu konuda bir şey yapmamalıyız.
4. Bu nedenle, düzenleme düzenlemesi, fiyatların korunması için genişletilmiş ve tüm tekliflerin korunma fiyatından daha yüksek olduğu bir tarihte, yöneticilerin en düşük fiyat ile en yüksek kalite arasında nasıl seçim yapması gerektiği belirtilmiştir.
5. Bhattacharya et al. 2025 Harvard müzakere projesi,                                                                                                                                                                                                                                                       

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

## 延伸阅读(Daha Fazla Okumak)

- [NegotiationArena](https://arxiv.org/abs/2402.05863):基准、人设操纵与利用发现
- [衡量语言模型议价能力（Measuring Bargaining Abilities of Language Models）](https://arxiv.org/abs/2402.15813)ÖG-Narrator, satmaktan daha zor satın almak.
- [大规模自主协商竞赛（Large-Scale Autonomous Negotiation Competition）](https://arxiv.org/abs/2503.06416)- Ne? - Ne? - Ne?
- [LLM 利益相关者交互协商（LLM-Stakeholders Interactive Negotiation，NeurIPS 2024）](https://proceedings.neurips.cc/paper_files/paper/2024/file/984dd3db213db2d1454a163b65b84d08-Paper-Datasets_and_Benchmarks_Track.pdf): Private有效多方可评分博
- [Smith 1980：契约网协议（The Contract Net Protocol）](https://ieeexplore.ieee.org/document/1675516): klasik mekanizma,IEEE Bilgisayarlardaki işlemler
