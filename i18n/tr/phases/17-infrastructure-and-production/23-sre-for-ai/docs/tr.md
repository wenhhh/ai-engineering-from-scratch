# AI'nın Standartı Güvenilirlik İnşa:多智能体事件响应、运行手册与预测检测(AI için SRE  Çoklu ajanlar olay tepkisi, Runbooks, Tahmin Alım)

> AI SRE RAG üzerinden 让 LLM以基础设施数据 (日志、运行手册、服务拓) 基于,自动处理调查、文档记录和协调阶段――2026 yılına ait yapı biçimi çok zeki bir organizmanın düzenlemesi:日志、标志、运行手册 gibi özel zeki bir organizmanın zeki bir organizmanın koordinasyonunu denetlemesidir.AI 提出假设和查询,人工批准的判断的决策――Datadog Bits AI 和 Azure SRE Agent API 运行手册 de,托管产品交付――已有演化:NeuBird Hawkeye 采用抗衡评对分析的方法),让两种模型有相同的分析事件;一致的信心,一致的不确定性; 提醒的存在的不确定性; 提醒的存在的存在存在的不确定性; 提醒的存在团队员的研究后继续保留自动审核; 审慎的要求: 审慎的启动, 严谨的规范, 审核的要求; 严格的要求; 严格的要求; 严格的要求; 严格的要求; 严格要求; 严格要求; 严格要求; 严格要求; 严格要求; 严格要求; 严格要求; 严格要求; 严格要求; 严格要求; 严格要求; 严格要求; 严格要求; 严格要求; 要求; 严格要求; 要求; 严格要求; 要求; 严格要求; 要求; 要求; 要求; 要求; 要求; 要求;

**Type:** Learn
**Languages:** Python, TypeScript（标准库，简化的多智能体事件初步诊断模拟器）
**Prerequisites:** 阶段 17 · 13（可观测性），阶段 17 · 24（混沌工程）
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- 绘制多智能体 AI SRE 架构:监督智能体、日志/指标/运行手册专用智能体,以及人工审批门禁──
- 解释为什么自动修复应局限于重启 Pod、恢复部署而不是广泛重建服务架构──
- NeuBird Hawkeye'nin karşı karşı karşı değerlendirme modülünü belirtti: iki model uyumlu olarak güven artırdı, uyumsuz olarak yükseltme işlemini yaptı.
- 引用 MIT 提前检测 89%故障的结果,并说明运维约束: no后续行动的预测只是仪表盘──

## 问题(Problem)

值班工程师凌晨3点收到警报:结账服务错误率高──他查看 Datadog、Loki、三份运行手册和部署日志──30分后,才发现根因是KV 缓存激增导致VLLM内存不足(OOM)──重启 Pod 后,错误消失──

2026 yılında, araştırmanın ön 20 dakikası otomatikleştirilebilir. Servis düzenleme günlüğüne göre, bir RAG ile birlikte bir araçla yapılabilir.

完全自主修复是另一个问题──重启 Pod:安全──扩大 GPU 池:策略允许时安全──重新设计服务架构:绝对不行──关键是明确划出狭窄的权限边界──

## 概念(Konsep)

### 多智能体架构(Büyük ajan mimarisi)

```
             事件
              │
              ▼
          监督智能体
         /    |    \
        ▼     ▼     ▼
   日志智能体 指标智能体 运行手册智能体
        │     │     │
        └─────┴─────┘
              │
              ▼
          假设与证据
              │
              ▼
           人工审批
              │
              ▼
        行动（有限集合）
```

监督智能体将事件拆为子查询――专用智能体可访问日志搜索、PromQL、文档检索等工具――监督智能体综合结果,将假设和证据呈现给人工――人工批准或调整调查方向――

### Öz动修复范围(Auto-remediation kapsamı)

**安全的有限操作**: Pod yeniden başlatı­ ̊ yeniden başlatı­ ̊ belirlenmiş deplo­ mentı yeniden başlatı­ ̊ ön onay çerçevesinde genişletilmiş kaynak kümesini yeniden başlatı­ ̊ ön onaylı fonksiyon açı­ ̆ ̊ ̊

**不安全的广泛操作**: değiştirir servis genişliği, değiştirir kaynak sınırlamaları, yeni kodlar dağıtmak, değiştirir IAM, değiştirir veri tabanı,

宣告设置后就不用管的说法夸大能力── AI SRE olgunlaştıkça, güvenlik operasyon koleksiyonu genişleyecek, ancak sınırlar gerçekten var──

### "Düşmanlık değerlendirme,NewBird Hawkeye"

İki model bağımsız analiz aynı olayı yapar. Eğer kökler aynı kararlar nedeniyle, inanç daha yüksek; eğer uyumsuzsa, aynı zamanda iki tür varsayım gösterir. Bu model basit, ancak gerçekçi bir şekilde gerçekleşiyor.

### 运维记忆 (Hızlı hafıza)

チーム流動会不易察觉的情况下弱化传统SRE, çünkü deneyimli bilgi ve personel ayrılıyor. AI SRE, her yeni olayın gerçekleşmesiyle birlikte, her yeni olayın gerçekleşmesiyle birlikte, yeni mühendislerin katılımı ile birlikte, AI'nin tam bir tarihi var.

### 事前事件预测(Hadiseden önceki tahmin)

MIT 2025 yıl araştırması: E ges ges ges gesögi 、GPU 温度、API  错误模式 eğitimi LLM, test set üzerinde提前 1015 分钟预测 89% 故障──

现实检查:没有行动的预测只是仪表盘――运维问题是预测到故障后,我们做什么?提前排空流量、调用值班人员,还是自动扩容?

### 2026 yılının ürünleri (Produktlar 2026)

- **Datadog Bits AI**:Datadog 內托管 SRE 助手。
- **Azure SRE Agent**Azur Asıl Hayat
- **NeuBird Hawkeye**:对抗式评估与运维记忆──
- **PagerDuty AIOps**İlk teşhis ve tekrar teşhis
- **Incident.io Autopilot**Evrenin yönetimi ve koordinasyonu

### 运行手册即代码(Kodu olarak çalıştırma kitapları)

运行手册正从 Confluence 页面演进为版本化 Markdown, symptom,假设,验证,行动等结构化章节── 结构化运行手册能改善RAG 检索── herhangi bir AI SRE 推进都应先将非结构化运行手册改为结构化形式──

### 应记住的数字(Hatırlamalısın numaralar)

- MIT 提前检测:89% 的故障,提前 1015 分钟──
- Çoğu akıllı vücut ilk teşhis:监督智能体 + 日志/指标/运行手册 Akıllı vücut + 人工。
- Güvenli Otomatik Dönüşüm: Pod yeniden başlatılsın, yeniden başlatılsın, sınırda genişletilsin.
- karşılaştırma: iki model bağımsız analiz, uyumluluk güven artırdı.

```figure
i4-incident-agents
```

## 动手使用(Yap)

`code/main.py`模拟多智能体初步诊断:日志智能体发现错误,指标智能体发现 CPU 激增,运行手册智能体匹配已知问题──监督智能体对假设排序──

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-ai-sre-plan.md`Şimdiki sınıf düzenlemesine, olay sayısına ve takım olgunluğuna göre, AI SRE  geliştirme programını tasarladı.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`                                                                                                                                                                                                                                                              
2. Bu nedenle, hizmetinizi tanımlamak için, üç farklı güvenlik düzenlemesi yapın.
3. 编写结构化运行手册模板,包含章节、必填字段和验证命令──
4. Senin stratejinin nedir: işçi çağırmak mı, yoksa ikisini de mi?
5. 论证三人团队 2026 yılında AI SRE'yi kullanmalı, hala beklemeli.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| AI SRE | “值班智能体” | 由 LLM 支持的事件调查与协调 |
| 监督智能体（Supervisor agent） | “编排器” | 将事件拆为子查询的顶层智能体 |
| 专用智能体（Specialized agent） | “领域智能体” | 可访问日志、指标、运行手册工具的子智能体 |
| 自动修复（Auto-remediation） | “AI 来修” | 有限的预批准动作，不是广泛重构架构 |
| 运维记忆（Operational memory） | “向量化运行手册” | 向量数据库中的复盘与运行手册，供 RAG 使用 |
| 对抗式评估（Adversarial eval） | “双模型检查” | 独立分析，一致则提高置信度 |
| NeuBird Hawkeye | “对抗式的那个” | 采用对抗式评估与记忆模式的产品 |
| Bits AI | “Datadog 的 SRE 智能体” | Datadog 托管的 AI SRE |
| 事前事件预测（Pre-incident prediction） | “提前检测” | 提前 10–15 分钟预测故障 |

## 延伸阅读(Daha Fazla Okumak)

- [incident.io：2026 年 AI SRE 完整指南](https://incident.io/blog/what-is-ai-sre-complete-guide-2026)
- [InfoQ：以人为中心的 SRE AI](https://www.infoq.com/news/2026/01/opsworker-ai-sre/)
- [DZone：2026 年 SRE 中的 AI](https://dzone.com/articles/ai-in-sre-whats-actually-coming-in-2026)
- [Datadog Bits AI 产品页](https://www.datadoghq.com/product/bits-ai/)
- [NeuBird Hawkeye 产品页](https://www.neubird.ai/)
- [awesome-ai-sre 资源列表](https://github.com/agamm/awesome-ai-sre)
