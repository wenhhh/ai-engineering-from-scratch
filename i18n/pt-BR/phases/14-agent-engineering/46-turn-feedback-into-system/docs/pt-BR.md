# Vai transformar cada correção de um agente em uma melhoria de sistema)

> Apenas resta a correção no chat, apenas a correção de uma vez de execução.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 37 至 41 课
**Time:** 约 65 分钟

## Objectivos de aprendizagem)

- O sistema de controle de inteligência é um sistema de controle permanente.
- Colocar o controle de cada um dos casos em que possa prevenir a reaparição.
- Usar o estandarte para repetir a experiência de fazer o mesmo.
- O uso de medidas de controlo de riscos práticos cessou.

## Correções são provas)

告诉智能体不要编辑文件时,你发现范围边界不可执行时,你发现输出格式错误时,你发现缺少示例或测试时,环境准备再次失败时,你发现环境知识应进入自动化时,你发现环境知识应进入自动化时,你发现环境知识应进入自动化时,你发现环境知识应进入自动化时,你发现环境知识应进入自动化时,你发现环境知识应进入自动化时,你发现环境知识应进入自动化时,你发现环境知识应进入自动化时,你发现环境知识应进入自动化时,你发现环境知识应进入自动化时,你发现环境知识不能编辑文件的范围不行.

O que é um problema é que o sistema de trabalho não é um problema.

## 提升至最早有效层 (Promover para a camada mais antiga eficaz)

按以下顺序处理:

| 反复失败 | 持久化归宿 |
|---|---|
| 错误结果或回归 | 测试或评估 |
| 范围外或不安全操作 | 范围或权限政策 |
| 反复发生的环境准备或命令错误 | 自动化或工具 |
| 反复发生的输出格式错误 | 规范示例加验证器 |
| 含糊的本地惯例 | 带场景检查的指令 |
| 产品分歧 | 人工决策记录 |

Quanto mais cedo o custo de controle é mais baixo, o tipo de impasse é mais forte do que o que é necessário para manter o corpo inteligente.

```mermaid
flowchart LR
  O[观察到的纠正] --> C[寻找根因]
  C --> T{最早责任层}
  T --> E[示例或类型]
  T --> V[测试或评估]
  T --> S[范围或政策]
  T --> A[自动化]
  T --> H[人工决定]
  E --> N[下次运行从更强基础开始]
  V --> N
  S --> N
  A --> N
  H --> N
```

## 棘轮记录 (O Registo do Ratchet)

记录:

- Os sintomas;
- 根因;
- 后果;
- 复发次数;
- - controlo de selecção;
- 控制的验证方式;
-  responsável;
- 复查或退役日期──

Não é necessário que cada preferência temporária seja consolidada. Só quando a frequência de repetição ou o resultado do problema valerem a pena assumir a complexidade extra ao longo do período, a correcção será uma medida de controlo.

## 区分原因与症状 (Causa separada do sintoma)

智能体编辑了 README是症状──可能原因包括:

- 任务允许修改仓库根目录;
- 文档被隐含视为安全;
- 计划把实现和文档捆绑;
- 两个工作者所有权重叠──

Cada causa tem um controle diferente. Apenas as regras de repetição dos sintomas, falharão no caso seguinte, com um pouco de diferença.

## 控制也会退化(Controls também decadem)

Os antigos controlos podem entrar em conflito entre si, ocuparem-se em excesso, ou continuar a utilizar o sistema de forma preconceituosa.

- - alteração da estrutura de base;
- O controle executável mais forte já o substituiu;
- Em sentido significativo, não se repete dentro da janela de observação;
- O controle da resistência é superior ao risco da sua prevenção.

O objetivo não é o maior documento de instruções, mas o menor sistema de poder de julgamento.

## 动手实现(Construir)

 experimentar a correção de classes, melhorar para controlar, usar o reconhecimento de pegadas,并写入 `outputs/feedback-ratchet.json`- Não.

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

Adicione duas palavras diferentes, mas por uma mesma razão.

## 练习(Exercícios)

1. Desde a última programação, o programa recebeu cinco correções, classificando seu nível de responsabilidade real.
2. Use executable test substitute a um texto regras.
3. A primeira vez que um problema grave surge, ele pode ser imediatamente submetido ao controle.
4. Para experiência, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção, produção e produção, produção, produção, produção, produção, produção e produção, produção, produção, produção e produção, produção, produção e produção, produção e produção, produção e produção, produção e produção, produção e produção, produção e produção, produção e produção, produção e produção, produção e produção, produção e produção, produção e produção, produção e produção, produção e produção, produção e produção e produção, produção e produção, produção e produção, produção e produção e produção, produção e produção, produção e produção, produção e produção, produção e produção, produção e produção, produção e produção e produção, produção e produção, produção e produção, produção e produção e produção, produção e produção e produção, produção e produção, produção e produção, produção e produção e produção, produção e produção, produção e produção, produção e produção, produção e produção e produção e produção, produção e produção e produção, respectivamente, produção e produção e produção, respectivamente, produção e produção e produção e produção, produção e produção, produção e produção e produção, respectivamente,
5. 审查 uma instrução existente sobre o corpo inteligente, só provando que existe um controle mais forte, é depois que a eliminação.

## 延伸阅读(Ler mais)

- [Basili、Caldiera 与 Rombach：目标—问题—度量方法（The Goal Question Metric Approach）](https://www.cs.toronto.edu/~sme/CSC444F/handouts/GQM-paper.pdf), discussão irá transformar o objectivo em problema e medição operacional.
- [Shinn 等：Reflexion](https://arxiv.org/abs/2303.11366), discuss não alterar o modelo de peso, utilizando o contr trajeto de melhoria de sucessos de decisão.
- [Madaan 等：自我改进（Self-Refine）](https://arxiv.org/abs/2303.17651), discussão de tarefas em ciclo de

## 保留产物 (O que você guarda)

- Não .`outputs/feedback-ratchet.json`它是智能体辅助工程 (智能体辅助工程)                                                                                                                                                                                                                                                      
