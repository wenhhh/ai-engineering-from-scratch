# 编写保留判断空间的规格(Hükümün korunması için spesifikasyonlar yazın)

> Bu, bir oyunun değil, bir kararın sınırıdır.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 50 课
**Time:** 约 75 分钟

## 学习目标(Eğitim hedefleri)

- 区分成效、不变量、例、非目标与证明──
- Kararları belirlemek için bir sınır belirlemek veya görevlendirmek gerekir.
- Bu nedenle, bu seçenekler, daha düşük maliyetli ve daha da düşük bir seçim yaparak, daha fazla bilgi sahibi olma imkanı sağlayacaktır.
- 后果或公开行为改变时要求人工检查点──

## İki kötü son (İki kötü son)

规范不足的任务迫使智能体猜测系统的实际要求;规范不足的任务则使它按照可能已经出错的设计实现.

Kullanılabilir orta yol:

| 方面 | 用途 |
|---|---|
| 成效（Outcome） | 可观察结果 |
| 不变量（Invariants） | 必须始终成立的条件 |
| 示例（Examples） | 揭示意图的具体案例 |
| 非目标（Non-goals） | 有意排除的相邻行为 |
| 决策政策（Decision Policy） | 哪些选择锁定、有界或委托 |
| 证明（Proof） | 完成前需要的证据 |

## 三种决策模式 (Üç karar biçimi)

- **锁定（Locked）：**智能体不得选择――用于公开兼容性、权限、安全、不可逆成本或产品承诺――
- **有界（Bounded）：**智能体可在明确限制内选择──搜索预算、重试次数、允许依赖或已知接口家族──
- **委托（Delegated）：**智能体有选择权,并必须解释──用于本地结构、名称、可逆重构和实现细节──

```mermaid
flowchart LR
  D[决策] --> C{后果与可逆性}
  C -->|后果重大| L[锁定]
  C -->|已知安全范围| B[有界]
  C -->|成本低且可逆| A[委托]
  L --> H[人工检查点]
  B --> P[智能体在限制内提出方案]
  A --> I[智能体实现并证明]
```

## 通过示例规定行为 (Örneğin yoluyla davranışları belirtin)

Örnekler:                                                                                                                                                                                                                                                             

Örnekler değişmez bir değişim değildir.

## 证明必须匹配主张(Dayanıklılık İddia ile Eşleşmeli)

- 单元测试证明局部函数契约──
- 网络测试证明序列化与传输行为──
- 浏览器操作流程证明界面路径──
- Gösterme örneği üzerinde davranışlar
- 审计日志证明 Haklar sınırları yerine getirilmektedir.

Yüksek seviye görüşünü kanıtlamak için düşük seviye kanıtları kabul etmeyin.

## Bilinmeyenleri Kasıtlı olarak korumak

Bu, belirgin değil, ancak kanıtlama gereksinimleri ile sınırlı olan, istekli kararlar vermeye yöneliktir.

证据变化时,规格也应进进;; 关闭和有界选择背后的原因保留,让后队无需翻查历史就能修订;;

## 动手实现(Build It)

实验证契约'un her yönü, kontrol karar biçimi,并写入 `outputs/executable-specification.json`- Evet.

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

Bu değerlerin yapısal tanımlara göre neden yapıldığını açıklayın.

## 练习(Eğitimler)

1. İşin tek bir yönü düzenleme olarak dönüştürülür.
2. Bir değişkenliğin iki örneği ile üç madde yerine getirme talimatını değiştirmek.
3. Her kararın, her kararın ve her kararın temelini belirler.
4. Bu yüzden her değişim yok.
5. 移除一项没有证据或风险依据的约束──

## 延伸阅读(Daha Fazla Okumak)

- [Nuseibeh 与 Easterbrook：需求工程路线图（Requirements Engineering: A Roadmap）](https://www.cs.toronto.edu/~sme/papers/2000/ICSE2000.pdf), hedefleri tartışmak, belirli düzenlemeler, doğrulama, anlaşma ve gelişme arasındaki ilişkiyi tartışmak,
- [Zave 与 Jackson：需求工程的四个暗角（Four Dark Corners of Requirements Engineering）](https://doi.org/10.1145/237432.237434), tartışmalar, çevresel varsayımlar, ihtiyaç ve düzenlemeler
- [Gotel 与 Finkelstein：需求可追溯性问题分析（An Analysis of the Requirements Traceability Problem）](https://doi.org/10.1109/ICRE.1994.292398),Konuşturma ihtiyaçlarının neden ve kaynağı üzerinde tartışılmaktadır.

## 保留产物(Neyi saklarsınız)

Kalmak`outputs/executable-specification.json` Programlama akıllı vücutları ve yapay inceleyiciler arasında ortak bir anlaşma haline geldi.
