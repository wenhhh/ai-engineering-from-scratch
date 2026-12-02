# 智能体共识与拜占庭容错(Agentler için konsensüs ve Bizans Suç Tahammülü)

> 经典分布式系统拜占庭容错(Byzantine Fult Tolerance,BFT) 遇上随机 LLM──20252026 yıl üç yön ortaya çıktı:**CP-WBFT**(arXiv:2511.10400)**DecentLLMs**(arXiv:2507.14928) lidersiz,工作者并行提案并用几何中位数聚合;**WBFT**(arXiv:2505.05103) birleştirilmiş güç oylama ve katılımcı yapı birleştirme, çekirdek ve kenar noktaları ayırmak. AI 智能体能达成一致吗?(arXiv:2603.01213) 实证结果不乐观:今日连标量一致也脆弱,单个欺骗智能体就能破坏智能体混合(混合-of-agents)  BFT  BFT  BFT  BFT 协议ı oluşturmak için gerekli, ancak yeterli değil.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 07 心智社会与辩论（Society of Mind and Debate）, Phase 16 · 13 共享记忆（Shared Memory）
**Time:** ~75 分钟

## 问题(Sorun)

N 个 LLM 智能体各产出答案,彼此不同. 许多人选错,因为两个智能体相关:同基础模型,同训练数据,同故障模式.

Yine bir yalan söyleyen bir yalancı akıllı beden, ya da bir akıllı beden, ya da bir akıllı beden, ya da bir akıllı beden.`f < n/3`,可任意行动──2026年现实是,LLM 节点即使诚实也随机,跨模型相关且受影响,不能当独立伯努利选民──

经典 BFT(PBFT, 1999) yanlış değil, tam değil.

## 概念(Könce)

### Klasik BFT ne veriyor?

实用拜占庭容错(Praktik Bizans Suç Tahammülü,Castro 与 Liskov,OSDI 1999) tolerans `f < n/3`个拜占庭节点──协议三阶段:预准备、准备、提交;两种原语:签名消息、法定人数证书(Quorum sertifika)`n >= 3f + 1`个诚意或恶意节点间就单个价值达成一致.

Güvenlik çok güçlü, ama varsayalım:

1. **独立故障。**拜占庭节点不协调行动──
2. **诚实节点确实诚实。**诚实输出正确性 bir sorun değil, anlaşma sadece koordin分歧
3. **问题有真实答案。**Hataların anlaşılması hâlâ bir anlaşma.

LLM 智能体违反三者──同基础模型共享故障,诚实LLM 仍会幻觉,模糊问题真相由智能体决定,没有外部预言机(Oracle)。

### Üç çeşit LLM Özel saldırı

**拜占庭谎言（Byzantine lie）。**Bir akıllı vücut yanlış bir cevap çıkardı.`f < n/3`Klasik BFT işlemelidir.

**迎合式从众（Sycophantic conformity）。**Bir akıllı vücut oy kullanırken diğer cevapları okuyun, son konuşmacıyı takip edin.

**相关错误的单一模型生态（Correlated-error monoculture）。**Üç tane akıllı vücut ortaklıklı temel model, aynı hatayı görüyor, çoğunlukta hatalar var.

### 20252026年应对 (Yabancı ülkelerde 2025-2026 yılları arasında yapılan cevaplar)

**CP-WBFT**(arXiv:2511.10400), İman Deneme Dayanıklı Ağırlaştırılmış BFT)  Her oycunun cevabı İman Deneme Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanıklılık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık Dayanlık D

**DecentLLMs**(arXiv:2507.14928),无领导者──工作者并行提案,评估智能体评分,最终答案为评分位置的几何中位数 (geometric median) ―`f < n/2`时鲁棒──缓解占占庭谎与相关错误:几何中位数对离群值,拉向密集,而不是模型偏置平均值──

**WBFT**(arXiv:2505.05103),结结合层级结构聚类的加权 BFT;;响应质量与历史学习的信任分数分配票权;;聚类为核心 (core) 与边缘 (edge),核心先共识,边缘跟随;; geliştirilmiş genişleme,核心共识小且快;也部分缓解单一生命态,因为核心可按多样性选择;;

### 实证:AI 智能体能达成一致吗(AI ajanları kabul edebilir mi?

论文跨多前沿模型测量标量一致,即 LLM 智能体就单个数值达成一致―― rahatsız edici bir bulgu:

-                                                                                                                                                                                                                                                               
- Tek bir aldatıcılık kullanan akıllı beden, akıllı bedenlerin karışık bir fikir birliği yapmasını sağlayabilir.
- Bölümsel ayrım oranı ve model çeşitliliği ile ilgili:异构集成比同构分歧更多 (好处:错误不相关),但漂移也更慢 (漂移也更慢)

结论:BFT 提供对齐输出机制,但不说明对齐结果是否正确──要结合验证(阶段 16 · 08 角色专门化) 多样性(阶段 16 · 15 辩论变体) 、评估智能体(阶段 16 · 24 基准) ⋅

### 精简核心协议(Közel protokol, kaldırıldı)

LLM 智能体 bir tur minimum BFT:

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

语义聚类(Semantic clustering) is LLM 特有变化──研究报告 4.2%与提升 4.2%属于同,朴素字符串相等检查会漏掉──生产中便宜嵌入模型或显式规范化──

### 值调节(Dönem ayarlama)

`threshold`Çok düşük çoğunluğu kabul eder, çok yüksek çoğunluğu asla kabul etmez.`n=5-7`时经验范围 0.5-0.67,更小 `n`时更高──低于值则升级为人类或不同智能体集成──

### 共识无助的场景 (konsensus yardım etmediği yer)

- **模糊问题。**没有真答案,共识就是意见,应明确称其为意见──
- **复合问题。**写代码并解释包含两个答案,应各自独立投票──
- **对抗多轮。**Eğer akıllı bedenin gözlemleme ön sıraları (delgi) yapılırsa, genellikle 2-3 sıralar vardır.

```figure
swarm-consensus-wave
```

## 动手实现(Build It)

`code/main.py`实现:

- `AgentVoter`:包含 ( cevabı, güven) 脚本化策略──
- `MajorityVote`Klasik:                                                                                                                                                                                                                                                              
- `CPWBFT`Konuşmacılık: 带语义聚类的置信加权投票──
- `DecentLLMs`Bu nedenle, bu konularda bir araya gelmek için,
- `Scenario`Bu yüzden, bu bir şey değil.

实现的攻击:

1. `byzantine`Bir akıllı insan yalan söylüyor.
2. `sycophancy`Bu yüzden, bu konuda bir çok şey var.
3. `monoculture`Üç akıllı vücut arasında ortak bir yanıltıcı cevap vardır.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期输出:(attack, aggregator) -> 最终答案的表,突出正确答案──相对多数在单一生态场景失败;CPWBFT 置信加权缓解迎迎合;单一生态总体少于一半时,DecentLLMs 几何中位数拉向诚实──

## 实际应用(Use It)

`outputs/skill-consensus-designer.md`Çok akıllı bedenler entegrasyon tasarım anlaşması: birleştirme, güçlendirme, değerlendirme ve değerden aşağı bir sıra yükseltme stratejileri.

## 交付成果(Gemiş Yap)

交付共识机制前:

- **至少测试上述三种攻击。**协议应以可预测方式失败而非静默失败──
- **记录每个少数簇及来源。**少数是相关错误的预警系统──
- **强制有界轮数。**Birliği tamamlanana kadar tartışmayın, ödüller karşılanır.
- **区分一致与正确。**İşlemle ilgili bir bilgiyi birleştirmek için,
- **监控一致率。**骤升意味着众偏差, 骤降意味着模型漂移――

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`❖ Bir ömür boyu saldırılarda başarısızlığa uğradığı, % 0.7'den daha düşük bir güvenin % 0.7'den daha düşük olduğunu belirten ❖
2. 增加第四种攻击:**静默弃权（Silent abstention）**, bir akıllı vücut reddediyor I don't know ── her bir toplayıcı nasıl davranmalı?
3. Bu nedenle, bu tür bir sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu sistemle ilgili olarak, bu konuda,
4. 阅读 CP-WBFT(arXiv:2511.10400),实现置信探针校准:独立校准模型检查各智能体自报置信度──测量单一生态场景准确率收益──
5. 阅读AI 智能体能达成一致吗?(arXiv:2603.01213),复现简化标量一致实验:三个智能体、一个标量问题、欺骗人设提示词──CPWBFT 或 DecentLLMs 能发现吗?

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

## 延伸阅读(Daha Fazla Okumak)

- [Castro 与 Liskov：实用拜占庭容错（Practical Byzantine Fault Tolerance，OSDI 1999）](https://www.usenix.org/conference/osdi-99/practical-byzantine-fault-tolerance): temel
- [CP-WBFT：置信探针加权 BFT（Confidence-Probe Weighted BFT）](https://arxiv.org/abs/2511.10400)Seçme hakkı artırıldı
- [DecentLLMs：无领导者多智能体共识（leaderless multi-agent consensus）](https://arxiv.org/abs/2507.14928):几何中位数聚合
- [WBFT：带层级结构聚类的加权 BFT（Weighted BFT with Hierarchical Structure Clustering）](https://arxiv.org/abs/2505.05103): çekirdek/ kenarlık kısıtlama
- [AI 智能体能达成一致吗（Can AI Agents Agree?）](https://arxiv.org/abs/2603.01213): Hasarlı zayıflık ve sahtekar saldırı
