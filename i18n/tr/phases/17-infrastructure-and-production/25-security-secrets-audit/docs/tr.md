# Güvenlik: anahtar, API  anahtar dönüşüm, audit日志与防护

> Use集中式保险库(vault), HashiCorp Vault、AWS Secrets Manager、Azure Key Vault, eliminate key spreads.• kesinlikle sertifikasını konfigürasyon dosyalarına bırakmayın, sürüm kontrolündeki ortam dosyaları veya elektronik formları¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬`api.openai.com`- Evet.`api.anthropic.com`2026'da Vercel'in  tedarik zinciri saldırısı uyarısı olayı gerçekleşecek.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，简化的 PII 清洗器与审计日志写入器）
**Prerequisites:** 阶段 17 · 19（AI 网关），阶段 17 · 13（可观测性）
**Time:** ~60 分钟

## 学习目标(Eğitim hedefleri)

- 列出四种密钥管理反模式:版本控制中的配置文件、硬编码环境变量、电子表格、静态密钥,并指出替代方案──
- 解释 AI 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网关 网 网 网 网 网 网 网 网 网 网 网 网 网 网 网 网 网 网 网 网 网 网 网 网                                                                                                                                                                                                                                                            
- 实现一致性令牌化 PII 清洗器, aynı değer aynı konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki konumdaki değerleri tutmak için kullanılır.
- Vercel'in 2026 yılı  tedarik zinciri olayını ve CI/CD'nin güvenlik yönetimi üzerindeki etkisini belirtmek.

## 问题(Problem)

实习生 API anahtarı içeren bir dosya gönderdi `.env`GitGuardian tarama, anahtarın git tarihi içine girdiğini buldu. Değişiklik süreci Slack'te olduğunu fark etti. 40 dosya yeniletildi. Tüm hizmetleri yeniden dağıttı.

Diğer taraftan, kullanıcı önerisi sözcüğü içerir  我的社会安全号码(SSN) 123-45-6789,并被发送到OpenAI──你签订了业务伙伴协议──BAA,但内部策略要求转发前遮蔽PII,你却没有做到──

Öte yandan, EKS 集群 içindeki LLM Pod herhangi bir internet sahibi ile bağlantı kurabilir.

LLM   hizmet güvenliği bu üç yönü ele almak ve sonrasında kanıt sunmak gerekir: sigorta kitlesinin desteği belgesi, PII temizleme, ağ çıkışları ve kanıt zinciri olarak denetim günlüğü.

## 概念(Konsep)

### 集中式保险库与 IAM 角色获取(Makaralı kasayı + IAM rol çekimi)

**保险库（vault）**:HashiCorp Vault、AWS Secrets Manager、Azure Key Vault、GCP Secret Manager, tek güvenilir kaynak olarak。

**IAM 角色（IAM role）**Bu, bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir süre sonra bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürece bir sürecececece bir sürececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececececece

**AI 网关模式（AI-gateway pattern）**: WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB WEB`OPENAI_API_KEY`                                                                                                                                                                                                                                                              

### 轮换周期 ≤90 天(Rotasyon politikası ≤90 gün)

 tüm API anahtarları için geçerli ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓ ✓   ✓ ✓     ✓ ✓    ✓                                                                                           

### 密钥扫描(İcretli tarama)

- **TruffleHog**: için gönderilen kullanımı için geçerli ifade
- **GitGuardian**: Ticaret ürünleri,准确率高──
- **Gitleaks**Açık kaynak, CI'de çalışmaktadır.

Her gönderilen zaman çalıştırılır. Yeni anahtarı kontrol ederek PR'yi durdurur.

### 零信任安全安排 (Zero güven duruşu)

- Ülkeye ait bir hesap, birçok faktör gerektirir.
- SAML/OIDC ile birlikte, tek bir giriş noktasını gerçekleştirmek için
- Rol tabanlı RBAC veya özellik tabanlı ABAC kullanarak, küçük bir giriş kontrolü gerçekleştirmek için
- Kısa süreli bir emir kullanın, günlüğüne göre değil, saatlere göre.
- 检查设备安全状态, yalnızca disk密码 şirketin cihazlarını etkinleştirmek için izin verilir.

### PII / PHI 清洗(PII / PHI scrubbing)

提示词离开基础设施前:

1. 执行实体识别,可用空间NER、Presidio或商业产品──
2. 遮蔽匹配实体:`"My SSN is 123-45-6789"`→ `"My SSN is [SSN_TOKEN_A3F]"`,即将号码替换为占位符──
3. Birliği Yapımını Yapım: Aynı değer aynı konum için gösterilmiştir, LLM'nin koruma ilişkisini yaptırmak için.
4. Seçim için LLM 响应执行反向映射──

静态正则过器识别基本模式,NER 能识别更多,应组合使用──

### 输入与输出防护(Gelecek + çıkış koruma rayları)

输入: blocking already known越狱和禁止主题, user limit流〜

输出: API 密钥模式、拒答上下文中的电子邮件模式,再使用分类器检查策略违规──

### 网络出站允许列表(Ağ çıkış beyaz listesi)

LLM 服务位于专用子网:
- 允许列表:`api.openai.com`- Evet.`api.anthropic.com`、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 、 
- Diğer tüm hedefler: bırakılmak.
- DNS kullanmak sadece listede domain name çözücü izin verir, DNS 道外传を避ける。

### 审计日志(Audit log)

Her LLM için 调用保留不可变日志, içerir:
- Zamanı.
- Kullanıcı ve kiracı:
- 提示词哈希,出于隐私考虑不记录原始提示词──
- Model ve versiyon:
- 词元数量──
- 成本♪
- 响应哈希♪
- 任何防护触发情况──

按监管要求保留:SOC 2 为 1年,HIPAA 为 6年──

### 2026 yıl Vercel 事件(2026 Vercel olayı)

Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain Attack: Supply Chain: Supply Chain: Supply Chain: Supply Chain: Supply: Supply: Supply: Supply: Supply: Supply: Supply: Supply: Supply: Supply: Supply: Supply Supply Supply Supply Supply Supply Supply Supply Supply Supply 

### 应记住的数字(Hatırlamalısın numaralar)

- 轮换周期:≤90 天。
- Her seferinde gönderilen tarama: TruffleHog / GitGuardian / Gitleaks
- Vercel 2026:CI/CD 凭据被攻破 → 数千客户的环境变量泄露
- 审计日志保留:SOC 2 = 1 yıl,HIPAA = 6 yıl

```figure
i4-vault-rotation
```

## 动手使用(Yap)

`code/main.py`                                                                                                                                                                                                                                                                                                                                                                                        

## 交付成果(Gemiş Yap)

本课产 出 `outputs/skill-llm-security-plan.md` Kontrol alanına ve mevcut durumuna göre, planlama sigorta kütlesinin taşındığı, temizleme makinesi, çıkış stratejisi ve denetim günlüğü olarak kullanılır.

## 练习(Eğitimler)

1. 运行  İşlem`code/main.py`, göndermek iki aynı SSN'in göstergesi kelimesi, iki kişinin aynı konumda bulunduğunu onaylamak
2. EKS'in vLLM 部署 tasarım ağ çıkış istasyonu stratejisi için OpenAI、Anthropic 和 Weaviate'i kullanması gerekir.
3. İki yıl önce git  تاریخde anahtarı buldun mu? Doğru cevap da dönüşüm anahtarı mı?
4. 审计日志 günlük büyüme 10 GB──design保留分层:热层 30 天、温层 12 个月、冷层 6年──
5. 论证反向令牌化,即将真实值替换回 LLM 响应,相比保留可见占位符,是否值得增加复杂性──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 保险库（Vault） | “密钥存储” | 集中式凭据管理服务 |
| IAM 角色（IAM role） | “基于身份认证” | 应用承担的角色，返回短期凭据 |
| CI/CD 的 OIDC（OIDC for CI/CD） | “云签发令牌” | CI 中不用静态密钥，通过 OIDC 建立身份 |
| TruffleHog / GitGuardian / Gitleaks | “密钥扫描器” | 提交时检测密钥 |
| RBAC / ABAC | “访问控制” | 基于角色与基于属性的控制 |
| PII 清洗（PII scrubbing） | “数据遮蔽” | 移除敏感实体或将其令牌化 |
| 一致性令牌化（Consistent tokenization） | “稳定占位符” | 同一值每次映射为同一令牌 |
| Mesh 方法（Mesh approach） | “Mesh 令牌化” | 保留语义的令牌化模式 |
| 出站允许列表（Egress whitelist） | “出站白名单” | 仅可访问获准域名 |
| 审计日志（Audit log） | “不可变历史” | 用于合规的仅追加记录 |

## 延伸阅读(Daha Fazla Okumak)

- [Doppler：高级 LLM 安全](https://www.doppler.com/blog/advanced-llm-security)
- [Portkey：通过密钥引用管理 LLM API 密钥](https://portkey.ai/blog/secret-references-ai-api-key-management/)
- [Datadog：LLM 防护最佳实践](https://www.datadoghq.com/blog/llm-guardrails-best-practices/)
- [JumpServer：2026 年密钥管理最佳实践](https://www.jumpserver.com/blog/secret-management-best-practices-2026)
- [Microsoft Presidio](https://github.com/microsoft/presidio):PII 检测和匿名化──
- [HashiCorp Vault 文档](https://developer.hashicorp.com/vault/docs)
