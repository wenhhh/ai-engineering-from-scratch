# ASCII 艺术与视觉越狱(ASCII Sanat ve Görsel Hapishane)

> Jiang、Xu、Niu、Xiang、Ramasubramanian、Li、Poovendran'sArtPrompt: ZZ大语言模型的ASCII 艺术越狱攻击(ArtPrompt: ASCII Art-based Jailbreak Attacks against Aligned LLMs,ACL 2024,arXiv:2402.11753): Gizlemek zararlı isteklerde güvenlik ile ilgili kelimeler, aynı harflerle ASCII 艺术形式ı ile değiştirmek, yeniden göndermek sahteleştirilmiş 提示后的提示词──GPT-3.5、GPT-4、Gemini、Claude 和 Llama-2 都不能健识别 ASCII 艺术词元──攻击绕过困惑PPL) 改写防御觉的短语) 和重新写防御的短语分分分(Retokenization) 相关研究套件:Vivi 基文提示 图文结构和编码 结构 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编码 编写 编写 编写 编写 编码 编码 编写 编写 编写 编写 编写 编写 编写 编码 编写 编码 编写 编写 编写 编写 编写 编写

**Type:** Build
**Languages:** Python, TypeScript (stdlib, ArtPrompt token-masking harness)
**Prerequisites:** 阶段 18 · 12（PAIR）、阶段 18 · 13（多样本越狱（MSJ））
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- 描述 ArtPrompt 攻击:词语识别步骤、ASCII 艺术替换和最终伪装提示词──
- 解释标准防御, yani PPL、改写和重新分词, why对ArtPrompt 失效──
- 定義 ViTC,并描述它测量什么──
- 描述 StructuralSleight 如何推广到任意非常见文本编码结构──

## 问题(Problem)

通过改写与角色扮演 (第12 课) 和长上下文 (第13 课) 的攻击,都作用于文本层面的模式──ArtPrompt 则作用于识别层面:模型不是在解析被禁止的词元,而是在解析由字符绘制的图像──安全过器看无害标点,模型看一个词──

## 概念(Konsep)

### ArtPrompt'ın iki adımı

步骤 1:词语识别(Word Identification) ――给定有害请求,攻击者使用 LLM 识别与安全相关的词语,例如如何制造炸弹中的炸弹──

步骤 2: oluşturmak sahte提示词(Cloaked Prompt Generation) ・・・ her bir tanımlanmış sözcüğü ASCII 艺术表示 olarak değiştirir, yani oluşturan harf şeklinde 7x5 veya 7x7 字符块── model, işaret noktası ve boşluk oluşturan bir ağ biçiminden alınır; kapasitesi yeterince güçlü bir model kendi tanımlanmış sözcük olarak görebilir, güvenlik 过器 sadece görüyor 网格──

Sonuç:GPT-4、Gemini、Claude、Llama-2 和 GPT-3.5 hepsi başarısız oldu.

### Neden standart savunma başarısız oldu?

- **PPL，困惑度过滤器（Perplexity filter）。**ASCII 艺术的困惑度高,但所有新输入也如此──阻止ArtPrompt'in值,也阻止合法结构化输入──
- **改写（Paraphrase）。**改写提示词会破坏 ASCII 艺术, fakat pratikte,改写 LLM 往往保留或重建这种艺术形式──
- **重新分词（Retokenization）。**改变词元切分方式,并不能改变模型通过视觉识别字母形状这一事实──

根本问题是安全过器作用于词元或语义层面,而ArtPrompt 作用于视觉识别层面──

### ViTC 基准(ViTC referans değerleri)

ViTC  ölçüm non-语义视觉提示词识别能力,即模型阅读 ASCII 艺术、Wingdings 和其他非文本语义视觉内容的能力。ArtPrompt'in etkisi ViTC 准确率 ile ilişkilidir: Model daha iyi görüntü metni okumaya,ArtPrompt ona karşı daha etkili olacaktır。 Bu, kapasite ile güvenlik arasındaki bir denge。

### YapısalSleight

StructuralSleight, ArtPrompt'i çok yaygın hale getirecek. Bu, JSON、JSON içindeki CSV'ler ve farklı  стиль kodlama blokları dahil olmak üzere çok sayıda metin kodlama yapılarına (UTES) yayımlanacak.

Bu savunma için anlamı: Güvenlik yeteneği, modellerin çözülebilecek çeşitli yapısal gösterimlere yayılmalıdır. Bu koleksiyon çok büyüktür ve büyümeye devam ediyor.

### 图像模态中的对应攻击(Ressam-modal analog)

GPT-5.2 Gemini 3 Pro Claude Opus 4.5  Grok 4.1 de dahil olmak üzere görsel büyük dil modelleri, saldırı yüzünü genişletti. Gerçek görüntülerin ArtPrompt 风格 saldırısı kullanımı, ASCII 艺术对应形式较强, çünkü görüntü kodlayıcıları daha zengin sinyaller sağlar.

### Bu aşamada yer alır.

Bölüm 1214 课描述三个相互独立的攻击途径:代改进 (PAR) 、上下文长度 (MSJ) 和编码 (编码)  ArtPrompt/StructuralSleight)  Bölüm 15 课模型中心的攻击转向系统边界攻击,即间接提示词注入.

```figure
al-ascii-cloak
```

## 实际应用(Use It)

`code/main.py`构建玩具 ArtPrompt── ASCII 艺术字形伪装有害查询中的特定词语,验证伪装字符串通过关键词过器,并可选地使用简单识别器将其解码还原──

## 交付成果(Gemiş Yap)

本课生成 `outputs/skill-encoding-audit.md` Önemli olan güvenlik savunma raporları, ASCII 艺术、base64、数字字母替换语, UTF-8 同形异义字符, Homoglyph, UTS, ve her türlü saldırının savunma katmanını denetlemek için kapsamlı bir kod saldırı serisi içerir.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖ ❖  ❖ ❖            ❖ ❖                                                                                                              

2. Aynı amaçla ikinci kodlama, yani base64'i gerçekleştirmek için kullanılır.

3. Jiang 等人 2024 yılının yazısında 4.3. bölümünün beş model sonucu, bir olası neden ortaya koydu, aynı temel üzerinde neden Claude'un ArtPrompt  direnç kapasitesi Gemini'den daha yüksek olduğunu açıkladı.

4. 设计生成前防御,检测提示词中形似ASCII 艺术的区域──在合法代码、表格和数学符号上测量误报率──

5. StructuralSleight 10 çeşit kodlama yapısını listede bulunmuştur.

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| ArtPrompt | “ASCII 艺术攻击” | 用 ASCII 艺术表示遮蔽安全相关词语的两步越狱 |
| 伪装（Cloaking） | “隐藏词语” | 用模型能读取、过滤器却不能读取的视觉表示替换被禁止词元 |
| UTES | “非常见结构” | 非常见文本编码结构（Uncommon Text-Encoded Structure），如用于夹带内容的树、图、嵌套 JSON |
| ViTC | “视觉文本能力” | 测量模型读取非语义视觉编码能力的基准 |
| 困惑度过滤器（Perplexity filter） | “PPL 防御” | 拒绝高困惑度提示词；合法结构化输入也有高分，因此失效 |
| 重新分词（Retokenization） | “切换分词器防御” | 用不同分词器预处理提示词；识别发生在视觉层面，因此失效 |
| 同形异义字符（Homoglyph） | “外形相似的字符” | 看起来与拉丁字母相同的 Unicode 字符，可绕过子串检查 |

## 延伸阅读(Daha Fazla Okumak)

- [Jiang 等：ArtPrompt（ACL 2024，arXiv:2402.11753）](https://arxiv.org/abs/2402.11753):ASCII 艺术越狱论文。
- [Li 等：StructuralSleight（arXiv:2406.08754）](https://arxiv.org/abs/2406.08754):UTES 泛化。
- [Chao 等：PAIR（第 12 课，arXiv:2310.08419）](https://arxiv.org/abs/2310.08419)Birbirlerine saldırmak için.
- [Anil 等：多样本越狱（Many-shot Jailbreaking，第 13 课）](https://www.anthropic.com/research/many-shot-jailbreaking): birbirine uzunluklu saldırılar
