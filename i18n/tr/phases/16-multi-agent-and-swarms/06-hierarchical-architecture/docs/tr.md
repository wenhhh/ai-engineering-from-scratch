# 层级架构及其故障模式 (Hiyerarşik mimarlık ve başarısızlık modusu)

> 层级结构 (hierarşik)就是嵌套的监督者:管理智能体下设子管理者,再下设工作者──CrewAI `Process.hierarchical`Yapılan bir çalışma:`manager_llm`动态委派任务并验证输出──LangGraph 对应形式为 `create_supervisor(create_supervisor(...))`◊ İşler gerçekten organizasyon yapısını gösterdiğinde, bu model doğal olarak ortaya çıkar. Ancak yönetim döngüsüne en kolay düşer: yönetim akıllı vücut yanlış dağıtım çalışmaları, yanlış anlaşılması ve düşük düzeyde çıkışlar veya anlaşılmadığı bir şekilde.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 05 监督者模式（Supervisor Pattern）
**Time:** ~60 分钟

## 问题(Sorun)

Anlamak için, doğal olarak sorular sorulur:  Eğer işçi kendisi de                                                                                                                                                                                                                                                      

Sorun şu ki, LLM yöneticisi insan yöneticisiyle eşit değildir. İnsanın altındaki bireylere karşı neyin sabit bir önceden farkındadır.

## 概念(Könce)

### 结构(Şekil)

```
                 管理者
                 ┌─────┐
                 └──┬──┘
           ┌────────┴────────┐
           ▼                 ▼
       子管理者 A        子管理者 B
       ┌─────┐           ┌─────┐
       └──┬──┘           └──┬──┘
         ┌┴──┬──┐          ┌┴──┐
         ▼   ▼  ▼          ▼   ▼
       W1  W2  W3         W4  W5
```

Her iç noktayı planlama, görev ve bütünleşme sorumlusu olarak sadece bir noktayı gerçekleştirmekle görevlendirilir.

### 适用优势(Yıldızlar parlıyor)

- **明确的组织映射。**Eğer gerçek görevler bölümlere göre ayrılırsa, 法务评审文档,财务评审文档,工程评审文档,再汇总给高管), seviye ilişkisi çok açık bir şekilde görülür.
- **局部汇总（Local summarization）。**Her bir yöneticinin önce tüm ekip çıkışı, sonra üst düzey yöneticilere teslim edilmesi görülür.

### 失效之处 (Kırık olduğu yer)

2026 yıl复盘反复发现三种故障模式:

1. **任务分配错误（Task assignment error）。**Yöneticiler, hedefleri okuduklarında, bir çözümleme programı oluşturarak, görevleri yanlış yöneticilere bırakırlar.
2. **输出误解（Output misinterpretation）。**Sonraki yazı: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler: "Sözler" "Sözler" "Sözler" "Sözler" "Sözler" "Sözler" "Sözler" "Sözler" "Sözler" "Sözler" "Sözler" "Sözler" "Sözler" "Sözler" "Sözler" "Sözler" "Sözler" "Sözler" "Sözler" "S" "S" "S" "S" "S" "S" "S" "S" "S" "S" "S" "S" "S" "S" "S" "S" "S" "S" "S" "S" "S" "S" "S" "S" "S" "S" "S" "S" "S" "S" "S" "S" "S" " " " "S" " " " "S" " " " " " "S" " " " " "S"" " " " " "S" """"" "" "" " "" "" "" " " " "" "" "" "" "" "" "" " " " " "" "" "" "" ""
3. **共识循环（Consensus loops）。**两个子管理者意见不一;顶层要求协调;它们重新向下委派;工作者重跑;子管理者回归有稍有不同的答案;如此循环──CrewAI 的 `Process.hierarchical`Sınıfın sınırlandırılması için adım sayısını kullanmak, ancak sınır kendiliğinden de süper parametre haline geldi.

### Çözümsel soru)

串行 (線性流水線) 還是层级:任务真的有独立子团队,还是一个伪装成树的线性流程?

### 角色框架实现 (Role Framework uygulaması)

CrewAI'nin `Process.hierarchical`Bu nedenle, bu konuda bir daha bilgi edinmek için bir çalışma yapın.

- Top seviye görevleri,
- Görevleri ekibe ayırmak,
- 评估团队输出,
- İtiraf etmeyi veya yeniden görevlendirmeyi kararlılıkla kabul etmemek.

文档:https://docs.crewai.com/en/introduction（在核心概念Temel Kavrayışlar 下查找层级流程 Hierarşik süreç)

### 图框架实现 (Grafik çerçevesinin uygulanması)

LangGraph kullanın `create_supervisor`调用──内层监督者拥有自己的图,外层把内层图视为不透明节点──调试时比CrewAI更清晰,因为可以分别单步检查每张图;但更难表达树结构的动态重塑──

Referans:https://reference.langchain.com/python/langgraph-supervisor。

```figure
swarm-hierarchy-token
```

## 动手实现(Build It)

`code/main.py`3 katlı bir yapı:

- Üst düzey yöneticiler: 工程和法务分支 olarak görevleri ayırmak,
- 工程子管理者: 拆为前端和后端工作者,
- 法务子管理者:一个工作者。

演示对比正常路径 (normal yollarla)**扰动路径（Perturbed path）**Top Level Breakdown Time will 法务误标为财务,观察错级联传播──子管理者忠实执行财务工作, top level综合器报告财务发现,原来的法务问题无人回答──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出并排 展示 两条路中提出了什么要求与交付了什么──

## 实际应用(Use It)

`outputs/skill-hierarchy-fitness.md`评估给定任务应使用层级、串行还是平监督者──输入: görev açıklaması、组织结构、协调预算──输出:模式建议及需要防范的具体故障模式──输入: görev açıklaması、组织结构、协调预算──输出:模式建议及需要防范的具体故障模式──

## 交付成果(Gemiş Yap)

交付层级模式时:

- **树深度上限设为 2。**Üç katılık, çoğu hataların gözlemleyici alanlardan uzaklaşmasına izin verir.
- **明确协调预算。**Settings top-level administrator, genellikle 2 olarak, son karar vermeden önce en büyük sıra sayısını yapmalıdır.
- **每次综合保留来源（Provenance）。**Her düğümün özetinin, üretilen yaprak düğümünün çıkışını alıntılamalıdır.
- **分解漂移告警。**Her adım kayıt yöneticisi çözülmüş sonuç, kullanıcı sorguları ile karşılaştırı­

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`, normal ve rahatsız edici yollarla karşılaştırıldığında. Birkaç kat yöneticiden geçerek, üst kat çıkışlar tamamen kullanıcılardan uzaklaşır mı?
2. 增加第三层(顶层 → 子层 → 子子层 → 工作者) ・・・ ölçüm derinliği arttıkça, rahatsızlıklı yolların kendiliğinden düzeltilmesi ve tamamen uzaklaşmanın gerçekleşme sıklığı──
3. Bu nedenle, bu konuyla ilgili olarak, yöneticilerin nasıl tepki vermesi gerekir?
4. 阅读 CrewAI's `Process.hierarchical`文档,指出一一具体防护机制 (步数限制,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者,管理者, etc.).
5. LangGraph  监督者 ve CrewAI 级模式ı karşılaştırın. Hangi tür daha düşük maliyetli kontrol koordinasyon döngüsü olabilir?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 层级结构（Hierarchical） | “组织结构图模式” | 监督者之上还有监督者，只有叶节点执行工作。 |
| 管理者 LLM（Manager LLM） | “老板” | 在内部节点负责分解、分配和验证的 LLM。 |
| 分解漂移（Decomposition drift） | “老板偏离了主题” | 顶层管理者的拆分不再覆盖原始问题。 |
| 协调循环（Reconciliation loop） | “无休止开会” | 子管理者有分歧，顶层重新委派，工作者重跑，循环到预算耗尽。 |
| 深度 2 上限（Depth-2 ceiling） | “别超过 2 层” | 经验防护机制：3 层及以上会摧毁可观测性。 |
| 金丝雀问题（Canary question） | “每层都有真实基准” | 始终原样接收原始查询、用于检测漂移的工作者。 |
| 来源链（Provenance chain） | “谁说了什么” | 从每次综合追溯到生成它的叶节点输出。 |

## 延伸阅读(Daha Fazla Okumak)

- [CrewAI 简介：Process.hierarchical（CrewAI introduction）](https://docs.crewai.com/en/introduction)Üretim:带管理者 LLM'ın öğretim sınıfı modeli
- [LangGraph 监督者参考（LangGraph supervisor reference）](https://reference.langchain.com/python/langgraph-supervisor):  `create_supervisor`嵌套监督者
- [Anthropic 工程：Research 系统（Research system）](https://www.anthropic.com/engineering/multi-agent-research-system)Antropik neden niyetli seçim 平監督者而非層級模式
- [Cemri 等：多智能体 LLM 系统为何失败（Why Do Multi-Agent LLM Systems Fail?）](https://arxiv.org/abs/2503.13657)MAST 分类法; koordin故障 bölüm记录了分解漂移
