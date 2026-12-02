# 角色专门化:规划者、批评者、执行者、验证者(Role Specialization  Planlayıcı, Eleştirmen, İcracı, Verifier)

> 2026 yılının en yaygın çok akıllı vücut bölümü: bir planlama, bir yürütme, bir eleştirme veya doğrulama. MetaGPT(arXiv:2308.00352) bunu rol gösterici kelimelerde standart çalışma kurallarına kodlanmış olarak biçimlendirecektir.`Code = SOP(Team)` ChatDev(arXiv:2307.07924)  Chat Chain  Chat Chain                                                                                                                                                                                                                                                  

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）, Phase 16 · 05 监督者（Supervisor）
**Time:** ~60 分钟

## 问题(Sorun)

Genel olarak birçok akıllı sistem üretildi. Grup konuşmalarından üç kodlayıcı aynı düz kodun üç versiyonunu yazdı. Akıllı sistem artışı, sıra artışı, hala kaliteye ulaşamadı.

Çözüm daha fazla akıllı beden değil, farklı akıllı bedenlerdir.

## 概念(Könce)

### 四种标准角色 (Dört kanonik rol)

**规划者（Planner）。**读取目标,产出步骤列表或规范──工具:知识检索、文档──输出: yapılandırma planı──

**执行者（Executor）。**Her aşamada bir çalışma planı yapılır.

**批评者（Critic）。**Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılan çalışmaların sonuçları: Yapılanların sonuçları: Yapılanların sonuçları: Yapılanın Yapılanılanlar: Yapılanlar Yapılan çalışmaların sonuçları: Yapılanlar Yapılanlar Yapılanlar Yapılanlar Yapılan Yapılanılanlar Yapılan Yapılan Yapılanılanılan Yapılan Yapılan Yapılan İşler Yapılan İşler Yapılan İşler Yapılan İşler Yapılan İşler Yapılanlar Yapılan İşler Yapılan İşler Yapılanlar Yapılan İşler Yapılan İşler Yapılan İşler Yapılanlar Yapılan İşler Yapılanlar Yapılanlar Yapılanlar Yapılanlar Yapılan İşler Yapılanlar Yapılan İşler Yapılan İşler Yapılanlar Yapılanlar Yapılanlar Yapılanlar Yapılanlar Yapılanlar Yapılanlar Yapılanlar Yapılanlar Yapılanlar Yapılanlar Yapılanlar Yapılanlar Yapılanlar Yapılan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan Yandan

**验证者（Verifier）。**读取交付物,运行确定性检查──工具:测试运行器、类型检查器、模式校验器──输出:通过/失败及证据──

批評家主觀、有立场, genellikle LLM'ye dayanır;验证者客观、确定性, genellikle kodlara dayanır.

### MetaGPT'nin SOP 模式(MetaGPT'nin SOP örneği)

MetaGPT(arXiv:2308.00352)将软件工程 SOP 编码为角色提示词:

- **产品经理（Product Manager）**编写产品需求文档(PRD) 』
- **架构师（Architect）**产出系统设计──
- **项目经理（Project Manager）**- Çıkarım.
- **工程师（Engineer）**实现──
- **质量保证工程师（QA Engineer）**运行测试──

Her rolün sert bir giriş çıkış modeli vardır. Rol gösterisi, rol açıklaması. Rol* nedir?`Code = SOP(Team)`Bu ifade: kesin SOP LLM                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      

### ChatDev'in iletişim biçimi (ChatDev'in iletişimsel halüsinasyonu)

ChatDev 增加一个关键动作:执行者需要计划中未给出的具体细节时,先明确询问设计师再继续――; Bu, LLM'nin mantıklı bir şekilde yapım yapmasının başarısız olmasını önleyebilir.

实现方式:角色提示词包含需要未提供具体信息时,先按角色名称询问相关角色,再产出结果──

### 验证者为何最重要 (Neden doğrulayıcı en önemli)

Cemri 等人(MAST) 1642 defa çok zeki bir yapı tarafından gerçekleştirilmemiş başarısızlıkları takip edilmiştir. 21.3% verifikasyon eksikliği, yani sistem insan kontrollerinin cevaplarını teslim etmiştir.

PwC  rapor(2025 yıl CrewAI 部署), yapılandırma test döngüsünden sonra, doğruluk oranı %10'dan %70'e yükseldi.

### 批评者与验证者(Tevkedici vs. doğrulayıcı)

- Eleştirmenler, değerlendirme ile ilgili maddi değerlerin değerlendirilmesi ile ilgili olarak eleştiriler tarafından eleştirilmektedir.
- 验证人, teslimat üzerinde yürütülen belirlenme prosedürüdür.

两者都用──评论家发现验证者无法表达的品味问题;验证者发现只有运行时出现、评论家看不到的缺陷──

### 反模式(Anti-önüm)

Sistem her rol LLM'dir, her rolün çıkışı 我看没问题── bu tipik MAST故障模式── en az bir kodla değil LLM'nin kararını kabul eden/ başarısız olan bir tescilciyi artırmak──

### 框架映射(Kader haritası)

- **CrewAI**- ...`Agent(role, goal, backstory)`Bu, bir eğitim programı.
- **LangGraph**: Bölümler özel öneriler vardır, sınırları zorla yürütülür 流水線。
- **AutoGen**:GroupChat 中使用单词名称、面向特定角色的可谈话的代理──
- **OpenAI Agents SDK**: roller özel ajanlar arasında iletişim araçları

```figure
swarm-roles
```

## 动手实现(Build It)

`code/main.py`实现构建简单 Python 函数的 4 角色流水线:

- **规划者（Planner）**产出规范──
- **执行者（Executor）**Çıkışlı bir şey.
- **批评者（Critic）**模拟LLM, belirgin sorunları belirtmek
- **验证者（Verifier）**"Şah kutusu"`exec`) 中运行生成代码, test test用例检验──

Gösterim iki kez yürütülüyor: bir kez uygulayıcı doğru kod üretir, eleştirmen ve onaylayıcı geçer; bir kez de kural dışı kod üretir, eleştirmen kodun mantıklı görünmesini ve eksiklerini kaybeder, onaylayıcı testin başarısız olduğunu bulur.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

## 实际应用(Use It)

`outputs/skill-role-designer.md`接收任务,产出角色名单(3-5 个角色) 、 her rolün giriş çıkış modeli ve验证人检查──在将智能体接入框架前使用──

## 交付成果(Gemiş Yap)

检查清单:

- **至少一个确定性验证者。**绝不全部使用 LLM。
- **每个角色明确输入输出模式。**规划者回归规范而非散文;执行者读取该模式──
- **沟通式去幻觉。**Bilgi eksikliği sırasında, yürütücü, planlayıcıyı sormalıdır, kesinlikle yapmaz.
- **批评者/验证者顺序。**Önceden eleştirmenler, daha önce eleştirmenler, daha sonra eleştirmenler, daha sonra eleştirmenler, daha sonra eleştirmenler, daha sonra eleştirmenler, daha sonra eleştirmenler, daha sonra eleştirmenler, daha sonra eleştirmenler, daha sonra eleştirmenler, daha sonra eleştirmenler, daha sonra eleştirmenler, daha sonra eleştirmenler, daha sonra eleştirmenler, daha sonra eleştirmenler, daha sonra eleştirmenler, daha sonra eleştirmenler, daha sonra eleştirmenler, daha sonra eleştirmenler, daha sonra eleştirmenler, daha sonra eleştirmenler, daha sonra eleştirmenler, daha sonra eleştirmenler, daha sonra eleştirmenler, daha sonra eleştirmenler, daha sonra eleştirmenler, daha sonra eleştirmenler, daha sonra eleştirmenler, daha daha daha fazla eleştirmenler, daha daha daha daha daha iyi bir şekilde eleştirmenler.
- **循环预算。**批評家と執行者最多修改 2 轮,再升级交由人類──

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`, gözlemci nasıl eleştirmenlerin eksiklerini bulur.`return`Bir sonraki sayıdaki statik analiz kontrolü bir ek testici olarak.
2. 增加第五个角色需求分析员, kullanıcı isteklerini teslim edilebilir planlayıcı kurallarına dönüştürmek.
3. MetaGPT'yi okuyun 3. bölüm: Akıllı vücut (Agent) , list out its 5 个角色的输入输出模式──
4. 阅读 ChatDev 聊天链图(arXiv:2307.07924 图 3), iletişim biçiminde görselliklerin orijinal sınırsız döngüyü kırmalarını belirtmektedir.
5. PwC'nin 7 katı doğruluk oranı, test döngüsünden elde edilen kazançlardan oluşmaktadır.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 角色专门化（Role specialization） | “不同智能体，不同工作” | 为规划者/执行者/批评者/验证者调校不同系统提示词。 |
| SOP 模式（SOP pattern） | “编码的标准操作规程” | MetaGPT 思路：每个角色严格的输入输出模式把团队变成流水线。 |
| 沟通式去幻觉（Communicative dehallucination） | “先问，别编” | ChatDev 模式：缺细节时执行者问规划者，而非编造。 |
| 批评者（Critic） | “LLM 评审员” | 主观、有立场的评审者，发现品味问题，但可能被合理文字蒙蔽。 |
| 验证者（Verifier） | “确定性检查” | 基于代码判定通过/失败，如测试运行器、类型检查器、模式校验器，不会被蒙蔽。 |
| 验证缺口（Verification gap） | “没人检查” | 占 MAST 失败的 21.3%。交付答案时未运行本能发现缺陷的检查。 |
| 修改循环（Revision loop） | “批评者退回” | 批评者拒绝后，执行者根据反馈重跑，需要预算。 |
| 全 LLM 反模式（All-LLM anti-pattern） | “我看没问题” | 每个角色都是 LLM，没有确定性检查，是典型 MAST 故障。 |

## 延伸阅读(Daha Fazla Okumak)

- [Hong 等：MetaGPT，多智能体协作元编程（MetaGPT: Meta Programming for Multi-Agent Collaboration）](https://arxiv.org/abs/2308.00352):SOP 作为角色提示词的参考论文
- [Qian 等：软件开发沟通智能体（Communicative Agents for Software Development，ChatDev）](https://arxiv.org/abs/2307.07924)Çatın Çen + 沟通式去幻觉
- [Cemri 等：多智能体 LLM 系统为何失败（Why Do Multi-Agent LLM Systems Fail?）](https://arxiv.org/abs/2503.13657)MAST, %21,3'ü başarısızlıktan sorumlu.
- [CrewAI 文档：智能体角色（Agent roles）](https://docs.crewai.com/en/introduction):生产角色定义接口
