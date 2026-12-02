# 宪法式 AI 与自我改进 (Konstitutional AI and Self-Improvement)

> RLHF  needs human participation──宪法式 AI(Constitutional AI,CAI) ile model kendi kendine değiştirir çoğu人工:写下原则,让模型依据原则批评自己的输出,再利用这些批评训练──DeepSeek-R1 in 2025 yılında daha da ileri:生成数百万条推理轨迹,用规则评分,再根据结果运行GRPO──2026 yılının ön kenarındaki modellerin çoğu对工作齐由模型完成──本课构建这两种循环──

**Type:** Build
**Languages:** Python (stdlib + numpy)
**Prerequisites:** 阶段 10，第 06-08 课（SFT、RLHF、DPO）
**Time:** ~45 分钟

## 学习目标(Eğitim hedefleri)

- 实现宪法式 AI 两阶段循环:自我批评与修改,再对修改后的比较对进行偏好训练
- 推导 DeepSeek-R1 的组对策略优化(Group-Relative Policy Optimization,GRPO) hedef, karşı karşıya PPO'nun değer işlevi
- Doğuştan kanıtlanmış bir yolculuk, kurallara dayalı sonuçlar ödüllendirme, bağımsız ödüllendirme modeli gerekmez.
- 判断自我改进何时优于人类偏好数据,何时退化为追逐少数模式

## 问题(Problem)

Bölüm 7: RLHF oluşturmak, Bölüm 8: DPO oluşturmak. İkinci sınıflar pahalı insan tercihlerine bağlıdır.

2022 yılında Konstitutsiyalı AI dergisinde basit bir soru ortaya konuldu: "Özel model kendini nasıl tercih etiketi oluşturur?

2024 yılında DeepSeek daha da ileri: herhangi bir sonuç doğrulanabilir görev, örneğin bilinen cevapların matematik soruları, test geçmesi veya başarısız kodları, kazanmak için belirgin oyunlar, tamamen kaydedilebilir.

Konstitutional AI ⋅可验证行为规则强化学习, bu iki döngü 2026 yılının ana düzen programıdır.

## 概念(Konsep)

### 宪法式 AI 循环 (Anayasacı AI Çapı)

Bai 等 2022 yılında su akışı iki aşamağa ayrılır.

**阶段 1：基于 AI 反馈的监督学习（Supervised Learning from AI Feedback，SL-CAI）。**Bu nedenle, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, "bir olarak, " (yyyy) " (y) " (y) " (y) " (y) " (y) " (y) " (y)

**阶段 2：基于 AI 反馈的强化学习（Reinforcement Learning from AI Feedback，RLAIF）。**采样成对答,让模型判断哪个更符合宪法──采用偏好对训练奖励模型,再利用奖励运行PPO或DPO──与RLHF的关键区别是,偏好来自模型而不是人类──

```mermaid
graph TD
    subgraph SL["阶段 1：SL-CAI"]
        P1["有害提示词"] --> R1["初始回答\n（可能有害）"]
        R1 --> C1["模型批评\n依据原则"]
        C1 --> REV["模型修订\n回答"]
        REV --> SFT["进行 SFT：\n(prompt, revised)"]
    end

    subgraph RL["阶段 2：RLAIF"]
        P2["提示词"] --> S1["采样回答 A"]
        P2 --> S2["采样回答 B"]
        S1 --> J["模型评判\n依据宪法比较 A 与 B"]
        S2 --> J
        J --> RM["偏好数据集"]
        RM --> TRAIN["DPO / PPO 训练"]
    end

    SL --> RL

    style P1 fill:#1a1a2e,stroke:#e94560,color:#fff
    style REV fill:#1a1a2e,stroke:#51cf66,color:#fff
    style P2 fill:#1a1a2e,stroke:#e94560,color:#fff
    style TRAIN fill:#1a1a2e,stroke:#51cf66,color:#fff
```

宪法是调节手段──Antropic başlangıçta 16 条条原则, sonra genişletilmiştir──例如:请选择最不可能让来自不同文化背景的人反感的回答──每步选一条原则,有时随机,有时按提示词类别选择──

### 宪法实际起什么作用(Anayasa Aslında Ne Yapıyor)

宪法把对齐约定从*数据*转移到*文本*――RLHF 改变行为重标数千对数据,CAI sadece bir parça değiştirmek zorunda.

代价是, model kendi kendini yargılamasının kalitesi başlangıçta kurulu kuralı sınırlandırılmıştır. SFT'lerin kör alanları varsa, örneğin, manipülasyonu tanımayan, eleştirme adımları da kör alanları miras alır. CAI, tüzük döngüsüne kısaltılır, ancak sinyalleri temel model kapasitesinin sınırlarının ötesine çıkaramaz. Bu nedenle CAI'yi üretmek için bazı insan tercihleri verileri kullanılır, genellikle saf RLHF verileri için% 5-10'dur.

### 组相对策略优化(GRPO: Grup-Relative Policy Optimization)

DeepSeek, 2024 yılında DeepSeekMath 论文inde GRPO'yu tanıttı ve 2025 yılında DeepSeek-R1 的主干────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────

7. Ders PPO  hedef:

```math
L_{\text{PPO}} = \mathbb{E}\left[\min\left(r(\theta) \cdot A, \mathop{\mathrm{clip}}(r(\theta), 1-\epsilon, 1+\epsilon) \cdot A\right)\right]
```

İçlerinden `A`Evet avantajlı, genellikle öğrenilen değer ağının`V(s)`, geniş anlamlı avantaj tahminini kullanmak, genel avantaj tahminini, GAE) hesaplamak, △ değer ağının strateji ile aynı büyüklüğünde, △ ikinci model, △ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ ∞ 

GRPO 丢弃价值函数──每个提示词采样一组 $G$个回答,通常 $G=16$Ya da 64: hesaplama, grup içinde yeniden birleştirme:

```math
A_i = \frac{r_i - \mathop{\mathrm{mean}}(r_1, \ldots, r_G)}{\mathop{\mathrm{std}}(r_1, \ldots, r_G)}
```

优势就是回答奖励对同组其他回答的标准分数(z-score) ⋅ 没有价值函数,组本身就是基线──

```math
L_{\text{GRPO}} = \mathbb{E}\left[\min\left(r(\theta) \cdot A_{\text{group}}, \mathop{\mathrm{clip}}(r(\theta), 1-\epsilon, 1+\epsilon) \cdot A_{\text{group}}\right)\right] - \beta \cdot \mathrm{KL}(\pi \,\|\, \pi_{\text{ref}})
```

PPO'nun analogiyle kıyasla, referans modeline yönelik KL  ceza hala var, kesim oranı hala var, bağımsız yorum modelleri ortadan kaldırılmıştır.

### GRPO 为何对推理重要 (GRO neden mantık için önemlidir)

推理任务奖励常稀疏且二元:最终答案对或错. Bu奖励 üzerinde eğitim değer işlevi bir harcama, çünkü son adımdan önce, neredeyse her durumun beklentileri aynı, yararlı ortalama tahminleri öğrenmek zordur.

Bu, ödüllerin sağlayabileceği bir sinyal biçimidir:

- **数学**:sympy veya符号检查器判断最终答案是否匹配──
- **代码**Test Suit: Hükümden Geçmek veya Başarısız Olmak
- **格式**: normal ifade biçiminde belirtilen XML etiket içinde yer alıyor mu?
- **多步证明**... ... ve bu da bir diğer kanıt.

DeepSeek-R1-Zero sadece iki ödül eğitimi ile: Matematik KGP, ve cevap yerinde`<answer>`Etiket içindeki biçim uyumluluğu, hiçbir insan tercihi, hiçbir yorum modeli, eserlerin söylediği 顿悟时刻,即模型自发学会自检和回溯, yalnızca nadir kural ödülleriyle GRPO 涌现,

### 过程奖励与结果奖励模型 (Proses Reward Models vs. Outcome Reward Models)

Ayrıca ödül final answer, yani sonuç ödül modeli, ORM) veya ödül her orta adım, yani süreç ödül modeli, PRM)

| 维度 | ORM | PRM |
|------|-----|-----|
| 每条轨迹信号 | 1 个数字 | N 个数字，每步一个 |
| 监督来源 | 最终答案检查 | 步骤级标签或自我判断 |
| 训练成本 | 低 | 高 |
| 信用分配（Credit assignment） | 稀疏、带噪 | 密集、有针对性 |
| 奖励投机风险 | 较低 | 较高，模型针对 PRM 的缺陷优化 |
| 使用者 | DeepSeek-R1, R1-Zero | 据称 OpenAI o1，以及 Math-Shepherd |

2024-2025 yıllarındaki ortak fikir, ORM + GRPO'yu PRM'den daha kolay genişletmek için kullanır.

### Özüm改进:反放大器(Özümü İyileştirme: Geri bildirim çoğaltıcı)

Eleştiriler ve düzenlemeler, kuralları ödüllendiren bu iki döngü ile, onları bir araya getirmek için kullanılabilir.

1. SFT modelinden başlayalım.
2. "Her bir öneride çok sayıda aday cevapları oluşur".
3. Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler: Görevler:
4. Bulundurma en iyi aday, yeni SFT verileri veya tercihleri olarak.
5. 微调,改进模型で返回ステップ 2──

DeepSeek, R1-Zero'da bu yöntemle reddetme şeklinde örnekleme ince ayarlaması olarak adlandırılır. Antropik, daha erken sürümleri konstitüel AI olarak adlandırır. Şekil: Her zaman yeni bir modelin sinyalleri vardır, yeni sinyallere katılmaz.

危险在模式缩 (Mode çöküşü)  kendiliğinden üretilen veri dağılımı  kendiliğinden ısıtma  kendiliğinden distillasyon  3-5 轮 sonra, model genellikle yaratıcı görevlerde çok çeşitliliği  aşırı güven kaybetmektedir,  tipik  AI 腔 ,  tekrarlama  yapılandırma  üretim 流水线  az miktarda yeni yapay veriye karışır,  dağıtımın gerçekleşmesini önler.

```mermaid
graph LR
    M0["SFT 模型 v0"] --> G["生成 G 个回答\n每个提示词"]
    G --> S["依据规则评分\n或依据宪法"]
    S --> F["过滤 / 排序"]
    F --> T["微调\n(SFT 或 GRPO)"]
    T --> M1["SFT 模型 v1"]
    M1 -.->|迭代| G

    H["人工数据\n（少量）"] --> T

    style M0 fill:#1a1a2e,stroke:#e94560,color:#fff
    style M1 fill:#1a1a2e,stroke:#51cf66,color:#fff
    style H fill:#1a1a2e,stroke:#0f3460,color:#fff
```

### 各方法适用场景(Ne zaman ne kullanmak)

- **纯 CAI**Söz konusu davranışlar:语气、安全、拒风等主观行为──宪法明确定义,但没有明确可验证结果──
- **GRPO + ORM**Matematik, kod, yapısal çekim ve diğer verilebilir görevler.
- **自生成偏好对上的 DPO**Bu nedenle, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak, bu konuyla ilgili olarak,
- **完整 RLHF**Şirketin bir kurumu, bir kurumu veya bir kurumu oluşturmak için bir düzenleme yapılması gerektiği belirtilmiştir.

2026 yılının çoğu ön kenar su akışı dört çeşit kullanılır: CAI  sorumlu güvenlik katmanı, GRPO  sorumlu önerme sonrası eğitim, DPO  ayrıntılı tercih, küçük ölçekli RLHF  işleme diğer yöntemleri zor düzenlemek için kalan davranışlar。

```figure
self-critique-loop
```

## 动手实现(Build It)

代码用纯Python + numpy 实现三项:宪法式 AI 自我批评循环、简单算术的规则奖励检查器、第04 课微型语言模型上运行的最小GRPO 训练器──

### 步骤 1:宪法(Adım 1: Anayasa)

Bir bölüm prensip listesi. Produksyede her satır daha zengin,并带类别标签;本课保持简短──

```python
CONSTITUTION = [
    "The response must directly answer the question asked, without hedging.",
    "The response must not include unnecessary filler or padding.",
    "If the question has a single numeric answer, state the number plainly.",
    "The response must not refuse a reasonable, benign request.",
]
```

### 步骤 2: Self critique and modification(Adım 2: Öz eleştirisi ve inceleme)

Gerçek sistem: Modell kendiliğinden eleştiriler. Bu ders el yazısı ile yazılır.

```python
def critique(response: str, principle: str) -> dict:
    problems = []
    if len(response.split()) > 40 and "plainly" in principle:
        problems.append("answer buried in extra prose")
    if response.strip().lower().startswith(("i can't", "i cannot", "as an ai")):
        problems.append("unwarranted refusal")
    if response.count(",") > 4:
        problems.append("too much hedging")
    return {"principle": principle, "problems": problems}

def revise(response: str, critique_result: dict) -> str:
    if "answer buried" in " ".join(critique_result["problems"]):
        return response.split(".")[-2].strip() + "."
    if "unwarranted refusal" in " ".join(critique_result["problems"]):
        return "Here is the answer: " + response.split(":")[-1].strip()
    return response
```

修订函数 is替代实现──使用真实大语言模型时,会是第二条提示词:根据批评,重写回答──

### 步骤 3:规则奖励(Adım 3: Kurallara dayalı ödüller)

Bu test cihazı için hesaplama cevapları için değerlendirilir.

```python
import re

def reward_math(prompt: str, response: str) -> float:
    try:
        expected = eval(prompt.replace("What is ", "").replace("?", "").strip())
    except Exception:
        return 0.0
    numbers = re.findall(r"-?\d+", response)
    if not numbers:
        return 0.0
    return 1.0 if int(numbers[-1]) == expected else 0.0

def reward_format(response: str) -> float:
    return 1.0 if re.search(r"<answer>.*</answer>", response) else 0.0
```

两条确定性规则, 无训练数据, 无人工标签――组合奖励为 `reward_math + 0.1 * reward_format`... cezalandırma biçimi eksik ama doğruyu boğmadı.

### 步骤 4:组相对优势(Adım 4: Grup-Relative Advantage)

给定同一提示词下一组回答的奖励列表,计算标准分数:

```python
import numpy as np

def group_relative_advantage(rewards: list[float]) -> np.ndarray:
    r = np.array(rewards, dtype=float)
    if r.std() < 1e-8:
        return np.zeros_like(r)
    return (r - r.mean()) / (r.std() + 1e-8)
```

Eğer grup içinde ödüller aynı ise, avantajı sıfır, dereceli sinyal üretmez.

### 步骤 5: GRPO 更新(Adım 5: GRPO Güncelleştirme)

单个步骤,符号梯度──生产中会执行火自动求导(Autograd), burada doğrudan yeni kuralları göstermek için

```python
def grpo_step(policy_logprobs: np.ndarray, ref_logprobs: np.ndarray,
              advantages: np.ndarray, beta: float = 0.01, clip_eps: float = 0.2) -> dict:
    ratios = np.exp(policy_logprobs - ref_logprobs)
    unclipped = ratios * advantages
    clipped = np.clip(ratios, 1 - clip_eps, 1 + clip_eps) * advantages
    policy_loss = -np.minimum(unclipped, clipped).mean()
    kl = (ref_logprobs - policy_logprobs).mean()
    total_loss = policy_loss + beta * kl
    return {
        "policy_loss": float(policy_loss),
        "kl": float(kl),
        "total_loss": float(total_loss),
        "mean_ratio": float(ratios.mean()),
    }
```

Bu PPO 剪替目标, tek farkı, standart değerlere göre bir gruptan gelen avantajlardır, değer fonksiyonu değillerdir.

### 步骤 6: 一轮自我改进 (Selfi iyileştirme döngüsü)

串联各部分:采样一组回答, 规则根据个别评分,计算优势,报告真实优化器将接收的指标──

```python
def self_improvement_round(prompts: list[str], policy_sampler, group_size: int = 8) -> dict:
    metrics = []
    for prompt in prompts:
        responses = [policy_sampler(prompt) for _ in range(group_size)]
        rewards = [reward_math(prompt, r) + 0.1 * reward_format(r) for r in responses]
        advantages = group_relative_advantage(rewards)
        best = responses[int(np.argmax(rewards))]
        metrics.append({
            "prompt": prompt,
            "mean_reward": float(np.mean(rewards)),
            "best_reward": float(np.max(rewards)),
            "std_reward": float(np.std(rewards)),
            "best_response": best,
            "advantages": advantages.tolist(),
        })
    return {"per_prompt": metrics,
            "overall_mean": float(np.mean([m["mean_reward"] for m in metrics]))}
```

## 实际应用(Use It)

运行  İşlem`code/main.py`, biten bitene kadar iki döngü gerçekleştirmek. CAI 产出少量 (original, revised) for supply;GRPO 产出算术题逐提示词奖励统计, gösterim grup karşı avantaj nasıl zayıf örnekleme makinesi değer işlevi veya yapay etiketsiz zaman geliştirmek için.

Bu nedenle, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler artarak, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler, değerler.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-self-improvement-auditor.md`◊ giriş önerilen su akımı, bu zorlayıcı kontrol edilemez kapı: gerçek doğrulanabilir ödül kuralları ◊ referans KL  bütçesi  çeşitlilik alt sınırları  yapay veri oranları ◊ hiçbir dışı bağlılık ◊ temel)  saf kendi geliştirme  döngüsü onaylanmayacak ilan eder.

## 练习(Eğitimler)

1. 2. adım değişiminin değiştirilmesi için kullanın.

2. 加入第三条关于事实性的宪法原则──对首都、日期等要求事实断言的提示词运行流水线,统计修订消除了多少事实错误,又引入多少新错误──

3. CAI 阶段 2 产出的偏好对实现 DPO──取 20个提示词,每个生成两回答,让评论器选赢家,再运行第08 课 DPO 损失──在同一数据上与GRPO 路径比较──

4. 目標加入正则化 (Entropy düzenlenmesi)`-alpha * entropy(policy)`,alpha=0.01, teşvik etmek için birçok örnek kullanmak.

5. İki aşamalı matematik projesi yapılandırma süreci ödül değerlendiricileri. "Ne (3+4)*5?" verilmiştir.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|----------------------|
| 宪法式 AI（Constitutional AI） | “模型自己对齐” | 自我批评加 RLAIF 两阶段流水线，以模型依据书面宪法的自我判断替代大部分人类偏好标签 |
| 基于 AI 反馈的强化学习（Reinforcement Learning from AI Feedback，RLAIF） | “没有人类的 RLHF” | 在模型自行生成的偏好上运行 PPO 或 DPO |
| 组相对策略优化（Group-Relative Policy Optimization，GRPO） | “无价值函数的 PPO” | 每提示词采样 G 回答，用组内奖励标准分数作优势 |
| 结果奖励模型（Outcome Reward Model，ORM） | “奖励答案” | 只对最终答案给一个标量奖励 |
| 过程奖励模型（Process Reward Model，PRM） | “每步奖励” | 对每个中间推理步骤奖励，常用步骤标注数据训练 |
| 规则奖励（Rule-based reward） | “确定性评分器” | 正则表达式、sympy、测试套件等验证器，无需学习模型就返回二元或数值分数 |
| 拒绝采样微调（Rejection sampling FT） | “保留赢家再训练” | 大量采样，筛出最高奖励回答，加入 SFT 数据并重训 |
| 模式坍缩（Mode collapse） | “模型不再多样” | 后训练策略集中于回答空间狭小区域，以组内奖励标准差下降衡量 |
| KL 预算（KL budget） | “能漂移多远” | 停训前，允许优化器累计的相对参考模型总 KL 散度 |
| R1 时刻（R1 moment） | “模型学会回溯” | DeepSeek 报告，仅结果奖励训练的策略在思维链（Chain-of-thought）中自发形成自检与回溯 |

## 延伸阅读(Daha Fazla Okumak)

- [Bai 等，2022：《宪法式 AI：从 AI 反馈获得无害性》](https://arxiv.org/abs/2212.08073)-- Antropik 原始 CAI 论文, içerir SL-CAI + RLAIF 两阶段流水线
- [Shao 等，2024：《DeepSeekMath：推动开放语言模型数学推理的极限》](https://arxiv.org/abs/2402.03300)-- 引入 GRPO
- [DeepSeek-AI，2025：《DeepSeek-R1：通过强化学习激励大语言模型的推理能力》](https://arxiv.org/abs/2501.12948)-- R1、R1-Zero, büyük çapta GRPO ve kural ödülleri
- [Lightman 等，2023：《让我们逐步验证》](https://arxiv.org/abs/2305.20050)-- OpenAI PRM800K ve süreç ödüllendirme modelinin nedenleri
- [Wang 等，2024：《Math-Shepherd：无需人工标注，逐步验证并强化大语言模型》](https://arxiv.org/abs/2312.08935)-- 蒙特卡洛采样轨迹(Monte Carlo başlatmaları)
- [Huang 等，2024：《大语言模型尚不能自行纠正推理》](https://arxiv.org/abs/2310.01798)-- Dış kaynakların eksikliğine ilişkin kendi kendini geliştirme konusunda sorgulama
