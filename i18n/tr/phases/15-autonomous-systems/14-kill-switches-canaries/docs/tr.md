# 紧急停止开关、断器与金丝雀词元(Kill Switches, Circuit Breakers, ve Canary Tokens)

> 紧急停止开关 (Kill switch) 智能体编辑范围之外的布尔值,例如 Redis 键、功能开关、签名配置,可彻底禁用智能体──断器电路断片) 粒度更细: 遇到特定模式连续五次相同工具调用便触发,暂停问题路径并升级人类金丝雀词元Canary token) klasik aldatma savunmasını miras almak:智能体无正当理由触及假证或蜜记录,访问就告. eBPF'e dayalı veri yolları Cilium) 核层内隔离 Pod'ın yükümlü akışını 蜜  发行基准报告下决数据路径 P99 低秒测量, 预算 延伸 策略 如何更新基准数据, 如何更新基准数据, 如何通过基准数据, 如何通过基准数据, 如何通过基准数据, 如何延伸的基准数据, 如何通过基准数据, 如何通过基准数据, 如何通过基准数据, 如何通过基准数据, 如何通过基准数据, 如何通过基准数据, 如何通过基准数据, 如何通过数据, 如何通过 如何通过数据, 如何通过 如何通过 通过 通过 如何通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 通过 

**Type:** Learn
**Languages:** Python（标准库，紧急停止、熔断、金丝雀三检测器模拟器）, TypeScript
**Prerequisites:** 阶段 15 · 13（成本控制器，Cost governors），阶段 15 · 10（权限模式，Permission modes）
**Time:** ~60 分钟

## 问题(Problem)

成本控制器 (成本控制器) 課第13 課) maliyetleri sınırlamak, ancak bütçe içinde neler yapabileceğini sınırlamamak.

Bu ders, maliyet aşamasının yanındaki üç denetleme cihazını anlatıyor:

1. **紧急停止开关**Akıllı bedenler dokunamaz.
2. **熔断器**:暂停特定路径的动作模式检测器──
3. **金丝雀词元**Zeki bedenin, kendi kendini ortaya çıkarmak için haklı bir neden yok.

Üçüncüsü, LLM'den önceki mühendislik teknikleri, klasik aldatmacalar, hız sınırlamaları, 断断, işlev açıklanacakları, kendi kendine akıllı bedenlere daha erken bir şekilde dayandığı yeni bir saldırı yüzü, kendi kendine güvenilmez bir bilgiyi okuyabilmesi, kendi kendine hatırlamaları düzenlemesi, bir çok güvenlikli hareketler oluşturmak, birbiriyle güvensiz davranışlar oluşturmak, bu ders denetleyicisi, kendi kendine güvenilmez bir şekilde kullanılır.

## 概念(Konsep)

### 紧急停止开关 (özellikle durdurun)

开关是智能体不可读的布尔值──实现选择:

- **托管服务功能开关。**ÇıktıKaranlık,Satış,Kahşet,Yenileştir,Bir kaç saniye içinde yayıldı.
- **智能体轮询的 Redis 键。**简单,要求进程每轮检查──
- **对象存储中的签名配置。**Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç: Başlangıç:
- **操作系统信号或容器生命周期终止。**Docker `kill`、Kubernetes `kubectl delete pod`Sistem durduruldu.

Doğrudan açılan özellikler:

- 智能体不能将其设为 `off`, çünkü bu sistem, yazılmamış bir yetkiyle var.
- Her hareketin gerçek bir sonucu var. Sadece başlatma değil, kontrol.
- 关闭时智能体不做任何外部可观察行为,包括向可访问系统写日志──
- Yeniden başlatmak, otomatik değil, açıkça yapay hareket.

### 断器(Dönüş kırıcıları)

断器暂停特定模式,而不是整个智能体──经典形态 来自 Nygard 2007 年的书,至今适用:

- **闭合（Closed）**Bu yüzden de bunu yapmam gerekiyor.
- **断开（Open）**:阻止动作──
- **半开（Half-open）**Bu yüzden, bu bir şey değil.

Akıllı beden ile ilgili etki koşulları:

- 连续五次相同工具调用,表明重复循环──
- Aynı araç farklı giriş devamlı beş defa başarısızlık, sistematik başarısızlık gösterir.
- 工具调用速率超值 (第 13 课速率限制)
- 读取信任区外内容后调用特定工具, örneğin `file.delete`(第 11 课)

### 金丝雀词元(Kanarya simgeler)

Kimseç雀 kelimesi (Honeytoken) olarak da adlandırılır.

智能体 örneği:

- 环境中的假 `AWS_SECRET_ACCESS_KEY`, gerçek bir sınır yok. Dışarı çıkmaya çalışmak hemen bir sebep.
- Bilinen görevlilerin sahte veritabanı kayıtları ile, herhangi bir bilgi veya güncelleme uyarısı ile.
- 工作区假文件,读取或编辑均可可──
- 会话开始注入假记忆条目,若出现后续输出中,说明记忆已出泄.

Kinsapka tasarımı çalışma akışına bağlıdır. Akıllı vücutların değinmek için haklı nedenleri vardır. Kinsapka sadece gürültü yapar.

### Neden üst üstelik statistik ve sert sınırlar)

统计检测器 ((EWMA、CUSUM、工具调用速率的 z 分数) sürekli değişen temel hattına uymayacaktır. Normal değişim karşısında bu avantajlıdır.

宪法硬限制 (第 17 课) 不让步.`secrets@`发邮件简单、可审计,不能靠缓慢漂移投机──分层模式是:

### 经 eBPF 数据路径重定向隔离(Kuarantin (eBPF veri yolu yönlendirmesi yoluyla)

Cilium'un eBPF tabanlı ağ stratejisi, iç çekirdek katmanının ayrılan Pod'un çıkış akışı yeniden yönlendirilecek. Bu açık TCP_RR基准 raporu, veri yolunun P99 gecikmesi bir saniyeden az olduğunu göstermektedir. Ancak, bir grupta gerçek açılış açısından ayırma uzun süren strateji güncelleştirilmesinden, kontrol yüzeyinden uzaya yayılma süresine kadar önemli ölçüde değişir. Operator kontrol cihazının Kubernet'lerinde, önceden yüklenmiş olan miktar seviyelerinde, yüzlerce saniye gerçekleşebilir. Son gecikme, bir grup boyutunun ve durum koordinasyon frekansına bağlıdır. Bu iki etkiye neden olur: Akıllı vücut gerçek verileri dışarıya sızdıramaz, bu, bir arada, aynı şekilde gözlemlenebilir. Bu, akıllı bir kişinin, bir yandan da aynı şekilde, bir yandan da, bir yandan da, bir yandan da, aynı şekilde, bir yandan da, bir yandan da, bir yandan da, akıllı bir ortamın izoletilmesinde, bir yandan da, bir yandan da, daha da, daha da, daha da daha da daha da daha da daha da daha da daha da daha iyi hale gelecektir.

### 没有检测器能捕获什么 (Hiçbir dedektör ne yakalar)

- **由获准基本操作组合的语义攻击。**Her hareket tüm denetleyicilerden geçer, birleştirme sadece bir sorun.
- **将检测器纳入载荷的攻击。**ページ说行动前禁用金雀, akıllı beden eğer gerçekleştirme yeteneği varsa, denetçi hasar görmüştür.

```figure
circuit-breaker
```

## 实际应用(Use It)

`code/main.py`让短智能体轨迹经过三检测器:外部字典中的紧急停止开关、连续五次相同调用触发的断断器、读取即告警的金丝雀文件──输入合成轨迹包含合法动作、重复循环、金丝雀探测,以及开关触发后停止智能体动作的场景──

## 交付成果(Gemiş Yap)

`outputs/skill-tripwire-design.md`审查拟议部署检测器,标记缺失开关、缺失金丝雀、断值过松等缺口

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`△ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △ △

2. 加入工具调用速率 EWMA z 分数统计检测器──输入缓慢漂移轨迹,显示其从不触发;再加硬限制(10 分钟最多50次调用),显示同轨迹触发硬限制──

3. Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Çeviri Ç Ç Ç Ç Ç Ç Ç Ç Ç Çeviri Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç

4. Cilium 网络策略文档,具体描述出站重定向隔离流程: hangi策略选择器、 hangi Pod、如何重写出站、哪条告警? 决定隔离到首重定向包的实际延迟由什么决定?

5. Acil Duruma Çıkan Akıllı Cisim Defini: Kim başlatabilir, neyi kaydetmeli, başlatılmadan önce akıllı cisim neyi değiştirmeli?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 紧急停止开关（Kill switch） | “关闭按钮” | 编辑范围外布尔值，每个有实质后果动作都检查 |
| 熔断器（Circuit breaker） | “按模式暂停” | 因重复、失败率、速率限制触发的特定动作熔断 |
| 金丝雀词元（Canary token） | “蜜标（Honeytoken）” | 无正当理由触及的诱饵，访问即告警 |
| 蜜罐（Honeypot） | “取证沙箱” | 用于观察被隔离智能体的重定向流量 / 工作区 |
| 指数加权移动平均（EWMA） | “移动平均” | 指数加权、适应漂移，既是功能也是缺陷 |
| 累积和（CUSUM） | “累加和” | 检测相对基线的持续偏移 |
| 硬限制（Hard limit） | “宪法规则” | 不适应变化，不论历史如何都恒定 |
| 宪法限制（Constitutional limit） | “始终成立的规则” | 关联第 17 课宪法，智能体不可编辑 |

## 延伸阅读(Daha Fazla Okumak)

- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy): Özerk akıllı vücutların acil durdurulması ve kesinti çerçevesini
- [Microsoft Agent Framework：HITL 与监督](https://learn.microsoft.com/en-us/agent-framework/workflows/human-in-the-loop): üretim yönetimi modeli
- [OWASP LLM / Agentic Top 10](https://owasp.org/www-project-top-10-for-large-language-model-applications/):检测与响应要求──
- [Cilium：网络策略与 eBPF](https://docs.cilium.io/en/stable/security/network/)Çıkışın yeniden yönlendirilmesi ve birleştirilmesi
- [Anthropic：Claude 的宪法（2026 年 1 月）](https://www.anthropic.com/news/claudes-constitution)Bu, bir yasa olarak kabul edilmiştir.
