# 投票、自一致性与辩论拓(Voting, Self-Consistency, and Debate Topology)

> En uygun bir birleşim ise, N 个独立智能体并多数投票――Wang 等人 2022 yılının öz uyumluluğu (Self-consistency)**异构（Heterogeneous）**成员扩展它,使用不同模型、提示词、温度、上下文摆脱单一模型生态──除多数投票外,辩论拓也重要:MultiAgentBench(arXiv:2503.01935,ACL 2025)评估星形/链/树/图协调,发现**图最适合研究**, Yaklaşık 4 智能体以上 协调税 (Koordinasyon vergisi) ──AgentVerse (ICLR 2024) kaydetmek gönüllü davranış ve topluluk davranışından iki tür ortaya çıkan model, hem çoğunluktan hem de ortak fikirle ilgili işlevlerden, hem de grup düşüncesi, #24 课)风险──本课映射拓空间、构建各变体并测协调税──

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 07 心智社会与辩论（Society of Mind and Debate）, Phase 16 · 14 共识与拜占庭容错（Consensus and BFT）
**Time:** ~75 分钟

## 问题(Sorun)

辩论能提高准确率 (Dü等,arXiv:2305.14325),也可能降低──是否有益取决于四项结构选择:

1. Kim ile kim iletişim kurar, yani拓──
2. Çok az tur (Dü 2023: tur sayısı ve akıllı vücut sayısı bağımsız olarak önemlidir)
3. Evet, farklı bir yapı, farklı bir temel model.
4. Bu, bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir defasında bir bir defasında bir bir defasında bir defasında bir bir defasında bir bir defasında bir defasında bir bir defasında bir bir bir defasında bir bir defasında bir bir defasında bir bir bir bir defasında bir defasında bir bir bir defasında bir bir bir defasda bir bir bir defasda bir bir bir defasda bir bir bir defasda bir bir defasda bir defasda bir defasda bir bir bir bir bir bir defasda bir defasda bir defasda bir defasda bir defasda bir bir defasda bir defasda bir defasda bir defasda bir defasda bir defasda bir defasda bir defasça bir defasça bir defasça bir defasça bir defasça bir de de de bir de de de de de bir defasça bir de de de de

给任务附加运行 5 智能体再投票的团队常比单智能体退步──失败不随机,而是随机与异构性变化──本课就是拓地图──

## 概念(Könce)

### 自一致性:单模型基线(Öz tutarlılığı, tek model temel çizgi)

Wang 等人 2022 自一致性改善思维链推理在温度 > 0 时对同模型采样 N 次,推理路径答案多数投票。GSM8K 上 N=40 ⇒                                                                                                                                                                                                                                       

 limiti: sadece bir temel model kullanın, yanlış doğal ilişkilendirilen  model sistemli bir önyargı olduğunda,  örnekler bunu paylaşıyor 

### 多智能体投票:异构扩展(Büyük ajan oylaması, heterogen genişleme)

以 N个*不同*智能体替代 N 次采样:不同基础模型(Claude、GPT、Llama) 提示词、工具访问──收益是错误不相关;代价是各智能体成本不同,协调增加开销──

2026 yılının farklı yapı tartışmasının tipik adı**A-HMAD**, karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı karşı

### 四种拓(Dört topolojisi)

```
星形                链形                树形                图

    ┌─A─┐           A─B─C─D         ┌──A──┐              A───B
    │   │                           │     │              │ × │
    B   C                           B     C              D───C
    │   │                          / \   / \
    D   E                         D   E F   G           （全连接）
```

星形(Star): bir merkez, kalanı sadece bir merkez ile iletişim, bir diğer yolsuz iletişim gözetmeni-işçi olarak eşittir.
链(Chain):线性,每个智能体看前一个输出,类似流水线──
树(Ağaç): seviye, seviye akıllı vücut sistemi kullanımı(第 06 课)
图(Graf): herhangi bir bağlantı, tüm bağlantı grupları ve herhangi bir DAGı içerir.

### 协调税 (Koordinasyon vergisi,MultiAgentBench)

MultiAgentBench ((MARBLE,ACL 2025,arXiv:2503.01935)

- **图**Bu nedenle, bu konuda bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araştırma yaparak, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek, bir araya gelerek eleştirmek için.
- **星形**Bu yüzden, bu konuda çok fazla bilgi almak için lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen lütfen
- **链**Bu da bir çok farklı bir şey.
- 4'den fazla akıllı vücut ortaya çıktı**协调税**, Zaman ve kelime maliyeti, kalite oranından daha hızlı büyüyor.

4 智能体上限是经验性的,不是根本限制──它反映了2026年LLM 上下文容量:每个上下文被同伴输出填满,当人可见彼此时,加入第 N+1 个的边际价值下降──

### 多智能体辩论策略(Büyük ajanlar tartışması stratejileri,Çılgınlık mı yapmalıyız?)

ArXiv:2311.17371 is 2023 yılının MAD 策略综述──经他人复现的关键发现:* yapı benzer* öz uyumluluk(独立采样 + 聚合) 的 MAD 变体,在相同预算下常不如自一致性──真正异构且具有对抗结构──一个智能体反对) 当,MAD 最大帮助──

### AgentVerse 涌现模式(AgentVerse ortaya çıkan kalıplar)

AgentVerse(ICLR 2024,https://proceedings.iclr.cc/paper_files/paper/2024/file/578e65cdee35d00c708d4c64bce32971-Paper-Conference.pdf）记录了即使未显式设计也会涌现的两种行为：

- **志愿（Volunteer）。**智能体主动提供帮助: 我可以接下一步──它分配子任务给最有能力的智能体,因此有益──
- **从众（Conformity）。**Hatta eleştirmenlerin hataları, akıllı beden de düzenlenmiş bir durumdur.

Bu nedenle, tartışmanın nedenini açıklayan bir grup kişi, tartışmanın nedenini açıklayan bir grup kişiye karşı bir grup kişiye karşı bir tartışma yaparak tartışmaya devam etti.

### 异构性:真正影响准确率的维度(Heterogenity: doğru hareket eden gerçek düğme)

20242026 yıl pratik literatür sunum kuralları: N 个智能体之一的换换为不同基础模型,比把 N 增加 1 更能提升准确率──直觉在单一一生态:一个新的独立错误来源比额外相关样本更值钱──

Sonuç olarak, farklı yapıların sayılarını kazanmak için çok sayıda bir temel görev vardır.

### Jury üyeleri

Sibyl  framework(Minsky-LLM 文献引用)形式化陪审团(Jury) :少量专职智能体每阶段投票细化答案──不同于普通多数投票,陪审团有角色:一个交叉质询,一个提供上下文,一个评估可信性──它介于普通投票(便宜,单单一生态) 与完整 MAD(昂贵,易从众) 之间──

### 辩论投票何时占优 (Debate ile oy kullanma baskısı olduğunda)

- 问题有真实基准 (söz: gerçek, matematik, kod davranış), oylama, anlamlı bir seçim.
- 智能体可访问不同来源或工具,能够构建──
- 轮 sayısı vardır, genellikle 2-3, ve bağımsız yargıç veya onaylayıcı vardır.
- Bütçe desteği 3-5 akıllı vücut, planlama 5-7 saatten fazla koordinasyon vergisi yönetimidir.

### 辩论投票何时有害 (Debate ile oy kullanmak acı verdiğinde)

- 问题偏观点,收到最自信而非最正确答案──
- Aynı temel model, tek yaşam biçimi anlaşılmayı anlamsız kılar.
- 轮数无界,从众总会胜出──
- 任务简单,单智能体 N=5 自一致性更便宜且同样准确──

```figure
sw-debate-topology
```

## 动手实现(Build It)

`code/main.py`实现:

- `run_star(agents, hub, question)`:枢纽轮询各工作者并聚聚──
- `run_chain(agents, question)`- Evet.
- `run_tree(root, children, question)`: derinlik 2 聚合的层级结构──
- `run_graph(agents, question, rounds)`:有界轮数全互连辩论──
- 脚本化异构性调节: her akıllı beden için `error_bias`Sistematik hata göstermek.
- 测量框架在 N=3、5、7 运行各拓,报告 (doğrulık, toplam_tokens, duvar saati_simülasyon)

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出:拓 × N →(准确率、词元、延迟)表──研究型任务 N=3-5 时图胜出,快速事实任务星形胜出;N=7 的图体现协调税,延迟比准确率增长更快──

## 实际应用(Use It)

`outputs/skill-topology-picker.md`读取任务描述,推拓(星形/链/树/图)、N(智能体数)、异构性配置(使用哪些基础模型) 与轮数上限──

## 交付成果(Gemiş Yap)

任何集成都应:

- Güçlü bir temel modelden.**N=5 自一致性**Başlayın, kolay bir şekilde.
- 准确率                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          **N=3 异构投票**,测量差值──
- Sadece görevlerin yapılandırılması ve kontrol edilebilir sırada, sadece yükseltme**辩论拓扑**- Evet.
- 始终记录少数──少数持续正确多样性信号──
- Aynı zamanda test divarı saat 、 sözcük ve doğruluk oranı 10 倍 費用 换更高的准确率 是业务决策

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`, çizim çizim koordinasyon vergi eğilimi: N ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ≠ ∞ ≠ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ 
2.  A-HMAD'ı gerçekleştirmek için üç akıllı vücut farklı farklılıklara sahip.
3. Şekilde oy kullanmamak için yapılan seçimler, kararların sonuçlarını değiştirir mi?
4. 阅读 AgentVerse (ICLR 2024), içinde en belirgin 涌现行为­ı gerçekleştirmek için dikkat çekti.
5. 阅读 MultiAgentBench(arXiv:2503.01935) 第 4 节拓实验, kendi test frameworkı ile文中一项任务复现图最适合研究──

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

## 延伸阅读(Daha Fazla Okumak)

- [Wang 等：自一致性改善思维链推理（Self-Consistency Improves Chain of Thought Reasoning）](https://arxiv.org/abs/2203.11171)Şekil:
- [Du 等：多智能体辩论改善事实性与推理（Improving Factuality and Reasoning via Multiagent Debate）](https://arxiv.org/abs/2305.14325)Akıllı beden sayısı ve rota sayısı bağımsız olarak önemlidir
- [MultiAgentBench / MARBLE](https://arxiv.org/abs/2503.01935)Toplak, en uygun çalışma, en uygun su hattı
- [我们应该采用 MAD 吗（Should we be going MAD?）](https://arxiv.org/abs/2311.17371)Bu, aynı bütçeyi düzenli olarak kendi kendine aktarma ve uyum sağlama konusunda bir temel oluşturur.
- [AgentVerse（ICLR 2024）](https://proceedings.iclr.cc/paper_files/paper/2024/file/578e65cdee35d00c708d4c64bce32971-Paper-Conference.pdf)Volunteering & the crowd
- [MARBLE 仓库（repo）](https://github.com/ulab-uiuc/MARBLE): temel referans gerçekleştirmek
