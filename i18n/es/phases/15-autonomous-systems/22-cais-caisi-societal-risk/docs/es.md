# CAIS、CAISI 与社会规模风险(CAIS, CAISI y riesgo a escala social)

> Centro de seguridad de IA, CAIS; ubicado en San Francisco, fundado en 2022 por Hendrycks y Zhang) publicó cuatro tipos de marco de riesgo: malintención de uso, IA competencia, organización riesgo, de no control de IA; también publicó una declaración de extinción en mayo de 2023, firmada por cientos de profesores y líderes empresariales. La producción de CAIS en 2026 incluye: Dashboard de IA para evaluación de modelos vanguardistas, Índice de trabajo remoto para la evaluación de IA, en colaboración con la IA de escala,  Superinteligencia estratégica  Superinteligencia Estrategia                                                                                                                                                                                        

**Type:** Learn
**Languages:** Python（标准库，四类风险清单与缓解措施匹配器）, TypeScript
**Prerequisites:** 阶段 15 · 19（负责任扩展政策，RSP），阶段 15 · 20（准备度框架与前沿安全框架，PF + FSF）
**Time:** 约 45 分钟

## 问题(El problema)

En la sección 19 se discute la política de expansión dentro del laboratorio, en la sección 21 se discute la evaluación de la capacidad independiente. En la sección 19 se analiza la tercera perspectiva: la discusión pública sobre el riesgo de IA en catástrofes y los requisitos básicos de la supervisión.

Hay dos organismos diferentes que valen la pena de ser considerados. CAIS es una organización de investigación sin fines de lucro que publica un marco para pensar en el riesgo de IA, y coordina declaraciones públicas. CAISI es el centro del gobierno de los Estados Unidos dentro del NIST, responsable de firmar acuerdos voluntarios con los laboratorios, así como de llevar a cabo una evaluación de capacidades no relacionadas.

El marco de cuatro tipos de riesgo del CAIS es el más amplio en la literatura que cita la ley de riesgo a escala social. El riesgo de seguridad cultural y organizativo es uno de los tipos más directos y controlados por los profesionales.

## 概念(El concepto)

### CAIS:AI 安全中心 (Centro de Seguridad de la IA)

- 成立时间:2022年, fundado por Dan Hendrycks 和 Oliver Zhang 在旧金山.
- 法律地位:501(c) 3) organizaciones no lucrativas
- Declaración sobre el riesgo de extinción, cientos de investigadores y CEO 联署, señalando que:  Reducir el riesgo de extinción de IA, como otras enfermedades de gran alcance, como la guerra nuclear, debe convertirse en una prioridad global.
- 2026 产出:用于前沿模型评估的AI Dashboard、Remote Labor Index(((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((((

### El marco de cuatro riesgos)

CAIS  framework将灾难性 AI 风险 se divide en cuatro categorías principales:

1. **恶意使用（Malicious use）**: los malintencionados utilizan la IA para causar daño
2. **AI 竞赛（AI races）**Las empresas y los países deben tener en cuenta las condiciones de competencia y la necesidad de mejorar la seguridad de los laboratorios.
3. **组织风险（Organizational risks）**El problema de la seguridad cultural, la falta de auditoría, la falta de recursos de seguridad)
4. **失控 AI（Rogue AIs）**: con capacidad suficiente para perseguir objetivos de IA en conflicto con el bienestar humano.

Esta no es la única ley de clasificación, pero es la que más se cita. Estas categorías no se repudian entre sí: una organización que sacrifica auditoría en la competencia por la velocidad, desarrolla una IA sin control, involucra a todas las cuatro clases de riesgos.

### 组织风险体现在哪些方面(Donde vive el riesgo organizacional)

De los cuatro tipos de riesgo, el riesgo de organización es el más fácil para los profesionales de la práctica de actuar. La cultura de seguridad de los laboratorios, el grado de auditoría, la nivel de defensa y la seguridad de la información, determinan si los controles en la clase 1018 están realmente en marcha o simplemente son proyectos de lista que no han sido aprobados por nadie.

组织风险的具体干预手段:

- **安全文化（Safety culture）**El informe de CAIS muestra que este indicador puede predecir eficazmente la implementación de otras medidas de intervención en riesgos.
- **严格审计（Rigorous audits）**• Realizar auditorías externas e internas simultáneamente.
- **多层防御（Multi-layered defenses）**Cualquier nivel es insuficiente.
- **信息安全（Information security）**El modelo de derechos de gravedad de la fuga, evaluación de la fuga de datos, control de la fuga de tecnología, RAND SL-4 en el curso 19, es un estándar específico.

### CAISI:AI 标准与创新中心 (Centro de Estándares e Innovación de la IA)

- 隶属于NIST。
- Los laboratorios de la frontera de la región han desarrollado proyectos de acuerdo voluntario.
-  Publicar evaluaciones de capacidad no confidencial, centrarse en la seguridad de redes, el riesgo de armas biológicas y químicas.
- Con el CAIS es una organización diferente; abreviarse fácilmente; revisar el sitio web de la organización (http://www.nist.gov), confirmar que estás leyendo el contenido de la institución.

En comparación con la evaluación de la cooperación entre METR y laboratorios privados (§ 21), el CAISI desempeña un papel de respuesta abierto y dirigido al gobierno.

### Califórnia SB-53

Este proyecto de ley del Senado de California (con carácter general, para el período de sesiones 2025-2026) contra el riesgo de catástrofe del modelo de vanguardia incluye:

- 触发州级义务的具体能力值──
- Protección de los informadores de los empleados de los laboratorios de IA.
- 灾难性失败的事件报告要求──

Si la firma se convierte en ley, será la primera ley de riesgo de catástrofe estatal de los Estados Unidos. Independientemente de si ya se ha firmado, el marco de la ley afectará la forma en que otros organismos legislativos estatales tratan este problema. Los profesionales de California deben seguir el estado de la ley; los profesionales de otras regiones también deben leerla para entender el aspecto que puede presentarse la regulación estatal de los Estados Unidos.

### El riesgo social no es un problema de una sola capa)

La política de la defensa en profundidad, es decir, la defensa en profundidad, también se aplica a la sociedad.

- 实验室发布扩展政策 (en inglés)
- La evaluación de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la calidad de la del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del del
- 公民社会跟踪并公开信息 (CAIS)
- El Gobierno llevar a cabo proyectos voluntarios y establecer una supervisión de la base de datos (CAISI、SB-53):
- Desde el empresario construye medidas de control de múltiples niveles (§ 1018 课)

Este último paso se relacionará con estos contenidos: antes de cada clase, cada uno de ellos se ocupa de una capa del sistema de defensa, y si el sistema es completo, es más importante que cualquier otra capa.

```figure
a5-four-risks
```

## 动手使用(Use It)

`code/main.py` Implementar un pequeño instrumento de liquidación de riesgos.  Implementar un proyecto de liquidación de riesgos.  Implementar un instrumento de liquidación de riesgos.  Implementar un instrumento de liquidación de riesgos.  Implementar un instrumento de liquidación de riesgos.  Implementar un instrumento de liquidación de riesgos.  Implementar un instrumento de liquidación de riesgos.  Implementar un instrumento de liquidación de riesgos.  Implementar un instrumento de liquidación de riesgos.  Implementar un instrumento de liquidación de riesgos.  Implementar un instrumento de liquidación de riesgos.  Implementar un instrumento de liquidación de riesgos.  Implementar un instrumento de liquidación de riesgos.  Implementar un instrumento de liquidación de riesgos.  Implementar un instrumento de liquidación de riesgos.  Implementar el sistema de liquidación de riesgos.  Implementar el sistema de liquidación de riesgos.  Implementar los riesgos.

## 交付成果(Envío)

`outputs/skill-societal-risk-review.md`审查部署's social scale risk response situation: concernentes a qué categorías de cuatro tipos de riesgos, qué medidas de alivio ya han existido y qué situación de exposición de riesgos organizacionales.

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` introducir tres diferentes tipos de implementación de la composición.

2. 完整阅读 CAIS's Four Classics of Risk Essays──select a one class of risk, using two paragraphs describing what you consider this class to be the most important development in 2026──

3. 阅读加利福尼亚州SB-53的当前──草案找出你认为加强灾难风险应对条款,以及削弱应对条款,并分别说明理由──

4.  seleccionar una producción de IA que usted sepa  部署(propio o ya abierto) ◦ Basado en los diversos medios de intervención de riesgo de organización evalúa: seguridad cultura ̊ auditoría rigor grado ̊ multilayered defense ̊ información seguridad ◦ ¿Cuál es el más débil? ¿Cuánto costará elevarlo a un nivel equivalente?

5. ¿Qué contenido vas a aumentar, eliminar o reajustar?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| CAIS | “AI 安全中心（Center for AI Safety）” | 非营利组织；四类风险框架；2023 年灭绝风险声明 |
| CAISI | “美国政府 AI 安全” | NIST 中心；自愿协议；非涉密评估 |
| 四类风险框架（Four-risk framework） | “CAIS 的分类法” | 恶意使用、AI 竞赛、组织风险、失控 AI |
| 恶意使用（Malicious use） | “恶意行为者使用 AI” | 生物武器、虚假信息、网络攻击 |
| AI 竞赛（AI races） | “竞争压力” | 实验室、企业或国家推动部署越过安全界限 |
| 组织风险（Organizational risk） | “实验室内部失灵” | 安全文化、审计、防御、信息安全 |
| 失控 AI（Rogue AI） | “失准智能体” | 有能力的 AI 追求与人类福祉冲突的目标 |
| 加利福尼亚州 SB-53（California SB-53） | “州级监管” | 2025–2026 年法案；如果签署，将成为美国首部州级灾难性风险法规 |

## 延伸阅读(Lea más)

- [AI 安全中心（Center for AI Safety）](https://safe.ai/) Cuatro tipos de organismos de gestión de riesgos
- [CAIS — 可能导致灾难的 AI 风险（AI Risks that Could Lead to Catastrophe）](https://safe.ai/ai-risk) 四类风险论文──
- [CAIS — 2023 年 5 月灭绝风险声明（statement on extinction risk）](https://safe.ai/statement-on-ai-risk) 简短的联合声明──
- [NIST CAISI](https://www.nist.gov/caisi)                                                                                                                                                                                                                                                              
- [Anthropic — 测量实际中的智能体自主性（Measuring agent autonomy in practice）](https://www.anthropic.com/research/measuring-agent-autonomy) Conectar los compromisos a nivel de laboratorio con el marco de riesgo a escala social.
