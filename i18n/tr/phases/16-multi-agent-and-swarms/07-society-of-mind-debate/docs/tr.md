# 心智社会与多智能体辩论 (Akıl ve Çok Ajanlı Tartışma Topluluğu)

> Minsky 1986 yılında önerdi: Zekilik, özel görevli üyeler oluşturan bir toplumun oluşturduğu bir toplumda bulunmaktadır. Bu öneme her on yılda yeniden keşfedilmektedir. 2023 yılında Du 等人 bunu belirli algoritmalara dönüştürecek: birçok LLM örneği yanıtlar sunmaktadır.**多个智能体**和**多轮交互**Çeşitli bağımsız katkılar kazançlılık. Sosyal kazançlılık tek bir akıllılıktan, çok sayıda değişim bir kez yapılan oylamalardan geçer.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）
**Time:** ~60 分钟

## 问题(Sorun)

Öz一致性 (Özbirine bağlılık), yani bir model için çok defa örnek alınmış ve çoğunlukla cevap alınmış, en ucuz ek önerme geliştirme yöntemidir.

辩论(Debate)打破和── aynı modelden N 个独立样本获得,而是让 N 个智能体阅读彼此推理并修改答案──样本之间的相关性降低(它们不再独立同分布,i.i.d.);独立同分布投票自信地答错时,辩论的收点却常常正────

## 概念(Könce)

### Du 等人 2023 年算法 (Du et al. 2023 algoritması)

ArXiv:2305.14325 ((ICML 2024):

1. N 个智能体各自给出了问题的初始答案──
2. R = 2..R 轮中: Her akıllı vücuda kalan akıllı vücuda r-1 轮 cevabını göster, bu cevapları düşünmesini, yenilemiş cevapları vermesini istesin.
3. R 轮 后, son cevabı için çoğunlukla oy kullanmak.

论文在 MMLU、GSM8K、传记、MATH 和事实性基准上测试──辩论持续胜过思维链(CoT) 和自我反思(Self-Reflection)

### 两个独立调节维度 (İki bağımsız düğme)

Aynı makale için:

- **只增加智能体数量**(1 sıra, N 个答案多数投票) çoğunluk görevlerinde tek akıllı bir vücuttan üstün gelir, ancak platform dönemiye girer.
- **只增加轮数**(1 个智能体查看自己的先前推理) neredeyse hiç faydası yok, bu düşüncenin bilinen bir zayıf noktasıdır.
- **两者结合**才产生显著提升──多智能体之间的多轮交流驱动收益──

### Neden işe yarıyor?

İki mekanizma:

1. **接触分歧。**智能体看到另一条得出不同结论的推理链时,必须解释自己的答案或更新它──无论如何,第 r+1轮上下文都比第 r轮丰富──
2. **降低相关错误（Correlated error）。**Öz uyumluluk tüm örnekler aynı modelden gelir, bu nedenle yanlış ilişkilendirilmiştir, ortalama hala güvenle yanlış cevaplar elde edilir.

### 异构辩论 (Heterogen tartışma)

A-HMAD 及相关后续工作为不同智能体使用*不同基础模型*──Llama + Claude + GPT 辩论可减少单一模型生态塌(Monoculture collapse,第 26 课), çünkü belirli bir model ailesinin ilgili hataları diğer modeller tarafından paylaşılmayacak。

缺点: participating debate's weak model might put consensus dragging towards its own errore answer.

### NLSOM:129 智能体扩展 (129 ajan genişleme)

Zhuge 等人, 自然言語心智社会中的思维风暴,arXiv:2305.17066) bu düşünceyi 129 üyelik bir topluma yaydı. Sonuç: Özelleşme ve kendi kendini organize etmek, büyüme ile ortaya çıktı, sistem görsel soru ve cevap gibi görevlerde tek akıllı bir vücuttan üstün geldi.

### 故障模式 (Başarısızlık modları)

- **迎合级联（Sycophancy cascade）。**Bütün akıllı bedenler itaatli olarak dinlenir en güvenli akıllı bedenlerdir.
- **话题漂移（Topic drift）。**Douroude debatı orijinal sorundan ayrıldı.
- **计算量激增。**N 个智能体 × R 轮 = N·R 次 LLM 调用,每次上下文也会增长──5 个智能体、5 轮辩论就是上下文不断增长的25 次调用──每题成本可能超过单次 CoT 调用的10倍──

```figure
multi-agent-debate
```

## 动手实现(Build It)

`code/main.py`针对一数学题运行 3 智能体 × 3轮辩论,每个智能体从不同的、可能错误的答案开始──智能体是脚本化的:更新方式是根据脚本设定的信任,对邻居答案加权平均──逐轮日志中可见收过程──

演示展示 iki önemli etkisi:

- Tek bir iletişim, akıllı bedenin doğru cevabına daha yakın hale gelmesini sağlar.
- 2. turdan sonra, ek olarak yapılan gelirler %2'ye düşer.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

## 实际应用(Use It)

`outputs/skill-debate-configurator.md`Yeni görev konumu tartışması: akıllı beden sayısı, sıra sayısı, farklı yapı, rol dağıtım, rol dağıtım, rol karşılığı veya rol karşılığı.

## 交付成果(Gemiş Yap)

交付辩论系统时:

- **轮数上限设为 3。**Du 等人, 3 seferin büyük kısmını elde ettiğini gösterdi.
- **智能体上限设为 5。**超過 5 后,上下文膨胀和成本占主导──
- **默认异构。**池中少なくとも2 farklı temel model.
- **对抗席位。**通过提示词要求一个智能体无论如何都持异议,以打破迎合──
- **记录每轮。**Gizli orta sıralardaki tartışmalar sistemi, denetlenemez veya denetlenemez.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`, 5 olarak ayarlanacak.
2.  4. Karşılıklı rol akıllı vücutları artırmak,                                                                                                                                                                                                                                                                                                                                                                  
3. 绘制(打印) Per round concordance, yani çoğunluk cevaplarının akıllı vücut oranı kullanımı.
4. 阅读 Du 等人 第4节消融实验,本代码复现仅智能体数仅轮数两者结合的结果──
5. 阅读 Should we adopt MAD ?(arXiv:2311.17371), sıralama dışında iki çeşit tartışmalar var, örneğin hakim önderliği、 tartışmalar zinciri、 karşı karşılaşma¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 心智社会（Society of Mind） | “Minsky 的思想” | 智能来自交互的专职成员；1986 年框架如今通过 LLM 辩论实现。 |
| 多智能体辩论（Multi-agent debate） | “智能体争论” | N 个智能体提案、互相批评、经 R 轮修改，最后多数投票。 |
| 共识（Consensus） | “它们同意了” | 不是认识论上的真，只是采用多数答案的比例，可能自信地错误。 |
| 轮次（Rounds） | “交流步骤” | 一轮即每个智能体阅读其他答案并更新一次。 |
| 异构辩论（Heterogeneous debate） | “混合模型族” | 使用不同基础模型降低错误相关性。 |
| 迎合级联（Sycophancy cascade） | “都同意声音最大的” | 智能体不顾正确性，顺从最自信智能体的辩论故障。 |
| 自然语言心智社会（Natural-language society of mind，NLSOM） | “129 智能体社会” | Zhuge 等人的规模化版本。 |
| 相关错误（Correlated error） | “同模型，同缺陷” | 自一致性饱和的原因；跨视角辩论可降低相关性。 |

## 延伸阅读(Daha Fazla Okumak)

- [Du 等：通过多智能体辩论改善语言模型的事实性与推理（Improving Factuality and Reasoning in Language Models through Multiagent Debate）](https://arxiv.org/abs/2305.14325): Reference论文,ICML 2024
- [Zhuge 等：自然语言心智社会中的思维风暴（Mindstorms in Natural Language-Based Societies of Mind）](https://arxiv.org/abs/2305.17066):129 智能体 NLSOM
- [我们应该采用 MAD 吗？LLM 多智能体辩论策略考察（Should we be going MAD? A Look at Multi-Agent Debate Strategies for LLMs）](https://arxiv.org/abs/2311.17371)Devamı:辩论变体基准测试
- [辩论项目页面（Debate project page）](https://composable-models.github.io/llm_debate/): Du 等人的代码、演示及消融细节
