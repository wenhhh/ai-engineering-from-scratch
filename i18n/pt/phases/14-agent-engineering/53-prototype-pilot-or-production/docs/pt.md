# Há um programa de produção de um modelo de produção de um modelo de produção de um modelo de produção de um modelo de produção de um modelo de produção de um modelo de produção de um modelo de produção de um modelo de produção de um modelo de produção de um modelo de produção de um modelo de produção de um modelo de produção de um modelo de produção de um modelo de produção de um modelo de produção de um modelo de produção de um modelo de produção de um modelo de produção de um modelo de produção de um modelo de produção de um modelo de produção de um modelo de produção de um modelo de produção de um modelo de produção de um modelo de produção de um modelo de produção de um modelo de produção de um modelo de produção de um modelo de produção de um modelo de um modelo de produção de um modelo de um modelo de produção de um modelo de um modelo de produção de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de produção de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de um modelo de uma série de um modelo de um modelo de um modelo de um modelo de uma série de um modelo.

> Estas fases são utilizadas para obter conhecimento em diferentes condições, a diferença não é que o produto seja mais preciso.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 50 至 52 课
**Time:** 约 70 分钟

## Objectivos de aprendizagem)

-  Basear-se em projetos desconhecidos, público, dados, resultados e preparação para a fase de construção.
- Definir os padrões de controlo e de saída de cada fase.
- 防止原型变成生产系统──
- Antes de a prova e o funcionamento estarem a apoiar, o atraso dá-lhe o verdadeiro poder.

## 三个不同问题 (Três perguntas diferentes)

| 阶段 | 主要问题 |
|---|---|
| 原型（Prototype） | 该机制是否有可能产生所需证据？ |
| 试点（Pilot） | 在有边界的真实受众和真实条件下，能否安全工作？ |
| 生产（Production） | 能否以承诺的可靠性与风险水平持续承担责任？ |

Mesmo que a tecnologia seja completa, ainda pode ser abandonada. O teste pode usar dados de produção, limitando ao mesmo tempo o público e o poder.

## Prototipo)

Não se sabe que o usuário real ou dados reais não precisam ser respondidos, usar o modelo original.

- - Não é possível.
-  separação;
-  comportamentos;
- O problema do aprendizado é definido.
- Não faz falta um falso seguro de operação.

O mecanismo ainda não provou ser digno de entrar na fase seguinte.

## - Não, não.

Os resultados não são adequados para uma publicação ampla, mas são utilizados em um estudo de estudo.

试点需要:

- 明确受众;
- Responsable do trabalho;
- Há limites de duração e de competência;
- 审计与回滚;
- 成效和护值;
- 扩大、修订或停止的退出标准──

## Produção

Produção não cessou de ser implementada, também precisa:

- 服务等级目标(Objetivo de Nível de Serviço);
- 值班与事故责任归属;
- Revisão da segurança e da privacidade;
- Capacidade de produção e controlo;
- Regressão e recuperação;
- 持续监控;
- 退役路径──

```mermaid
flowchart LR
  U[未知项] --> R{需要真实用户或数据?}
  R -->|否| P[原型]
  R -->|是| C{后果有界且运营就绪?}
  C -->|否| L[试点]
  C -->|是| D[生产]
```

## 阶段漂移 (Drift de estágio)

O código-fonte original obtém usuários, dados ou direitos, mas não consegue simultaneamente atribuir responsabilidades, torna-se perigoso.

阶段应能从系统本身观察到──

## 动手实现(Construir)

实验根据决策上下文选择阶段, retornar ao controle necessário,并写入 `outputs/stage-decisions.json`- Não.

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

O resultado final é reduzido e está em funcionamento.

## 练习(Exercícios)

1. 按学习阶段而非部署状态给三个当前项目分类──
2. 写出包含停止决定的试点退出标准──
3. 添加技术控制, impedir o contacto original com dados de produção.
4. 找出使构建成为生产首项运营责任──
5. Para um teste de bordes de design de rotulagem.

## 延伸阅读(Ler mais)

- [Barry Boehm：软件开发与改进的螺旋模型（A Spiral Model of Software Development and Enhancement）](https://dl.acm.org/doi/10.1145/12944.12948)O desenvolvimento de um sistema de gestão de recursos humanos é um dos principais objectivos da política de desenvolvimento.
- [Fagerholm 等：持续实验的构建模块（Building Blocks for Continuous Experimentation）](https://doi.org/10.1145/2601248.2601276), discutir as condições organizacionais e técnicas necessárias para a realização contínua das experiências.

## 保留产物 (O que você guarda)

- Não .`outputs/stage-decisions.json` Recordou o que é razoável em cada fase, bem como quais os controles que devem ser exercidos antes de entrar na fase seguinte
