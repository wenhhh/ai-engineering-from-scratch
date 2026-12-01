# 绘制假设地图,先解决风险最高的一项(Assunções de mapa e Resolver o mais arriscado primeiro)

> 路线图把不确定性藏在功能里. 路线图把不确定性藏在功能里. 路线图: 路线图把不确定性藏在功能里. 假设地图揭示: quais as condições que devem ser estabelecidas, estas funções só merecem existir.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 48 课
**Time:** 约 65 分钟

## Objectivos de aprendizagem)

- O trabalho previsto será transformado em uma hipóteses definidas.
- É um dos principais aspectos da avaliação.
- 根据风险而非热情选择下一项实验──
- Us evidence with decision substitute já testado hipóteses:

## Cada edifício contém apostas.

事故工具可能依赖以下条件全部成立:

- Serviço de identificação de informações suficientes para a polícia;
- 工程师信任并非自导的建议;
- 期望响应时间在运维上有意义;
- 无需不安全权限即可访问所需数据;
-  Frequência de fluxo de trabalho é suficiente para provar que o mantenimento é razoável

Estas não são tarefas realizadas, mas construem condições de valor, viabilidade e segurança.

## 假设类别(Classes de suposição)

| 类别 | 问题 |
|---|---|
| 价值（Value） | 成效是否足够重要？ |
| 可用性（Usability） | 用户能否理解并据此行动？ |
| 技术可行性（Feasibility） | 系统能否在现有数据与约束下产出它？ |
| 运营可持续性（Viability） | 组织能否承担成本、责任与运营？ |
| 安全性（Safety） | 失败时能否避免不可接受的后果？ |

Colocar a suposição em declaração falsa e provavelmente útil.

## 风险不是单个数字 (Risco não é um número)

实验使用三个 1 至 5 分维度:

- **影响（Impact）：**假设为假时的损害── Não é o caso.
- **不确定性（Uncertainty）：**O nível de fraqueza da evidência.
- **不可逆性（Irreversibility）：** Após a sua implementação, só foi descoberto o custo necessário para a nova situação

O exemplo do número de elementos que se afetam com a incerteza, multiplicada, reajustada à irreversão.

```mermaid
flowchart LR
  A[假设] --> S[风险评分]
  S --> H[最高未解风险]
  H --> X[最便宜的决定性实验]
  X --> E{证据}
  E -->|支持| B[有边界的构建]
  E -->|否定| R[重新界定或停止]
```

## 设计实验,而非确认仪式 (Desenhar um experimento, não um ritual de confirmação)

Test equipamento útil:

- Possible for false
- População ou exemplo real;
- Resultados observados;
- 看到结果前决定的值;
- A decisão sobre o próximo passo estabelecido para a aprovação da prova de fracasso e da prova de falta de informação.

Evitar apenas mostrar que a equipa pode fazer uma prova de ideias.

## 可逆性改变顺序(Reversibilidade Mudanças Ordem)

Consequências importantes e irreversíveis são a necessidade de obter provas mais cedo.

 Como organizar a construção de trabalhos, deve depender da incerteza que ainda está por resolver

## 动手实现(Construir)

实验对假设排序,区分已测试与未解决主张,选择最高未解风险,并写入 `outputs/assumption-map.json`- Não.

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

 modificar as provas da hipótese de risco máximo, observar como a seguinte experiência mudou:

## 练习(Exercícios)

1. Para pensar em construir funções escrever cinco hipóteses:
2. 添加功能清单遗漏 Uma hipótese de segurança
3. Definir um que irá levar a parar a construção de valor.
4. Usar testes de determinação mais baratos para substituir uma grande experiência.
5. Comparar a classificação de risco com a classificação de prioridade de roteiro, explicação incongruência.

## 延伸阅读(Ler mais)

- [Barry Boehm：软件开发与改进的螺旋模型（A Spiral Model of Software Development and Enhancement）](https://dl.acm.org/doi/10.1145/12944.12948), discussão antes de se aprofundar em resolver os ciclos de desenvolvimento de risco e de incerteza.
- [Dardenne、van Lamsweerde 与 Fickas：目标导向需求获取（Goal-Directed Requirements Acquisition）](https://doi.org/10.1016/0167-6423(93)90021-G), discutir objetivos específicos, ao mesmo tempo que revelar obstáculos e conexões.

## 保留产物 (O que você guarda)

- Não .`outputs/assumption-map.json` 下一课 Usando-o escolher pode produzir o menor pedaço de provas decisivas
