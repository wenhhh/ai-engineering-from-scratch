# LLM 生产环境的混沌工程 (LLM Üretimi için Kaos Mühendisliği)

> 2026 yılına kadar, LLM 混沌工程 bağımsız bir uygulama haline geldi. İstehsalda çalıştırılmaya çalışmadan önce, net bir SLI/SLO、链路、指标/日志可观测性、自动回滚、运行手册和值班机制── yapı dört düzene sahiptir: kontrol düzene, deney düzenleyicisi)  hedef düzene, hizmet 基础设施、数据存储)  güvenlik düzene,                                                                                                                                                                                                           

**Type:** Learn
**Languages:** Python, TypeScript（标准库，简化的混沌实验运行器）
**Prerequisites:** 阶段 17 · 23（AI 的 SRE），阶段 17 · 13（可观测性）
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- 列出五条混沌工程前提:SLI/SLO、可观测性、回滚、运行手册、值班,并解释为什么缺少任何一项都破坏实践──
- Kontrol, hedef, güvenlik, gözlemleyici dört düzlem çizmek ve SLO'nun karşıya dönme yollarına dönmek.
- 列出五种 LLM 特有实验:内存过载、网络故障、提供商中断、形提示词、KV 驱逐风暴──
- 根据技术,在 Harness、LitmusChaos、Chaos Mesh 中选择工具──

## 问题(Problem)

传统服务的混沌测试已经成熟了,LLM 服务却增加了新的失效模式──含异常字符的4K 词元提示词可能让分词器停滞12秒──上游提供商返回429网关重试,重试重试大发并发使服务 OOM──突发负载下 KV 缓存驱逐风暴可能引发重复预填级联,耗尽计算能力──

Bu sorunlar birim testinde ortaya çıkmaz. Kaos İncelasyonu, kullanıcıların karşılaşmadan önce sorunları bulmanızı sağlar.

## 概念(Konsep)

### Ön提条件(Könüllü şartlar)

缺少以下条件时, üretim ve trafik kaos deneyimi yapmayın:

1. **SLI/SLO**: Definit servis sınıfı gösterge ve hedef
2. **可观测性（observability）**Çanaklar: 链路、标标、日志 已连接仪表盘──
3. **自动回滚（automated rollback）**: aşama 17 · 20 的策略开关回滚──
4. **运行手册（runbooks）**: yapılandırma,参见阶段 17 · 23。
5. **值班（on-call）**Birisi cevap vermeye hazır.

Kaos deneyimi gerçek bir olay haline gelebilir.

### 4 düzlem + geri bildirim)

**控制平面（control plane）**:实验调度器,如Litmus 工作流、Chaos Mesh 调度、Harness UI。

**目标平面（target plane）**: servis、Pod、节点、 yük dengeleyici、 veri depolaması¬

**安全平面（safety plane）**Çözüm: acil durdurma, kapıyı kapatma, etki alanı sınırlaması, yanlış bütçe sınırlaması

**可观测性平面（observability plane）**关联, kaos ve doğal hastalıkları ayırt etmek için kullanılır

**反馈环路（feedback loop）**: SLO 调整、运行手册更新和代码修复── için kullanılacak.

### 护不可缺少(Gardrails zorunludur)

- **消耗速率告警（burn-rate alert）**Günlük yanlış bütçe tüketimi, beklenenin 2 katını aşarken, deneyleri durdurur.
- **抑制窗口（suppression windows）**: deney sırasında, sessizliğin etkisi alanındaki deney dışı haber polisleri
- **trace-ID 关联（trace-ID correlation）**Tüm deneyler yanlış bir etiket taşımaktadır.

### 五种 LLM 特有实验 (Biş LLM özel deney)

1. **内存过载（memory overload）**Şiddetli bir yük yükleme veya çökme.

2. **网络故障（network failure）**SLA'nın girişini ve çıkışını gözlemlemek için, aşama 17 · 19

3. **提供商中断模拟（provider outage simulation）**:让 OpenAI 100% 返回 429──观察路由是否故障转移到人类学,参见阶段 17 · 16、19──

4. **畸形提示词（malformed prompt）**:: 注入使分词器停滞的载荷,例如深层嵌套 Unicode、超大 UTF-8 码点──观察单个请求是否卡住一个工作进程──

5. **KV 驱逐风暴（KV eviction storm）**Bu nedenle, bu durumun bir sonraki döneminde, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir süre sonra, bir sürececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececece

### 节奏(Kalan)

- **每周**Bu nedenle, bu ürünlerin üretimi %5 oranında gerçekleşebilir.
- **每月**Bu nedenle, bir grup grup olarak, bir grup grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak, bir grup olarak,
- **每季度**:跨团队性审计,更新依赖图──

### 工具(Yöntem)

- **Harness Chaos Engineering**: Ticaret ürünleri,AI 生成实验建议、缩小影响范围、集成 MCP 工具──
- **LitmusChaos**:CNCF 毕业项目, Kubernetes'e dayalı 工作流。
- **Chaos Mesh**:CNCF 沙箱项目, Kubernetes 原生 CRD 风格──
- **Gremlin**: Ticaret ürünleri, geniş çapta desteklenmektedir.
- **AWS FIS**- Ne ?**Azure Chaos Studio**:托管云产品──

### Küçük başlıyor)

Birinci deney: Stabilbil flux altında bir çözümü kopyası Pod'u bitirmek, yeniden yolculuk ve kurtarma gözlemlemek. Eğer etkin ve güvenli görünüyorsa, tekrar ağ kaosuna doğru ilerlemek.

İlk LLM Özel deney: Bir sağlayıcının 5 dakika devam etmesini sağlamak 429, gözlemleme geri dönüşü görmesi. Çoğu ekip kendi geri dönüşlerini yeterli şekilde test edilmemiş bulur.

### 应记住的数字(Hatırlamalısın numaralar)

- Dört düzlem: kontrol, hedef, güvenlik, gözlem.
- İsteğe bağlılık oranı: Beklenen günlük bütçe tüketiminin iki katı.
- 节奏: Her hafta, her ay, her ay, her ay, her ay, her ay.
- 五种 LLM 实验:内存、网络、提供商、形提示词、KV 风暴──

```figure
i4-chaos-guard
```

## 动手使用(Yap)

`code/main.py`模拟三带安全平面门禁的混沌实验, hangi deneylerin tüketim hızını durdurmasına neden olacağını rapor etmek

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-chaos-plan.md`                                                                                                                                                                                                                                                              

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`Hangi deney tüketim hızını etkilemektedir, neden?
2. RAG servis tasarımına göre, vLLM'de başarının standartları bulunmaktadır.
3. 消耗 hızı bildirisi polis deneyi durdurdu. Kaos deneyinden kaynaklanan doğal bir hata mı olduğunu nasıl belirleyebiliriz?
4. 论证混沌 in production run, or only in pre-release run.
5. 列出三种通用网络混沌无法复制的LLM特有失效模式──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| SLI / SLO | “服务目标” | 指标与目标，必备前提 |
| 影响范围（Blast radius） | “范围” | 受实验影响的服务或用户集合 |
| 消耗速率告警（Burn-rate alert） | “预算门禁” | 错误预算消耗速率超过预期 2 倍时触发 |
| 演练日（Game day） | “月度演练” | 计划内跨团队混沌演习 |
| LitmusChaos | “CNCF 工作流” | CNCF 毕业的 Kubernetes 混沌工具 |
| Chaos Mesh | “CNCF CRD” | CNCF 沙箱中的 Kubernetes 原生混沌工具 |
| Harness CE | “商业 AI 辅助” | 提供 AI 建议的 Harness 混沌产品 |
| 畸形提示词（Malformed prompt） | “分词器炸弹” | 导致分词停滞的输入 |
| KV 驱逐风暴（KV eviction storm） | “抢占级联” | 大规模驱逐引发重复预填充 |

## 延伸阅读(Daha Fazla Okumak)

- [DevSecOps School：2026 年混沌工程指南](https://devsecopsschool.com/blog/chaos-engineering/)
- [Ankush Sharma：大语言模型可观测性（Observability for Large Language Models，Apress，2026）](https://link.springer.com/book/10.1007/979-8-8688-2827-0)
- [LitmusChaos（CNCF）项目](https://litmuschaos.io/)
- [Chaos Mesh（CNCF）项目](https://chaos-mesh.org/)
- [Harness Chaos Engineering 产品页](https://www.harness.io/products/chaos-engineering)
- [AWS FIS 产品页](https://aws.amazon.com/fis/)
