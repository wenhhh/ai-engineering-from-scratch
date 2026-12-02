# 发现人们实际执行的工作流 (Descobrir o fluxo de trabalho que as pessoas realmente executam)

> 需求不是在会议中等等被收集──它们散落在动作、变通方法、记录与分歧── 需求不是在会议中等被收集──它们散落在动作、变通方法、记录与分歧── 需求不是在会议中等被收集──它们散落在动作、变通方法、记录与分歧── 需求不是在会议中等被收集──它们被收集在会议中等等等等等在会议中.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 47 课
**Time:** 约 70 分钟

## Objectivos de aprendizagem)

- A Comissão Europeia, em nome da Comissão Europeia, tem em conta a necessidade de uma análise dos resultados dos trabalhos realizados no âmbito do programa de investigação.
- ∆ diferenciação entre observação directa e comportamento de transcrição ou de dedução.
- O poder de localização é o poder de localização.
- 保持不确定主张可见, não transformá-los diretamente em necessidade.

## 从当前系统开始(Começa com o Sistema atual)

Não pergunte primeiro o que as pessoas querem.

Cada passo é registrado:

| 字段 | 示例 |
|---|---|
| 行动者（Actor） | 值班工程师 |
| 触发（Trigger） | 生产告警到达 |
| 动作（Action） | 打开告警，然后搜索仪表盘 |
| 输入（Input） | 告警载荷与部署记录 |
| 输出（Output） | 候选服务与负责人 |
| 阻力（Friction） | 在三个工具间切换上下文 |
| 权限（Authority） | 事故指挥者批准写入 |
| 证据（Evidence） | 屏幕录制、事故日志、操作手册 |

工作流不止屏见──incluem espera, cópia, adesão, passagem, aprovação, recuperação de erros, bem como passos que as pessoas já não têm mais atenção.

## Evidências têm força)

Use simples de prova escada:

1. **直接行为（Direct Behavior）：**Observar, rastrear, registar ou sistemar eventos.
2. **产物（Artifact）：**工单、操作手册、日志、表单或完成的输出──
3. **转述行为（Reported Behavior）：**Alguém descreve o que fazer.
4. **推断（Inference）：**O que aconteceu?

Quatro tipos de comportamento podem ser úteis. Apenas dois tipos de comportamento podem ser provados diretamente.

```mermaid
flowchart TD
  T[触发] --> A1[行动者动作]
  A1 --> H[交接]
  H --> A2[下一位行动者动作]
  A2 --> O[成效]
  E1[直接证据] -.支持.-> A1
  E2[产物] -.支持.-> H
  E3[转述行为] -.支持.-> A2
```

## 寻找四类信息(Buscar quatro coisas)

- **阻力（Friction）：**Re-inscrição ou recuperação.
- **隐藏状态（Hidden State）：**Mantém memórias, conversas ou fatos em notas pessoais.
- **权限（Authority）：**Permitido realizar mudanças significativas em pessoa ou sistema.
- **异常（Exceptions）：**O normal não é mais normal.

A IA funciona sempre em contato com as coisas extraordinárias, porque o design só considera os caminhos normais.

## Não use media抹去分歧 Não mexa desacordo)

两名用户可能因合理原因执行不同工作流.

- Diferentes funções;
- Diferente risco;
- 旧流程与现行流程;
-  diferenças de competências especializadas;
- A verdade é que a política é diferente.

平均后的工作流可能不符合任何人.

## 动手实现(Construir)

实验在每工作流步骤存储证据,验证顺序与信任度,计算直接证据比例,并写入 `outputs/workflow-evidence.json`- Não.

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

添加部署记录缺失的异常路径──保持主序不变,记录分支从何从开始──

## 练习(Exercícios)

1. Não entrevistar ninguém, apenas de acordo com o seu livro.
2. 面试用户,并标记仍缺乏直接证据的每项主张──
3. Adicionar um limite de poder e um passo de recuperação fracassado.
4. Para dois fluxos de trabalho, não se compõem.
5. Find out a proposed function: removeu os passos visíveis, mas não alterou o trabalho oculto

## 延伸阅读(Ler mais)

- [Nuseibeh 与 Easterbrook：需求工程路线图（Requirements Engineering: A Roadmap）](https://www.cs.toronto.edu/~sme/papers/2000/ICSE2000.pdf), especialmente preocupado com a procura de necessidades, em vez de simples recolha,
- [Gotel 与 Finkelstein：需求可追溯性问题分析（An Analysis of the Requirements Traceability Problem）](https://doi.org/10.1109/ICRE.1994.292398), discutir as dificuldades de manter a procura e a relação entre a sua origem e a sua procura.

## 保留产物 (O que você guarda)

- Não .`outputs/workflow-evidence.json` A próxima aula irá transformar a resistência e a incerteza observadas em mapas de hipóteses.
