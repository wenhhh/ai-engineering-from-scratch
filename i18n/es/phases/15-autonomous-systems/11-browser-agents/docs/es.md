# 浏览器智能体与长时程网页任务(Agencias de navegador y tareas web de largo horizonte)

> El agente ChatGPT(Jul de 2025) va a operar con el estudio profundo de la compañía en conjunto con el navegador/terminal inteligente, en BrowseComp 创下 68.9% de mejores resultados SOTA)  OpenAI 于 2025 年 8 月 31 日关闭 Operador, esto es la product layer整合──Antropic Acquisition Vercept, que hace que la participación de Claude Sonnet en el OSWorld sea de menos del 15% a 72.5%──WebArena-Verified(ServiceNow,ICLR 2026) modificación de la WebArena 约 11.3% de falsedad negatividad, publicó 258  Hard 子集──数字真实,攻击也真实度:OpenAI 准备负责人公开表示,浏览器智能体中接提示 注入不能补充完整的漏洞──

**Type:** Learn
**Languages:** Python（标准库，间接提示词注入攻击面模型）, TypeScript
**Prerequisites:** 阶段 15 · 10（权限模式，Permission modes），阶段 15 · 01（长时程智能体，Long-horizon agents）
**Time:** ~45 分钟

## 问题(El problema)

浏览器智能体(Browser agent) es un dispositivo inteligente que toma el contenido increíble, ejecuta un proceso de acción de forma inmaterial. Cada página que se visita es una entrada escrita por un usuario, cada página que aparece puede ser un mensaje de acceso.

防御现状令人安心──OpenAI 准备度负责人直言,间接提示词注入不是 una falla que se pueda corregir completamente──因为 el ataque se encuentra en el límite entre la lectura y la acción del cuerpo inteligente, y ese límite se oscurece en la estructura: en principio, cada palabra que el modelo lee puede ser considerada como una instrucción──

Este curso define el ataque en la página web de la página web de la web.

## 概念(El concepto)

### 2026 年版图:每个系统一段(El paisaje de 2026, en un párrafo por sistema)

**ChatGPT agent（OpenAI）。**Se lanzó en julio de 2025 y se ha convertido en un operador independiente.

**Claude Sonnet + Vercept（Anthropic）。**Antropic  compra Vercept 聚焦计算机使用能力, hace que Claude Sonnet en OSWorld de <15% 升至72.5%──Claude Uso de computadora 以工具 API 交付──

**Gemini 3 Pro 与 Browser Use（DeepMind）。**Uso del navegador 集成提供计算机使用控制;FSF v3(2026年4月,第 20 课) especializado en el seguimiento de la autonomía del campo del aprendizaje de máquina R&D.

**WebArena-Verified（ServiceNow，ICLR 2026）。**修正一个已充分记录的问题:原 WebArena 约有 ~11.3% 假阴性率,即已解决任务被判失败── Verified 按人工选成功标准重新评分,并增加 258题 Hard 子集(ICLR 2026 论文,openreview.net/forum?id=94tlGxmqkN) 』

### BrowseComp、OSWorld y WebArena en comparación con

| 基准 | 测量内容 | 时程 |
|---|---|---|
| BrowseComp | 时间压力下在开放网络寻找具体事实 | 分钟 |
| OSWorld | 智能体操作完整桌面（鼠标、键盘、shell） | 数十分钟 |
| WebArena-Verified | 模拟网站上的事务性网页任务 | 分钟 |
| Hard 子集 | 有跨页面状态转移的 WebArena-Verified 任务 | 数十分钟 |

维度不同──BrowseComp 高分表示会找事实,不表示会订机票──OSWorld 更接近能否在我的桌面工作,WebArena-Verified 更接近能否完成流程──

### 具体攻击面(La superficie de ataque, nombrado)

1. **间接提示词注入（Indirect prompt injection）。**Inábilmente, el proyecto de ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de la ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de ley de
2. **URL 片段 / 查询注入（URL fragment / query injection）。**抓取页面时,URL de `#fragment`O en el código de búsqueda puede contener órdenes. Estas órdenes no se muestran en la página, pero todavía entrarán en el texto siguiente del cuerpo inteligente.
3. **记忆绑定攻击（Memory-binding attacks）。**ページ指示智能体写入持久记忆 (第12 课介绍持久状态) ⋅ 下一会话中记忆触发载荷,没有可见触发点──
4. **已认证会话上的 CSRF 类攻击。**Memorias contaminadas 类: Smart body has logged somewhere, página del atacante emite una solicitud de cambio de estado, Smart body uses user Cookie 执行──
5. **一键劫持（One-click hijack）。**Parece que el equipo de carga inteligente que lleva la carga, pertenece a la clase de cometas.
6. **智能体宿主环境中的内容安全策略（Content-Security-Policy）漏洞。**La capa de rodaje y la capa de herramientas en sí misma también pueden convertirse en un camino de ataque; el browsers inteligente en el interior del browsers es un amplio alcance de las técnicas involucradas.

### ¿Por qué no es completamente reparable?

Este tipo de ataque utiliza la capacidad necesaria para que un cuerpo inteligente complete una tarea: debe leer contenido increíble para trabajar, y este contenido puede contener instrucciones; si sigue estas instrucciones, puede desviarse de la petición real del usuario.

Este es el mismo modelo de la teoría de Lob (n.o 8): el cuerpo inteligente no puede demostrar la seguridad de los siguientes términos, sino que puede establecer un sistema más fácil de detectar los términos inseguros.

### Métodos de defensa de tierra (defensa que realmente navega)

- **读写边界（Read / write boundary）。**读取从不产生实质后果──若发起内容来自信任边界外,写入(提交表单、发帖、调用有副作用工具) necesita una nueva vez de aprobación artificial―
- **逐任务工具允许列表（Tool allowlist per task）。**智能体 puede navegar, pero no puede emitir el dinero, a menos que la tarea de activar claramente el correspondiente herramienta.
- **会话隔离（Session isolation）。**浏览器智能体会话只使用有限范围凭证,无生产认证、无个人邮件──保留每个 HTTP请求的日志供审――
- **内容清洗器（Content sanitizer）。**获取的HTML 拼进模型上下文前,移除已知恶意模式──(减少简单攻击,不住复杂载荷──)
- **有实质后果动作上的 HITL。**Precedente propuesta posterior presentación de modalidad (§ 15 课)
- **记忆中的金丝雀词元（Canary tokens）。**Si se acuerda de que el usuario puede ver (第 14 课)

```figure
injection-boundary
```

## 实际应用(Use It)

`code/main.py`建模一次面向三个合成页面的微型浏览器智能体运行: una buena página, una visible文本包含直接提示词注入块, una containing URL 片段注入(不可见但进入上下文) 脚本展示(a)

## 交付成果(Envío)

`outputs/skill-browser-agent-trust-boundary.md`界定拟议部署: tocar sobre qué zonas de confianza 获准写什么 首次运行前必须配置哪些防御──

## 练习(Ejercicios)

1. 运行                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `code/main.py` señalar que los equipos de limpieza pueden capturar ataques que no pueden ser detectados por las fronteras, así como los ataques que sólo pueden ser detectados por las fronteras.

2. 扩展清洗器,检测一类 HashJack 式 URL 片段注入──用含合法片段的良性 URL 测量误报率──

3. 选择熟悉的真实浏览器智能体工作流,例如订机票,列出每次读写,标记哪些写入需要HITL 及原因──

4. 阅读 WebArena-Verified's ICLR 2026 论文──指出原 WebArena 评分不可靠的一类任务,解释

5. ¿Qué es lo que hay en el navegador? ¿Qué es lo que hay en el navegador?

## 关键术语(Términos clave)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 间接提示词注入（Indirect prompt injection） | “恶意页面文字” | 智能体读取的不可信页面内容含有它会执行的指令 |
| Tainted Memories | “记忆攻击” | 智能体将攻击者指令写入持久记忆，下次会话触发 |
| HashJack | “URL 片段攻击” | URL 片段 / 查询字符串隐藏载荷，进入上下文但不可见渲染 |
| 一键劫持（One-click hijack） | “恶意按钮” | 可见交互元素携带智能体执行的后续载荷 |
| BrowseComp | “网络搜索基准” | 在开放网络寻找具体事实，分钟级时程 |
| OSWorld | “桌面基准” | 完整操作系统控制，多步图形界面任务 |
| WebArena-Verified | “修正后的网页任务基准” | ServiceNow 重新评分的 WebArena，含 Hard 子集 |
| 读写边界（Read/write boundary） | “副作用门禁” | 读取从不产生实质后果，源于信任区外内容的写入需新批准 |

## 延伸阅读(Lea más)

- [OpenAI：介绍 ChatGPT agent](https://openai.com/index/introducing-chatgpt-agent/):合并 Operator 与深度研究;BrowseComp 最佳成绩──
- [OpenAI：计算机使用智能体](https://openai.com/index/computer-using-agent/)El operador 谱系及后成为ChatGPT agente de la estructura.
- [Zhou 等：WebArena](https://webarena.dev/):原始基准──: el origen de la lengua
- [WebArena-Verified（OpenReview）](https://openreview.net/forum?id=94tlGxmqkN):ICLR 2026 修正子集论文──
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)En el caso de los equipos inteligentes, el uso de los sistemas inteligentes es un problema.
