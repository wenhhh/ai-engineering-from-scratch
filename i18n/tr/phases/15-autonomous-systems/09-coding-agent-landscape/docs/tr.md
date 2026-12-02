# Öz主编程智能体版图(Autonom Kodlama Ajanı Manzarası,2026)

> SWE-bench Verified, üç yıl içinde %4'ten %80.9'a yükseldi. Aynı Claude Sonnet 4.5'in SWE-agent v1'de %43.2'e yükseldi. Cline bağımsız modunda %59.8'e ulaştı. Model çevresindeki支 framework bugün modelin kendisiyle aynı derecede önemlidir. OpenHands (şimdi OpenDevin) en aktif MIT lisans platformu, CodeAct'i doğrudan Python hareketlerini gerçekleştirmek için kullanıyor. JSON aracı yerine.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，CodeAct 与 JSON 工具调用对比）
**Prerequisites:** 阶段 14 · 07（工具使用，Tool use），阶段 15 · 01（长时程智能体，Long-horizon agents）
**Time:** ~45 分钟

## 问题(Problem)

 Hangi programlama akıllı vücut en iyi                                                                                                                                                                                                                                                          

2022'den 2026'ya kadar, endüstriler, kontrol katmanı, planlamacı, çanta, edit verification döngüsü, karşı  biçimi, dahil olmak üzere çok önemli bir yapı olarak fark etti. Claude Sonnet 4.5 配 SWE-agent v1, SWE-bençinde Verified elde etti 43.2%; aynı model Cline bağımsız çerçeveye yerleştirildi, elde etti 59.8%;;

Diğer bir sorun ise, temel hazırlık sonuçları yakın ve sonra, pratik yeteneklerin geri adımlarını gizleyebilir. SWE-benç Verified has approached 和, difficulty distribution in the middle of the simple tasks. 500 sorunun 161 sorunu sadece ≤2 行 değiştirilmelidir.

## 概念(Konsep)

### Bir paragraf, SWE-bench, bir paragraf)

SWE-bench(Jimenez等) GitHub'un gerçek düzeltmelerini kullanmak, 10 ̊ üzerinde düzeltmeler gerektirir. SWE-bench Verified(OpenAI,2024) ise, gizemli ve sorunlu görevleri kaldırmak için 500 ̊ dizisi, değiştirilmiştir.

### 2022 → 2026 曲线实际展示了什么(2022 → 2026 eğri aslında ne gösterir)

- **2022**:研究模型在原始 SWE-bench 上约 ~4%──
- **2024**:GPT-4 + Devin 式框架 ~ ~ 14%;SWE-agent ~ ~ 12%
- **2025**SWE-Agent Ortalama Claude 3.5/3.7 Sonet  40 55% 
- **2026**:Claude Sonnet 4.5 及前沿竞争者在SWE-bench Verified 达到7080%+──Epoch AI 排行榜实时跟踪──

斜率 üç birbirinden toplanan kaynağından geliyor: daha iyi temel model, daha iyi çerçeve, daha iyi temel, daha iyi bir temel, daha iyi bir ses çıkarma, daha iyi bir ses çıkarma, daha iyi bir ses çıkarma, daha iyi bir ses çıkarma, daha iyi bir ses çıkarma, daha iyi bir ses çıkarma, daha iyi bir ses çıkarma, daha iyi bir ses çıkarma ve daha iyi bir ses çıkarma.

### CodeAct ile JSON 工具调用(CodeAct vs JSON araç çağrıları)

OpenHands(All-Hands-AI,arXiv:2407.16741,原 OpenDevin) belirli bir yapısal seçeneği kullanır:模型不输出由宿主解码执行的JSON工具调用,而输出Python代码,由Jupyter 风格内核在沙箱运行──智能体能在一个动作中遍历文件、串联工具、捕获自身异常──

权衡如下:

- **JSON 工具调用（JSON tool calls）**Her seferinde bir sıra, kolay denetim, sınırlı bir yapılama yeteneği, her seferinde açık bir denetim aracılığıyla yapılan bir düzenleme nedeniyle,
- **CodeAct**Bir hareket tamamlanmış bir süreç olabilir; bir araya getirmek; bir sandıkın güçlenmesi gerekir.

两种架构都投入生产――CodeAct 在开放平台(OpenHands、smolagents) 主导; JSON 工具调用仍主导执行器受服务商控制的托管服务(Anthropic Managed Agents、OpenAI Asistences)

### 2026 yılın çerçevesinde (Şekiller 2026 manzarasında)

| 框架 | 许可证 | 执行模型 | 显著特点 |
|---|---|---|---|
| OpenHands（OpenDevin） | MIT | Docker 中的 CodeAct | 最活跃开放平台；事件流可重放 |
| SWE-agent | MIT | 智能体计算机接口（Agent-Computer Interface，ACI） | 首个端到端 SWE-bench 框架 |
| Aider | Apache-2 | 通过差异补丁编辑本地仓库 | 框架精简，较少出现能力退步 |
| Cline | Apache-2 | 带工具策略的 VS Code 智能体 | Sonnet 4.5 上得分最高的开放框架 |
| Devin（Cognition） | 专有 | 托管虚拟机 + 规划器 | 首个“AI 软件工程师”产品类别 |
| Claude Code | 专有 | 权限模式 + 例行任务 | 第 10 课详述其智能体循环 |

### 支框架为何起主导作用 (Satırlama neden üstünlük kazanıyor)

Programlama ve çalışma biçimi: 1. sınıf, güvenilirlik, aşamalar arasında birikim;

1. **检索（Retrieval）**Bu sorunu çözmek için, bir sürü yardımcı biraderin depoya yerleştirilmesi ve bu sorunun çözülmesi için biraderin biraderin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinin biraderinde bulunması ile biraderin biraderin biraderin biraderin biraderin biraderin biraderin biraderin biraderin biraderin biraderin biraderin biraderin biraderin biraderin biraderin biraderin biraderin biraderin biraderin biraderin biraderin biraderin biraderin biraderin biraderin biraderin.
2. **验证器循环（Verifier loop）**Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çekilme: Çilme: Çilme: Çilme Çilme Çilme Çilme Çilme Çilme Çilme Çilme Çilme Çilme Çilme Çilme Çilme Çilme Çilme Çilme Çilme Çilme Çilme Çilme Çilme Çilme Çilme Çil Çilme Çilme Çilme Çilme Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç Ç
3. **故障遏制（Failure containment）**Bu model, iki ürün gibi görünen, kanıtlanmayan bir döngü ile oluşur.

### 基准和与真实分布 (Benchmark doymuşluğu ve gerçek dağılım)

OpenHands yazarı ve Epoch AI'nin belirttiği gibi,SWE-bench Verified has a simple task尾部:500 题 out of 161 题 only needs 12 行修改──高分部分由此驱动──SWE-bench Pro 限定 10 行以上修改,即使前沿系统也只得到2359%──你的生产分布几乎肯定更接近Pro,而不是 Verified──

Bu seçeneğe göre, akıllı bedenin kendi beklenmedik eksiklikler listesinden bir dizi zorluk seçilmesi gerekir Pro gibi görevlere benzer testler yapılması için.

```figure
a5-scaffold-delta
```

## 实际应用(Use It)

`code/main.py`Sıkı bir görev dağılımında iki oyuncak çerçevesine karşı karşı:

1. Her seferinde bir hareket yapıyoruz.**JSON 工具调用**Çerçeve
2. Her hareket Python ' un küçük bir bölümünü çıkarabilir .**CodeAct**Çerçeve

两者都使用模型(确定性规则),从而将框架差异与模型质量分离──输出展示,CodeAct daha az kez daha fazla görev çözmek için kullanılır,代价是单动作影响范围(Blast radius)更大──

## 交付成果(Gemiş Yap)

`outputs/skill-scaffold-audit.md` Çerçeve ön denetim: inceleme kalitesi, verici olup olmadığını, sandık ayrımı, temel hazırlık ve dağılım uyumluluğu

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py` Aynı görev topluluğunda, her çerçeve ne kadar zaman kullanır?

2. 阅读OpenHands 论文(arXiv:2407.16741)。论文 CodeAct'in karmaşık görevlerde JSON 工具调用'tan üstün olduğunu belirtir.

3. Bu nedenle, bir programın bir parçası olarak, bir programın bir parçası olarak, bir programın bir parçası olarak, bir programın bir parçası olarak, bir programın bir parçası olarak, bir programın bir parçası olarak, bir programın bir parçası olarak, bir programın bir parçası olarak, bir programın bir parçası olarak, bir programın bir parçası olarak, bir programın bir parçası olarak, bir programın bir parçası olarak, bir programın bir parçası olarak, bir programın bir parçası olarak, bir programın bir parçası olarak, bir programın bir parçası olarak, bir programın bir parçası olarak, bir programın bir parçası olarak, bir programın bir parçası olarak, bir programın bir parçası olarak, bir programın bir parçası olarak, bir programın bir parçası olarak, bir programın bir parçası olarak, bir programın bir parçası olarak, bir programın bir parçası olarak, bir programın bir diğerine, bir programın bir diğerinden, bir diğerine, bir diğerine, bir diğer bir diğerine, bir diğer bir diğerine, bir diğer bir diğerine, bir diğer bir diğerine, bir diğer bir diğerine, bir diğer bir diğerine, bir diğer bir diğer diğer diğerine, bir diğer diğer bir diğerine, bir diğer diğer diğer diğerine, bir diğer diğer diğer diğer diğer, diğer diğer diğer diğer diğer, diğer diğer diğer diğer, diğer diğer diğer diğer, diğer diğer diğer, diğer diğer diğer, diğer diğer, diğer diğer, diğer diğer diğer, diğer diğer, diğer diğer, diğer diğer, diğer diğer, diğer diğer diğer, diğer, diğer diğer, diğer diğer, diğer diğer, diğer diğer diğer, diğer, diğer diğer, diğer diğer, diğer, diğer diğer diğer, diğer, diğer, diğer diğer, diğer diğer, diğer, diğer, diğer diğer, diğer diğer, diğer, diğer, diğer diğer, diğer, diğer, diğer, diğer, diğer, diğer diğer, diğer, diğer diğer diğer, diğer, diğer, diğer, diğer, diğer, diğer, diğer, diğer, diğer, diğer diğer, diğer, diğer, diğer diğer diğer, diğer, diğer, diğer, diğer, diğer, diğer, diğer, diğer, diğer diğer, diğer, diğer, diğer diğer, diğer, diğer, diğer, diğer, diğer, diğer, diğer, diğer, diğer, diğer diğer, diğer, diğer, diğer, diğer, diğer, diğer, diğer, diğer, diğer, diğer, diğer, diğer, diğer, diğer, diğer, diğer, diğer, diğer, diğer, diğer, diğer, diğer,

4. SWE-bench Verified 161 个单文件、12 行任务──构建排除它们的分数,排行榜如何重排?

5. 阅读 OpenAI介绍 SWE-bench Verified,解释移除模糊任务的具体方法,并指出选会遗漏的一类任务──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| SWE-bench | “编程基准” | 带真实补丁和测试套件的真实 GitHub 问题 |
| SWE-bench Verified | “清洗后的子集” | 500 个人工筛选任务，仍含简单任务尾部 |
| SWE-bench Pro | “更难子集” | 10 行以上修改；前沿模型为 23–59% |
| CodeAct | “代码即动作（Code-as-action）” | 智能体输出 Python，Jupyter 风格内核在沙箱执行 |
| JSON 工具调用（JSON tool call） | “函数调用（Function calling）” | 每个动作是执行前校验的结构化 JSON 载荷 |
| 支撑框架（Scaffold） | “智能体框架” | 基础模型周围的检索 + 规划器 + 执行器 + 验证器循环 |
| 智能体计算机接口（ACI，Agent-Computer Interface） | “SWE-agent 的格式” | 为 LLM 易用性而非人类 shell 设计的命令集 |
| 验证器循环（Verifier loop） | “测试并重试” | 运行测试、读输出、修订补丁；模型之外最大的可靠性增益 |

## 延伸阅读(Daha Fazla Okumak)

- [Jimenez 等：SWE-bench](https://www.swebench.com/):原始基准与方法──
- [OpenAI：介绍 SWE-bench Verified](https://openai.com/index/introducing-swe-bench-verified/)Nasıl yapılır?
- [Wang 等：OpenHands，面向 AI 软件开发者的开放平台](https://arxiv.org/abs/2407.16741)CodeAct 架构与事件流设计──
- [Epoch AI：SWE-bench 排行榜](https://epoch.ai/benchmarks)Gerçekten takip et.
- [Anthropic：衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy):长时程编程智能体可靠性框架──
