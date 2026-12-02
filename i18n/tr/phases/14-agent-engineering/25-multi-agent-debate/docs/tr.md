# 多智能体辩论与协作(Büyük Ajanlar Tartışma ve İşbirliği)

> Du 等(ICML 2024,心智社会,Society of Minds) N 个模型实例运行,各自独立提出答案,再在R 轮中相互批评并收──这能改善事实性、规则遵循和推理──稀疏拓的词元成本优于全连接网状拓──

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 12（工作流模式），第 14 阶段 · 05（自我改进（Self-Refine）与 CRITIC）
**Time:** 约 60 分钟

## 学习目标(Eğitim hedefleri)

- 解释辩论协议:N 个提议者、R 轮,收到共同答案──
-  tartışmanın neden gerçekliği iyileştirdiğini, kuralları takip ettiğini ve düşüncelerini anlatmak.
- 解释稀疏拓:并非每个辩论者都需要看到所有其他辩论者──
- Özetleme ve değerlendirme için kullanılan standartlar, standartlar ve standartlar ile ilgili olarak,

## 问题(Problem)

Kendini Düzeltmek (Self-Refine) (Birinci Sınıf) Bir model tarafından kendini eleştirir,有群体思维风险――CRITIC (Birinci Sınıf) dış araçlarla eleştirilere dayalı bir temel oluşturur, ancak araçlar her zaman kullanılabilir değildir.

## 概念(Konsep)

### 心智社会(Akıllar Topluluğu, Du 等, ICML 2024)

- N 个模型实例独立回答同一个问题――
- R 轮 içinde, her model diğer modellerin önerilerini okuyor ve eleştirir.
- 模型根据批评更新答案──
- R 轮后回收答案──

İlk deney, N=3、R=2 kullanımı maliyetini düşünerek ortaya çıktı. Zorluklar sorularında, daha fazla akıllı vücut ve daha fazla kez doğruluk oranını artırabilir, MMLU、GSM8K、 uluslararası şok oyunu meşrulığı ve öykü üretimi dahil olmak üzere.

跨模型组合优于单模型辩论:ChatGPT + Bard 共同使用 > 单独使用任一模型。

### 稀疏拓(Sparse topolojisi)

通过稀疏通信拓改进多智能体辩论(Sparse Communication Topology ile Çoklu Ajan Tartışmasını Geliştirmek,arXiv:2406.11776,20242025) tüm bağlantı tartışmalarının genellikle en iyi değil olduğunu göstermektedir.

Bu demek oluyor:

- N=5、R=3:5 × 3 = 15 defa öneriler, her kez okuyun 4 伴奏の提议,共 60 kez eleştirme işlemleri.
- 星形 N=5、R=3(1 个中心 + 4 个辐射节点)

### 辩论何时有帮助 (Debate yardım ettiğinde)

- **事实性（Factuality）。**N 个独立提议通过交叉核查减少幻觉──
- **规则遵循（Rule-following）。**Bu nedenle, bir model kuralları kaçırırken diğer modeller de bulunur.
- **开放式推理（Open-ended reasoning）。**Birçok açıdan analiz edilen sorular, doğru cevaba adım adım yaklaşır.

### 辩论何时有害 (Debate acı verdiğinde)

- **延迟敏感的用户体验（Latency-sensitive UX）。**N × R 串行轮次带来的延迟可能超出预算──
- **成本敏感的规模化场景（Cost-sensitive scale）。**Her sorunun N × R'in kelime tüketimi olması gerekir.
- **简单事实查询（Simple factual lookups）。**Bir soru beş tartışmadan daha kolay.

### 2026 yıl pratik uygulama (2026 pratik örnekler)

- **Anthropic 编排器与工作者（Orchestrator-workers）**(第 12 课):带综合步骤的辩论变体──
- **LangGraph 监督者（Supervisor）**(第 13 课): Central route 器与专家智能体将辩论实现为一个节点──
- **OpenAI Agents SDK**(第 16 课): Akıllı vücutlar, gelen ve gelen iletişim ve eleştiriler yapmaktadır.
- **多智能体评估（Multi-agent evals）**Değerlendirme sinyalini elde etmek için tartışmayı değerlendirme makinesi ile birleştirmek.

### 模式的失效点(Bu kalıp yanlış gittiğinde)

- **收敛塌缩（Convergence collapse）。**Tüm akıllı bedenler ilk hata cevabına ulaştı.
- **中心故障（Hub failure）。**星形拓中, yanlışların merkezi tüm noktaları etkileyecektir.
- **提示词同质化（Prompt homogenization）。**Bütün akıllı vücutlar aynı fikirle konuşur, aynı cevapla konuşur.

```figure
debate-converge
```

## 动手实现(Build It)

`code/main.py`Use standard库实现辩论:

- `Debater`类:脚本化 LLM, her tartışmanın kendi görüşleri vardır漂移──
- `FullMeshDebate`ile`SparseDebate`运行器。
- Üç sorular: fakt, kural, öneriler
- Gösterme: Önemli sıralamalar, eleştirel işlemler toplam sayısı

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: her anlaşmanın doğruluk oranı ve maliyeti; nadir genişleme ve daha düşük maliyetle 2/3'lik sorunlarda tam bağlantı seviyesine ulaşmak.

## 实际应用(Use It)

- **Anthropic 编排器与工作者（Orchestrator-workers）**:适合 23 个工作者的简单辩论──
- **LangGraph**: Adapt带检查点的有状态多轮辩辩──
- **自定义实现（Custom）**: Araştırmaya uygun veya özel doğruluk güvencesi

## 交付成果(Gemiş Yap)

`outputs/skill-debate.md`                                                                                                                                                                                                                                                              

## 练习(Eğitimler)

1. 强制分歧规则:第1轮各辩论者必须提出不同提议──收速度的影响的测量──
2. 添加置信度加权汇总:辩论者返回(答案、置信度),汇总器按置信度加权──有帮助吗?
3. Bir  akıllı  değişmek farklı görüşler farklı bir yazı yazılı LLM                                                                                                                                                                                                                                                      
4. Üç sorunun üzerinde, nadir genişleme sözcük maliyetleriyle bağlantılı olan tüm bağlantıları, çizim maliyetlerini ve doğruluk oranı ilişkisini ölçmek için:
5. 阅读 Society of Minds 论文──将实验程序扩展到N=5、R=3──什么会出问题?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 辩论（Debate） | “多智能体批评” | N 个提议者，R 轮交叉批评，最终收敛 |
| 全连接网状拓扑（Full mesh） | “人人阅读所有人” | 每轮每个辩论者阅读所有同伴 |
| 稀疏拓扑（Sparse topology） | “有限同伴视野” | 辩论者只阅读部分同伴 |
| 中心辐射式（Hub-and-spoke） | “星形拓扑” | 一个中心辩论者，N-1 个辐射节点只阅读中心 |
| 收敛（Convergence） | “达成一致” | 辩论者收敛到共同答案 |
| 心智社会（Society of Minds） | “Du 等的辩论论文” | ICML 2024 多智能体辩论方法 |

## 延伸阅读(Daha Fazla Okumak)

- [Du 等，通过多智能体辩论改善语言模型的事实性与推理（Improving Factuality and Reasoning in Language Models through Multiagent Debate，arXiv:2305.14325）](https://arxiv.org/abs/2305.14325)Klasik: çok zeki bir tartışma
- [稀疏通信拓扑（Sparse Communication Topology，arXiv:2406.11776）](https://arxiv.org/abs/2406.11776)Rar疏拓 结果:
- [Anthropic《构建有效的智能体》（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)Debat değişikliği düzenleyicisi ve işçisi olarak
- [Madaan 等，Self-Refine（arXiv:2303.17651）](https://arxiv.org/abs/2303.17651)Tek model kendi kendini eleştirme
