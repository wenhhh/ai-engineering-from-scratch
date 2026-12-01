# Datos de origen y formación y gestión de datos

> La Ley de Inteligencia Artificial de la UE  requiere que GPAI siga el estándar de retirada de la lectura de máquinas antes de agosto de 2025, que se requiere que se cumpla con la excepción de la Directiva de la UE  de extracción de texto y datos  de derechos de autor   TMD                                                                                                                                                                                                                         

**Type:** Learn
**Languages:** Python, TypeScript (stdlib, 12-field California AB 2013 scaffolding generator)
**Prerequisites:** 阶段 18 · 24（监管（regulatory））、阶段 18 · 26（文档卡片（cards））
**Time:** ~60 分钟

## 学习目标 (Objetivos de aprendizaje)

- Explicando en California AB 2013   DATA Transparency Regulation  12 个字段 为生成式AI 训练
- 陈述 2025 DPA para la posición de la formación de LLM basado en intereses legales, incluidos DPC Irlanda, ICO británica, Hamburgo y Colón.
- Explicar el problema de irreversibilidad: ¿Por qué el derecho de eliminación del RGPD no tiene ningún uso práctico en la red neuronal entrenada para implementar el mismo?
- 陈述 DATA SOURCE Iniciativa  Crisis                                                                                                                                                                                                                                                        

## 问题(El problema)

训练数据管理是每个模型卡的第26课) 和每项监管义务的上游──20242025年, el esquema de supervisión se forma gradualmente en torno a tres principios: la salida de infraestructura, la divulgación de cada conjunto de datos y el espacio adecuado para que los datos disponibles al público proporcionen un espacio de aplicación basado en intereses legales.

## 核心概念 (El concepto)

### El proyecto de ley de la Unión Europea (UE) de 2013 sobre la protección de las personas con discapacidad

La ley fue firmada en 2024.[12] Para los sistemas publicados después del 1 de enero de 2022 y después, debe publicarse no más tarde del 1 de enero de 2026.[13]
1. Fuente o propietario de los datos
2. Explicar cómo el conjunto de datos puede promover la realización de los objetivos previstos en el sistema de IA.
3. Número de puntos de datos en el conjunto de datos, se puede utilizar un rango amplio, el conjunto de datos en movimiento se puede utilizar un valor estimado.
4. Explicar el tipo de datos: Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, Datos marcados, caracteres generales,
5. ¿Contiene el conjunto de datos protegidos por derechos de autor, marcas comerciales o patentes, o pertenece totalmente al ámbito público?
6. ¿Se ha aprobado la compra o obtenido el permiso de datos?
7. ¿Contiene el conjunto de datos información personal, de conformidad con la Ley Civil de California, Artículo 1798.140 (v) 条?
8. ¿Contiene el conjunto de datos el conjunto de datos de los consumidores, de conformidad con la Ley Nacional de la República de California, Artículo 1798.140 (b) 条。
9.  la limpieza, el tratamiento o otras modificaciones realizadas por el desarrollador, así como sus objetivos previstos.
10. Se debe indicar que la información se recopila en el período de tiempo; si sigue siendo recopilada,
11. Datos de uso inicial en el proceso de desarrollo de datos.
12. 系统 ¿utiliza o sigue utilizando la generación de datos sintéticos?

En comparación con febrero  et cetera de 2018 del documento de datos, el 12o 项合成数据是新增内容.

### 欧盟人工智能法案(第 24 课) con TDM 退出(TDM Opt-Out)

La UE Directiva de Derechos de Autor de texto y extracción de datos permite el uso de capacitación de contenido de uso público, excepto cuando los derechos de autor opten por retirarse de la UE Ley de Inteligencia Artificial GPAI  Práctica del Código de Derechos de Autor de la sección  GPAI  proveedores  respeta los señales de salida de máquinas legibles, por ejemplo robots.txt、 C2PA  No AI Training declaraciones etc.

### Tendencias en el ámbito de los intereses legales (DPA)

 Irlanda DPC  21 de mayo de 2025, después de aceptar el acuerdo de la EDPB, Meta en caso de tomar medidas de protección, utilizando el plan de entrenamiento de contenido público de primera parte de usuarios adultos de la UE/zona económica europea  Cologne Superior Tribunal de Distrito  23 de mayo de 2025 rechazó la solicitud de prohibición de Meta, considerando que el mecanismo de retiro es suficiente 汉堡 DPA para mantener la uniformidad en la UE, retirar el procedimiento de emergencia  UK ICO  23 de septiembre de 2025, LinkedIn en medidas de protección similares y seguimiento continuo reanudar el entrenamiento de IA a hacer una respuesta de control activo, pero no fue un permiso oficial 

趋同原则是: en el caso de la oferta de un mecanismo de retiro, los intereses legítimos pueden convertirse en la base de la formación de contenido de uso público de primera parte, sin necesidad de obtener su consentimiento.

### Brasil ANPD(2024 年 7 月)

La agencia, debido a la falta de transparencia de la información, suspendió el tratamiento de datos de usuarios brasileños para el entrenamiento de IA.

### El problema de la irreversibilidad)

El mecanismo de cookies se dirige a rastrear en tiempo real, pero el costo es difícil de soportar.

部分补救方式 incluye:
- **机器遗忘（Unlearning）。**Aproximadamente, el movimiento de la información se ha ido haciendo más rápido.
- **基于影响函数的定位（Influence Function-Based Localization）。**找出受影响最大权重的数据,再选择性更新──
- **微调抑制（Fine-Tune-Suppression）。**El modelo de entrenamiento rechaza producir la fuente de la salida de los datos.

 no hay un método que pueda resolver el problema por completo

### Iniciativa de Provenencia de Datos)

Dataprovenance.org──Longpre、Mahari、Lee etc. 危机中的同意((7月2024年) se realizó una auditoría a gran escala del área de datos de entrenamiento de IA.

### En la fase 18 se encuentra donde se encuentra en la fase 18

Se trata de un estudio de la transparencia y de la transparencia en el ámbito de la gestión de los datos.

```figure
an-provenance-oneway
```

## 动手使用(Use It)

`code/main.py`Para el juego, el conjunto de datos se genera de acuerdo con el código de California AB 2013 字段摘要骨架.

## 交付成果(Envío)

本课产 出  `outputs/skill-provenance-check.md` El conjunto de datos utilizado en el entrenamiento determinado revisará la cobertura de los 12 segmentos de AB 2013  la conformidad con la infraestructura de retiro  la conformidad con el terreno de la DPA, así como la evaluación de riesgos irreversibles 

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` para juguete datos de conjunto generar 12 字段摘要,并指出哪些字段说明不足──

2. La Comisión Europea (UE) ha aprobado una directiva de derechos de autor sobre la protección de los derechos de autor de los usuarios de Internet.

3. 阅读数据来源倡议的危机中同意(2024年7月) 描述限制增加最快的三个内容类别,并论证一种经济后果

4. La tendencia de la DPA de 2025 a aceptar beneficios legales para el entrenamiento de contenido público, constituye un beneficio legal insuficiente para servir de base a la situación, y señala que los proveedores necesitan cambiar lo que los servicios deben utilizar en base a la ley.

5. 勾勒一个训练数据来源清单, hacer que se compone con AB 2013 字段及各数据集经 C2PA 签名的来源链组合―― señalar una obstrucción técnica y una obstrucción legal―

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| AB 2013 | “加利福尼亚州法律” | 生成式 AI 训练数据透明度要求，含 12 个强制字段 |
| TDM 例外（TDM Exception） | “文本与数据挖掘” | 欧盟《版权指令》中带退出机制的训练数据例外 |
| 合法利益（Legitimate Interest） | “欧盟法律依据” | GDPR 第 6 条规定的依据，可能支持公开内容训练 |
| 退出信号（Opt-Out Signal） | “机器可读的禁止训练” | robots.txt、C2PA“No AI Training”、TDM.Reservation |
| 不可逆性（Irreversibility） | “无法撤销训练” | 模型权重中的数据无法被精确移除 |
| 机器遗忘（Unlearning） | “近似移除” | 训练后的干预，减少模型对特定数据的依赖 |
| 《危机中的同意》（Consent in Crisis） | “DPI 审计” | 2024 年 7 月发现 robots.txt 限制正加速增加的研究 |

## 延伸阅读(Lea más)

- [加利福尼亚州 AB 2013](https://leginfo.legislature.ca.gov/faces/billNavClient.xhtml?bill_id=202320240AB2013) 生成式 AI 训练数据透明度法律   生成式 AI 训练数据透明度法律 技术技术 技术技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术 技术
- [欧盟《人工智能法案》与《GPAI 实践守则》（第 24 课）](https://digital-strategy.ec.europa.eu/en/policies/regulatory-framework-ai) 版权章节
- [Longpre、Mahari、Lee 等 —《危机中的同意》（dataprovenance.org，2024 年 7 月）](https://www.dataprovenance.org/consent-in-crisis-paper) DPI  auditoría
- [IAPP — 欧盟《数字综合方案》的 GDPR 修订（2025）](https://iapp.org/news/a/eu-digital-omnibus-amendments-to-gdpr-to-facilitate-ai-training-miss-the-mark) 监管背景
