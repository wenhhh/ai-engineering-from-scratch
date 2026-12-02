# 基准测试:WebArena ve OSWorld(Benchmarks: WebArena ve OSWorld)

> WebArena, dört kendi kendine yönetilen uygulama testinin üzerinden, ağ sayfası akıllı vücut yetenekleri, OSWorld Ubuntu, Windows ve macOS üzerinden, masaüstü akıllı vücut yetenekleri testinin ardından yayımlanmıştır.

**Type:** Learn
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 19（SWE-bench、GAIA）
**Time:** 约 60 分钟

## 学习目标(Eğitim hedefleri)

- WebArena'nın dört kendiliğinden yönetim uygulamasının önemini ve gerçekleştirme değerlendirmesine dayanan önemini açıklayın.
- OSWorld'in neden gerçek işletim sistemi kapsamını kullanıyor, engelsiz API değil olduğunu açıklayın.
- 列出 OSWorld'ın iki büyük başarısızlık modeli: grafik interfaces定位 (GUI yerleştirme) ve operasyon bilgisi (operational knowledge)
- Özetle OSWorld-G ve OSWorld-Human'ın temel temel temelinde artmış olması

## 问题(Problem)

Genel Akıllı Kullanım Araçları. Ama bunlar 20 kere tıklayıp, alışveriş yapmayı tamamlayabilir mi? Sadece bir Linux  bilgisayarı için klavye ve fare ayarlama yapabilir mi? WebArena ve OSWorld  Cevapları bu sorulardır.

## 概念(Konsep)

### WebArena ((Zhou 等,ICLR 2024)

- 812 uzun döngü görevleri, dört kendi kendine yönetilen web sayfasını kapsar: alışveriş sitesi, forum, GitLab'ın geliştirme araçları ve işletme içerik yönetimi sistemi gibi bir CMS.
- 其他有地图、计算器和草稿板等辅助工具──
- Gim API                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         
- 发布时: en iyi GPT-4 智能体 başarısı oranı % 14.41 , insan % 78.24 👍

Öz-Tüzetleme ayarları önemlidir: hedef uygulama sürümü sabit ve tekrarlanabilir, bu nedenle temel uygulama dış uygulama değişimleri nedeniyle sabit değildir.

### 扩展(Kısıtlamalar)

- **VisualWebArena**: needs visu visu position's tasks, success depends on image understanding,截图被作为一等观测──
- **TheAgentCompany**(2024 yıl 12 月): En son son son ve kodlama, gerçek uzaklık çalışma ortamına daha yakın.

### OSWorld(Xie等,NeurIPS 2024)

- 369 个真实计算机任务, Ubuntu、Windows 和 macOS─ üzerinden.
- Özgürlükle kullanmak ve fare kontrolü gerçek uygulaması
- 截图作为观测──
- 发布时: 最佳模型 12.24%, insan 72.36% 👍

### 主要失效模式 (Büyük başarısızlık modları)

1. **图形界面定位（GUI grounding）。**像素到元素的映射──模型难以在 1920×1080 画面中可靠定位 UI 元素──
2. **操作知识（Operational knowledge）。**设置在哪个菜单"",应用哪个快捷键"", 设置板的哪个偏好"", İnsanların yıllar boyunca topladığı bu tür uzun son bilgiyi elde etmesi"",

### 后续工作(Başlamadan sonra)

- **OSWorld-G**: 564  sample of positioning kits with Jedi  training cluster── will positioning with planning to dismantle, separately measure──
- **OSWorld-Human**Bu, en iyi akıllı beden kullanımının gerekli adımların 1.42.7 katı olduğunu göstermektedir.

### Neden önemli?

Claude bilgisayar kullanımı、OpenAI CUA、Gemini 2.5 Bilgisayar kullanımı(第 21 课) hepsi WebArena ve OSWorld tarafından kullanılır 塑造的工作负载训练──基准是目标,生产模型则是交付的答案──

### 基准测试的误区(Benchmarking yanlış gittiğinde)

- **仅截图评估（Screenshot-only evals）。**OSWorld, bir görüntüle yönlendirilir; DOM veya engelli API'yi kullanan akıllı vücutları değerlendirmek için kullanılırsa, konumlandırma zorunluluğunu kaybeder.
- **忽略轨迹长度（Ignoring trajectory length）。**Başarılılık oranını hesaplamakla, OSWorld-Human'ın ortaya koyduğu 1.4 2.7  step low efficiency problemini kaçırır.
- **陈旧的自托管应用（Stale self-hosted apps）。**WebArena'nın uygulaması belirli bir sürümde sabitlenir; yükseltme sonrası görevleri yeniden düzenlemez, görevi bozacaktır.

```figure
ae-agent-human-gap
```

## 动手实现(Build It)

`code/main.py`                                                                                                                                                                                                                                                              

- Latest 購物應用 狀態機: list_items、add_to_cart、checkout。
- 3 个任务的黄金轨迹.
- 尝试每个任务的脚本化智能体──
- 基于执行的评估器 (State Check) 和轨迹效率指标 (轨迹效率指标) 步骤数对黄金轨迹) ⋅

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: her görev başarısı oranı ve rota etkinliği, OSWorld-Human'ın yaklaşımına karşı

## 实际应用(Use It)

- **WebArena Verified**İç gruplarda kendi kendini yönetim, sürekli değerlendirme
- **OSWorld**: in virtual machine cluster evaluating desktop intelligent body──
- **计算机使用智能体（Computer-use agents）**(第 21 课):Claude、OpenAI CUA、Gemini hepsi benzer iş yükü üzerinde eğitimlidir。
- **自己的产品流程**En sık kullanılan 20 görev için altın yol kaydetmek, haftada bir akıllı vücut tarafından gerçekleştirilmek ve kontrol edilmek.

## 交付成果(Gemiş Yap)

`outputs/skill-web-desktop-harness.md`构建网页或桌面智能体执行框架 (BİÖ) ), gerçekleştirilen değerlendirme ve trafik etkinliği göstergeleri üzerine kurulu.

## 练习(Eğitimler)

1. Bu nedenle, bu programın daha fazla kullanımı için kullanılması gerekir.
2. 添加逐任务轨迹效率报告── senin deneyinde, akıllı vücut adımlarının sayısı altın轨迹in 1 倍, 2 倍 veya 3 倍 mi?
3. BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR BİR 
4. 阅读 OSWorld-G. Kendi değerlendirmenizde konum başarısızlığı ile plan başarısızlığı arasındaki farkı nasıl yapacaksınız?
5. WebArena'nın uygulaması README. Bir sabit sürüm uygulaması yükseltildiğinde, ne bozulur?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| WebArena | “网页智能体基准” | 跨 4 个自托管应用的 812 个任务，采用 gym 式评估 |
| VisualWebArena | “视觉版 WebArena” | 需要视觉定位的 WebArena，以截图作为观测 |
| OSWorld | “桌面智能体基准” | 在真实 Ubuntu/Windows/macOS 上执行 369 个任务 |
| 图形界面定位（GUI grounding） | “像素到元素的映射” | 模型在 1920x1080 画面中定位 UI 元素 |
| 操作知识（Operational knowledge） | “操作系统使用知识” | 使用哪个菜单、快捷键和偏好设置面板 |
| OSWorld-G | “定位套件” | 564 个仅测定位的样本，加上训练集 |
| OSWorld-Human | “黄金轨迹” | 人工专家动作序列，用于衡量效率 |
| 轨迹效率（Trajectory efficiency） | “相对黄金轨迹的步骤数” | 智能体步骤数除以人类最少步骤数 |

## 延伸阅读(Daha Fazla Okumak)

- [Zhou 等，WebArena（arXiv:2307.13854）](https://arxiv.org/abs/2307.13854): 4 uygulama
- [Xie 等，OSWorld（arXiv:2404.07972）](https://arxiv.org/abs/2404.07972)Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çevre: Çev
- [Anthropic《引入计算机使用能力》（Introducing computer use）](https://www.anthropic.com/news/3-5-models-and-computer-use):受基准塑造的Claude 能力
- [OpenAI，Computer-Using Agent](https://openai.com/index/computer-using-agent/)OSWorld ve WebArena
