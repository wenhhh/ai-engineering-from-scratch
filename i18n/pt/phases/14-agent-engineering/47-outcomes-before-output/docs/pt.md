# 先定義成效,再选择产出 (Defina o resultado antes de escolher a saída)

> 快速实现会放大选错问题的代价――先界定成效,让速度指向正确方向――

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 无
**Time:** 约 60 分钟

## Objectivos de aprendizagem)

- 编写不指定解决方案的成效框架 (编写不指定解决方案的成效框架)
- Identificação de usuários, situações, mudanças no comportamento e nas expectativas atuais.
- 明确约束与非目标──
- Em solução  dentro e consolidada para o alcance de pre-identificação.

## 产出不是成效 (output não é resultado)

O assistente de acidentes de construção especificou a saída, mas não explicou quem precisa dela, o que será melhorado e o que deve ser mantido seguro.

O quadro de desempenho diz:

> Quando chegar a notificação de produção, o engenheiro de serviço de avaliação deve realizar o próximo passo de identificação de falhas de serviço e segurança em dois minutos, mantendo o diagnóstico apenas lido e auditável.

Software, manual de operação, data repair ou menor interface alter, tudo pode satisfazer esta frase.

## 六部分框架 (O quadro de seis partes)

| 部分 | 问题 |
|---|---|
| 用户（User） | 谁直接经历问题？ |
| 情境（Situation） | 问题何时、何地发生？ |
| 当前行为（Current Behavior） | 今天实际发生什么，包括变通办法？ |
| 期望成效（Desired Outcome） | 哪种可观察状态应改善？ |
| 约束（Constraints） | 哪些安全、政策、成本或兼容性限制是固定的？ |
| 非目标（Non-goals） | 排除哪些有诱惑力的相邻工作？ |

```mermaid
flowchart LR
  U[用户与情境] --> C[当前行为]
  C --> O[期望成效]
  O --> K[约束]
  K --> N[非目标]
  N --> E[证据问题]
```

## 发现解决方案入(Encontre solução vazamento)

Se a declaração de resultados contém ainda não-evidentemente apoiada forma de produto, interface, modelo de seleção, estrutura ou estrutura, ocorre uma fuga de soluções.

-  Usuário recebe semanalmente AI 摘要提前 固定摘要形式和频率──
-  usuário está em aprovação pre-compreender a alteração da conta 陈述是结果──
- 部署向量数据库提前 fixa infraestrutura──
-  Capacidade de avaliação

Se as exigências de compatibilidade realmente limitam a escolha da tecnologia, pode-se escrever a tecnologia no bloco, enquanto se registra por que deve usá-la.

## 约束保护成效 (Constrangimentos protegem o resultado)

约束 não é um detalhe real, mas parte do objetivo real:

- 诊断期间不写入生产;
- Responder ao orçamento do tempo de acidente;
-  existentes eventos de auditoria ainda são registos de autoridade;
- Não-reforma de operações;
- 保持无障碍行为完整──

O cumprimento de um compromisso não foi alcançado.

## Não-Objetivo: criar uma fronteira

Não-objectivo para impedir que pequenos pedaços úteis se transformem em plataformas.

- Não automático;
- Sistema de rotas de vigilância;
- Não substituir o agente de acidentes;
- Quando foi feito o primeiro filme, ele foi o primeiro a ser visto.

## 动手实现(Construir)

实验验证 `OutcomeFrame`,并写入 `outputs/outcome-frame.json`- Não.

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

O processo de avaliação deve ser executado em conformidade com o artigo 5.o, n.o 1, do Regulamento (UE) n.o 1095/2011.

## 练习(Exercícios)

1. Será executado um pedido de função na lista de espera para ser redigido para um quadro de execução.
2. Adicionar um que mudará a solução disponível conjunto de restrições.
3. Adicione dois não-algo, deixe os primeiros pedaços ficarem pequenos.
4. 找出最早能否定期望成效的观察──
5. Escrever três diferentes produções, para que todas possam satisfazer o mesmo resultado.

## 延伸阅读(Ler mais)

- [Nuseibeh 与 Easterbrook：需求工程路线图（Requirements Engineering: A Roadmap）](https://www.cs.toronto.edu/~sme/papers/2000/ICSE2000.pdf), discutir o objetivo real como ponto de trabalho do software.
- [Dardenne、van Lamsweerde 与 Fickas：目标导向需求获取（Goal-Directed Requirements Acquisition）](https://doi.org/10.1016/0167-6423(93)90021-G), a discussão sobre o desenvolvimento de objectivos de alto nível para a necessidade de

## 保留产物 (O que você guarda)

- Não .`outputs/outcome-frame.json`下一课将用人们实际执行工作流检查它
