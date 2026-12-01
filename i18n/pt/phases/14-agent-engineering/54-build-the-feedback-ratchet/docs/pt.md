# 构建有责任归属与退役机制的反棘轮 (construir um Ratchet de Feedback com Propriedade e aposentadoria)

> 交付关闭一次构建循环,也开启学习循环―― a prova deve mudar o sistema, senão se tornará um homem sem responsabilidade de distância―

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 46、53 课
**Time:** 约 75 分钟

## Objectivos de aprendizagem)

- Transformar o comportamento e a correcção dos acidentes em acções de quem é responsável.
- A partir de agora, o sistema de informação será disponibilizado para todos os utilizadores.
-  determinar a prioridade dos problemas de reincidência em função da gravidade e da frequência.
- 给每项控制设定退役条件──
- 结结证、权衡与责任归属主体清晰传达一项交付决策──

## 反就是基础设施 (Feedback é infraestrutura)

Equipes, mesmo que tenham coletado registros de rastreamento, resultados de avaliação, apoio ao trabalho e ao diagrama de acidentes, também podem não ter adquirido qualquer experiência. O que falta é o mecanismo de implementação de um melhoramento: determinar como a observação será transformada em mudanças duradouras, designar o responsável e exigir que forneça evidências de verificação

循环如下:

1.  observar os sinais específicos;
2. A Comissão deve apresentar um relatório sobre a aplicação do artigo 107.o, n.o 1, do Regulamento (UE) n.o 1095/2010.
3. - encontrar a capabilidade de tratar o sistema de origem da causa mais rapidamente;
4.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
5. 验证复发可能性降低;
6. 复查该控制是否应保留──

## 路由到责任层 (Ruta para a camada de posse)

| 信号 | 归宿 |
|---|---|
| 假阳性、回归、错误结果 | 评估或测试 |
| 缺少上下文、重复工作、过时事实 | 上下文来源或检索路由 |
| 不安全动作或权限缺口 | 政策或权限边界 |
| 超时、重试风暴、依赖不可用 | 运行时控制 |
| 新产品需求或未解权衡 | 已界定的待办项 |

Em primeiro lugar, não adicione mais um parágrafo de sugestão.

```mermaid
flowchart LR
  S[信号] --> O[成效或约束]
  O --> R[根因]
  R --> D[责任层]
  D --> C[持久控制]
  C --> V[验证]
  V --> N[下一次运行]
  N --> S
```

## 责任归属是控制的一部分 (A propriedade é parte do controle)

Cada acção de rotina requer:

- Um responsável;
-  a classificação prioritária com base nas consequências e nas reacções;
- Para alterar os produtos;
- 证明变更的验证;
- 复查或到期窗口;
- 退役条件。

Se ninguém for responsável, ainda não é mais do que um registro de observação.

## 退役过时控制(Retiro Controle estável)

Contrariamente ao sistema, a política pode tornar-se contraditória e cara.

- 架构或工作流变化;
- O nível inferior não varia e o nível superior é substituído por um nível superior.
- Não surgiu a falta de segurança na janela de seleção;
- Controlar o número de vezes que o trabalho legal é impedido é maior do que o número de vezes que o dano é impedido.

O fim também precisa de provas. Não olhe para o velho só por controlar.

## 连接构建与编程智能体反(Connect Construir e Coding-Agent Feedback)

Como um triturador de serviços.

- Product evidence transformado em um quadro de aplicação 假设 切片或测量计划
- 编程智能体纠正变化测试、上下文、范围、自动化或交接──
- 事故可以同时改变产品边界与智能体工作台──

Assim, a definição de direção não é a fase de codificação anterior ao fim, mas sim a continuação através de cada mudança aceita.

## 动手实现(Construir)

 experimentação em segmentos de sinais, criação de pessoas responsáveis por operações de rotina, classificação de prioridades,并写入 `outputs/feedback-backlog.json`- Não.

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

Adicionar o sinal de transmissão, confirmar que ele é route-to-transmissão, e não o pedido de espera geral.

## 实践实验:在受挫后承担一项决策 (Empresa de Prática: tomar uma decisão após um revés)

A partir de um projeto de seu itinerário profissional, escolha um fluxo de trabalho, impulsiona-o por completo através de uma decisão, uma pequena experiência e uma avaliação, e irá registrar as provas[职业交付证据模板](https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/phases/14-agent-engineering/54-build-the-feedback-ratchet/outputs/career-delivery-evidence.md)- Não.

Python  experimento apenas gera exemplos de operações, não observa usuários reais, nem mede os efeitos de intervenção, nem pode provar a capacidade de carreira.

### 1. Ainda há um incidente.

记录用户、任务、当前工作流以及你原本希望改善的结果──链接一条经授权观察记录、脱敏后的支持工作单记录,或可复制任务轨迹──明确区分你亲眼观察的事实、别人转述的内容以及你的推断──

Descubra uma situação de fracasso: uma hipótese de fracasso, resultados desaproveitáveis, custos fora do plano, ou atrasos de comunicação.

Se você não puder entrar em contato com o usuário real, pode realizar um exercício de simulação com o seu colega ou em um cenário definido.

### 2. Em âmbito de autoridade, avançar (Professar dentro da sua autoridade)

Listas de coisas ainda não claras, e escolha ações de menor custo e reversível para eliminar o número desconhecido que mais afeta.

Por exemplo, durante a espera da permissão de uso de dados do cliente, você pode preparar um teste de descarga de dados de dados de dados. A progressão ativa significa avançar no trabalho dentro do limite de competências, ao mesmo tempo em que a decisão de resistência é claramente refinada, em vez de auto-expandir suas competências de visita ou aprovação.

### 3. Compare Opções e Informe ao Proprietário da Decisão)

Para não precisar saber os detalhes da implementação, o leitor escreveu um breve resumo de decisão, contendo:

- Questões de utilizador e provas de que o plano foi ajustado;
- Pelo menos dois programas alternativos, que, em casos razoáveis, devem incluir programas de mão-de-obra ou de construção de menor custo;
- O balanço entre a qualidade, o design de negócios, a quantidade de trabalho investida, o custo de operação e o risco;
- O seu esquema de recomendação, as questões de incerteza e as necessidades de um quadro de discussão;
-  Responsabilidade da tomada de decisão  Interessados afectados e prazo de decisão mais tardar

Peça a um colega de papel interessado que se enquadre em um dos seus pontos de vista, que apresente dúvidas sobre um deles. Registre essa oposição, bem como como como ela altera o seu esquema de recomendação.

### 4. 4 - Faça uma experiência limitada)

Dependendo da pergunta que você precisa responder, escolher o tipo de teste original, o pequeno alcance de teste ou o ambiente de produção. Antes de obter os resultados, primeiro definir o público, os dados, o limite de autorização, o tempo de reabertura, o modo de reabertura e as condições de determinação de continuação, ajuste ou parada.

Desde o ponto de partida do usuário, o processo de comunicação completo até a conclusão da tarefa, e contém uma situação de erro de saída ou falta de dados. Observe se o usuário pode perceber o seu próprio fracasso, corrigir e completar a recuperação, sem a sua ajuda oculta.

O tempo de revisão e correção artificial é considerado como um fluxo de trabalho completo.

### 5. Comparar resultados e economia)

Usar os mesmos indicadores definidos, a tarefa de recolha, a forma de observação e a janela de observação comparável, a linha de registro e os dados de acompanhamento subsequente.

Incluir, pelo menos, um indicador de resultados de usuários, um indicador de qualidade ou segurança, bem como o tempo total de revisão artificial. Se os resultados não forem alcançados, também deve ser registado como verdadeiro.

 Combinar o modelo de adoção, o teste de novo, o serviço e a revisão artificial, estimar o custo unitário de cada tarefa bem-sucedida.

借助 existentes [FinOps for LLMs 课程](https://aiengineeringfromscratch.com/lesson?path=phases/17-infrastructure-and-production/27-finops-llms)Profundamente compreender a atribuição de custos e os benefícios econômicos da unidade. O modelo de mudança é apenas uma das muitas possibilidades de enfrentamento; reduzir o alcance do fluxo de trabalho ou manter um determinado passo manual, é sempre melhor tomar decisões de produtos.

### 6. Fechar o Loop)

De acordo com os padrões previamente estabelecidos, é sugerido continuar, ajustar ou suspender. Se as provas não forem suficientes, indicar a falta de dados observados e os seguintes testes de fronteira.

 escolher um projeto para melhorar o próprio processo de entrega: um quadro de tarefas mais claro, um usuário mais antigo, uma melhor revisão, uma maior quantidade de contactos, ou um caso de avaliação mais rigoroso, e designar o responsável e o período de requalificação.

Em revistas, a revisão ou a retirada do projeto são decididas por evidências, e a seleção é registada.

## 交付产物(Artefato enviado)

- Não .[career-delivery-evidence.md](https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/phases/14-agent-engineering/54-build-the-feedback-ratchet/outputs/career-delivery-evidence.md) Copie em seu próprio projeto, e aplique o link de prova completá-lo.  Mantenha o modelo de inspeção na biblioteca de armazenamento.  Reprodução de um resumo de decisão.  Interacção.  Método de comparação com a pessoa responsável.

## 验证方式 (Verificar)

Usar este quadro de avaliação de recepção artificial junto com colegas para marcar cada linha.**已满足（met）**- Não.**需改进（needs work）**Ou **未观察到（not observed）**, e acompanhar a prova ou observações específicas de falta.

| 检查项 | 达到要求的证据 |
|---|---|
| 工作流依据充分 | 有可追溯的观察记录支撑问题陈述；转述主张、推断与模拟场景均已明确标注。 |
| 权限边界清晰 | 后续可逆工作明确清晰，任何受限行动均在等待真正的决策负责人批准。 |
| 权衡沟通充分 | 记录了可信的备选方案、利益相关方质疑、推荐方案以及明确的决策请求。 |
| 交互经过验证 | 走查覆盖成功路径、失败情况、恢复过程以及人工审查投入。 |
| 结果完成对比 | 基线与后续跟进的口径一致；样本量、护栏、成本与对比局限均清晰可见。 |
| 正视并承担受挫 | 证据切实推动了继续/调整/停止的决策与有责任人跟进的下一步行动。 |
| 流程持续改进 | 有一项工作流改进指定了负责人、复盘日期以及基于证据的保留/修订/退役结论。 |

Mesmo que todos os passos de simulação tenham sido aprovados, o comportamento do usuário real não observado continua a ser uma lacuna.

## 练习(Exercícios)

1. A transferência de um acidente com uma reclamação de usuário para uma operação de rotina.
2. A indicação é capaz de prevenir a primeira fase de cada reaparição.
3. Para experimentar, extrair, adicionar, verificar, observar.
4. Por lei, o regime de eliminação das condições de serviço é definido.
5. O que é que se deve fazer?

## 延伸阅读(Ler mais)

- [Basili、Caldiera 与 Rombach：目标—问题—度量方法（The Goal Question Metric Approach）](https://www.cs.toronto.edu/~sme/CSC444F/handouts/GQM-paper.pdf), discussão através de metas orientadas para a medição de realização de organizações de aprendizagem.
- [Fagerholm 等：持续实验的构建模块（Building Blocks for Continuous Experimentation）](https://doi.org/10.1145/2601248.2601276), a discussão irá ter como resultado a ligação ao ciclo tecnológico e organizacional de desenvolvimento de produtos em curso.
- [Nuseibeh 与 Easterbrook：需求工程路线图（Requirements Engineering: A Roadmap）](https://www.cs.toronto.edu/~sme/papers/2000/ICSE2000.pdf), discutir as necessidades com o desenvolvimento do ciclo de vida do sistema.

## 保留产物 (O que você guarda)

- Não .`outputs/feedback-backlog.json`Como exemplo de roteiro,并将你填写完成职业交付证据作为个人决策记录──两者共同为产品判断与交付──产品判断和交付) roteiro final,并为下一个成效框架提供输入──
