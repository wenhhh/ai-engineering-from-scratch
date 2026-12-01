# Em smart体写代码前界定任务 ((Enfrente a tarefa antes que o agente escreva código)

> 编程智能体能快速实现清晰任务,也能快速实现含糊任务──速度相同,成本不同──

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 31、36 课
**Time:** 约 60 分钟

## Objectivos de aprendizagem)

- Em editoria previamente será requisito transformado em um quadro de tarefas de bordes (Task Framework)
- 区分仓库事实、假设与待遇问题──
- definição de permissão de viagem  proibição de viagem e de certificação de aceitação 
- Quando já temos informações suficientes, podemos começar a trabalhar.

## O fracasso caro)

添加重复邮箱保护 Parece específico, na verdade não.  唯一属于API,领域服务还是数据库?

O sistema de controle de dados é um sistema de controle de dados que permite a verificação de dados e de dados.

Assim, a primeira unidade de programação não é editora, mas tem um quadro de tarefas de armazenamento de evidências.

## 任务框架 (O quadro de tarefas)

O quadro útil contém seis parágrafos:

| 字段 | 问题 |
|---|---|
| 目标（Goal） | 哪种可观察行为必须改变？ |
| 仓库事实（Repository Facts） | 你在代码、测试、配置或历史中验证了什么？ |
| 允许路径（Allowed Paths） | 变更可以落在哪里？ |
| 禁止路径（Forbidden Paths） | 哪些内容必须保持不动？ |
| 验收证据（Acceptance Evidence） | 哪些命令或观察能够证明目标？ |
| 未知项（Unknowns） | 哪些决定仍需证据或人工判断？ |

O facto requer comprovação. Aplicação de um processo de repetição de 409 só pode ser orientada para um teste ou processador existente.

```mermaid
flowchart LR
  R[请求] --> I[检查仓库]
  I --> F[有证据的事实]
  F --> B[有边界的任务框架]
  B --> D{未知项阻碍设计?}
  D -->|是| Q[询问或调查]
  D -->|否| P[规划变更]
```

## Reconhecimento é uma busca de restrições)

Não é preciso ler todo o armazém, mas deve encontrar a parte relacionada com esta mudança:

1. Quando o comportamento e a sua utilização
2. O mais próximo teste existente:
3. Publicamente convenção ou forma de sequenciação.
4. 管理该路径的项目目标命令──
5. 构建与验证命令──
6. 揭示本地模式的相似已完成变更──

Quando cada decisão tomada tem provas de que já foi autorizada ou de que já está por resolver um projeto desconhecido, pode-se parar de investigar.

## Não sei, não sei, não sei.

O desconhecido é uma lacuna de informação já identificada e inserida na gestão; se a situação não for verificada, a falha será preenchida diretamente em vez da resposta.

Para cada um dos grupos de conhecimentos:

- **可发现（Discoverable）：**倉庫または运行中のシステム能够回答──
- **可决定（Decidable）：**任务契约授权智能体选择──
- **需人工（Human）：**选择会改变产品行为、成本、风险或公开兼容性──
- **延期（Deferred）：**选择在当前切片外,应纳入非目标──

O corpo inteligente deve continuar a resolver os incógnitos que podem ser descobertos e autorizados.

## 实现前定义验收 (Aceptar antes da implementação)

Pre-escrever o programa de prova, reescrever o complemento.

- 聚焦的单元或集成测试命令;
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              
- 网络请求与确切响应契约;
- Método de desempenho de 带值;
- Verificação de alcance de documentos não modificados.

测试通过不是证据计划──应指明权威测试及其支持的主张──

## 动手实现(Construir)

实验创建 `TaskFrame`,verificando sua fronteira com as provas,并写入 `outputs/task-frame.md`- Não.

Em:

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

Usar quatro formas de destruir exemplos: eliminar objetivos, eliminar um documento de fato, permitir e proibir a sobreposição de rotas, eliminar ordens de recepção, e os testadores devem, por diferentes razões, rejeitar cada quadro.

## Em real depósito (Use It in a Real Repository)

要求智能体编辑前:

1. "Este é um processo de transformação de um documento em um comportamento.
2. 记录两三项带确实证据的事实──
3. 指定最小允许路径集合──
4. 明确写出禁止事项── Não é possível.
5. 写出能关闭任务的命令或观察.
6. 列出尚未充分依据作出的决定──

框架应能放进一屏──若放不下, tarefas podem incluir várias variações verificáveis independentemente──

## 练习(Exercícios)

1. Para real erro de definição de tarefa em seu próprio armazém, mas não propor solução.
2. 找出框架 中实际上是假设的一个主张,以证据替换而成.
3. Adicionar uma resposta artificial e a resposta alterará os itens desconhecidos do contrato público.
4. "O que é que se pode fazer?"
5. Empregar o âmbito de aplicação dos certificados de admissão:

## 延伸阅读(Ler mais)

- [Nuseibeh 与 Easterbrook：需求工程路线图（Requirements Engineering: A Roadmap）](https://www.cs.toronto.edu/~sme/papers/2000/ICSE2000.pdf), discutir como conseguir a realização dos objectivos concretos e a constância da evolução.
- [Yang 等：SWE-agent，智能体与计算机接口实现自动化软件工程（SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering）](https://arxiv.org/abs/2405.15793), fornecer a programação de inteligência de corpo de rede que mudará a sua eficiência prova.

## 保留产物 (O que você guarda)

- Não .`outputs/task-frame.md` É a entrada da próxima aula, quando o quadro se tornará um plano de execução com evidências.
