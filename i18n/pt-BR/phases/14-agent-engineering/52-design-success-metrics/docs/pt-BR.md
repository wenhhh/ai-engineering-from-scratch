# Em resultados aparecem antes de design sucesso

> 测量应回答决策问题,而不是装饰仪表盘──从目标出发,推导问题,再选择能回答问题的最小指标集合──

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 47、51 课
**Time:** 约 70 分钟

## Objectivos de aprendizagem)

- Os objectivos de realização são:
- 观察结果前定义值、窗口、来源与方向──
- A Comissão Europeia e os Estados-Membros devem, em especial, dar início a um processo de cooperação entre os Estados-Membros.
- 让评估证据匹配建设必须支持的决定──

## 目標、問題、度度 (Objetivo, Pergunta, Métrica)

Desde um objetivo:

>  redução do tempo de funcionamento do serviço, ao mesmo tempo em que não aumenta a segurança de operação

推导问题:

- O que é que é isso?
- Qual é a maior percentagem de serviços identificados?
- 诊断是否保持只读?
-                                                                                                                                                                                                                                                               

Então, escolha-se transformar estes problemas em indicadores de medição operacional.

```mermaid
flowchart LR
  G[目标] --> Q1[成效问题]
  G --> Q2[风险问题]
  Q1 --> M1[成效指标]
  Q2 --> M2[护栏指标]
  M1 --> D[决策规则]
  M2 --> D
```

## Indicadores necessários de acordo com o contrato

Cada indicador requer:

| 字段 | 示例 |
|---|---|
| 名称（Name） | `median_identification_seconds` |
| 方向（Direction） | 至多 |
| 阈值（Threshold） | 120 |
| 窗口（Window） | 十次事故回放 |
| 来源（Source） | 回放事件日志 |
| 人群（Population） | 试点中的值班工程师 |
| 类型（Kind） | 成效或护栏 |

无源与窗口,数字无法复现; 无值,数字无法驱动决定── não há valor, números não podem mover decisões.

## 成效、护与反向指标(Resultados, Guardrail e Contrometria)

- **成效指标（Outcome Metric）：**O estado de espera será melhorado?
- **护栏（Guardrail）：**O limite fixo ainda existe?
- **反向指标（Counter-metric）：**Será que a melhoria local irá transferir os custos ou danos para outro lugar?

 Para o fluxo de trabalho de acidentes, apenas a velocidade é insuficiente¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬¬

## 离线与在线证据(Devos Offline e Online)

O relato de transmissão ajuda a repetibilidade e a cobertura de fronteiras.

Utilize capaz de responder às questões de decisão em curso, obter a prova mais mínima de custo, não apenas porque a realização já foi realizada, mas também para que os usuários reais assumam o risco de utilização.

## 先决定,再测量 (Decidem antes de medir)

Em primeiro lugar, escrever resultados claros através de falhas ou incertos como os cada um lidar.

Por exemplo:

- 通过: serviço identificação correção rate pelo menos 0,9, tempo entre números até 120 segundos;
-  fracassos: ocorreram registros de produção, ou a taxa de correcção inferior a 0,75;
- 模糊: melhorar pequeno e grande, precisa de maior re-agregação.

## 动手实现(Construir)

实验证测量计划, avaliação contém 值的边界值,记录缺失值,并写入 `outputs/measurement-report.json`- Não.

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

Remover os indicadores, observar por que, mesmo que os indicadores de resultados ainda estejam presentes, o plano também falhará.

## 练习(Exercícios)

1. A partir de um objectivo de realização, são apresentadas três questões:
2. Adicionar um indicador de contradição que possa detectar o custo de transferência para outro papel.
3. Para cada indicador definido, a fonte, o grupo e a janela.
4. O que é que é que é o que é que é que é?
5. Encontrar um indicador fácil de recolher mas não pode mudar a decisão, removê-lo.

## 延伸阅读(Ler mais)

- [Basili：软件建模与测量，目标／问题／度量范式（Software Modeling and Measurement: The Goal/Question/Metric Paradigm）](https://drum.lib.umd.edu/items/8119803a-362b-42ec-b6ce-2311713e7236), discussão a partir de objectivos definidos,
- [Basili、Caldiera 与 Rombach：目标—问题—度量方法（The Goal Question Metric Approach）](https://www.cs.toronto.edu/~sme/CSC444F/handouts/GQM-paper.pdf), discutirá que este método será utilizado como um sistema de contraste e melhoria.

## 保留产物 (O que você guarda)

- Não .`outputs/measurement-report.json` define o tipo original  o ponto de ensaio ou a fase de produção 
