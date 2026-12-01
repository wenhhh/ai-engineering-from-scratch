# AI 网关(AI Gateways):LiteLLM、Portkey、Kong AI Gateway、Bifrost

> 网关 se encuentra entre la aplicación y el proveedor de modelos, las funciones centrales incluyen el proceso de ruta del proveedor, el retorno, el retiro, el límite de flujo, la referencia de llaves, la observabilidad y la protección.**LiteLLM**Es el software de código abierto con licencia MIT, soporta más de 100 proveedores, es compatible con OpenAI, pero en aproximadamente 2000 RPS se produce un fallo, el almacenamiento en base abierta ocupa 8 GB, y ocurre un fallo de nivel; más adecuado para Python ≠ menos de 500 RPS ∞ desarrollo y escenario original ∞**Portkey**定位为控制平面,提供防护、PII 脱敏、越狱检查和审计轨迹; 2026 年 3 月 根据 Apache 2.0 开源,延迟开销为 2040ms,生产档位为每月 $49。**Kong AI Gateway** 基于 Kong Gateway，Kong 自身在相同 12 个 CPU 上的基准表明，它比 Portkey 快 228%，比 LiteLLM 快 859%；价格为每模型每月 $100,Plus 档位最多支持 5模型; ya está en uso en empresas de Kong, adecuada para su uso.**Bifrost**(Maxim AI) Support configurable Retroactivation Automatic Retry, OpenAI  Retroactivity 429 时可以回归人类――**Cloudflare / Vercel AI Gateway**Es un producto de gestión, sin necesidad de transporte, que proporciona un peso fundamental.

**Type:** Learn
**Languages:** Python（标准库，简化的网关路由模拟器）
**Prerequisites:** 阶段 17 · 01（托管 LLM 平台），阶段 17 · 16（模型路由）
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 列出七个网关核心功能:路由、回退、重试、限流、密钥、可观测性和防护──
- Se han creado cuatro redes de 2026 para hacer frente a LiteLLM, Portkey, Kong AI, Bifrost y sus límites de escala y uso.
- 引用 Kong 基准:相比Portkey 快 228%,相比LiteLLM 快 859%,并解释为什么这对500 RPS 超级场景很重要──
- Según los requisitos de estadía y el presupuesto de transporte, se hace una elección entre autosuficiencia y custodia.

## 问题(El problema)

Su producto es diferente en los diferentes proveedores de SDK, errores de modelos, limitaciones y mecanismos de certificación.

En la aplicación, la implementación de estas capacidades permitirá que cada servicio se concentre con cada proveedor.

## 概念(El concepto)

### 七项核心功能 (seis características centrales)

1. **提供商路由（provider routing）**: se colocará OpenAI, Antropic, Gemini, Autotubes y otros en la misma API.
2. **回退（fallback）**Cuando encuentre 429 5xx o el fracaso de la calidad, cambia un objetivo.
3. **重试（retries）**: índice de retrocesión,并限制尝试次数──
4. **限流（rate limits）**: según el alquiler, las claves y el modelo limitan el tráfico.
5. **密钥引用（secret references）**El seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro de seguro
6. **可观测性（observability）**:OTel + GenAI 属性(阶段 17 · 13) + 成本归因──
7. **防护（guardrails）**:PII 脱敏、越狱检测、允许主题过──

### LiteLLM:MIT 开源, usar Python(LiteLLM  MIT OSS, Python)

- support más de 100 proveedores, compatibilidad con OpenAI, suministro de configuración de routers, retorno y observabilidad básica
- En el Kong 基准中, alrededor de 2000 RPS 时出现故障;内存占占用8GB,持续负载下出现级联故障──
- Lo más adecuado para Python  aplicación                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      
- 费用: Open Source Edition $0;云端有免费档位──

### Clave de puerto: control de plano de control

- Desde 2026 años 3 meses de inicio en Apache 2.0 开源, proporcionar protección PII 脱敏、越狱检测和审计轨迹──
- Cada solicitud de retraso en la venta es de 20 40ms.
- 带数据保留和 SLA de producción de los niveles de producción son de $49 por mes.
- Lo más adecuado para la necesidad de integrar la protección y la observabilidad de la industria bajo la regulación.

### Kong AI Gateway: face向规模化(Kong AI Gateway  el juego de escala)

- Basado en Kong Gateway, el último es un producto de API maduro, adoptando lua + OpenResty.
- Kong 自身在等效12 个CPU 上的基准表示, es más rápido que Portkey 快 228%, que LiteLLM 快 859%──
- 定价为每模型每月100$,Plus 档位最多5模型──
- Lo mejor es que ya se haya utilizado el Kong, más de 1000 RPS y que esté dispuesto a pagar el precio de la licencia de compra de la equipo.

### Bifrost (máximo AI)

- 支持自动重试和可配置退避──
- OpenAI 返回 429 时回回归到人类, es un típico esquema de configuración.
- 较新商业产品── más nuevos productos comerciales

### 托管边缘网关(Cloudflare AI Gateway / Vercel AI Gateway)

- 托管, no necesita transporte, proporcionar pruebas básicas y observabilidad.
- Lo más adecuado en Cloudflare/Vercel para proporcionar servicios de JavaScript  aplicación
-  Defensa y capacidad de flujo limitada en comparación con Kong/Portkey 

### Autolocación y gestión

Los productos de consumo suelen ser los servicios de administración de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de

### 延迟预算 (Budget de retraso)

- LiteLLM: típico 515ms
- Portkey: 20 40ms
- Kong: ¡Creo que es un buen día!
- Cloudflare/Vercel: 13ms, obtenido a través de la implementación de la plataforma.

网关延迟直接叠加到首词元延迟(TTFT)。若 SLA 要求 TTFT P99 <100ms,选择 Kong 或 Cloudflare;若 P99 <500ms,则任一种都可以──

### 限流语义很重要(Materia de semántica de límite de tasas)

简单令牌桶(token-bucket) Aplicable para la mediana talla. 多租户需要滑动窗口(sliding-window) 突发额度和按租户分档.

### 网关、可观测性与路由可以组合(Gateway + observabilidad + enrutamiento componen)

阶段 17 · 13(可观测性) 、16(模型路由) y 19(网关) pertenecen a la misma capa en el entorno de producción.

### 应记住的数字(Números que debes recordar)

- LiteLLM: aproximadamente 2000 RPS  cuando se produce fallo, el almacenamiento de memoria ocupa 8 GB.
- Portkey: 2040ms; desde 2026 年 3 月起使用Apache 2.0。
- Kong: Por el Portkey 快 228%, por el LiteLLM 快 859%―
- Kong 定价: por modelo por mes $100,Plus 档位最多 5 个──
- Cloudflare/Vercel: 1 3ms

```figure
mx-gateway-fallback
```

## 动手使用(Use It)

`code/main.py`En el caso de los servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios de servicios

## 交付成果(Envío)

本课产 出  `outputs/skill-gateway-picker.md` Se basa en la escala, las condiciones de funcionamiento, las normas y el presupuesto tardío.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`, configurar OpenAI→Antropic→自托管的回退链── proveedor error rate de 5% 时,预期命中率是多少?
2. Su SLA  requiere TTFT P99 <320ms, mientras que el modelo en sí mismo en P99 abajo de la verdadera demora ha alcanzado 300ms.
3. 医疗客户要求自托管、PII 脱敏和审计──选择 Portkey 开源版或 Kong──
4. Comparar LiteLLM con Kong: ¿Qué RPS debe alcanzar el equipo en el tiempo límite de migración?
5. ¿Por qué muchos clientes diseñan estrategias de SaaS, incluyendo archivos gratuitos, archivos de prueba y archivos de pago?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 网关（Gateway） | “API 代理” | 位于应用和提供商之间的进程 |
| LiteLLM | “MIT 许可的那个” | Python 开源产品，支持 100 多家提供商，2K RPS 时出现故障 |
| Portkey | “防护网关” | 控制平面与可观测性，Apache 2.0 |
| Kong AI Gateway | “适合大规模的那个” | 基于 Kong Gateway，在基准中领先 |
| Bifrost | “Maxim 的网关” | 重试及 Anthropic 回退方案 |
| Cloudflare AI Gateway | “边缘托管” | 部署在边缘的托管网关，无需运维 |
| PII 脱敏（PII redaction） | “数据清洗” | 发给模型前，用正则表达式与命名实体识别（NER）遮蔽信息 |
| 越狱检测（Jailbreak detection） | “提示词注入防护” | 对用户输入运行分类器 |
| 审计轨迹（Audit trail） | “合规日志” | 每次 LLM 调用的不可变记录 |
| 令牌桶（Token-bucket） | “简单限流” | 通过补充令牌控制速率 |
| 滑动窗口（Sliding-window） | “精确限流” | 基于时间窗口的限流器，公平性更好 |

## 延伸阅读(Lea más)

- [Kong AI Gateway 基准测试](https://konghq.com/blog/engineering/ai-gateway-benchmark-kong-ai-gateway-portkey-litellm)
- [TrueFoundry：2026 年 AI 网关对比](https://www.truefoundry.com/blog/a-definitive-guide-to-ai-gateways-in-2026-competitive-landscape-comparison)
- [Techsy：2026 年主流 LLM 网关工具](https://techsy.io/en/blog/best-llm-gateway-tools)
- [LiteLLM 的 GitHub 仓库](https://github.com/BerriAI/litellm)
- [Portkey 的 GitHub 仓库](https://github.com/Portkey-AI/gateway)
- [Kong AI Gateway 文档](https://docs.konghq.com/gateway/latest/ai-gateway/)
