# 推测解码与EGLE(Spekülatör Çözüm ve EAGLE)

> Önbölde büyük dil modeli (Large Language Model,LLM) bir kelime oluşturmak, milyarlarca parametre karşılığı tamamlanmak için eksiksiz bir şekilde ilerlemek gerekir. Bu işlem yeteneği ciddi bir şekilde artmıştır: çoğu zaman, küçük bir model doğru tahmin ederek bir sonraki 35 个词元, büyük bir model sadece bir kelime fiyatı ile tahmin ederek tahmin ederek elde edersiniz.

**Type:** Build
**Languages:** Python (with numpy)
**Prerequisites:** 阶段 10 第 12 课（推理优化）、阶段 10 第 04 课（预训练 Mini-GPT）
**Time:** 约 75 分钟

## 问题(Problem)

70B sınıfı modeller H100'deki tipik çözüme kodunun toplama kapasitesi saniyede 40 80 词元── her kelime tam ön yönlü, yüksek bant genişliği içindeki kayıttan (High Bandwidth Memory, HBM) tüm ağırlığı alır── küçültülen model çıkışını değiştirecek, büyüklükteki miktar da kayıtsal sınırdan geçemez── modellerin her ön yönlü olarak çok fazla kelime çıkışına izin vermedikçe, bunu başarmak zor olacaktır──

Kendi kendine dönüşüm üretimi doğal bir şekilde yapılıyor gibi görünüyor:`x_{t+1} = sample(p(· | x_{1:t}))`︎ ama var 发机: 接下来 个词元大概是 [a, b, c, d],就可以在**大模型的一次前向中**验证全部 5 个位置,接受最长匹配前(Prefix)

Leviathan、Kalai、Mathias(2023,                                                                                                                                                                                                                                                         

## 概念(Konsep)

### 双模型配置(İki Modeldeki Kurulum)

- **目标模型（Target Model）** `M_p`Size gerçekten çok hoş geliyor.`p(x)`- Evet.
- **草稿模型（Draft Model）** `M_q`:小型、快速、質量较低的模型,分布为`q(x)`, büyüklüğü 530 倍──

Her adımda:

1. 草稿模型自归提议 `K`个词元:`x_1, x_2, ..., x_K ~ q`- Evet.
2. 目標模型一次前向并行处理全部 `K+1`个位置,为各提议词元产生 `p(x_k)`- Evet.
3. 按下述修正拒绝采样 (Refusal Sampling) kural, 左向右接受或拒绝各词元,接受最长匹配前──
4. Eğer bir kelime reddedildiyse, değiştirme dağılımından, bir kelime değiştirmeyi durdurur; yoksa,`p(· | x_1...x_K)`额外采样一个奖励词元(Bonus Token)

草稿 tamamen uyumlu hedef, her hedef önde doğru K + 1 词元 elde; eğer ilk pozisyonda yanlış, sadece 1 个.

### 精确性规则 (Düzgünlük Kuralı)

推测解码**在分布上可证明等价于从 p 采样**                                                                                                                                                                                                                                                              

```
对每个草稿词元 x_t：
    r ~ Uniform(0, 1)
    if r < p(x_t) / q(x_t):
        接受 x_t
    else:
        从残差分布采样替代词元：(p - q)+ / ||(p - q)+||_1
        停止
```

İçlerinden `(p - q)+`Bireysel değerlerin doğru bölümünü ifade etmek.`p ≈ q`) zaman, kabul olasılığı yakın 1; nesne; nesne;残差分布 (Respeksiyon)`p`- Evet.

**贪心情况（Greedy Case）。**Temperatür = 0 时, sadece kontrol yapılması gerekiyor `argmax(p) == x_t`◊相等则接受,否则输出 `argmax(p)`Ve durduruldu.

### 预期加速(Beklenmiş hızlanma)

Eğer bir proje modelinin kabul oranı`α`, her hedef için ön planlı değerler:

```math
\mathbb{E}[\text{tokens}] = \frac{1 - \alpha^{K+1}}{1 - \alpha} \qquad K = \text{draft length}, \ \alpha \in [0, 1]
```

- Evet .`α = 0.8, K = 4`时,每次前向得到 `(1 - 0.8^5)/(1 - 0.8) = 3.36`个词元──一轮目标前向总成本约为 `cost_q * K + cost_p`, yani K 步草稿加一次目标验证──若 `cost_p >> cost_q * K`,                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `3.36× / 1 = 3.36×`- Evet.

Gerçek anahtarın sadece `α`, tamamen taslakın ve hedeflerin tam derecede ölçülmesine bağlıdır.

### 训练草稿:蒸(Yöntemin eğitimi: Destillation)

随机小模型不是好草稿──标准方法是从目标模型蒸(Distillation):

1. 选择小架构:70B 目标配约 1B,7B 目标配约 500M。
2. Bu nedenle, bu metin, metin ve metinlerin bir parçası olarak kullanılır.
3. Kulback Leibler 散度(KullbackLeibler Divergence,KL) eğitim taslakı,而非对照真实词元训练──

结果:编程任务 `α`Normalde 0.60.8, doğal dil sohbetleri 0.70.85, üretim sırasında hızlanma 23 倍──

### KİÇİ:树状草稿与特征复用(KİÇİ: Ağaç Çizgi + Özellik Tekrar Kullanımı)

Li、Wei、Zhang、Zhang(2024, EAGLE: 推测采样需要重新思考特征不确定性) standart 推测解码'ın iki etkisini bul:

1. 草稿 K 个串行步骤,每步经过完整网络――但它本可复用最近一次目标验证计算出的特征,即隐藏状态 (Hidden States) ─目标已经算出丰富表示,草稿却从零重新推导――
2. 草稿输出线性链──若改为候选树(每个节点有多猜测),目标就能用树注意力掩码(Tree Attention Mask)

Eagle-1'in değişimi:
- 草稿输入为目标在位置 t 的最终隐藏状态,而非原始词元──
- 草稿架构为1层 Transformer 解码器,而非独立小模型──
- 输出为树,每深度 K = 48 个候选,深度 46──

EAGLE-2(2024) 增加动态树拓(Dynamic Tree Topology):草稿不确定时树更宽,有信心时保持窄,提升 `α_effective`ve test maliyetini artırmıyor.

EAGLE-3(Li 等人,2025,EAGLE-3: geçici eğitim sırasında test genişleten dil modeli düşünce hızlandırması) sabit üst katman özellikleri bağımlılığı kaldırmak, yeni  test sırasında  kaybı eğitim taslakını kullanmak.  EAGLE-3:  EAGLE-2'nin 0.75'den 0.82'ye yükseldiği, EAGLE-2'nin ortalama her sınav sözcük sayısı 3.0'dan 4.5'e yükseldiği için uygulanan eğitim dağıtımını gerçekleştirmek.  EAGLE-3:  EAGLE-3:  EAGLE-3:  EAGLE-3:  EAGLE-3:  EAGLE-3:  EAGLE-3:  EAGLE-2:  EAGLE-2:  EAGLE-2:  EAGLE-2:  EAGLE-2:  EAGLE-2:  EAGLE-2:  EAGLE-2:  EAGLE-2:  EAGLE-2:  EAGLE-2:  EAGLE-2:  EAGLE-2:  EAGLE-2:  EAGLE-2: EAGLE-2: EAGLE-2: EAGLE-2: EAGLE-2: EAGLE-2: EAGLE-2: EAGLE-2: EAGLE-2: EAGLE-2: EAGLE-2: EAGLE-2: EAGLE-2: EAGLE-2: EAGLE-2: EAGLE-2: EAGLE-2: EAGLE-2: EAGLE-2: EAGLE: EAGLE: EAGLE: EAGLE: EAGLE: EAGLE: EAGLE: EAGLE: EAGLE: EAGLE: EAGLE: EAGLE: EAGLE: EAGLE: EAGLE: EAGLE: EAGLE: EAGLE: EAGLE: EAGLE: EAGLE: EAGLE: EAGLE: EAGLE: EAGLE: EAGLE: EAGLE: EAGLE: EAGLE: EAGLE: EAGLE: EAGLE: EAGLE: EAGLE: EAGLE: EAG

### 树注意力验证(Ağaç Dikkat Verifikasyonu)

草稿输出树时,目标用**树注意力掩码**Bir kez daha bir kez daha bir kez daha bir kez daha bir kez daha bir kez daha daha daha daha daha daha fazla bir kez daha daha daha daha daha daha fazla bir kez daha daha daha daha daha daha daha fazla bir kez daha daha daha daha daha daha daha fazla bir kez daha daha daha daha daha daha daha fazla bir kez daha daha daha daha daha daha daha daha fazla bir kez daha daha daha daha daha fazla bir kez daha daha daha fazla bir kez daha daha daha fazla bir kez daha daha daha daha daha fazla bir kez daha daha daha daha daha daha daha fazla bir kez daha daha daha daha daha daha daha daha daha daha daha daha fazla bir kez daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha daha

```
        根（Root）
       /    \
      a      b
     / \    / \
    c  d   e   f
```

Eğer`a, b`Yarışın başlıca adayları,`c, d, e, f`Bu, bir önceki ve sonraki seçeneğin en uzun seçeneği.

### 何时获益,何时不获益 (Ne zaman kazanır, ne zaman kazanmaz)

**获益：**
- 文本可预测的聊天或补充,例如代码、常见英语、结构化输出,`α`Daha yüksek.
- 解码时 GPU 计算能力置,即内存受限(Memory-Bound)阶段,树状草稿可利用空浮点运算能力(Floating-Point Operations,FLOPs)

**亏损或无收益：**
- Yüksek sıcaklıklı tasarım yazısı gibi yüksek kasıtlı çıkış,`α`- Evet .`1/|vocab|`Aşağıya düştü.
- Çok yüksek miktarda servis, toplama işlemi FLOP ile dolu, test alanı çok az.
- 目標模型很小,草稿没有小很多──

生产团队 genellikle rapor: Çatın gerçek tüketimi 23 倍 hızlanır, kod üretimi 35 倍,创意写作接近零收益──

```figure
speculative-decoding
```

## 动手实现(Build It)

`code/main.py`- ...

- 参考实现 `speculative_decode(target, draft, prompt, K, temperature)`, gerçekleştirmek için kesin reddetme kuralları,并验证保持目标分布:相对直接目标采用样式体验 KL < 0.01──
- KANKAR 式树状草稿生成器,核采样, 
- 树注意力掩码构建器,为验证器产生正确因果模式──
- 接受率测试工具,在微型语言模型 (Language Model,LM) 上运行两种方法: GPT-2- ortalamadan 目标蒸 GPT-2-small。

```python
def speculative_step(p_target, q_draft, K, temperature=1.0):
    """One round of speculative decoding. Returns list of accepted tokens."""
    # 1. Draft K tokens
    draft_tokens = []
    q_dists = []
    state = draft_state_init()
    for _ in range(K):
        probs = softmax(q_draft(state) / temperature)
        t = np.random.choice(len(probs), p=probs)
        draft_tokens.append(t)
        q_dists.append(probs)
        state = draft_step(state, t)

    # 2. Target computes p at every drafted position + 1 extra
    p_probs_all = target_forward_batched(p_target, draft_tokens, temperature)

    # 3. Accept/reject left-to-right
    accepted = []
    for k, tok in enumerate(draft_tokens):
        r = np.random.uniform()
        if r < p_probs_all[k][tok] / q_dists[k][tok]:
            accepted.append(tok)
        else:
            residual = np.maximum(p_probs_all[k] - q_dists[k], 0)
            residual /= residual.sum()
            accepted.append(np.random.choice(len(residual), p=residual))
            return accepted
    # 4. All K accepted → sample bonus token from target
    accepted.append(np.random.choice(len(p_probs_all[-1]), p=p_probs_all[-1]))
    return accepted
```

## 使用方法(Yap)

- **vLLM**和 **SGLang**Tüm bu yöntemler, birincil olarak kullanılır.`--speculative-config`传入包含 `method`- Evet.`model`和 `num_speculative_tokens`JSON nesneleri; Eagle-3 nesneleri `"method": "eagle3"`- Evet.
- **NVIDIA TensorRT-LLM**Medusa ve Eagle 樹を応援する
- **参考草稿模型：** `Qwen/Qwen3-0.6B`(Qwen3-32B için 生成草稿)`meta-llama/Llama-3.2-1B-Instruct`(Llama 3.x 70B 生成草稿)
- **Medusa 头（Medusa Heads）**(Cai 等人,2024,Medusa: Based on multiple solutions 推理加速框架): Yazı modelini kullanmak yerine, kendi kendine K 个并行预测头ı artırmak için hedeflenir.

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-speculative-tuning.md`,该技能分析目标模型负载,选择草稿模型、K(草稿长度)、树宽度、温度,以及何时回归普通解码──

## 练习(Eğitimler)

1. 实现精确拒绝规则并实测验证──分别用 `speculative_decode`Yöntem: 10K 样本, hesaplama iki çıkış dağılımının toplam değişim farkı (Total Variation Distance,TV),应小于0.01──

2. 計算加速公式──给定固定 `α`和 `K`, her hedef ön taraftan beklenen sözcük sayısını çizmek,$\alpha \in \lbrace 0.5, 0.7, 0.9 \rbrace$时的最佳 $K$- Evet.

3. 訓練微型草稿──以 124M GPT-2 目的,在 100M 词元上使用 KL 损失蒸 30M GPT-2 草稿──在留出文本上测量 `α`, önümüzdeki yıl 0.60.7♦

4.                                                                                                                                                                                                                                                               

5. 测量失败模式──在温度=1.5'in yüksek asansörlüğünde çalışmalar, gösterim α büyük bir düşüş, ve 草稿开销 nedeniyle algoritma daha yavaş hale gelmektedir──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 目标模型（Target Model） | “大模型” | 希望从中采样的慢速高质量模型，服从 p 分布 |
| 草稿模型（Draft Model） | “推测者” | 小型快速预测器，服从 q 分布，规模小 5–30 倍 |
| K / 草稿长度（Draft Length） | “向前看” | 每轮验证所推测的词元数 |
| α / 接受率（Acceptance Rate） | “命中率” | 每词元草稿提议被接受的概率 |
| 精确拒绝规则（Exact Rejection Rule） | “接受测试” | 保持目标分布的 r < p/q 比较 |
| 残差分布（Residual Distribution） | “修正后的 p-q” | (p - q)+ / ||(p - q)+||_1，拒绝时用于采样的分布 |
| 树状草稿（Tree Drafting） | “分支推测” | 草稿输出候选树，用树结构注意力掩码一次验证 |
| 树注意力掩码（Tree Attention Mask） | “拓扑掩码” | 编码树拓扑的因果掩码，各节点只关注祖先 |
| Medusa 头（Medusa Heads） | “并行头” | 在目标本身增加 K 个预测头，不需要独立草稿模型 |
| EAGLE 特征复用（EAGLE Feature Reuse） | “隐藏状态草稿” | 输入为目标最后隐藏状态而非原始词元，从而缩小草稿 |
| 测试时模拟损失（Test-Time Simulation Loss） | “EAGLE-3 训练” | 用匹配目标测试时分布的输出训练草稿，而非教师强制 |

## 延伸阅读(Daha Fazla Okumak)

- [Leviathan、Kalai、Matias，2023：通过推测解码实现 Transformer 快速推理](https://arxiv.org/abs/2211.17192):精确拒绝规则及理论加速分析──
- [Chen、Borgeaud、Irving 等人，2023：用推测采样加速大语言模型解码](https://arxiv.org/abs/2302.01318)DeepMind 同期推测采样论文──
- [Cai、Li、Geng、Wang、Wang、Zhu、Dao，2024：Medusa，基于多个解码头的简单 LLM 推理加速框架](https://arxiv.org/abs/2401.10774)Çekilme:                                                                                                                                                                                                                                                             
- [Li、Wei、Zhang、Zhang，2024：EAGLE，推测采样需要重新思考特征不确定性](https://arxiv.org/abs/2401.15077): 特徴复用和树状草稿──
- [Li 等人，2024：EAGLE-2，通过动态草稿树加速语言模型推理](https://arxiv.org/abs/2406.16858):动态树拓──
- [Li 等人，2025：EAGLE-3，通过训练时测试扩大大语言模型推理加速](https://arxiv.org/abs/2503.01840): eğitim ve test dağılım uyumlu
- [Fu、Haotian、Peng 等人，2024：用前瞻解码打破 LLM 推理的顺序依赖](https://arxiv.org/abs/2402.02057):雅可比(Jacobi) /前解码(Lookahead Dekoding), hiç gerek yok
