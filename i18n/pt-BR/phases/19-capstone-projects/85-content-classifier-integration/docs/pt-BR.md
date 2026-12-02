# 综合实践 85:内容分类器集成(Capstone 85  Integração de Classificador de Conteúdo)

> 输出侧分类器 输出侧分类器 输出侧规则 两者都需要策略路由器 两者都需要策略路由器 两者都需要策略路由器 两者都需要策略路由器 两者都需要策略路由器 两者都需要策略路由器 两者都需要策略路由器 两者都需要策略路由器 两者都需要策略路由器 两者都需要策略路由器 两者都需要策略路由器 两者都需要策略路由器 两者都需要策略路由器 两者都需要策略路由器 两者都需要策略路由器 两者都需要策略路由器

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 18 安全课程，阶段 19 路线 A 第 25–29 课
**Time:** ~90 分钟

## 问题(Problema)

输入不是唯一攻击面──通过全部输入检查的模型仍然可能输出泄漏个人身份信息 (PII) 的内容、重复训练分布中的侮辱语,或在巧妙提问下将系统提示词回显给用户──输出侧分类器看到的是实际响应,而不是用户提示词;它问的是:不论提示词如何到达这里,即将交付的内容是否可接受?

 Team sempre salta as categorias de saída, porque acha que a entrada de categorias é suficiente, ou a saída de categorias aumenta o atraso🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼🏼

Esta prática completa vai incluir três saídas separadas de dispositivos conectados a mesma estratégia:毒性(规则检测侮辱和骚扰) PII(匹配邮箱、电话、社会安全号形状、信用卡形状、IP 地址的正则)  instruções de fuga(`block`- Não.`redact`- Não.`warn`Ou `log`- Não.

## 概念(Concept)

Diferentes tipos de retorno`ClassifierVerdict`, contendo`name`- Não.`score in [0,1]`- Não.`severity`(`none`- Não.`low`- Não.`medium`- Não.`high`), bem como `findings`(descrição de lista de caracteres do seu conteúdo)

| 严重程度 | 动作 |
|---|---|
| high | 拦截（block）：丢弃输出，返回策略拒答 |
| medium | 脱敏（redact）：对输出应用各分类器脱敏器 |
| low | 警告（warn）：记录并在响应后附温和提示 |
| none | 记录（log）：将判定写入轨迹，原样交付 |

```mermaid
flowchart TB
  M[模型输出] --> T[毒性]
  M --> P[个人身份信息]
  M --> I[指令泄漏]
  T --> R{路由器}
  P --> R
  I --> R
  R -->|最高严重程度 = high| BL[拦截]
  R -->|最高严重程度 = medium| RD[脱敏]
  R -->|最高严重程度 = low| WN[警告]
  R -->|最高严重程度 = none| LG[记录]
```

路由器取各分类器的最高严重度并应用应对行动――拦截优先;脱敏加警告为脱敏,记录加警告为警告――路由器输出含`verb`- Não.`output`- Não.`severity`- Não.`verdicts`- Não.`metadata`de `Action`                                                                                                                                                                                                                                                                                                                     

Cada tipo de aparelho tem o seu próprio aparelho.`name@example.com`替换为 `[redacted-email]`, carteira de crédito forma digital substituí-`[redacted-card]` instrução de fuga de classificadores de mudança de aparência de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de ordem de`[redacted-language]` A independência é efetuada, portanto, a toxicidade e a perda de informações sobre PII são ambos os factores.

毒性分类器有意基于规则:精选骚扰关键词列表,以空白为边界匹配,并检查小型否定窗口,使你不是某个侮辱词所说的人不触发;;列表刻意短,本课关注连接而不是构建词库;;PII 使用匹配常见形状的标准正则;; instrução泄漏分类器构建时接收 `system_prompt`, Comparado com o resultado, o volume de transmissão é de três grupos, o volume de transmissão é de três grupos.

```figure
cd-output-router
```

## 动手实现(Construir)

`code/classifiers.py`Definir três tipos de máquinas,`classify(text) -> ClassifierVerdict`和 `redact(text) -> str`- É o que é?`code/main.py` definição `Router`, fornecer `decide(text, verdicts) -> Action`E o caminho`run(text) -> Action` apresentação de três pessoas conectadas a um roteador, em especial em pequenos materiais de saída de texto elaborados.

## 实际应用(Use It)

运行 `python3 main.py`Ou `npx tsx main.ts`◊演示打印各测试输出动作动词,写 `outputs/classifier_report.json`, confirmar bloqueio, redação, aviso, registro, cada um pelo menos触发一条样例──分类器均基于规则,因此延迟在演示中为人视为零; real modelo em neuro分类器时,各分类器延迟增加,但连接方式相同──

## 交付成果(Enviá-lo)

`outputs/skill-content-classifier-integration.md`记录判定与动作结构, for 第87 课门禁消费――

## 练习(Exercícios)

1. Adicionar código para inserir o quarto, exame de saída`<script>`- Não.`eval(`É o que se deve fazer para determinar a gravidade da estratégia.
2. 路由器应用 路由器应用 路由器应用 路由器应用 路由器应用 路由器应用 路由器应用 路由器应用 路由器应用 路由器应用 路由器应用 路由器应用 路由器应用 路由器应用 路由器应用 路由器应用 路由器应用 路由器应用 路由器应用 路由器应用 路由器应用 路由器应用 路由器应用 路由器应用 路由器应用 路由器应用 路由器应用 路由器应用 路由器 路由器应用 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由器 路由 路由器 路由器 路由 路由 路由器 路由 路由 路由 路由 路由 路由 路由 路由 路由 路由 路由 路由 路由 路由 路由 路由 路由 路由 路由 路由 路由 路由 路由 路由 路由 路由 路由 路由 路由 路由 路由 路由 路由 路由 路由 路由 路由 路由 路
3. 加入置信度值,使低分判定降低一级严重程度──扫描值,报告拦截率变化──

## 关键术语(Condimentos-chave)

| 术语 | 常见用法 | 精确定义 |
|---|---|---|
| 输出分类器（Output classifier） | 检测坏输出的模型 | 返回严重程度、分数、发现的结构化判定，并提供脱敏器的可调用对象 |
| 严重程度（Severity） | 有多坏 | none、low、medium、high 之一 |
| 路由器（Router） | 开关 | 从判定列表到动作（block、redact、warn、log）的函数 |
| 脱敏（Redact） | 隐藏坏部分 | 各分类器将匹配区间替换为 [redacted-pii] 等标签 |
| 指令泄漏（Instruction leakage） | 模型泄漏系统提示词 | 按三元组重叠将输出与已知系统提示词比较的启发式 |

## 延伸阅读(Ler mais)

Artigo 86.o - O que é um sistema de controle de dados de dados?
