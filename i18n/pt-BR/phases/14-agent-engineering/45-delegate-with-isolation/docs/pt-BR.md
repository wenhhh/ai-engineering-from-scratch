# 通过隔离与合并契约委派智能体工作(Agente delegado Trabalho com Contratos de Isolamento e Fusão)

>  Só trabalham independentemente uns dos outros, e fazem inteligências para economizar tempo real.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 39、44 课
**Time:** 约 70 分钟

## Objectivos de aprendizagem)

- ☐ é razoável o julgamento do Comité de Verdadeira Independência.
- Para cada trabalhador, distribuição de documentos de propriedade e de declaração de identidade.
- De acordo com o cálculo executado em seguida.
- 設計合并契约,安全组合智能体工作──

## Não é preciso fazer isso.

Não porque disponível inteligência mais emissão.

-  duas investigações podem responder independentemente a diferentes questões desconhecidas;
-  a realização de dois documentos e acordos que possuem discrepâncias;
- 审查者可检查已完成产品而不修改它;
- 缓慢的外部检查可与本地工作同时运行──

Se o corpo inteligente precisa dos mesmos documentos, das mesmas decisões ou dos mesmos ambientes, mantenha-se em linha.

## 工作单元就是契约 (Uma unidade de trabalho é um contrato)

Cada um dos componentes requer:

| 字段 | 含义 |
|---|---|
| 目标（Goal） | 一个可观察结果 |
| 负责人（Owner） | 一个承担责任的工作者 |
| 路径（Paths） | 独占写入所有权 |
| 依赖（Dependencies） | 开始前必须完成的单元 |
| 证明（Proof） | 返回给集成者的确切证据 |
| 交接（Handoff） | 变更文件、所作决定、剩余风险 |

 processamento  não é um trabalho `app/accounts.py`Em implementar a revisão de reapreciação, não usou o teste de conta de concentração para provar que é apenas o que é.

## Isolamento tem três camadas)

1. **文件系统隔离（Filesystem Isolation）：**独立工作树或沙箱防止意外共享编辑──
2. **所有权隔离（Ownership Isolation）：**契约 impedir dois trabalhadores de querer editar o mesmo caminho.
3. **状态隔离（State Isolation）：**独立日志与输出防止一个工作者覆盖另一个工作者的证据――

文件系统隔离不能解决所有权──两个干净工作树仍可能产出冲突设计──合并契约必须在工作开始前解决共享接口问题──

```mermaid
flowchart TD
  P[已批准计划] --> A[API 工作单元]
  P --> D[文档工作单元]
  A --> H1[证明与交接]
  D --> H2[证明与交接]
  H1 --> R[只读集成审查]
  H2 --> R
  R --> G[完整验证关卡]
```

## 集成者不重做工作 (O integrador não reconstrui o trabalho)

集成者应:

1. 确认 cada partilha respeitante ao âmbito de distribuição;
2. 阅读证明输出,而不只是工作者摘要;
3. 按依序组合变更;
4. 运行完整的跨单元关卡;
5.  rejeitar a extensão do âmbito de ocultação;
6. "Este é o momento de tomar uma decisão".

Se a integração precisa reescrever a maior parte dos resultados do trabalhador, o original separação é o erro.

## 人工与智能体角色 (Róis humanos e agentes)

O Comité não vai eliminar o julgamento artificial. A escolha de mudar o comportamento público, o risco, o poder ou o custo irreversível ainda pertence à arte.

É o que é a autonomia de certificação: certificação e re-rollamento garantindo a plena liberdade, o resultado importante é o estabelecimento de um ponto de verificação.

## 动手实现(Construir)

实验检查路径重叠、验证依赖、计算安全执行波次,并写入 `outputs/delegation-plan.json`- Não.

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

将文档单元改为拥有 `app/`O plano deve ser bloqueado, pois o caminho e a API se superpõe.

## 练习(Exercícios)

1. Vai mudar a realidade e dividir-se em duas unidades de trabalho independentes e um integrador.
2. Encontrar uma simples e aparentemente independente, que indique a sua decisão de partilha.
3. Adicionar um só-leitor do trabalho de investigação, fazer uma demonstração de facto.
4. 添加合并关卡,将最终变更文件集合与全部单元契约比对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对对
5. Para a dependência do desempenho dos trabalhadores define-se a regra de eliminação.

## 延伸阅读(Ler mais)

- [Reid Smith：契约网协议（The Contract Net Protocol）](https://doi.org/10.1109/TC.1980.1675516), sobre a distribuição de tarefas e resultados distribuídos e sobre a formalização inicial do relatório.
- [Eric Horvitz：混合主动用户界面原则（Principles of Mixed-Initiative User Interfaces）](https://dl.acm.org/doi/10.1145/302979.303030), discutir a automação, o que é que deve ser feito, o que é que deve ser feito para devolver o controlo ao homem.

## 保留产物 (O que você guarda)

- Não .`outputs/delegation-plan.json`O processo de integração é um processo de integração e de integração.
