# 构建有证据支的执行计划 (Construir um plano de execução baseado em evidências)

> O plano não é um plano de espera mais bonito, mas uma figura de dependência: cada mudança tem razão, cada ponto final tem provas de conclusão.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 43 课
**Time:** 约 65 分钟

## Objectivos de aprendizagem)

- Transformar o quadro de tarefas em um trabalho com base e provas de conclusão.
- Usar relações dependentes e não narrativas.
- 编辑前检测 缺失事实、未知依赖和环路──
- 区分可同时运行与必须等待的步骤──

## 智能体计划为何失败 (Por que os planos dos agentes falham)

薄弱计划只是用未来时重复请求:

1. 更新API♪
2. 添加测试──
3. - Não.

Esta lista não explica o que a pesquisa descobriu, por que os documentos devem ser alterados, quais os acordos devem ser alterados, nem quais os trabalhos que podem ser desenvolvidos.

Um plano confiável requer cinco coisas específicas para cada trabalho:

| 承诺 | 用途 |
|---|---|
| 标识符（Identifier） | 依赖与交接中的稳定引用 |
| 变更（Change） | 最小行为或契约变更 |
| 依据（Evidence） | 支持变更的仓库事实 |
| 依赖（Dependencies） | 必须先成立的工作 |
| 证明（Proof） | 关闭工作项的确切检查 |

## 先规划契约,再规划实现 (Planar o contrato antes de sua execução)

Quando vários elementos dependem do mesmo comportamento, deve-se definir o comportamento. Assim, o teste, a realização, o arquivo e a integração podem partilhar um acordo, evitando que cada um deles forme uma versão em conflito com o outro.

```mermaid
flowchart LR
  C[契约] --> I[实现]
  C --> D[文档]
  I --> G[集成关卡]
  D --> G
```

O documento mostra que a segurança e a evolução: após o acordo ser fixado, a realização e o processo de elaboração podem ser realizados simultaneamente, a integração e a espera dos dois.

## 证据改变计划 (evidência muda o plano)

仓库证据不是装饰,应能改变工作:

-  existem funções auxiliares que deixam de ser necessárias novas abstrações no plano
- 兼容性测试迫使计划增加迁移步骤──
- 部署约束使数据模式 (Sistema) mudança deve ser transferida para outra tarefa.
- Public Response Type Change Implementation e a ordem dos documentos.

Se a evidência não puder mudar o plano, é muito provável que não seja baseada na decisão.

## 为中断设计(Design for Interruption)

编程智能体会话会意外结束――可恢复计划的工作项足够小,让另一次会话能判断:

- 哪项已完成;
- 哪项证明已运行;
- 哪些产品改变了;
- 哪些 dependencies have been lifted blocks;
- O que é que é segurança?

Não apenas em um chat em um quadro de seleção em um estado de código.

## 计划验证(Validação do plano)

A situação em que se verificou o plano de rejeição de execução:

- 标识符重复;
- 工作项没有依据;
- 工作项未完成证明;
- Dependendo de um projecto desconhecido;
- 图中存在环路;
- Antes de resolver a incerteza, já foi executado o primeiro movimento irreversível.

O primeiro passo é o de um exame de máquinas.

## 动手实现(Construir)

`code/main.py`Para os trabalhos de construção, de verificação, de cálculo de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de execução, de`outputs/evidence-plan.json`- Não.

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

Demonstrar três ondas de execução: primeiro definir um acordo, depois executar o documento, e depois executar o processo de integração.

## Com o programa inteligente corpo (Use It with a Coding Agent)

让智能体在修改文件前产出计划──审查三件事:

1. Cada caminho e comportamento tem um credencial de armazenamento.
2. Cada trabalho tem uma prova de conclusão definida.
3. O trabalho será caro ou irreversível até que a incerteza dependente seja resolvida.

批准是计划,而非会小心的含糊承诺──

## 练习(Exercícios)

1. Adicionar um projecto de migração que necessita de aprovação artificial.
2. 创建环路,并解释其背后隐藏的产品分歧──
3. 拆分一包含两条证明命令的工作项──
4. Adicionar um que possa ser executado na segunda onda e não se refere a dois trabalhos existentes.
5. O programa será colocado em Markdown, mantendo JSON como fonte de facto.

## 延伸阅读(Ler mais)

- [Nuseibeh 与 Easterbrook：需求工程路线图（Requirements Engineering: A Roadmap）](https://www.cs.toronto.edu/~sme/papers/2000/ICSE2000.pdf), discutir as relações entre objetivos, regras, consenso e desenvolvimento.
- [Barry Boehm：软件开发与改进的螺旋模型（A Spiral Model of Software Development and Enhancement）](https://dl.acm.org/doi/10.1145/12944.12948), discussão em torno da desintegração do risco e não do desenvolvimento de arranjos de ordem linear fixa.

## 保留产物 (O que você guarda)

- Não .`outputs/evidence-plan.json`                                                                                                                                                                                                                                                              
