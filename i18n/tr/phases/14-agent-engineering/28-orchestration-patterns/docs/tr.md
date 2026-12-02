# 编排模式:监督者、群体与层式(Orkestrasyon Şablonları: Gözetmen, Swarm, Hierarşik)

> 2026 yılı çerçevesinde dört düzenleme modeli tekrar tekrar ortaya çıkıyor: denetçi ve çalışan, grup / nokta karşı nokta, seviye biçimi, tartışmalar.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 12（工作流模式），第 14 阶段 · 25（多智能体辩论）
**Time:** 约 60 分钟

## 学习目标(Eğitim hedefleri)

- Dört çeşit düzenleme modunu ve uygulanabilir koşullarını listedelim.
- 描述 2026年 LangChain's recommendations: Based tool调用监督, with监督者库的比较──
- Antropik'in  yapılandırılması  prensibi, ve nasıl bağlanır  seçim 
-  aynı yazı üzerine kurulmuş LLM, standart kitaplarını kullanarak dört farklı model gerçekleştirmek.

## 问题(Problem)

チーム往往未明的需求, önce çok zeki vücutları kullanmak için kullanılır.

## 概念(Konsep)

### 监督者与工作者 (Söyge ve işçi)

- Central route tarafından LLM görevleri uzman akıllı bedenlere dağıtacak.
- Kendi döngüsüne dönmeyi veya uzmanlara ulaşmayı veya sonlandırmayı kararlılıkla kabul eder.
- 专家之间不直接交流,所有路由都经过监督者──

Çevre:Langgraph `create_supervisor`、Antropik 编排器与工作者、CrewAI 层级流程(Hiyerarşik süreç)

**2026 年 LangChain 建议：**通过直接工具调用实现监督,而不是使用 `create_supervisor`Bu daha net bir üst aşağı yazılı kontrol sağlar, her uzmanın ne görmesini karar vermesi gerekir.

### 群体 / 点对点(Swarm / peer-to-peer)

- 智能体 共有工具 接口 直接交接──
- - Hayır.
- Gözcülerin sayısı daha az olduğu için geç kalıyor.
- Daha zor analiz, çünkü tek bir kontrol noktası yok.

Çevreye Çekilmek için:LangGraph 群体拓,OpenAI Ajanlar SDK 交接(当所有智能体都可交给其他所有智能体时)

### 层级式 (Hiyerarşik)

- 监督者管理子监督者,子监督者管理工作者。
- LangGraph'de Nested Çizgilik için, CrewAI'de Nested Teams için gerçekleştirilmiştir.
- Çok sayıda akıllı vücuda yayılabilir, maliyetleri ise karmaşıklık ve yükümlülüktür.

需要它的条件:单个监督者的上下文预算不能容纳所有专家的描述──

### 辩论(Debate)

- Ve bunu yaparak, bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir bir de bir de bir de bir de bir de bir de bir de bir bir de bir de bir de bir de bir de bir bir de bir de bir de bir bir de bir de bir de bir de bir bir de bir bir de bir de bir de bir de bir de bir de bir de bir bir bir de bir de bir de bir de bir de bir de bir bir de bir de bir de bir de bir de bir de bir de bir de bir de bir bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de
- 严格说更接近验证而不是编排,但框架中会将其列为拓选择.

### Özerk ekipler vs. belirleyici akışlar)

CrewAI iki farklı görevliyi resmi olarak ayırt edecek:

- **Flow**Bu, bir üretim başlangıcı olarak önerilen bir olayın otomatikleştirilmesine neden olur.
- **Crew**: Role's kendiliğinden işbirliği üzerine

Bu, yukarıdaki dört modelden bağımsızdır, ancak genişliğe göre görüntülenebilir: Akış genellikle bir denetçi veya bir seviye biçimiyle kullanılır; Ekip genellikle LLM 路由器ı ile bir denetçi kullanır.

### Antropik 的建议(Antropik'in rehberliği)

LLM alanında başarı elde etmek, en karmaşık sistemleri oluşturmakla değil, kendi ihtiyaçlarına uygun bir sistem oluşturmakla ilgilidir.

决策顺序:

1. 单个智能体 + 工作流模式 (BİZİNİNİZ)
2. 监督者与工作者:  2 位专家时。
3. 群体: 延迟比推理过程清晰度更重要时──
4. 层级式: sadece gözlemci üzerinde aşağıdaki bütçe eksikliği sırasında
5. Devam: Precision rate is more important than cost

### 模式的失效点(Bu kalıp yanlış gittiğinde)

- **拓扑优先思维（Topology-first thinking）。**Daha önce neyi çözmek istediğini henüz belirlemediğimiz için, daha fazla akıllı kişiye ihtiyacımız olduğunu söylemeye başlayın.
- **群体中的往返交接（Bouncing handoffs in swarm）。**A -> B -> A -> B。应使用跳数计计器。
- **虚假层级（Fake hierarchy）。**Sadece iki gerçek takım var, ama bu üç katlı bir kurum.

```figure
orchestration-pattern
```

## 动手实现(Build It)

`code/main.py`Yazılara dayalı LLM, standart kitaplarını kullanarak dört farklı modülün gerçekleşmesini sağlar:

- `Supervisor`:中央路由器。
- `Swarm`Dönüşüm: doğrudan iletişim yoluyla gerçekleşme nokta karşı nokta işbirliği.
- `Hierarchical`:监督者监督者──
- `Debate`Şirketin başkanı:并行提议者加批评──

Her türlü işlem aynı üç amaçlı görev: geri ödeme, eksiklik, satış.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出:逐模式追踪与操作数──监督者最清晰,群体最短,层级式最深,辩论最昂贵──

## 实际应用(Use It)

- **LangGraph**: için;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;;
- **OpenAI Agents SDK**:                                                                                                                                                                                                                                                               
- **CrewAI Flow**: üretimdeki belirlenme süreci için kullanılır
- **自定义实现（Custom）**• tartışmaya veya kesin kontrol gerektirir.

## 交付成果(Gemiş Yap)

`outputs/skill-orchestration-picker.md`選択方法拓并实现它──

## 练习(Eğitimler)

1. 移除路由器,将监督者与工作者转换为群体──何会出问题?
2. Bir kaç kez reddettiğini anlayabilir mi?
3. 12 uzman alanında iki katlı sistem inşa edilmesi için.
4. Üretim çalışma yükü üzerinde dört modülün analiz edilmesi. Her biri gecikme, maliyet, doğruluk oranları, ayarlanabilirlik göstergesi üzerinde hangi yöntemi kazanır?
5. 阅读Antropic构建有效智能体(Constructing Effective Agents)  Her üretim süreci dört modden biriye yerleştirilir.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 监督者与工作者（Supervisor-worker） | “路由器 + 专家” | 中央 LLM 分派给专家；专家互不交流 |
| 群体（Swarm） | “点对点” | 通过共享工具直接交接，没有中央路由器 |
| 层级式（Hierarchical） | “监督者的监督者” | 为大量智能体构建嵌套子图 |
| 辩论（Debate） | “提议者 + 批评” | 并行提议者、交叉批评（第 25 课） |
| 基于工具调用的监督（Tool-call-based supervision） | “不用库的监督者” | 通过直接工具调用实现监督者，控制上下文 |
| Crew | “自主团队” | CrewAI 基于角色的协作模式 |
| Flow | “确定性工作流” | CrewAI 事件驱动的生产模式 |

## 延伸阅读(Daha Fazla Okumak)

- [Anthropic《构建有效的智能体》（Building Effective Agents）](https://www.anthropic.com/research/building-effective-agents)Beş mod: Akıllı vücut ve çalışma akımı
- [LangGraph 概览](https://docs.langchain.com/oss/python/langgraph/overview):监督者、群体、层级式
- [CrewAI 文档](https://docs.crewai.com/en/introduction)- Çekim ve akış
- [Du 等，心智社会（Society of Minds，arXiv:2305.14325）](https://arxiv.org/abs/2305.14325):辩论模式
