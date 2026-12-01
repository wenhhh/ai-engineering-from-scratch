# LLM 生产环境的混沌工程 (Ingeniería del caos para la producción de LLM)

> Para 2026, el LLM  chaotic engineering se ha convertido en una práctica independiente. Antes de que se realicen experimentos en producción, debe poseer un SLI/SLO/chain­rought/index/日志­observability、 automático rollo­r manual y mecanismo de trabajo. La estructura tiene cuatro planos: plano de control, control de experimentación, control de experimentación, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control de datos, control, control de datos, control de datos, control de datos, control de datos, control, control de datos, de datos, de datos, de datos, de datos, de datos, de datos, de datos, de datos, de datos, de datos, de datos, de datos, de datos, de control, de datos, de datos, de datos, de control, de datos, de datos, de datos, de datos, de datos, de datos, de control, de datos, de datos, de datos, de datos, de datos, de datos, de datos, de control y de datos, de control de datos, de datos, de datos, de control de datos, de datos, así como también de datos, de datos, de datos, de la red de control de datos, de datos, de control de datos, de datos, de

**Type:** Learn
**Languages:** Python, TypeScript（标准库，简化的混沌实验运行器）
**Prerequisites:** 阶段 17 · 23（AI 的 SRE），阶段 17 · 13（可观测性）
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- 列出五条混沌工程前提:SLI/SLO、可观测性、回滚、运行手册、值班,并解释为什么缺少任何一项都破坏实践──
- Mágrame control, objetivos, seguridad, observabilidad en cuatro planos, así como regresar a la SLO en su círculo de reflexión.
- 列出五种LLM 特有实验:内存过载、网络故障、提供商中断、形提示词、KV 驱逐风暴──
- Según la técnica, en Harness、LitmusChaos、Chaos Mesh 中选择工具──

## 问题(El problema)

El análisis de la confusión de los servicios tradicionales ha madurado, el servicio de los servicios ha aumentado un nuevo modelo de fallo. Con caracteres de 4K, los servicios pueden hacer que el sistema se detenga durante 12 segundos. El proveedor de servicios de transporte puede volver a la red.

Estos problemas no aparecen en un ensayo de unidad.

## 概念(El concepto)

### Prefiere el uso de la tecnología de la información.

缺少以下条件时, no experimentar con el caos en la producción y la operación:

1. **SLI/SLO**: Definir los niveles de servicio indicadores y objetivos.
2. **可观测性（observability）**:链路、标标、日志 ya está conectado a la caja de instrumentos
3. **自动回滚（automated rollback）**: Etapa 17 · 20 de estrategias
4. **运行手册（runbooks）**: estructurado,参见阶段 17 · 23。
5. **值班（on-call）**Alguien es responsable de la respuesta.

                                                                                                                                                                                                                                                              

### Cuatro planos + retroalimentación)

**控制平面（control plane）**: experimento de la red, como Litmus 工作流、Chaos Mesh 调度、Harness UI。

**目标平面（target plane）**Servicio, Pod, 节点, balanceador de carga, almacenamiento de datos.

**安全平面（safety plane）**Por lo tanto, el programa de trabajo de la Comisión de Medio Ambiente y Medio Ambiente (CEDEFOP) se ha convertido en un programa de investigación y desarrollo de la economía.

**可观测性平面（observability plane）**: consuetudinario indicador + trace-ID 关联, para distinguir el caos induciendo fallas y el natural fallas.

**反馈环路（feedback loop）**Se encuentra en el SLO 调整、运行手册更新和代码修复──

### 护不可缺少(Las vigilancia son obligatorias)

- **消耗速率告警（burn-rate alert）**El gasto diario de errores presupuestarios supera el esperado 2 veces, y el experimento se suspende.
- **抑制窗口（suppression windows）**Durante la experiencia, la silencio no experimental en el ámbito de la influencia.
- **trace-ID 关联（trace-ID correlation）**Todos los experimentos inducen errores con etiquetas, facilitando el trabajo de los empleados.

### 五种 LLM 特有实验 (cinco experimentos específicos de LLM)

1. **内存过载（memory overload）**El servicio de observación es un buen descarga de carga, o un colapso.

2. **网络故障（network failure）**: cortar la conexión de los proveedores con los servicios de Internet.

3. **提供商中断模拟（provider outage simulation）**:让 OpenAI 100% 返回 429──观察路由是否故障转移到人类,参见阶段 17 · 16、19──

4. **畸形提示词（malformed prompt）**: inject para hacer que los componentes de los dispositivos de palabras se detengan, por ejemplo, un profundo emplazamiento de Unicode 超大UTF-8 码点── observar si una sola solicitud está en un proceso de trabajo──

5. **KV 驱逐风暴（KV eviction storm）**El gobierno de la República de China ha aprobado el proyecto de ley de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea) de la "Europa) de la Unión Europea (UE) de la Unión Europea (UE) de la Unión Europea) de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los derechos de los

### 节奏(Cadencia)

- **每周**En el entorno de la producción, también se puede utilizar un 5% de la producción de la producción.
- **每月**Para el caso concreto, el equipo participó en el ejercicio y realizó un repaso.
- **每季度**La Comisión Europea ha aprobado el proyecto de ley de la Unión Europea (UE) de la Unión Europea (UE) para la protección de los derechos humanos.

### 工具( herramientas)

- **Harness Chaos Engineering**El desarrollo de la tecnología de la información en el mercado de la información en el mercado de la información en el mercado de la información en el mercado de la información en el mercado de la información en el mercado de la información en el mercado de la información en el mercado de la información en el mercado de la información en el mercado de la información en el mercado de la información en el mercado de la información en el mercado de la información en el mercado de la información en el mercado de la información en el mercado de la información en el mercado de la información en el mercado de la información en el mercado de la información en el mercado de la información en el mercado de la información en el mercado de la información en el mercado de la información en el mercado de la información en el mercado de la información en el mercado de la información en el mercado de la información en el mercado de la información en el mercado en el mercado de la información en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en el mercado en
- **LitmusChaos**El proyecto de formación de la CNCF se basa en Kubernetes.
- **Chaos Mesh**El proyecto de la CNCF 沙箱, adoptado por Kubernetes
- **Gremlin**: productos comerciales, apoyo amplio
- **AWS FIS**- ¿ Qué ?**Azure Chaos Studio**:托管云产品──

### Desde pequeño comienza

Primero: Terminar un Pod en un proceso de desbloqueo en un flujo estable, observar el nuevo proceso y recuperar. Si es efectivo y parece seguro, volver a avanzar al caos de la red.

El primer LLM tiene experimentación especial: que un proveedor dure 5 minutos regresando 429, observa regresando. La mayoría de los equipos descubrirán que su regreso no ha sido probado adecuadamente.

### 应记住的数字(Números que debes recordar)

- Cuatro planos: control, objetivo, seguridad, observación.
- Rate de consumo: 2 veces el gasto presupuestario diario previsto.
- 节奏: Semanal, mesal, ejercicio, auditoría trimestral.
- 五种 LLM 实验:内存、网络、提供商、形提示词、KV 风暴──

```figure
i4-chaos-guard
```

## 动手使用(Use It)

`code/main.py`模拟三带安全平面门禁的混沌实验, informe qué experimentos provocarán la suspensión de la tasa de consumo.

## 交付成果(Envío)

本课产 出  `outputs/skill-chaos-plan.md`¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡¡

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py`¿Qué experimento ha sido prohibido?
2. Para RAG  Servicio diseño basado en vLLM, los primeros cinco experimentos de caos, incluyen criterios de éxito.
3. Consumo de velocidad informó que la policía suspendió el experimento. ¿Cómo determinar si la causa proviene del experimento caótico o de fallas naturales?
4. ¿Cuándo es la producción la opción correcta?
5. 列出三种通用网络混沌无法复制的LLM特有失效模式──

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| SLI / SLO | “服务目标” | 指标与目标，必备前提 |
| 影响范围（Blast radius） | “范围” | 受实验影响的服务或用户集合 |
| 消耗速率告警（Burn-rate alert） | “预算门禁” | 错误预算消耗速率超过预期 2 倍时触发 |
| 演练日（Game day） | “月度演练” | 计划内跨团队混沌演习 |
| LitmusChaos | “CNCF 工作流” | CNCF 毕业的 Kubernetes 混沌工具 |
| Chaos Mesh | “CNCF CRD” | CNCF 沙箱中的 Kubernetes 原生混沌工具 |
| Harness CE | “商业 AI 辅助” | 提供 AI 建议的 Harness 混沌产品 |
| 畸形提示词（Malformed prompt） | “分词器炸弹” | 导致分词停滞的输入 |
| KV 驱逐风暴（KV eviction storm） | “抢占级联” | 大规模驱逐引发重复预填充 |

## 延伸阅读(Lea más)

- [DevSecOps School：2026 年混沌工程指南](https://devsecopsschool.com/blog/chaos-engineering/)
- [Ankush Sharma：大语言模型可观测性（Observability for Large Language Models，Apress，2026）](https://link.springer.com/book/10.1007/979-8-8688-2827-0)
- [LitmusChaos（CNCF）项目](https://litmuschaos.io/)
- [Chaos Mesh（CNCF）项目](https://chaos-mesh.org/)
- [Harness Chaos Engineering 产品页](https://www.harness.io/products/chaos-engineering)
- [AWS FIS 产品页](https://aws.amazon.com/fis/)
