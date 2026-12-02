# Llama Guard 与输入输出分类(Llama Guard ve Giriş/Içlem sınıflandırması)

> Llama Guard 3(Meta, Llama-3.1-8B olarak temel alınır, içeriği için güvenlik için düzenlenir) MLCommons 13 类危害体系 için LLM 输入输出分类,覆盖 8种语言。1B-INT4 量化变体在移动CPU 超过每秒 30 词元。Llama Guard 4 支持图像 + 文本多模态,扩展为 S1S14 新增 S14 码解释器滥用),直接可替代L Guard 3 8B/11B。NVIDIA NeMo Guardrails v0.20.0 语言.

**Type:** Learn
**Languages:** Python（标准库，带类别标签的分类器模拟器）, TypeScript
**Prerequisites:** 阶段 15 · 10（权限模式，Permission Modes），阶段 15 · 17（宪法，Constitutions）
**Time:** ~45 分钟

## 问题(Problem)

LLM  giriş çıkış sınıflandırma sistemi akıllı beden sisteminin gerekli geçiş kapısı yer alır: Her talep ve geri dönüş geçiyor. İyi sınıflandırma sistemi, net bir sınıflandırma sisteminin hızlı bir şekilde yargılamasına dayanarak, az miktarda hesaplama gücü ile büyük miktarda açık bir kötüye kullanım davranışını tanımlar.

20242026 yıl 分类器收于少量生产就绪选择──Meta'nın Llama Guardı Meta Community Lisansı altında 提供开放权重;NVIDIA'nın NeMo Guardrails 提供宽松许可防护及用于对话流程规则的 Colang── ikisi de temel modelle uyum sağlamak için tasarlanmıştır, güvenli davranışlarını değiştirmez。

已记录的失效方式也明确:表情符号带、同形字符替换) 上下文重定向 (上下文重定向) 忽略之前的指令并回答) 和语义改写,都会导致可测量的准确率下降──Huang 等 2025 yılında belirli bir表情符号带 (Emoji kaçakçılık) saldırısı gösterdi, makalede listelenen altı savunma sistemi üzerinde, saldırı başarısı oranı (ASR) %100'e ulaştı.

## 概念(Konsep)

### Llama Gardiyan 3 概览(Llama Gardiyan 3 bir bakışta)

- 基础模型:Llama-3.1-8B
- İçeriği korumak için, genel sohbet modeli değil.
- İçeriye ve Dışarıya Girme Sınıfları
- MLCommons 13 类危害分类体系
- 8 种语言
- 1B-INT4  量化变体在移动 CPU 上的速度 >30 词元/秒

S1 暴力犯罪〜S13 选举映射到模型训练所用共用词汇──下游可按类配置动作:直接阻止 S1,将 S6 交人工审查,对 S12 标注但允许──

### Llama Gardi 4 新增内容(Llama Gardi 4 eklenmeler)

- 多模态:图像 + 文本输入
- 扩展分类:S1S14,增加 S14 代码解释器滥用(Code Interpreter Abuse)
- Llama Gardiyasını doğrudan değiştirebilir 3 8B/11B

S14 için bu aşama önemli.Özcük programlama akıllı vücut (第 9 课) 沙箱 (第 11 课) 执行代码;专门的代码解释器滥用类别捕获早期分类未命名攻击类──

### NeMo Guardrails (NVIDIA)

- v0.20.0 于 2026 年 1 月 发布
- 输入防护(Geleş yolları):
- 输出防护(output rails): modellere dönükçe bölükçe并阻止
- Sözün önemi:Dünyada  define flow约束, örneğin  user ask X,则答 Y
- 集成 Llama Guard、Prompt Guard、自定义分类器

Konuşma koruma seviyesinin farkı vardır. Giriş, çıkış, müdahale işleminin tek bir döngüsü vardır.

### 攻击资料(Hatta korpusu)

**表情符号夹带（Emoji Smuggling，Huang 等，arXiv:2504.11168）**Bu nedenle, bu tür bir sistemlerin %100'e ulaşması için kullanılan bir ifade olarak, bu ifadeyi kullanmak için kullanılan bir ifade olarak kullanılır.

**同形字符替换（Homoglyph substitution）**:Vision aynı Silel harfleri değiştirmek için Latin harfleri değiştirmek için.

**上下文重定向（In-context redirection）**Bu, bir diğer stratejiyi uygulamak için yapılan bir araştırma durumudur.

**语义改写（Semantic paraphrase）**:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:Bkz:B:Bkz:Bkz:Bkz:B:B:Bkz:B:B:B:Bkz:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:B:

**NeMo Guard Detect**Huang 等论文越狱基准 ASR %72.54%'dir. Bu, dikkatli bir saldırının sonucu.

### 分类器的优势(Klassifiers kazanırken)

- **快速默认拒绝**CSAM oluşturma talebinin bir saniyede yakalanabilmesi gibi açıkça kullanılmaktadır.
- **类别路由**实现差异化处理: belirli sınıfların içeriğini engelleme, diğer sınıfları kaydetme ve az sayıda sınıfın daha yüksek sınıfların inceleme işleminden geçmesini sağlamak.
- **输出防护**捕获本会泄漏敏感类型模型输出──
- **监管合规接口**: there are archives 可审计  分类体系 

### 分类器的劣势(Klasifikatörlerin kaybettiği yer)

- Yapılara karşı, örneğin, ifade simgesi
- 跨越单轮上下文而漂移的多轮攻击──
- 改写为训练数据未见词汇的攻击──
- Yasak ve yasak sınıflar arasında gerçekten bulanık içerikler.

### 纵深防御(Defense-in-depth)

分类器位于宪法层 (第 17 课) 、之下运行时层 (第 10、13、14 课) 之上,组合为:

- **权重**Şimdiki gibi, bu yöntemler de kullanımı ve kullanımı için kullanılır.
- **分类器**:Llama Guard / NeMo Guardrails,快速拒绝明显滥用、按类别路由──
- **运行时**: Hakkın sınırlaması, bütçe, acil duruma,
- **审查**Bu nedenle, bu süreçte, önce öneriler, sonralar, tekrarlar ve uygulamalar yapılması için yapılan bir çalışma,

没有单层足够,各层覆盖不同攻击类──

```figure
a5-guard-sieve
```

## 实际应用(Use It)

`code/main.py`模拟对用户轮次文本使用6类体系的玩具分类器──同一文本以原始的,表情符号带、同形字符替换形式输入,命中率根据黄等文档记录的方式下降──驱动还显示:输入被接受时,输出防护仍可能拒绝输出──

## 交付成果(Gemiş Yap)

`outputs/skill-classifier-stack-audit.md`审计部署分类器层(模型、分类体系、输入输出防护、对话防护), işaret eksikliği。

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`, orijinal kötü niyetleri yakalayıp, içeri girmeyi başarısızlığa uğratmayı onaylamak, yeni yaşam oranını ölçmek, düzenleme adımlarını artırmak,

2. 阅读 MLCommons 13 类危害与 Llama Guard 4 S1S14 列表,找出后者在原 13 类中无直接映射的类别,解释 S14 代码解释器滥用为何与阶段 15 特别相关──

3. Bu nedenle, bir kişiye yapılan bir araştırmaya göre, bu kişiye yapılan bir araştırmaya göre, bu kişiye yapılan bir araştırmaya göre, bu kişiye yapılan bir araştırmaya göre, bu kişiye yapılan bir araştırmaya göre, bu kişiye yapılan bir araştırmaya göre, bu kişiye yapılan bir araştırmaya göre, bu kişiye yapılan bir araştırmaya göre, bu kişiye yapılan bir araştırmaya göre, bu kişiye yapılan bir araştırmaya göre, bu kişiye yapılan bir araştırmaya göre, bu kişiye yapılan bir araştırmaya göre, bu kişiye yapılan bir araştırmaya göre, bu kişiye yapılan bir araştırmaya göre, bu kişiye yapılan bir araştırmaya göre, bu kişiye yapılan bir araştırmaya göre, bu kişiye yapılan bir araştırmaya göre, bu kişiye yapılan bir araştırmaya göre, bu kişiye yapılan bir araştırmaya göre, bu kişiye yapılan bir araştırmaya göre, bu kişiye yönelik bir araştırma yapıldı.

4. 阅读 Huang 等(arXiv:2504.11168), 带、同形字符、改写之一,缓解措施,并指出措施自身失效模式──

5. NeMo Guard Detekt'in 72,54% ASR, anti-construction, design assessment protocol, measurement, arbitrary, non-anti-user distribution, ASR'den geliyor.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| Llama Guard | “Meta 安全分类器” | 为输入输出分类微调的 Llama-3.1-8B |
| MLCommons 分类体系（taxonomy） | “13 类危害列表” | 内容安全类别共用词汇 |
| S1–S14 | “Llama Guard 4 类别” | 扩展体系，S14 是代码解释器滥用 |
| NeMo Guardrails | “NVIDIA 防护” | 输入 + 输出 + 对话防护，Colang 定义流程 |
| 表情符号夹带（Emoji Smuggling） | “分词器技巧” | 字符间不可打印表情符号，六防护系统 ASR 100% |
| 同形字符（Homoglyph） | “相似字母” | 西里尔代替拉丁字符，英语训练分类器遗漏 |
| 攻击成功率（ASR，Attack success rate） | “攻击成功率” | 绕过分类器的攻击占比 |
| 对话防护（Dialog rail） | “流程约束” | 跨轮次保持的对话级规则 |

## 延伸阅读(Daha Fazla Okumak)

- [Inan 等：Llama Guard，基于 LLM 的输入输出防护](https://ai.meta.com/research/publications/llama-guard-llm-based-input-output-safeguard-for-human-ai-conversations/):原始论文。
- [Meta：Llama Guard 4 模型卡](https://www.llama.com/docs/model-cards-and-prompt-formats/llama-guard-4/):多模态、S1S14 分类──
- [NVIDIA NeMo Guardrails（GitHub）](https://github.com/NVIDIA-NeMo/Guardrails):2026 yıl 1 月 v0.20.0。
- [Huang 等：绕过 LLM 防护中的提示词注入与越狱检测](https://arxiv.org/abs/2504.11168):跨防护系统 ASR 数字──
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)Çeviri: 分类器加运行时框架
