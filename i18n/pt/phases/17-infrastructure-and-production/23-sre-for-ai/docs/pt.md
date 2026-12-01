# Estação de AI: Reliabilidade de Projetos:多智能体事件响应、运行手册与预测检测(SRE para AI  Multi-Agent Incident Response, Runbooks, Predictive Detection)

> AI SRE  através do RAG  fazer LLM basear-se em dados infraestrutura ([[日志、运行手册、服务拓)) baseado em, auto-processamento de pesquisas, registros de documentos e fases de coordenação. O modelo de estrutura de 2026 é o multi-inteligente de edição:日志、指标、运行手册, como os inteligentes especializados, por supervisão do inteligente coordenação; AI 提出假设和询问,人工批准需要判断的决策.

**Type:** Learn
**Languages:** Python, TypeScript（标准库，简化的多智能体事件初步诊断模拟器）
**Prerequisites:** 阶段 17 · 13（可观测性），阶段 17 · 24（混沌工程）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- 绘制多智能体 AI SRE 架构:监督智能体、日志/指标/运行手册专用智能体,以及人工审批门禁──
- Explicação de por que a auto-reparação deve ser limitada a reiniciar o Pod、 restaurar a implementação, e não a ampla reconstrução de uma estrutura de serviços。
- nota que o modelo de avaliação de Neubaird Hawkeye: dois modelos concordantes aumentam a confiança, não concordantes aumentam a classificação
- 引用 MIT 提前检测 89% 故障的结果,并说明运维约束: no后续行动的预测只是仪表盘――

## 问题(O problema)

值班工程师凌晨3点收到告警:结账服务错误率高──他查看 Datadog、Loki、三份运行手册和部署日志──30分钟后才发现根因因是KV 缓存增长导致VLLM内存不足(OOM)──重启 Pod 后,错误消失──

Em 2026, o estudo pode ser automatizado em 20 minutos. De acordo com o Serviço Organização de Diário, o Serviço de Desenvolvimento de Informações, o Serviço de Desenvolvimento de Informações, o Serviço de Desenvolvimento de Informações, o Serviço de Desenvolvimento de Informações, o Serviço de Desenvolvimento de Informações, o Serviço de Desenvolvimento de Informações, o Serviço de Desenvolvimento de Informações, o Serviço de Desenvolvimento de Informações, o Serviço de Desenvolvimento de Informações, o Serviço de Desenvolvimento de Informações, o Serviço de Desenvolvimento de Informações, o Serviço de Desenvolvimento de Informações, o Serviço de Desenvolvimento de Informações, o Serviço de Desenvolvimento de Informações, o Serviço de Desenvolvimento de Informações, o Serviço de Desenvolvimento de Informações, o Serviço de Desenvolvimento de Informações, o Serviço de Desenvolvimento de Informações, o Serviço de Desenvolvimento de Informações, o Serviço de Desenvolvimento de Informações e de Informações, o Serviço de Desenvolvimento de Informações, o Serviço de Desenvolvimento de Informações, o Serviço de Desenvolvimento de Informações e de Informações, o Serviço de Desenvolvimento de Desenvolvimento de Informações, o Serviço de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento de Desenvolvimento

完全自主修复是另一个问题──重启 Pod:安全──扩大GPU池:策略允许时安全──重新设计服务架构:绝对不行──关键是明确划出狭窄权限边界──

## 概念(O conceito)

### 多智能体架构 (arquitetura multi-agente)

```
             事件
              │
              ▼
          监督智能体
         /    |    \
        ▼     ▼     ▼
   日志智能体 指标智能体 运行手册智能体
        │     │     │
        └─────┴─────┘
              │
              ▼
          假设与证据
              │
              ▼
           人工审批
              │
              ▼
        行动（有限集合）
```

监督智能体将事件拆为子查询――专用智能体可访问日志搜索、PromQL、文档检索等工具――监督智能体综合结果,将假设和证据呈现给人工――人工批准或调整调查方向――

### Autótica de reparação

**安全的有限操作**Reiniciar o Pod, restaurar a implementação de recursos, ativar o funcionamento da programação de recursos,

**不安全的广泛操作**: alterar o serviço de extensão, modificar a limitação de recursos, implementar novos códigos, modificar a IAM, alterar a base de dados.

宣称设置后就不用管的说法夸大能力──随着AI SRE 成熟,安全操作集合将扩大,但边界确实存在──

### Não é um problema de saúde.

两个模型独立分析相同事件──如果根因判断一致,置信度较高;如果不一致,则向人工升级,同时展示两种假设──这种模式简单,但能有效过虚构的根因──

### 运维记忆 (memória operacional)

 Team流动会在不易察觉的情况下削弱传统SRE,因为经验知识随人离开──AI SRE irá operar manual e eventos 复盘存入向量数据库, cada novo evento ocorre quando o novo engenheiro entra em contato,AI 仍然拥有完整历史──

### 事前事件预测 (pre-incidente previsão)

MIT 2025 estudo: LLM em História de registro, GPU temperatura, API erro modo de treinamento, em testes no conjunto de 1015 minutos pré-estimado 89% de falhas.

现实检查:没有行动的预测只是仪表盘――运维问题是预测到故障后,我们做什么?提前排空流量、调用值班人员,还是自动扩容?

### 2026 年間产品 (produtos em 2026)

- **Datadog Bits AI**:Datadog 內托管 SRE 助手。
- **Azure SRE Agent**Azul Origins
- **NeuBird Hawkeye**O que é um dos principais aspectos da vida?
- **PagerDuty AIOps**O diagnóstico inicial e o tratamento
- **Incident.io Autopilot**O caso é:

### 运行手册即代码(Runbooks como código)

运行手册正从 Confluence 页面演进为版本化 Markdown, use symptoms、假设、验证、行动等结构化章节── 运行手册能改善RAG 检索── qualquer AI SRE 推进都应先将非结构化运行手册改为结构化形式──

### 应记住的数字 (números que você deve lembrar)

- MIT 提前检测:89% 的故障,提前 1015 分钟──
- 多智能体初步诊断:监督智能体 + 日志/指标/运行手册智能体 + 人工──
- Segurança Automática Re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-re-
- À avaliação de oposição: dois modelos de análise independente, a concordância aumenta a confiança.

```figure
i4-incident-agents
```

## 动手使用(Use It)

`code/main.py`模拟多智能体初步诊断:日志智能体发现错误,指标智能体发现 CPU 激增,运行手册智能体匹配已知问题――监督智能体对假设排序――

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-ai-sre-plan.md` Baseado no actual valor do programação de trabalho, número de eventos e maturidade da equipe, design de programa de avanço de RSE 

## 练习(Exercícios)

1. 运行 `code/main.py` Se o índice de desempenho e o índice de desempenho não são os mesmos, como é que o supervisor desempenha?
2. Para definir o seu serviço, três tipos de segurança são definidos.
3. 编写结构化运行手册模板,包含章节、必填字段和验证命令──
4. O que é a sua estratégia: chamar pessoal de trabalho, ou fazer as duas coisas?
5. 论证三人团队 deve adotar AI SRE em 2026, ainda esperar.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| AI SRE | “值班智能体” | 由 LLM 支持的事件调查与协调 |
| 监督智能体（Supervisor agent） | “编排器” | 将事件拆为子查询的顶层智能体 |
| 专用智能体（Specialized agent） | “领域智能体” | 可访问日志、指标、运行手册工具的子智能体 |
| 自动修复（Auto-remediation） | “AI 来修” | 有限的预批准动作，不是广泛重构架构 |
| 运维记忆（Operational memory） | “向量化运行手册” | 向量数据库中的复盘与运行手册，供 RAG 使用 |
| 对抗式评估（Adversarial eval） | “双模型检查” | 独立分析，一致则提高置信度 |
| NeuBird Hawkeye | “对抗式的那个” | 采用对抗式评估与记忆模式的产品 |
| Bits AI | “Datadog 的 SRE 智能体” | Datadog 托管的 AI SRE |
| 事前事件预测（Pre-incident prediction） | “提前检测” | 提前 10–15 分钟预测故障 |

## 延伸阅读(Ler mais)

- [incident.io：2026 年 AI SRE 完整指南](https://incident.io/blog/what-is-ai-sre-complete-guide-2026)
- [InfoQ：以人为中心的 SRE AI](https://www.infoq.com/news/2026/01/opsworker-ai-sre/)
- [DZone：2026 年 SRE 中的 AI](https://dzone.com/articles/ai-in-sre-whats-actually-coming-in-2026)
- [Datadog Bits AI 产品页](https://www.datadoghq.com/product/bits-ai/)
- [NeuBird Hawkeye 产品页](https://www.neubird.ai/)
- [awesome-ai-sre 资源列表](https://github.com/agamm/awesome-ai-sre)
