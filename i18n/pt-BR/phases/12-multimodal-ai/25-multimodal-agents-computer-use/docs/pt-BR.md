# 多模态智能体与计算机操作:综合项目(Agentes multimodal e uso de computadores (Capstone))

> O produto da linha de frente de 2026 é capaz de ler o gráfico, clicando em pulsar, navegar na interface da página web, preencher o formulário e completar o fluxo de trabalho. SeeClick e CogAgent(2024) comprovou a capacidade básica de localização da interface gráfica do usuário.

**Type:** Capstone
**Languages:** Python（标准库，动作模式 + 智能体循环骨架）, TypeScript
**Prerequisites:** 阶段 12 · 05（LLaVA），阶段 12 · 09（Qwen-VL JSON），阶段 14（智能体工程）
**Time:** ~240 分钟

## Objectivos de aprendizagem)

- 设计多模态智能体循环:感知 → 推理 → 行动 → 观察 → 重复。
- Construir VLM  JSON  GUI  定位模式                                                                                                                                                                                                                                                       
- Comparar apenas o esquema de inteligência, árvore sem obstáculos inteligência e mistura de inteligência.
- Em VisualWebArena, estabelecer uma avaliação de base de inteligência em vários modelos.

## 问题(O problema)

Um preenchimento site trabalho: 帮我找 4 月 15 日去东京的航班,靠过道座位,价格低于800美元,并预订──

多模态智能体需要:

1. 获取浏览器截图──
2. 将截图 + URL + 目标解析成计划──
3. 输出结构化动作:点击(x,y 处) 输入Tokyo(元素 E 处) 向下滚动、选择(单选按) 
4. Em seu navegador executação de movimento.
5. 观察新状态 (Nota: "Não há nada de errado com o mundo")
6. 重复 Até a missão terminar.

Cada passo é uma vez de vários modos VLM 调用──VLM 输出必须是可解析 JSON──错误会跨步骤累积, portanto, a recuperação é importante──

## 概念(O conceito)

### GUI 定位: basic能力(GUI grounding  o primitivo)

GUI 定位是:给定截图和自然语言指令,输出要点击的 (x, y) 坐标(或其他动作)

SeeClick(arXiv:2401.10935) foi o primeiro grande resultado aberto: em síntese com dados de GUI real, o VLM foi modificado em texto puro.

CogAgent(arXiv:2312.08914) para interfaces em formato intenso

Ferret-UI(arXiv:2404.05719)

输出格式通常为 JSON:

```json
{"action": "click", "x": 384, "y": 220, "element_desc": "Search button"}
```

`element_desc`Ajuda na recuperação: Se dois quadros intersectoriais se deslocarem, a sintaxe pode ajudar o sistema a se reubicar.

### 动作模式(esquemas de acção)

Modelo típico de movimentação tem 6 a 10 tipos de movimentação:

- `click`(x, y)
- `type`- Não, não.
- `scroll`:(direcção, quantidade)
- `drag`A posição do ponto de partida é de:
- `select`:(option_index)
- `hover`(x, y)
- `navigate`- Não.
- `wait`(s)
- `done`:(sucesso, explicação)

智能体每步输出一个动作──浏览器封装层执行并返回新状态──

### 仅截图与无障碍树(apenas imagem de tela versus árvore de acessibilidade)

两种输入模式:

- 仅截图:图像完整,没有结构信息──最通用,适用于任何应用──
- 无障碍树(Aceccessibility tree): estruturado DOM / iOS 无障碍信息──定位可靠得多; Adapted for能获得树的环境──
- 混合: 两者兼用,树为原子动作提供可靠定位,截图提供语义上下文──

O seu produto é o Selenia (Selenia + 无障碍) sempre tem árvore; aplicação de mesa tem algumas vezes.

### 长时域记忆 (memória de longo horizonte)

20 步工作流产生 20 张截图──VLM 上下文快快填满──三种压缩策略:

- 摘要链(Summary-chain): cada 5 步总结 já acontecido, deixando o antigo截图──
- 跳: conservar o seu primeiro 末张, bem como cada 3 张的截图.
- 工具记录日志: executar, conservar o conteúdo executado; não mais olhar para o antigo截图──

A API de operação de computador de Claude utiliza o modo de registro.

### 视觉工具使用 (Utilização de ferramentas visuais)

ChartAgent ((arXiv:2510.04514)) Introdução a gráfico entendimento de ferramentas visuais uso: corte, acúmulo, OCR,调用外部检测──智能体可以输出剪区 (100, 200, 300, 400),然后调用 OCR作为工具调用──工具返回文本,VLM 继续推理──

O modelo pode ser promovido: marcado conjunto (seti de marcas) de indicações, marcas regionais e ferramentas de exame externo estão em conformidade com o mesmo.

### 2026 年基准 (Os índices de referência de 2026)

- ScreenSpot-Pro── em cerca de 1k 张网页截图进行GUI 定位──开放模型最佳水平 Qwen2.5-VL-72B 约85%,前沿约90%──
- VisualWebArena──端到端网页任务(购物、论坛、分类信息)──开放模型最佳水平约20%,Gemini 3 Pro约27%.──
- AgentVista(arXiv:2602.23166)。2026 Year's most difficult基准──跨 12 个领域的真实工作流──前沿模型分数为27-40%;开放模型为20-20%──
- WebArena / WebShop──uma base mais antiga, o modelo de vanguarda já está em tendência和──

### Por que ainda é difícil?

智能体性能瓶:

1. 精细尺度视觉定位──在移动分辨率下, 点击小 X经常失败──
2. 长时域规划──10 个动作后,智能体偏离目标──
3. 错误恢复──点击失败(按错误) 时检测与恢复很少出现在训练数据中──
4. 跨页上下文──在标签页或长表单之间跳转会失踪状态──

A partir de agora, o sistema de memória é mais fácil de usar.

### 综合项目实践 (a pedra-chave construída)

综合项目任务: construir um computador operando um corpo inteligente, capaz de:

1. 阅读模拟预订网站页面的HTML与截图──
2. 规划多步序列:搜索 → 选择 → 填表 → 提交──
3. 输出符合动作模式的 JSON 动作──
4. Em 10 任务子集上评估──

Esta aula oferece um código de estrutura de um navegador real.

```figure
mm-agent-loop
```

## 动手使用(Use It)

`code/main.py`É um conjunto de projectos:

- 动作模式 JSON 定义(10 种动作:上述九种外加 `screenshot_region`, uma forma de cortar + 缩放工具)
- 以字典表示的模拟浏览器状态──
- 智能体循环骨架: estado de recepção, saída de movimento, execução, ciclo.
- 10 任务微型基准(合成页面), medida de fim a fim taxa de sucesso.
- 动作失败时的错误恢复子──

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-multimodal-agent-designer.md` fornecer produtos de operação de computador (s) (s), conceber um ciclo inteiro de inteligência (s), estratégias de memória (s), modelos de localização (s) e índices de pré-conceito (s).

## 练习(Exercícios)

1. O código é um modelo que se insere em nove movimentos principais.`screenshot_region`工具(裁剪 + 缩放) ◊ quais são as tarefas que beneficiam?

2. 阅读 AgentVista(arXiv:2602.23166)。 descrever as categorias de tarefas mais difíceis, bem como por que o modelo da vanguarda ainda falha―

3. 长时域记忆压缩: design abstract链,保持活跃的截图 ≤4 张,日志数不限──

4. 构建错误恢复子:动作失败(找不到按) Depois, o inteligente faz o próximo passo?

5. Em 10 missões de página web, compare apenas a Cláudio 4.7 com a Cláudio + 无障碍树 Qwen2.5-VL.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| GUI 定位（GUI grounding） | “点击坐标” | 模型为截图中指令的目标输出 (x,y) |
| 动作模式（Action schema） | “工具定义” | 合法动作（点击、输入、滚动、拖动）的 JSON 描述 |
| 无障碍树（Accessibility tree） | “结构化 DOM” | 由浏览器/iOS API 提供的机器可读界面层次结构 |
| 混合智能体（Hybrid agent） | “截图 + 树” | 同时使用图像和结构信息；比单用任一种更可靠 |
| 视觉工具使用（Visual tool use） | “缩放/裁剪/检测” | 智能体在计划执行中调用外部视觉工具（OCR、检测） |
| 摘要链（Summary-chain） | “记忆压缩” | 定期用文本摘要替换较长截图历史 |
| VisualWebArena | “端到端网页基准” | 2024 年端到端网页任务基准 |
| AgentVista | “2026 年困难基准” | 12 领域真实工作流；即使 Gemini 3 Pro 也只有约 30% |

## 延伸阅读(Ler mais)

- [Cheng 等人：SeeClick（arXiv:2401.10935）](https://arxiv.org/abs/2401.10935)
- [Hong 等人：CogAgent（arXiv:2312.08914）](https://arxiv.org/abs/2312.08914)
- [You 等人：Ferret-UI（arXiv:2404.05719）](https://arxiv.org/abs/2404.05719)
- [ChartAgent（arXiv:2510.04514）](https://arxiv.org/abs/2510.04514)
- [Koh 等人：VisualWebArena（arXiv:2401.13649）](https://arxiv.org/abs/2401.13649)
- [AgentVista（arXiv:2602.23166）](https://arxiv.org/abs/2602.23166)
