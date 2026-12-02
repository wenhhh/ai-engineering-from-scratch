# 动作预算、代上限与成本控制器(Aksiyon bütçeleri, İterasyon Kapıları ve Maliyet yöneticileri)

> Bir orta tipi elektronik işletme akıllı vücut  sipariş takip  becerileri  sonra, aylık LLM$1,200 跳至 $4.800── bu bir fiyat hatası değil, akıllı beden yeni bir döngü bulur ve giderek para harcar.`max_tokens`、 Her görev sözcükleri ile dolar bütçesi、 günlük/ aylık sınır、代上限、分层模型路由、提示词缓存、上下文窗口化、昂贵动作上 HITL 检查点、超预算紧急停止。Antropic Claude Code Agent SDK 以不同名称提供同类机制──财务速率限制(Financial velocity limit), örneğin 10 dakika üzerinde >$50 即切断访问,比月度上更快捕获循环──

**Type:** Learn
**Languages:** Python（标准库，分层成本控制器模拟器）, TypeScript
**Prerequisites:** 阶段 15 · 10（权限模式，Permission modes），阶段 15 · 12（持久执行，Durable execution）
**Time:** ~60 分钟

## 问题(Problem)

Kendi kendine akıllı beden her seferinde gerçek para harcar. Çatışma makinelerinin kötü çıkışı kötü bir cevap, akıllı bedenin kötü döngüsü bir hesap.

Çözüm bir sayısal değer belirlemek değil, farklı zaman ölçüsünde ve ölçüsünde çok katlı kısıtlamalar belirlemek: her talep, her görev, her saat, her gün, her ay. İyi bir kontrol sistemi tasarlanmıştır. Bu, birkaç dakika içinde kontrolsüz döngü tespit edebilir, birkaç saat içinde sürekli küçük maliyetlerin aşınmasını tespit edebilir, yeni bir sürümün yayınlanması ile ilgili bir gün içinde ortaya çıkabilecek maliyet sorunlarını tespit edebilir.

Bu, bir programın başarısız olduğu bir süre sonra Microsoft'un yönetim araçları veya Anthropic Claude Code Agent SDK'sinde görülebilir.

## 概念(Konsep)

### 成本控制器(Kost-Governor yığın)

1. **每请求 `max_tokens`。**简单直接,单次调用生成无限长补全――
2. **每任务词元预算。**Tüm süre N'den fazla değil, yukarıdaki sınırın üzerinde durmak zorunda kalır.
3. **每任务美元预算。**Bu, aynı bütçe ile, ancak para birimi ile kullanılır.`max_budget_usd`- Evet.
4. **每工具调用上限。**Son N' iki`WebFetch`Bir kez daha.`shell_exec`- Evet.
5. **迭代上限（`max_turns`）。** limiti 智能体循环总代数, sınırsız düşünce döngüsünü önlemek
6. **每分钟 / 每小时 / 每日 / 每月上限。**滚动窗口,在不同时间尺度捕获泄漏──
7. **财务速率限制。**Örneğin, 10 dakikada 50 dolardan fazla harcanır, ziyaretleri keser, aylıklık sınırları ile başlatırken yakılan döngü yakalar.
8. **分层模型路由（Tiered model routing）。**默认小模型, sadece sınıflandırıcıların görevi yükseltmek için büyük model gerektirdiğini düşünüyor.
9. **提示词缓存（Prompt caching）。**Sistem提示词和稳定上下文存于服务商缓存,重发词元成本接近零──
10. **上下文窗口化（Context windowing）。**通过压缩/摘要将活跃上下文保持在值下,直接降低词元成本──
11. **昂贵动作上的 HITL 检查点。**已知昂贵动作前,如长工具调用、大下载、高价模型升级,要求人类点击确认──
12. **预算超限紧急停止。**任一上限触发,会话停止;记录上限,并要求独立重新启动路径──

### Neden bir sınır değil, bir sınır değil?

单一月度上限, para çantaı bitince kontrolden çıkmış akıllı bedenleri yakalamakta;单请求上限不能捕获会话级问题──不同失效模式需要不同时间尺度:

- **失控循环**(困在 5 秒重试中): 速率限制捕获──
- **缓慢泄漏**(per tas­tance çalışma miktarı yaklaşık olarak ~ 2x):
- **有问题的发布**(新版本使用 5x 词元): 由每周 / 每月上限捕获──
- **合理激增**(真实需求而非错误):由小时 / 日上限捕获,附清晰日志。

### 运行框架预算接口(Büjeti yüzeyi kullanmak)

Claude Code Agent SDK Açık Dosya:

- `max_turns`Üst sınır.
- `max_budget_usd`Üst sınır, üst sınır toplantıyı durdurmak.
- `allowed_tools`- Ne ?`disallowed_tools`: tool permit with reject list: listeyi kabul etmemeyi reddetmek
- 工具使用前的子, kendi kendini tanımlamak için maliyet hesaplama için kullanılır.

Bu kısıtlamalar                                                                                                                                                                                                                                                             `max_budget_usd``autoMode`Bu nedenle, bir programın kendiliğinden çalışması için gerekli olan araçlar, kendiliğinden çalıştırılmalıdır.

### 欧盟 AI 法案与 OWASP Top 10

Microsoft Ajan Yönetimi Araç Kütüpü  OWASP Ajan Top 10 Ürünleri Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünlerünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünlerünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ürünler Ü

### 已观察到的 $1,200 → $4.800 案例$1,200 → $4.800 dava)

Microsoft'un dosyalarında gerçek örnek: E-commerce akıllı vücut artışı araç, aylık maliyetin dört katına yükseldiği için. Aygıt, her seansta bir sıralama sipariş durumunda kullanılabilir hale getirilmesine izin veriyor.

```figure
cost-governor-stack
```

## 实际应用(Use It)

`code/main.py`模拟有无分层成本控制器的运行――智能体数轮后漂移到轮询循环;分层在速度窗口内捕获它,而单一级上限只需几天后触发――

## 交付成果(Gemiş Yap)

`outputs/skill-agent-budget-audit.md`审计拟议部署的成本控制器, 标记缺失层

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`                                                                                                                                                                                                                                                              

2. 11. Sınıf) Her bir araç üzerinde sınırlı tasarım. Hangi araç en sıkı sınır gerektirir? Hangi sınırsız çalıştırılabilir ve risksiz?

3. Microsoft Ajan yönetimi Araç Kütüpçüsü'nü okuyun, her bir sınırını listelen, kontrolsüz döngüye kadar görüntülen, yavaş sızıntılar, sorunlar, yayımlar, artışlar, bir...

4. Bu nedenle, bir gerçek görev için, çalışmanın değerini hesaplamak için, örneğin, depoda 50 sorunun sınıflandırılması ve ilk işlem yapılması için,`max_budget_usd`设为点估计的2x,并解释为什么采用2x──

5. Claude Code'ın `max_budget_usd`按会话累计成本触发──设计外部补充速率限制:什么触发切断,如何重新启动?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 钱包拒绝服务（Denial of Wallet） | “失控账单” | 智能体循环产生花费，没有上限阻止 |
| max_tokens | “每请求上限” | 单次补全大小上限 |
| max_turns | “迭代上限” | 会话内智能体循环迭代上限 |
| max_budget_usd | “美元紧急停止开关” | 会话成本上限，超限中止 |
| 速率限制（Velocity limit） | “速率上限” | 短窗口花费限制，例如 $50 / 10 分钟 |
| 分层路由（Tiered routing） | “小模型优先” | 默认廉价模型，仅分类器认为需要时升级 |
| 提示词缓存（Prompt caching） | “缓存系统提示词” | 服务商缓存使重发词元成本接近零 |
| HITL 检查点（HITL checkpoint） | “人工批准门禁” | 昂贵动作前需人类点击 |

## 延伸阅读(Daha Fazla Okumak)

- [Anthropic Claude Code Agent SDK：智能体循环与预算](https://code.claude.com/docs/en/agent-sdk/agent-loop)- ...`max_turns`- Evet.`max_budget_usd`、工具允许列表──
- [Microsoft Agent Framework：人在回路与治理](https://learn.microsoft.com/en-us/agent-framework/workflows/human-in-the-loop): cost controller kontrol noktası
- [Anthropic：Claude Managed Agents 概览](https://platform.claude.com/docs/en/managed-agents/overview): servis işçisi tarafından maliyet kontrolü
- [Anthropic：提示词缓存（Claude API 文档）](https://platform.claude.com/docs/en/build-with-claude/prompt-caching):缓存机.
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy):长时程智能体成本特征──
