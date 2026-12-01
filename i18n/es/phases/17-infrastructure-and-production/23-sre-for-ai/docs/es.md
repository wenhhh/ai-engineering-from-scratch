# Estación de IA: Reaccionabilidad de eventos de múltiples inteligencias, Runbooks, Detección Predictiva)

> AI SRE                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

**Type:** Learn
**Languages:** Python, TypeScript（标准库，简化的多智能体事件初步诊断模拟器）
**Prerequisites:** 阶段 17 · 13（可观测性），阶段 17 · 24（混沌工程）
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 绘制多智能体 AI SRE 架构:监督智能体、日志/指标/运行手册专用智能体,以及人工审批门禁──
- Explicar por qué la reparación automática debe limitarse a reiniciar el Pod、 restaurar la implementación, y no a una amplia reestructura de servicios―
- nota que el modelo de evaluación de NeuBird Hawkeye: dos modelos coinciden en aumentar la confianza, no coinciden en mejorar el nivel de tratamiento.
- 引用 MIT 提前检测 89% 故障的结果,并说明运维约束: no hay pronóstico de la continuación de la operación es sólo un instrumento.

## 问题(El problema)

值班工程师凌晨3点收到警报:结账服务错误率高──他查看 Datadog、Loki、三份运行手册和部署日志──30 分钟后才发现根因因是KV 缓存增长导致VLLM内存不足(OOM)──重启 Pod 后,错误消失──

En 2026 años, la investigación de los primeros 20 minutos se puede automatizar. De acuerdo con el diario de organización de servicios.

完全自主修复是另一个问题──重启 Pod:安全──扩大GPU池:策略允许时安全──重新设计服务架构:绝对不行──关键是明确划出狭窄权限边界──

## 概念(El concepto)

### 多智能体架构 (arquitectura multiagente)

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

### Autoprotección automática

**安全的有限操作**: Reiniciar el Pod, restaurar la asignación de recursos en el rango de la aprobación previa, activar la función de aprobación previa,

**不安全的广泛操作**: cambiar el servicio de extensión, modificar la limitación de recursos, desplegar nuevos códigos, modificar la base de datos de IAM, cambiar la base de datos.

宣称设置后就不用管的说法夸大能力──随着 AI SRE maduro, la colección de operaciones de seguridad se expandirá, pero las fronteras sí existen──

### "La evaluación de los resultados de la investigación"

两个 modelos de análisis independiente de los mismos eventos. Si la raíz por juicio coincide, la confianza es mayor; si no coincide, se dirige a la mejora artificial, mostrando simultáneamente dos hipótesis. Este modelo es simple, pero puede ser eficaz en la raíz de la ficción.

### 运维记忆 (memoria de operación)

团队流动会在不易察觉的情况下削弱传统SRE,因为经验知识随人离开――AI SRE se ejecutará manual y factos y se ingresará en la base de datos de velocidad, cada vez que ocurren nuevos eventos, por el control de inteligencia―新工程师加入时,AI 仍持完整历史──

### 事前事件预测(Predicción de los incidentes)

MIT 2025 estudio: LLM en el historial √√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√√

现实检查:没有行动的预测只是仪表盘――运维问题是预测到故障后,我们做什么?提前排空流量、调用值班人员,还是自动扩容?

### 2026 años de productos (producto en 2026)

- **Datadog Bits AI**El Consejo de Seguridad de la Unión Europea (CE) ha aprobado el proyecto de ley de la Unión Europea (UE) de la Unión Europea (UE).
- **Azure SRE Agent**Azul, originario de la vida.
- **NeuBird Hawkeye**El trabajo de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización de la organización.
- **PagerDuty AIOps**El diagnóstico inicial y el tratamiento
- **Incident.io Autopilot**El caso de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la empresa de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca de la marca.

### 运行手册即代码(Llebros de ejecución como código)

运行手册正从 Confluence 页面演进为版本化 Markdown, use symptoms、假设、验证、行动等结构化章节── 结构化运行手册能改善RAG 检索── cualquier AI SRE 推进都应先将非结构化运行手册改为结构化形式──

### 应记住的数字(Números que debes recordar)

- MIT 提前检测:89% 的故障,提前 1015 分钟──
- Más inteligentes: supervisión de inteligencia + 日志/指标/运行手册
- Seguridad automática: reiniciar el Pod, restaurar la implementación, expandiéndose en la frontera.
- En el caso de la evaluación de la resistencia, dos modelos de análisis independientes, la conformidad aumenta la confianza.

```figure
i4-incident-agents
```

## 动手使用(Use It)

`code/main.py`模拟多智能体初步诊断:日志智能体发现错误,指标智能体发现 CPU 激增,运行手册智能体匹配已知问题──监督智能体对假设排序──

## 交付成果(Envío)

本课产 出  `outputs/skill-ai-sre-plan.md` Se basa en el actual valor de la organización de la clase, el número de eventos y la madurez del equipo, diseño de la SRE   promoción de la programación 

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` Si el diario y el indicador no coinciden, ¿cómo se resolverá el monitorizador?
2. Para definir tu servicio, la seguridad automática se modifica y se explica por qué.
3. 编写结构化运行手册模板,包含章节、必填字段和验证命令──
4. ¿Cuál es tu estrategia: llamar a los empleados, o hacer las dos cosas?
5. 论证三人团队 debería adoptar AI SRE en 2026 , todavía esperar.

## 关键术语(Términos clave)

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

## 延伸阅读(Lea más)

- [incident.io：2026 年 AI SRE 完整指南](https://incident.io/blog/what-is-ai-sre-complete-guide-2026)
- [InfoQ：以人为中心的 SRE AI](https://www.infoq.com/news/2026/01/opsworker-ai-sre/)
- [DZone：2026 年 SRE 中的 AI](https://dzone.com/articles/ai-in-sre-whats-actually-coming-in-2026)
- [Datadog Bits AI 产品页](https://www.datadoghq.com/product/bits-ai/)
- [NeuBird Hawkeye 产品页](https://www.neubird.ai/)
- [awesome-ai-sre 资源列表](https://github.com/agamm/awesome-ai-sre)
