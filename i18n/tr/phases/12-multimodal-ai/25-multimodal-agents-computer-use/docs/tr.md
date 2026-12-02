# 多模态智能体与计算机操作:综合项目(Multimodal Ajanlar ve Bilgisayar Kullanımı (Capstone))

> 2026 yılının ön kenar ürünleri, çizim okuyabilmektedir, tıklama tıklamaları yapmaktadır, web sayfaları arayüzünü tarayabilmektedir, iş akışının tek ve son bitmesine kadar bir tablo doldurabilmektedir.SeeClick 和 CogAgent(2024) grafik kullanıcı arayüzünün temel konumlandırma yeteneğini doğruladı.

**Type:** Capstone
**Languages:** Python（标准库，动作模式 + 智能体循环骨架）, TypeScript
**Prerequisites:** 阶段 12 · 05（LLaVA），阶段 12 · 09（Qwen-VL JSON），阶段 14（智能体工程）
**Time:** ~240 分钟

## 学习目标(Eğitim hedefleri)

- 设计多模态智能体循环:感知 → 推理 → 行动 → 观察 → 重复。
- VLM yapılandırılabilir JSON 输出 GUI 定位模式(点击坐标、输入文本、滚动、拖动)
- Sadece keskin akıllı vücutlar ✓ engelleri olmayan ağaç akıllı vücutlar ve karıştırılmış akıllı vücutlar ✓
- VisualWebArena'nın küçük alt bölümünde çok modelli akıllı beden temel değerlendirmeleri oluşturmak.

## 问题(Problem)

Bir rezervasyon sitesi çalışma akışı: 帮我找 4 月 15 日前往东京的航班,靠过道座位,价格低于800美元,并预订──

Çok modolu akıllı vücut ihtiyaçları:

1. 获取浏览器截图──
2. 将截图 + URL + 目标解析成计划──
3. 输出结构化动作:点击(x,y 处) 输入Tokyo(element E 处) 向下滚动、选择(单选按) 
4. Çözüm:
5. 观察新状态 (New State)
6. Görev tamamlanana kadar 重复

Her adım bir çok biçimli VLM 调用──VLM 输出必须是可解析 JSON──错误会跨步骤累积,因此恢复很重要──

## 概念(Konsep)

### GUI 定位:基本能力(GUI yerleştirme  ilkel)

GUI 定位是:给定截图和自然语言指令,输出要点击的 (x, y) 坐标(或其他动作)

SeeClick(arXiv:2401.10935) ilk büyük çapta açık bir başarıdır:

CogAgent(arXiv:2312.08914) için yoğun interfaces 1120x1120 Yüksek çözünürlüklü kodlanmaya katılın.

Ferret-UI(arXiv:2404.05719)

输出 biçimi genellikle JSON olarak:

```json
{"action": "click", "x": 384, "y": 220, "element_desc": "Search button"}
```

`element_desc`Geri dönüşüm için yardımcı: Eğer iki kesim arasında bir konum kaydırılırsa, sistem yeniden konumlandırılmasına yardımcı olabilir.

### 动作模式(İş planları)

Tipik hareket modülünde 6-10 çeşit hareket türü vardır:

- `click`:(x, y)
- `type`:(seks, x?, y?)
- `scroll`:(yön, miktar)
- `drag`:(x0, y0, x1, y1)
- `select`:(option_index)
- `hover`:(x, y)
- `navigate`- Ne?
- `wait`(s)
- `done`Başarı, açıklama)

智能体每步输出一个动作──浏览器封装层执行并返回新状态──

### 仅截图与无障碍树(Screenshoot-only vs. accessibility-tree)

两种输入模式:

- 截图:完整图像,没有结构信息──最通用,适用于任何应用──
- 无障碍树(Accessibility tree): yapılandırılmış DOM / iOS 无障碍信息──定位可靠多;适用于能获得树的环境──
- 混合: 两者兼用,树为原子动作提供可靠定位,截图提供语义上下文──

Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Çeviri: Ç Ç Ç Ç Ç Ç Ç Çvivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivi

### 长时域记忆 (Uzun hafıza)

20 步工作流产生 20 张截图──VLM 上下文快快填满──三种压缩策略:

- 摘要链(Summarize-chain): Her 5 adımda olup bitenlerin sonucunda eski resimleri terk etmektedir.
- 跳: 首张、末张,以及每隔3张的截图──
- 工具记录日志:执行动作,保留已执行内容的文本日志;不再查看旧截图──

Claude'un bilgisayar işletim API 日志 mode  daha basit  daha güvenilir 

### 视觉工具使用(Vizual araç kullanımı)

ChartAgent(arXiv:2510.04514) giriş giriş grafik anlama görsel araç kullanımı: kesim, kısaltma, OCR, dış kontrolü kullanmak.

Bu model de yayılabilir: işaretleme koleksiyonu, işaretleme seti, işaretleme, bölge işaretleme ve dış denetim araçları aynı  çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çıkış, çık

### 2026 yıl kılavuzlama (BİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİLİL

- ScreenSpot-Pro. %85'i, ön kenarında %90'ı.
- VisualWebArena──端到端网页任务(购物、论坛、分类信息)──开放模型最佳水平约20%,Gemini 3 Pro 约27%──
- AgentVista(arXiv:2602.23166)──2026 yılının en zor基准──跨 12 个领域的真实工作流──前沿模型分数为27-40%;开放模型为20-20%──
- WebArena / WebShop── daha eski bir temel, ön kenar model 和──

### Neden hâlâ zor?

智能体性能瓶:

1. 精细尺度视觉定位──在移动分辨率下,点击小 X经常失败──
2. 长时域规划──10 个动作后,智能体偏离目标──
3. 错误恢复──点击失败(按错误) zamanında yapılan incelemeler ve kurtarmalar eğitim verilerinde çok az görülüyor──
4. 跨页上下文──在标签页或长表单之间跳转会失败状态──

Araştırma yönü: anı yapı, açık yeniden planlama, çok modellik test etmesi,

### 综合项目实践(Kök taşı inşaat-i)

综合项目任务:构建一个计算机操作智能体,能够:

1. 阅读模拟预订网站页面的HTML与截图──
2. 规划多步序列:搜索 → 选择 → 填表 → 提交──
3. 输出符合动作模式的 JSON 动作──
4. 10 görevden sonra değerlendirilmiş.

Bu ders gerçek tarayıcıların yapısal kodlarına kolayca genişletilmesini sağlar.

```figure
mm-agent-loop
```

## 动手使用(Yap)

`code/main.py`Yapılan proje yapı:

- 动作模式 JSON 定义(10 种动作:上述九种外加 `screenshot_region`, bir biçim kesim + 缩放工具)
- 以字典表示的模拟浏览器状态──
- 智能体循环骨架:接收状态、输出动作、执行、循环──
- 10 任务微型基准(合成页面),测量端到端成功率──
- 动作失败时的错误恢复子──

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-multimodal-agent-designer.md` belirlenmiş bilgisayar işletim ürünleri (s)  alan  hareket toplam  değerlendirme hedefleri (target), tasarlanmış tam akıllı vücut döngüsü  hafıza stratejisi  konum modeli ve öngörülen kılavuz oranı 

## 练习(Eğitimler)

1. Kod modülü dokuz çekirdek hareketi dışında eklendi.`screenshot_region`工具(裁剪 + 缩放) ―― hangi görevlerden yararlanılır?

2. 阅读 AgentVista(arXiv:2602.23166)。 Description of the most difficult task categories, as well as why the foreground model is still failing―

3. 长时域记忆压缩:设计摘要链,保持活跃的截图 ≤4 张,日志数不限──

4. 构建错误恢复子:动作失败(找不到按) Sonra, akıllı bedenin bir sonraki adımı ne?

5. 10 web sayfasındaki görevlerde, sadece Claude 4.7 ile karışık bir çizim karşılaştırın.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| GUI 定位（GUI grounding） | “点击坐标” | 模型为截图中指令的目标输出 (x,y) |
| 动作模式（Action schema） | “工具定义” | 合法动作（点击、输入、滚动、拖动）的 JSON 描述 |
| 无障碍树（Accessibility tree） | “结构化 DOM” | 由浏览器/iOS API 提供的机器可读界面层次结构 |
| 混合智能体（Hybrid agent） | “截图 + 树” | 同时使用图像和结构信息；比单用任一种更可靠 |
| 视觉工具使用（Visual tool use） | “缩放/裁剪/检测” | 智能体在计划执行中调用外部视觉工具（OCR、检测） |
| 摘要链（Summary-chain） | “记忆压缩” | 定期用文本摘要替换较长截图历史 |
| VisualWebArena | “端到端网页基准” | 2024 年端到端网页任务基准 |
| AgentVista | “2026 年困难基准” | 12 领域真实工作流；即使 Gemini 3 Pro 也只有约 30% |

## 延伸阅读(Daha Fazla Okumak)

- [Cheng 等人：SeeClick（arXiv:2401.10935）](https://arxiv.org/abs/2401.10935)
- [Hong 等人：CogAgent（arXiv:2312.08914）](https://arxiv.org/abs/2312.08914)
- [You 等人：Ferret-UI（arXiv:2404.05719）](https://arxiv.org/abs/2404.05719)
- [ChartAgent（arXiv:2510.04514）](https://arxiv.org/abs/2510.04514)
- [Koh 等人：VisualWebArena（arXiv:2401.13649）](https://arxiv.org/abs/2401.13649)
- [AgentVista（arXiv:2602.23166）](https://arxiv.org/abs/2602.23166)
