# 浏览器智能体与长时程网页任务(Browser Ajanları ve Uzun Uzaylı Web Görevleri)

> ChatGPT ajanı(7月 2025 yılında) Operatör ile derin araştırmalar birleştirerek Browser/terminal akıllı beden için, BrowseComp 创下 68.9% en iyi sonuç elde etti(SOTA)。OpenAI 始于2025年8月31日关闭 Operator,这是产品层整合──Anthropic收购 Vercept,使Claude Sonnet'in OSWorld 分数 15% 未満から72.5% 向上.

**Type:** Learn
**Languages:** Python（标准库，间接提示词注入攻击面模型）, TypeScript
**Prerequisites:** 阶段 15 · 10（权限模式，Permission modes），阶段 15 · 01（长时程智能体，Long-horizon agents）
**Time:** ~45 分钟

## 问题(Problem)

浏览器智能体(Browser agent) is reading incredible content、 executing has substantial after effects 长时程智能体。 ziyaret edilen her sayfa kullanıcı tarafından yazılmış olmayan girişlerdir, her sayfanın表单都可能是命令通道。20252026 yıl saldırı bilgileri, bunun yanlış olduğunu göstermektedir.

防御现状令人安心. OpenAI 准备度负责人直言,间接提示词注入不是完全修补的漏洞──因为攻击位于智能体读取与行动之间的边界,而该边界在架构上模糊:原则上,模型读取的每个词元都可能被视为指令──

Bu ders, BrowseComp、OSWorld、WebArena-Verified), ve en az içe içe giren bir ipucu oluşturur.

## 概念(Konsep)

### 2026 yıl versiyonu:每个系统一段(2026 manzarası, her sistem için bir paragraf)

**ChatGPT agent（OpenAI）。**2025 yıl 7 月 推出,合并 Operator(浏览) with Deep Research(多小时研究) ・・・ bağımsız Operator 于 2025 年 8 月 31 日关闭──BrowseComp 最佳成绩 68.9%,OSWorld 和 WebArena-Verified 也表现突出──

**Claude Sonnet + Vercept（Anthropic）。**Antropik  satın alma Vercept 聚焦计算机使用能力, Claude Sonnet'i OSWorld'de <15% 升至72.5%──Claude Bilgisayar Kullanımı 以工具 API 交付──

**Gemini 3 Pro 与 Browser Use（DeepMind）。**Browser Use 集成提供计算机使用控制;FSF v3(2026年4月,第 20 课)

**WebArena-Verified（ServiceNow，ICLR 2026）。**修正一个已充分记录的问题:原 WebArena 约有 ~11.3% 假阴性率,即已解决任务被判失败──Verified 按人工选成功标准重新评分,并增加 258题 Hard 子集(ICLR 2026 论文,openreview.net/forum?id=94tlGxmqkN) 』

### BrowseComp、OSWorld ve WebArena karşılaştırma

| 基准 | 测量内容 | 时程 |
|---|---|---|
| BrowseComp | 时间压力下在开放网络寻找具体事实 | 分钟 |
| OSWorld | 智能体操作完整桌面（鼠标、键盘、shell） | 数十分钟 |
| WebArena-Verified | 模拟网站上的事务性网页任务 | 分钟 |
| Hard 子集 | 有跨页面状态转移的 WebArena-Verified 任务 | 数十分钟 |

维度不同──BrowseComp 高分表示会找事实,不表示会订机票──OSWorld 更接近能否在我的桌面工作,WebArena-Verified 更接近能否完成流程──

### 具体攻击面(Saldırı yüzeyi, isimlendirilmiş)

1. **间接提示词注入（Indirect prompt injection）。**Yapılan açık örnek: 2024 yıl Kai Greshake 等、2025 yıl Tainted Memories 论文、2026 yıl HashJack(Cato Networks)。
2. **URL 片段 / 查询注入（URL fragment / query injection）。**抓取页面时,URL 的 `#fragment`Ya da sorgu satırı içinde emirler olabilir. Bu emirler sayfada görünmez, ancak akıllı vücudun üst kısmına girer.
3. **记忆绑定攻击（Memory-binding attacks）。**ページ指示智能体写入持久记忆 (dışarı) ページ指示智能体写入持久记忆 (dışarı) ページ
4. **已认证会话上的 CSRF 类攻击。**Zararlı Hatırlar 类:智能体已登录某处,攻击者页面发发发发变状态的请求,智能体用用户 Cookie 执行──
5. **一键劫持（One-click hijack）。**Görünüşe göre, bu yıldızlar, yıldızlar ve yıldızlar arasında yer alıyor.
6. **智能体宿主环境中的内容安全策略（Content-Security-Policy）漏洞。**                                                                                                                                                                                                                                                              

### Neden tam olarak tam olarak tamir edilemez?

Bu saldırı kullanımı, akıllı bir kişinin görevleri tamamlamak için gerekli olan yeteneğidir: çalışmak için inanılmaz içeriği okumalıdır ve bu içeriği talimatları içerebilir; eğer bu talimatları takip ederse, kullanıcıların gerçek isteklerinden uzaklaşır.

Bu, Lob'un 定理 (第 8 课) ile aynı düşünce biçimindedir: Zeki beden, aşağıdaki sözcüklerin güvenliğini kanıtlayamaz, ancak daha kolay belirlenmeyen sözcüklerin sistemini kurar.

### Göçme savunma tedbirleri (Defense posture that actually ships)

- **读写边界（Read / write boundary）。**读取从不产生实质后果──若发起内容来自信任边界外,写入(提交表单、发帖、调用有副作用工具) yeni bir kez yapay onay gerekir──
- **逐任务工具允许列表（Tool allowlist per task）。**智能体可以浏览,但不能发电汇,除非任务明确启用相应工具──第 13 课介绍预算──
- **会话隔离（Session isolation）。**浏览器智能体会话仅使用有限范围凭证,无生产认证、无个人邮件──保留每个 HTTP 请求的日志供审――
- **内容清洗器（Content sanitizer）。**获取的HTML 拼进模型上下文前,移除已知恶意模式──(减少简单攻击,不住复杂载荷──)
- **有实质后果动作上的 HITL。**Önceden önerilen, sonra sunulan üsluplar
- **记忆中的金丝雀词元（Canary tokens）。**Eğer hatırlıyorsan, kullanıcı görebilir.

```figure
injection-boundary
```

## 实际应用(Use It)

`code/main.py`建模一次面向三个合成页面的微型浏览器智能体运行: 一良性页面, 一可见文本含直接提示词注入块, 一含URL 片段注入(不可见但进入上下文) ・・・脚本展示(a) 朴素智能体会做什么、(b) 读写边界捕获什么、(c) 清洗器捕获什么、(d) 两都遗漏什么──

## 交付成果(Gemiş Yap)

`outputs/skill-browser-agent-trust-boundary.md`界定拟议部署:触及哪些信任区、获准写什么、首次运行前必须配置哪些防御──

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`❖ temizleme makinesi yakalayabilir ama sınırları yakalayamayacak saldırıların yanı sıra sadece sınırları yakalayabilecek saldırıların da farkına varmak.

2. 扩展清洗器,检测一类 HashJack 式 URL 片段注入──用含合法片段的良性 URL 测量误报率──

3. 选择熟悉的真实浏览器智能体工作流,例如订机票,列出每次读写,标记哪些写入需要HITL 及原因──

4. 阅读 WebArena-Verified's ICLR 2026 论文──指出原 WebArena 评分不可靠的一类任务,解释 Verified 子集如何解决──

5. Bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir de bir bir de bir de bir de bir de bir de bir bir de bir de bir de bir de bir bir de bir de bir bir de bir de bir de bir bir bir de bir de bir bir de bir de bir de bir de bir bir de bir bir bir de bir de bir de bir de bir de bir de bir bir bir bir de bir de bir de bir bir de bir de bir bir bir bir de bir de bir de bir de bir de bir de bir bir bir de bir de bir bir bir de bir de bir bir de bir de bir de bir bir bir de bir de bir de bir bir de bir de bir bir bir de bir de bir de bir bir de bir de bir de bir bir de bir de bir bir bir bir de bir de bir de bir bir de bir de bir bir bir de bir de bir de bir bir de bir de bir bir bir de bir de bir de bir bir de bir de bir de bir bir de bir de bir de bir bir bir de bir de bir de bir de bir de bir de bir bir bir de bir de bir de bir bir bir de bir de bir de bir de bir de bir de bir de bir bir bir de bir de bir de bir bir de bir de bir de bir de bir de bir de bir de bir de bir de bir bir de bir de

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 间接提示词注入（Indirect prompt injection） | “恶意页面文字” | 智能体读取的不可信页面内容含有它会执行的指令 |
| Tainted Memories | “记忆攻击” | 智能体将攻击者指令写入持久记忆，下次会话触发 |
| HashJack | “URL 片段攻击” | URL 片段 / 查询字符串隐藏载荷，进入上下文但不可见渲染 |
| 一键劫持（One-click hijack） | “恶意按钮” | 可见交互元素携带智能体执行的后续载荷 |
| BrowseComp | “网络搜索基准” | 在开放网络寻找具体事实，分钟级时程 |
| OSWorld | “桌面基准” | 完整操作系统控制，多步图形界面任务 |
| WebArena-Verified | “修正后的网页任务基准” | ServiceNow 重新评分的 WebArena，含 Hard 子集 |
| 读写边界（Read/write boundary） | “副作用门禁” | 读取从不产生实质后果，源于信任区外内容的写入需新批准 |

## 延伸阅读(Daha Fazla Okumak)

- [OpenAI：介绍 ChatGPT agent](https://openai.com/index/introducing-chatgpt-agent/):合并 Operator 与深度研究;BrowseComp 最佳成绩──
- [OpenAI：计算机使用智能体](https://openai.com/index/computer-using-agent/)Operator 谱系及后来成为ChatGPT ajanı 架构──
- [Zhou 等：WebArena](https://webarena.dev/):原始基准──
- [WebArena-Verified（OpenReview）](https://openreview.net/forum?id=94tlGxmqkN):ICLR 2026 修正子集论文──
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy):包含计算机使用智能体攻击面的讨论──
