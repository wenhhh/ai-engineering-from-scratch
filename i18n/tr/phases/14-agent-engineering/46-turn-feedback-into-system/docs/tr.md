# Bu yüzden her akıllı bedenin düzeltmesi için sistem geliştirmesi için her ajan düzeltmesini sistem geliştirmesine dönüştürmek için)

> Sadece sohbette düzeltme kalsın, sadece bir kez çalıştırın. Test için yükseltin, sınırı, örneği veya araç düzeltmesi, her çalıştırmadan sonra iyileşecek.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 37 至 41 课
**Time:** 约 65 分钟

## 学习目标(Eğitim hedefleri)

- Akıllı bedenin düzeltilmesi ve sürekli kontrol tedbirleri için dönüştürülmesi.
- Her kontrolü tekrar oluşumunu önleyebilecek en erken aşamalara kadar bırakın.
- Dönüşümde bir kez daha bir kez daha.
- 停止停止了防范实际风险的控制措施──

## 纠正就是证据 (Düzeltmeler Kanıtlardır)

告诉智能体不要编辑文件时,你发现范围边界不可执行时,你发现范围边界不可执行时,你发现输出格式错误时,你发现缺少示例或测试时,环境准备再次失败时,你发现环境知识应进入自动化时,你发现环境知识应进入自动化时,你发现环境知识应进入自动化时,你发现范围边界不可执行时,你发现范围边界不可执行时,你发现范围边界不可执行时,你发现输出格式错误时,你发现缺少示例或测试时,环境准备再次失败时,你发现环境知识应进入自动化时,你发现环境知识应进入自动化时,你发现环境知识应进入自动化时,你发现环境知识应进入环境的环境的环境的环境的错误时,你发现环境的环境的环境不存在的环境不存在的环境不存在的环境不存在.

İş sisteminin gözlemini düzeltmek, yazmayı başarısız etmek değil.

## 提升至最早有效层 (En erken etkin katman için teşvik)

按以下顺序处理:

| 反复失败 | 持久化归宿 |
|---|---|
| 错误结果或回归 | 测试或评估 |
| 范围外或不安全操作 | 范围或权限政策 |
| 反复发生的环境准备或命令错误 | 自动化或工具 |
| 反复发生的输出格式错误 | 规范示例加验证器 |
| 含糊的本地惯例 | 带场景检查的指令 |
| 产品分歧 | 人工决策记录 |

越早的控制成本越低──阻止无效状态的类型,比事后发现它的审查评论更强──焦测试,比一段要求智能体记住的说明更强──

```mermaid
flowchart LR
  O[观察到的纠正] --> C[寻找根因]
  C --> T{最早责任层}
  T --> E[示例或类型]
  T --> V[测试或评估]
  T --> S[范围或政策]
  T --> A[自动化]
  T --> H[人工决定]
  E --> N[下次运行从更强基础开始]
  V --> N
  S --> N
  A --> N
  H --> N
```

## 棘轮记录 (Ratchet Kaydı)

Kayıt:

- 症状;
- 根因;
- 后果;
- 复发次数;
- Seçim kontrolü;
- Kontrolden geçirme yöntemleri;
-  sorumlu;
- 复查或退役日期──

Her geçici tercih, sadece sorunların tekrarlanma sıklığı veya sonuçları sistemin uzun süreli fazladan karmaşıklığıyla karşı karşıya kaldığında bu düzeltmeyi kontrol önlemleri olarak kullanır.

## 区分原因与症状 (Büyük bir hastalık sebebi ile belirti)

智能体编辑了 README是症状──可能原因包括:

- 任务允许修改仓库根目录;
- 文档被隐含视为安全;
- 计划把实现和文档捆绑;
- 两个工作者所有权重叠──

Her neden farklı kontrol altında. Sadece tekrarlama belirti kuralları, bir sonraki farklı durumda başarısız olacaktır.

## Kontroller de çöküyor.

Eski kontrol önlemleri birbirleriyle çatışmaya, aşırı bir şekilde kullanıma ve kullanıma neden olabilir. Sistemin önceden kullanılmaması gerekmektedir.

- Alt kat yapı değişimi;
- Daha güçlü bir yürütülebilir kontrol değiştirildi;
- Bu nedenle, bu durumun bir sonraki aşamasında da bir kez daha bulunmayacaktır.
- Kontrolün oluşturduğu engellerin, kendi savunma risklerinden daha fazla olması.

目標, en uzun emir dosyası değil, en küçük karar verme gücünü koruyor.

## 动手实现(Build It)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `outputs/feedback-ratchet.json`- Evet.

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

添加两条措辞不同但原因相同的纠正──改进规范化,直到它们合并为一个控制,同时不合并无关失败──

## 练习(Eğitimler)

1. Son programlama toplantısından beş kez düzeltme,
2. Uzu executable test substitutiş a条文字规则──
3. 添加后果权重,让严重问题第一次出现就能立即升升为控制.
4. Bu yüzden, bu işten sonra, bu işten sonra, bu işten sonra, bu işten sonra, bu işten sonra, bu işten sonra, bu işten sonra, bu işten sonra, bu işten sonra, bu işten sonra, bu işten sonra, bu işten sonra, bu işten sonra, bu işten sonra, bu işten sonra, bu işten sonra, bu işten sonra, bu işten sonra, bu işten sonra, bu işten sonra, bu işten sonra, bu işten sonra, bu işten sonra, bu işten sonra, bu işten sonra, bu işten sonra, bu işten sonra, bu işten sonra, bu işten sonra,
5. 审查 a existing intelligent body directive, only proof of stronger control after deleted it.

## 延伸阅读(Daha Fazla Okumak)

- [Basili、Caldiera 与 Rombach：目标—问题—度量方法（The Goal Question Metric Approach）](https://www.cs.toronto.edu/~sme/CSC444F/handouts/GQM-paper.pdf), tartışmak hedefleri sorunlara ve kullanılabilir ölçümlere dönüştürür.
- [Shinn 等：Reflexion](https://arxiv.org/abs/2303.11366), discuss不改变模型权重,利用反轨迹改善后续决策──
- [Madaan 等：自我改进（Self-Refine）](https://arxiv.org/abs/2303.17651), tartışmak görev döngüsünde 代反与修订──

## 保留产物(Neyi saklarsınız)

Kalmak`outputs/feedback-ratchet.json`△ It is intelligent body auxiliary engineering (Akıllı Organ Yardımcı Mühendisliği) △ Yol sonunda bırakılan kalıcı ürün, ayrıca sonraki çalışmaların değişikliği için de bir giriş.
